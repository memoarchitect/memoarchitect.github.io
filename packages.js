// The package map: a chosen package shows its row of the tables beside the map, and marks what it builds on.
// Without this script each package is a link to its row.
const map = document.querySelector('.package-map');
const info = document.querySelector('.package-info');
const items = [...map.querySelectorAll('[data-pkg]')];
const start = [...info.childNodes];

const rowOf = (name) => document.getElementById(`pkg-${name}`);
const needsOf = (name, found = new Set()) => {
  for (const link of rowOf(name).cells[3].querySelectorAll('a')) {
    const need = link.hash.slice(5);
    if (found.has(need)) continue;
    found.add(need);
    needsOf(need, found);
  }
  return found;
};
const make = (tag, ...content) => {
  const element = document.createElement(tag);
  element.append(...content);
  return element;
};

const choose = (name) => {
  const row = rowOf(name);
  const needs = row ? needsOf(name) : new Set();
  map.classList.toggle('chosen', Boolean(row));
  for (const item of items) {
    const chosen = item.dataset.pkg === name;
    item.classList.toggle('is-chosen', chosen);
    item.classList.toggle('is-used', needs.has(item.dataset.pkg));
    item.setAttribute('aria-pressed', String(chosen));
  }
  if (!row) {
    info.replaceChildren(...start);
    return;
  }
  const [title, contents, examples, needed] = row.cells;
  const copy = (cell) => [...cell.cloneNode(true).childNodes];
  const direct = make('p', make('strong', 'Builds on '), needed.textContent.trim());
  const code = make('pre', `npm install @memoarchitect/${title.textContent}\n\nimport ${row.dataset.import}::*;`);
  info.replaceChildren(
    make('h3', title.textContent), make('p', ...copy(contents)),
    make('p', make('strong', 'For example '), ...copy(examples)), direct, code,
  );
};

for (const item of items) {
  item.setAttribute('role', 'button');
  item.addEventListener('click', (event) => {
    event.preventDefault();
    choose(item.classList.contains('is-chosen') ? 'ontology' : item.dataset.pkg);
    if (info.getBoundingClientRect().top > innerHeight - 120) info.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  item.addEventListener('keydown', (event) => {
    if (event.key !== ' ') return;
    event.preventDefault();
    item.click();
  });
}
choose('ontology');
