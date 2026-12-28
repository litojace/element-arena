/** The film's page: the client's own drawing code, on its own small page. */
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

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
export default defineConfig({
  plugins: [fountainBeforeZero],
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
