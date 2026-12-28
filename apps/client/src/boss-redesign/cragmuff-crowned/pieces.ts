// Every piece of the crowned ram, painted from its one model. The names are
// the ones boss-cragmuff.ts places.
import type { CragmuffLookId } from "../../boss-cragmuff";
import type { PieceSpec } from "../kit/atlas";
import { dot, radial, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { shadePiece } from "../kit/shade";
import { paintStar } from "../kit/star";
import { vec, type Vec, type View } from "../kit/view";
import { EXPRESSIONS, MOUTHS as MOUTH_NAMES } from "../cragmuff/face";
import { paintFine, type Part } from "../sculpt/scene";
import { angerOf, growths, type Anger } from "./anger";
import { crown, chip, wedge, type Chapter } from "./crown";
import { heart } from "./crystals";
import { paintEyes, paintMouth, paintNose } from "./features";
import { fringe } from "./fringe";
import { paintChange } from "./laid-over";
import {
  BODY_VIEWS,
  CORE,
  HEAD,
  HEAD_VIEWS,
  HIPS,
  LEG,
  SIZE,
  type Hip,
} from "./measures";
import {
  chest,
  coatParts,
  crownless,
  EAR,
  earAt,
  headOnBody,
  hornAt,
  LEFT,
  legAt,
  RIGHT,
  type Side,
} from "./model";
import { EYES, MOUTHS } from "./moods";
import { ASCENDANT, goneOut, RAID, type Stuff } from "./palette";
import { elsewhere } from "./place";
import { leg } from "./ram";
import { rearedParts } from "./rearing";
import { paintSnort, snortName, snortsIn } from "./snort";
import { flap, tail } from "./wool";

type Box = PieceSpec["box"];
const CHAPTERS: Chapter[] = [1, 2, 3];
const ORIGIN = vec(0, 0, 0);

/** Page pixels per unit: what the biggest phone screen shows, no more. */
const QUALITY = {
  body: 0.94,
  /** What breaks out over it. */
  anger: 0.76,
  /** Up on its hind legs, for a moment at a time. */
  rearing: 0.76,
  rearingAnger: 0.6,
  legs: 1.05,
  leg: 1.05,
  head: 1.12,
  /** As sharp as the head they lie on. */
  eyes: 1.12,
  mouth: 1.3,
  horn: 0.95,
  crown: 0.95,
  /** Its horns and crown gone out: it lies still with them. */
  dim: 0.6,
  dimAnger: 0.36,
  loose: 1.12,
  fringe: 1,
  core: 1.6,
  glow: 0.8,
  small: 1.4,
};

/** Its horns go out when it falls, in the last chapter, and in the picture of a
 * raid's end, which shows it calm. */
const GONE_OUT_IN: readonly Chapter[] = [1, 3];

/** One lit scene as a piece: `parts` as `view` turns them, its joint at `at`. */
interface Scene {
  name: string;
  box: Box;
  q: number;
  view: View;
  parts: Part[];
  at?: Vec;
  /** Does the floor throw its light and shade on it? */
  floor?: boolean;
  /** Marks painted over it. */
  over?: (ctx: Ctx) => void;
}
const sceneOf = ({
  name,
  box,
  q,
  view,
  parts,
  at = ORIGIN,
  floor = false,
  over,
}: Scene): PieceSpec => ({
  name,
  box,
  q,
  paint(ctx) {
    const joint = view.at(at);
    ctx.scale(SIZE, SIZE);
    ctx.save();
    ctx.translate(-joint.x, -joint.y);
    paintFine(ctx, parts, view, { floor });
    ctx.restore();
    over?.(ctx);
  },
});

/** Turned from us, one horn is behind the head; from ahead and behind, neither. */
export const FAR_HORN = [false, true, true, true, false];
const hornsOf = (view: number, far: boolean): Side[] =>
  FAR_HORN[view] ? [far ? LEFT : RIGHT] : far ? [] : [LEFT, RIGHT];

/** An ear or fringe a view shows, and what it is drawn over. */
export const EARS_SEEN: Side[][] = [
  [LEFT, RIGHT],
  [RIGHT],
  [RIGHT],
  [RIGHT],
  [],
];
export const KNOT_SEEN = [true, true, true, false, false];
export const earName = (view: number, side: Side) =>
  `ear_${view}_${side === LEFT ? "L" : "R"}`;

function headPieces(view: number, m: Stuff): PieceSpec[] {
  const V = HEAD_VIEWS[view],
    dark = goneOut(m),
    stone = wedge(m),
    horns = (stuff: Stuff, far: boolean, chapter: Chapter = 1) =>
      hornsOf(view, far).map((side) => hornAt(view, side, stuff, chapter)),
    allHorns = [...horns(m, false), ...horns(m, true)],
    rest = elsewhere("hides", [...crownless(m), stone]),
    box: Box = [-150, -110, 150, 90];
  const hornPieces = (far: boolean): PieceSpec[] => {
    const name = far ? "hornsB" : "hornsF";
    if (!hornsOf(view, far).length) return [];
    const scene = (chapter: Chapter, stuff: Stuff, suffix: string, q: number) =>
      sceneOf({
        name: `${name}${suffix}_${view}_${chapter}`,
        box,
        q,
        view: V,
        parts: [...horns(stuff, far, chapter), ...rest],
      });
    return [
      ...CHAPTERS.map((chapter) => scene(chapter, m, "", QUALITY.horn)),
      ...GONE_OUT_IN.map((chapter) => scene(chapter, dark, "d", QUALITY.dim)),
    ];
  };
  const crownPiece = (
    chapter: Chapter,
    stuff: Stuff,
    name: string,
    q: number,
  ) =>
    sceneOf({
      name,
      box: [-100, -160, 100, 20],
      q,
      view: V,
      parts: [
        ...crown(chapter, stuff),
        ...elsewhere("hides", crownless(m)),
        ...elsewhere("casts", allHorns),
      ],
    });
  return [
    sceneOf({
      name: `head_${view}`,
      box: [-90, -80, 90, 60],
      q: QUALITY.head,
      view: V,
      parts: [
        ...crownless(m),
        ...elsewhere("casts", [...allHorns, stone, ...fringe(m)]),
      ],
      over: view < 3 ? (ctx) => paintNose(ctx, view, m) : undefined,
    }),
    ...hornPieces(true),
    ...hornPieces(false),
    ...CHAPTERS.map((chapter) =>
      crownPiece(chapter, m, `crown_${view}_${chapter}`, QUALITY.crown),
    ),
    crownPiece(3, dark, `crownd_${view}_3`, QUALITY.dim),
    ...EARS_SEEN[view].map((side) =>
      sceneOf({
        name: earName(view, side),
        box: [-60, -40, 60, 60],
        q: QUALITY.loose,
        view: V,
        at: vec(EAR.root.x * side, EAR.root.y, EAR.root.z),
        parts: [
          earAt(side, m),
          ...elsewhere("hides", [...crownless(m), ...allHorns]),
        ],
      }),
    ),
    ...(KNOT_SEEN[view]
      ? [
          sceneOf({
            name: `tuft_${view}`,
            box: [-70, -50, 70, 60],
            q: QUALITY.fringe,
            view: V,
            at: KNOT,
            parts: [
              ...fringe(m),
              ...elsewhere("hides", [...crownless(m), stone]),
              ...elsewhere("casts", allHorns),
            ],
          }),
        ]
      : []),
  ];
}
/** The fringe's root, from the head's middle. */
export const KNOT = vec(0, 38, 14);

function facePieces(view: number, m: Stuff): PieceSpec[] {
  const piece = (
    name: string,
    box: Box,
    q: number,
    paint: (ctx: Ctx) => void,
  ): PieceSpec => ({
    name,
    box,
    q,
    paint(ctx) {
      ctx.scale(SIZE, SIZE);
      paint(ctx);
    },
  });
  return [
    ...EXPRESSIONS.map((e) =>
      piece(`eyes_${view}_${e}`, EYES_BOX, QUALITY.eyes, (c) =>
        paintEyes(c, view, EYES[e], m),
      ),
    ),
    ...MOUTH_NAMES.map((mouth) =>
      piece(`mouth_${view}_${mouth}`, MOUTH_BOX, QUALITY.mouth, (c) =>
        paintMouth(c, view, MOUTHS[mouth], m),
      ),
    ),
  ];
}
export const EYES_BOX: Box = [-60, -50, 65, 40];
export const MOUTH_BOX: Box = [-40, 0, 60, 60];

/** A leg on the far side of the body is in its shade. */
const inShade = (part: Part): Part => ({
  ...part,
  paint: (h) => part.paint({ ...h, light: h.light * 0.68 }),
});
const HIP_NAMES = Object.keys(HIPS) as Hip[];

function bodyPieces(view: number, m: Stuff): PieceSpec[] {
  const V = BODY_VIEWS[view],
    standing = HIP_NAMES.flatMap((hip) => legAt(hip, m)),
    head = elsewhere("casts", headOnBody(view, 1, m)),
    core = V.at(CORE);
  const pieces = [
    sceneOf({
      name: `body_${view}`,
      box: [-130, -190, 130, 20],
      q: QUALITY.body,
      view: V,
      parts: [
        ...coatParts(m),
        chest(m),
        ...elsewhere("casts", standing),
        ...head,
      ],
      floor: true,
    }),
    sceneOf({
      name: `bodyR_${view}`,
      box: [-170, -250, 170, 30],
      q: QUALITY.rearing,
      view: V,
      parts: rearedParts(m),
      floor: true,
    }),
    sceneOf({
      name: `legs4_${view}`,
      box: [-120, -90, 120, 40],
      q: QUALITY.legs,
      view: V,
      parts: [...standing, ...elsewhere("casts", coatParts(m))],
      floor: true,
    }),
    ...[0, 1].map((far) =>
      sceneOf({
        name: `leg_${view}_${far}`,
        box: [-40, -40, 40, 70],
        q: QUALITY.leg,
        view: V,
        parts: far ? leg("leg", LEG, m).map(inShade) : leg("leg", LEG, m),
      }),
    ),
  ];
  if (view > 1)
    pieces.push(
      sceneOf({
        name: `tail_${view}`,
        box: [-50, -50, 50, 60],
        q: QUALITY.loose,
        view: V,
        parts: [tail(m)],
      }),
    );
  if (view < 3) {
    // Its light gone out: laid over the lit one as it fades.
    const at = { x: core.x * SIZE, y: core.y * SIZE };
    pieces.push(
      sceneOf({
        name: `cored_${view}`,
        box: [at.x - 45, at.y - 50, at.x + 45, at.y + 50],
        q: QUALITY.body,
        view: V,
        parts: [
          chest(goneOut(m)),
          ...elsewhere("hides", coatParts(m)),
          ...head,
        ],
        floor: true,
      }),
      ...([LEFT, RIGHT] as const).map((side) =>
        sceneOf({
          name: `flap_${view}_${side === LEFT ? "R" : "L"}`,
          box: [-40, -50, 40, 50],
          q: QUALITY.loose,
          view: V,
          parts: [flap(side)(m)],
        }),
      ),
    );
  }
  return pieces;
}

/** What breaks out through its wool, laid over its body from the chapter it begins. */
function angerPieces(view: number, m: Stuff): PieceSpec[] {
  const V = BODY_VIEWS[view],
    others = [
      ...elsewhere("hides", [chest(m)]),
      ...elsewhere("casts", headOnBody(view, 1, m)),
    ],
    standing = (stuff: Stuff, anger?: Anger) => [
      ...coatParts(stuff, anger),
      ...(anger ? growths(anger, stuff) : []),
      ...others,
    ];
  const piece = (
    chapter: Chapter,
    name: string,
    q: number,
    body: (stuff: Stuff, anger?: Anger) => Part[],
    stuff = m,
  ): PieceSpec => ({
    name: `${name}_${view}_${chapter}`,
    box: [-170, -280, 170, 30],
    q,
    paint(ctx) {
      ctx.scale(SIZE, SIZE);
      paintChange(
        ctx,
        { before: body(m), now: body(stuff, angerOf(chapter, m)) },
        V,
      );
    },
  });
  return [
    ...CHAPTERS.filter((c) => angerOf(c, m).wool.seam).flatMap((c) => [
      piece(c, "over", QUALITY.anger, standing),
      piece(c, "overR", QUALITY.rearingAnger, rearedParts),
    ]),
    piece(3, "overd", QUALITY.dimAnger, standing, goneOut(m)),
  ];
}

function paintGlow(ctx: Ctx, stops: [number, string][]) {
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 32, stops);
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
}
/** What flies off it, and the light it gives. */
function loosePieces(m: Stuff): PieceSpec[] {
  const front = BODY_VIEWS[0];
  return [
    sceneOf({
      name: "gem_open",
      box: [-50, -60, 50, 40],
      q: QUALITY.core,
      view: front,
      parts: [heart(vec(0, -15, 0), m, 1.16, 0.2)],
    }),
    ...[0, 1, 2, 3].map((n) =>
      sceneOf({
        name: `rock_${n}`,
        box: [-28, -28, 28, 28],
        q: QUALITY.small,
        view: front,
        parts: [chip("rock", ORIGIN, 11 + (n % 2) * 2, 0.4 + n * 0.9, m)],
      }),
    ),
    ...(["amber", "hot"] as const).map((glow) => ({
      name: `glow_${glow}`,
      box: [-34, -34, 34, 34] as Box,
      q: QUALITY.glow,
      paint: (c: Ctx) => paintGlow(c, m.glow[glow]),
    })),
    ...[0, 1, 2].flatMap((view) =>
      snortsIn(view).map((snort, n) => ({
        name: snortName(view, n),
        box: [-70, -20, 70, 50] as Box,
        q: QUALITY.head,
        paint: (c: Ctx) => paintSnort(c, snort, ...m.steam),
      })),
    ),
    {
      name: "ember",
      box: [-7, -7, 7, 7],
      q: QUALITY.small,
      paint(c) {
        wash(c, 0, 0, 6, 6, alpha(m.ember[1], 0.7), alpha(m.ember[1], 0));
        dot(c, 0, 0, 1.7, 1.7, m.ember[2]);
      },
    },
    {
      name: "star",
      box: [-15, -15, 15, 15],
      q: QUALITY.small,
      outline: { color: m.line, width: 2.1 },
      paint: (c) => paintStar(c, m.star),
    },
    shadePiece("#030a18"),
  ];
}
export function crownedPieces(look: CragmuffLookId = "raid"): PieceSpec[] {
  const m = look === "ascendant" ? ASCENDANT : RAID,
    views = [0, 1, 2, 3, 4];
  return [
    ...views.flatMap((v) => bodyPieces(v, m)),
    ...views.flatMap((v) => angerPieces(v, m)),
    ...views.flatMap((v) => headPieces(v, m)),
    ...[0, 1, 2].flatMap((v) => facePieces(v, m)),
    ...loosePieces(m),
  ];
}
export { HEAD };
