// The visual harness's page with the real network (net.ts) in place of its
// stand-ins, and the clip's own server behind it.
import { fileURLToPath } from "node:url";
import { defineConfig, mergeConfig } from "vite";
import visual from "../../tests/visual/vite.config";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const net = here("./net.ts");
const base = visual as any;
export default defineConfig({
  ...mergeConfig(
    {
      ...base,
      resolve: {
        alias: [
          { find: "socket.io-client", replacement: net },
          { find: "@supabase/supabase-js", replacement: net },
          { find: "virtual:pwa-register", replacement: net },
          base.resolve.alias.at(-1),
        ],
      },
    },
    {
      server: {
        port: Number(process.env.CLIP_PORT),
        // A file changed meanwhile must not reload the pages being filmed.
        hmr: false,
        watch: null,
        proxy: {
          "/socket.io": {
            target: `http://127.0.0.1:${process.env.CLIP_SERVER_PORT}`,
            ws: true,
          },
        },
      },
      cacheDir: here("../../node_modules/.vite-plaza-party-clip"),
    },
  ),
  plugins: [
    ...base.plugins,
    {
      name: "clip-entry",
      transformIndexHtml: {
        order: "pre",
        handler: (html: string) =>
          html.replace(
            /src="[^"]*entry\.ts"/,
            `src="/@fs${here("./entry.ts")}"`,
          ),
      },
    },
  ],
});
