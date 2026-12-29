// The two slide shows: the pictures at the top of the home page, which fade into
// each other, and the gallery, a row of pictures that moves on by itself without an
// end. Each has a button to pause it. They stand still for a visitor who asked the
// system for less motion.
const make = (tag, className) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  return element;
};
const makeButton = (className, label, action) => {
  const button = make('button', className);
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.addEventListener('click', action);
  return button;
};
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

// Calls step after every wait, while the element is on the screen and not paused.
const play = (element, wait, step) => {
  let playing = !calm.matches;
  let visible = false;
  let timer;
  const restart = () => {
    clearTimeout(timer);
    if (playing && visible && !document.hidden) timer = setTimeout(() => { step(); restart(); }, wait);
  };
  const button = makeButton('pause', '', () => { playing = !playing; draw(); restart(); });
  const draw = () => {
    button.setAttribute('aria-label', playing ? 'Pause the slide show' : 'Play the slide show');
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'}"/></svg>`;
  };
  draw();
  element.append(button);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; restart(); }, { threshold: 0.3 }).observe(element);
  document.addEventListener('visibilitychange', restart);
  return restart;
};

for (const cover of document.querySelectorAll('.cover-visual')) {
  const pictures = [...cover.querySelectorAll('img')];
  let index = 0;
  play(cover, 6000, () => {
    const next = (index + 1) % pictures.length;
    if (!pictures[next].complete) return;
    pictures[index].classList.remove('shown');
    pictures[next].classList.add('shown');
    index = next;
  });
}

