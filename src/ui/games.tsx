import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { makeRng } from '../core/rng';
import type { BeadsQuestion, ChooseQuestion, ColorName, CountQuestion, FillQuestion, HuntQuestion, LightQuestion, ListenQuestion, Look, MemoryQuestion, MirrorQuestion, PathQuestion, Question, SortQuestion, Stage, TraceQuestion } from '../core/types';
import { capital, word } from '../core/words';
import { artUrl } from './art';
import { flyTo, jelly, shake, sparkle, still } from './fx';
import { Pip } from './Pip';
import { sfx } from './sound';
import { speak, wait } from './speech';
import { Tap } from './Tap';
import { Beads, BugHead, Dice, Fit, Light, PAINT, useBox, View } from './View';

export interface GameProps<Q extends Question> {
  q: Q;
  stage: Stage;
  /** Someone asked to stop: a story waits. */
  paused: boolean;
  /** A story starts or ends. */
  onTell: (on: boolean) => void;
  /** The whole question is right. */
  onDone: (firstTry: boolean) => void;
  /** Pip looks puzzled for a moment. */
  onMiss: () => void;
  /** Pip eats. */
  onMunch: () => void;
}

/** Follows a finger outside the element too. It may have been lifted already, and then there is nothing to follow. */
const hold = (e: PointerEvent) => {
  try {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  } catch {
    // Too late, and no harm done.
  }
};

/** True until the question is gone, for things that wait. */
function useAlive() {
  const alive = useRef(true);
  useEffect(() => {
    // Set again on mount: an effect can run twice in development.
    alive.current = true;
    return () => void (alive.current = false);
  }, []);
  return alive;
}

const seedOf = (text: string) => [...text].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) >>> 0, 7);
const sizeOf = (look: Look) => (look.k === 'group' ? look.n - (look.gone ?? 0) : 0);

/** Long drawings lie under each other, so their ends can be compared. */
const wide = (look: Look) => look.k === 'pencil';

/** `wrap`: a crowd may break into lines, but a pattern or a number line has to stay in one. */
function Scene({ rows, lit = 0, wrap }: { rows: Look[][]; lit?: number; wrap?: boolean }) {
  return (
    <div class="scene">
      {rows.map((row, y) => {
        let from = 0;
        const crowd = row.some((look) => look.k === 'group');
        const wideRow = crowd || row[0].k === 'frame' || row[0].k === 'scale';
        const cells = row.map((look, x) => {
          const start = from;
          from += sizeOf(look);
          return (
            <span key={x} class={`cell of-${look.k}`} style={{ '--i': x + y * row.length, flexGrow: look.k === 'group' ? Math.max(look.n, 3) : undefined }}>
              <View look={look} lit={lit} from={start} />
            </span>
          );
        });
        return wideRow ? <div key={y} class="scene-row crowd">{cells}</div> : <Fit key={y} n={row.length} oneRow={!wrap} gap={row.length > 5 ? 3 : 8} max={240} class={`scene-row ${row.length > 1 ? 'line' : ''}`}>{cells}</Fit>;
      })}
    </div>
  );
}

