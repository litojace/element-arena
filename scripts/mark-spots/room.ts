// What of a part shows, and where in it a mark has room: run in the visual
// harness's page (a browser draws the SVG as the game does). Shared by the
// script that places the marks (place.spec.ts) and the check that each is
// whole (tests/visual/pattern-marks.spec.ts).
import type { CharacterId } from "@arena/shared";
import { creatureSvg } from "../../apps/client/src/creature-design";
import type { CreaturePart } from "../../apps/client/src/creature-design";
import {
  MARK_VIEWS,
  takesMarks,
  useMarkSource,
  type MarkView,
} from "../../apps/client/src/skins/mark-spots";
import {
  isMarkPrint,
  markRules,
  marksSvg,
  type Mark,
  type MarkKind,
} from "../../apps/client/src/skins/pattern-marks";
import { MARK_SPOTS } from "../../apps/client/src/skins/mark-spots.data";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
import { PATTERN_PARTS, SKIN_ART } from "../../apps/client/src/skins/skin-art";

/** The picture's box (art units) and how finely it is measured. */
const BOX = [-40, -60, 280, 280] as const;
const FINE = 3;
const SIDE = BOX[2] * FINE;
/**
 * A pixel shows the print when it changes a channel by this much of 255;
 * runes are lines that glow, so they take more than a snowflake on pale fur.
 */
const seenAt = (kind: MarkKind) => (kind === "runes" ? 62 : 34);
/**
 * Two pixels `edges` apart within a unit are an edge no mark crosses: a line,
 * a patch. Where that leaves no mark at all in a view, only the strong lines
 * count, and then not even those: first with none on the `body`, whose
 * stripes are in full sight, then there too.
 */
const TRIES = [
  { edges: 52, body: true },
  { edges: 90, body: true },
  { edges: 150, body: false },
  { edges: 150, body: true },
] as const;
type Try = (typeof TRIES)[number];
/**
 * Skins whose marks never cross an edge: once Cozy Knit covers the moss in
 * front, the only room left there is on its flower, and a flake across the
 * petals spoils it. Such a view has a clean place for a mark, or none.
 */
const CLEAN_ONLY: ReadonlySet<string> = new Set(["mossloth-cozy-knit"]);
/** Clear room kept between a mark and what cuts it off (units). */
const CLEAR = 1.8;
/**
 * Awakening adds pieces: a mark that shows whole at the first stage is whole,
 * or wholly under a piece (a cape), at the others.
 */
const STAGES = [1, 2, 3];

type Pixels = Uint8ClampedArray;
let canvas: OffscreenCanvas | undefined;
async function pixelsOf(svg: string): Promise<Pixels> {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  canvas ??= new OffscreenCanvas(SIDE, SIDE);
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.clearRect(0, 0, SIDE, SIDE);
  g.drawImage(img, 0, 0, SIDE, SIDE);
  return g.getImageData(0, 0, SIDE, SIDE).data;
}

export interface PrintedSkin {
  skin: string;
  id: CharacterId;
  kind: MarkKind;
  color: string;
  parts: CreaturePart[];
}
/** Every skin whose print is made of marks and shows, of the champions asked:
 * a Mythical drawn anew is dressed all over, and shows none. */
export const printedSkins = (ids: readonly CharacterId[]): PrintedSkin[] =>
  ids.flatMap((id) =>
    Object.keys(SKIN_ART)
      .filter((skin) => skin.startsWith(`${id}-`))
      .flatMap((skin) => {
        const pattern = SKIN_ART[skin].pattern;
        if (!pattern || !isMarkPrint(pattern.kind)) return [];
        if (tailoredFor(skin)?.whole) return [];
        return [
          {
            skin,
            id,
            kind: pattern.kind,
            color: pattern.color,
            parts: (pattern.parts ?? PATTERN_PARTS).filter((part) =>
              takesMarks(id, part),
            ),
          },
        ];
      }),
  );

/** The finished picture, with a source of marks of its own. */
async function drawn(
  { id, skin }: PrintedSkin,
  view: MarkView,
  stage: number,
  source: Parameters<typeof useMarkSource>[0],
) {
  useMarkSource(source);
  try {
    return await pixelsOf(
      creatureSvg(id, view, undefined, BOX.join(" "), "normal", {
        skin,
        stage,
      }),
    );
  } finally {
    useMarkSource(null);
  }
}
const apart = (a: Pixels, i: number, b: Pixels, j: number) =>
  Math.max(
    Math.abs(a[i] - b[j]),
    Math.abs(a[i + 1] - b[j + 1]),
    Math.abs(a[i + 2] - b[j + 2]),
    Math.abs(a[i + 3] - b[j + 3]),
  );

