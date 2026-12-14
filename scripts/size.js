/**
 * Reports gzipped sizes and fails when a budget is exceeded.
 * - full bundles (every component);
 * - each per-component ES module with everything it loads (its shared chunks included).
 * `node scripts/size.js --analyze` also prints the size of each module of the full bundle.
 */
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const KB = 1024;
/** Full bundles: one hundred components, highlight.js core and 10 languages, marked, DOMPurify. */
const BUNDLES = {
  'dist/vitrine.min.js': 763 * KB,
  'dist/vitrine.esm.js': 763 * KB,
  // Only finds the elements of a page and imports their modules.
  'dist/vitrine-loader.js': 2 * KB,
};
/** Per-component modules (what a page using only that element downloads). */
const COMPONENTS = {
  'vt-code': 63 * KB,
  'vt-markdown': 82 * KB,
  'vt-json': 67 * KB,
  'vt-csv': 64 * KB,
  'vt-tags': 34 * KB,
  'vt-diff': 69 * KB,
  'vt-terminal': 66 * KB,
  'vt-tree': 65 * KB,
  'vt-http': 75 * KB,
  'vt-log': 68 * KB,
  'vt-env': 64 * KB,
  'vt-chart': 65 * KB,
  'vt-openapi': 67 * KB,
  'vt-timeline': 64 * KB,
  'vt-flowtime': 64 * KB,
  'vt-git': 67 * KB,
  'vt-job': 67 * KB,
  'vt-hex': 58 * KB,
  'vt-regex': 67 * KB,
  'vt-toml': 71 * KB,
  'vt-cron': 69 * KB,
  'vt-jwt': 68 * KB,
  'vt-xml': 69 * KB,
  'vt-cert': 70 * KB,
  'vt-yaml': 69 * KB,
  'vt-table': 74 * KB,
  'vt-status': 65 * KB,
  'vt-calendar': 70 * KB,
  'vt-pricing': 64 * KB,
  'vt-faq': 62 * KB,
  'vt-gallery': 62 * KB,
  'vt-stats': 63 * KB,
  'vt-testimonials': 62 * KB,
  'vt-countdown': 62 * KB,
  'vt-field': 67 * KB,
  'vt-board': 71 * KB,
  'vt-search': 65 * KB,
  'vt-upload': 66 * KB,
  'vt-menu': 64 * KB,
  'vt-date-picker': 68 * KB,
  'vt-install': 31 * KB,
  'vt-download': 66 * KB,
  'vt-contributors': 65 * KB,
  'vt-lifecycle': 65 * KB,
  'vt-advisories': 67 * KB,
  'vt-licenses': 66 * KB,
  'vt-icon-picker': 33 * KB,
  'vt-workflow': 70 * KB,
  'vt-access-log': 69 * KB,
  'vt-password': 42 * KB,
  'vt-secret': 38 * KB,
  'vt-version': 38 * KB,
  'vt-consent': 36 * KB,
  'vt-changelog': 67 * KB,
  'vt-repo': 64 * KB,
  'vt-compare': 33 * KB,
  'vt-describe': 65 * KB,
  'vt-treemap': 65 * KB,
  'vt-flame': 63 * KB,
  'vt-heatmap': 63 * KB,
  'vt-pivot': 64 * KB,
  'vt-sql': 71 * KB,
  'vt-test-report': 70 * KB,
  'vt-trace': 66 * KB,
  'vt-notebook': 87 * KB,
  'vt-math': 64 * KB,
  'vt-diagram': 62 * KB,
  'vt-ioc': 63 * KB,
  'vt-cvss': 65 * KB,
  'vt-headers': 64 * KB,
  'vt-email': 66 * KB,
  'vt-dns': 66 * KB,
  'vt-whois': 73 * KB,
  'vt-nmap': 65 * KB,
  'vt-url': 69 * KB,
  'vt-hash': 63 * KB,
  'vt-waterfall': 68 * KB,
  'vt-yara': 68 * KB,
  'vt-sigma': 67 * KB,
  'vt-pcap': 43 * KB,
  'vt-semver': 64 * KB,
  'vt-contrast': 64 * KB,
  'vt-sbom': 67 * KB,
  'vt-dockerfile': 66 * KB,
  'vt-lighthouse': 64 * KB,
  'vt-a11y': 63 * KB,
  'vt-cookies': 64 * KB,
  'vt-redirects': 63 * KB,
  'vt-screenshot': 63 * KB,
  'vt-domains': 66 * KB,
  'vt-map': 83 * KB,
  'vt-alert': 18 * KB,
  'vt-banner': 18 * KB,
  'vt-empty-state': 18 * KB,
  'vt-loading-button': 21 * KB,
  'vt-loading-message': 18 * KB,
  'vt-loading-overlay': 18 * KB,
  'vt-loading-steps': 23 * KB,
  'vt-page-progress': 17 * KB,
  'vt-progress': 18 * KB,
  'vt-progress-ring': 18 * KB,
  'vt-skeleton': 18 * KB,
  'vt-spinner': 17 * KB,
  'vt-toast': 20 * KB,
  'vt-pagination': 22 * KB,
  'vt-typing': 17 * KB,
};

const rawCss = {
  name: 'raw-css',
  /** @param {import('esbuild').PluginBuild} b */
  setup(b) {
    b.onResolve({ filter: /\.css\?raw$/ }, (a) => ({
      path: resolve(a.resolveDir, a.path.replace(/\?raw$/, '')),
      namespace: 'raw-css',
    }));
    b.onLoad({ filter: /.*/, namespace: 'raw-css' }, async (a) => ({
      contents: await readFile(a.path, 'utf8'),
      loader: 'text',
    }));
  },
};

let failed = false;
const report = (
  /** @type {string} */ name,
  /** @type {number} */ size,
  /** @type {number} */ budget,
) => {
  const ok = size <= budget;
  failed ||= !ok;
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(22)} ${(size / KB).toFixed(1).padStart(6)} KB gzip (budget ${budget / KB} KB)`,
  );
};

for (const [file, budget] of Object.entries(BUNDLES))
  report(file, gzipSync(await readFile(file)).length, budget);

for (const [name, budget] of Object.entries(COMPONENTS)) {
  const result = await build({
    entryPoints: [`src/entries/${name}.js`],
    bundle: true,
    minify: true,
    format: 'esm',
    write: false,
    plugins: [rawCss],
    logLevel: 'silent',
  });
  report(`${name} (module)`, gzipSync(result.outputFiles[0].contents).length, budget);
}

if (process.argv.includes('--analyze')) {
  const result = await build({
    entryPoints: ['src/index.js'],
    bundle: true,
    minify: true,
    format: 'esm',
    write: false,
    metafile: true,
    plugins: [rawCss],
  });
  /** @type {Record<string, number>} */
  const groups = {};
  for (const [file, info] of Object.entries(Object.values(result.metafile.outputs)[0].inputs)) {
    const key = /highlight\.js\/(?:lib|es)\/languages\//.test(file)
      ? `highlight.js language: ${file.split('/').pop()}`
      : file.includes('node_modules/')
        ? file.split('node_modules/')[1].split('/')[0]
        : file;
    groups[key] = (groups[key] ?? 0) + info.bytesInOutput;
  }
  for (const [key, bytes] of Object.entries(groups).sort((a, b) => b[1] - a[1])) {
    console.log(`${(bytes / KB).toFixed(1).padStart(7)} KB  ${key}`);
  }
}

if (failed) process.exit(1);
