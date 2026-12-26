// A proposal, not in the game: Astrabun's default look with its paw closed on
// the mallet, beside the one it has. From the front its paw lies flat over the
// handle, fingers down. For the owner to decide (branch claude/hands-2-0-pictures).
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
  gripOn,
} from "../../apps/client/src/skins/tailored/closed-paw";
import { saveSheet } from "../champion-redesign/sheet";

const ID = "astrabun",
  NOW = POLISHED[ID]!;
/** Its mallet's own line, from the handle's foot (own-mallet.ts). */
const HANDLE: readonly [foot: Pt, tip: Pt] = [
  [133.7, 164.6],
  [154.7, 113.3],
];
const WRIST: Pt = [137.4, 142];
const CLOSED: Redesign = {
  ...NOW,
  draw(asked) {
    const drawn = NOW.draw(asked);
    if (asked.dir !== "down" || asked.arms === "raised") return drawn;
    const paw = closedOn(
      { dir: "down", arm: "armR" },
      {
        // White like its other paw, and at the wrist the forearm's own color.
        fur: {
          lit: "#f3ebff",
          mid: "#f6f0ff",
          deep: "#d9c6fb",
          ink: asked.palette.dark,
        },
        ...gripOn(...HANDLE, 0.17),
        wrist: WRIST,
      },
      () => "",
    );
    const k = {
      ...definitions(`${asked.prefix}-paw`),
      wearer: { id: ID, arms: "rest" },
    } as const;
    const armR = drawn.layers.armR!,
      // The mallet comes first, in a group of its own; then the arm (base.ts).
      // Now it lies in the palm, over the forearm.
      arm = armR.lastIndexOf("</g></g>") + "</g></g>".length;
    const cut = `${asked.prefix}-forearm`;
    const art =
      paw.under!(k) +
      `<linearGradient id="${cut}g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${WRIST[1] - 2}" y2="${WRIST[1] + 7}"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${cut}" maskUnits="userSpaceOnUse" x="100" y="90" width="80" height="90"><path d="M100 90H180V170H100Z" fill="url(#${cut}g)" stroke="none"/></mask><g mask="url(#${cut})">${armR.slice(arm)}</g>` +
      armR.slice(0, arm) +
      paw.over!(k);
    return {
      layers: { ...drawn.layers, armR: art },
      defs: drawn.defs + k.take(),
    };
  },
};
let count = 0;
const view = (redesign: Redesign, viewBox: string, size: number) => {
  useRedesign(ID, redesign);
  const draw = creatureSvgRenderer(ID, "down", "normal", null, false, "rest")!;
  return `<figure style="width:${size}px;height:${size}px">${frontPartOrder(ID)
    .map(
      (part) =>
        `<div>${draw(part, viewBox).replace(/(\bid="|url\(#|href="#)/g, `$1a${count++}-`)}</div>`,
    )
    .join("")}</figure>`;
};
const WHOLE = "0 0 200 200",
  CLOSE = "96 104 78 78";
const side = (title: string, redesign: Redesign) =>
  `<div><h2>${title}</h2><div class="row">${view(redesign, WHOLE, 480)}${view(redesign, CLOSE, 480)}${view(redesign, WHOLE, 90)}</div></div>`;
await saveSheet(
  process.argv[2]!,
  side("Now (in the game)", NOW) +
    side("Proposed: the paw closed on the handle", CLOSED),
  "figure div{position:absolute;inset:0}figure svg{width:100%;height:100%}.row{align-items:end}",
);
