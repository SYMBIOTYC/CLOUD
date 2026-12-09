#!/usr/bin/env python3
"""Public-runner staging E2E; contains no private plugin source or credentials."""
from __future__ import annotations
import base64, hashlib, json, os, platform, secrets, threading, time, urllib.error, urllib.parse, urllib.request
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

BASE = os.environ["REMOTEVIEW_STAGING_URL"].rstrip("/")
UA = "SymbiotycRemoteViewStagingE2E/1.0"

def b64u(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode().rstrip("=")

def request(url: str, payload=None, token=None, method=None):
    data = None if payload is None else json.dumps(payload).encode()
    headers = {"User-Agent": UA, "Accept": "application/json"}
    if data is not None: headers["Content-Type"] = "application/json"
    if token: headers["Authorization"] = "Bearer " + token
    req = urllib.request.Request(url, data=data, headers=headers, method=method or ("POST" if data is not None else "GET"))
    try:
        with urllib.request.urlopen(req, timeout=20) as response:
            raw = response.read()
            return response.status, json.loads(raw.decode()) if raw else {}
    except urllib.error.HTTPError as error:
        detail = error.read(2048).decode("utf-8", "replace")
        try: parsed = json.loads(detail)
        except Exception: parsed = {"body": detail}
        return error.code, parsed

def post(path, payload=None, token=None):
    status, value = request(BASE + path, payload, token)
    if status < 200 or status >= 300:
        raise RuntimeError(f"{path}: HTTP {status}: {value}")
    return value

def oidc():
    url = os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"]
    separator = "&" if "?" in url else "?"
    url += separator + urllib.parse.urlencode({"audience": "symbiotyc-remoteview-ci"})
    req = urllib.request.Request(url, headers={"Authorization": "Bearer " + os.environ["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]})
    with urllib.request.urlopen(req, timeout=20) as response:
        value = json.loads(response.read())
    token = value.get("value")
    if not isinstance(token, str) or not token: raise RuntimeError("GitHub OIDC token missing")
    return token

def main():
    token = oidc()
    health_status, health = request(BASE + "/health")
    if health_status != 200 or health.get("ok") is not True or health.get("name") != "symbiotyc-remoteview-enrollment-staging-proxy":
        raise RuntimeError("staging edge health check failed")

    private = Ed25519PrivateKey.generate()
    private_raw = private.private_bytes(serialization.Encoding.Raw, serialization.PrivateFormat.Raw, serialization.NoEncryption())
    public_raw = private.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    public_key = b64u(public_raw)
    agent_token = secrets.token_hex(32)
    nonce = secrets.token_urlsafe(24)
    created = post("/agent/enrollment-requests", {
        "public_key": public_key,
        "token_hash": hashlib.sha256(agent_token.encode()).hexdigest(),
        "device_name": "github-actions-public-staging",
        "platform": platform.platform(),
        "nonce": nonce
    })
    request_id = created["request_id"]
    canonical = ("symbiotyc.remoteview.enrollment.v1\n" + request_id + "\n" + created["challenge"] + "\n" + created["nonce"]).encode()
    signature = b64u(private.sign(canonical))
    proof = post("/agent/enrollment-proof", {
        "request_id": request_id, "challenge": created["challenge"],
        "nonce": created["nonce"], "signature": signature
    })
    if proof.get("proven") is not True: raise RuntimeError("Ed25519 proof rejected")

    approved = post("/ci-enrollment-approve", {
        "request_id": request_id, "fingerprint": created["fingerprint"]
    }, token)
    if approved.get("ok") is not True or approved.get("approved") is not True or approved.get("online") is not False:
        raise RuntimeError("owner approval failed or returned unexpected state")
    device_id = approved["device_id"]
    owner_approved = True
    revoked_ok = False

    status_nonce = secrets.token_urlsafe(24)
    status_sig = b64u(private.sign(("symbiotyc.remoteview.enrollment.v1\n" + request_id + "\nstatus\n" + status_nonce).encode()))
    signed_status = post("/agent/enrollment-status", {
        "request_id": request_id, "nonce": status_nonce, "signature": status_sig
    })
    if signed_status.get("state") != "approved" or signed_status.get("device_id") != device_id:
        raise RuntimeError("signed post-approval device status failed")

    acl = post("/ci-enrollment-acl", {"operation": "write_file", "effect": "deny"}, token)
    if acl.get("ok") is not True or acl.get("updated", {}).get("effect") != "deny":
        raise RuntimeError("server ACL deny rule could not be persisted")
    denied = post("/ci-enrollment-deny-test", {}, token)
    if denied.get("ok") is not True or denied.get("denied") is not True:
        raise RuntimeError("server ACL did not deny write_file")

    stop = threading.Event()
    agent_errors = []
    def agent_loop():
        while not stop.is_set():
            code, value = request(BASE + "/agent/next", {"device_id": device_id}, agent_token)
            if code == 401:
                return
            if code != 200:
                agent_errors.append(f"agent poll HTTP {code}: {value}")
                time.sleep(1)
                continue
            job = value.get("job")
            if job:
                if job.get("operation") != "system_info":
                    agent_errors.append("unexpected operation in staging job")
                    continue
                result = {"version": "staging-e2e", "hostname": platform.node(),
                          "platform": platform.platform(), "system": platform.system(),
                          "release": platform.release(), "machine": platform.machine(),
                          "python": platform.python_version(), "home": os.path.expanduser("~")}
                result_code, result_value = request(BASE + "/agent/result", {
                    "device_id": device_id, "job_id": job["job_id"], "result": result
                }, agent_token)
                if result_code != 200 or result_value.get("ok") is not True:
                    agent_errors.append(f"agent result HTTP {result_code}: {result_value}")
            else:
                time.sleep(1)

    thread = threading.Thread(target=agent_loop, daemon=True)
    thread.start()
    try:
        online = None
        for _ in range(30):
            online = post("/ci-enrollment-status", {}, token)
            if online.get("online") is True: break
            time.sleep(1)
        if not online or online.get("online") is not True:
            raise RuntimeError("authenticated i/o heartbeat did not become online")
        queued = post("/ci-enrollment-execute", {}, token)
        job_id = queued.get("job_id")
        if queued.get("ok") is not True or not isinstance(job_id, str):
            raise RuntimeError("system_info job was not queued")
        result = None
        for _ in range(30):
            result = post("/ci-enrollment-job", {"job_id": job_id}, token)
            if result.get("status") in ("completed", "failed"): break
            time.sleep(1)
        if result.get("status") != "completed" or result.get("system") != "Linux":
            raise RuntimeError(f"system_info job failed: {result}")
        if agent_errors: raise RuntimeError("; ".join(agent_errors))

        audit = post("/ci-enrollment-audit", {}, token)
        events = audit.get("events", [])
        required = {
            ("enrollment.approve", "allow"),
            ("acl.set", "deny"),
            ("acl.check", "deny"),
            ("heartbeat.accepted", "allow"),
            ("job.enqueue", "allow"),
            ("job.claimed", "allow"),
            ("job.completed", "allow"),
        }
        observed = {(event.get("action"), event.get("decision")) for event in events}
        missing = sorted(required - observed)
        if missing: raise RuntimeError("durable audit ledger missing events: " + repr(missing))

        revoked = post("/ci-enrollment-revoke", {}, token)
        if revoked.get("ok") is not True or revoked.get("revoked") is not True:
            raise RuntimeError("fingerprint allowlist revoke failed")
        code, denied_after_revoke = request(BASE + "/agent/next", {"device_id": device_id}, agent_token)
        if code != 401:
            raise RuntimeError(f"revoked device credential was not rejected (HTTP {code})")
        audit_after = post("/ci-enrollment-audit", {}, token)
        if not any(e.get("action") == "allowlist.revoke" and e.get("decision") == "allow" for e in audit_after.get("events", [])):
            raise RuntimeError("allowlist revocation missing from durable audit ledger")
        revoked_ok = True
    finally:
        stop.set()
        thread.join(timeout=5)
        if "owner_approved" in locals() and owner_approved and not revoked_ok:
            try: post("/ci-enrollment-revoke", {}, token)
            except Exception as cleanup_error: print("CLEANUP_WARNING: " + str(cleanup_error), flush=True)

    cleanup = post("/ci-enrollment-cleanup-orphans", {}, token)
    print("ORPHAN_STAGING_DEVICES_REVOKED=" + str(len(cleanup.get("cleaned", []))))
    print("REMOTEVIEW_STAGING_E2E_PASS")
    print("ASSERTIONS=ed25519_proof,owner_approval,signed_status,acl_deny,heartbeat,system_info,job_lifecycle_audit,fingerprint_revoke,post_revoke_401,audit_revoke")
    return 0

if __name__ == "__main__":
    try: raise SystemExit(main())
    except Exception as exc:
        print(f"REMOTEVIEW_STAGING_E2E_FAIL: {type(exc).__name__}: {exc}", flush=True)
        raise SystemExit(1)
