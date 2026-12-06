/**
 * DEMO ONLY: champion and pet art at three outline weights, side by side
 * (1.0 today, 0.85, 0.7), drawn from the game's own art functions.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { petSvg } from "../../apps/client/src/pets/pet-art";
import { setOutlineScale } from "../../apps/client/src/outline-demo";
import { PET_SKINS } from "../../packages/shared/src/pets";

const OUT = "pr-shots/outline-demo";
const LEVELS = [1, 0.85, 0.7];
const CHAMPS: CharacterId[] = [
  "voltkit",
  "terradon",
  "lumoth",
  "astrabun",
  "shadopus",
  "duskveil",
];
const PETS = ["sproutling", "quillpup", "shellkin"].map((sp) =>
  PET_SKINS.find((s) => s.species === sp)!,
);

function art(k: number) {
  setOutlineScale(k);
  const champs = CHAMPS.map((id) => ({
    name: id,
    svg: creatureSvg(id, "down"),
  }));
  const pets = PETS.map((s) => ({
    name: s.species,
    svg: petSvg(s, {
      scope: `demo-${s.species}-${Math.round(k * 100)}`,
      shadow: true,
    }),
  }));
  setOutlineScale(1);
  return [...champs, ...pets];
}

function page(cell: number, rows: string[], bg: string, title: string) {
  const cols = LEVELS.map((k) => art(k));
  const head = LEVELS.map(
    (k) =>
      `<div class="h">${k === 1 ? "1.0 (now)" : k === 0.85 ? "0.85 (slightly thinner)" : "0.7 (thinner)"}</div>`,
  ).join("");
  const body = cols[0]
    .map((_, i) =>
      rows.includes(cols[0][i].name)
        ? `<div class="n">${cols[0][i].name}</div>` +
          cols.map((c) => `<div class="c">${c[i].svg}</div>`).join("")
        : "",
    )
    .join("");
  return `<!doctype html><html><head><style>
  body{margin:0;background:${bg};font:600 15px system-ui,sans-serif;color:${bg.startsWith("#e") || bg.startsWith("#b") ? "#1b1636" : "#f4ecd8"}}
  h1{font-size:18px;margin:12px 16px}
  .g{display:grid;grid-template-columns:110px repeat(3,${cell}px);gap:6px 18px;padding:0 16px 16px;align-items:center}
  .h{text-align:center}.n{text-align:right;opacity:.85}
  .c{width:${cell}px;height:${cell}px;display:grid;place-items:center;background:rgba(255,255,255,.05);border-radius:8px}
  .c svg{width:100%;height:100%}
  </style></head><body><h1>${title}</h1><div class="g"><div></div>${head}${body}</div></body></html>`;
}

test.beforeAll(() => mkdirSync(OUT, { recursive: true }));

test("a: Shop / preview size", async ({ browser }) => {
  for (const [bg, tag] of [
    ["#2a2340", "dark"],
    ["#e9dfc6", "light"],
  ] as const) {
    const ctx = await browser.newContext({
      viewport: { width: 860, height: 600 },
      deviceScaleFactor: 2,
    });
    const p = await ctx.newPage();
    await p.setContent(
      page(
        170,
        [...CHAMPS, ...PETS.map((s) => s.species)],
        bg,
        `Outline weight: Shop/preview size (170 px), ${tag} backdrop`,
      ),
    );
    await p.screenshot({ path: `${OUT}/a-preview-${tag}.png`, fullPage: true });
    await ctx.close();
  }
});

test("a2: battle size (64 px) on dark and light courts", async ({
  browser,
}) => {
  for (const [bg, tag] of [
    ["#1d2a3a", "dark"],
    ["#b9c98f", "grass"],
  ] as const) {
    const ctx = await browser.newContext({
      viewport: { width: 520, height: 400 },
      deviceScaleFactor: 2,
    });
    const p = await ctx.newPage();
    await p.setContent(
      page(
        64,
        [...CHAMPS, ...PETS.map((s) => s.species)],
        bg,
        `Battle size (64 px), ${tag}`,
      ),
    );
    await p.screenshot({
      path: `${OUT}/a-battle-size-${tag}.png`,
      fullPage: true,
    });
    await ctx.close();
  }
});

test("c: zoomed crop at DPR 3", async ({ browser }) => {
  // Head and shoulders, cropped by viewBox: lines as a phone's screen draws them.
  const crops = (k: number) => {
    setOutlineScale(k);
    const out = [
      creatureSvg("voltkit", "down", undefined, "50 38 100 100"),
      creatureSvg("shadopus", "down", undefined, "50 38 100 100"),
      creatureSvg("terradon", "down", undefined, "50 38 100 100"),
      petSvg(PETS[0], { scope: `z${k * 100}` }).replace(
        'viewBox="0 0 100 100"',
        'viewBox="22 36 56 56"',
      ),
      petSvg(PETS[1], { scope: `y${k * 100}` }).replace(
        'viewBox="0 0 100 100"',
        'viewBox="22 30 56 56"',
      ),
    ];
    setOutlineScale(1);
    return out;
  };
  const cols = LEVELS.map(crops);
  const names = ["voltkit", "shadopus", "terradon", "sproutling", "quillpup"];
  const html = `<!doctype html><html><head><style>
  body{margin:0;background:#2a2340;font:600 15px system-ui,sans-serif;color:#f4ecd8}
  h1{font-size:18px;margin:12px 16px}
  .g{display:grid;grid-template-columns:90px repeat(3,180px);gap:8px 14px;padding:0 16px 16px;align-items:center}
  .h{text-align:center}.n{text-align:right;opacity:.85}
  .c{width:180px;height:180px;background:rgba(255,255,255,.06);border-radius:8px;overflow:hidden}
  .c svg{width:100%;height:100%}
  </style></head><body><h1>Zoomed crop, DPR 3</h1><div class="g"><div></div>${LEVELS.map(
    (k) => `<div class="h">${k === 1 ? "1.0 (now)" : k}</div>`,
  ).join("")}${names
    .map(
      (n, i) =>
        `<div class="n">${n}</div>` +
        cols.map((c) => `<div class="c">${c[i]}</div>`).join(""),
    )
    .join("")}</div></body></html>`;
  const ctx = await browser.newContext({
    viewport: { width: 700, height: 500 },
    deviceScaleFactor: 3,
  });
  const p = await ctx.newPage();
  await p.setContent(html);
  await p.screenshot({ path: `${OUT}/c-zoom-dpr3.png`, fullPage: true });
  await ctx.close();
});
