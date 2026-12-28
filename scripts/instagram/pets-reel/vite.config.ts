/** The film's page: the client's own drawing code, on its own small page. */
import { fileURLToPath } from "node:url";
import { createReadStream } from "node:fs";
import { defineConfig, type Plugin } from "vite";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
/** The fountain's water runs on a clock that starts at 0 in the game; the
 * opening shows the moments before the film's 0, so its loops must run on
 * smoothly below it too. At 0 and after, nothing changes. */
const fountainBeforeZero = {
  name: "fountain-before-zero",
  transform(code: string, id: string) {
    if (!id.includes("/plaza/plaza-fountain-water.ts")) return;
    let n = 0;
    const out = code.replace(/= (\(.*\)) % 1\b/g, (_, loop) => {
      n++;
      return `= ((k) => (k < 0 ? k + 1 : k))(${loop} % 1)`;
    });
    if (n !== 5) throw new Error(`fountain-before-zero: ${n} loops, not 5`);
    return out;
  },
};

/** Where large.mjs puts the Plaza painted large, and the page reads it. */
export const LARGE = here("../../../instagram-clips/pets-large");
/** How many of a picture's own px for one of the game's: the water's pieces. */
const WATER = 4;
/**
 * The game paints its Plaza once, about as large as a phone shows it: blown up
 * to this film's close views it is soft (owner, 28 Dec: "background reel pet
 * ko rõ nét"). So the film has the same painters paint it again, large
 * (large.mjs), by changing only their sizes, here and nowhere in the game.
 */
const paintLarge: Plugin = {
  name: "paint-large",
  configureServer(server) {
    server.middlewares.use("/plaza-large", (req, res) => {
      const name = (req.url ?? "").replace(/^\/|\?.*$/g, "");
      if (!/^[\w-]+\.png$/.test(name)) return void res.writeHead(404).end();
      createReadStream(`${LARGE}/${name}`)
        .on("error", () => res.writeHead(404).end())
        .pipe(res);
    });
  },
  transform(code, id) {
    const swap = (from: string, to: string) => {
      if (code.split(from).length !== 2)
        throw new Error(`paint-large: "${from}" isn't once in ${id}`);
      code = code.replace(from, () => to);
    };
    const file = id.replace(/\?.*/, "");
    if (file.endsWith("/hub-art/gfx.ts")) swap("const R = 2;", "const R = 8;");
    else if (file.endsWith("/hub-art/gfx-animals.ts"))
      swap("RES = 3", "RES = 8");
    else if (file.endsWith("/courts/kit.ts")) {
      // Texels as fine as the picture, and only where it looks.
      swap("export function texture(", "function wholeTexture(");
      code += `
export function texture(c, x0, y0, w, h, cell, color) {
  const v = globalThis.paintLargeView;
  if (!v) return wholeTexture(c, x0, y0, w, h, cell, color);
  const l = Math.max(x0, v.x0), t = Math.max(y0, v.y0),
    r = Math.min(x0 + w, v.x1), b = Math.min(y0 + h, v.y1);
  if (r <= l || b <= t) return;
  wholeTexture(c, l, t, r - l, b - t, cell > 2 ? 2 : 1 / v.scale, color);
}
`;
    } else if (file.endsWith("/water/sheets.ts"))
      code += `
for (const [name, s] of Object.entries(SHEETS))
  if (!name.startsWith("glint")) (s.w *= ${WATER}), (s.h *= ${WATER});
`;
    else if (file.endsWith("/water/water-pictures.ts"))
      swap(
        "FILES[`./painted/water-${name}.webp`]",
        "`/plaza-large/water-${name}.png`",
      );
    else return;
    return code;
  },
};
export default defineConfig({
  plugins: [fountainBeforeZero, paintLarge],
  root: here("./page"),
  publicDir: here("../../../apps/client/public"),
  server: {
    port: 4189,
    strictPort: true,
    fs: { allow: [here("../../..")] },
    // Files change while a render runs: never reload the page under it.
    hmr: false,
    watch: null,
  },
  logLevel: "warn",
});
