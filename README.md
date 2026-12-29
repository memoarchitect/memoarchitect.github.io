# MEMO Architect website

This repository holds the public website at
[memoarchitect.com](https://memoarchitect.com). The website introduces the
MEMO product family and links each product to its guide.

## Pages and live sites

| URL | What it shows |
|---|---|
| [memoarchitect.com](https://memoarchitect.com/) | The overview of MEMO, and where each kind of reader should go |
| [memoarchitect.com/memo.html](https://memoarchitect.com/memo.html) | Ontology & Tools: the SysML v2 definitions, and the `memo` command that checks a model |
| [memoarchitect.com/memo-architect.html](https://memoarchitect.com/memo-architect.html) | MEMO Architect: diagrams, traceability, books and DHF documents |
| [memoarchitect.com/examples.html](https://memoarchitect.com/examples.html) | Examples & Case Studies: the complete device models and the small examples |
| [memoarchitect.com/talks-and-references.html](https://memoarchitect.com/talks-and-references.html) | Talks & References: talks, slides and articles, and the standards, methods and tools MEMO is based on |
| [memoarchitect.com/releases.html](https://memoarchitect.com/releases.html) | The main changes in each release |
| [memoarchitect.com/attributions.html](https://memoarchitect.com/attributions.html) | Attributions: the authors and licenses of included content |

`memo-tools.html` redirects to the Ontology & Tools page, so that old links work.

Every page has the same menu. When you change it, change it on every page.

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

The website version matches the MEMO Architect version. MEMO Ontology and MEMO
Tools can have a different patch version, but all three packages align on major
and minor versions.
