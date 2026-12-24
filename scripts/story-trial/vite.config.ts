/** Trial only: the game's own client, from source, against serve.ts. */
import { defineConfig, mergeConfig, type UserConfig } from "vite";
import client from "../../apps/client/vite.config";

export default defineConfig((env) => {
  const own = (client as (e: typeof env) => UserConfig)(env);
  return mergeConfig(own, {
    root: "apps/client",
    cacheDir: "../../node_modules/.vite-story-trial",
    server: { port: 4291, strictPort: true, host: "127.0.0.1", hmr: false },
  });
});
