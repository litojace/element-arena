import { expect, test } from "@playwright/test";
import { showAskedCast } from "./cast";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Goldmend pieces on or beside the head are never drawn under another part
 * and never over the eyes (CLAUDE.md's halo rule; lead, 14 Dec):
 *  - Auralynx's gold-set ear-tip crystals and its crystal star crown (the
 *    owner's pick, 14 Dec): clear of the eyes, and no part drawn after
 *    theirs covers them, in every view that shows them;
 *  - Pyranda's tail candle stands clear of its face, its sweat drop and
 *    the chestnut in its paw, in every view.
 * Measured in pixels: the piece alone against the other layers where both
 * are solid, at Stages II and III.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

/** The front's drawing order (creature-design.ts, creatureSvg). */
const FRONT = [
  "tail",
  "wings",
  "backpiece",
  "legL",
  "legR",
  "body",
  "armL",
  "armR",
  "earFar",
  "head",
  "ears",
  "eyes",
  "flame",
  "hat",
  "scarf",
];

const CASES = [
  {
    key: "auralynx ear crystals",
    id: "auralynx",
    piece: '[data-gm="crystal-set"]',
    layers: ["ears", "earFar"],
    clearOf: ["eyes"],
    uncovered: true,
    dirs: ["down", "left", "right", "up"],
  },
  {
    key: "auralynx star crown",
    id: "auralynx",
    piece: "[data-goldmend-crown]",
    layers: ["flame"],
    clearOf: ["eyes"],
    uncovered: true,
    // On the forehead: not seen from behind.
    dirs: ["down", "left", "right"],
  },
  {
    key: "pyranda candle",
    id: "pyranda",
    piece: "[data-gm-candle]",
    layers: ["tail"],
    clearOf: ["earFar", "head", "ears", "eyes", "flame", "hat", "armR"],
    uncovered: false,
    dirs: ["down", "left", "right", "up"],
  },
  // A head halo never touches an ear, horn tuft or crest, so none of them
  // reads as covering it (CLAUDE.md, owner 14 Dec; LEAD's review, 15 Dec:
  // Astrabun's ring ran into both ears), and nothing is drawn over it.
  ...[
    "lumoth",
    "pyranda",
    "wombolder",
    "shadopus",
    "mossloth",
    "glacelle",
    "mystowl",
  ].map((id) => ({
    key: `${id} halo`,
    id,
    piece: "[data-halo]",
    layers: ["flame", "hat"],
    clearOf: [] as string[],
    uncovered: true,
    dirs: ["down", "left", "right", "up"],
  })),
  // Goldmend's own head pieces (owner, 15 Dec): clear of the eyes, and no
  // part drawn after them covers them, in every view.
  ...(
    [
      ["voltkit", "bolt-circlet"],
      ["coilemur", "orbit-sigil"],
      ["halcyra", "feather-circlet"],
      ["tidefin", "fount-circlet", ["down", "up"]],
    ] as const
  ).map(([id, name, dirs]) => ({
    key: `${id} ${name}`,
    id,
    piece: `[data-gm-piece="${name}"]`,
    layers: ["flame"],
    clearOf: ["eyes"],
    uncovered: true,
    dirs: dirs ?? ["down", "left", "right", "up"],
  })),
  // In profile Tidefin's near gill fronds grow from the side of its head
  // over its circlet's band (profileFaceOrder), as hair over a headband:
  // there the circlet only keeps clear of the eyes.
  {
    key: "tidefin fount-circlet profile",
    id: "tidefin",
    piece: '[data-gm-piece="fount-circlet"]',
    layers: ["flame"],
    clearOf: ["eyes"],
    uncovered: false,
    dirs: ["left", "right"],
  },
  // A ring that sits between horn tufts (Mystowl's) keeps clear of them from
  // the front and behind, so their ends never seem tucked under an ear.
  ...["mystowl"].map((id) => ({
    key: `${id} halo between the ears`,
    id,
    piece: "[data-halo]",
    bare: true,
    layers: ["flame", "hat"],
    clearOf: ["ears", "earFar"],
    uncovered: true,
    dirs: ["down", "up"],
  })),
];

test("Goldmend pieces on and beside the head stay clear of it", async ({
  page,
}) => {
  test.setTimeout(480_000);
  await page.route("**/clear-of-head-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/clear-of-head-page");
  await showAskedCast(page);
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  const found: { key: string; piece: number; overlap: number }[] =
    await page.evaluate(
      async ({ root, cases, front }) => {
        const cd = await import(
          `/@fs${root}/apps/client/src/creature-design.ts`
        );
        const { profilePartOrder } = await import(
          `/@fs${root}/apps/client/src/creature-profile.ts`
        );
        const VIEW = "-70 -60 340 270";
        const S = 2,
          W = 340 * S,
          H = 270 * S;
        // Everything but the piece is hidden; a clip's own shape is not, or
        // it would clip the piece away.
        // `bare`: the piece without its glow (a lit piece's soft light,
        // drawn solid here, is additive light in the game, not a cover).
        const solid = async (svg: string, only?: string, bare = false) => {
          const glow = bare
            ? `${only} .lume,${only} .lume *{visibility:hidden}`
            : "";
          const shown = only
            ? svg.replace(
                /<svg\b[^>]*>/,
                (open) =>
                  `${open}<style>*{visibility:hidden}clipPath *{visibility:visible}${only},${only} *{visibility:visible}${glow}</style>`,
              )
            : svg;
          const img = new Image();
          img.src =
            "data:image/svg+xml;charset=utf-8," + encodeURIComponent(shown);
          await img.decode();
          const c = new OffscreenCanvas(W, H);
          const g = c.getContext("2d")!;
          g.drawImage(img, 0, 0, W, H);
          const d = g.getImageData(0, 0, W, H).data;
          const out = new Uint8Array(W * H);
          for (let i = 0; i < W * H; i++) out[i] = d[i * 4 + 3] > 128 ? 1 : 0;
          return out;
        };
        const out: { key: string; piece: number; overlap: number }[] = [];
        for (const c of cases)
          for (const dir of c.dirs)
            for (const stage of [2, 3]) {
              const look = { skin: `${c.id}-goldmend`, stage };
              const draw = cd.creatureSvgRenderer(c.id, dir, "normal", look);
              const order: string[] =
                dir === "down" ? front : profilePartOrder(dir, c.id);
              const piece = new Uint8Array(W * H);
              for (const layer of c.layers) {
                const p = await solid(draw(layer, VIEW), c.piece, !!c.bare);
                for (let i = 0; i < W * H; i++) piece[i] |= p[i];
              }
              // What it must keep clear of, and (for a piece on the head)
              // every part drawn after its own layer.
              const after = c.uncovered
                ? order.slice(
                    Math.max(...c.layers.map((l) => order.indexOf(l))) + 1,
                  )
                : [];
              const others = new Uint8Array(W * H);
              for (const part of new Set([...c.clearOf, ...after])) {
                if (c.layers.includes(part)) continue;
                const p = await solid(draw(part, VIEW));
                for (let i = 0; i < W * H; i++) others[i] |= p[i];
              }
              let n = 0,
                overlap = 0;
              for (let i = 0; i < W * H; i++) {
                n += piece[i];
                overlap += piece[i] & others[i];
              }
              out.push({ key: `${c.key} ${dir} ${stage}`, piece: n, overlap });
            }
        return out;
      },
      { root: ROOT, cases: CASES, front: FRONT },
    );
  expect(found.length).toBe(2 * (4 + 3 + 4 + 7 * 4 + 4 * 4 + 1 * 2));
  // Every case that fails, at once (a failing expect stops at the first).
  const bad = found.filter((f) => f.overlap > 4 || f.piece <= 200);
  if (bad.length) console.log(JSON.stringify(bad));
  for (const f of found) {
    // The piece is there to measure...
    expect(f.piece, `${f.key}: piece drawn`).toBeGreaterThan(200);
    // ...and nothing it must keep clear of is over it (a few anti-aliased
    // edge pixels).
    expect(f.overlap, `${f.key}: covered or over the eyes`).toBeLessThanOrEqual(
      4,
    );
  }
});
