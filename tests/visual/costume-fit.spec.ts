import { expect, test, type Page } from "@playwright/test";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CLASSIC, showAskedCast } from "./cast";
import { REDESIGN_HEAD_SHAPE } from "../../apps/client/src/champion-redesign/head-shape";
import { HEAD_SHAPE } from "../../apps/client/src/skins/head-shape";
import { RACERS } from "../../apps/client/src/skins/modern-racing";
import {
  headShapeArt,
  measureHeads,
} from "../../scripts/skins/head-shape-measure";
import {
  measureHeadwear,
  type HeadwearArt,
} from "../../scripts/skins/headwear-measure";

// Costumes (the modern collections, Nova Vanguard, Sky Pirates) are drawn in
// play from per-part crops of the art (animation/assets.ts). Two checks:
// - nothing of a costume is cut off: no crop has more of its picture on its
//   edge than the champion's own default crop does (a surfboard, a torch on
//   a pole, a hem once lost its ends this way);
// - headwear sits clear of the eyes: no costume piece drawn over the eyes
//   (a hat's brim, a helmet, a band, a held prop) covers more than a tenth
//   of their top third, beyond what the champion itself covers. Eyewear,
//   worn over the eyes on purpose, is listed in the test;
// - a hat is worn, not laid on the head: above the brim of every hat (the
//   pieces `hatOn` and `coneOn` mark, skins/head-fit.ts) no scalp shows, in
//   any view (owner, 9 Dec: a sombrero sat halfway down the head in profile,
//   bare scalp between its narrow crown and its brim).

/** Longest wait for one picture: they take milliseconds, on any runner. */
const PICTURE_MS = 60_000;

/** The page's own wait for a picture (`open` adds it). */
type PictureWindow = Window & {
  pictureReady(im: HTMLImageElement, key: string): Promise<void>;
};

/** `cast` names the champions drawn; without it, the ones the run asks for. */
async function open(page: Page, cast?: "polished") {
  // A decode the browser never answers fails here by name. It used to hold
  // the test for its whole ten minutes, with no word of which picture (full
  // run 51648778574, once).
  await page.addInitScript((ms) => {
    (window as unknown as PictureWindow).pictureReady = (im, key) => {
      let timer = 0;
      const late = new Promise<never>((_, reject) => {
        timer = window.setTimeout(
          () => reject(new Error(`${key}: not decoded in ${ms} ms`)),
          ms,
        );
      });
      return Promise.race([im.decode(), late]).finally(() =>
        clearTimeout(timer),
      );
    };
  }, PICTURE_MS);
  await page.route("**/costume-fit-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/costume-fit-page");
  if (!cast) return showAskedCast(page);
  await page.evaluate(async (cast) => {
    Object.assign(window, { __redesign: cast });
    await import("/redesign.ts" as string);
  }, cast);
}

/**
 * How many edge pixels of each image are drawn, per side. Sent to the page
 * in batches: every costume's crops at once (a few thousand pictures) is
 * more than the browser's devtools pipe takes in one message, and the page
 * closes ("not enough capacity").
 */
