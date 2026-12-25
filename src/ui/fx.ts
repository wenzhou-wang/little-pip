const COLORS = ['#2457ff', '#f7472f', '#ffb915', '#2fc77e', '#ff7dba', '#5cc8ff'];

export const still = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function confetti(count = 70): void {
  if (still()) return;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = COLORS[i % COLORS.length];
    if (i % 3 === 0) piece.style.borderRadius = '50%';
    document.body.append(piece);
    piece.animate(
      [
        { transform: 'translate3d(0, -10vh, 0) rotate(0deg)' },
        { transform: `translate3d(${(Math.random() - 0.5) * 30}vw, 110vh, 0) rotate(${Math.random() * 900}deg)` },
      ],
      { duration: 1800 + Math.random() * 1600, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.4,.7,1)', fill: 'both' },
    ).onfinish = () => piece.remove();
  }
}

/** A burst of dots from the middle of something. */
export function sparkle(from: Element | null, count = 14): void {
  if (!from || still()) return;
  const box = from.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const speck = document.createElement('i');
    speck.className = 'speck';
    speck.style.left = `${box.x + box.width / 2}px`;
    speck.style.top = `${box.y + box.height / 2}px`;
    speck.style.background = COLORS[i % COLORS.length];
    document.body.append(speck);
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const reach = Math.min(box.width, 180) * (0.7 + Math.random() * 0.35);
    speck.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px) scale(0.3)`, opacity: 0 },
      ],
      { duration: 560, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' },
    ).onfinish = () => speck.remove();
  }
}

/** Bulge wide, squash, rebound, settle: the jelly bounce from Letter Riot. */
export function jelly(el: Element | null): void {
  if (!el || still()) return;
  el.animate(
    [
      { offset: 0, transform: 'scale(1.06, 1.04)' },
      { offset: 0.3, transform: 'scale(1.18, 1.04)' },
      { offset: 0.42, transform: 'scale(1.12, 1.14)' },
      { offset: 0.64, transform: 'scale(0.93, 0.95)' },
      { offset: 0.82, transform: 'scale(1.05, 1.04)' },
      { offset: 1, transform: 'scale(1, 1)' },
    ],
    420,
  );
}

export function shake(el: Element | null): void {
  if (!el || still()) return;
  el.animate([0, -9, 8, -6, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), 360);
}

/** Sends a copy of something flying to somewhere else. */
export function flyTo(from: Element | null, to: Element | null): void {
  if (!from || !to || still()) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.style.cssText = `position:fixed;left:${a.x}px;top:${a.y}px;width:${a.width}px;height:${a.height}px;margin:0;z-index:20;pointer-events:none;opacity:1`;
  document.body.append(ghost);
  const dx = b.x + b.width / 2 - a.x - a.width / 2;
  const dy = b.y + b.height * 0.56 - a.y - a.height / 2;
  ghost.animate(
    [
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.75 - 30}px) scale(0.8)`, offset: 0.6 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.12)` },
    ],
    { duration: 480, easing: 'ease-in' },
  ).onfinish = () => ghost.remove();
}
