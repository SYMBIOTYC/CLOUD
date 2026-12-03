---
title: Contributing and Catalog Updates
description: Learn the evidence, security and validation requirements for contributing public-safe Symbiotyc Cloud catalog and documentation updates.
---

# Contributing

## Before adding information

1. Search this documentation and the relevant public registry first.
2. Identify the owning repository and canonical source.
3. Capture the source revision, observation time and evidence class.
4. Confirm the data is safe for public publication.
5. Update the relevant catalog table and machine-readable artifact in the same change.
6. Run the site build and schema validation.
7. Open a PR and include read-back evidence.

## Public disclosure gate

Do not publish secret values, credentials, tokens, private endpoints, customer data, non-public hostnames, internal security findings or implementation details from private repositories. A public mirror may contain only allowlisted, sanitized information.

## Row schema

Every component, parameter, relation, API and agent row must have a stable ID, sector, status, observed timestamp, source reference, confidence and notes. Parameters require type/unit/scope. Relations require from/to IDs and relation type. APIs require method/path/auth/side-effect and request/response schema status. Agents require capability IDs and authorization state.

## Table-first discovery rule

Before performing external discovery, search the existing tables by ID, sector and aliases. If a fresh row answers the question, reuse it. If it is stale or incomplete, revalidate only the missing fields and update the row with the new evidence.
