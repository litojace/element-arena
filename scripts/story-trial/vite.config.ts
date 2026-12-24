/** Trial only: the game's own client, from source, against serve.ts. */
import { defineConfig, mergeConfig, type UserConfig } from "vite";
import client from "../../apps/client/vite.config";

export default defineConfig((env) => {
  const offset = Number(process.env.OFFSET ?? 0);
  const game = `http://127.0.0.1:${3001 + offset}`;
  const own = (client as (e: typeof env) => UserConfig)(env);
  return mergeConfig(own, {
    root: "apps/client",
    cacheDir: `../../node_modules/.vite-story-trial${offset || ""}`,
    server: {
      port: 4291 + offset,
      strictPort: true,
      host: "127.0.0.1",
      hmr: false,
      proxy: { "/socket.io": { target: game, ws: true }, "/api": game },
    },
  });
});
