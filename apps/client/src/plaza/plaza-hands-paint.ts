/**
 * Paints an angler's two hands (plaza-paw.ts): each arm with its paw empty,
 * where that paw is, and the paw closed, which goes over what it holds. Only
 * for you, and only once you fish: nobody else's rig pays for them.
 */
import { raisedArmFits, risingArms } from "../animation/assets";
import { creatureSvgRenderer, type SkinLook } from "../creature-design";
import type { Arm } from "./plaza-arms";
import {
  emptied,
  pawIn,
  pawSize,
  type PawColours,
  type PawSeen,
} from "./plaza-empty-paw";
import { paintMitt, type Mitt } from "./plaza-mitt";
import type { PaintJob } from "./plaza-paint-queue";
import { fishPaw } from "./plaza-paw";
import type { PlazaRig, RigArt, RigPart } from "./plaza-rig";
import {
  boxOf,
  emptyParts,
  frontOrder,
  paintPart,
  placed,
  svgUrl,
  type Trimmed,
} from "./plaza-rig-paint";
import {
  load,
  mirroredSvg,
  spriteScale,
  spritesFlatOnly,
} from "./plaza-sprite";

/** An arm with its paw empty, in the box of the rig's own. */
export interface Hand extends RigArt {
  /** It is the raised drawing, which hangs straight down. */
  raised: boolean;
  /** The middle of its paw (art units, in that box). */
  paw: { x: number; y: number };
  /** From there up the arm, as far as that is bare (art units). */
  bare: { x: number; y: number };
  /** The paw closed; none for a fin, a tentacle or a wing. */
  mitt: Mitt | null;
}
export interface Hands extends Partial<Record<Arm, Hand>> {
  /** The body without what both paws hold before it, where they do. */
  body?: RigArt;
  /** One arm was drawn with that body, playing: both let go at once. */
  together?: boolean;
}
export const freeHands = (hands: Hands | undefined) => {
  const { armL, armR, body } = hands ?? {};
  for (const image of [
    armL?.image,
    armL?.mitt?.image,
    armR?.image,
    armR?.mitt?.image,
    body?.image,
  ])
    (image as ImageBitmap | undefined)?.close?.();
};

const OTHER: Record<Arm, Arm> = { armL: "armR", armR: "armL" };
/** One way to draw an arm empty: whose drawing, and as it is raised or rests. */
interface Way {
  from: Arm;
  raised: boolean;
}
/** The whole drawing to take `arm` from, with its arms at rest and up. The arm
 *  with the rod reaches out from the body; the one with the fish lies across
 *  it, and shows its shoulder whole. */
export function drawingsFor(rig: PlazaRig, look: SkinLook | null, arm: Arm) {
  const as = (arms: "rest" | "raised") =>
    creatureSvgRenderer(
      rig.id,
      rig.view,
      "normal",
      look,
      spritesFlatOnly(),
      arms,
      false,
      undefined,
      arm === fishPaw(rig),
    );
  return { rest: as("rest"), raised: as("raised") };
}
/** In the order they are tried: its own drawing first, else the other arm's
 *  turned round (a mallet's or a lucky cat's paw is one with what it holds; a
 *  cake's is bent round it). */
const waysOf = (arm: Arm): Way[] => [
  { from: arm, raised: true },
  { from: OTHER[arm], raised: true },
  { from: arm, raised: false },
  { from: OTHER[arm], raised: false },
];