function Choose({ q, paused, onTell, onDone, onMiss }: GameProps<ChooseQuestion>) {
  const [missed, setMissed] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [lit, setLit] = useState(0);
  const [peeking, setPeeking] = useState(!!q.peek);
  /** The story page that is open. */
  const [page, setPage] = useState(q.pages ? 0 : -1);
  const alive = useAlive();
  const counting = useRef(0);

  const stopped = useRef(paused);
  stopped.current = paused;
  /** Reads pages out loud, and gives a slow reader or a muted phone time too. Then asks. */
  const tell = async (from: number, to: number) => {
    onTell(true);
    for (let i = from; i <= to; i++) {
      const { say } = q.pages![i];
      let whole = false;
      while (!whole) {
        while (stopped.current && alive.current) await wait(200);
        if (!alive.current) return;
        setPage(i);
        await Promise.all([speak(say), wait(Math.max(2200, say.length * 65))]);
        if (!alive.current) return;
        whole = !stopped.current;
      }
      await wait(350);
    }
    if (!alive.current) return;
    setPage(-1);
    onTell(false);
    void speak(q.say);
  };
  useEffect(() => {
    if (!q.pages) return;
    onTell(true);
    void wait(400).then(() => tell(0, q.pages!.length - 1));
  }, []);

  useEffect(() => {
    if (!q.peek) return;
    void wait(q.peekMs ?? 2600 + q.peek.length * 500).then(() => {
      if (!alive.current) return;
      setPeeking(false);
      void speak(q.say);
    });
  }, []);

  const countAlong = async (mine: number) => {
    const total = q.scene!.flat().reduce((sum, look) => sum + sizeOf(look), 0);
    for (let i = 1; i <= total; i++) {
      if (!alive.current || counting.current !== mine) return;
      setLit(i);
      sfx.step(i - 1);
      await Promise.all([speak(String(i)), wait(420)]);
    }
  };

  const pick = async (i: number, el: HTMLElement) => {
    if (solved || missed.includes(i)) return;
    const mine = ++counting.current;
    if (i === q.answer) {
      setSolved(true);
      jelly(el);
      sparkle(el);
      onDone(missed.length === 0);
      return;
    }
    setMissed([...missed, i]);
    shake(el);
    sfx.miss();
    onMiss();
    const said = await speak(q.pages ? "Let's hear that again." : [q.options[i].say, q.help ?? q.say].filter(Boolean).join(' '));
    if (!said || !alive.current || counting.current !== mine) return;
    if (q.countAlong) await countAlong(mine);
    if (q.pages) await tell(q.clue!, q.clue!);
    if (q.peekMs) {
      setPeeking(true);
      await wait(q.peekMs);
      if (alive.current) setPeeking(false);
    }
  };

  // Point at the answer after two misses, or when it is the only one left.
  const show = missed.length >= 2 || missed.length === q.options.length - 1;
  const stacked = wide(q.options[0].look);

  if (page >= 0) {
    const { say, looks } = q.pages![page];
    return (
      <div class="choose tale" key={`page${page}`}>
        <Fit n={looks.length} max={220} gap={6} class="tale-pictures">{looks.map((look, i) => <span key={i} class="tale-picture" style={{ '--i': i }}><View look={look} /></span>)}</Fit>
        <p class="tale-text">{say}</p>
        <div class="tale-dots">{q.pages!.map((_, i) => <i key={i} class={i === page ? 'on' : ''} />)}</div>
      </div>
    );
  }
  if (peeking) return <div class="choose peek" key="peek"><Fit n={q.peek!.length} class="options">{q.peek!.map((look, i) => <span key={i} class="tile flat" style={{ '--i': i }}><View look={look} /></span>)}</Fit></div>;

  const tiles = q.options.map(({ look }, i) => (
    <Tap
      key={i}
      class={`tile ${solved && i === q.answer ? 'right' : ''} ${missed.includes(i) ? 'missed' : ''} ${!solved && show && i === q.answer ? 'glow' : ''} ${solved && i !== q.answer ? 'rest' : ''}`}
      style={{ '--i': i }}
      disabled={missed.includes(i)}
      label={look.k === 'pic' ? word(look.id).word : look.k === 'text' ? look.text : undefined}
      onTap={(el) => void pick(i, el)}
    >
      <View look={look} />
    </Tap>
  ));
  return (
    <div class={`choose ${q.scene ? 'with-scene' : ''}`} key="ask">
      {q.scene && <Scene rows={(solved && q.after) || q.scene} lit={lit} wrap={!!q.peek} />}
      {stacked ? <div class="options stacked">{tiles}</div> : <Fit n={tiles.length} max={q.scene ? 190 : 230} class="options">{tiles}</Fit>}
    </div>
  );
}

function Count({ q, onDone, onMunch }: GameProps<CountQuestion>) {
  // The order things were tapped in is the number they get.
  const [tapped, setTapped] = useState<number[]>([]);
  const alive = useAlive();
  // A little out of line, so it looks like a crowd and not a table.
  const jitter = useMemo(() => {
    const rng = makeRng(seedOf(q.key));
    return Array.from({ length: q.total }, () => ({ rotate: `${rng.int(-9, 9)}deg`, translate: `${rng.int(-5, 5)}px ${rng.int(-6, 6)}px` }));
  }, [q]);

  const tap = async (i: number, el: HTMLElement) => {
    if (tapped.includes(i) || tapped.length >= q.need) return;
    const n = tapped.length + 1;
    setTapped([...tapped, i]);
    if (q.feed) {
      flyTo(el.querySelector('.pic'), document.querySelector('.ask .pip'));
      setTimeout(() => {
        sfx.munch();
        onMunch();
      }, 430);
    } else {
      jelly(el);
      sfx.step(n - 1);
    }
    await Promise.all([speak(String(n)), wait(500)]);
    if (n === q.need && alive.current) onDone(true);
  };

  return (
    <Fit n={q.total} gap={16} max={190} class="crowd-tap">
      {jitter.map((style, i) => {
        const order = tapped.indexOf(i);
        return (
          <Tap key={i} class={`thing ${order >= 0 ? (q.feed ? 'eaten' : 'lit') : ''}`} style={{ '--i': i, ...style }} label={word(q.id).word} onTap={(el) => void tap(i, el)}>
            <View look={{ k: 'pic', id: q.id }} />
            {order >= 0 && !q.feed && <b class="tag">{order + 1}</b>}
          </Tap>
        );
      })}
    </Fit>
  );
}

