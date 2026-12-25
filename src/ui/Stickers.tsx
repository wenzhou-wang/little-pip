import { STICKERS, word } from '../core/words';
import { artUrl } from './art';
import { jelly } from './fx';
import { BackIcon } from './Icons';
import { Hill } from './Hill';
import { sfx } from './sound';
import { speak } from './speech';

export function Stickers({ owned, onBack }: { owned: string[]; onBack: () => void }) {
  return (
    <main class="screen stickers">
      <div class="field">
        <div class="bar"><button class="round" onClick={onBack} aria-label="Back"><BackIcon /></button></div>
        <div class="title"><h2>My stickers</h2><p>{owned.length} of {STICKERS.length}</p></div>
        <Hill />
      </div>
      <div class="page sticker-grid">
        {STICKERS.map((id, i) => {
          const have = owned.includes(id);
          return (
            <button
              key={id}
              class={`sticker ${have ? 'have' : ''}`}
              style={{ '--tilt': `${((i * 7) % 11) - 5}deg` }}
              aria-label={have ? word(id).word : 'Not found yet'}
              onClick={(e) => {
                jelly(e.currentTarget);
                if (have) {
                  sfx.tap();
                  void speak(word(id).word);
                } else void speak('Play to find this one!');
              }}
            >
              <img src={artUrl(id)} alt="" loading="lazy" />
            </button>
          );
        })}
      </div>
    </main>
  );
}
