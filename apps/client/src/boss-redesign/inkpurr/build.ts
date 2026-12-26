// A design's skeleton, worked out from its measures: where every piece hangs
// in each drawn view.
import type { InkBuild, InkPaw, InkSide } from "./skeleton";
import { VIEWS, add, vec } from "../kit/view";
import { comesOut } from "../kit/edge";
import { middleOf, rim, underside } from "../kit/mass";
import { beadsFrom } from "./boil";
import { eyesAt, gemAt, mouthAt } from "./face";
import { boundsOf } from "./liquid";
import {
  along,
  ARMS,
  armCurve,
  armDepth,
  armIn,
  PAW,
  underTail,
} from "./limbs";
import { MOON_AT } from "./moon";
import { earLaid, earRoot, farEar, mirrorX } from "./ear";
import { DEEPENED, deepened, type Measures } from "./pieces";
import { temperOf } from "./temper";

const SIDES: InkSide[] = ["L", "R"];
const POSES = Object.keys(ARMS) as InkPaw[];

export function buildOf(d: Measures): InkBuild {
  const shoulder = (side: InkSide) =>
    side === "L" ? d.shoulder : mirrorX(d.shoulder);
  const { root, curve } = d.tail;
  const front = boundsOf(rim(d.body, VIEWS[0]));
  return {
    anchors: VIEWS.map((V) => {
      const b = boundsOf(rim(d.body, V));
      return {
        shL: V.at(shoulder("L")),
        shR: V.at(shoulder("R")),
        tail: V.at(root),
        tailEnd: V.at(add(root, curve[3])),
        tailZ: V.at(add(root, along(curve, 0.6))).z,
        moonZ: V.at(add(root, curve[3])).z,
        base: { x: (b.x0 + b.x1) / 2, y: b.y1 },
        core: {
          x: (b.x0 + b.x1) / 2 + Math.sin(V.yaw) * (b.x1 - b.x0) * 0.12,
          y: b.y1 - (b.y1 - b.y0) * 0.24,
        },
      };
    }),
    pitch: [0, 0.72, 1, 0.72, 0],
    baseY: front.y1,
    headY: front.y0 * 0.6,
    armSign: VIEWS.map((V) =>
      Object.fromEntries(
        SIDES.map((side) => [
          side,
          V.at(armCurve("rest", side, 0)[3]).x < 0 ? 1 : -1,
        ]),
      ),
    ),
    armDepth: VIEWS.map((V) =>
      Object.fromEntries(
        SIDES.flatMap((side) =>
          POSES.map((pose) => [side + pose, armDepth(d, V.index, pose, side)]),
        ),
      ),
    ),
    armStates: (pose) => ARMS[pose].length,
    reach: (view, side, pose) =>
      VIEWS[view].at(armIn(d, view, pose, side, 0)[3]),
    tuckedPaw: false,
    tailSign: VIEWS.map((V) => (V.at(curve[3]).x < 0 ? 1 : -1)),
    tailBehind: [true, true, true, false, false],
    moonScale: d.tail.moon,
    moonJoin: { x: -MOON_AT.x, y: -MOON_AT.y },
    eyeLine: d.face.eyes,
    eyes: [0, 1, 2].map((v) => eyesAt(d.face, v)),
    gem: [0, 1, 2].map((v) => gemAt(d.face, v)),
    mouth: [0, 1, 2].map((v) => mouthAt(d.face, v)),
    past: VIEWS.map((V, v) => {
      if (v < 3) return undefined;
      const edge = rim(d.body, V),
        x = V.at(vec(0, 0, d.face.radius)).x,
        from = (y: number) => comesOut(edge, { x, y }, v);
      return { gem: from(d.face.gem), mouth: from(d.face.mouth) };
    }),
    joints: SIDES.map((side) => ({
      key: `ear${side}`,
      piece: (v: number) => `ear_${v}_${side}`,
      at: VIEWS.map((_, v) => earRoot(d.ear, v, side)),
      behind: VIEWS.map((_, v) => farEar(v, side)),
      sway: side === "L" ? 0.16 : -0.16,
      give: 0.25,
      laid: VIEWS.map((_, v) => earLaid(v, side)),
    })),
    deepened: (view, phase) =>
      DEEPENED.includes(phase) ? deepened(view, phase) : null,
    runs: {
      hem: VIEWS.map((V) => {
        const edge = rim(d.body, V);
        return d.runs.map(([from, over]) => {
          const at = underside(edge, V.at(over).x);
          return {
            from,
            at: { x: at.x, y: at.y - 2 },
            lands: V.at(vec(over.x, 0, over.z)).y,
          };
        });
      }),
      tail: VIEWS.map((V) => underTail(V, d.tail)),
      tailLands: VIEWS.map((V) => {
        const p = add(root, along(curve, 9 / 26));
        return V.at(vec(p.x, 0, p.z)).y;
      }),
      paw: { x: 3, y: PAW * 0.78 },
    },
    temper: temperOf(
      VIEWS.map((V) => middleOf(d.body, V)),
      beadsFrom(d.body, d.boil),
    ),
  };
}
