const config = {
  title: 'Symbiotyc Cloud API Wiki',
  tagline: 'Searchable API contracts, agent catalog and platform maps',
  favicon: 'img/favicon.ico',
  url: 'https://symbiotyc.github.io',
  baseUrl: '/CLOUD/',
  organizationName: 'SYMBIOTYC',
  projectName: 'CLOUD',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',
  i18n: {
    defaultLocale: 'en',
    locales: ['en']
  },
  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          routeBasePath: '/',
          editUrl: 'https://github.com/SYMBIOTYC/CLOUD/tree/main/'
        },
        blog: false,
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css')
        }
      }
    ]
  ],
  themes: [
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        language: ['en'],
        docsRouteBasePath: '/',
        indexDocs: true,
        indexBlog: false,
        indexPages: true
      }
    ]
  ],
  themeConfig: {
    metadata: [
      {name: 'description', content: 'Public, searchable reference for Symbiotyc Cloud API contracts, agent roles, platform components, architecture and evidence status.'},
      {name: 'keywords', content: 'Symbiotyc Cloud, API catalog, agent catalog, platform architecture, compute control plane, MCP, public API contracts'},
      {property: 'og:type', content: 'website'},
      {property: 'og:site_name', content: 'Symbiotyc Cloud'},
      {property: 'og:title', content: 'Symbiotyc Cloud API Wiki'},
      {property: 'og:description', content: 'Searchable public catalog of Symbiotyc Cloud interfaces, agents, components and architectural relationships.'},
      {property: 'og:url', content: 'https://symbiotyc.github.io/CLOUD/'},
      {name: 'twitter:card', content: 'summary'},
      {name: 'twitter:title', content: 'Symbiotyc Cloud API Wiki'},
      {name: 'twitter:description', content: 'Searchable public catalog of Symbiotyc Cloud interfaces, agents, components and architecture.'}
    ],
    navbar: {
      title: 'Symbiotyc Cloud API',
      items: [
        {to: '/api-catalog', label: 'API Catalog', position: 'left'},
        {to: '/agent-catalog', label: 'Agent Catalog', position: 'left'},
        {to: '/component-catalog', label: 'Components', position: 'left'},
        {to: '/relationship-map', label: 'TechMap', position: 'left'},
        {href: 'https://github.com/SYMBIOTYC/CLOUD', label: 'GitHub', position: 'right'}
      ]
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Platform',
          items: [
            {label: 'Public API Catalog', to: '/api-catalog'},
            {label: 'Agent Catalog', to: '/agent-catalog'},
            {label: 'Component Catalog', to: '/component-catalog'}
          ]
        },
        {
          title: 'Source',
          items: [
            {label: 'CLOUD repository', href: 'https://github.com/SYMBIOTYC/CLOUD'},
            {label: 'Ecosystem Registry', href: 'https://github.com/SYMBIOTYC/Ecosystem-Registry'},
            {label: 'GROUP Compute Control Plane', href: 'https://github.com/SYMBIOTYC/GROUP'}
          ]
        }
      ],
      copyright: 'Symbiotyc Cloud. Public-safe documentation; verify status and source timestamps before use.'
    },
    prism: {
      additionalLanguages: ['bash', 'json', 'yaml', 'toml', 'http']
    }
  }
};
module.exports = config;
