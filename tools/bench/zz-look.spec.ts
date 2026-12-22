import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
test("look", async ({ page }) => {
  await page.goto("/");
  const url = await page.evaluate(async ([id, times, cols, plain, champion]) => {
    const dyn = (p: string) => import(/* @vite-ignore */ p);
    const { SIGNATURE_ENTRANCES, SIGNATURE_VICTORIES } = await dyn("/@fs/home/user/element-arena/apps/client/src/skins/signature/index.ts");
    const { canvasGraphics } = await dyn("/@fs/home/user/element-arena/apps/client/src/skins/fx-canvas.ts");
    const { creatureSvg } = await dyn("/@fs/home/user/element-arena/apps/client/src/creature-design.ts");
    const E = SIGNATURE_ENTRANCES[id], V = SIGNATURE_VICTORIES[id];
    const svg = creatureSvg(champion, "down");
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.includes("xmlns") ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
    await img.decode().catch(() => {});
    const ts = times.split(",").map(Number), n = Number(cols), K = 2, W = 360, H = 250;
    const c = document.createElement("canvas"); c.width = n * W * K; c.height = Math.ceil(ts.length / n) * H * K;
    const g = c.getContext("2d")!;
    ts.forEach((t: number, i: number) => {
      const cx = (i % n) * W, cy = Math.floor(i / n) * H, feet = cy + 212;
      g.setTransform(K, 0, 0, K, 0, 0); g.save(); g.beginPath(); g.rect(cx, cy, W - 2, H - 2); g.clip();
      g.fillStyle = Math.floor(i / n) % 2 ? "#4a5170" : "#d9c79a"; g.fillRect(cx, cy, W, H);
      g.translate(cx + W / 2, feet - 21);
      const over = document.createElement("canvas"); over.width = c.width; over.height = c.height; const og = over.getContext("2d")!; og.setTransform(g.getTransform());
      const G = canvasGraphics(g), under = G, front = canvasGraphics(og);
      if (E) { if (t <= E.length) E.draw(under, 0, 0, 1, t, front, 0.375, plain === "1"); }
      else if (t <= V.length) V.draw(under, 0, 0, 1, t, 0.375, plain === "1");
      g.fillStyle = "rgba(20,16,30,.35)"; g.beginPath(); g.ellipse(0, 21, 22, 8, 0, 0, 7); g.fill();
      const fw = 118, fh = fw * (img.naturalHeight / img.naturalWidth || 1); g.drawImage(img, -fw / 2, 21 - fh * 0.88, fw, fh);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(over, 0, 0); g.restore();
      g.strokeStyle = "rgba(255,0,0,.55)"; g.lineWidth = 1; { const w = 75; g.strokeRect(-w, 21 - 150, 2 * w, 50); }
      g.fillStyle = "red"; g.font = "11px sans-serif"; g.fillText(t.toFixed(2), -W / 2 + 5, -178);
      g.restore();
    });
    return c.toDataURL("image/png");
  }, [process.env.ID!, process.env.T!, process.env.COLS ?? "4", process.env.PLAIN ?? "0", process.env.CHAMPION ?? "voltkit"] as const);
  writeFileSync(process.env.OUT!, Buffer.from(url.split(",")[1], "base64"));
});
