import type { Stage } from '../core/types';

export type Mood = 'idle' | 'talk' | 'happy' | 'think' | 'munch';

const SHELL_TOP = 'M44 62 C50 22 76 6 100 6 C124 6 150 22 156 62 L142 52 L128 64 L114 52 L100 64 L86 52 L72 64 L58 52 Z';
const SHELL_BOTTOM = 'M20 132 L38 146 L56 130 L74 146 L92 130 L110 146 L128 130 L146 146 L164 130 L180 134 C180 178 148 206 100 206 C52 206 20 178 20 132 Z';

/** Pip grows up with the child: in the egg, just hatched, a chick, and off to fly. */
export function Pip({ stage, mood = 'idle', class: extra = '' }: { stage: Stage | 0; mood?: Mood; class?: string }) {
  const s = stage || 3;
  return (
    <svg class={`pip ${mood} ${extra}`} viewBox="0 0 200 214" role="img" aria-label="Pip the chick">
      <ellipse class="pip-shadow" cx="100" cy="207" rx="62" ry="6" />
      <g class="pip-all">
        {s > 1 && (
          <g fill="none" stroke="#ff8a1f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M76 184 V200 M64 204 L76 199 L88 204" />
            <path d="M124 184 V200 M112 204 L124 199 L136 204" />
          </g>
        )}
        <path class="wing left" d="M30 112 C6 114 0 146 16 162 C34 160 46 142 44 118 Z" fill="#ffb520" />
        <path class="wing right" d="M170 112 C194 114 200 146 184 162 C166 160 154 142 156 118 Z" fill="#ffb520" />
        {s >= 3 && (
          <g fill="none" stroke="#ffb520" stroke-width="8" stroke-linecap="round">
            <path d="M100 32 C98 20 90 14 82 14" />
            <path d="M101 32 C101 18 104 10 110 6" />
            <path d="M103 33 C108 24 116 20 124 22" />
          </g>
        )}
        <path d="M100 28 C148 28 176 68 176 116 C176 164 146 192 100 192 C54 192 24 164 24 116 C24 68 52 28 100 28 Z" fill="url(#pip-body)" />
        <ellipse cx="100" cy="152" rx="46" ry="32" fill="#fff6c9" opacity="0.85" />
        <ellipse cx="50" cy="120" rx="13" ry="9" fill="#ff8d6b" opacity="0.55" />
        <ellipse cx="150" cy="120" rx="13" ry="9" fill="#ff8d6b" opacity="0.55" />
        <g class="pip-eyes">
          <ellipse cx="70" cy="96" rx="11" ry="13" fill="#23160c" />
          <ellipse cx="130" cy="96" rx="11" ry="13" fill="#23160c" />
          <circle cx="74" cy="91" r="4.2" fill="#fff" />
          <circle cx="134" cy="91" r="4.2" fill="#fff" />
          <circle cx="67" cy="101" r="2" fill="#fff" opacity="0.7" />
          <circle cx="127" cy="101" r="2" fill="#fff" opacity="0.7" />
        </g>
        <g class="pip-smile-eyes" fill="none" stroke="#23160c" stroke-width="7" stroke-linecap="round">
          <path d="M58 100 Q70 84 82 100" />
          <path d="M118 100 Q130 84 142 100" />
        </g>
        <path class="beak-low" d="M88 116 Q100 134 112 116 Z" fill="#e8611a" />
        <path d="M82 114 Q100 98 118 114 Q100 124 82 114 Z" fill="#ff8a1f" stroke="#ff8a1f" stroke-width="3" stroke-linejoin="round" />
        {s <= 2 && (
          <g class="shell-top">
            <path d={SHELL_TOP} fill="url(#pip-shell)" stroke="#dfe4f3" stroke-width="3" stroke-linejoin="round" />
            <circle cx="88" cy="28" r="6" fill="#8fd8ff" />
            <circle cx="122" cy="34" r="4.5" fill="#ffc814" />
          </g>
        )}
        {s === 1 && (
          <g>
            <path d={SHELL_BOTTOM} fill="url(#pip-shell)" stroke="#dfe4f3" stroke-width="3" stroke-linejoin="round" />
            <circle cx="62" cy="172" r="9" fill="#8fd8ff" />
            <circle cx="104" cy="186" r="6.5" fill="#ffc814" />
            <circle cx="140" cy="166" r="10" fill="#ff9d8d" />
          </g>
        )}
        {s === 4 && (
          <g>
            <path d="M30 78 C60 58 140 58 170 78" fill="none" stroke="#7a4524" stroke-width="10" stroke-linecap="round" />
            <g fill="#bfeaff" stroke="#3b3f52" stroke-width="6">
              <circle cx="76" cy="62" r="18" />
              <circle cx="124" cy="62" r="18" />
            </g>
            <path d="M66 58 Q70 50 78 50 M114 58 Q118 50 126 50" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" />
            <path d="M44 150 C74 166 126 166 156 150 L152 164 C126 178 74 178 48 164 Z" fill="#f7472f" />
            <path class="scarf" d="M142 160 L176 176 L170 192 L136 170 Z" fill="#d63a27" />
          </g>
        )}
      </g>
    </svg>
  );
}
