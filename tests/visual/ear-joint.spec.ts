import { expect, test, type Page } from "@playwright/test";
import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { CLASSIC } from "./cast";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { partLayout, partsFor } from "../../apps/client/src/animation/assets";
import {
  creatureParts,
  creatureSvgRenderer,
  type CreaturePart,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { isNearEar } from "../../apps/client/src/champion-redesign/near-ear";
import { WORN_PIECES } from "../../scripts/skins/headwear-measure";

// Owner, 9 Dec: Pyranda's ears, zoomed in while they swayed, had a gap
// where they met the head, and the ear's bottom had no outline, as if cut.
// The battle rig turns and stretches the ears (and the far ears with them,
// rig.ts) on their own, about their joint, while the head stays put. The
// front ears had been clipped to outside the head's outline, a clip baked
// into the ears' picture, so it turned with them and left the head's line.
//
// Here each such champion's head and ears are put together from the rig's own
// crops and joints (partLayout), the ears turned and stretched as far as
// the rig sways them (springs, moves: about ±0.3 rad, up to 1.2× tall), in
// every view, and two things are looked for at the head–ear joint:
//  - background between them: a see-through pixel with the head just
//    inside it and the ear just outside it (on the line from the head's
//    middle);
//  - a cut ear: the edge of an ear drawn over the head, lying on the head,
//    in a colour that is not the outline's (an outlined edge is dark).
// (Only the champions whose parts tuck behind the head: ears drawn over the
// head (Voltkit's, Auralynx's) or with gaps of their own (Tidefin's gill
// fronds) meet a line from the head's middle in ways these two looks can't
// tell from a fault. A clip in a part that turns on its own, what cut
// Pyranda's, is kept out of every champion by tests/unit/sway-clip.test.ts.)
// Lumoth's antennae are looked at by their stalks alone (data-stalk): the
// fronds along them float on purpose. A stalk is too thin for these counts
// to see it lift, so its root is measured in tests/unit/ear-tuck.test.ts.
// EAR_JOINT_MEASURE=1 lists every frame's count instead of judging.

const SWAYS = [-0.3, -0.15, -0.04, 0, 0.04, 0.15, 0.3];
const STRETCH = [1, 1.2];
/** Pixels per art unit. */
const K = 4;
/** The frame, in art units: every crop fits. */
const FRAME = { x: -40, y: -60, w: 280, h: 220 };
const DIRS = ["down", "left", "right", "up"] as const;

interface Layer {
  part: CreaturePart;
  svg: string;
  box: number[];
  /** The part's joint, in art units. */
  px: number;
  py: number;
  /** Drawn after the head (over it). */
  over: boolean;
}

function layers(
  id: CharacterId,
  dir: (typeof DIRS)[number],
  look: SkinLook | null,
) {
  const render = creatureSvgRenderer(id, dir, "normal", look);
  const have = new Set(partsFor(id));
  const order = (
    dir === "down" ? creatureParts : profilePartOrder(dir, id)
  ).filter((p) => have.has(p));
  const head = order.indexOf("head");
  const out: Layer[] = [];
  for (const part of ["head", "earFar", "ears"] as const) {
    const l = partLayout(id, part, dir, look);
    const svg = render(part, l.box.join(" "));
    // An empty part (most fronts have no far ears).
    if (
      !/<(path|ellipse|circle|rect|polygon|polyline|line)\b/.test(
        svg.replace(/<defs>[\s\S]*?<\/defs>/g, ""),
      )
    )
      continue;
    out.push({
      part,
      svg,
      box: l.box,
      px: l.box[0] + l.originX * l.box[2],
      py: l.box[1] + l.originY * l.box[3],
      over: order.indexOf(part) > head,
    });
  }
  return out;
}

async function faults(
  page: Page,
  cases: { name: string; layers: Layer[]; stalks?: boolean }[],
  sways = SWAYS,
  stretch = STRETCH,
) {
  return page.evaluate(
    async ({ cases, SWAYS, STRETCH, K, FRAME, MEASURE, worn }) => {
      const W = FRAME.w * K,
        H = FRAME.h * K;
      const load = async (svg: string) => {
        const img = new Image();
        img.src = URL.createObjectURL(
          new Blob([svg], { type: "image/svg+xml" }),
        );
        await img.decode();
        return img;
      };
      const canvas = (draw: (g: CanvasRenderingContext2D) => void) => {
        const c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        draw(g);
        return g.getImageData(0, 0, W, H).data;
      };
      const out: string[] = [];
      for (const { name, layers, stalks } of cases) {
        const head = layers.find((l) => l.part === "head");
        const ears = layers.filter((l) => l.part !== "head");
        if (!head || !ears.length) continue;
        const images = new Map<string, HTMLImageElement>();
        // Antennae: only the stalks meet the head (data-stalk); the fronds
        // along them float on purpose.
        // Drawn stalks only: a skin's pattern keeps a copy of its part as a mask.
        const STALK = "[data-stalk]:not(mask *, clipPath *, defs *)";
        const only = (svg: string, nth?: number) => {
          const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
          for (const el of [
            ...doc.querySelectorAll("path, circle, ellipse, rect, polygon"),
          ])
            if (!el.hasAttribute("data-stalk") && !el.closest("defs"))
              el.remove();
          if (nth !== undefined)
            doc
              .querySelectorAll(STALK)
              .forEach((el, i) => i !== nth && el.remove());
          return new XMLSerializer().serializeToString(doc);
        };
        const bareHead = (svg: string) => {
          const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
          for (const el of [...doc.querySelectorAll(worn)]) el.remove();
          return new XMLSerializer().serializeToString(doc);
        };
        for (const l of layers)
          images.set(
            l.part,
            await load(stalks && l.part !== "head" ? only(l.svg) : l.svg),
          );
        const put = (
          g: CanvasRenderingContext2D,
          l: (typeof layers)[0],
          rot: number,
          sy: number,
        ) => {
          g.save();
          g.scale(K, K);
          g.translate(-FRAME.x, -FRAME.y);
          if (l.part !== "head") {
            // The ears' joint (the far ears share it: rig.ts).
            const j = ears.find((e) => e.part === "ears") ?? l;
            g.translate(j.px, j.py);
            g.rotate(rot);
            g.scale(1, sy);
            g.translate(-j.px, -j.py);
          }
          g.drawImage(
            images.get(l.part)!,
            l.box[0],
            l.box[1],
            l.box[2],
            l.box[3],
          );
          g.restore();
        };
        const h = canvas((g) => put(g, head, 0, 1));
        // What a joint is on: the head itself. Between the points of a crown
        // and the antennae that rise behind them there is sky, and no joint.
        let skull = h;
        if (stalks) {
          images.set("head", await load(bareHead(head.svg)));
          skull = canvas((g) => put(g, head, 0, 1));
          images.set("head", await load(head.svg));
        }
        // The head's middle, for "inside" and "outside".
        let sx = 0,
          sy0 = 0,
          n = 0;
        for (let i = 0; i < W * H; i++)
          if (h[i * 4 + 3] > 128) {
            sx += i % W;
            sy0 += (i / W) | 0;
            n++;
          }
        const cx = sx / n,
          cy = sy0 / n;
        if (stalks) {
          // Each stalk alone: its root stays on the head through the sway.
          let seen = 0;
          for (const l of ears) {
            const n = new DOMParser()
              .parseFromString(l.svg, "image/svg+xml")
              .querySelectorAll(STALK).length;
            for (let i = 0; i < n; i++, seen++) {
              images.set(l.part, await load(only(l.svg, i)));
              for (const rot of SWAYS)
                for (const st of STRETCH) {
                  const e = canvas((g) => put(g, l, rot, st));
                  let on = 0;
                  for (let p = 3; p < e.length; p += 4)
                    if (e[p] > 128 && h[p] > 128) on++;
                  if (on < 6 * K * K)
                    out.push(
                      `${name} stalk ${i} sway ${rot} stretch ${st}: ${on} px of it on the head`,
                    );
                }
            }
            images.set(l.part, await load(only(l.svg)));
          }
          if (seen < 2) out.push(`${name}: ${seen} stalks found`);
        }
        for (const rot of SWAYS)
          for (const st of STRETCH) {
            const e = canvas((g) => ears.forEach((l) => put(g, l, rot, st)));
            const over = ears.filter((l) => l.over);
            const eo = over.length
              ? canvas((g) => over.forEach((l) => put(g, l, rot, st)))
              : null;
            const a = (d: Uint8ClampedArray, x: number, y: number) =>
              x < 0 || y < 0 || x >= W || y >= H ? 0 : d[(y * W + x) * 4 + 3];
            const REACH = 3 * K;
            const FACING = 0.85;
            let gap = 0,
              cut = 0;
            for (let y = 1; y < H - 1; y++)
              for (let x = 1; x < W - 1; x++) {
                const i = (y * W + x) * 4;
                if (h[i + 3] < 8 && e[i + 3] < 8) {
                  // Background: the head just inside, the ear just outside?
                  const dx = x - cx,
                    dy = y - cy,
                    len = Math.hypot(dx, dy) || 1;
                  const ux = dx / len,
                    uy = dy / len;
                  let inHead = false,
                    outEar = false;
                  for (let s = 1; s <= REACH && !inHead; s++)
                    inHead =
                      a(skull, Math.round(x - ux * s), Math.round(y - uy * s)) >
                      200;
                  let hx = 0,
                    hy = 0;
                  for (let s = 1; s <= REACH && !outEar; s++) {
                    hx = Math.round(x + ux * s);
                    hy = Math.round(y + uy * s);
                    outEar = a(e, hx, hy) > 200;
                  }
                  if (inHead && outEar) {
                    // Only where that ear edge faces the head (a band
                    // between them), not the notch beside an ear's side.
                    const gx = a(e, hx + 2, hy) - a(e, hx - 2, hy),
                      gy = a(e, hx, hy + 2) - a(e, hx, hy - 2),
                      gl = Math.hypot(gx, gy);
                    if (gl > 0 && (gx * ux + gy * uy) / gl > FACING) gap++;
                  }
                }
                if (eo && eo[i + 3] > 200 && h[i + 3] > 250) {
                  // An edge of an ear drawn over the head, well on the head.
                  const edge =
                    a(eo, x - 1, y) < 8 ||
                    a(eo, x + 1, y) < 8 ||
                    a(eo, x, y - 1) < 8 ||
                    a(eo, x, y + 1) < 8;
                  let deep = true;
                  for (const [ox, oy] of [
                    [-K, 0],
                    [K, 0],
                    [0, -K],
                    [0, K],
                  ])
                    if (a(h, x + ox, y + oy) < 250) deep = false;
                  if (edge && deep) {
                    const lum =
                      0.3 * eo[i] + 0.59 * eo[i + 1] + 0.11 * eo[i + 2];
                    if (lum > 110) cut++;
                  }
                }
              }
            if (MEASURE)
              out.push(`${name} ${rot} ${st}: gap ${gap} cut ${cut}`);
            // A few pixels of a soft edge are allowed: a fault is a band.
            else if (gap > 2 * K * K || cut > 2 * K)
              out.push(
                `${name} sway ${rot} stretch ${st}: ${gap} px of background at the joint, ${cut} px of cut ear edge`,
              );
          }
      }
      return out;
    },
    {
      cases,
      SWAYS: sways,
      STRETCH: stretch,
      K,
      FRAME,
      MEASURE: !!process.env.EAR_JOINT_MEASURE,
      worn: WORN_PIECES,
    },
  );
}

/**
 * The champions whose ears, horns, tufts or antennae tuck behind the head
 * (ear-tuck.ts): Pyranda (owner, 9 Dec), then Glacelle, Mystowl and Lumoth,
 * whose closed bases sat on the head's edge and lifted off it as they
 * swayed (owner, 9 Dec: "sửa").
 */
const TUCKED: CharacterId[] = ["pyranda", "glacelle", "mystowl", "lumoth"];

for (const id of TUCKED)
  test(`${id}'s swaying ears stay joined to the head, outline whole, in every look and view`, async ({
    page,
  }) => {
    test.setTimeout(600_000);
    await page.setContent("<!doctype html><title>ears</title>");
    const looks = [
      null,
      ...CHAMPION_SKINS.filter((s) => s.champion === id).map(
        (s) => ({ skin: s.id }) as SkinLook,
      ),
    ];
    const cases = looks
      .flatMap((look) =>
        DIRS.map((dir) => ({
          name: `${id} ${look?.skin ?? "own look"} ${dir}`,
          layers: layers(id, dir, look),
          stalks: id === "lumoth",
        })),
      )
      // An ear that comes out of a hat barely sways: looked at below.
      .filter(({ layers }) => !layers.some(({ svg }) => isNearEar(svg)));
    expect(cases.length).toBeGreaterThan(40);
    expect(await faults(page, cases)).toEqual([]);
  });

// The near ear over a hat it comes out of (champion-redesign/near-ear.ts) is
// the one ear cut along the head: LEAD's exception, 25 Dec 2026, to the owner's
// rule of 9 Dec above. The hat holds it to 0.04 rad (rig-limbs.ts `holdInHat`);
// its cut root stays on the head's line half as far again. Looked at without
// the whole ear that stands behind it, which would hide a gap.
/** Without the ribbon tied over it (Voltkit, Arirang), which stands off the head. */
const bareEar = (svg: string) =>
  svg.replace("data-over-ear", 'display="none" data-over-ear');
const HELD_SWAYS = [-0.06, -0.04, 0, 0.04, 0.06];
if (!CLASSIC)
  test("the near ear over a hat keeps its root on the head", async ({
    page,
  }) => {
    test.setTimeout(600_000);
    await page.setContent("<!doctype html><title>ears</title>");
    const cases = CHAMPION_SKINS.flatMap((s) =>
      (["left", "right"] as const).map((dir) => ({
        name: `${s.id} ${dir}`,
        layers: layers(s.champion as CharacterId, dir, { skin: s.id })
          .filter(({ part, svg }) => part === "head" || isNearEar(svg))
          .map((l) => (l.part === "ears" ? { ...l, svg: bareEar(l.svg) } : l)),
      })),
    ).filter(({ layers }) => layers.length > 1);
    // Thirty-eight skins, facing either way.
    expect(cases).toHaveLength(76);
    expect(await faults(page, cases, HELD_SWAYS, [1, 1.06])).toEqual([]);
  });

// Every 2.0 champion's ears stand behind its head, so all of them are looked
// at, as far as the rig really turns them (measured over every pose of
// champion-animation.spec.ts, 23 Dec 2026: 0.22 rad and 1.06x for Astrabun,
// Voltkit and Tidefin, 0.09 rad for the rest). Not Tidefin: the scallops of
// its gills count as gaps (see the top of this file); looked at by eye.
if (!CLASSIC)
  test("every redesigned champion's ears stay joined to the head", async ({
    page,
  }) => {
    test.setTimeout(600_000);
    await page.setContent("<!doctype html><title>ears</title>");
    const cases = FIGHTER_IDS.filter(
      (id) => id !== "tidefin" && !TUCKED.includes(id),
    ).flatMap((id) =>
      DIRS.map((dir) => ({
        name: `${id} own look ${dir}`,
        layers: layers(id, dir, null),
      })),
    );
    expect(
      await faults(page, cases, [-0.22, -0.09, 0, 0.09, 0.22], [1, 1.06]),
    ).toEqual([]);
  });
