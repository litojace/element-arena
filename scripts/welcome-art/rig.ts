/**
 * The game's own champions, part by part, for a picture that poses them
 * further than any fight does: each part comes from creatureSvgRenderer, with
 * its lines at the game's weight, and turns round the joint the rig turns it
 * round. A part carries its own gradients, renamed, so any two can share a
 * drawing.
 */
import type { CharacterId } from "@arena/shared";
import { partLayout } from "../../apps/client/src/animation/assets";
import { CHAMPION_LINE_MAX, outlined } from "../../apps/client/src/art-outline";
import type { Gaze } from "../../apps/client/src/art/story-faces";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import {
  type AnyMood,
  type CreaturePart,
  creatureSvgRenderer,
  paletteFor,
} from "../../apps/client/src/creature-design";

export type View = "down" | "left" | "right" | "up";
export type Point = readonly [x: number, y: number];

let copies = 0;
/** The drawing with ids of its own. */
export function own(svg: string) {
  const tag = `c${copies++}-`;
  return svg
    .replace(/\bid="/g, `id="${tag}`)
    .replace(/url\(#/g, `url(#${tag}`)
    .replace(/href="#/g, `href="#${tag}`);
}

export const group = (transform: string, ...art: string[]) =>
  `<g transform="${transform}">${art.join("")}</g>`;
/** Turned round a joint, in degrees clockwise, then moved. */
export const turned = (
  degrees: number,
  [x, y]: Point,
  [dx, dy]: Point,
  ...art: string[]
) => group(`translate(${dx} ${dy}) rotate(${degrees} ${x} ${y})`, ...art);

interface Look {
  mood?: AnyMood;
  gaze?: Gaze;
  arms?: "rest" | "raised";
}

export function champion(id: CharacterId, view: View) {
  const ink = paletteFor(id).dark;
  return {
    ink,
    palette: paletteFor(id),
    /** One part, as the game draws it. `change` edits its drawing first. */
    part(
      name: CreaturePart,
      { mood = "normal", gaze, arms = "rest" }: Look = {},
      change: (svg: string) => string = (svg) => svg,
    ) {
      const svg = creatureSvgRenderer(
        id,
        view,
        mood,
        null,
        false,
        arms,
        false,
        gaze,
      )(name);
      return own(change(svg.replace(/^<svg[^>]*>|<\/svg>$/g, "")));
    },
    joint(name: CreaturePart): Point {
      const at = partLayout(id, name as Parameters<typeof partLayout>[1], view);
      return [at.x * 2 + 100, at.y * 2 + 130];
    },
    /** A drawing of our own in its ink, at the game's line weight. */
    drawn(make: (kit: ReturnType<typeof definitions>) => string) {
      const kit = definitions("own");
      const art = outlined(make(kit), CHAMPION_LINE_MAX);
      return own(
        `${kit.take()}<g stroke="${ink}" stroke-width="1.68" stroke-linejoin="round" stroke-linecap="round">${art}</g>`,
      );
    },
    /** The same, in the space the head is drawn in (the eyes at y 93). */
    onHead(make: Parameters<typeof this.drawn>[0]) {
      const side = view === "left" || view === "right";
      return group(
        `${side ? "matrix(1.08 0 0 1 -8 0) " : ""}matrix(1.17 0 0 1.17 -17 -20.06)${view === "right" ? " translate(200 0) scale(-1 1)" : ""}`,
        this.drawn(make),
      );
    },
  };
}

/** A raised arm fades into its shoulder; before a strap it has to cover it. */
export const solidArm = (svg: string) =>
  swapped(svg, /stop-opacity="0"/g, 'stop-opacity="1"');

/** `svg` with `from` swapped for `to`; a drawing that changed since says so. */
export function swapped(svg: string, from: string | RegExp, to: string) {
  const out = svg.replace(from, to);
  if (out === svg)
    throw new Error(`The champion's drawing no longer has ${from}: look again`);
  return out;
}
