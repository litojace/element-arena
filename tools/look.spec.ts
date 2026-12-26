import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
test("look", async ({ page }) => {
  await page.goto("/");
  const url = await page.evaluate(async ([root, id, times, cols, plain, champion, skin]) => {
    const dyn = (p: string) => import(/* @vite-ignore */ "/@fs" + root + "/apps/client/src/" + p);
    const { SIGNATURE_ENTRANCES, SIGNATURE_VICTORIES } = await dyn("skins/signature/index.ts");
    const { ownScene } = await dyn("skins/own-scene.ts");
    const { canvasGraphics } = await dyn("skins/fx-canvas.ts");
    const { creatureSvg } = await dyn("creature-design.ts");
    const E = SIGNATURE_ENTRANCES[id!], V = SIGNATURE_VICTORIES[id!], O = skin ? ownScene(id, skin) : undefined;
    const svg = creatureSvg(champion, "down");
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.includes("xmlns") ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
    await img.decode().catch(() => {});
    const ts = times!.split(",").map(Number), n = Number(cols), K = 2, W = 400, H = 250;
    const c = document.createElement("canvas"); c.width = n * W * K; c.height = Math.ceil(ts.length / n) * H * K;
    const g = c.getContext("2d")!;
    ts.forEach((t, i) => {
      const cx = (i % n) * W, cy = Math.floor(i / n) * H, feet = cy + 206;
      g.setTransform(K, 0, 0, K, 0, 0); g.save(); g.beginPath(); g.rect(cx, cy, W - 2, H - 2); g.clip();
      g.fillStyle = (Math.floor(i / n) + i % n) % 2 ? "#2b3048" : "#c9cfde"; g.fillRect(cx, cy, W, H);
      g.translate(cx + W / 2, feet - 21);
      const G = canvasGraphics(g), hidden = document.createElement("canvas"); hidden.width = c.width; hidden.height = c.height;
      const h = hidden.getContext("2d")!; h.setTransform(g.getTransform()); const front = canvasGraphics(h);
      if (O) O.draw(G, front, t, 0.375, plain === "1");
      else if (E) { if (t <= E.length) E.draw(G, 0, 0, 1, t, front, 0.375, plain === "1"); }
      else if (t <= V.length) V.draw(G, 0, 0, 1, t, 0.375, plain === "1");
      g.fillStyle = "rgba(20,16,30,.35)"; g.beginPath(); g.ellipse(0, 21, 22, 8, 0, 0, 7); g.fill();
      const fw = 118, fh = fw * (img.naturalHeight / img.naturalWidth || 1); g.drawImage(img, -fw / 2, 21 - fh * 0.88, fw, fh);
      const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(hidden, 0, 0); g.setTransform(m);
      // The name and the bar, about where a match puts them.
      g.fillStyle = "#fff"; g.font = "bold 13px sans-serif"; g.textAlign = "center"; g.fillText("YOU", 0, 21 - 133);
      g.fillStyle = "#1d1613"; g.fillRect(-38, 21 - 128, 76, 10); g.fillStyle = "#5fb4ff"; g.fillRect(-36, 21 - 126, 72, 6);
      g.textAlign = "left"; g.fillStyle = "red"; g.font = "11px sans-serif"; g.fillText(t.toFixed(2), -W / 2 + 5, -172);
      g.restore();
    });
    return c.toDataURL("image/png");
  }, [process.cwd(), process.env.ID!, process.env.T!, process.env.COLS ?? "4", process.env.PLAIN ?? "0", process.env.CHAMPION ?? "voltkit", process.env.SKIN ?? ""] as const);
  writeFileSync(process.env.OUT!, Buffer.from(url.split(",")[1]!, "base64"));
});
