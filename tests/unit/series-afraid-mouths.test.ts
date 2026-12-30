/** A face that is afraid, sorry or in pain never smiles: whatever mouth it
 *  holds with nothing said, its corners are not above the mouth's middle
 *  (scripts/series/engine/mood-mouths.ts, held-mouths.ts). */
import type { CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { rigAssets, rigKey } from "../../apps/client/src/animation/assets";
import type { AnyMood } from "../../apps/client/src/creature-design";
import { heldForm } from "../../scripts/series/engine/held-mouths";
import type { MouthForm } from "../../scripts/series/engine/lip-shapes";
import { isAfraid, resting } from "../../scripts/series/engine/mood-mouths";
import { mouthEdge } from "../../scripts/series/engine/mouth-edge";
import {
  talkingHeads,
  type Mouth,
} from "../../scripts/series/engine/talking-heads";

const AFRAID = [
    ...(["hurt", "dizzy", "beaten"] as const),
    ...(["sad", "worried", "ashamed"] as const),
  ] satisfies AnyMood[],
  CALM = [
    ...(["normal", "happy", "focus"] as const),
    ...(["gentle", "surprised", "listening", "determined"] as const),
  ] satisfies AnyMood[],
  CAST = [
    ...(["voltkit", "pyranda", "mossloth", "cindrake"] as const),
    ...(["coilemur", "shadopus", "glacelle"] as const),
  ] satisfies CharacterId[];
/** ("forced" and "strained" are smiles on purpose: ones nobody believes.) */
const HELD = ["shut", "small", "open", "agape", "shout"] as const,
  SIDES = ["down", "left", "right"] as const;

/** How far the corners of an open mouth are above its middle. */
function cornersUp(form: MouthForm) {
  const { top, bottom, upper } = mouthEdge(form);
  return (top + bottom) / 2 - upper[0][0][1];
}
/** Points on a drawn line: `M x y`, then `H`, `Q`, `q` and `t`. */
function pointsOf(path: string) {
  const points: [number, number][] = [];
  let at: [number, number] = [0, 0],
    bend = at;
  const curve = (to: [number, number]) => {
    for (const k of [0.25, 0.5, 0.75, 1])
      points.push([
        (1 - k) ** 2 * at[0] + 2 * k * (1 - k) * bend[0] + k * k * to[0],
        (1 - k) ** 2 * at[1] + 2 * k * (1 - k) * bend[1] + k * k * to[1],
      ]);
    at = to;
  };
  for (const [, letter, rest] of path.matchAll(/([MHQqt])([^MHQqt]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number),
      from = at;
    if (letter === "M") points.push((at = [n[0], n[1]]));
    if (letter === "H") points.push((at = [n[0], at[1]]));
    if (letter === "Q") {
      bend = [n[0], n[1]];
      curve([n[2], n[3]]);
    }
    if (letter === "q") {
      bend = [from[0] + n[0], from[1] + n[1]];
      curve([from[0] + n[2], from[1] + n[3]]);
    }
    if (letter === "t") {
      bend = [2 * from[0] - bend[0], 2 * from[1] - bend[1]];
      curve([from[0] + n[0], from[1] + n[1]]);
    }
  }
  return points;
}
/** How far the ends of the line `id` has for `mouth` are above its middle. */
function endsUp(id: CharacterId, mouth: Mouth, view: (typeof SIDES)[number]) {
  const { heads, keyOf } = talkingHeads(id, rigAssets(id)),
    drawing = (key?: string) =>
      atob(heads.find((h) => h.key === key)?.url.split(",")[1] ?? ""),
    bare = new Set(
      drawing(`${rigKey(id, view, "head")}~bare`).match(/<path[^>]*>/g),
    ),
    line = drawing(keyOf(view, mouth))
      .match(/<path[^>]*>/g)
      ?.find((it) => !bare.has(it) && it.includes('fill="none"'));
  if (!line) throw new Error(`${id} from ${view}: no line for "${mouth}"`);
  const points = pointsOf(/ d="([^"]+)"/.exec(line)![1]),
    ys = points.map(([, y]) => y);
  return (Math.min(...ys) + Math.max(...ys)) / 2 - (ys[0] + ys.at(-1)!) / 2;
}

describe("a face that is afraid, sorry or in pain", () => {
  it.each(AFRAID)("%s: no mouth it holds has its corners up", (mood) => {
    expect(isAfraid(mood)).toBe(true);
    for (const id of CAST)
      for (const facing of SIDES)
        for (const held of HELD) {
          const mouth = resting(held, mood) as Mouth,
            form = heldForm(mouth, { facing, mood }),
            what = `${id}, ${mood}, "${held}" from ${facing}`;
          if (form) expect(cornersUp(form), what).toBeLessThan(0);
          else if (
            rigAssets(id).some((a) => a.key === rigKey(id, facing, "head"))
          )
            expect(endsUp(id, mouth, facing), what).toBeLessThan(0.2);
        }
  });
  it("doesn't rest on its everyday head's smile either", () => {
    for (const mood of ["hurt", "dizzy", "beaten"] as const)
      expect(resting("own", mood)).not.toBe("own");
    // (A story face brings a mouth of its own, and none of these smiles.)
    expect(resting("own", "worried")).toBe("own");
  });
  it("is told from a smile by the same measure", () => {
    expect(endsUp("voltkit", "shut", "down")).toBeGreaterThan(0.5);
  });
});

describe("a calm or a happy face", () => {
  it.each(CALM)("%s: keeps the mouths it had", (mood) => {
    expect(isAfraid(mood)).toBe(false);
    for (const held of ["own", "shut", "small", "open", "agape"] as const)
      expect(resting(held, mood)).toBe(held);
    for (const held of ["small", "open", "agape"] as const)
      expect(heldForm(held, { facing: "down", mood })).toBeUndefined();
  });
});

describe("a shout", () => {
  it("has its corners down in every mood, and shows no teeth", () => {
    for (const mood of [...AFRAID, ...CALM])
      for (const facing of SIDES) {
        const form = heldForm("shout", { facing, mood })!;
        expect(cornersUp(form)).toBeLessThan(-0.5);
        expect(form.teeth).toBe(0);
      }
  });
});
