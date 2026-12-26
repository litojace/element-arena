// A proposal, not in the game: Astrabun's default look with its paw closed on
// the mallet, front, side and back, beside the one it has. For the owner to
// decide (its picture: branch claude/hands-2-0-pictures).
//   npx tsx scripts/costumes-2-0/astrabun-paw.ts <out.png>
import { frontPartOrder } from "../../apps/client/src/art/creature-part-order";
import {
  definitions,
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
  gripOf,
  gripOn,
} from "../../apps/client/src/skins/tailored/closed-paw";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { saveSheet } from "../champion-redesign/sheet";

const ID = "astrabun",
  NOW = POLISHED[ID]!;
type Shown = "down" | "left" | "up";
/**
 * Its mallet's own line, from the handle's foot (own-mallet.ts), where the paw
 * closes on it, its wrist, and from what height the open paw fades out. Its arms are drawn from the front from behind
 * too, and turned over (REAR_ARMS_MIRRORED).
 */
const FRONT = {
  handle: [
    [133.7, 164.6],
    [154.7, 113.3],
  ],
  part: 0.2,
  wrist: [137.4, 142],
  fades: 140,
} as const;
const GRIPS: Record<
  Shown,
  {
    handle: readonly [foot: Pt, tip: Pt];
    part: number;
    wrist: Pt;
    fades: number;
  }
> = {
  down: FRONT,
  left: {
    handle: [
      [106, 158],
      [60, 142.6],
    ],
    part: 0.24,
    wrist: [96.4, 151],
    fades: 147,
  },
  // Its hand is over the forearm there, and stays under the mitt.
  up: { ...FRONT, wrist: [138.6, 150.6], fades: 147 },
};
/** The way it faces in the picture being drawn. */
let shown: Shown = "down";
const CLOSED: Redesign = {
  ...NOW,
  draw(asked) {
    const drawn = NOW.draw(asked);
    if (asked.arms === "raised") return drawn;
    const { handle, part, wrist, fades } = GRIPS[shown],
      whose = { dir: shown, arm: "armR" } as const;
    const paw = closedOn(
      whose,
      {
        // White like its other paw, and at the wrist the forearm's own color.
        fur: {
          lit: "#f3ebff",
          mid: "#f6f0ff",
          deep: "#d9c6fb",
          ink: asked.palette.dark,
        },
        ...gripOn(...handle, part),
        wrist,
      },
      () => "",
    );
    const k = {
      ...definitions(`${asked.prefix}-paw`),
      wearer: { id: ID, arms: "rest" },
    } as const;
    const armR = drawn.layers.armR!,
      // The mallet comes first, in a group of its own; then the arm (base.ts).
      arm = armR.lastIndexOf("</g></g>") + "</g></g>".length,
      mallet = armR.slice(0, arm);
    const cut = `${asked.prefix}-forearm`,
      forearm = `<linearGradient id="${cut}g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${fades}" y2="${fades + 9}"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${cut}" maskUnits="userSpaceOnUse" x="60" y="90" width="120" height="90"><path d="M60 90H180V170H60Z" fill="url(#${cut}g)" stroke="none"/></mask><g mask="url(#${cut})">${armR.slice(arm)}</g>`;
    // From the front it lies in the palm, over the forearm; else beyond the hand.
    const art =
      gripOf(whose).tips === "shown"
        ? paw.under!(k) + forearm + mallet + paw.over!(k)
        : mallet + forearm + paw.under!(k);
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
