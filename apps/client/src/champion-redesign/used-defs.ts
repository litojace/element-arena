/**
 * A champion's parts are drawn as separate pictures. This keeps, for one of
 * them, only the gradients and clips it uses: a redesign has some 20, and
 * every part carrying them all made the drawings four times heavier.
 */
const DEFINITION =
  /<(linearGradient|radialGradient|clipPath) id="([^"]+)"[^>]*?(?:\/>|>.*?<\/\1>)/gs;
const REFERENCE = /(?:url\(#|href="#)([^)"]+)/g;

const references = (svg: string) =>
  [...svg.matchAll(REFERENCE)].map(([, id]) => id);

/** `defs` without the gradients and clips that `content` never points to. */
export function usedDefs(defs: string, content: string): string {
  const bodies = new Map(
    [...defs.matchAll(DEFINITION)].map(([body, , id]) => [id, body]),
  );
  const used = new Set<string>();
  // What is not a gradient or clip stays, with all it points to.
  const pending = references(content + defs.replace(DEFINITION, ""));
  for (let id = pending.pop(); id !== undefined; id = pending.pop()) {
    if (used.has(id)) continue;
    used.add(id);
    pending.push(...references(bodies.get(id) ?? ""));
  }
  return defs
    .replace(DEFINITION, (body, _tag, id: string) => (used.has(id) ? body : ""))
    .replace(/<defs>\s*<\/defs>/g, "");
}
