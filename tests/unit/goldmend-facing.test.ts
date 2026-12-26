import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { measure } from "../../apps/client/src/skins/goldmend-piece-kit";
import { mainShape, shapesOf } from "../../apps/client/src/skins/svg-points";
import { isRedrawn } from "./redrawn-mythicals";

const middle = (xs: number[]) => (Math.min(...xs) + Math.max(...xs)) / 2;
type Side = "left" | "right";
/**
 * The middle of some art, across. An arc counts by its ends (a point reader
 * boxes its whole radius on one side), and a path with relative steps
 * (svgPoints reads absolute ones) is left out: its neighbours stand for it.
 */
function midX(art: string): number | null {
  const readable = art
    .replace(/<path\b[^>]*\sd="[^"]*[achlmqv][^"]*"[^>]*>/g, "")
    .replace(
      /A\s*[\d.]+[\s,]+[\d.]+[\s,]+[\d.-]+[\s,]+[01][\s,]+[01][\s,]*/g,
      "L",
    );
  const xs = [...shapesOf(readable)].flat().map(([x]) => x);
  return xs.length ? middle(xs) : null;
}
const CHAMPIONS = Object.keys(CHARACTERS) as CharacterId[];
const STAGES = [1, 2, 3] as const;
/** How far a piece's middle may be off its mirror, in art units (0.34 of a pixel each in a fight). */
const SLACK = 3;

/**
 * Each Goldmend piece in a layer, by its mark: a step drawn on several of
 * the champion's own shapes counts by the first, the part's main one. The
 * head-top layer is one piece as a whole: Goldmend re-makes it, most of its
 * pieces unmarked.
 */
function piecesIn(part: string, layer: string): Map<string, string> {
  if (part === "flame") return new Map(layer ? [["head piece", layer]] : []);
  const open: { mark?: string; at: number }[] = [],
    found = new Map<string, string>();
  for (const tag of layer.matchAll(/<g\b[^>]*>|<\/g>/g)) {
    if (tag[0] !== "</g>") {
      const mark = /data-(?:goldmend-piece|gm-piece|gm)="([^"]+)"/.exec(
        tag[0],
      )?.[1];
      open.push({ mark, at: tag.index });
      continue;
    }
    const group = open.pop();
    if (!group?.mark || found.has(group.mark)) continue;
    // Closed again round it, so the groups it is drawn in still apply.
    const outer = open.map(({ at }) => /^<g\b[^>]*>/.exec(layer.slice(at))![0]);
    const art =
      outer.join("") +
      layer.slice(group.at, tag.index + "</g>".length) +
      "</g>".repeat(outer.length);
    found.set(group.mark, art);
  }
  return found;
}

const layersOf = (id: CharacterId, side: Side, stage?: number) =>
  Object.entries(
    creatureLayers(
      id,
      side,
      "normal",
      stage ? { skin: `${id}-goldmend`, stage } : null,
    ).layers,
  );

/**
 * How far off its mirror the champion's own part (its main shape) is:
 * nothing for nearly all, but Coilemur's magnet is clipped to its right ear,
 * so each side view shows it over another ear, and the piece in its place
 * goes with it.
 */
function oneSided(id: CharacterId, part: string) {
  const [left, right] = (["left", "right"] as const).map((side) => {
    const own = mainShape(Object.fromEntries(layersOf(id, side))[part] ?? "");
    return own?.length ? middle(own.map(([x]) => x)) : null;
  });
  return left === null || right === null ? 0 : right - (200 - left);
}

/**
 * A Goldmend's own pieces sit in the same place whichever way it faces:
 * Mystowl's brow gem was on the back of its head facing right, and
 * Glacelle's fin and Halcyra's wing pointed forward (22 Dec).
 */
describe("a Goldmend facing right", () => {
  it.each(CHAMPIONS)("%s wears its pieces where it does facing left", (id) => {
    const wrong: string[] = [];
    let seen = 0;
    for (const stage of STAGES) {
      const right = Object.fromEntries(layersOf(id, "right", stage));
      for (const [part, layer] of layersOf(id, "left", stage)) {
        const there = piecesIn(part, right[part]);
        for (const [mark, art] of piecesIn(part, layer)) {
          seen++;
          const facingLeft = midX(art),
            got = midX(there.get(mark) ?? "");
          if (facingLeft === null) continue;
          if (got === null) {
            wrong.push(`${mark} at stage ${stage}: not drawn facing right`);
            continue;
          }
          const want = 200 - facingLeft + oneSided(id, part);
          if (Math.abs(got - want) > SLACK)
            wrong.push(
              `${mark} (${part}) at stage ${stage}: x ${got.toFixed(1)}, its mirror is ${want.toFixed(1)}`,
            );
        }
      }
    }
    // Drawn anew, a piece has no mark of its own, and only a halo is on the
    // head-top layer: Astrabun has none (tailored-mirror.test.ts).
    if (!isRedrawn(`${id}-goldmend`))
      expect(seen, `${id}: no Goldmend piece found`).toBeGreaterThan(0);
    expect(wrong, `${id}, facing right`).toEqual([]);
  });

  it("measures a part inside its view's mirror", () => {
    const box = measure(
      '<g transform="matrix(.5 0 0 .5 50 10)"><g transform="matrix(-1 0 0 1 200 0)"><path d="M20 40L60 80"/></g></g>',
    );
    expect(box).toMatchObject({ x0: 120, x1: 140, y0: 30, y1: 50 });
    expect(box?.start).toEqual([140, 30]);
  });
});
