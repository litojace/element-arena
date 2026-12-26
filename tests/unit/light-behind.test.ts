import { describe, expect, it } from "vitest";
import { TRIANGLES } from "../../apps/client/src/skins/auras/aura-kit";
import { canvasGraphics } from "../../apps/client/src/skins/fx-canvas";
import { lightBehind } from "../../apps/client/src/skins/light-behind";

const AT = { x: 100, y: 80 },
  R = 40;

describe("the light behind a Legendary skin fades out before its rim", () => {
  it("on a 2D canvas: one fill, its gradient ending at nothing", () => {
    const stops: [at: number, color: string][] = [];
    let fills = 0;
    const ctx = {
      createRadialGradient: (...circles: number[]) => {
        expect(circles).toEqual([AT.x, AT.y, 0, AT.x, AT.y, R]);
        return {
          addColorStop: (at: number, color: string) => stops.push([at, color]),
        };
      },
      beginPath: () => {},
      arc: () => {},
      fill: () => fills++,
    };
    lightBehind(
      canvasGraphics(ctx as unknown as CanvasRenderingContext2D),
      AT,
      R,
      0xffcc88,
      0.3,
    );
    expect(fills).toBe(1);
    expect(stops).toEqual([
      [0, "rgba(255,204,136,0.3)"],
      [1, "rgba(255,204,136,0)"],
    ]);
  });

  it("in a match: a few triangles, full in the middle and nothing at the rim", () => {
    const alphas: number[][] = [];
    const triangles: number[][] = [];
    const g = {
      ...TRIANGLES,
      fillGradientStyle: (...tones: number[]) => alphas.push(tones.slice(4)),
      fillTriangle: (...corners: number[]) => triangles.push(corners),
    };
    lightBehind(g as never, AT, R, 0xffcc88, 0.3);
    expect(alphas).toEqual([[0.3, 0, 0, 0]]);
    expect(triangles.length).toBeLessThanOrEqual(12);
    for (const [x, y, ...rim] of triangles) {
      expect([x, y]).toEqual([AT.x, AT.y]);
      expect(Math.hypot(rim[0] - x, rim[1] - y)).toBeCloseTo(R);
    }
  });
});