function Hunt({ q, onDone, onMiss }: GameProps<HuntQuestion>) {
  const [found, setFound] = useState<number[]>([]);
  const misses = useRef(0);
  const [glow, setGlow] = useState(false);
  const hits = q.cells.filter((c) => c.hit).length;

  const tap = (i: number, el: HTMLElement) => {
    if (found.includes(i) || found.length === hits) return;
    if (!q.cells[i].hit) {
      misses.current++;
      if (misses.current >= 3) setGlow(true);
      shake(el);
      sfx.miss();
      onMiss();
      void speak(q.cells[i].say);
      return;
    }
    const next = [...found, i];
    setFound(next);
    jelly(el);
    sfx.step(next.length - 1);
    if (next.length === hits) {
      sparkle(el);
      onDone(misses.current <= 1);
    }
  };

  return (
    <div class="choose with-target">
      <div class="target">
        <View look={q.target} />
      </div>
      <Fit n={q.cells.length} gap={10} max={150} class="options">
        {q.cells.map((c, i) => (
          <Tap key={i} class={`tile ${found.includes(i) ? 'right' : ''} ${glow && c.hit && !found.includes(i) ? 'glow' : ''}`} style={{ '--i': i }} label={c.look.k === 'text' ? c.look.text : undefined} onTap={(el) => tap(i, el)}>
            <View look={c.look} />
          </Tap>
        ))}
      </Fit>
    </div>
  );
}

function Fill({ q, onDone, onMiss }: GameProps<FillQuestion>) {
  const given = q.slots.filter((s) => s.given).length;
  /** Tray tiles in the order they were placed. */
  const [placed, setPlaced] = useState<number[]>([]);
  const [stuck, setStuck] = useState(0);
  const misses = useRef(0);
  const alive = useAlive();
  const at = given + placed.length;
  const wanted = q.slots[at]?.key;

  const tap = async (i: number, el: HTMLElement) => {
    if (placed.includes(i) || at >= q.slots.length) return;
    const tile = q.tray[i];
    if (tile.key !== wanted) {
      misses.current++;
      setStuck(stuck + 1);
      shake(el);
      sfx.miss();
      onMiss();
      // Not what it is, but what to look for: the tile itself says enough.
      void speak(q.hint ? `Which letter comes next? ${word((q.hint as { id: string }).id).word}.` : 'Not yet! What comes next?');
      return;
    }
    const done = at + 1 === q.slots.length;
    flyTo(el.firstElementChild, document.querySelector(`.slot[data-slot="${at}"]`));
    setPlaced([...placed, i]);
    setStuck(0);
    sfx.step(at);
    await Promise.all([speak(tile.say), wait(450)]);
    if (done && alive.current) onDone(misses.current <= (q.slots.length > 3 ? 1 : 0));
  };

  return (
    <div class={`choose fill-game ${q.hint ? 'with-hint' : ''}`}>
      {q.hint && <div class="hint"><View look={q.hint} /></div>}
      <Fit n={q.slots.length} oneRow gap={8} max={130} class="slots">
        {q.slots.map((s, i) => (
          <span key={i} class={`slot ${i < at ? 'full' : i === at ? 'next' : ''}`} data-slot={i}>
            {i < at && <View look={s.look} />}
          </span>
        ))}
      </Fit>
      <Fit n={q.tray.length} gap={12} max={150} class="options">
        {q.tray.map((t, i) => (
          <Tap
            key={i}
            class={`tile ${placed.includes(i) ? 'used' : ''} ${stuck >= 2 && t.key === wanted && !placed.includes(i) ? 'glow' : ''}`}
            style={{ '--i': i }}
            label={t.look.k === 'text' ? t.look.text : t.look.k === 'pic' ? word(t.look.id).word : undefined}
            disabled={placed.includes(i)}
            onTap={(el) => void tap(i, el)}
          >
            <View look={t.look} />
          </Tap>
        ))}
      </Fit>
    </div>
  );
}

function Sort({ q, onDone, onMiss }: GameProps<SortQuestion>) {
  const [at, setAt] = useState(0);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [glow, setGlow] = useState(false);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const item = useRef<HTMLDivElement>(null);
  const bins = useRef<(HTMLButtonElement | null)[]>([]);
  const misses = useRef(0);
  const busy = useRef(false);
  const alive = useAlive();
  const now = q.items[at];

  useEffect(() => {
    if (at > 0 && now) void speak(now.say);
  }, [at]);

  const put = async (bin: number) => {
    if (!now || busy.current) return;
    const el = bins.current[bin];
    if (bin !== now.bin) {
      misses.current++;
      setGlow(true);
      setDrag(null);
      shake(item.current);
      sfx.miss();
      onMiss();
      void speak(`Hmm. ${capital(now.say)} goes with ${q.bins[now.bin].name}.`);
      return;
    }
    busy.current = true;
    flyTo(item.current, el);
    jelly(el);
    sfx.step(at);
    setGlow(false);
    setDrag(null);
    setAt(at + 1);
    await wait(320);
    busy.current = false;
    if (at + 1 === q.items.length && alive.current) onDone(misses.current <= 1);
  };

  const drop = (e: PointerEvent) => {
    if (start.current?.id !== e.pointerId) return;
    start.current = null;
    const over = bins.current.findIndex((el) => {
      const box = el!.getBoundingClientRect();
      return e.clientX > box.left && e.clientX < box.right && e.clientY > box.top - 40;
    });
    if (over >= 0) void put(over);
    else setDrag(null);
  };

  return (
    <div class="choose sort-game">
      <div class="sort-item">
        {now && (
          <div
            key={at}
            ref={item}
            class={`draggable ${drag ? 'dragging' : ''}`}
            style={drag ? { transform: `translate(${drag.x}px, ${drag.y}px) scale(1.06)` } : undefined}
            onPointerDown={(e) => {
              hold(e);
              start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (start.current?.id === e.pointerId) setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
            }}
            onPointerUp={drop}
            onPointerCancel={() => {
              start.current = null;
              setDrag(null);
            }}
          >
            <View look={now.look} />
          </div>
        )}
      </div>
      <div class="bins">
        {q.bins.map((b, i) => (
          <Tap key={i} innerRef={(el) => void (bins.current[i] = el)} class={`bin ${glow && now?.bin === i ? 'glow' : ''}`} label={b.name} onTap={() => void put(i)}>
            <span class="bin-sign"><View look={b.look} /></span>
            <span class="bin-things">
              {q.items.slice(0, at).filter((x) => x.bin === i).map((x, j) => <span key={j}><View look={x.look} /></span>)}
            </span>
          </Tap>
        ))}
      </div>
    </div>
  );
}

