/**
 * The story council's table of an episode, picture by picture
 * (docs/series/story-room/continuity/ep2.tsv): where each one is at the start
 * and at the end of a shot, in the council's own steps (kitchen-steps.ts).
 */
export const HEAD = [
  ...["shot", "at", "who", "x", "y", "on", "face", "pose", "paws", "eyes"],
  ...["mood", "changed", "how_seen"],
] as const;
type Column = (typeof HEAD)[number];
export type Row = Readonly<Record<Column, string>>;

export function readRows(text: string): Row[] {
  const [head, ...lines] = text.replace(/\n+$/, "").split("\n");
  if (head !== HEAD.join("\t"))
    throw new Error(`Not the council's table: its head is "${head}"`);
  return lines.map((line, i) => {
    const cells = line.split("\t");
    if (cells.length !== HEAD.length)
      throw new Error(
        `Line ${i + 2}: ${cells.length} cells, not ${HEAD.length}: "${line}"`,
      );
    return Object.fromEntries(
      HEAD.map((name, at) => [name, cells[at]]),
    ) as Record<Column, string>;
  });
}
/** That one's row; none if the table leaves it out there. */
export const rowOf = (
  rows: readonly Row[],
  shot: string,
  at: "start" | "end",
  who: string,
) =>
  rows.find(
    (row) =>
      row.shot === shot && row.at === at && row.who.toLowerCase() === who,
  );
