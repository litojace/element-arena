/** A short mark of a drawing's markup: another drawing has another. */
export function mark(markup: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < markup.length; i++)
    h = Math.imul(h ^ markup.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}
