// Paint every den and save it (playwright.config.ts here says how to run
// it). The painting itself is the client's own code (lobby-dens/
// paint-build.ts), run in the visual harness's page; this saves what it
// made: each picture as WebP in painted/<den>/ (named den-<den>-NN.webp: the
// service worker keeps the dens' pictures by that name, sw.ts), the den's
// markup in painted/<den>.ts with the pictures' addresses filled in by Vite,
// and the den's thumbnail, den-<den>-thumb.webp (THUMB, below).
import { test, expect } from "@playwright/test";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import { DENS_DIR, PAINTED_DIR, inputsHash } from "./inputs.mjs";

/** WebP quality: soft textures and thin warm lines, no visible loss. */
const QUALITY = 0.9;
/**
 * Each den's thumbnail (the den picker's tiles and its purchase
 * confirmation, lobby-den-picker.ts): the whole den, still, as one small
 * picture at the box's own 20:9. A tile is 150 to 320 px wide, so this
 * holds a 2x phone's and most of a 3x one's. The picker used to draw every
 * den whole in every tile (eight drawings, 2,300 elements and every den's
 * pictures decoded), which held a frame for 290 to 630 ms at a quarter of
 * a desktop's speed as it opened (owner, 10 Dec: the den stuttered when
 * the sofa was tapped).
 */
const THUMB = { w: 640, h: 288, quality: 0.86 };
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
  /\\{\\{([\\w-]+)\\}\\}/g,
  (_, name: string) => pictures[\`./${id}/den-${id}-\${name}.webp\`],
);
`;

for (const id of wanted)
  test(`paint ${id}`, async ({ page }) => {
    await page.goto("/");
    const made = await page.evaluate(
      async ({ id, src, quality, thumb }) => {
        const { paintDen } = await import(
          /* @vite-ignore */ `/@fs${src}paint-build.ts`
        );
        const {
          art,
          pictures: urls,
          models,
        } = (await paintDen(id)) as {
          art: string;
          pictures: string[];
          models: Record<string, string>;
        };
        const pictures: string[] = [];
        const numberOf = new Map<string, number>();
        let markup = art;
        // A modeled den's pictures are saved already, under their own names.
        for (const [name, url] of Object.entries(models))
          markup = markup.split(`"${url}"`).join(`"{{${name}}}"`);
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
        // The den as the Lobby draws it, still, in a box of the thumbnail's
        // size, for its picture (below): while the painted pictures' own
        // addresses still hold.
        const box = document.createElement("div");
        box.id = "den-thumb-bake";
        box.className = "den-art is-still";
        box.style.cssText = `position:fixed;inset:0 auto auto 0;width:${thumb.w}px;height:${thumb.h}px;z-index:2147483647`;
        // The moving pieces' plane at the drawing's scale (index.ts
        // scaleWith does this in the game).
        box.style.setProperty(
          "--k",
          String(Math.max(thumb.w / 1600, thumb.h / 720)),
        );
        box.innerHTML = art;
        document.body.append(box);
        await Promise.all(
          [...urls, ...Object.values(models)].map((url) => {
            const picture = new Image();
            picture.src = url;
            return picture.decode();
          }),
        );
        return { markup, pictures, models: Object.keys(models) };
      },
      { id, src: DENS_DIR, quality: QUALITY, thumb: THUMB },
    );
    // The theme's own styles colour the drawing (lobby-dens.css): in, once
    // the box has its field.
    const box = page.locator("#den-thumb-bake");
    await expect
      .poll(() =>
        box.evaluate((el) => {
          const svg = el.querySelector("svg");
          return (
            !!svg &&
            getComputedStyle(el).position === "fixed" &&
            getComputedStyle(svg).position === "absolute" &&
            Math.round(svg.getBoundingClientRect().width)
          );
        }),
      )
      .toBe(THUMB.w);
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => done(0))),
    );
    const shot = await box.screenshot({ type: "png", animations: "disabled" });
    const thumb = await page.evaluate(
      async ({ png, w, h, quality }) => {
        const bitmap = await createImageBitmap(
          await (await fetch(`data:image/png;base64,${png}`)).blob(),
        );
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
        document.getElementById("den-thumb-bake")?.remove();
        const data = canvas.toDataURL("image/webp", quality);
        return data.slice(data.indexOf(",") + 1);
      },
      { png: shot.toString("base64"), ...THUMB },
    );
    // A modeled den's pictures are counted by name, below.
    if (!made.models.length)
      expect(made.pictures.length, `${id}: nothing painted`).toBeGreaterThan(5);
    // Every picture modeled for it is shown (a renamed slot would be bare).
    for (const name of made.models)
      expect(made.markup).toContain(`{{${name}}}`);
    expect(made.markup).not.toContain("blob:");
    // Every prop marked to be painted was (a failed one stays in ink).
    expect(made.markup).not.toMatch(
      /<g data-bake="[\w-]+" data-dense="[\d.]+">(?!<image )/,
    );
    expect(made.markup).not.toContain("data-fallback=");
    mkdirSync(PAINTED_DIR + id, { recursive: true });
    // Only what this script made before: a modeled den's pictures stay.
    for (const file of readdirSync(PAINTED_DIR + id))
      if (/-(\d\d|thumb)\.webp$/.test(file))
        rmSync(`${PAINTED_DIR}${id}/${file}`);
    made.pictures.forEach((bytes, n) =>
      writeFileSync(
        `${PAINTED_DIR}${id}/den-${id}-${String(n).padStart(2, "0")}.webp`,
        Buffer.from(bytes, "base64"),
      ),
    );
    writeFileSync(
      `${PAINTED_DIR}${id}/den-${id}-thumb.webp`,
      Buffer.from(thumb, "base64"),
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
