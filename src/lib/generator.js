/**
 * Dork Maker Pro — OSINT-safe, rich combination generator.
 * Focuses on footprints + structural patterns for public e‑commerce sites.
 * Avoids queries intended to collect sensitive private data.
 */

// Platform footprints/patterns
const PLATFORM = {
  generic: {
    footprints: [
      '{kw}', '"{kw}"', 'intitle:"{kw}"', 'inurl:{kw}', 'intext:"{kw}"'
    ],
    structural: [
      'site:{domain} "{kw}"',
      'site:*.{domain} "{kw}"'
    ]
  },
  shopify: {
    footprints: [
      'site:myshopify.com "{kw}"',
      'site:*.myshopify.com "{kw}"',
      '"Powered by Shopify" "{kw}"',
      'intitle:Shopify "{kw}"',
      'inurl:/collections "{kw}"',
      'inurl:/products "{kw}"',
      '(inurl:collections OR inurl:products) "{kw}"'
    ],
    structural: [
      'site:{domain} (inurl:collections OR inurl:products) "{kw}"',
      'site:*.{domain} (inurl:collections OR inurl:products) "{kw}"',
      'site:{domain} intitle:"{kw}"',
      'site:{domain} inurl:{kw}',
    ]
  },
  shoplazza: {
    footprints: [
      'site:*.myshoplaza.com "{kw}"',
      '"Powered by Shoplazza" "{kw}"',
      'intitle:Shoplazza "{kw}"',
      'inurl:/product "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/product "{kw}"'
    ]
  },
  woocommerce: {
    footprints: [
      '"Powered by WooCommerce" "{kw}"',
      'intitle:WooCommerce "{kw}"',
      'inurl:/product "{kw}"',
      'inurl:wc-api "{kw}"',
      '(inurl:/product/ OR inurl:/shop/) "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/product/ "{kw}"',
      'site:{domain} inurl:/shop/ "{kw}"'
    ]
  },
  magento: {
    footprints: [
      '"Powered by Magento" "{kw}"',
      'intitle:Magento "{kw}"',
      'inurl:/catalog/product/view "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/catalog/product/view "{kw}"'
    ]
  },
  opencart: {
    footprints: [
      '"Powered by OpenCart" "{kw}"',
      'intitle:OpenCart "{kw}"',
      'inurl:index.php?route=product/product "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:index.php?route=product/product "{kw}"'
    ]
  },
  bigcommerce: {
    footprints: [
      '"Powered by BigCommerce" "{kw}"',
      'intitle:BigCommerce "{kw}"',
      '(inurl:/products OR inurl:/cart.php) "{kw}"'
    ],
    structural: [
      'site:{domain} (inurl:/products OR inurl:/cart.php) "{kw}"'
    ]
  },
  prestashop: {
    footprints: [
      '"Powered by PrestaShop" "{kw}"',
      'intitle:PrestaShop "{kw}"',
      'inurl:/index.php?id_product= "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/index.php?id_product= "{kw}"'
    ]
  },
  wix: {
    footprints: [
      '"Powered by Wix" "{kw}"',
      'intitle:Wix "{kw}"',
      'inurl:/product-page/ "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/product-page/ "{kw}"'
    ]
  },
  squarespace: {
    footprints: [
      '"Powered by Squarespace" "{kw}"',
      'intitle:Squarespace "{kw}"',
      'inurl:/products/ "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/products/ "{kw}"'
    ]
  },
  weebly: {
    footprints: [
      '"Powered by Weebly" "{kw}"',
      'intitle:Weebly "{kw}"',
      'inurl:/store/p/ "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/store/p/ "{kw}"'
    ]
  },
  ecwid: {
    footprints: [
      '"Powered by Ecwid" "{kw}"',
      'intitle:Ecwid "{kw}"',
      'inurl:/s/ "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/s/ "{kw}"'
    ]
  },
  vtex: {
    footprints: [
      'intitle:VTEX "{kw}"',
      'inurl:/p "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/p "{kw}"'
    ]
  },
  sfcc: {
    footprints: [
      '"Salesforce Commerce Cloud" "{kw}"',
      'inurl:/on/demandware.store/ "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/on/demandware.store/ "{kw}"'
    ]
  },
  shopline: {
    footprints: [
      '"Powered by SHOPLINE" "{kw}"',
      'inurl:/products/ "{kw}"'
    ],
    structural: [
      'site:{domain} inurl:/products/ "{kw}"'
    ]
  }
};

