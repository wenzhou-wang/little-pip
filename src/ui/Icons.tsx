import type { ComponentChildren } from 'preact';

const Icon = ({ children }: { children: ComponentChildren }) => (
  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const CloseIcon = () => <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>;
export const BackIcon = () => <Icon><path d="M14.5 5L7.5 12l7 7" /></Icon>;
export const HomeIcon = () => <Icon><path d="M4 11.5L12 4l8 7.5M6.5 10v9.5h11V10" /></Icon>;
export const AgainIcon = () => <Icon><path d="M19 12a7 7 0 1 1-2.2-5.1M19.5 3.5v4.2h-4.2" /></Icon>;
export const NextIcon = () => <Icon><path d="M9.5 5l7 7-7 7" /></Icon>;
export const PlayIcon = () => <Icon><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></Icon>;
export const SpeakerIcon = () => (
  <Icon>
    <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor" />
    <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.2a8.2 8.2 0 0 1 0 11.6" />
  </Icon>
);
export const GrownupIcon = () => (
  <Icon>
    <path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" />
  </Icon>
);
export const CheckIcon = () => <Icon><path d="M5 12.5l4.5 4.5L19 7" /></Icon>;

export const Star = ({ on }: { on: boolean }) => (
  <svg class={`star ${on ? 'on' : ''}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.8l-5.3 2.9 1.1-6L3.4 9.5l6-.8z" stroke-width="2.4" stroke-linejoin="round" />
  </svg>
);

export const Stars = ({ n }: { n: number }) => (
  <span class="stars" role="img" aria-label={`${n} of 3 stars`}>
    {[1, 2, 3].map((i) => <Star key={i} on={i <= n} />)}
  </span>
);
