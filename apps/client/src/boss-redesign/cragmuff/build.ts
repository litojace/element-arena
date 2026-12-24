// A design's skeleton, worked out from its measures: where every piece hangs
// in each drawn view.
import type { CragmuffAnchor, CragmuffBuild } from "./skeleton";
import { comesOut } from "../kit/edge";
import { rim } from "../kit/mass";
import { faceViewAt, unit, vec, VIEWS, type Vec, type View } from "../kit/view";
import { eyesAt } from "./face";
import { muzzleAt, noseAt } from "./muzzle";
import type { Measures } from "./pieces";
import { forelegUp, hoofOf, REAR, rearedView, rearing } from "./rear";
import { temperOf } from "./temper";

/** Stones stuck in the fleece while the volley winds up: a direction, a stone. */
const LODGED: [Vec, number][] = [
  [vec(0.7, 0.2, 0.55), 0],
  [vec(-0.75, 0.25, 0.5), 1],
  [vec(0.9, -0.1, -0.3), 2],
  [vec(-0.9, -0.05, -0.2), 3],
  [vec(0.2, 0.6, 0.75), 1],
  [vec(-0.3, 0.65, 0.65), 0],
];

/** Each nostril a view shows, from the head's middle. */
const nostrilsOf = (d: Measures) =>
  [0, 1, 2].map((v) => {
    const face = faceViewAt(d.faceYaw[v]),
      { x, y, half } = noseAt(muzzleAt(d.head, face), face);
    return (v === 2 ? [1] : [-1, 1]).map((way) => ({
      x: x + way * half * 0.6,
      y: y + 1,
    }));
  });
/** Spots along the top of his back, in each view. */
const backOf = ({ coat: { center, size } }: Measures) =>
  VIEWS.map((V) =>
    [0.4, 0, -0.4, -0.75].map((z, i) =>
      V.at(
        vec(
          center.x + (i % 2 ? 0.62 : -0.62) * size.x,
          center.y + size.y * 0.8,
          center.z + z * size.z,
        ),
      ),
    ),
  );

export function buildOf(d: Measures, head: Vec, tail: Vec): CragmuffBuild {
  const { center, size } = d.coat,
    // What hides its chest from behind: its body, then its head.
    solid = [
      d.coat,
      { center: head, size: vec(d.head.x, d.head.y, d.head.z) },
    ].map((m) => ({ at: m.center, size: m.size })),
    shine = (V: View) => comesOut(rim(solid, V), V.at(d.core), V.index),
    fist = (V: View, hip: "FL" | "FR") =>
      hoofOf(forelegUp(V, d.hips[hip], d.hips.BL), d.leg.length),
    reared = rearing(d.hips.BL).at;
  // The head's height is the same in every view, so its eyes keep one line.
  const headY = VIEWS[2].at(head).y;
  return {
    anchors: VIEWS.map((V) => {
      const up = V.at(reared(head));
      const anchors: Record<CragmuffAnchor, Vec> = {
        FL: V.at(d.hips.FL),
        FR: V.at(d.hips.FR),
        BL: V.at(d.hips.BL),
        BR: V.at(d.hips.BR),
        head: V.at(head),
        headR: { ...up, y: up.y + headY - V.at(head).y },
        gem: V.at(d.core),
        gemR: V.at(reared(d.core)),
        body: V.at(center),
      };
      return anchors;
    }),
    headY,
    legLength: d.leg.length,
    rearAngle: REAR,
    pitch: VIEWS.map((V) => (V.index % 2 ? 0.72 : V.index === 2 ? 1 : 0)),
    lodged: VIEWS.map((V) =>
      LODGED.map(([dir, n]) => {
        const a = unit(dir);
        return {
          n,
          q: V.at(
            vec(
              center.x + a.x * (size.x + 8),
              center.y + a.y * (size.y + 8),
              center.z + a.z * (size.z + 8),
            ),
          ),
          c: V.turn(a).z,
        };
      }),
    ),
    // From behind, the coil's middle is behind the body: its rim glows.
    hornGlow: d.coils.map(({ back, front }, v) =>
      [...back, ...front].map(({ x, y, away }) =>
        [0, 1, 2, 3].map(() => ({
          x: x + (v > 2 ? away * d.horn.radius * 0.6 : 0),
          y: y - (v > 2 ? d.horn.radius * 0.7 : 0),
        })),
      ),
    ),
    fists: VIEWS.map((V) => [fist(V, "FL"), fist(V, "FR")]),
    shine: VIEWS.map((V, v) =>
      v < 3
        ? undefined
        : { stood: shine(V), reared: shine(rearedView(V, d.hips.BL)) },
    ),
    darkens: true,
    shade: true,
    temper: temperOf(nostrilsOf(d), backOf(d)),
    // Clear over the topknot.
    dizzy: { up: d.head.y + 36 * d.tuft, wide: d.head.x * 0.8 },
    eyes: [0, 1, 2].map((v) => eyesAt(d.head, faceViewAt(d.faceYaw[v]))),
    joints: [
      {
        key: "tail",
        // From the front, straight or turned, the body hides all of it.
        piece: (v) => (v < 2 ? null : `tail_${v}`),
        on: "body",
        at: VIEWS.map((V) => V.at(tail)),
        atRear: VIEWS.map((V) => V.at(reared(tail))),
        behind: [true, true, true, false, false],
        sway: 0.1,
        give: 0.8,
      },
      {
        key: "tuft",
        piece: (v, phase) => `tuft_${v}${phase === 3 ? "_3" : ""}`,
        on: "head",
        at: d.faceYaw.map((yaw) =>
          faceViewAt(yaw).at(vec(0, d.head.y * 0.98, d.head.z * 0.05)),
        ),
        behind: [false, false, false, false, false],
        sway: 0.03,
        give: 0.35,
      },
    ],
  };
}
