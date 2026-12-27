// Paint the Keepers' art and save it (playwright.config.ts here says how to
// run it). The painting is the raids' own (boss-*-rig.ts), run in the visual
// harness's page; this saves each canvas as painted/<keeper>-<n>.webp and
// the numbers that go with them as painted/<keeper>.json. pack.py then packs
// the files smaller, every pixel kept.
import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  KEEPER_ART,
  KEEPER_ART_IDS,
} from "../../apps/client/src/story/keeper-art/keeper-art-table";
import {
  CLIENT_DIR,
  PACK,
  PAINTED_DIR,
  inputsHash,
  inputsNote,
} from "./inputs.mjs";

/** WebP quality: 1 keeps every pixel (less blurs the pen's edges). */
const QUALITY = 1;
const only = process.env.KEEPERS?.split(",").filter(Boolean) ?? [];

for (const id of KEEPER_ART_IDS)
  test(`paint ${id}`, async ({ page }) => {
    test.skip(only.length > 0 && !only.includes(id), "not asked for");
    const { boss, key, rig, paint } = KEEPER_ART[id];
    await page.goto("/");
    const { pictures, record } = await page.evaluate(
      async ({ src, boss, key, rig, paint: [name, ...of], quality }) => {
        const load = (file: string) =>
          import(/* @vite-ignore */ `/@fs${src}${file}.ts`);
        const [painter, held, { recordOf }, cast] = await Promise.all([
          load(rig),
          load("boss-prepaint"),
          load("story/keeper-art/art-record"),
          load("boss-redesign/registry"),
        ]);
        cast.useBossRedesign(boss, null); // The shipped art is the classic's.
        held.forgetPrepainted();
        painter[name](...of);
        const art = held.takePrepainted(key, () => {
          throw new Error(`${rig}'s ${name} held nothing under "${key}"`);
        });
        const { record, canvases } = recordOf(art);
        const pictures = canvases.map((canvas: HTMLCanvasElement) => {
          const data = canvas.toDataURL("image/webp", quality);
          if (!data.startsWith("data:image/webp;base64,"))
            throw new Error(
              `can't write a ${canvas.width}×${canvas.height} canvas as WebP`,
            );
          return data.slice(data.indexOf(",") + 1);
        });
        return { record, pictures };
      },
      { src: CLIENT_DIR, boss, key, rig, paint, quality: QUALITY },
    );
    mkdirSync(PAINTED_DIR, { recursive: true });
    pictures.forEach((bytes: string, i: number) =>
      writeFileSync(
        `${PAINTED_DIR}${id}-${i}.webp`,
        Buffer.from(bytes, "base64"),
      ),
    );
    writeFileSync(
      `${PAINTED_DIR}${id}.json`,
      JSON.stringify({ pictures: pictures.length, record }) + "\n",
    );
    writeFileSync(
      inputsNote(id),
      JSON.stringify({ inputs: inputsHash(id, rig) }) + "\n",
    );
    // About 20 s for the biggest: synchronous, nothing else runs meanwhile.
    execFileSync("python3", [PACK, id], { stdio: "inherit" });
  });