/** A part's pixels at one stage: where its print shows, and where not at all. */
export interface PartPixels {
  shown: Uint8Array;
  hidden: Uint8Array;
}
/**
 * What of each part shows its print, stage by stage. `edges` leaves out the
 * lines and the edges of patches that strong, which would run through a mark.
 */
export async function pixelsByPart(
  print: PrintedSkin,
  view: MarkView,
  edges = Infinity,
) {
  const least = seenAt(print.kind);
  const parts = new Map<CreaturePart, PartPixels[]>(
    print.parts.map((part) => [part, []]),
  );
  for (const stage of STAGES) {
    const bare = await drawn(print, view, stage, () => []);
    const edge = new Uint8Array(SIDE * SIDE);
    if (edges < 255)
      for (let y = 0; y < SIDE - FINE; y++)
        for (let x = 0; x < SIDE - FINE; x++) {
          const p = y * SIDE + x;
          if (
            apart(bare, 4 * p, bare, 4 * (p + FINE)) > edges ||
            apart(bare, 4 * p, bare, 4 * (p + FINE * SIDE)) > edges
          )
            edge[p] = 1;
        }
    for (const [part, stages] of parts) {
      const full = await drawn(print, view, stage, (_, __, at) =>
        at === part ? "all" : [],
      );
      const shown = new Uint8Array(SIDE * SIDE),
        hidden = new Uint8Array(SIDE * SIDE);
      for (let p = 0; p < shown.length; p++) {
        const change = apart(bare, 4 * p, full, 4 * p);
        shown[p] = change >= least && !edge[p] ? 1 : 0;
        hidden[p] = change <= 2 ? 1 : 0;
      }
      stages.push({ shown, hidden });
    }
  }
  return parts;
}

/** How far each shown pixel is from the nearest that doesn't show (units). */
function roomIn(seen: Uint8Array) {
  const room = new Float32Array(seen.length);
  const far = 1e6;
  for (let p = 0; p < seen.length; p++) room[p] = seen[p] ? far : 0;
  const near = (p: number, q: number, step: number) => {
    if (room[q] + step < room[p]) room[p] = room[q] + step;
  };
  for (let y = 1; y < SIDE - 1; y++)
    for (let x = 1; x < SIDE - 1; x++) {
      const p = y * SIDE + x;
      near(p, p - 1, 1);
      near(p, p - SIDE, 1);
      near(p, p - SIDE - 1, Math.SQRT2);
      near(p, p - SIDE + 1, Math.SQRT2);
    }
  for (let y = SIDE - 2; y > 0; y--)
    for (let x = SIDE - 2; x > 0; x--) {
      const p = y * SIDE + x;
      near(p, p + 1, 1);
      near(p, p + SIDE, 1);
      near(p, p + SIDE + 1, Math.SQRT2);
      near(p, p + SIDE - 1, Math.SQRT2);
    }
  return room.map((r) => r / FINE);
}

const seeded = (text: string) => {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
};
const round = (v: number) => +v.toFixed(1);

/**
 * The largest a mark can be at a pixel, of the size wished, and the room it
 * has to spare there; null when it doesn't fit.
 */
function largestAt(
  rules: ReturnType<typeof markRules>,
  /** The room there is at each stage: in what shows, or under a piece. */
  rooms: readonly (readonly Float32Array[])[],
  p: number,
  size: number,
  variant: number,
) {
  for (let s = size; s >= rules.sizes[0] - 1e-6; s -= 0.25) {
    const half = (rules.half ?? rules.reach(s)) + CLEAR,
      at = (rules.bones?.(s, variant) ?? [[0, 0]]).map(
        ([dx, dy]) => p + Math.round(dy * FINE) * SIDE + Math.round(dx * FINE),
      );
    const spare =
      Math.min(
        ...rooms.map((kinds) =>
          Math.max(...kinds.map((room) => Math.min(...at.map((q) => room[q])))),
        ),
      ) - half;
    if (spare >= 0) return { size: s, spare };
  }
  return null;
}