for (const deck of document.querySelectorAll('.deck')) {
  const list = deck.querySelector('.deck-cards');
  const cards = [...list.children];
  // The size changes on an element inside each card, so the places where the row stops do not move.
  for (const card of cards) {
    const item = make('div', 'deck-item');
    item.append(...card.childNodes);
    card.append(item);
  }

  const middleOf = (box) => box.left + box.width / 2;
  const distance = (card) => middleOf(card.getBoundingClientRect()) - middleOf(list.getBoundingClientRect());
  const front = () => {
    const distances = cards.map((card) => Math.abs(distance(card)));
    return distances.indexOf(Math.min(...distances));
  };
  const smallest = 0.7;
  const update = () => {
    const index = front();
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    const offsets = cards.map((card) => distance(card) / step);
    offsets.forEach((offset, position) => {
      const far = Math.min(1, Math.abs(offset));
      const lost = 1 - smallest;
      const { style } = cards[position].firstElementChild;
      style.setProperty('--scale', 1 - lost * far);
      style.setProperty('--shift', -Math.sign(offset) * lost * (far / 2 + Math.max(0, Math.abs(offset) - 1)));
      style.setProperty('--near', Math.max(0, 1 - 1.6 * far));
      cards[position].style.zIndex = position === index ? 1 : 0;
    });
  };

  // The row has no end: cards from the far side move to the side that runs out.
  const middle = Math.floor(cards.length / 2);
  let current;
  const recycle = () => {
    const index = front();
    const card = cards[index];
    current = card;
    if (index === middle) return;
    const rest = distance(card);
    const active = document.activeElement;
    if (index > middle) {
      const moved = cards.splice(0, index - middle);
      cards.push(...moved);
      list.append(...moved);
    } else {
      const moved = cards.splice(index - middle);
      cards.unshift(...moved);
      list.prepend(...moved);
    }
    if (active !== document.activeElement && list.contains(active)) active.focus({ preventScroll: true });
    list.scrollLeft += distance(card) - rest;
    update();
  };

  // The row snaps only while a finger or a trackpad scrolls it (class free). At other
  // times a snap could bring back an earlier card when the window changes its size.
  list.classList.add('ready');
  let glide = 0;
  let touching = false;
  let drag = null;
  let dragged = false;
  const stop = () => {
    cancelAnimationFrame(glide);
    glide = 0;
    if (!drag) list.classList.remove('dragging');
  };
  const show = (index, duration = 600) => {
    stop();
    const card = cards[index];
    const start = list.scrollLeft;
    const way = distance(card);
    const finish = () => {
      list.scrollLeft = start + way;
      recycle();
      stop();
    };
    list.classList.remove('free');
    list.classList.add('dragging');
    if (calm.matches || duration === 0) { finish(); return; }
    let began;
    const frame = (now) => {
      began ??= now;
      const part = Math.min(1, (now - began) / duration);
      if (part === 1) { finish(); return; }
      list.scrollLeft = start + way * (part < 0.5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2);
      glide = requestAnimationFrame(frame);
    };
    glide = requestAnimationFrame(frame);
  };
  const go = (step, duration) => {
    if (!glide) recycle();
    show(Math.max(0, Math.min(front() + step, cards.length - 1)), duration);
  };

  const zoom = make('dialog', 'deck-zoom');
  const restart = play(deck, 5000, () => {
    if (!glide && !drag && !touching && !zoom.open) go(1, 1600);
  });

  const arrows = [
    ['previous', 'Previous picture', -1, 'm15 5-7 7 7 7'],
    ['next', 'Next picture', 1, 'm9 5 7 7-7 7'],
  ].map(([side, label, step, path]) => {
    const arrow = makeButton(`deck-arrow ${side}`, label, () => { go(step); restart(); });
    arrow.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
    return arrow;
  });

  let settled;
  const settle = () => {
    if (glide || drag || touching) return;
    recycle();
    list.classList.remove('free');
  };
  list.addEventListener('scroll', () => {
    update();
    clearTimeout(settled);
    settled = setTimeout(settle, 160);
  }, { passive: true });
  list.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    go(event.key === 'ArrowRight' ? 1 : -1);
    restart();
  });
  // Touch and trackpad scroll the row by themselves.
  list.addEventListener('wheel', (event) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    stop();
    list.classList.add('free');
    restart();
  }, { passive: true });
  list.addEventListener('touchstart', () => {
    touching = true;
    stop();
    list.classList.add('free');
  }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) {
    list.addEventListener(type, () => {
      touching = false;
      clearTimeout(settled);
      settled = setTimeout(settle, 160);
      restart();
    }, { passive: true });
  }

  // Dragging with a mouse.
  list.addEventListener('dragstart', (event) => event.preventDefault());
  list.addEventListener('pointerdown', (event) => {
    dragged = false;
    if (event.pointerType === 'mouse' && event.button === 0) drag = { x: event.clientX, left: list.scrollLeft };
  });
  window.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const moved = event.clientX - drag.x;
    if (!dragged && Math.abs(moved) < 6) return;
    if (!dragged) {
      stop();
      drag.left = list.scrollLeft + moved;
    }
    dragged = true;
    list.classList.add('dragging');
    list.scrollLeft = drag.left - moved;
  });
  const drop = () => {
    const moved = drag && dragged;
    drag = null;
    if (moved) { show(front()); restart(); }
  };
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);

  const picture = make('img');
  const close = makeButton('', 'Close', () => zoom.close());
  close.textContent = 'Close';
  zoom.append(close, picture);
  zoom.addEventListener('click', (event) => { if (event.target === zoom) zoom.close(); });
  zoom.addEventListener('close', restart);
  for (const card of cards) {
    card.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || !event.target.closest('a')) return;
      event.preventDefault();
      if (dragged) return;
      const index = cards.indexOf(card);
      if (index !== front()) { show(index); restart(); return; }
      const image = card.querySelector('img');
      picture.src = image.src;
      picture.alt = image.alt;
      zoom.showModal();
    });
  }

  window.addEventListener('resize', () => show(cards.indexOf(current), 0));
  deck.append(...arrows, zoom);
  show(cards.findIndex((card) => 'first' in card.dataset), 0);
}
