import { readFileSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PAINTED_DIR,
  TRAIL_DIR,
  inputsHash,
} from "../../scripts/trail-paint/inputs.mjs";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryChapter } from "../../packages/shared/src/story/types";
import { trailFrame } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { TRAIL_SCENES } from "../../apps/client/src/story/world/trail/trail-scenes";
import { SCENE_SPECS } from "../../apps/client/src/story/world/trail/paint/scene-specs";
import {
  clearZone,
  HIDE_CAP,
  hiddenShare,
  overlaps,
  placeScenes,
  sceneSpan,
} from "../../apps/client/src/story/world/trail/paint/trail-placement";
import { toUnits } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import {
  isPainted,
  wayLayout,
} from "../../apps/client/src/story/world/trail/trail-way";
import {
  freshStoryState,
  trailStops,
  type TrailStop,
} from "../../apps/client/src/story/world/world-model";
import {
  bankAt,
  banksOf,
  billowsOf,
} from "../../apps/client/src/story/world/trail/paint/heights/cloud-sea";
import { cleatsOf } from "../../apps/client/src/story/world/trail/paint/heights/moorings";
import { paintOrder } from "../../apps/client/src/story/world/trail/paint/prop-paint";
import {
  PLACE_SHAPES,
  PROP_SHAPES,
} from "../../apps/client/src/story/world/trail/paint/trail-props";
import { landOf } from "../../apps/client/src/story/world/trail/paint/lands";
import { pointOn } from "../../apps/client/src/story/world/trail/trail-layout";
import {
  BEFORE,
  TRAIL_TURNS,
} from "../../apps/client/src/story/world/trail/trail-turns";
import { depthScale } from "../../apps/client/src/story/world/trail/paint/trail-camera";

// The story trails' landscapes are painted once, by scripts/trail-paint, and
// shipped as pictures (docs/story-trail.md), as the dens and the comic's
// scenery are: the game never paints them, and a canvas never paints
// scenery in a frame (CLAUDE.md).
const RUN =
  "npx playwright test --config scripts/trail-paint/playwright.config.ts";
const CLIENT = new URL("../../apps/client/src/", import.meta.url).pathname;

const tsFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? tsFiles(`${dir}/${e.name}`)
      : e.name.endsWith(".ts")
        ? [`${dir}/${e.name}`]
        : [],
  );

/**
 * Trails painted before their chapter is in the catalog, held to the same
 * rules: every stop on their way, the ones with a scene as stages. The
 * chapter's own row takes over once it is there.
 */
const DRAFTS = [
  {
    id: "finale",
    way: [
      { kind: "stage", id: "c8.opening" },
      { kind: "stage", id: "finale-t1" },
      { kind: "comic", id: "c8.tunnel" },
      { kind: "stage", id: "finale-t2" },
      { kind: "comic", id: "c8.reveal" },
      { kind: "stage", id: "finale-t3" },
      { kind: "comic", id: "c8.seed" },
      { kind: "stage", id: "finale-t4" },
      { kind: "comic", id: "c8.shy" },
      { kind: "stage", id: "finale-t5" },
      { kind: "comic", id: "c8.bump" },
      { kind: "comic", id: "c8.evening" },
    ],
  },
] as const;
const draftOf = (id: string) => DRAFTS.find((d) => d.id === id);
const TRAILS: readonly StoryChapter[] = [
  ...STORY_CHAPTERS,
  ...DRAFTS.filter(({ id }) => !STORY_CHAPTERS.some((c) => c.id === id)).map(
    ({ id, way }) =>
      ({
        id,
        stages: way
          .filter(({ kind }) => kind === "stage")
          .map((stop) => ({ id: stop.id, trail: "main", follows: null })),
      }) as unknown as StoryChapter,
  ),
];

/** Every stop on a trail's way, small comics too. */
function wayOf(chapter: StoryChapter): readonly Pick<TrailStop, "kind">[] {
  if (!STORY_CHAPTERS.includes(chapter)) return draftOf(chapter.id)!.way;
  const [state] = freshStoryState([chapter]).chapters;
  return trailStops(chapter, state, new Set());
}

