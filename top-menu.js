// The submenus of the top bar. A pointer opens them by hovering, in styles.css.
// The arrow button opens them on touch screens and by keyboard.
const groups = [...document.querySelectorAll('.nav-group')];
const setOpen = (group, open) => {
  group.classList.toggle('open', open);
  group.querySelector('button').setAttribute('aria-expanded', String(open));
};

for (const group of groups) {
  const button = group.querySelector('button');
  button.addEventListener('click', () => {
    const open = !group.classList.contains('open');
    for (const other of groups) setOpen(other, other === group && open);
  });
  group.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !group.contains(event.relatedTarget)) setOpen(group, false);
  });
  group.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !group.classList.contains('open')) return;
    setOpen(group, false);
    button.focus();
  });
  for (const link of group.querySelectorAll('li a')) link.addEventListener('click', () => setOpen(group, false));
}
document.addEventListener('click', (event) => {
  for (const group of groups) if (!group.contains(event.target)) setOpen(group, false);
});
