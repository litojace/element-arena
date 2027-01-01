/**
 * How far a court's cover may be drawn past its solid footprint: 1.5 px as a
 * rule (cut.py's SPILL), and where a court's own spill.py asks for more, never
 * more than the same piece did before its remake (today_spill.json, measured
 * by look/today_spill.py). So no cover hides a fighter more than it did.
 */
export const SIDES = ["above", "left", "right"] as const;
export type Spill = Partial<Record<(typeof SIDES)[number], number>>;
/** cut.py's own limit, the same on every side. */
export const USUAL = 1.5;

/** What a spill.py asks for, by the piece's number; it may hold nothing else. */
export function askedSpill(source: string): Map<number, Spill> {
  const code = source.replace(/^"""[\s\S]*?"""/, "").replace(/#.*$/gm, "");
  const row = /(\d+):\s*dict\(([^()]*)\)\s*,?/g;
  const body = code.match(/^\s*SPILL = \{([\s\S]*)\}\s*$/)?.[1];
  if (body === undefined || body.replace(row, "").trim() !== "")
    throw new Error(
      `spill.py is only "SPILL = {<piece>: dict(above=…, left=…, right=…), …}", not: ${code.trim()}`,
    );
  return new Map(
    [...body.matchAll(row)].map(([, piece, sides]) => [
      Number(piece),
      Object.fromEntries(
        sides
          .split(",")
          .filter((one) => one.trim() !== "")
          .map((one) => {
            const [side, px] = one.split("=").map((part) => part.trim());
            if (!SIDES.some((s) => s === side) || !/^\d+(\.\d+)?$/.test(px))
              throw new Error(`spill.py, piece ${piece}: "${one.trim()}"`);
            return [side, Number(px)];
          }),
      ),
    ]),
  );
}

/** Each side a court asks more for than it had, in words; none when all is well. */
export function tooWide(
  asked: ReadonlyMap<number, Spill>,
  today: readonly Required<Spill>[],
): string[] {
  return [...asked].flatMap(([piece, spill]) =>
    SIDES.filter(
      (side) => (spill[side] ?? 0) > Math.max(USUAL, today[piece]?.[side] ?? 0),
    ).map(
      (side) =>
        `piece ${piece} asks for ${spill[side]} px ${side}, and had ${today[piece]?.[side] ?? "no picture"}`,
    ),
  );
}