/** Older ones a small comic's ring touches: this list may only shrink. */
const RING_KNOWN: Record<string, string[]> = {
  c1: [
    "stop 2: rock 42",
    "stop 4: amber 17",
    "stop 5: rock 27",
    "stop 7: drum 21",
    "stop 8: bush 22",
    "stop 10: fence 15",
    "stop 11: bush 23",
    "stop 13: fence 15",
    "stop 14: rock 16",
    "stop 14: scree 49",
    "stop 16: rock 23",
    "stop 16: scree 51",
    "stop 17: bush 19",
    "stop 19: rock 25",
  ],
};

/** Half the walked line's width and a hair, in painting units
 *  (story-trail.css). */
const LINE_HALF = 4;
/** What still reaches up into the line, by how much: to move at that
 *  chapter's next painting (docs/story-trail.md). */
const LINE_KNOWN: Readonly<Record<string, readonly string[]>> = {
  c2: ["ch2.opening: crate 5", "c2-s2: crate 1"],
};

describe("the story trails' painted pictures", () => {
  // Chapter 4's cloud sheep once took the meadow sheep's name, and would
  // have stood in chapter 1's meadow at its next painting.
  it("give each kind of prop to one place only", () => {
    const kinds = PLACE_SHAPES.flatMap((shapes) => Object.keys(shapes));
    expect(kinds.filter((kind, i) => kinds.indexOf(kind) !== i)).toEqual([]);
  });

  const noted = JSON.parse(readFileSync(PAINTED_DIR + "inputs.json", "utf8"));

  it("are of the painters, layout and chapters as they are now", () => {
    expect(
      noted.inputs,
      `A trail painter, the trail's layout or scenes, a chapter's stages, or a comic painter or den brush they borrow changed: paint again with \`${RUN}\` and commit story/world/trail/painted/`,
    ).toBe(inputsHash());
  });

  it("show the stops each trail has now", () => {
    expect(
      noted.stops,
      `A chapter's stages, or its comics' places, changed: paint again with \`${RUN}\` and commit story/world/trail/painted/`,
    ).toEqual(
      Object.fromEntries(STORY_CHAPTERS.map((c) => [c.id, trailFrame(c).ids])),
    );
  });

  it("ships a far layer and a ground for every chapter, those from before its place turns, and nothing else", () => {
    const made = STORY_CHAPTERS.flatMap((c) => [
      `trail-${c.id}-far.webp`,
      `trail-${c.id}-ground.webp`,
      ...Object.keys(landOf(c.id).before ?? {}).map(
        (layer) => `trail-${c.id}-${layer}${BEFORE}.webp`,
      ),
    ]);
    const shipped = readdirSync(PAINTED_DIR).filter((f) => f.endsWith(".webp"));
    expect(shipped.sort()).toEqual(made.sort());
    for (const file of shipped)
      expect(statSync(PAINTED_DIR + file).size, file).toBeGreaterThan(200);
  });

  it("names the stage that turns each place with pictures from before", () => {
    const turning = TRAILS.filter((c) => landOf(c.id).before);
    expect(turning.map((c) => c.id)).toEqual(Object.keys(TRAIL_TURNS));
    for (const c of turning)
      expect(
        c.stages.map((s) => s.id),
        `${c.id}: no stage ${TRAIL_TURNS[c.id]}`,
      ).toContain(TRAIL_TURNS[c.id]);
  });

  it("puts every stop of every chapter in a scene of its own place", () => {
    for (const chapter of TRAILS)
      for (const id of trailFrame(chapter).ids) {
        const scene = TRAIL_SCENES[id];
        expect(scene, `${chapter.id}: stop ${id} has no scene`).toBeDefined();
        expect(SCENE_SPECS[scene!], `${id}: ${scene}`).toBeDefined();
      }
  });

  it("draws every line with the dens' pen", () => {
    for (const file of tsFiles(TRAIL_DIR + "paint")) {
      const widths = [
        ...readFileSync(file, "utf8").matchAll(/lineWidth\s*=\s*([^;\n]+)/g),
      ].map((m) => m[1].trim());
      for (const w of widths)
        expect(w.startsWith("pen("), `${file}: lineWidth = ${w}`).toBe(true);
    }
  });

  // The owner, 21 Dec: "sao t thấy cái này đè lên cái kia" (things lie
  // over each other), and "cái nằm trước cái nằm sâu" (two of a kind may
  // overlap a little, the nearer in front). These hold on the very places
  // the painter draws (trail-placement.ts).
  describe.each(TRAILS.map((c) => [c.id, c] as const))(
    "chapter %s's scenes",
    (_, chapter) => {
      const frame = trailFrame(chapter);
      const { placements, unplaced } = placeScenes(frame);

      it("place every item they name", () => {
        expect(
          unplaced.map(
            (u) => `${frame.ids[u.stop]}: ${u.item.kind} at ${u.item.along}`,
          ),
        ).toEqual([]);
      });

      it("keep every prop out of every stop's clear zone", () => {
        const bad: string[] = [];
        frame.ids.forEach((id, i) => {
          const zone = clearZone(frame, i);
          for (const p of placements) {
            // The Keeper's building stands behind its own stop, farther off.
            if (PROP_SHAPES[p.kind].backdrop && p.stop === i) continue;
            if (overlaps(p.box, zone))
              bad.push(
                `${frame.ids[p.stop]}'s ${p.kind} in ${id}'s clear zone`,
              );
          }
        });
        expect(bad).toEqual([]);
      });

      it("keep each scene inside its own span, apart from its neighbours'", () => {
        for (const p of placements) {
          const span = sceneSpan(frame, p.stop, p.between);
          expect(
            p.box.x0,
            `${frame.ids[p.stop]} ${p.kind}`,
          ).toBeGreaterThanOrEqual(span.x0);
          expect(
            p.box.x1,
            `${frame.ids[p.stop]} ${p.kind}`,
          ).toBeLessThanOrEqual(span.x1);
        }
        for (const a of placements)
          for (const b of placements)
            if (a.stop < b.stop)
              expect(
                overlaps(a.box, b.box),
                `${a.scene} ${a.kind} / ${b.scene} ${b.kind}`,
              ).toBe(false);
      });

      it("hide no landmark more than 15% behind something unrelated", () => {
        const bad: string[] = [];
        for (const a of placements) {
          if (!PROP_SHAPES[a.kind].landmark) continue;
          for (const b of placements) {
            if (b === a || b.y <= a.y) continue; // only nearer things hide it
            if (a.group && a.group === b.group) continue; // the next test
            const hidden = hiddenShare(a.box, b.box);
            if (hidden > HIDE_CAP.landmark)
              bad.push(
                `${a.scene} ${a.kind} ${Math.round(hidden * 100)}% behind ${b.kind}`,
              );
          }
        }
        expect(bad).toEqual([]);
      });

      // Owner, 21 Dec: two tents may overlap a little, nearer in front, but
      // never so the one behind is mostly hidden.
      it("hide no more than a fifth of a prop behind one of its own group", () => {
        const bad: string[] = [];
        for (const a of placements)
          for (const b of placements) {
            if (b === a || b.y <= a.y || !a.group || a.group !== b.group)
              continue;
            const hidden = hiddenShare(a.box, b.box);
            if (hidden > HIDE_CAP.group)
              bad.push(
                `${frame.ids[a.stop]} ${a.kind} ${Math.round(hidden * 100)}% behind its ${b.kind}`,
              );
          }
        expect(HIDE_CAP.group).toBeLessThanOrEqual(0.2);
        expect(bad).toEqual([]);
      });

      // Trees stood right behind roofs in chapters 3 and 4, as if they grew
      // out of them (23 Dec). A hedge may hide the foot of a trunk, no more.
      it("grow nothing out of the top of a building", () => {
        const FOOT = 0.2;
        const bad = placements.flatMap((back) =>
          placements
            .filter(({ kind, y, box }) => {
              const { landmark, flat } = PROP_SHAPES[kind];
              if (!landmark || flat || y <= back.y) return false;
              if (back.x <= box.x0 || back.x >= box.x1) return false;
              const hidden = (back.y - box.y0) / (back.box.y1 - back.box.y0);
              return hidden > FOOT;
            })
            .map((front) => `${back.scene}: ${back.kind} behind ${front.kind}`),
        );
        expect(bad).toEqual([]);
      });

      // A selected comic's ring is as big as a stop's (72 units out on a
      // small phone): two sheep lay half under chapter 4's (22 Dec).
      it("keep what stands before the road clear of the small comics' rings", () => {
        const stops = wayOf(chapter);
        const bad: string[] = [];
        wayLayout(stops, chapter.id).spots.forEach((at, i) => {
          if (isPainted(stops, i)) return;
          const [x, y] = toUnits(at);
          for (const { kind, box } of placements) {
            if (box.y1 < y) continue;
            const dx = Math.max(box.x0 - x, x - box.x1, 0),
              dy = Math.max(box.y0 - y, 0);
            const near = Math.hypot(dx, dy);
            if (near < 66) bad.push(`stop ${i}: ${kind} ${Math.round(near)}`);
          }
        });
        expect(bad).toEqual(RING_KNOWN[chapter.id] ?? []);
      });

      // The game draws the walked line along the road's middle, over the
      // picture: it ran across the stone cat's face and the lanterns' tops
      // in chapter 3 (23 Dec).
      it("keep what stands before the road under the line along its middle", () => {
        const line = frame.layout.bends.flatMap((bend) =>
          Array.from({ length: 61 }, (_, i) => toUnits(pointOn(bend, i / 60))),
        );
        const bad = placements.flatMap(({ kind, stop, y, box }) => {
          const over = line
            .filter(([x]) => x >= box.x0 && x <= box.x1)
            .map(([, at]) => at);
          const low = Math.max(...over);
          if (PROP_SHAPES[kind].flat || !over.length || y <= low) return [];
          return box.y0 < low + LINE_HALF
            ? [`${frame.ids[stop]}: ${kind} ${Math.round(low - box.y0)}`]
            : [];
        });
        expect(bad).toEqual(LINE_KNOWN[chapter.id] ?? []);
      });

      it("size everything by its depth: nearer is bigger", () => {
        for (const p of placements) {
          const own = p.k / depthScale(p.y);
          expect(own, `${p.scene} ${p.kind}`).toBeGreaterThan(0.3);
          expect(own, `${p.scene} ${p.kind}`).toBeLessThan(2);
        }
      });
    },
  );

  // Owner, 22 Dec, on the sea of cloud: "đỡ bị thành từng cục rời rạc" (no
  // more separate lumps). Each bank is one unbroken mass across the trail,
  // and mist or the next bank fills what lies between two.
  it("runs every bank of the cloud sea unbroken across the trail", () => {
    const w = 3000;
    const banks = banksOf(306, 850);
    for (const [i, bank] of banks.entries()) {
      const billows = billowsOf(bank, 0, w);
      for (let x = 0; x <= w; x += 4) {
        const { foot, rise } = bankAt(bank, x);
        // Solid from its crown to its foot: no sky, no dark gap in it.
        for (const part of [0.55, 0.3, 0]) {
          const y = foot - rise * part;
          expect(
            billows.some((b) => Math.hypot(x - b.x, y - b.y) < b.r),
            `bank ${i} at x ${x}, ${part} up`,
          ).toBe(true);
        }
      }
    }
  });

  // Chapter 4's airship floated free beside its dock (22 Dec): it hangs from
  // nothing, so a rope to a post on the deck says what holds it.
  it("moors every airship to a post for each end of its gondola", () => {
    for (const chapter of STORY_CHAPTERS) {
      const { placements } = placeScenes(trailFrame(chapter));
      const posts = placements
        .filter((p) => p.kind === "bollard")
        .sort((a, b) => a.x - b.x);
      for (const ship of placements.filter((p) => p.kind === "airship"))
        cleatsOf(ship).forEach(([x, y], i) => {
          expect(posts[i], `${chapter.id}: post ${i}`).toBeDefined();
          // Right under its end, near enough for the rope to hang.
          expect(Math.abs(posts[i].x - x)).toBeLessThan(40);
          expect(posts[i].y).toBeGreaterThan(y);
        });
    }
  });

  // The ice boulder stands on the frozen pool, farther back than its near
  // bank: painted by distance alone the pool covered the boulder's foot.
  it("paints what lies flat before what stands on it", () => {
    const boulder = { kind: "iceBoulder", y: 100 } as const;
    const pool = { kind: "frostPool", y: 120 } as const;
    const reeds = { kind: "reeds", y: 60 } as const;
    expect(paintOrder([boulder, pool, reeds])).toEqual([pool, reeds, boulder]);
  });

  it("the game never paints a trail itself", () => {
    // Only the script loads the painters: nothing the game loads imports them.
    const importers = tsFiles(CLIENT.replace(/\/$/, "")).filter(
      (path) =>
        !path.includes("/story/world/trail/paint/") &&
        !path.includes("/story/comic/scenery/paint/") &&
        /(from|import\()\s*["'][^"']*trail\/paint\//.test(
          readFileSync(path, "utf8"),
        ),
    );
    expect(importers).toEqual([]);
  });
});