function Memory({ q, onDone }: GameProps<MemoryQuestion>) {
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const misses = useRef(0);
  const seen = useRef(new Set<number>());
  const alive = useAlive();
  const pairs = q.cards.length / 2;

  const flip = async (i: number, el: HTMLElement) => {
    if (open.length === 2 || open.includes(i) || matched.includes(q.cards[i].id)) return;
    const next = [...open, i];
    setOpen(next);
    sfx.flip();
    void speak(q.cards[i].word);
    if (next.length < 2) return void seen.current.add(i);
    const [a, b] = next.map((x) => q.cards[x].id);
    if (a === b) {
      await wait(450);
      if (!alive.current) return;
      const all = [...matched, a];
      setMatched(all);
      setOpen([]);
      sfx.step(all.length + 1);
      sparkle(el);
      if (all.length === pairs) {
        await wait(500);
        if (alive.current) onDone(misses.current <= pairs);
      }
      return;
    }
    // Turning over a card for the first time is luck, not a mistake.
    if (seen.current.has(i) || q.cards.some((c, j) => c.id === a && j !== next[0] && seen.current.has(j))) misses.current++;
    seen.current.add(i);
    await wait(1150);
    if (alive.current) setOpen([]);
  };

  return (
    <Fit n={q.cards.length} gap={12} max={170} class="cards">
      {q.cards.map((c, i) => {
        const up = open.includes(i) || matched.includes(c.id);
        return (
          <Tap key={i} class={`card ${up ? 'up' : ''} ${matched.includes(c.id) ? 'matched' : ''}`} style={{ '--i': i }} label={up ? c.word : 'hidden card'} onTap={(el) => void flip(i, el)}>
            {up ? <span class="face"><View look={{ k: 'pic', id: c.id }} /></span> : <span class="back">?</span>}
          </Tap>
        );
      })}
    </Fit>
  );
}

/** How close a finger must stay, and how far ahead it may skip, on the 100-unit card. */
const REACH = 15;
const SKIP = 16;

