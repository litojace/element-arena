// A proposal, not in the game: Astrabun's default look with its paw closed on
// the mallet, front, side and back, beside the one it has. For the owner to
// decide (its picture: branch claude/hands-2-0-pictures).
//   npx tsx scripts/costumes-2-0/astrabun-paw.ts <out.png>
import { frontPartOrder } from "../../apps/client/src/art/creature-part-order";
import {
  definitions,
  line,
  type Pt,
} from "../../apps/client/src/champion-redesign/kit";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  useRedesign,
  type Redesign,
} from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import {
  closedOn,
  CREASES,
  gripOn,
} from "../../apps/client/src/skins/tailored/closed-paw";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import {
  fistOverPaw,
  freePawWide,
} from "../../apps/client/src/skins/tailored/hand-size";
import { saveSheet } from "../champion-redesign/sheet";

const ID = "astrabun",
  NOW = POLISHED[ID]!;
type Shown = "down" | "left" | "up";
/**
 * Its mallet's own line, from the handle's foot (own-mallet.ts), where the paw
 * closes on it, and which way its arm comes to it. Its arms are drawn from the
 * front from behind too, and turned over (REAR_ARMS_MIRRORED).
 */
interface Place {
  handle: readonly [foot: Pt, tip: Pt];
  part: number;
  /** From the paw's middle, up its arm. */
  arm: Pt;
}
const FRONT: Place = {
  handle: [
    [133.7, 164.6],
    [154.7, 113.3],
  ],
  part: 0.2,
  arm: [0, -1],
};
const PLACES: Record<Shown, Place> = {
  down: FRONT,
  left: {
    handle: [
      [106, 158],
      [60, 142.6],
    ],
    part: 0.27,
    arm: [0.45, -0.89],
  },
  up: FRONT,
};
/** Its everyday paw is no larger than this beside the other one. */
const OVER_PAW = 1.05;
/** The way it faces in the picture being drawn. */
let shown: Shown = "down";
/** All that lies up the arm from `at`: the arm ends there, under the mitt. */
const upTheArm = ([x, y]: Pt, [ux, uy]: Pt) => {
  const p = (out: number, up: number) =>
    `${(x - uy * out + ux * up).toFixed(1)} ${(y + ux * out + uy * up).toFixed(1)}`;
  return `M${p(-60, 0)}L${p(60, 0)}L${p(60, 90)}L${p(-60, 90)}Z`;
};
const CLOSED: Redesign = {
  ...NOW,
  draw(asked) {
    const drawn = NOW.draw(asked);
    if (asked.arms === "raised") return drawn;
    const { handle, part, arm: up } = PLACES[shown],
      grip = gripOn(...handle, part),
      k = {
        ...definitions(`${asked.prefix}-paw`),
        wearer: { id: ID, arms: "rest" },
      } as const;
    const paw = closedOn(
      { dir: shown, arm: "armR" },
      {
        fur: {
          lit: "#fffdff",
          mid: "#f6f0ff",
          deep: "#dccbfb",
          ink: asked.palette.dark,
        },
        ...grip,
        wrist: grip.at,
      },
      () => "",
    );
    // In profile its fingers point down over the handle, as its open paw's do.
    const creases =
      shown === "left"
        ? `<g transform="translate(${grip.at.join(" ")}) rotate(${grip.lean})">${line(CREASES, asked.palette.dark, 1.7, 0.55)}</g>`
        : "";
    const armR = drawn.layers.armR!,
      // The mallet comes first, in a group of its own; then the arm (base.ts).
      from = armR.lastIndexOf("</g></g>") + "</g></g>".length,
      mallet = armR.slice(0, from),
      [x, y] = grip.at,
      scale = OVER_PAW / fistOverPaw(freePawWide(k.wearer)),
      cut = `${asked.prefix}-forearm`,
      forearm = `<clipPath id="${cut}"><path d="${upTheArm(grip.at, up)}"/></clipPath><g clip-path="url(#${cut})">${armR.slice(from)}</g>`,
      mitt = `<g transform="translate(${x} ${y}) scale(${scale.toFixed(3)}) translate(${-x} ${-y})">${(paw.over ?? paw.under!)(k)}${creases}</g>`;
    // From the front the handle lies in the palm; else it is beyond the arm.
    const art =
      shown === "down" ? forearm + mallet + mitt : mallet + forearm + mitt;
    return {
      layers: { ...drawn.layers, armR: art },
      defs: drawn.defs + k.take(),
    };
  },
};
let count = 0;
const view = (
  redesign: Redesign,
  dir: Shown,
  viewBox: string,
  size: number,
) => {
  shown = dir;
  useRedesign(ID, redesign);
  const draw = creatureSvgRenderer(ID, dir, "normal", null, false, "rest")!,
    order = dir === "down" ? frontPartOrder(ID) : profilePartOrder(dir, ID);
  return `<figure style="width:${size}px;height:${size}px">${order
    .map(
      (part) =>
        `<div>${draw(part, viewBox).replace(/(\bid="|url\(#|href="#)/g, `$1a${count++}-`)}</div>`,
    )
    .join("")}</figure>`;
};
const WHOLE = "0 0 200 200";
const CLOSE: Record<Shown, string> = {
  down: "96 104 78 78",
  left: "58 104 78 78",
  up: "26 104 78 78",
};
const DIRS = ["down", "left", "up"] as const;
const side = (title: string, redesign: Redesign) =>
  `<div><h2>${title}</h2>${[() => WHOLE, (dir: Shown) => CLOSE[dir]]
    .map(
      (box) =>
        `<div class="row">${DIRS.map((dir) => view(redesign, dir, box(dir), 340)).join("")}</div>`,
    )
    .join(
      "",
    )}<div class="row">${DIRS.map((dir) => view(redesign, dir, WHOLE, 90)).join("")}</div></div>`;
await saveSheet(
  process.argv[2]!,
  `<div class="both">${side("Now (in the game)", NOW)}${side("Proposed: the paw closed on the handle", CLOSED)}</div>`,
  "figure div{position:absolute;inset:0}figure svg{width:100%;height:100%}.row{align-items:end}.both{display:flex;gap:28px}",
);
