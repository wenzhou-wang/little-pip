import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';

const HOLD_MS = 1000;

/** Opens only after a long press, so a curious child doesn't end up in the settings. */
export function HoldButton({ onHold, label, children }: { onHold: () => void; label: string; children: ComponentChildren }) {
  const [holding, setHolding] = useState(false);
  const [hint, setHint] = useState(false);
  const timer = useRef(0);
  const press = () => {
    setHolding(true);
    setHint(false);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      onHold();
    }, HOLD_MS);
  };
  const release = () => {
    if (!holding) return;
    clearTimeout(timer.current);
    setHolding(false);
    setHint(true);
    timer.current = window.setTimeout(() => setHint(false), 1800);
  };
  return (
    <button
      class={`round hold ${holding ? 'holding' : ''}`}
      aria-label={label}
      onPointerDown={press}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      // A keyboard is a grown-up's.
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onHold()}
    >
      <svg class="hold-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21.5" pathLength="1" /></svg>
      {children}
      {hint && <span class="tip">Hold to open</span>}
    </button>
  );
}