function Trace({ q, onDone }: GameProps<TraceQuestion>) {
  const [stroke, setStroke] = useState(0);
  const [far, setFar] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const alive = useAlive();
  const finger = useRef<number | null>(null);
  const travel = !!q.from;

  // Points along each stroke, one per unit of length.
  const paths = useMemo(
    () =>
      q.strokes.map((d) => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        const length = path.getTotalLength();
        const steps = Math.max(1, Math.round(length));
        return { d, length, points: Array.from({ length: steps + 1 }, (_, i) => path.getPointAtLength((i / steps) * length)) };
      }),
    [q],
  );
  // Small letters fill the card as well as big ones do.
  const view = useMemo(() => {
    if (travel) return { x: 0, y: 0, side: 100 };
    const all = paths.flatMap((p) => p.points);
    const [left, right] = [Math.min(...all.map((p) => p.x)), Math.max(...all.map((p) => p.x))];
    const [top, bottom] = [Math.min(...all.map((p) => p.y)), Math.max(...all.map((p) => p.y))];
    const side = Math.max(right - left, bottom - top) + 26;
    return { x: (left + right - side) / 2, y: (top + bottom - side) / 2, side };
  }, [paths]);
  // What the finger has done so far, ahead of what is drawn.
  const live = useRef({ stroke: 0, far: 0 });

  const follow = (e: PointerEvent) => {
    if (!svg.current) return;
    const box = svg.current.getBoundingClientRect();
    const x = view.x + ((e.clientX - box.left) / box.width) * view.side;
    const y = view.y + ((e.clientY - box.top) / box.height) * view.side;
    const now = live.current;
    const path = paths[now.stroke];
    if (!path) return;
    let best = now.far;
    for (let i = now.far; i <= Math.min(path.points.length - 1, now.far + SKIP); i++) {
      if (Math.hypot(path.points[i].x - x, path.points[i].y - y) < REACH) best = i;
    }
    // The first touch may land a little past the dot.
    if (best === now.far) return;
    now.far = best;
    // Close enough to the end is the end.
    if (best >= path.points.length - 3) {
      sfx.step(now.stroke + 2);
      now.stroke++;
      now.far = 0;
      finger.current = travel ? null : finger.current;
      if (now.stroke === paths.length) {
        sparkle(svg.current);
        void wait(350).then(() => alive.current && onDone(true));
      }
    }
    setStroke(now.stroke);
    setFar(now.far);
  };

  // Dots, like the one on an i, are done with one touch.
  const down = (e: PointerEvent) => {
    e.preventDefault();
    hold(e);
    finger.current = e.pointerId;
    follow(e);
  };

  const now = paths[stroke];
  const tip = now ? now.points[Math.min(far, now.points.length - 1)] : paths[paths.length - 1].points.at(-1)!;
  const goal = paths[0].points.at(-1)!;
  const begin = now?.points[0];

  return (
    <div class="trace">
      <svg
        ref={svg}
        viewBox={`${view.x} ${view.y} ${view.side} ${view.side}`}
        class={travel ? 'travel' : ''}
        onPointerDown={down}
        onPointerMove={(e) => finger.current === e.pointerId && follow(e)}
        onPointerUp={() => (finger.current = null)}
        onPointerCancel={() => (finger.current = null)}
        role="img"
        aria-label={q.text ?? q.say}
      >
        <g class="ghost">{paths.map((p) => <path key={p.d} d={p.d} />)}</g>
        <g class="dashes">{paths.map((p, i) => i >= stroke && <path key={p.d} d={p.d} class={i === stroke ? 'on' : ''} />)}</g>
        <g class="ink">
          {paths.map((p, i) =>
            i < stroke ? <path key={p.d} d={p.d} /> : i === stroke && far > 0 ? <path key={p.d} d={p.d} stroke-dasharray={`${(far / (p.points.length - 1)) * p.length} 999`} /> : null,
          )}
        </g>
        {travel && <image href={artUrl(q.to!)} x={goal.x - 11} y={goal.y - 11} width="22" height="22" class={stroke ? 'got' : ''} />}
        {travel ? (
          <image href={artUrl(q.from!)} x={tip.x - 11} y={tip.y - 11} width="22" height="22" class="traveler" />
        ) : (
          now && begin && (
            <>
              {far === 0 && !still() && now.length > 4 && (
                <circle class="guide" r="4.5">
                  <animateMotion dur={`${Math.max(1.4, now.length / 45)}s`} repeatCount="indefinite" {...{ path: now.d }} />
                </circle>
              )}
              <circle class="dot" cx={tip.x} cy={tip.y} r="7.5" />
              {far === 0 && <text class="dot-number" x={tip.x} y={tip.y}>{stroke + 1}</text>}
            </>
          )
        )}
      </svg>
    </div>
  );
}

/** How long one hop takes. */
const HOP = 330;

