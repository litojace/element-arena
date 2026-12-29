/**
 * Terradon asleep beside the sign-in form (600 x 400), its chin on its paws:
 * it lies on the ground at y 382, 95.5% down, and keeps left of x 492, where
 * the form stands (themes/poster/onboarding.css, which adds the "z z Z").
 *
 * Far to near: the shell with its garden, the head, the paws.
 */
import { line } from "../../../apps/client/src/champion-redesign/kit";
import type { Scene } from "../plate";
import { flatPaw, NECK } from "../poses";
import { champion, group, turned } from "../rig";
import { garden, shell, type Dome } from "../shell";

const GROUND = 382;
const DOME: Dome = { x: 292, y: GROUND - 2, wide: 184, high: 226 };
const HEAD = { x: 306, y: GROUND - 8, scale: 1.95 };

export function terradon(): Scene {
  const c = champion("terradon", "down");
  const lids = c.onHead(() =>
    [79, 121]
      .map((x) => line(`M${x - 11} 93Q${x} 102 ${x + 11} 93`, "#1b1420", 3.6))
      .join(""),
  );
  const head = group(
    `translate(${HEAD.x} ${HEAD.y}) scale(${HEAD.scale}) translate(-100 -128)`,
    turned(-5, NECK, [0, -2], c.part("flame"), c.part("head"), lids),
  );
  const paw = (side: 1 | -1) =>
    group(
      `translate(${HEAD.x + side * 108} ${GROUND - 3}) scale(1.5) translate(${-100 - side * 41} -155)`,
      flatPaw(side),
    );
  return {
    width: 600,
    height: 400,
    plates: [
      { name: "shell", art: shell(DOME), light: "form", edged: true },
      {
        name: "garden",
        art: group("rotate(-32 186 224)", garden(186, 230, 1.45)),
        light: "form",
        casts: true,
        edged: true,
      },
      {
        name: "terradon-head",
        art: head,
        light: "form",
        casts: true,
        edged: true,
      },
      {
        name: "terradon-paws",
        art: paw(-1) + paw(1),
        light: "form",
        casts: true,
        edged: true,
      },
    ],
  };
}
