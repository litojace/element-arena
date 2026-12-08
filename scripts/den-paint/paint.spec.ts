// Paint every den and save it (playwright.config.ts here says how to run
// it). The painting itself is the client's own code (lobby-dens/
// paint-build.ts), run in the visual harness's page; this saves what it
// made: each picture as WebP in painted/<den>/ (named den-<den>-NN.webp: the
// service worker keeps the dens' pictures by that name, sw.ts), and the den's markup in
// painted/<den>.ts with the pictures' addresses filled in by Vite.
import { test, expect } from "@playwright/test";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import { DENS_DIR, PAINTED_DIR, inputsHash } from "./inputs.mjs";

/** WebP quality: soft textures and thin warm lines, no visible loss. */
const QUALITY = 0.9;
const wanted = process.env.DENS
  ? DEN_IDS.filter((id) => process.env.DENS!.split(",").includes(id))
  : DEN_IDS;

const moduleOf = (id: string, markup: string) =>
  `// Made by scripts/den-paint (docs/lobby-dens.md, "Painted when the game is
// built"). Don't edit: change the den's drawing or painter and run it again.
const pictures = import.meta.glob<string>("./${id}/den-${id}-*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const markup: string =
  ${JSON.stringify(markup)};
export default markup.replace(
  /\\{\\{(\\d+)\\}\\}/g,
  (_, n: string) => pictures[\`./${id}/den-${id}-\${n}.webp\`],
);
`;

for (const id of wanted)
  test(`paint ${id}`, async ({ page }) => {
    await page.goto("/");
    const made = await page.evaluate(
      async ({ id, src, quality }) => {
        const { paintDen } = await import(
          /* @vite-ignore */ `/@fs${src}paint-build.ts`
        );
        const art: string = await paintDen(id);
        const urls = [
          ...new Set(
            [...art.matchAll(/href="(blob:[^"]+)"/g)].map((m) => m[1]),
          ),
        ];
        const pictures: string[] = [];
        const numberOf = new Map<string, number>();
        let markup = art;
        for (const url of urls) {
          const bitmap = await createImageBitmap(
            await (await fetch(url)).blob(),
          );
          const canvas = document.createElement("canvas");
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
          const data = canvas.toDataURL("image/webp", quality);
          if (!data.startsWith("data:image/webp;base64,"))
            throw new Error("This browser can't write WebP");
          const bytes = data.slice(data.indexOf(",") + 1);
          // The same picture twice (two equal flags) is saved once.
          let n = numberOf.get(bytes);
          if (n === undefined) {
            n = pictures.push(bytes) - 1;
            numberOf.set(bytes, n);
          }
          markup = markup.split(url).join(`{{${String(n).padStart(2, "0")}}}`);
        }
        return { markup, pictures };
      },
      { id, src: DENS_DIR, quality: QUALITY },
    );
    expect(made.pictures.length, `${id}: nothing painted`).toBeGreaterThan(5);
    expect(made.markup).not.toContain("blob:");
    // Every prop marked to be painted was (a failed one stays in ink).
    expect(made.markup).not.toMatch(
      /<g data-bake="[\w-]+" data-dense="[\d.]+">(?!<image )/,
    );
    expect(made.markup).not.toContain("data-fallback=");
    rmSync(PAINTED_DIR + id, { recursive: true, force: true });
    mkdirSync(PAINTED_DIR + id, { recursive: true });
    made.pictures.forEach((bytes, n) =>
      writeFileSync(
        `${PAINTED_DIR}${id}/den-${id}-${String(n).padStart(2, "0")}.webp`,
        Buffer.from(bytes, "base64"),
      ),
    );
    writeFileSync(
      `${PAINTED_DIR}${id}.ts`,
      await format(moduleOf(id, made.markup), { parser: "typescript" }),
    );
  });

test("the pictures' inputs are noted", () => {
  // Only a run that painted every den vouches for all of them.
  const painted = readdirSync(PAINTED_DIR).filter((f) => f.endsWith(".ts"));
  for (const id of DEN_IDS) expect(painted).toContain(`${id}.ts`);
  if (wanted.length === DEN_IDS.length)
    writeFileSync(
      PAINTED_DIR + "inputs.json",
      JSON.stringify({ inputs: inputsHash() }, null, 2) + "\n",
    );
});