function Path({ q, stage, onDone, onMiss, onMunch }: GameProps<PathQuestion>) {
  const { size, start, rolls, leap, prize } = q;
  const [at, setAt] = useState(start);
  const [roll, setRoll] = useState(leap ? 0 : -1);
  const [hops, setHops] = useState(leap ? Math.abs(rolls[0]) : 0);
  const [rolling, setRolling] = useState(0);
  const [missed, setMissed] = useState<number[]>([]);
  const [won, setWon] = useState(false);
  const busy = useRef(false);
  const misses = useRef(0);
  const die = useRef<HTMLButtonElement>(null);
  const alive = useAlive();
  const [ref, box] = useBox<HTMLDivElement>();
  const up = box.height >= box.width;
  const end = leap ? start + rolls[0] : size;
  const thrown = Math.abs(rolls[roll] ?? 0);

  const rollIt = async () => {
    if (busy.current || won) return;
    if (leap) return void speak(q.say);
    if (hops) return void speak(hops === 1 ? 'Hop 1 more.' : `Hop ${hops} more.`);
    busy.current = true;
    for (let i = 0; i < 7; i++) {
      setRolling(1 + ((roll + 1 + i * 2) % 6));
      sfx.flip();
      await wait(75);
    }
    if (!alive.current) return;
    const n = rolls[roll + 1];
    setRolling(0);
    setRoll(roll + 1);
    setHops(n);
    jelly(die.current);
    busy.current = false;
    void speak(n === 1 ? '1! Hop 1 time.' : `${n}! Hop ${n} times.`);
  };

  const miss = (el: HTMLElement, n: number, say: string) => {
    misses.current++;
    setMissed([...missed, n]);
    shake(el);
    sfx.miss();
    onMiss();
    void speak(say);
  };

  /** One square, with its number said out loud: that is how the numbers stick. */
  const hop = async (to: number) => {
    setAt(to);
    sfx.step(to - 1);
    await Promise.all([speak(String(to)), wait(HOP)]);
  };

  const step = async (n: number, el: HTMLElement) => {
    if (busy.current || won || n === at) return;
    if (leap) {
      if (n !== end) {
        if (!missed.includes(n)) miss(el, n, `That's ${n}. Start at ${start}, and go ${thrown} ${rolls[0] < 0 ? 'back' : 'forward'}.`);
        return;
      }
      setWon(true);
      busy.current = true;
      for (let i = 1; i <= thrown && alive.current; i++) {
        setHops(thrown - i);
        await hop(start + i * Math.sign(rolls[0]));
      }
      if (!alive.current) return;
      sparkle(el);
      return onDone(misses.current === 0);
    }
    if (n < at) return;
    if (!hops) {
      jelly(die.current);
      return void speak('Roll the dice!');
    }
    if (n !== at + 1) return miss(el, n, at ? `That's ${n}. What comes after ${at}?` : `That's ${n}. Start with 1.`);
    setMissed([]);
    setHops(hops - 1);
    if (n < size) {
      // A quick finger may go on before the number is said.
      busy.current = true;
      void hop(n);
      await wait(HOP);
      busy.current = false;
      return;
    }
    setWon(true);
    await hop(n);
    if (!alive.current) return;
    sfx.munch();
    onMunch();
    sparkle(el);
    onDone(misses.current <= 1);
  };

  const rows = size + (leap ? 0 : 1);
  const glow = leap ? missed.length >= 2 && end : missed.length > 0 && at + 1;
  return (
    <div ref={ref} class={`path-game ${up ? 'up' : 'along'} ${leap ? 'leap' : ''}`} style={{ '--rows': rows, '--at': at - (leap ? 1 : 0) }}>
      <div class="path-board">
        {!leap && <i class="step-start" />}
        {Array.from({ length: size }, (_, i) => i + 1).map((n) => (
          <Tap key={n} class={`step ${n === at ? 'here' : ''} ${!leap && n < at ? 'done' : ''} ${missed.includes(n) ? 'missed' : ''} ${won && n === end ? 'right' : ''} ${!won && glow === n ? 'glow' : ''}`} style={{ '--i': n }} label={String(n)} onTap={(el) => void step(n, el)}>
            <b>{n}</b>
            {prize && n === size && !won && <span class="step-prize"><View look={{ k: 'pic', id: prize }} /></span>}
          </Tap>
        ))}
        <div class="walker"><span key={at} class={at === start ? '' : 'hopping'}><Pip stage={stage} mood={won ? 'happy' : 'idle'} /></span></div>
      </div>
      <Tap innerRef={die} class={`die ${!leap && !hops && !won ? 'ready' : ''} ${rolling ? 'rolling' : ''}`} label="Dice" onTap={() => void rollIt()}>
        <Dice n={rolling || thrown} used={rolling ? 0 : thrown - hops} />
        {leap && <span class="which-way">{rolls[0] < 0 ? '−' : '+'}{thrown}</span>}
      </Tap>
    </div>
  );
}

