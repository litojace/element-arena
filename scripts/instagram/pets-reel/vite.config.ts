/** The film's page: the client's own drawing code, on its own small page. */
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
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
