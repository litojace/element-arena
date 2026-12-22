import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
test("layers", async ({ browser }) => {
  const { context, page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS });
  await page.waitForTimeout(3000);
  const cdp = await context.newCDPSession(page); let layers: any[] = [];
  cdp.on("LayerTree.layerTreeDidChange", (e: any) => { if (e.layers) layers = e.layers; });
  await cdp.send("DOM.enable"); await cdp.send("LayerTree.enable"); await page.waitForTimeout(800);
  for (const hide of [false, true]) {
    if (hide) { await page.addStyleTag({ content: "#lobby-keepers{display:none!important}" }); await page.waitForTimeout(800); }
    const l = layers.filter((x) => x.drawsContent); console.log(hide, "n", l.length, "area", Math.round(l.reduce((s, x) => s + x.width * x.height, 0) / 1000));
    const out: string[] = [];
    for (const x of [...l].sort((a, b) => b.width * b.height - a.width * a.height).slice(0, 60)) { let n = "?"; if (x.backendNodeId) { const { node } = (await cdp.send("DOM.describeNode", { backendNodeId: x.backendNodeId })) as any; const at = node.attributes ?? []; n = at.filter((_: any, i: number) => i % 2 && ["class", "id", "data-part"].includes(at[i - 1])).join(" "); } out.push(`${x.width}x${x.height} ${n}`); }
    console.log(out.join("\n"));
  }
  await context.close();
});
