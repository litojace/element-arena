import type { Locator } from "@playwright/test";

// What the specs of a pack handed over at once measure alike
// (results/reward-pack.ts): its buttons.

/** Buttons one size, 44 px tall, labels on one line (rule 5). */
export async function buttonProblems(buttons: Locator[]) {
  const out: string[] = [];
  const boxes = await Promise.all(buttons.map((b) => b.boundingBox()));
  for (const [i, b] of boxes.entries()) {
    if (!b) continue;
    if (b.height < 44) out.push(`button ${i} ${b.height.toFixed(1)} px tall`);
    if (Math.abs(b.height - boxes[0]!.height) > 1)
      out.push(`button ${i} not as tall as its neighbour`);
    if (Math.abs(b.width - boxes[0]!.width) > 1)
      out.push(`button ${i} not as wide as its neighbour`);
  }
  for (const btn of buttons) {
    // Lines of its words: the distinct tops of its text's line boxes.
    const lines = await btn.evaluate((e) => {
      const tops: number[] = [];
      const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects())
          if (!tops.some((top) => Math.abs(top - r.top) < 4)) tops.push(r.top);
      }
      return tops.length;
    });
    if (lines !== 1) out.push(`"${await btn.innerText()}" on ${lines} lines`);
  }
  return out;
}

/** At least 1.1 em of gold each side of the label (CLAUDE.md, rule 5). */
export function goldRoom(button: Locator) {
  return button.evaluate((e) => {
    // Its icon, if any, and its words.
    const range = document.createRange();
    range.selectNodeContents(e);
    const inside = range.getBoundingClientRect();
    const outer = e.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(e).fontSize);
    return {
      left: (inside.left - outer.left) / em,
      right: (outer.right - inside.right) / em,
    };
  });
}
