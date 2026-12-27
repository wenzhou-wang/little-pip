import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { ColorName, Load, Look, ShapeName } from '../core/types';
import { word } from '../core/words';
import { artUrl } from './art';

export const PAINT: Record<ColorName, [light: string, dark: string]> = {
  red: ['#ff6a5c', '#f0342a'],
  orange: ['#ffab4a', '#ff8412'],
  yellow: ['#ffdc4a', '#ffbf0a'],
  green: ['#54d98a', '#1fb35c'],
  blue: ['#5a96ff', '#1f5cf5'],
  purple: ['#ad7dff', '#7c3fe4'],
  pink: ['#ff9ccc', '#ff62aa'],
  brown: ['#b9794c', '#8b5230'],
};

/** Gradients that the drawings share. Goes on the page once. */
export const Defs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      {Object.entries(PAINT).map(([name, [light, dark]]) => (
        <linearGradient key={name} id={`paint-${name}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={light} />
          <stop offset="1" stop-color={dark} />
        </linearGradient>
      ))}
      <radialGradient id="pip-body" cx="0.4" cy="0.28" r="0.85">
        <stop offset="0" stop-color="#ffeb7a" />
        <stop offset="0.55" stop-color="#ffd22e" />
        <stop offset="1" stop-color="#ffb30f" />
      </radialGradient>
      <linearGradient id="pip-shell" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset="1" stop-color="#e9edf9" />
      </linearGradient>
    </defs>
  </svg>
);

const SHAPES: Record<ShapeName, { d: string; face: number }> = {
  circle: { d: 'M50 10 A40 40 0 1 1 49.9 10 Z', face: 50 },
  oval: { d: 'M50 22 A42 28 0 1 1 49.9 22 Z', face: 50 },
  square: { d: 'M16 16 H84 V84 H16 Z', face: 50 },
  rectangle: { d: 'M10 28 H90 V72 H10 Z', face: 50 },
  triangle: { d: 'M50 14 L89 82 H11 Z', face: 62 },
  star: { d: 'M50 10 L61.8 36.5 L90.5 39.8 L69 59.2 L75 87.6 L50 73 L25 87.6 L31 59.2 L9.5 39.8 L38.2 36.5 Z', face: 52 },
  heart: { d: 'M50 86 C16 62 10 46 10 34 C10 18 22 12 31 12 C41 12 47 18 50 26 C53 18 59 12 69 12 C78 12 90 18 90 34 C90 46 84 62 50 86 Z', face: 44 },
  diamond: { d: 'M50 8 L84 50 L50 92 L16 50 Z', face: 50 },
  pentagon: { d: 'M50 12 L90 41 L75 87 H25 L10 41 Z', face: 54 },
  hexagon: { d: 'M30 14 H70 L92 50 L70 86 H30 L8 50 Z', face: 50 },
};

export function Shape({ shape, color }: { shape: ShapeName; color: ColorName }) {
  const { d, face } = SHAPES[shape];
  const paint = `url(#paint-${color})`;
  return (
    <svg viewBox="0 0 100 100" class="fill" role="img" aria-label={`${color} ${shape}`}>
      <path d={d} fill={paint} stroke={PAINT[color][1]} stroke-width="8" stroke-linejoin="round" />
      <path d={d} fill={paint} />
      <g fill="#23160c">
        <circle cx="40" cy={face} r="4.4" />
        <circle cx="60" cy={face} r="4.4" />
      </g>
      <g fill="#fff">
        <circle cx="41.5" cy={face - 1.5} r="1.5" />
        <circle cx="61.5" cy={face - 1.5} r="1.5" />
      </g>
      <path d={`M44.5 ${face + 7} Q50 ${face + 13} 55.5 ${face + 7}`} fill="none" stroke="#23160c" stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}

const Balloon = ({ color }: { color: ColorName }) => (
  <svg viewBox="0 0 100 100" class="fill" role="img" aria-label={`${color} balloon`}>
    <path d="M50 74 C44 82 56 88 50 98" fill="none" stroke="#9aa0b4" stroke-width="2.6" stroke-linecap="round" />
    <path d="M44 76 L50 67 L56 76 Z" fill={PAINT[color][1]} stroke={PAINT[color][1]} stroke-width="3" stroke-linejoin="round" />
    <path d="M50 4 C71 4 82 20 82 37 C82 56 64 70 50 70 C36 70 18 56 18 37 C18 20 29 4 50 4 Z" fill={`url(#paint-${color})`} />
    <path d="M32 34 C32 24 38 17 45 15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.75" />
  </svg>
);

const Pencil = ({ length, color }: { length: number; color: ColorName }) => {
  const end = 24 + length * 250;
  return (
    <svg viewBox="0 0 300 44" class="fill" preserveAspectRatio="xMinYMid meet" role="img" aria-label="pencil">
      <rect x="4" y="6" width="26" height="32" rx="9" fill="#ff9ccc" />
      <rect x="22" y="6" width="12" height="32" fill="#c9cfde" />
      <rect x="32" y="6" width={end - 62} height="32" fill={`url(#paint-${color})`} />
      <path d={`M${end - 31} 6 L${end} 19 Q${end + 5} 22 ${end} 25 L${end - 31} 38 Z`} fill="#ffdfb0" />
      <path d={`M${end - 10} 15 L${end} 19 Q${end + 5} 22 ${end} 25 L${end - 10} 29 Z`} fill="#33303d" />
    </svg>
  );
};

const Clock = ({ hour }: { hour: number }) => (
  <svg viewBox="0 0 100 100" class="fill" role="img" aria-label="clock">
    <circle cx="50" cy="50" r="46" fill="#fff" stroke="#2457ff" stroke-width="7" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = ((i + 1) / 12) * Math.PI * 2;
      return (
        <text key={i} x={50 + Math.sin(a) * 34} y={50 - Math.cos(a) * 34 + 4} class="clock-number">
          {i + 1}
        </text>
      );
    })}
    <g stroke-linecap="round" stroke="#101014">
      <path d="M50 50 V24" stroke-width="4" />
      <path d="M50 50 V32" stroke-width="7" stroke="#f7472f" transform={`rotate(${hour * 30} 50 50)`} />
    </g>
    <circle cx="50" cy="50" r="5" fill="#101014" />
  </svg>
);

const Pic = ({ id, class: extra = '' }: { id: string; class?: string }) => <img class={`pic ${extra}`} src={artUrl(id)} alt={word(id).word} draggable={false} />;

/** Ten spots in two rows, and a second card for the teens. */
const Frame = ({ n }: { n: number }) => (
  <span class="frames" role="img" aria-label={`${n} dots`}>
    {(n > 10 ? [10, n - 10] : [n]).map((part, i) => (
      <span class="frame" key={i}>
        {Array.from({ length: 10 }, (_, j) => <i key={j} class={j < part ? 'on' : ''} />)}
      </span>
    ))}
  </span>
);

function Place({ id, base, where }: { id: string; base: 'box' | 'table'; where: string }) {
  return (
    <span class={`place ${base} ${where}`}>
      <svg viewBox="0 0 100 100" class="fill" aria-hidden="true">
        {base === 'box' ? (
          <path d="M22 60 H78 V94 H22 Z" fill="#8b5230" stroke="#8b5230" stroke-width="5" stroke-linejoin="round" transform={where === 'beside' ? 'translate(21 0) scale(0.8 1)' : undefined} />
        ) : (
          <g fill="#b9794c" transform={where === 'beside' ? 'translate(34 0) scale(0.66 1)' : undefined}>
            <rect x="16" y="54" width="8" height="42" rx="3" fill="#8b5230" />
            <rect x="76" y="54" width="8" height="42" rx="3" fill="#8b5230" />
            <rect x="6" y="46" width="88" height="12" rx="5" />
          </g>
        )}
      </svg>
      <Pic id={id} />
      {base === 'box' && (
        <svg viewBox="0 0 100 100" class="fill front" aria-hidden="true">
          <g transform={where === 'beside' ? 'translate(21 0) scale(0.8 1)' : undefined}>
            <path d={where === 'in' ? 'M18 66 H82 L78 96 H22 Z' : 'M20 58 H80 V96 H20 Z'} fill="#d59a63" stroke="#d59a63" stroke-width="4" stroke-linejoin="round" />
            <path d="M43 66 H57 V78 H43 Z" fill="#f4d9b4" />
          </g>
        </svg>
      )}
    </span>
  );
}

const DOTS: Record<number, string> = { 1: '4', 2: '28', 3: '246', 4: '0268', 5: '02468', 6: '035268' };

/** `used` dots have been hopped already. */
export const Dice = ({ n, used = 0 }: { n: number; used?: number }) => (
  <svg viewBox="0 0 100 100" class="fill dice" role="img" aria-label={`Dice: ${n || '?'}`}>
    <rect x="7" y="11" width="86" height="86" rx="22" fill="var(--edge)" />
    <rect x="7" y="4" width="86" height="86" rx="22" fill="var(--white)" stroke="var(--c)" stroke-width="6" />
    {n ? (
      [...DOTS[n]].map((spot, i) => <circle key={spot} cx={27 + (Number(spot) % 3) * 23} cy={24 + Math.floor(Number(spot) / 3) * 23} r="8.5" fill={i < used ? 'var(--mid)' : 'var(--c)'} />)
    ) : (
      <text x="50" y="50" class="dice-ask">?</text>
    )}
  </svg>
);

/** One lamp shines. Red is on top, as on the street, so color is not the only clue. */
export const Light = ({ on }: { on: 'red' | 'green' | null }) => (
  <svg viewBox="0 0 70 120" class="fill light" role="img" aria-label={on ? `${on} light` : 'light'}>
    <rect x="5" y="4" width="60" height="112" rx="26" fill="#2b2d38" />
    <circle class={on === 'red' ? 'shine' : ''} cx="35" cy="34" r="21" fill={on === 'red' ? '#ff4336' : '#5b3b41'} />
    <circle class={on === 'green' ? 'shine' : ''} cx="35" cy="86" r="21" fill={on === 'green' ? '#35d97e' : '#35503f'} />
  </svg>
);

/** The face of a caterpillar. It shows which end is the front. */
export const BugHead = () => (
  <svg viewBox="0 0 48 48" class="fill" aria-hidden="true">
    <path d="M17 11 L12 3 M31 11 L36 3" stroke="#7a4b2a" stroke-width="3" stroke-linecap="round" />
    <circle cx="12" cy="3.5" r="3" fill="#7a4b2a" /><circle cx="36" cy="3.5" r="3" fill="#7a4b2a" />
    <circle cx="24" cy="27" r="19" fill="#ffb26b" stroke="#e98a3a" stroke-width="2.5" />
    <circle cx="17.5" cy="25" r="3" fill="#2b2d38" /><circle cx="30.5" cy="25" r="3" fill="#2b2d38" />
    <path d="M18 33 Q24 39 30 33" fill="none" stroke="#2b2d38" stroke-width="2.6" stroke-linecap="round" />
  </svg>
);

/** A caterpillar with a color for each part of its body. */
export const Beads = ({ row }: { row: ColorName[] }) => (
  <svg viewBox={`0 0 ${row.length * 36 + 48} 48`} class="fill beads-row" role="img" aria-label={row.join(', ')}>
    <svg x="0" y="0" width="46" height="46"><BugHead /></svg>
    {row.map((color, i) => (
      <circle key={i} cx={64 + i * 36} cy="26" r="16.5" fill={`url(#paint-${color})`} stroke={PAINT[color][1]} stroke-width="3" />
    ))}
  </svg>
);

/** A seesaw: whatever is heavier goes down. */
function Scale({ left, right, tilt }: { left: Load; right: Load; tilt: number }) {
  const side = ({ id, n, more }: Load, middle: number) => {
    const count = n + (more ? 1 : 0);
    const fit = [1, 2, 3, 4].map((cols) => ({ cols, size: Math.min(82 / cols, 72 / Math.ceil(count / cols), 60) })).sort((a, b) => b.size - a.size)[0];
    return Array.from({ length: count }, (_, i) => {
      const row = Math.floor(i / fit.cols);
      const inRow = Math.min(fit.cols, count - row * fit.cols);
      const x = middle + ((i % fit.cols) - inRow / 2) * fit.size;
      const y = 81 - (row + 1) * fit.size;
      const pad = fit.size * 0.04;
      return i < n ? (
        <image key={i} href={artUrl(id)} x={x + pad} y={y + pad} width={fit.size - 2 * pad} height={fit.size - 2 * pad} />
      ) : (
        <g key="more" class="more">
          <rect x={x + 3} y={y + 3} width={fit.size - 6} height={fit.size - 6} rx={fit.size * 0.22} />
          <text x={x + fit.size / 2} y={y + fit.size / 2} style={{ fontSize: `${fit.size * 0.55}px` }}>?</text>
        </g>
      );
    });
  };
  return (
    <svg viewBox="0 0 200 114" class="fill scale" role="img" aria-label={tilt ? `The ${word(tilt < 0 ? left.id : right.id).word} side is down` : 'Both sides are level'}>
      <path d="M100 86 L82 110 H118 Z" fill="var(--edge)" stroke="var(--edge)" stroke-width="5" stroke-linejoin="round" />
      <g class="beam" style={{ '--tilt': `${tilt * 8}deg` }}>
        <rect x="8" y="80" width="184" height="9" rx="4.5" fill="var(--c)" />
        {side(left, 52)}
        {side(right, 148)}
      </g>
    </svg>
  );
}

/** Finds the number of columns that makes n squares as big as they can be, and still look tidy. */
export function bestFit(n: number, width: number, height: number, gap: number, max: number): { cols: number; size: number } {
  let best = { cols: 1, size: 0 };
  let top = 0;
  // From wide to narrow: a taller stack has to be clearly bigger to win.
  for (let cols = n; cols >= 1; cols--) {
    const rows = Math.ceil(n / cols);
    const size = Math.floor(Math.min((width - gap * (cols - 1)) / cols, (height - gap * (rows - 1)) / rows, max));
    // One missing in the last row is fine. Three and one looks like a mistake.
    const missing = cols * rows - n;
    const score = size * (missing === 0 ? 1 : missing === 1 ? 0.95 : 0.7);
    if (score > top * 1.12) {
      best = { cols, size };
      top = score;
    }
  }
  return best;
}

export function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => setBox({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, box] as const;
}

/** Fills its space with n equal squares. Children read the size from --t. */
export function Fit({ n, gap = 14, max = 230, oneRow, class: extra = '', children }: { n: number; gap?: number; max?: number; oneRow?: boolean; class?: string; children: ComponentChildren }) {
  const [ref, { width, height }] = useBox<HTMLDivElement>();
  const { cols, size } = oneRow ? { cols: n, size: Math.floor(Math.min((width - gap * (n - 1)) / n, height, max)) } : bestFit(n, width, height, gap, max);
  return (
    <div ref={ref} class={`fit ${extra}`}>
      <div class="fit-in" style={{ '--t': `${size}px`, gap: `${gap}px`, width: `${cols * (size + gap) - gap}px` }}>
        {size > 0 && children}
      </div>
    </div>
  );
}

/** `lit` things have been counted so far, `from` of them in groups before this one. */
function Group({ id, n, gone = 0, lit, from }: { id: string; n: number; gone?: number; lit: number; from: number }) {
  return (
    <Fit n={n} gap={6} max={150} class="group">
      {Array.from({ length: n }, (_, i) => {
        const counted = i < n - gone && from + i < lit;
        return (
          <span key={i} class={`one ${i >= n - gone ? 'gone' : ''} ${counted ? 'lit' : ''}`}>
            <Pic id={id} />
            {counted && <b>{from + i + 1}</b>}
          </span>
        );
      })}
    </Fit>
  );
}

/** Draws any Look, as big as its box. `lit` counts things out loud, one by one. */
export function View({ look, lit = 0, from = 0 }: { look: Look; lit?: number; from?: number }) {
  switch (look.k) {
    case 'pic':
      return (
        <span class="sized" style={{ '--size': look.size ?? 1 }}>
          <Pic id={look.id} class={look.dark ? 'dark' : ''} />
        </span>
      );
    case 'text':
      return (
        <span class="letters-text" style={{ '--len': Math.max(1, look.text.length * (look.text.length > 2 ? 0.92 : 1)) }}>
          {look.text}
        </span>
      );
    case 'shape':
      return <Shape shape={look.shape} color={look.color} />;
    case 'balloon':
      return <Balloon color={look.color} />;
    case 'group':
      return <Group id={look.id} n={look.n} gone={look.gone} lit={lit} from={from} />;
    case 'frame':
      return <Frame n={look.n} />;
    case 'claps':
      return (
        <span class="claps" role="img" aria-label={`${look.n} claps`}>
          <span>{Array.from({ length: look.n }, (_, i) => <Pic key={i} id="hand" />)}</span>
          <b>{look.n}</b>
        </span>
      );
    case 'clock':
      return <Clock hour={look.hour} />;
    case 'pencil':
      return <Pencil length={look.length} color={look.color} />;
    case 'place':
      return <Place id={look.id} base={look.base} where={look.where} />;
    case 'dice':
      return <Dice n={look.n} />;
    case 'light':
      return <Light on={look.on === 'go' ? 'green' : 'red'} />;
    case 'beads':
      return <Beads row={look.row} />;
    case 'scale':
      return <Scale left={look.left} right={look.right} tilt={look.tilt} />;
    case 'sign':
      return <span class="sign">{look.sign}</span>;
    case 'blank':
      return <span class="blank">?</span>;
  }
}
