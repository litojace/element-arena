import { describe, expect, it, vi } from "vitest";
import { fakeRig } from "./fake-rig";

/**
 * A strap over a shoulder is drawn twice while an arm is raised: on the torso,
 * and again over the arm. The two are one strap only while the second lies on
 * the first to the pixel, whatever the torso does.
 */
vi.mock("phaser", () => ({ default: {} }));

describe.each(["tidefin", "pyranda", "terradon"] as const)(
  "what lies on %s's shoulder",
  (id) => {
    const { frame, part } = fakeRig(id);
    frame(0);
    const body = part(/-down-body/),
      strap = part(/-down-shoulder/);
    /** Where the strap's joint is on the torso, unturned and at its own size. */
    const onTorso = () => {
      const [dx, dy] = [strap.x - body.x, strap.y - body.y],
        [sin, cos] = [Math.sin(-body.rotation), Math.cos(-body.rotation)];
      return [
        (dx * cos - dy * sin) / body.scaleX,
        (dx * sin + dy * cos) / body.scaleY,
      ];
    };
    const rest = onTorso();

    it("is not drawn twice at rest", () => {
      expect(strap.visible).toBe(false);
    });
    it("stays on the torso while it raises an arm", () => {
      let shown = 0,
        leant = 0;
      for (let now = 16; now < 5000; now += 16) {
        frame(now, { [now < 2500 ? "greet" : "victory"]: true });
        if (!strap.visible) continue;
        shown++;
        leant = Math.max(leant, Math.abs(body.rotation));
        expect(strap.rotation).toBe(body.rotation);
        expect(strap.scaleX).toBe(body.scaleX);
        expect(strap.scaleY).toBe(body.scaleY);
        for (const [i, at] of onTorso().entries())
          expect(at).toBeCloseTo(rest[i], 6);
      }
      expect(shown).toBeGreaterThan(10);
      console.log(id, shown, leant);
    });
  },
);