function Mirror({ q, onDone, onMiss }: GameProps<MirrorQuestion>) {
  const { half, missing } = q;
  const [left, setLeft] = useState(missing);
  const [stuck, setStuck] = useState(0);
  const misses = useRef(0);
  const board = useRef<HTMLDivElement>(null);
  const alive = useAlive();
  const [ref, box] = useBox<HTMLDivElement>();
  const cols = half[0].length * 2;
  const gap = 6;
  const side = Math.floor(Math.min((box.width - gap * (cols + 1)) / cols, (box.height - gap * (half.length - 1)) / half.length, 92));

  const tap = async (spot: string, el: HTMLElement) => {
    if (!left.length) return;
    if (!left.includes(spot)) {
      misses.current++;
      setStuck(stuck + 1);
      shake(el);
      sfx.miss();
      onMiss();
      void speak('That one stays empty. Look at the other side.');
      return;
    }
    const rest = left.filter((s) => s !== spot);
    setLeft(rest);
    setStuck(0);
    sfx.step(missing.length - rest.length - 1);
    if (rest.length) return;
    await wait(420);
    if (!alive.current) return;
    jelly(board.current);
    sparkle(board.current, 22);
    onDone(misses.current <= 1);
  };

  return (
    <div ref={ref} class="mirror-game">
      {side > 0 && (
        <div ref={board} class={`mosaic ${left.length ? '' : 'whole'}`} style={{ '--t': `${side}px`, gap: `${gap}px` }}>
          {half.map((row, y) => (
            <div key={y} class="mosaic-row" style={{ gap: `${gap}px` }}>
              {row.map((color, x) => <Chip key={x} color={color} />)}
              <i class="glass" />
              {row.map((_, i) => {
                const x = row.length - 1 - i;
                const spot = `${y},${x}`;
                const open = left.includes(spot);
                return row[x] && !open ? (
                  <Chip key={x} color={row[x]} fresh={missing.includes(spot)} />
                ) : (
                  <Tap key={x} class={`chip open ${stuck >= 2 && open ? 'glow' : ''}`} label="empty square" onTap={(el) => void tap(spot, el)} />
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const Chip = ({ color, fresh }: { color: ColorName | null; fresh?: boolean }) => (
  <span class={`chip ${fresh ? 'fresh' : ''}`} style={color ? { background: `linear-gradient(${PAINT[color][0]}, ${PAINT[color][1]})` } : undefined} />
);

function Listen({ q, onDone, onMiss }: GameProps<ListenQuestion>) {
  const [done, setDone] = useState(0);
  const [stuck, setStuck] = useState(0);
  const misses = useRef(0);
  const alive = useAlive();
  const next = q.order[done];

  const tap = async (i: number, el: HTMLElement) => {
    if (done === q.order.length || q.order.slice(0, done).includes(i)) return;
    if (i !== next) {
      misses.current++;
      setStuck(stuck + 1);
      shake(el);
      sfx.miss();
      onMiss();
      // From the top: hearing it whole is the exercise.
      setDone(0);
      void speak(`Let's listen again. ${q.say}`);
      return;
    }
    setDone(done + 1);
    jelly(el);
    sfx.step(done);
    if (done + 1 < q.order.length) return;
    sparkle(el);
    await wait(300);
    if (alive.current) onDone(misses.current === 0);
  };

  return (
    <div class="choose">
      <Fit n={q.cells.length} max={190} class="options">
        {q.cells.map((c, i) => {
          const at = q.order.indexOf(i);
          const got = at >= 0 && at < done;
          return (
            <Tap key={i} class={`tile ${got ? 'right' : ''} ${stuck >= 2 && i === next && !got ? 'glow' : ''}`} style={{ '--i': i }} label={c.say} onTap={(el) => void tap(i, el)}>
              <View look={c.look} />
              {got && <b class="tag">{at + 1}</b>}
            </Tap>
          );
        })}
      </Fit>
    </div>
  );
}

/** A tap this soon after the light turned red was already on its way. */
const GRACE = 650;

function StopAndGo({ q, stage, onDone, onMiss, onMunch }: GameProps<LightQuestion>) {
  const total = q.go.reduce((a, b) => a + b, 0);
  const [at, setAt] = useState(0);
  /** Which green light it is, and whether it is on. */
  const [leg, setLeg] = useState(0);
  const [going, setGoing] = useState(false);
  const since = useRef(0);
  const misses = useRef(0);
  const told = useRef(false);
  const busy = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  const alive = useAlive();
  const goColor = q.opposite ? 'red' : 'green';
  const stopColor = q.opposite ? 'green' : 'red';
  const over = at === total;

  const go = () => {
    if (!alive.current) return;
    told.current = false;
    setGoing(true);
    sfx.good();
    if (q.aloud) void speak('Go!');
  };
  useEffect(() => {
    // Hear the rule first.
    void Promise.all([wait(1500 + q.say.length * 55), wait(1500)]).then(go);
  }, []);

  const tap = async () => {
    if (over || busy.current) return;
    if (!going) {
      // Before the first green light nothing has gone wrong yet.
      if (at === 0 || performance.now() - since.current < GRACE) return;
      shake(button.current);
      if (told.current) return;
      told.current = true;
      misses.current++;
      sfx.miss();
      onMiss();
      void speak(`${stopColor} means stop. Wait for ${goColor}!`);
      return;
    }
    const now = at + 1;
    setAt(now);
    sfx.step(now - 1);
    const end = q.go.slice(0, leg + 1).reduce((a, b) => a + b, 0);
    if (now < end) {
      busy.current = true;
      await wait(260);
      busy.current = false;
      return;
    }
    setGoing(false);
    if (now === total) {
      await wait(350);
      if (!alive.current) return;
      sfx.munch();
      onMunch();
      sparkle(document.querySelector('.road-end'));
      return onDone(misses.current <= 1);
    }
    since.current = performance.now();
    sfx.flip();
    if (q.aloud) void speak('Stop!');
    await wait(q.stop[leg]);
    setLeg(leg + 1);
    go();
  };

  return (
    <div class="light-game" style={{ '--way': at / total }}>
      <div class="road">
        <span class="road-end"><View look={{ k: 'pic', id: q.prize }} /></span>
        <div class="road-pip"><span key={at} class={at ? 'hopping' : ''}><Pip stage={stage} mood={over ? 'happy' : 'idle'} /></span></div>
      </div>
      <div class="light-box"><Light on={over ? null : going ? goColor : at || q.opposite ? stopColor : 'red'} /></div>
      <Tap innerRef={button} class={`walk ${going ? 'going' : ''}`} label="Walk" onTap={() => void tap()}>
        <View look={{ k: 'pic', id: 'shoe' }} />
      </Tap>
    </div>
  );
}

function Caterpillars({ q, onDone, onMiss }: GameProps<BeadsQuestion>) {
  const fresh = () => Array.from({ length: q.size }, () => false);
  const [now, setNow] = useState(fresh);
  const [found, setFound] = useState<string[]>([]);
  const [twin, setTwin] = useState(-1);
  /** Repeats in a row. After two, a new one is shown. */
  const [stuck, setStuck] = useState(0);
  const misses = useRef(0);
  const busy = useRef(false);
  const alive = useAlive();
  const colors = (beads: boolean[]) => beads.map((on) => (on ? q.color : q.other));
  const read = (key: string) => [...key].map((c) => c === '1');
  /** One that is not there yet, and goes on from what is tapped now. */
  const hint = () => {
    for (let bits = 0; bits < 2 ** q.size; bits++) {
      const key = bits.toString(2).padStart(q.size, '0');
      if (read(key).filter(Boolean).length === q.some && !found.includes(key) && now.every((on, i) => !on || key[i] === '1')) return key;
    }
    return '';
  };
  const show = stuck >= 2 ? hint() : '';

  const tap = async (i: number) => {
    if (busy.current || found.length === q.total) return;
    const next = now.map((on, j) => (j === i ? !on : on));
    setNow(next);
    sfx.flip();
    if (next.filter(Boolean).length < q.some) return;
    busy.current = true;
    await wait(420);
    if (!alive.current) return;
    const key = next.map(Number).join('');
    const same = found.indexOf(key);
    if (same >= 0) {
      misses.current++;
      setTwin(same);
      setStuck(stuck + 1);
      sfx.miss();
      onMiss();
      await Promise.all([speak('We have that one. Try another way!'), wait(1100)]);
    } else {
      const all = [...found, key];
      setFound(all);
      setStuck(0);
      sfx.step(all.length - 1);
      if (all.length === q.total) {
        await wait(500);
        if (alive.current) onDone(misses.current <= Math.ceil(q.total / 3));
        return;
      }
      await wait(250);
    }
    if (!alive.current) return;
    setTwin(-1);
    setNow(fresh());
    busy.current = false;
  };

  return (
    <div class={`beads-game ${q.total > 6 ? 'many' : q.total === 4 ? 'four' : ''}`}>
      <div class="string">
        <Fit n={q.size + 1} oneRow gap={4} max={104}>
          <span class="bug-head"><BugHead /></span>
          {now.map((on, i) => (
            <Tap key={i} class={`bead ${show[i] === '1' && !on ? 'glow' : ''}`} style={{ background: `linear-gradient(${PAINT[on ? q.color : q.other][0]}, ${PAINT[on ? q.color : q.other][1]})` }} label={on ? q.color : q.other} onTap={() => void tap(i)} />
          ))}
        </Fit>
      </div>
      <div class="shelf">
        {Array.from({ length: q.total }, (_, i) => (
          <span key={i} class={`${found[i] ? 'have' : ''} ${twin === i ? 'twin' : ''}`}>{found[i] ? <Beads row={colors(read(found[i]))} /> : <b>{i + 1}</b>}</span>
        ))}
      </div>
    </div>
  );
}

export function Game(props: GameProps<Question>): ComponentChildren {
  const { q, ...rest } = props;
  switch (q.type) {
    case 'choose':
      return <Choose q={q} {...rest} />;
    case 'count':
      return <Count q={q} {...rest} />;
    case 'hunt':
      return <Hunt q={q} {...rest} />;
    case 'fill':
      return <Fill q={q} {...rest} />;
    case 'sort':
      return <Sort q={q} {...rest} />;
    case 'memory':
      return <Memory q={q} {...rest} />;
    case 'trace':
      return <Trace q={q} {...rest} />;
    case 'path':
      return <Path q={q} {...rest} />;
    case 'mirror':
      return <Mirror q={q} {...rest} />;
    case 'listen':
      return <Listen q={q} {...rest} />;
    case 'light':
      return <StopAndGo q={q} {...rest} />;
    case 'beads':
      return <Caterpillars q={q} {...rest} />;
  }
}

/** Every picture a question shows, for loading ahead. */
export function picturesIn(q: Question): string[] {
  const from = (looks: Look[]) => looks.flatMap((l) => (l.k === 'claps' ? ['hand'] : l.k === 'scale' ? [l.left.id, l.right.id] : 'id' in l ? [l.id] : []));
  switch (q.type) {
    case 'choose':
      return from([...q.options.map((o) => o.look), ...(q.scene?.flat() ?? []), ...(q.peek ?? []), ...(q.pages ?? []).flatMap((p) => p.looks)]);
    case 'count':
      return [q.id];
    case 'hunt':
      return [];
    case 'trace':
      return [q.from, q.to].filter((x) => x !== undefined);
    case 'memory':
      return q.cards.map((c) => c.id);
    case 'path':
      return q.prize ? [q.prize] : [];
    case 'light':
      return [q.prize, 'shoe'];
    case 'listen':
      return from(q.cells.map((c) => c.look));
    case 'beads':
    case 'mirror':
      return [];
    case 'fill':
      return from([...q.tray.map((t) => t.look), ...(q.hint ? [q.hint] : [])]);
    case 'sort':
      return from([...q.bins, ...q.items].map((b) => b.look));
  }
}