export async function* paintHands(
  rig: PlazaRig,
  look: SkinLook | null,
  finished: (hands: Hands) => void,
): PaintJob {
  const { id, view } = rig,
    flat = spritesFlatOnly(),
    k = spriteScale(
      typeof devicePixelRatio === "number" ? devicePixelRatio : 1,
    ),
    rising = risingArms(id, view),
    hands: Hands = {};
  /** An arm's part, not painted: an arm, or a wing that is one. */
  const boxed = (arm: Arm) => {
    const part = rig.parts.find((p) => p.arm === arm)?.part ?? arm;
    return emptyParts(rig, part, look).find((p) => p.arm === arm)!;
  };
  /** Each arm's own colours, to close the paws in. */
  const coats: Partial<Record<Arm, PawColours>> = {};
  /** An arm's drawing that way with its paw empty, and the box it is in; null
   *  if there is none. */
  function drawing(
    arm: Arm,
    { from, raised }: Way,
    render: ReturnType<typeof drawingsFor>,
  ) {
    // The paw a champion keeps a thing of its own in is drawn as one with it.
    if (from === "armR" && rig.prop) return null;
    if (raised && !rising.includes(from)) return null;
    const box = boxed(from),
      svg = emptied(render[raised ? "raised" : "rest"](box.part, boxOf(box)));
    if (!svg || (raised && !raisedArmFits(id, view, from, svg))) return null;
    if (from === arm) return { svg, box };
    const bx = 200 - box.bx - box.bw;
    return {
      svg: mirroredSvg(svg).replace(
        `viewBox="${boxOf(box)}"`,
        `viewBox="${boxOf({ ...box, bx })}"`,
      ),
      box: { ...box, bx },
    };
  }

  for (const arm of ["armL", "armR"] as const) {
    const own = boxed(arm),
      render = drawingsFor(rig, look, arm);
    for (const way of waysOf(arm)) {
      const drawn = drawing(arm, way, render);
      if (!drawn) continue;
      const { svg, box } = drawn;
      let paw: PawSeen | null = null;
      const image: Trimmed | null = paintPart(
        await load(svgUrl(svg)),
        box.bw,
        box.bh,
        k,
        (pixels) =>
          (paw = pawIn(
            pixels,
            { x: (own.jx - box.bx) * k, y: (own.jy - box.by) * k },
            k,
            pawSize(id),
          )),
      );
      if (rig.dropped) return freeHands(hands);
      yield;
      if (!image || !paw) continue;
      // From here in the rig's own box.
      const dx = box.bx - own.bx,
        dy = box.by - own.by,
        { x, y, bare, colours } = paw as PawSeen;
      coats[arm] = colours;
      hands[arm] = {
        ...(await placed({ ...image, x: image.x + dx, y: image.y + dy })),
        raised: way.raised,
        paw: { x: x / k + dx, y: y / k + dy },
        bare: { x: bare.x / k, y: bare.y / k },
        mitt: null,
      };
      if (rig.dropped) return freeHands(hands);
      yield;
      break;
    }
  }
  // Both close in the lighter paw's colours: the other may be out of sight in
  // its sleeve.
  const [coat] = Object.values(coats).sort((a, b) => b.light - a.light);
  for (const arm of ["armL", "armR"] as const) {
    const hand = hands[arm];
    if (!hand) continue;
    const arms = hand.raised ? "raised" : "rest";
    hand.mitt = await paintMitt({ id, arms }, coat, hand.bare, k);
    if (rig.dropped) return freeHands(hands);
    yield;
  }
  const [body] = emptyParts(rig, "body", look),
    holding = creatureSvgRenderer(
      id,
      view,
      "normal",
      look,
      flat,
    )("body", boxOf(body)),
    bare = emptied(holding);
  if (bare && bare !== holding) {
    const image = paintPart(await load(svgUrl(bare)), body.bw, body.bh, k);
    if (image) hands.body = await placed(image);
    if (rig.dropped) return freeHands(hands);
  }
  const missing = (["armL", "armR"] as const).filter(
    (arm) => hands[arm] && !rig.parts.some((p) => p.arm === arm),
  );
  hands.together = missing.length > 0;
  for (const arm of missing) addArm(rig, boxed(arm));
  finished(hands);
}
/** A place among `rig`'s parts for an arm that painted nothing. */
function addArm(rig: PlazaRig, arm: RigPart) {
  const order = frontOrder(rig.id),
    over = order.slice(order.indexOf(arm.part) + 1),
    at = rig.parts.findIndex((p) => over.includes(p.part));
  rig.parts.splice(at < 0 ? rig.parts.length : at, 0, arm);
}
