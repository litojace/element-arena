// Every piece of the moon's page, painted from its one model.
import type { PieceSpec } from "../kit/atlas";
import { radial, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { shadePiece } from "../kit/shade";
import { paintStar } from "../kit/star";
import { vec } from "../kit/view";
import { elsewhere } from "../cragmuff-crowned/place";
import type { Part } from "../sculpt/scene";
import { scenePiece, type ScenePiece } from "../sculpt/piece";
import { bob, cap, CAP_WAYS } from "./cap";
import { CHAPTERS, cloud, halves, WEATHERS } from "./cloud";
import { moonParts } from "./crescent";
import { dreamParts, DREAMS } from "./dreams";
import { paintBolt, paintEyes, paintMouth, paintZed } from "./features";
import { hammock } from "./hammock";
import { lamp } from "./lamp";
import { fromBehind, MOON_VIEWS, SIZE, VIEW_COUNT } from "./measures";
import { EYES, MOUTHS } from "./moods";
import { RAID, type Stuff } from "./palette";

/** Page pixels per unit: what the biggest phone screen shows, no more. */
const Q = {
  cloud: 0.94,
  moon: 1,
  face: 1.3,
  loose: 1.15,
  small: 1.3,
  glow: 0.8,
};
type Box = PieceSpec["box"];
const MOON: Box = [-180, -285, 180, 4],
  CLOUD: Box = [-160, -110, 160, 45],
  NET: Box = [-95, -230, 95, -95],
  CAP: Box = [-190, -305, 190, -180];
const FACE: Box = [-90, -170, 120, -20];

/** `under`: the pieces laid over it and moving with it (atlas.ts). */
const scene = ({
  under,
  ...o
}: Omit<ScenePiece, "size"> & Pick<PieceSpec, "under">): PieceSpec => ({
  ...scenePiece({ ...o, size: SIZE }),
  under,
});
/** Seen aslant, the horn nearer to us stands before the hammock: it is laid once
 * more over the dreams. */
export const NEAR_HORN = [false, true, true, true, false];
/** Where a horn leaves the belly: how high, and how far from the middle. */
const LEAVES = { up: 118, out: 48 };
/** All that lies beyond the near horn: it is left out of its picture. */
const beyondHorn = (view: number): Part => {
  const side = MOON_VIEWS[view].turn(vec(1, 0, 0)).z > 0 ? 1 : -1;
  return {
    name: "beyond",
    field: (x) => x * side - LEAVES.out,
    paint: () => [0, 0, 0],
    elsewhere: "hides",
    shadeless: true,
  };
};
/** From where it leaves the belly on up. */
function hornsHeight(view: number): Path2D {
  const p = new Path2D();
  p.rect(-400, -600, 800, 600 + MOON_VIEWS[view].at(vec(0, LEAVES.up, 0)).y);
  return p;
}
function bodyPieces(view: number, m: Stuff): PieceSpec[] {
  const V = MOON_VIEWS[view],
    moon = moonParts(V, m),
    resting = [
      cloud("calm", m),
      ...cap("hanging", m),
      hammock(V, "near", 1, m),
    ],
    whole = {
      q: Q.moon,
      view: V,
      parts: [...moon, ...elsewhere("casts", resting)],
      floor: true,
      box: MOON,
    };
  return [
    scene({
      name: `moon_${view}`,
      ...whole,
      under: NEAR_HORN[view] ? [`horn_${view}`] : undefined,
    }),
    ...(NEAR_HORN[view]
      ? [
          scene({
            name: `horn_${view}`,
            ...whole,
            parts: [...whole.parts, beyondHorn(view)],
            within: hornsHeight(view),
          }),
        ]
      : []),
    ...WEATHERS.flatMap((weather) => {
      const { near, far } = halves(V, weather, m);
      return [
        scene({
          name: `cloudB_${view}_${weather}`,
          under: [`cloudF_${view}_${weather}`],
          box: CLOUD,
          q: Q.cloud,
          view: V,
          parts: [cloud(weather, m), ...elsewhere("casts", moon.slice(0, 1))],
          floor: true,
        }),
        scene({
          name: `cloudF_${view}_${weather}`,
          box: CLOUD,
          q: Q.cloud,
          view: V,
          parts: [near, ...elsewhere("hides", [far, moon[0]])],
          floor: true,
        }),
      ];
    }),
    ...CHAPTERS.flatMap((chapter) =>
      (["near", "far"] as const).map((half) =>
        scene({
          name: `net_${view}_${half}_${chapter}`,
          box: NET,
          q: Q.loose,
          view: V,
          parts: [hammock(V, half, chapter, m), ...elsewhere("hides", moon)],
        }),
      ),
    ),
    ...CAP_WAYS.map((way) =>
      scene({
        name: `cap_${view}_${way}`,
        box: CAP,
        q: Q.loose,
        view: V,
        parts: [...cap(way, m), ...elsewhere("hides", moon)],
      }),
    ),
    scene({
      name: `lamp_${view}`,
      box: [-40, -20, 40, 80],
      q: Q.loose,
      view: V,
      parts: lamp(V, m),
    }),
    ...DREAMS.map((dream) =>
      scene({
        name: `${dream}_${view}`,
        box: [-45, -45, 45, 45],
        q: Q.loose,
        view: V,
        parts: dreamParts(dream),
      }),
    ),
  ];
}
function facePieces(view: number, m: Stuff): PieceSpec[] {
  const piece = (name: string, paint: (ctx: Ctx) => void): PieceSpec => ({
    name,
    box: FACE,
    q: Q.face,
    paint(ctx) {
      ctx.scale(SIZE, SIZE);
      paint(ctx);
    },
  });
  return [
    ...Object.entries(EYES).map(([name, set]) =>
      piece(`eyes_${view}_${name}`, (c) => paintEyes(c, view, set, m)),
    ),
    ...Object.entries(MOUTHS).map(([name, shape]) =>
      piece(`mouth_${view}_${name}`, (c) => paintMouth(c, view, shape, m)),
    ),
  ];
}
const glow = (name: string, stops: [number, string][]): PieceSpec => ({
  name,
  box: [-34, -34, 34, 34],
  q: Q.glow,
  whole: true,
  paint(ctx) {
    ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 32, stops);
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
  },
});
function loosePieces(m: Stuff): PieceSpec[] {
  const small = (name: string, paint: (ctx: Ctx) => void): PieceSpec => ({
    name,
    box: [-24, -24, 24, 44],
    q: Q.small,
    paint,
  });
  return [
    scene({
      name: "bob",
      box: [-20, -12, 20, 40],
      q: Q.loose,
      view: MOON_VIEWS[0],
      parts: [bob(m)],
    }),
    small("zed", (c) => paintZed(c, 20)),
    small("bolt", paintBolt),
    {
      ...small("star", (c) => paintStar(c, m.gold.ramp)),
      outline: { color: "#60300f", width: 2.1 },
    },
    glow("glow_gold", [
      [0, alpha("#fff2b0", 0.95)],
      [0.3, alpha("#ffc84a", 0.55)],
      [1, alpha("#ff9a20", 0)],
    ]),
    glow("glow_lilac", [
      [0, alpha("#e8dcff", 0.9)],
      [0.35, alpha("#9a7cff", 0.5)],
      [1, alpha("#5a3cd8", 0)],
    ]),
    shadePiece("#120a30"),
  ];
}
export function moonPieces(m: Stuff = RAID): PieceSpec[] {
  const views = Array.from({ length: VIEW_COUNT }, (_, v) => v);
  return [
    ...views.flatMap((v) => bodyPieces(v, m)),
    ...views.filter((v) => !fromBehind(v)).flatMap((v) => facePieces(v, m)),
    ...loosePieces(m),
  ];
}