const EXTRAS = {
  indexOf: ['"index of" {kw}', '"directory listing" {kw}'],
  sitemapRobots: ['site:{domain} (inurl:sitemap.xml OR inurl:robots.txt)'],
  cacheRelated: (kw) => [`cache:${kw}`, `related:${kw}`],
  filetypes: (extensions) => extensions.map(ext => `filetype:${ext} "{kw}"`)
};

const EXCLUDES = [
  '-inurl:wp-admin', '-inurl:admin', '-inurl:cart', '-inurl:checkout', '-inurl:login'
];

function uniq(arr) { return Array.from(new Set(arr.filter(Boolean))); }

function scaffoldDomainHint(query) {
  const m = query.match(/([a-z0-9-]+\.[a-z]{2,})(\/[\S]*)?$/i);
  return m ? m[1] : '{domain.com}';
}

function expandOperators(kw, domain, opts) {
  const out = [];
  if (opts.quotes) out.push(`"${kw}"`);
  if (opts.inurl) out.push(`inurl:${kw}`);
  if (opts.intitle) out.push(`intitle:"${kw}"`);
  if (opts.intext) out.push(`intext:"${kw}"`);
  if (opts.site) out.push(`site:${opts.site===true?domain:opts.site} "${kw}"`);
  if (opts.starSubdomain) out.push(`site:*.${domain} "${kw}"`);
  if (opts.orGroups) out.push(`(intitle:"${kw}" OR inurl:${kw} OR intext:"${kw}")`);
  if (opts.excludeAdmin) out.push(EXCLUDES.join(' '));
  return out;
}

export function generateDorks({
  query = '',
  platforms = ['generic'],
  operators = {},
  extras = {},
  aggressive = false,
  limit = 600
} = {}) {
  const kw = query.trim();
  if (!kw) return { list: [], count: 0 };
  const domain = scaffoldDomainHint(kw);

  let list = [];

  // Platforms cross with footprints + structural
  for (const p of platforms) {
    const def = PLATFORM[p] || PLATFORM.generic;
    const group = [];
    (def.footprints || []).forEach(t => group.push(t.replaceAll('{kw}', kw).replaceAll('{domain}', domain)));
    (def.structural || []).forEach(t => group.push(t.replaceAll('{kw}', kw).replaceAll('{domain}', domain)));
    list = list.concat(group);
  }

  // Operator expansions
  list = list.concat(expandOperators(kw, domain, {
    quotes: !!operators.quotes,
    inurl: !!operators.inurl,
    intitle: !!operators.intitle,
    intext: !!operators.intext,
    site: operators.site || false,
    starSubdomain: !!operators.starSubdomain,
    orGroups: !!operators.orGroups,
    excludeAdmin: !!operators.excludeAdmin
  }));

  // Extras
  if (extras.indexOf) list = list.concat(EXTRAS.indexOf.map(t => t.replace('{kw}', kw).replace('{domain}', domain)));
  if (extras.sitemapRobots) list = list.concat(EXTRAS.sitemapRobots.map(t => t.replace('{kw}', kw).replace('{domain}', domain)));
  if (operators.cacheRelated || extras.cacheRelated) list = list.concat(EXTRAS.cacheRelated(kw));
  if (Array.isArray(extras.ext) && extras.ext.length) list = list.concat(EXTRAS.filetypes(extras.ext).map(t => t.replace('{kw}', kw)));

  // Aggressive mode: combine with site filters and OR groups
  if (aggressive) {
    const base = list.slice(0);
    const combos = [];
    for (const q of base) {
      combos.push(`(${q}) site:${domain}`);
      combos.push(`(${q}) site:*.${domain}`);
      combos.push(`(${q}) (${EXCLUDES.join(' ')})`);
    }
    list = list.concat(combos);
  }

  list = uniq(list);
  if (limit && limit > 0) list = list.slice(0, Math.min(limit, 1000));
  return { list, count: list.length };
}
