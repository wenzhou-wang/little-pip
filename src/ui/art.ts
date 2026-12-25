const files = import.meta.glob<string>('../art/*.svg', { eager: true, query: '?url', import: 'default' });

export const artUrl = (id: string): string => files[`../art/${id}.svg`];

const loaded = new Set<string>();
/** Fetches a picture before it is needed, so a question appears all at once. */
export function preload(ids: string[]): void {
  for (const id of ids) {
    if (loaded.has(id)) continue;
    loaded.add(id);
    new Image().src = artUrl(id);
  }
}
