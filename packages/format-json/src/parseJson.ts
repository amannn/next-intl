type Container = {
  /** The key or index currently being read. */
  segment: string | number;
  /** The keys read so far, absent for arrays. */
  keys?: Set<string>;
};

/**
 * `JSON.parse`, but a key that's defined twice in the same object throws.
 * `JSON.parse` keeps only the last value there, so the other message would get
 * lost without anyone noticing.
 */
export default function parseJson(content: string): unknown {
  const root: unknown = JSON.parse(content);

  // The content is valid JSON at this point, where only a key is ever followed
  // by a colon
  const tokens = content.matchAll(/("[^"\\]*(?:\\.[^"\\]*)*")(\s*:)?|[{}[\],]/g);
  const stack: Array<Container> = [];
  for (const [token, string, colon] of tokens) {
    const container = stack.at(-1);
    if (string) {
      if (!colon || !container?.keys) continue;
      const key = JSON.parse(string) as string;
      container.segment = key;
      if (container.keys.has(key)) {
        const path = stack.map(({segment}) => segment).join('.');
        throw new Error(`The key "${path}" is defined more than once.`);
      }
      container.keys.add(key);
    } else if (token === '{') {
      stack.push({segment: '', keys: new Set()});
    } else if (token === '[') {
      stack.push({segment: 0});
    } else if (token === ',') {
      if (typeof container?.segment === 'number') container.segment++;
    } else {
      stack.pop();
    }
  }

  return root;
}
