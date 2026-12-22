import { describe, expect, it } from "vitest";
import { astrabunPolished } from "../../apps/client/src/champion-redesign/plush/astrabun";
import { duskveilPolished } from "../../apps/client/src/champion-redesign/plush/duskveil";
import { tidefinPolished } from "../../apps/client/src/champion-redesign/plush/tidefin";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvg } from "../../apps/client/src/creature-design";

/** Groups opened minus groups closed, never below zero on the way. */
function groupsLeftOpen(svg: string) {
  let open = 0;
  for (const [tag] of svg.matchAll(/<g[\s>]|<\/g>/g)) {
    open += tag === "</g>" ? -1 : 1;
    if (open < 0) return open;
  }
  return open;
}

describe("a redesigned champion's held piece", () => {
  it.each([
    ["astrabun", astrabunPolished],
    ["tidefin", tidefinPolished],
    ["duskveil", duskveilPolished],
  ] as const)("%s: comes off whole in every view", (id, design) => {
    useRedesign(id, design);
    try {
      for (const dir of ["down", "left", "right", "up"] as const) {
        const svg = creatureSvg(id, dir);
        const held = /<g data-held="1">([\s\S]*?)<\/g>/.exec(svg);
        expect(held, `${dir}: holds something`).not.toBeNull();
        expect(held![1], `${dir}: a group inside it`).not.toContain("<g");
        expect(groupsLeftOpen(svg.replace(held![0], "")), dir).toBe(0);
      }
    } finally {
      useRedesign(id, null);
    }
  });
});
