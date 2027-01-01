import { GFX } from "../hub-art/gfx";

/** The Photo Spot's camera, seen from behind, anchored between its feet: it
 * stands in front of the arch on its own feet (not against a post) and
 * points at the spot. One picture (docs/modeled-plaza.md); drawn here when
 * that didn't load. */
export const photoCamera = () =>
  GFX.memo("photo-camera", () =>
    GFX.sprite(48, 92, 24, 84, (g: CanvasRenderingContext2D) => {
      g.strokeStyle = "#2c3348";
      g.lineWidth = 3;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(0, -46);
      g.lineTo(-14, 0);
      g.moveTo(0, -46);
      g.lineTo(14, 0);
      g.moveTo(0, -46);
      g.lineTo(3, -6);
      g.stroke();
      // The lens, toward the arch (up and to the right), behind the body.
      g.fillStyle = "#1f2536";
      g.beginPath();
      g.roundRect(4, -76, 14, 12, 3);
      g.fill();
      g.fillStyle = "#2c3348";
      g.beginPath();
      g.roundRect(-16, -66, 32, 22, 5);
      g.fill();
      // Its back: the screen, and the red light while it is ready.
      g.fillStyle = "#8fd0ff";
      g.beginPath();
      g.roundRect(-11, -62, 17, 13, 2);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.5)";
      g.fillRect(-9, -60, 6, 3);
      g.fillStyle = "#ef4f61";
      g.beginPath();
      g.arc(11, -60, 2.5, 0, 7);
      g.fill();
    }),
  );
