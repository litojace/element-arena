// Snoozaku's skeleton in the redesign: where each piece hangs in each view,
// and the joints its temper moves: ears, tail and pompom.
import { moved, mul, scaled, turned } from "../kit/affine";
import { lerp } from "../kit/color";
import { circleOf, comesOut } from "../kit/edge";
import { rim } from "../kit/mass";
import { VIEWS, type Pt } from "../kit/view";
import type { SnoozakuTrunk } from "../../boss-snoozaku";
import { POM, capBalls, capPivot, capTip } from "./cap";
import { earAt, type Side } from "./ears";
import { eyesAt } from "./eyes";
import { inGold } from "./gilt";
import { HEAD, HEAD_VIEWS, JOINTS } from "./shape";
import type { SnoozakuBuild, SnoozakuPart } from "./skeleton";
import { TEMPER } from "./temper";
import { TRUNK_POSES, trunkRoot, trunkTip } from "./trunk";

const NONE = scaled(1);
/** How much of its bristling fur stands up in the second chapter. */
const HACKLES = 0.92;
const part = (key: string, piece: string, alpha = 1): SnoozakuPart => ({
  key,
  piece,
  m: NONE,
  alpha,
});

const HEAD_LEVEL = VIEWS[2].at(JOINTS.head).y;
const parts = VIEWS.map((V) => {
  const at = (name: keyof typeof JOINTS) => V.at(JOINTS[name]);
  return {
    FL: at("FL"),
    FR: at("FR"),
    BL: at("BL"),
    BR: at("BR"),
    body: at("body"),
    heart: at("heart"),
    // One height in every view, so the eyes keep their line.
    head: { ...at("head"), y: HEAD_LEVEL },
  };
});
const tails = VIEWS.map((V) => V.at(JOINTS.tail));

/** Its trunk's tip; from behind, where its breath comes out past head and cap. */
const breathesFrom = (view: number, trunk: SnoozakuTrunk): Pt => {
  const tip = trunkTip(view, trunk);
  if (view < 3) return tip;
  return capBalls(view).reduce(
    (from, { at, r }) => comesOut(circleOf(at, r), from, view),
    comesOut(rim(HEAD, HEAD_VIEWS[view]), tip, view),
  );
};
const TIPS = VIEWS.map(
  (_, view) =>
    Object.fromEntries(
      TRUNK_POSES.map((pose) => [pose, breathesFrom(view, pose)]),
    ) as Record<SnoozakuTrunk, Pt>,
);
/** The ears before or behind the head, laid back as it bristles. */
const ears = (view: number, back: number, front: boolean) =>
  ([1, -1] as Side[]).flatMap((side): SnoozakuPart[] => {
    const ear = earAt(view, side);
    if (!ear || ear.front !== front) return [];
    const { x, y } = ear.at,
      outward = view === 2 ? -1 : Math.sign(x) || side;
    return [
      {
        key: `ear${side}`,
        piece: `ear_${view}_${side === 1 ? "L" : "R"}`,
        m: mul(moved(x, y), turned(outward * back)),
      },
    ];
  });

export const BUILD: SnoozakuBuild = {
  at: parts,
  sinks: 13,
  leg: (view, _leg, far) => ({
    piece: `leg_${view}_${far ? 1 : 0}`,
    over: !far,
  }),
  behind(view, P, phase) {
    const out: SnoozakuPart[] = [],
      turned = P.turned ?? 1;
    // Its hackles: short tufts in the second chapter, on end in the last.
    if (phase > 1 && P.curl < 1) {
      const flat = 1 - P.curl;
      if (phase === 2 || turned < 1)
        out.push(
          part("tufts", `bristle_${view}_2`, (phase === 2 ? turned : 1) * flat),
        );
      if (phase === 3)
        out.push({
          ...part("bristle", `bristle_${view}_3`, flat),
          m: scaled(lerp(HACKLES, 1, turned)),
        });
    }
    if (view < 3) out.push(tail(view, P.wag ?? 0));
    return out;
  },
  over(view, P, phase) {
    const out: SnoozakuPart[] = [];
    if (phase > 1) {
      const lit = phase === 3 ? 0.4 + 0.6 * (P.turned ?? 1) : (P.turned ?? 1);
      out.push(
        part("over", `stars_${view}_${phase}`, lit * (1 - P.dim * 0.85)),
      );
    }
    if (view > 2) out.push(tail(view, P.wag ?? 0));
    return out;
  },
  face(view, P) {
    const back = P.ears ?? 0,
      out = [...ears(view, back, false), part("head", `head_${view}`)];
    if (view < 3) {
      const eyes = part("eyes", `eyes_${view}_${P.expr}`),
        trunk = part("trunk", `trunk_${view}_${P.trunk}`);
      out.push(
        part("mouth", `mouth_${view}_${P.mouth}`),
        // From the side its near eye is nearer to us than the trunk.
        ...(view === 2 ? [trunk, eyes] : [eyes, trunk]),
      );
    }
    return [...out, ...ears(view, back, true)];
  },
  cap: VIEWS.map((_, view) => {
    const tip = capTip(view);
    return {
      piece: `cap_${view}`,
      pivot: capPivot(view),
      pom: { x: tip.x + POM.x, y: tip.y + POM.y },
      hangs: { piece: "pom", at: { x: tip.x, y: tip.y } },
    };
  }),
  trunkAt: VIEWS.map((_, view) => trunkRoot(view)),
  // Thin and low enough that both eyes stay clear of it.
  trunkGrows: { root: 20, tip: 15, lower: 29, furry: true },
  tip: (view, trunk) => TIPS[view][trunk],
  breathBehind: true,
  eyes: VIEWS.map((_, view) => eyesAt(view)),
  clouds: (i, phase, turned) => TEMPER.clouds(i, phase, turned),
  temper: TEMPER,
  shade: true,
  ownGold: true,
  gilded: inGold,
  // Round the cap's brim, clear of the eyes.
  dizzy: { up: 50, wide: 72 },
};
function tail(view: number, wag: number): SnoozakuPart {
  const { x, y } = tails[view];
  return {
    key: "tail",
    piece: "tail",
    m: moved(x + wag * 5, y - Math.abs(wag) * 1.5),
  };
}
