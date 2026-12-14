import type Phaser from "phaser";
import type { CreaturePart } from "../creature-design";
import type { FxContext } from "./skin-fx";
import { fashionCut } from "./fashion-fits";
import { cutBox } from "./rare-fashion";

/**
 * PROTOTYPE (docs/skins/legendary-fx-proposal): living props. A Legendary's
 * own prop gets an idle loop drawn over it at the rig's live joint
 * (`FxContext.mount`), on the rig's two Graphics layers, so it moves with
 * the body in every pose: the Đèn Ông Sao's candle flickers in its star
 * lantern. The costume's own drawing is unchanged underneath.
 *
 * Only with the ambient budget (High and Medium, the battle's first one or
 * two fighters): 3–4 Graphics calls on top of the suit's light. Low keeps
 * the prop's own lit pulse. Front and profile only (from behind the prop
 * sits behind the body).
 */
type G = Phaser.GameObjects.Graphics;
type Pt = { x: number; y: number };
interface PropFrame {
  ctx: FxContext;
  /** Art coordinates on a rig part to the screen, at the joint's live pose. */
  on: (part: CreaturePart, x: number, y: number) => Pt;
  side: number;
  t: number;
}
/** A cheap flicker: two sines out of step. */
const flicker = (t: number) =>
  0.5 + 0.3 * Math.sin(t / 53) + 0.2 * Math.sin(t / 31 + 1.7);

/** The Đèn Ông Sao's star lantern (legend-details-vietlegend.ts): its
 * candle flickers and throws a warm, wavering light through the paper. */
function starLantern(f: PropFrame, g: G) {
  const dir = f.side < 0 ? "left" : f.side > 0 ? "right" : "down";
  const box = cutBox(fashionCut("voltkit", dir, "wayfarer"));
  const bx = 100 + f.side * 7;
  const C = bx + (box.x0 + box.x1) / 2,
    T = box.y0;
  const s = f.side ? -f.side : 1;
  const x = C + s * (f.side ? 30 : 64),
    cy = T - 50;
  const c = f.on("body", x, cy);
  const r = Math.hypot(
    ...(() => {
      const e = f.on("body", x + 20, cy);
      return [e.x - c.x, e.y - c.y] as [number, number];
    })(),
  );
  const k = flicker(f.t);
  // The light through the paper: a small warm core over the lantern's hub
  // (a wide disc read as a flat beige plate, behind the head as a shadow).
  g.fillStyle(0xffe2a0, 0.1 + 0.14 * k).fillCircle(c.x, c.y, r * 0.5);
  // The flame: a tongue that stretches and leans as it flickers.
  const h = r * (0.32 + 0.14 * k),
    lean = Math.sin(f.t / 90) * r * 0.06;
  g.fillStyle(0xfff3c4, 0.95).fillPoints(
    [
      { x: c.x + lean, y: c.y - h },
      { x: c.x + r * 0.12, y: c.y - h * 0.2 },
      { x: c.x, y: c.y + r * 0.1 },
      { x: c.x - r * 0.12, y: c.y - h * 0.2 },
    ],
    true,
  );
}

const PROPS: Record<string, (f: PropFrame, g: G, under: G) => void> = {
  // The Moonsail Bosun's sail was tried as an overlay and left out: drawn
  // from the mallet's art spot it drifted off the sail as the paw moved and
  // its pennant crossed the face (docs/skins/legendary-fx-proposal). A
  // held piece that moves needs its own rig part, as the pets' pieces do.
  "voltkit-hon-viet": starLantern,
};

/** Whether a skin has a living prop (for budgets and tests). */
export const hasLivingProp = (skin: string) => skin in PROPS;

/** Draw a skin's living prop for one frame, if it has one. */
export function drawLegendProp(ctx: FxContext, skin: string) {
  const draw = PROPS[skin];
  if (!draw || !ctx.ambient || !ctx.mount || ctx.facing === "up") return;
  const side = ctx.facing === "left" ? -1 : ctx.facing === "right" ? 1 : 0;
  const mount = ctx.mount;
  draw(
    { ctx, on: (part, x, y) => mount(part, x, y), side, t: ctx.now },
    ctx.g,
    ctx.under,
  );
}
