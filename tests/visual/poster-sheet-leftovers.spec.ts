import { expect, test } from "@playwright/test";
import { openHub } from "./helpers";

// Poster's briefing: the last old-look pieces (audit C41, 27 Nov 2026). They
// are laid into the arena overlay as the game writes them (raid-ui.ts) and
// their styles read back: no pill, glow or thin gold rim, and the solo
// warning's words read on its block.
const contrast = (a: number[], b: number[]) => {
  const lum = (c: number[]) => {
    const [x, y, z] = c.map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * x + 0.7152 * y + 0.0722 * z;
  };
  const l1 = lum(a),
    l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

test("Poster's briefing: the champion tricks and the solo warning in the poster's shapes", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openHub(page);
    const look = await page.evaluate(() => {
      const ov = document.getElementById("arena-overlay")!;
      ov.className = "is-sheet";
      ov.innerHTML = `<div class="ui bf"><div class="bf-goal"><div class="bf-meta"><p class="raid-solo-warning">No revive solo at ★★★ · one knockout ends the run</p></div></div>
        <section class="bf-guide"><div class="rc-body panel-scroll">
        <details class="rc-extra" open><summary>Your fighter</summary><div class="raid-perks"><h3>Champion tricks</h3><ul><li><b>You · Voltkit</b> — Spark: a trick.</li></ul></div></details>
      </div></section></div>`;
      const cs = (s: string) => getComputedStyle(ov.querySelector(s)!);
      const rgb = (s: string) =>
        s
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map(Number);
      const warn = cs(".raid-solo-warning");
      const perks = cs(".raid-perks");
      const extra = cs(".rc-extra");
      return {
        extraPad: parseFloat(extra.paddingLeft),
        perks: {
          radius: perks.borderTopLeftRadius,
          top: perks.borderTopStyle,
          fg: rgb(perks.color),
          bg: rgb(perks.backgroundColor),
          alpha: perks.backgroundColor,
        },
        warn: {
          fg: rgb(warn.color),
          bg: rgb(warn.backgroundColor),
          radius: warn.borderTopLeftRadius,
        },
      };
    });
    // C41: the Champion tricks a solid square plate, its words readable.
    expect(look.perks.radius).toBe("0px");
    expect(look.perks.top, "no thin rim").toBe("none");
    expect(look.perks.alpha, "solid, not see-through").toMatch(/^rgb\(/);
    expect(contrast(look.perks.fg, look.perks.bg)).toBeGreaterThanOrEqual(4.5);
    expect(
      look.extraPad,
      "the block's lines off its left edge",
    ).toBeGreaterThanOrEqual(8);
    // C41: the warning square, its words readable on its block.
    expect(look.warn.radius).toBe("0px");
    expect(contrast(look.warn.fg, look.warn.bg)).toBeGreaterThanOrEqual(4.5);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
