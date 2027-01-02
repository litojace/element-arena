// The real client with its network packages swapped for in-page stand-ins
// (see harness/). Used only by the visual checks.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { castGuard, VISUAL_CAST } from "./cast-guard";
import { standInSongs } from "./song-stand-in";

/** Two checkouts may share one node_modules, each with its own harness on its
 *  own port: each keeps its own pre-bundled packages, or the second server's
 *  start takes Phaser away from a page the first is showing ("504 Outdated
 *  Optimize Dep"), and a comic goes on without its cast. */
const port = Number(process.env.VISUAL_PORT) || 4179;

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: here("./harness"),
  cacheDir: here(`../../node_modules/.vite/visual-${port}`),
  publicDir: here("../../apps/client/public"),
  resolve: {
    alias: [
      { find: "socket.io-client", replacement: here("./harness/stubs.ts") },
      {
        find: "@supabase/supabase-js",
        replacement: here("./harness/stubs.ts"),
      },
      { find: "virtual:pwa-register", replacement: here("./harness/stubs.ts") },
      // The client's GPU probe (see the fake for why).
      {
        find: /^\.\.?\/gpu-check$/,
        replacement: here("./harness/gpu-check-fake.ts"),
      },
    ],
  },
  define: {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify("http://offline"),
    "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify("offline"),
    "import.meta.env.VITE_SERVER_URL": JSON.stringify(""),
    "import.meta.env.VITE_SITE_URL": JSON.stringify(""),
    // Whose drawings every page shows (harness/redesign.ts): a server started
    // with VISUAL_CAST=classic serves version 1's champions, on its own port.
    "import.meta.env.VITE_VISUAL_CAST": JSON.stringify(VISUAL_CAST),
    // The pets' drawings, the same way (harness/pet-redesign.ts):
    // VISUAL_PET_CAST=new shows them all in their 2.0 bodies.
    "import.meta.env.VITE_VISUAL_PET_CAST": JSON.stringify(
      process.env.VISUAL_PET_CAST ?? "",
    ),
    // Only a page standing in for the Android app shows Google's button.
    "import.meta.env.VITE_GOOGLE_CLIENT_ID": JSON.stringify(
      "test.apps.googleusercontent.com",
    ),
  },
  server: {
    port,
    strictPort: true,
    fs: { allow: [here("../..")] },
  },
  logLevel: "warn",
  plugins: [
    standInSongs(),
    ...(VISUAL_CAST ? [castGuard(VISUAL_CAST)] : []),
    {
      // index.html names the boot screen's sky as the game's page does
      // (/src/…), from the client's folder.
      name: "boot-sky-pictures",
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          req.url = req.url?.replace(
            /^\/src\/(?=welcome-deck\/painted\/)/,
            `/@fs${here("../../apps/client/src/")}`,
          );
          next();
        });
      },
    },
    {
      // Pictures the game server serves by id (docs/hidden-picks.md,
      // "Avatars"): any player's avatar is the default one here, and a
      // player's own picture is a plain pink disc. Tests that care route
      // these themselves (page.route wins over this).
      name: "fake-avatar-pictures",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url ?? "";
          if (url.startsWith("/api/avatar/of/")) {
            res.statusCode = 302;
            res.setHeader("Location", "/assets/avatars/ea-avatar-053.webp");
            return res.end();
          }
          if (url.startsWith("/api/avatar-photo/")) {
            res.statusCode = 302;
            res.setHeader("Location", "/assets/avatars/ea-avatar-066.webp");
            return res.end();
          }
          next();
        });
      },
    },
  ],
});