async function edges(page: Page, items: { key: string; url: string }[]) {
  const out: Record<string, { l: number; r: number; t: number; b: number }> =
    {};
  for (let i = 0; i < items.length; i += 300)
    Object.assign(out, await edgeBatch(page, items.slice(i, i + 300)));
  return out;
}
const edgeBatch = (page: Page, items: { key: string; url: string }[]) =>
  page.evaluate(async (items) => {
    const out: Record<string, { l: number; r: number; t: number; b: number }> =
      {};
    const c = document.createElement("canvas");
    const g = c.getContext("2d", { willReadFrequently: true })!;
    for (const it of items) {
      const im = new Image();
      im.src = it.url;
      await (window as unknown as PictureWindow).pictureReady(im, it.key);
      const W = im.naturalWidth,
        H = im.naturalHeight;
      c.width = W;
      c.height = H;
      g.clearRect(0, 0, W, H);
      g.drawImage(im, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data;
      const e = { l: 0, r: 0, t: 0, b: 0 };
      for (let y = 0; y < H; y++) {
        if (d[y * W * 4 + 3] > 60) e.l++;
        if (d[(y * W + W - 1) * 4 + 3] > 60) e.r++;
      }
      for (let x = 0; x < W; x++) {
        if (d[x * 4 + 3] > 60) e.t++;
        if (d[((H - 1) * W + x) * 4 + 3] > 60) e.b++;
      }
      out[it.key] = e;
    }
    return out;
  }, items);

test("no costume is cut off by the crops play draws it from", async ({
  page,
}) => {
  test.setTimeout(600_000);
  await open(page);
  const art: { key: string; url: string; skin: string | null }[] =
    await page.evaluate(async () => {
      const { cropArt } = await import("/costume-audit.ts");
      return cropArt();
    });
  expect(art.filter((a) => a.skin).length).toBeGreaterThan(400);
  const e = await edges(page, art);
  const cut: string[] = [];
  for (const a of art) {
    if (!a.skin) continue;
    const base = e[a.key.split("~")[0]] ?? { l: 0, r: 0, t: 0, b: 0 };
    const mine = e[a.key];
    const sides = (["l", "r", "t", "b"] as const).filter(
      (s) => mine[s] - base[s] > 4,
    );
    if (sides.length) cut.push(`${a.key}: cut at ${sides.join(", ")}`);
  }
  expect(cut).toEqual([]);
});

// The same check for every champion's own art: a crop whose edge is drawn
// on cuts the picture off (Glacelle's left wing-flap and the tip of its body
// were cut this way in the lobby and in play). The boxes are measured from
// the drawings (animation/rig-bounds.ts, docs/rig-bounds.md).
test("no champion's own art is cut off by its crops", async ({ page }) => {
  test.setTimeout(300_000);
  await open(page);
  const art: { key: string; url: string }[] = await page.evaluate(async () => {
    const { championCrops } = await import("/costume-audit.ts");
    return championCrops();
  });
  expect(art.length).toBeGreaterThan(400);
  const e = await edges(page, art);
  const cut = art
    .map((a) => {
      const sides = (["l", "r", "t", "b"] as const).filter(
        (s) => e[a.key][s] > 4,
      );
      return sides.length ? `${a.key}: cut at ${sides.join(", ")}` : "";
    })
    .filter(Boolean);
  expect(cut).toEqual([]);
});

test("headwear sits clear of the eyes", async ({ page }) => {
  test.setTimeout(600_000);
  await open(page);
  const art: {
    skin: string;
    dir: string;
    eyes: string;
    baseOver: string[];
    wornOver: string[];
  }[] = await page.evaluate(async () => {
    const { eyeArt } = await import("/costume-audit.ts");
    return eyeArt();
  });
  const report = await page.evaluate(async (art) => {
    const S = 240;
    const c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    /** The pictures drawn on one canvas, as alpha. */
    const alpha = async (svgs: string[]) => {
      g.clearRect(0, 0, S, S);
      for (const svg of svgs) {
        const im = new Image();
        im.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(
            svg.replace("<svg", `<svg width="${S}" height="${S}"`),
          );
        await im.decode();
        g.drawImage(im, 0, 0, S, S);
      }
      const d = g.getImageData(0, 0, S, S).data;
      const a = new Uint8Array(S * S);
      for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
      return a;
    };
    const out: { skin: string; dir: string; top: number; all: number }[] = [];
    for (const r of art) {
      const eyes = await alpha([r.eyes]);
      const before = await alpha(r.baseOver);
      const after = await alpha(r.wornOver);
      let y0 = S,
        y1 = -1;
      eyes.forEach((v, i) => {
        if (v > 128) {
          y0 = Math.min(y0, Math.floor(i / S));
          y1 = Math.max(y1, Math.floor(i / S));
        }
      });
      // The top third of the eyes: where a hat's brim or a band would sit.
      const cut = y0 + (y1 - y0) / 3;
      let top = 0,
        topN = 0,
        all = 0,
        allN = 0;
      eyes.forEach((v, i) => {
        if (v <= 128) return;
        // Covered by the costume, and not already by the champion itself.
        const hit = after[i] > 160 && before[i] <= 160;
        allN++;
        if (hit) all++;
        if (Math.floor(i / S) <= cut) {
          topN++;
          if (hit) top++;
        }
      });
      out.push({
        skin: r.skin,
        dir: r.dir,
        top: +(top / Math.max(1, topN)).toFixed(3),
        all: +(all / Math.max(1, allN)).toFixed(3),
      });
    }
    return out;
  }, art);
  // Eyewear, worn over the eyes on purpose.
  const EYEWEAR = new Set([
    "halcyra-hero-squad", // Skysight: a targeting lens
    "mossloth-hon-viet", // Ông Đồ: round spectacles
    "mystowl-neon-campus", // Library Prefect: round glasses
  ]);
  expect(report.length).toBeGreaterThan(300);
  const low = report
    .filter((r) => !EYEWEAR.has(r.skin) && r.top > 0.1)
    .map(
      (r) =>
        `${r.skin} ${r.dir}: covers ${Math.round(r.top * 100)}% of the eyes' top`,
    );
  expect(low).toEqual([]);
});

// Headwear sits on the head from each champion's measured outline
// (head-shape.ts, drawn from by head-fit.ts). When a champion's head art
// changes, the table must be measured again
// (`npx tsx scripts/skins/measure-heads.ts`), or bands stop meeting the
// head's edges.
test("the head outline table matches each champion's art", async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  // The measurer is plain browser code; the build may name its inner
  // functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  const ids = Object.keys(CHARACTERS) as CharacterId[];
  const now = await page.evaluate(measureHeads, headShapeArt(ids));
  const table = CLASSIC ? HEAD_SHAPE : REDESIGN_HEAD_SHAPE;
  const off: string[] = [];
  for (const id of ids)
    for (const v of ["down", "left", "right", "up"] as const) {
      const was = table[id][v],
        is = now[`${id}/${v}`];
      const rows = was.rows.split(" ").map((p) => p.split(",").map(Number));
      const worst = Math.max(
        Math.abs(was.top - is.top),
        Math.abs(was.brow - is.brow),
        ...is.rows.map(([a, b], i) =>
          Math.max(Math.abs(a - rows[i][0]), Math.abs(b - rows[i][1])),
        ),
      );
      if (worst > 1) off.push(`${id} ${v}: ${worst} units off`);
    }
  expect(off).toEqual([]);
});

