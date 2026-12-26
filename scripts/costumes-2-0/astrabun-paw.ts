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
  /** Carried otherwise than now: moved, then turned about the paw. */
  carried?: { by: Pt; turn: number };
  /** Where the arm runs into the mitt without a line: from here, this wide. */
  joined?: {
    edge: string;
    cut: number;
    fade: number;
    tint: string;
    foot: number;
    creases: string;
  };
}
const FRONT: Place = {
  handle: [
    [133.7, 164.6],
    [154.7, 113.3],
  ],
  part: +(process.env.PF ?? 0.3),
  arm: [0, -1],
};
const PLACES: Record<Shown, Place> = {
  down: FRONT,
  left: {
    handle: [
      [106, 158],
      [60, 142.6],
    ],
    part: 0.29,
    arm: [0.45, -0.89],
    carried: {
      by: [+(process.env.BX ?? 7.8), +(process.env.BY ?? -5.6)],
      turn: +(process.env.TURN ?? -12),
    },
    joined: {
      edge: "M100.5 132C100.4 134.4 99.7 135.7 98.4 137.4C95.3 140.2 93.4 143.4 93.4 147.4C93.4 152.2 97 155.2 101.2 155.2C105.6 155.2 108.6 152.2 109.4 148C110.4 145 112.6 141 113.3 138.8C114 136.4 114.4 134.2 114.5 132",
      cut: 136,
      fade: 131,
      tint: "#eadfff",
      foot: 155,
      creases: "M98.3 148.9L98 152.4M102.4 149.2L102.3 152.7",
    },
  },
  up: {
    ...FRONT,
    joined: {
      edge: "M127.1 137.5C128.6 140.8 130.9 143.6 131.2 148.6C131.4 153.6 134.8 156.9 139.2 156.9C143.9 156.9 147.2 153.6 147.2 149.2C147.2 145.6 144.3 144 143 141.6C142.5 139.9 142.1 138.5 141.6 137.1",
      cut: 140.5,
      fade: 136,
      tint: "#dfcdff",
      foot: 157,
      creases: "",
    },
  },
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
    const { handle, part, arm: up, carried, joined } = PLACES[shown],
      now = gripOn(...handle, part),
      by = carried?.by ?? [0, 0],
      turn = carried?.turn ?? 0,
      grip = {
        at: [now.at[0] + by[0], now.at[1] + by[1]] as Pt,
        lean: now.lean + turn,
      },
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
    const armR = drawn.layers.armR!,
      // The mallet comes first, in a group of its own; then the arm (base.ts).
      from = armR.lastIndexOf("</g></g>") + "</g></g>".length,
      mallet = `<g transform="rotate(${turn} ${grip.at.join(" ")}) translate(${by.join(" ")})">${armR.slice(0, from)}</g>`,
      [x, y] = grip.at,
      scale = OVER_PAW / fistOverPaw(freePawWide(k.wearer)),
      cut = `${asked.prefix}-forearm`,
      forearm = `<clipPath id="${cut}"><path d="${upTheArm(grip.at, up)}"/></clipPath><g clip-path="url(#${cut})">${armR.slice(from)}</g>`,
      mitt = `<g transform="translate(${x} ${y}) scale(${scale.toFixed(3)}) translate(${-x} ${-y})">${(paw.over ?? paw.under!)(k)}</g>`,
      whole = joined
        ? `<clipPath id="${cut}-up"><path d="M0 0H200V${joined.cut}H0Z"/></clipPath><linearGradient id="${cut}-fur" gradientUnits="userSpaceOnUse" x1="0" y1="${joined.fade}" x2="0" y2="${joined.foot}"><stop offset="0" stop-color="${joined.tint}" stop-opacity="0"/><stop offset=".19" stop-color="${joined.tint}"/><stop offset=".6" stop-color="#fbf8ff"/><stop offset="1" stop-color="#efe6ff"/></linearGradient><g clip-path="url(#${cut}-up)">${armR.slice(from)}</g><path d="${joined.edge}" fill="url(#${cut}-fur)" stroke="${asked.palette.dark}" stroke-width="2.1" stroke-linecap="round"/>${joined.creases ? line(joined.creases, asked.palette.dark, 1.7, 0.55) : ""}`
        : "";
    // From the front the handle lies in the palm; else it is beyond the arm.
    const art = shown === "down" ? forearm + mallet + mitt : mallet + whole;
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
