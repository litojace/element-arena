import { COAT, CREAM, DEEP, LINE, WHITE } from "./corgi-coat";
import { outline, type AnimalKit, type Brushes, type Ctx } from "./kit";
import type { Pt } from "./limb";
import { stamp, type BodyPose } from "./turned-body";

/** What corgi.ts lends for it. */
export interface RollParts {
  leg: (g: Ctx, pts: Pt[], r: number[], far: boolean, lean: number) => void;
  face: (g: Ctx, p: BodyPose) => void;
}

/** The corgi on its back, belly to the sky, its paws in the air. */
export function makeCorgiRoll(K: AnimalKit, B: Brushes, P: RollParts) {
  const { memo, lt, dk, rgba } = K;
  const { bake, soft, within, fur } = B;
  const belly = () =>
    memo("corgi-belly", () =>
      bake(52, 26, 26, 21, (g) => {
        const shape = outline([
          [-22, -5],
          [-18, -13.6],
          [-8, -16],
          [4, -15.4],
          [14, -16.6],
          [21, -11],
          [21.6, -3],
          [15, 0.6],
          [0, 1],
          [-15, 0.8],
        ]);
        within(g, shape, LINE, () => {
          const gr = g.createLinearGradient(0, -16, 0, 1);
          gr.addColorStop(0, lt(COAT, 0.16));
          gr.addColorStop(1, dk(COAT, 0.14));
          g.fillStyle = gr;
          g.fillRect(-30, -24, 60, 30);
          soft(g, 2, -12, 21, 6.4, WHITE, 1);
          soft(g, -9, -12, 10, 5, CREAM, 0.9);
          soft(g, 12, -11, 10, 7, WHITE, 1);
          soft(g, -17, -7, 4, 5, CREAM, 0.8);
          soft(g, -4, -11, 5, 2.4, "#ffc2b4", 0.55);
          soft(g, 0, 0.6, 20, 3, "#7c4456", 0.3);
          fur(g, {
            n: 250,
            seed: 301,
            box: [-21, -16, 21, 0],
            lie: (x, y) => (y < -9 ? Math.PI : Math.PI - 0.5) + x * 0.006,
            ink: (_x, y, r) =>
              y + r * 2 < -7.4
                ? r < 0.4
                  ? rgba("#c9a58c", 0.5)
                  : "#ffffff"
                : r < 0.5
                  ? rgba(DEEP, 0.34)
                  : rgba("#ffd596", 0.45),
            len: [1.8, 3.4],
          });
        });
      }),
    );

  function draw(
    g: Ctx,
    t: number,
    calm: boolean,
    p: BodyPose,
    tail: () => void,
  ) {
    const kick = (i: number) => (calm ? 0 : Math.sin(t * 6.4 + i * 1.9)),
      rock = calm ? 0 : Math.sin(t * 3.2) * 0.05,
      paw = (i: number, x: number, out: number, far: boolean) => {
        const k = kick(i),
          foot: Pt = [x + out + k * 1.8, -23.6 - (far ? 1.4 : 0) + k * 0.8];
        P.leg(
          g,
          [
            [x, -11],
            [x + out * 0.1 - 1.4, -17],
            [foot[0] - 0.6, foot[1] + 2.4],
            foot,
          ],
          [4.6, 3.4, 2.5, 2.4],
          far,
          out > 0 ? -0.9 : -2.2,
        );
      };
    g.save();
    g.rotate(rock);
    g.save();
    g.translate(-20, -5);
    g.rotate(-1.3 + kick(1) * 0.12);
    tail();
    g.restore();
    paw(0, -9, -3, true);
    paw(1, 12, 3, true);
    stamp(K, g, belly(), [0, 0]);
    paw(2, -13, -4, false);
    paw(3, 8, 2, false);
    // The head lies over on its cheek, looking up at whoever is there.
    g.save();
    g.translate(25, -9.4);
    g.rotate(1.8 - rock * 3);
    P.face(g, p);
    g.restore();
    g.restore();
  }
  return { draw, warm: () => void belly() };
}
