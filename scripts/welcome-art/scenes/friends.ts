/**
 * Pyranda and Shadopus beside the sign-in form (560 x 700), looking up at it
 * in happy surprise: Pyranda with its paws at its cheeks, Shadopus with an arm
 * round it. Both stand at y 637, 91% down, where the shared contact shadow is
 * (themes/poster/onboarding.css).
 *
 * Far to near: Pyranda's tail, body and head; its paws; Shadopus's legs, the
 * arm round Pyranda, its body and head.
 */
import type { Spine } from "../../../apps/client/src/champion-redesign/plush/materials";
import { glee } from "../marks";
import type { Plate, Scene } from "../plate";
import { laugh, mirror, NECK, standing, tentacle } from "../poses";
import { contact } from "../props";
import { champion, swapped, turned } from "../rig";

const GROUND = 637;

function pyranda(): Plate[] {
  const c = champion("pyranda", "down");
  const at = (...art: string[]) => standing(196, GROUND, 2.5, 0, ...art);
  const paw = (side: "armL" | "armR", degrees: number, dx: number) =>
    turned(degrees, c.joint(side), [dx, 0], c.part(side, { arms: "raised" }));
  return [
    {
      name: "pyranda-tail",
      art: at(c.part("tail")),
      light: "form",
      edged: true,
    },
    {
      name: "pyranda-body",
      art: at(c.part("legL"), c.part("legR"), c.part("body")),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "pyranda-head",
      art: at(
        turned(
          -6,
          NECK,
          [0, 0],
          c.part("earFar"),
          c.part("head", { mood: "surprised" }, (svg) =>
            // Glad, not worried: no drop of sweat, and a laugh.
            swapped(
              swapped(svg, /<g data-head-mark="1">.*?<\/g>/, ""),
              /<path d="M97\.46 112\.2a[^>]*\/>/,
              laugh(100.4, 109.4, 0.95),
            ),
          ),
          c.part("ears"),
          c.part("eyes", { mood: "surprised", gaze: "up-left" }),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "pyranda-paws",
      art: at(paw("armL", 150, 0), paw("armR", -150, 0)),
      light: "form",
      casts: true,
      edged: true,
    },
  ];
}

function shadopus(): Plate[] {
  const c = champion("shadopus", "down");
  const at = (...art: string[]) => standing(394, GROUND, 2.05, 0, ...art);
  const out: Spine = [
    [112, 146, 10],
    [130, 162, 9.6],
    [148, 169, 8.8],
    [164, 164, 7.6],
    [168, 150, 6.4],
    [160, 142, 5.4],
  ];
  const front: Spine = [
    [106, 150, 10],
    [112, 166, 9.6],
    [126, 169, 8.4],
    [136, 162, 7],
    [131, 154, 5.4],
  ];
  const round: Spine = [
    [84, 130, 9],
    [66, 142, 9.2],
    [46, 140, 8.6],
    [28, 126, 7.6],
    [14, 124, 6.4],
    [8, 134, 5.2],
  ];
  return [
    {
      name: "shadopus-legs",
      art: at(
        tentacle(mirror(out), 1),
        tentacle(out, -1),
        tentacle(mirror(front), 1, 3),
        tentacle(front, -1, 3),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "shadopus-arm",
      art: at(tentacle(round, 1)),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "shadopus-body",
      art: at(c.part("body")),
      light: "form",
      edged: true,
    },
    {
      name: "shadopus-head",
      art: at(
        turned(
          8,
          NECK,
          [0, 0],
          c.part("head", { mood: "happy" }, (svg) =>
            swapped(
              svg,
              /<path d="M91 110Q99 117 109 108\.4"[^>]*\/>/,
              laugh(100, 107.6, 1.25),
            ),
          ),
          c.part("eyes", { mood: "surprised", gaze: "up-left" }),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
  ];
}

export function friends(): Scene {
  return {
    width: 560,
    height: 700,
    plates: [
      {
        name: "shade",
        art: contact([290, GROUND], 240, 15, 0.7),
        light: "flat",
      },
      ...pyranda(),
      ...shadopus(),
      { name: "marks", art: glee([468, 250], 62, 38), light: "flat" },
    ],
  };
}