/** A skin's marks in one view: part → its marks, four numbers each. */
async function placeMarks(
  print: PrintedSkin,
  view: MarkView,
  { edges, body }: Try,
) {
  const rules = markRules(print.kind);
  const random = seeded(`${print.skin} ${view}`);
  const [least, most] = rules.sizes;
  const placed: { x: number; y: number; reach: number }[] = [];
  const out: Partial<Record<CreaturePart, number[]>> = {};
  for (const [part, stages] of await pixelsByPart(print, view, edges)) {
    if (part === "body" && !body) continue;
    const first = stages[0].shown;
    // At the first stage it shows; later ones may cover it whole.
    const rooms = stages.map(({ shown, hidden }, i) =>
      i ? [roomIn(shown), roomIn(hidden)] : [roomIn(shown)],
    );
    const open: number[] = [];
    for (let p = 0; p < first.length; p++)
      if (rooms[0][0][p] > CLEAR) open.push(p);
    if (!open.length) continue;
    const area = first.reduce((sum, s) => sum + s, 0) / FINE ** 2;
    const count = Math.max(1, Math.round(area / rules.every));
    const marks: Mark[] = [];
    while (marks.length < count) {
      // The one of many places furthest from the marks there are and from
      // what is round it: spread out, and still by chance.
      let best: { mark: Mark; reach: number; score: number } | null = null;
      for (let i = 0, found = 0; i < 1500 && found < 24; i++) {
        const p = open[Math.floor(random() * open.length)],
          variant = Math.floor(random() * rules.variants);
        const fit = largestAt(
          rules,
          rooms,
          p,
          least + random() * (most - least),
          variant,
        );
        if (!fit) continue;
        const { size, spare } = fit;
        const x = (p % SIDE) / FINE + BOX[0],
          y = Math.floor(p / SIDE) / FINE + BOX[1],
          reach = rules.reach(size);
        const gap = Math.min(
          60,
          ...placed.map((m) => Math.hypot(m.x - x, m.y - y) - m.reach - reach),
        );
        if (gap < rules.apart) continue;
        found++;
        const score = Math.min(gap, 6 * spare);
        if (!best || score > best.score)
          best = {
            mark: [round(x), round(y), round(size), variant],
            reach,
            score,
          };
      }
      if (!best) break;
      marks.push(best.mark);
      placed.push({ x: best.mark[0], y: best.mark[1], reach: best.reach });
    }
    if (marks.length) out[part] = marks.flat();
  }
  return out;
}

/** Every view's marks of one skin. */
export async function placeSkin(print: PrintedSkin) {
  const views: Partial<
    Record<MarkView, Awaited<ReturnType<typeof placeMarks>>>
  > = {};
  const tries = CLEAN_ONLY.has(print.skin) ? TRIES.slice(0, 1) : TRIES;
  for (const view of MARK_VIEWS)
    for (const room of tries) {
      const marks = await placeMarks(print, view, room);
      if (!Object.keys(marks).length) continue;
      views[view] = marks;
      break;
    }
  return views;
}

/**
 * The marks of a skin that a player sees only a part of: cut off by the
 * part's edge, a plate, a paw. Each is looked for where it is drawn, at every
 * stage; one that lies wholly under a piece is not seen at all.
 */
export async function cutMarks(print: PrintedSkin, view: MarkView) {
  const cut: string[] = [];
  const parts = await pixelsByPart(print, view);
  for (const [part, stages] of parts) {
    const flat = MARK_SPOTS[print.skin]?.[view]?.[part] ?? [];
    for (let i = 0; i < flat.length; i += 4) {
      const mark = flat.slice(i, i + 4) as unknown as Mark;
      const own = await pixelsOf(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${SIDE}" height="${SIDE}" viewBox="${BOX.join(" ")}">${marksSvg(print.kind, [mark], "#ff0000")}</svg>`,
      );
      for (const [at, { shown, hidden }] of stages.entries()) {
        let all = 0,
          seen = 0,
          under = 0;
        for (let p = 0; p < shown.length; p++)
          if (own[4 * p + 3] > 127) {
            all++;
            seen += shown[p];
            under += hidden[p];
          }
        if (all && (seen / all >= 0.97 || (at && under / all >= 0.97)))
          continue;
        cut.push(
          `${print.skin} ${view} ${part} stage ${STAGES[at]}: the mark at ${mark[0]}, ${mark[1]} shows ${all ? Math.round((100 * seen) / all) : 0}%`,
        );
      }
    }
  }
  return cut;
}
