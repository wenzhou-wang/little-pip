import type { ComponentChildren, CSSProperties, Ref } from 'preact';
import { useRef } from 'preact/hooks';

interface Props {
  onTap: (el: HTMLButtonElement) => void;
  class?: string;
  style?: CSSProperties;
  label?: string;
  disabled?: boolean;
  children?: ComponentChildren;
  innerRef?: Ref<HTMLButtonElement>;
}

/** How far a small finger may slide off before a press no longer counts. */
const SLOP = 28;

/**
 * A button for small hands. A plain click is lost when a finger slides a little or when the other
 * hand rests on the screen, so this follows each finger by itself.
 */
export function Tap({ onTap, class: extra = '', style, label, disabled, children, innerRef }: Props) {
  const finger = useRef<number | null>(null);
  const handled = useRef(-1000);
  const fire = (el: HTMLButtonElement) => {
    handled.current = performance.now();
    onTap(el);
  };
  return (
    <button
      ref={innerRef}
      type="button"
      class={`tap ${extra}`}
      style={style}
      aria-label={label}
      aria-disabled={disabled}
      onPointerDown={(e) => {
        if (!disabled) finger.current = e.pointerId;
      }}
      onPointerUp={(e) => {
        if (finger.current !== e.pointerId) return;
        finger.current = null;
        const box = e.currentTarget.getBoundingClientRect();
        const inside = e.clientX > box.left - SLOP && e.clientX < box.right + SLOP && e.clientY > box.top - SLOP && e.clientY < box.bottom + SLOP;
        if (inside && !disabled) fire(e.currentTarget);
      }}
      onPointerCancel={() => (finger.current = null)}
      // Keyboards and screen readers send only this.
      onClick={(e) => {
        if (!disabled && performance.now() - handled.current > 700) fire(e.currentTarget);
      }}
    >
      {children}
    </button>
  );
}
