import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const htmlFiles = readdirSync(root).filter((name) => name.endsWith('.html'));
const failures = [];
// Each product page, with the packages whose install command it shows.
const productPages = {
  'memo.html': {
    docsUrl: 'https://memoarchitect.com/memo/',
    repoUrl: 'https://github.com/memoarchitect/memo',
    packages: { '@memoarchitect/ontology': pkg.memoVersions.ontology, '@memoarchitect/tools': pkg.memoVersions.tools },
  },
  'memo-architect.html': {
    docsUrl: 'https://memoarchitect.com/memo-architect/',
    repoUrl: 'https://github.com/memoarchitect/memo-architect',
    packages: { '@memoarchitect/architect': pkg.memoVersions.architect },
  },
};

// The addresses of the stylesheet and the scripts hold a hash of their content.
// A browser that kept an older copy then loads the new one together with the new page.
const versioned = (file) =>
  `${file}?v=${createHash('sha256').update(readFileSync(resolve(root, file))).digest('hex').slice(0, 10)}`;
const stylesUrl = versioned('styles.css');
const sideMenuUrl = versioned('side-menu.js');
const deckUrl = versioned('deck.js');
const topMenuUrl = versioned('top-menu.js');
const packagesUrl = versioned('packages.js');

// Pages kept only so that old links work. They have no menu or footer.
const redirects = ['memo-tools.html'];

const menuOf = (html) =>
  html.slice(html.indexOf('<nav'), html.indexOf('</nav>')).replaceAll(' class="active" aria-current="page"', '');
const homeMenu = menuOf(readFileSync(resolve(root, 'index.html'), 'utf8'));
const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));

for (const name of htmlFiles) {
  const path = resolve(root, name);
  const html = readFileSync(path, 'utf8');

  const product = productPages[name];
  if (product) {
    for (const [packageName, version] of Object.entries(product.packages)) {
      if (!html.includes(`npm install --save-exact ${packageName}@${version}`)) {
        failures.push(`${name}: missing npm installation command for ${packageName}@${version}`);
      }
      const npmUrl = `https://www.npmjs.com/package/${packageName}`;
      if (!html.includes(npmUrl)) failures.push(`${name}: missing its npm package URL ${npmUrl}`);
    }
    if (!html.includes(product.docsUrl)) failures.push(`${name}: missing its documentation URL ${product.docsUrl}`);
    if (!html.includes(product.repoUrl)) failures.push(`${name}: missing its GitHub repository URL ${product.repoUrl}`);
    if (!html.includes('1.0 stability guarantee.')) failures.push(`${name}: missing the 1.0 stability guarantee notice`);
  }
  for (const [, packageName, version] of html.matchAll(/(@memoarchitect\/[a-z-]+)@(\d+\.\d+\.\d+)/g)) {
    const expected = pkg.memoVersions[packageName.split('/')[1]] ?? pkg.memoVersions.ontology;
    if (version !== expected) failures.push(`${name}: ${packageName}@${version} must be ${expected}`);
  }
  if (!redirects.includes(name)) {
    if (!html.includes(`<link rel="stylesheet" href="${stylesUrl}">`)) {
      failures.push(`${name}: the stylesheet address must be ${stylesUrl}`);
    }
    if (!html.includes(`<script type="module" src="${topMenuUrl}"></script>`)) {
      failures.push(`${name}: the top menu address must be ${topMenuUrl}`);
    }
    if (html.includes('class="deck"') && !html.includes(`<script type="module" src="${deckUrl}"></script>`)) {
      failures.push(`${name}: the deck address must be ${deckUrl}`);
    }
    if (html.includes('class="package-map"') && !html.includes(`<script type="module" src="${packagesUrl}"></script>`)) {
      failures.push(`${name}: the package map address must be ${packagesUrl}`);
    }
    if (name !== 'index.html') {
      if (!html.includes(`<script type="module" src="${sideMenuUrl}"></script>`)) {
        failures.push(`${name}: the side menu address must be ${sideMenuUrl}`);
      }
      if (!html.includes('<aside class="side-menu"')) failures.push(`${name}: missing the place for the side menu`);
    }
    if (menuOf(html) !== homeMenu) failures.push(`${name}: the menu differs from the menu of index.html`);
    if (!html.slice(html.indexOf('<footer')).includes(` ${pkg.version}`)) {
      failures.push(`${name}: the footer does not name version ${pkg.version}`);
    }
  }
  if (html.includes('memoarchitect.github.io')) {
    failures.push(`${name}: use the canonical memoarchitect.com documentation URL`);
  }

  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(?:https?:|mailto:)/.test(target)) continue;
    const [path, hash] = target.split('#');
    const file = path === '/' ? 'index.html' : path.split('?', 1)[0].replace(/^\//, '') || name;
    if (!existsSync(resolve(root, file))) {
      failures.push(`${name}: missing local target ${target}`);
    } else if (hash && !idsOf(readFileSync(resolve(root, file), 'utf8')).has(hash)) {
      failures.push(`${name}: no section for ${target}`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`Checked ${htmlFiles.length} website pages; product versions and local links resolve.`);
