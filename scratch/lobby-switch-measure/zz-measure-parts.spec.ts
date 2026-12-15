import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";

test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

test("measure parts", async ({ page }) => {
  test.setTimeout(300_000);
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 60_000 });
  await page.waitForTimeout(2000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const r = await page.evaluate(async () => {
    const force = () => { document.body.offsetWidth; };
    const time = (f: () => void) => { force(); const t = performance.now(); f(); force(); return Math.round(performance.now() - t); };
    const out: Record<string, number[]> = {};
    const art = document.getElementById("lobby-fighter-art")!;
    const svg = art.querySelector("svg")!.outerHTML;
    const panel = document.querySelector(".room-panel") as HTMLElement | null;
    const panelHtml = panel?.innerHTML ?? "";
    const sheet = document.getElementById("ui-fighter-colour")!;
    const rule = sheet.textContent!;
    const st = document.createElement("style"); st.textContent = "body:not(.home-active){--element:#111111} body.zz{--element:#222222}"; document.head.append(st);
    const notHome = st.sheet!.cssRules[0] as CSSStyleRule, bodyRule = st.sheet!.cssRules[1] as CSSStyleRule;
    (out as any).bodyClass = [document.body.className];
    for (let i = 0; i < 4; i++) {
      const c2 = i % 2 ? "#123456" : "#654321";
      (out.ruleNotHome ??= []).push(time(() => notHome.style.setProperty("--element", c2)));
      document.body.classList.add("zz"); document.body.offsetWidth;
      (out.ruleBody ??= []).push(time(() => bodyRule.style.setProperty("--element", c2)));
      document.body.classList.remove("zz"); document.body.offsetWidth;
      const c = i % 2 ? "#123456" : "#654321";
      (out.bodyElement ??= []).push(time(() => document.body.style.setProperty("--element", c)));
      (out.fighterSheet ??= []).push(time(() => (sheet.textContent = rule.replace(/--fighter:[^}]+/, `--fighter:${c}`))));
      (out.artInner ??= []).push(time(() => { art.querySelector("svg")!.remove(); art.insertAdjacentHTML("afterbegin", svg); }));
      (out.panelInner ??= []).push(time(() => { if (panel) panel.innerHTML = panelHtml; }));
      (out.nothing ??= []).push(time(() => {}));
      const rule0 = (sheet as HTMLStyleElement).sheet!.cssRules[0] as CSSStyleRule;
      (out.cssomRule ??= []).push(time(() => rule0.style.setProperty("--fighter", c)));
      (out.allOne ??= []).push(time(() => { rule0.style.setProperty("--fighter", c === "#123456" ? "#654321" : "#123456"); document.body.style.setProperty("--element", c === "#123456" ? "#654321" : "#123456"); art.querySelector("svg")!.remove(); art.insertAdjacentHTML("afterbegin", svg); }));
      (out.artHidden ??= []).push(time(() => { art.querySelector("svg")!.style.display = "none"; }));
      (out.bodyWithArtHidden ??= []).push(time(() => document.body.style.setProperty("--element", c)));
      (out.ruleWithArtHidden ??= []).push(time(() => rule0.style.setProperty("--fighter", c === "#123456" ? "#654321" : "#123456")));
      (out.artShow ??= []).push(time(() => { art.querySelector("svg")!.style.display = ""; }));
      await new Promise((r) => setTimeout(r, 300));
    }
    const cs = getComputedStyle(art.querySelector(".fighter-character")!);
    (out as any).charStyle = [cs.display, cs.visibility, art.className];
    const st2 = document.createElement("div");
    (out.artInnerNoChar ??= []).push(time(() => { const d = new DOMParser().parseFromString(svg, "image/svg+xml"); const el = document.importNode(d.documentElement, true); el.querySelector(".fighter-character")?.remove(); art.querySelector("svg")!.remove(); art.prepend(el); }));
    const den = document.getElementById("lobby-den")!;
    for (let i = 0; i < 3; i++) {
      den.classList.remove("is-stirred"); force(); await new Promise((r) => setTimeout(r, 200));
      (out.stir ??= []).push(time(() => den.classList.add("is-stirred")));
      await new Promise((r) => setTimeout(r, 200));
      (out.fighterVar ??= []).push(time(() => document.getElementById("lobby-fighter")!.style.setProperty("--element", i % 2 ? "#123456" : "#654321")));
    }
    (out as any).den = [den.querySelectorAll("*").length, den.querySelectorAll(".den-sway, .den-sway-slow, .den-flicker").length, document.getElementById("lobby-fighter")!.querySelectorAll("*").length];
    out.counts = [document.querySelectorAll("*").length, art.querySelectorAll("*").length, panel?.querySelectorAll("*").length ?? -1];
    return out;
  });
  console.log("PARTS", JSON.stringify(r));
});
