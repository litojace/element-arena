import { PLAZA_PHOTO_CAMERA } from "../../../../packages/shared/src/plaza";

/** The Photo Spot's camera, seen from behind: it stands in front of the
 * arch on its own feet (not against a post) and points at the spot. */
export function drawPhotoCamera(g: CanvasRenderingContext2D) {
  const { x: cx, y: cy } = PLAZA_PHOTO_CAMERA;
  g.save();
  g.fillStyle = "rgba(0,0,0,.18)";
  g.beginPath();
  g.ellipse(cx, cy + 1, 18, 5, 0, 0, 7);
  g.fill();
  g.strokeStyle = "#2c3348";
  g.lineWidth = 3;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(cx, cy - 46);
  g.lineTo(cx - 14, cy);
  g.moveTo(cx, cy - 46);
  g.lineTo(cx + 14, cy);
  g.moveTo(cx, cy - 46);
  g.lineTo(cx + 3, cy - 6);
  g.stroke();
  // The lens, toward the arch (up and to the right), behind the body.
  g.fillStyle = "#1f2536";
  g.beginPath();
  g.roundRect(cx + 4, cy - 76, 14, 12, 3);
  g.fill();
  g.fillStyle = "#2c3348";
  g.beginPath();
  g.roundRect(cx - 16, cy - 66, 32, 22, 5);
  g.fill();
  // Its back: the screen, and the red light while it is ready.
  g.fillStyle = "#8fd0ff";
  g.beginPath();
  g.roundRect(cx - 11, cy - 62, 17, 13, 2);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.5)";
  g.fillRect(cx - 9, cy - 60, 6, 3);
  g.fillStyle = "#ef4f61";
  g.beginPath();
  g.arc(cx + 11, cy - 60, 2.5, 0, 7);
  g.fill();
  g.restore();
}
