# MEMO Architect website

This repository holds the public website at
[memoarchitect.com](https://memoarchitect.com). The website introduces the
MEMO product family and links each product to its guide.

## Pages and live sites

| URL | What it shows |
|---|---|
| [memoarchitect.com](https://memoarchitect.com/) | A short landing page: what MEMO is, and three cards that lead to the main pages |
| [memoarchitect.com/memo.html](https://memoarchitect.com/memo.html) | Ontology & Tools: the SysML v2 definitions, and the `memo` command that checks a model |
| [memoarchitect.com/packages.html](https://memoarchitect.com/packages.html) | Packages: what each package of the ontology holds, what it builds on, which one to install and how to extend one |
| [memoarchitect.com/memo-architect.html](https://memoarchitect.com/memo-architect.html) | MEMO Architect: diagrams, traceability, books and DHF documents |
| [memoarchitect.com/examples.html](https://memoarchitect.com/examples.html) | Examples & Case Studies: the complete device models and the small examples |
| [memoarchitect.com/talks.html](https://memoarchitect.com/talks.html) | Talks & Articles: talks, slides and articles, why MEMO exists, and the repositories |
| [memoarchitect.com/community.html](https://memoarchitect.com/community.html) | Community: where to ask, suggest, report and contribute. memoarchitect.com/community/ redirects here |
| [memoarchitect.com/releases.html](https://memoarchitect.com/releases.html) | The main changes in each release |
| [memoarchitect.com/attributions.html](https://memoarchitect.com/attributions.html) | Attributions: the authors and licenses of included content, and the standards, methods and tools MEMO is based on |

`memo-tools.html` redirects to the Ontology & Tools page, so that old links work.

`packages.js` reads the tables of the packages page for the map at its top. When a
package changes, change its row.

Every page has the same menu. When you change it, change it on every page.

Every page except the home page has a side menu. `side-menu.js` lists the pages
once, and reads the sections of the open page from the page itself: each
`section` with an `id`.

Pages link `styles.css` and `side-menu.js` with `?v=` and a hash of the content,
so that a browser never combines a new page with an older copy. When you change
one of the two files, `npm run check` gives the new address.

Other repositories publish these sites under the same domain:

| URL | Source |
|---|---|
| [memoarchitect.com/memo](https://memoarchitect.com/memo/) | The ontology and tools documentation, from [memo](https://github.com/memoarchitect/memo) |
| [memoarchitect.com/memo-architect](https://memoarchitect.com/memo-architect/) | The Architect documentation, from [memo-architect](https://github.com/memoarchitect/memo-architect) |
| [memoarchitect.com/examples](https://memoarchitect.com/examples/) | The live small examples, from [examples](https://github.com/memoarchitect/examples) |
| [memoarchitect.com/memo-gpca-example](https://memoarchitect.com/memo-gpca-example/) | The live GPCA infusion pump model, from [memo-gpca-example](https://github.com/memoarchitect/memo-gpca-example) |
| [memoarchitect.com/memo-surgical-robotics-example](https://memoarchitect.com/memo-surgical-robotics-example/) | The live surgical robot and robot cell models, from [memo-surgical-robotics-example](https://github.com/memoarchitect/memo-surgical-robotics-example) |

## Development

The site is static HTML, CSS and assets. It has no build step. To examine it
locally, open `index.html` through a local web server.

Before you publish, run the repository check:

```bash
npm run check
```

The check makes sure that each product page has the install command for the
version in `package.json`, that every page has the same menu, and that all
local links and section links resolve.

## Publishing

GitHub Pages serves the `main` branch from the repository root. A rule on
`main` accepts changes only from a pull request. When you merge a pull
request, GitHub Pages publishes the site. The `CNAME` file sets the production domain.

CAUTION: Keep `CNAME` at the repository root. If you move or delete it, the
site stops at memoarchitect.com.

## Release alignment

The website version matches the MEMO Architect version. Each package of MEMO has
its own version, and all of them share the first number. `memoVersions` in
`package.json` holds the versions that the install commands name.
