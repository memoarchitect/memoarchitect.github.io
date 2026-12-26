import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const htmlFiles = readdirSync(root).filter((name) => name.endsWith('.html'));
const failures = [];
const packagePages = {
  'memo.html': {
    packageName: '@memoarchitect/ontology',
    version: pkg.memoVersions.ontology,
    docsUrl: 'https://memoarchitect.com/memo/',
    repoUrl: 'https://github.com/memoarchitect/memo',
    npmUrl: 'https://www.npmjs.com/package/@memoarchitect/ontology',
  },
  'memo-tools.html': {
    packageName: '@memoarchitect/tools',
    version: pkg.memoVersions.tools,
    docsUrl: 'https://memoarchitect.com/memo-tools/',
    repoUrl: 'https://github.com/memoarchitect/memo/tree/main/packages/tools',
    npmUrl: 'https://www.npmjs.com/package/@memoarchitect/tools',
  },
  'memo-architect.html': {
    packageName: '@memoarchitect/architect',
    version: pkg.memoVersions.architect,
    docsUrl: 'https://memoarchitect.com/memo-architect/',
    repoUrl: 'https://github.com/memoarchitect/memo-architect',
    npmUrl: 'https://www.npmjs.com/package/@memoarchitect/architect',
  },
};

for (const name of htmlFiles) {
  const path = resolve(root, name);
  const html = readFileSync(path, 'utf8');

  const product = packagePages[name];
  if (product && !html.includes(`npm install --save-exact ${product.packageName}@${product.version}`)) {
    failures.push(`${name}: missing npm installation command for ${product.packageName}@${product.version}`);
  }
  if (product && !html.includes(product.docsUrl)) {
    failures.push(`${name}: missing its documentation URL ${product.docsUrl}`);
  }
  if (product && !html.includes(product.repoUrl)) {
    failures.push(`${name}: missing its GitHub repository URL ${product.repoUrl}`);
  }
  if (product && !html.includes(product.npmUrl)) {
    failures.push(`${name}: missing its npm package URL ${product.npmUrl}`);
  }
  const footer = html.slice(html.indexOf('<footer'));
  if (product && !footer.includes(` ${product.version}`)) {
    failures.push(`${name}: the footer does not name version ${product.version}`);
  }
  if (product && !html.includes('1.0 stability guarantee.')) {
    failures.push(`${name}: missing the 1.0 stability guarantee notice`);
  }
  if (html.includes('memoarchitect.github.io')) {
    failures.push(`${name}: use the canonical memoarchitect.com documentation URL`);
  }

  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(?:https?:|mailto:|#|\/)/.test(target)) continue;
    const local = target.split(/[?#]/, 1)[0];
    if (local && !existsSync(resolve(root, local))) {
      failures.push(`${name}: missing local target ${target}`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`Checked ${htmlFiles.length} website pages; product versions and local links resolve.`);
