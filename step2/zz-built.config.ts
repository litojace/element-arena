import { mergeConfig } from "vite";
import base from "./vite.config";
import { shopServer } from "./shop-server";
/** The dressing shop-server.ts adds to fake-api.ts as it is served, built in; the look comes from window.__shopAsk. */
async function dressing() {
  let text = "";
  const page = new Proxy({}, { get: (_t, name) => async (match: unknown, run: any) => {
    if (name !== "route" || !(match instanceof RegExp) || !match.source.includes("fake-api")) return;
    await run({ fetch: async () => ({ text: async () => "" }), fulfill: async (r: any) => (text = r.body) });
  } });
  await shopServer(page as any, { ask: 1 } as any);
  if (!text.includes('{"ask":1}')) throw new Error("shop-server.ts no longer adds the look where expected");
  return text.replace('{"ask":1}', "window.__shopAsk ?? {}");
}
const plugins = (base as any).plugins.flat().map((p: any) => ({ ...p, configurePreviewServer: p.configureServer }));
plugins.unshift({ name: "dressing", enforce: "post", async transform(code: string, id: string) {
  if (/harness\/fake-api\.ts$/.test(id)) return { code: code + "\n" + (await dressing()), map: null };
} });
export default mergeConfig({ ...(base as any), plugins }, {
  build: { outDir: process.env.OUT, emptyOutDir: true, reportCompressedSize: false, target: "es2022" },
  preview: { port: Number(process.env.VISUAL_PORT), strictPort: true },
});
