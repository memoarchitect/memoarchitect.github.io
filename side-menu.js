// The side menu of every page except the home page. The pages are listed here,
// once. The sections of the open page are read from the page itself.
const pages = [
  ['memo.html', 'Ontology & Tools'],
  ['memo-architect.html', 'Architect'],
  ['examples.html', 'Examples & Case Studies'],
  ['talks.html', 'Talks & Articles'],
  ['releases.html', 'Release notes'],
  ['attributions.html', 'Attributions'],
];

const menu = document.querySelector('.side-menu');
const topbar = document.querySelector('.topbar');
const current = location.pathname.split('/').pop().replace(/(\.html)?$/, '.html');

const make = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
};
const makeLink = (href, text) => {
  const link = make('a', '', text);
  link.href = href;
  return link;
};

const sections = [...document.querySelectorAll('main section[id]')].map((section) => {
  const title = section.getAttribute('aria-label') ?? section.querySelector('summary, h2').textContent.trim();
  return { section, link: makeLink(`#${section.id}`, title) };
});

const button = make('button', 'side-menu-button', 'Menu');
button.type = 'button';
button.setAttribute('aria-expanded', 'false');
button.setAttribute('aria-controls', 'side-menu-list');
const setOpen = (open) => {
  button.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
};
button.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !menu.classList.contains('open')) return;
  setOpen(false);
  button.focus();
});

const list = make('ul');
list.id = 'side-menu-list';
for (const [href, title] of pages) {
  const item = make('li');
  const link = makeLink(href, title);
  item.append(link);
  if (href === current) {
    link.setAttribute('aria-current', 'page');
    const inner = make('ul');
    for (const { link: sectionLink } of sections) {
      const row = make('li');
      sectionLink.addEventListener('click', () => setOpen(false));
      row.append(sectionLink);
      inner.append(row);
    }
    item.append(inner);
  }
  list.append(item);
}
menu.append(button, list);

// The height of what stays at the top of the window, for the menu and for links to sections.
const measure = () => {
  const bar = getComputedStyle(topbar).position === 'sticky' ? topbar.offsetHeight : 0;
  const folded = getComputedStyle(button).display === 'none' ? 0 : button.offsetHeight;
  document.documentElement.style.setProperty('--bar', `${bar}px`);
  document.documentElement.style.setProperty('--covered', `${bar + folded}px`);
  return bar + folded;
};

const highlight = () => {
  const line = measure() + 60;
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const passed = sections.filter(({ section }) => section.getBoundingClientRect().top <= line);
  const target = sections.find(({ section }) => `#${section.id}` === location.hash);
  let reading = passed.at(-1);
  // The last sections can be too short to reach the top of the window.
  if (atEnd && window.scrollY > 0) reading = target && !passed.includes(target) ? target : sections.at(-1);
  for (const entry of sections) {
    if (entry === reading) entry.link.setAttribute('aria-current', 'location');
    else entry.link.removeAttribute('aria-current');
  }
};
let waiting = false;
const update = () => {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => {
    waiting = false;
    highlight();
  });
};
for (const event of ['scroll', 'resize', 'hashchange', 'load']) window.addEventListener(event, update, { passive: true });
highlight();