/**
 * Every hat the designs draw through hatOn, coneOn or fullHeadwear, in all four
 * views; those of `older` skins as before their tailored costumes.
 */
async function measureHats(page: Page, older: string[] = []) {
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  const art: HeadwearArt[] = await page.evaluate(async (older) => {
    const { hatArt } = await import("/costume-audit.ts");
    return hatArt(older);
  }, older);
  expect(new Set(art.map((a) => a.key.split("/")[0])).size).toBeGreaterThan(30);
  expect(art.length % 4).toBe(0);
  const fit: Awaited<ReturnType<typeof measureHeadwear>> = {};
  for (let i = 0; i < art.length; i += 24)
    Object.assign(
      fit,
      await page.evaluate(measureHeadwear, art.slice(i, i + 24)),
    );
  return { art, fit };
}

// A redesigned head is far deeper from the face to the back than today's, so
// a helmet drawn at today's width sits on its front like a cap. What covers
// a whole skull goes down the back of it in profile (full-headwear.ts).
test("a full helmet covers the back of a redesigned skull", async ({
  page,
}) => {
  test.setTimeout(600_000);
  await open(page, "polished");
  // The older drawings: the game wears tailored costumes in their place now.
  const deep = Object.entries(RACERS)
    .filter(([, racer]) => racer.head === "helmet")
    .map(([id]) => `${id}-grand-prix`);
  const { art, fit } = await measureHats(page, deep);
  const full = art.filter((a) => a.full && a.facing);
  const bad = full
    .filter((a) => fit[a.key].rear < 0.65)
    .map((a) => `${a.key}: covers ${fit[a.key].rear} of the skull's back`);
  expect(bad).toEqual([]);
  const drawn = new Set(full.map((a) => a.key.split("/")[0]));
  expect(deep.length).toBeGreaterThan(0);
  expect(deep.filter((skin) => !drawn.has(skin))).toEqual([]);
});

// A hat is worn (owner, 9 Dec). Measured from the pictures: the champion's
// own skull, the hat's marked pieces, and everything else drawn over the
// skull (ears, a crest). Bare skull above the brow with the hat below it in
// the same column is scalp showing above the brim; the first 3 units of the
// skull must be under the hat. A hat threaded on Duskveil's hood lets the
// hood's tip through: there only the hat's own height is judged.
test("a worn hat shows no scalp above its brim, in any view", async ({
  page,
}) => {
  test.setTimeout(600_000);
  await open(page);
  const { art, fit } = await measureHats(page);
  const bad: string[] = [];
  for (const a of art) {
    const f = fit[a.key];
    const scalp = a.through ? f.scalpIn : f.scalp;
    if (scalp > 6)
      bad.push(
        `${a.key}: ${scalp} units² of scalp above the brim, ${f.scalpWidth} wide at ${f.scalpAt}`,
      );
    if (!a.through && f.cap < 0.95)
      bad.push(`${a.key}: the hat covers only ${f.cap} of the skull's top`);
  }
  expect(bad).toEqual([]);
});
