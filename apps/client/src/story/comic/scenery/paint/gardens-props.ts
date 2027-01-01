/**
 * Things in Inkwell Gardens' panels that somebody is mistaken for or reads, each
 * a picture of its own over its scene (what somebody sits at or on is modeled:
 * scripts/comic-blender/gardens_props):
 *
 * - `gardens-rock`, `gardens-rock-ink` (panel 4): a rock by the path, and
 *   the same rock in Shadopus's colours (gardens-rock.ts);
 * - `gardens-smudge` (panel 5): a copy's edge, running like wet ink;
 * - `gardens-note` (after T2): the old gardener's note (gardens-note.ts).
 */
import { WET } from "../../../../boss-redesign/inkpurr-pot/palette";
import { bloom, css, hex, pen, type Ctx } from "./brush";
import { NOTE, note } from "./gardens-note";
import { ROCK, rock, rockOfInk } from "./gardens-rock";
import { paintMoonlit, type NightScene } from "./night";
import type { ScenePicture } from "./scene-picture";

const outdoors = (
  w: number,
  h: number,
  daylight: (c: Ctx) => void,
): ScenePicture => {
  const scene: NightScene = { w, h, daylight };
  return { w, h, paint: (c) => paintMoonlit(c, scene) };
};

const SMUDGE = { w: 300, h: 420 };
/** The copy's own ink: its shade, its body and its lit top; its edge and shine. */
const SMUDGE_INK = {
  shade: hex(WET.ink[0]),
  body: hex(WET.ink[1]),
  lit: hex(WET.ink[2]),
  line: hex(WET.line),
  sheen: hex(WET.bright),
};
/** Each thread the smudge runs down in: across, how thick, where it ends. */
const THREADS = [
  { x: 82, wide: 11, end: 292 },
  { x: 116, wide: 9, end: 352 },
  { x: 150, wide: 13, end: 318 },
  { x: 186, wide: 10, end: 392 },
  { x: 220, wide: 12, end: 336 },
  { x: 250, wide: 8, end: 286 },
] as const;
/** Beads of it coming loose into the air, each smaller and fainter. */
const BEADS = [
  { x: 262, y: 176, r: 9, alpha: 1 },
  { x: 280, y: 146, r: 6.5, alpha: 0.85 },
  { x: 270, y: 116, r: 4.5, alpha: 0.65 },
  { x: 288, y: 92, r: 3, alpha: 0.45 },
] as const;
/**
 * A copy's edge gone to wet ink: its flank swells out over the rim of its
 * pot and runs down the porcelain in threads that end in a drop, while beads
 * of it come loose into the air. The same ink as the cat, so it reads as him.
 */
function smudge(c: Ctx) {
  const { shade, body, lit, line, sheen } = SMUDGE_INK;
  /** Where the swell's lower edge is, across it. */
  const foot = (x: number) => 238 + Math.sin(((x - 60) / 205) * Math.PI) * 22;
  c.beginPath();
  c.moveTo(62, 232);
  c.bezierCurveTo(70, 190, 118, 168, 150, 150);
  c.bezierCurveTo(196, 136, 236, 164, 246, 196);
  c.bezierCurveTo(262, 206, 268, 224, 264, 242);
  for (const { x, wide, end } of [...THREADS].reverse()) {
    // Down its right side to a drop fatter than its thread, and back up.
    c.quadraticCurveTo(x + wide + 5, foot(x), x + wide * 0.5, foot(x) + 22);
    c.lineTo(x + wide * 0.42, end - wide * 2.2);
    c.bezierCurveTo(x + wide * 1.1, end - wide, x + wide, end, x, end);
    c.bezierCurveTo(
      x - wide,
      end,
      x - wide * 1.1,
      end - wide,
      x - wide * 0.42,
      end - wide * 2.2,
    );
    c.lineTo(x - wide * 0.5, foot(x) + 22);
    c.quadraticCurveTo(x - wide - 3, foot(x), x - 16, foot(x - 16));
  }
  c.closePath();
  const run = c.createLinearGradient(0, 145, 0, 390);
  run.addColorStop(0, css(lit));
  run.addColorStop(0.3, css(body));
  run.addColorStop(1, css(shade));
  c.fillStyle = run;
  c.fill();
  c.strokeStyle = css(line);
  c.lineWidth = pen(3.4);
  c.lineJoin = "round";
  c.stroke();
  c.save();
  c.clip();
  // Light from above on the wet swell, and down each thread's lit side.
  bloom(c, 184, 172, 48, 15, sheen, 0.6);
  bloom(c, 178, 164, 17, 5, [255, 255, 255], 0.75);
  for (const { x, wide, end } of THREADS) {
    bloom(c, x - wide * 0.15, (foot(x) + end) / 2, 2.6, 46, sheen, 0.7);
    bloom(c, x - wide * 0.3, end - wide, wide * 0.4, wide * 0.5, sheen, 0.9);
  }
  c.restore();
  for (const { x, y, r, alpha } of BEADS) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = css(body, alpha);
    c.fill();
    c.strokeStyle = css(line, alpha);
    c.lineWidth = pen(r > 7 ? 2.5 : 1.6);
    c.stroke();
    bloom(c, x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.35, sheen, alpha);
  }
}

export const PROPS: Record<string, ScenePicture> = {
  "gardens-rock": outdoors(ROCK.w, ROCK.h, rock),
  "gardens-rock-ink": outdoors(ROCK.w, ROCK.h, rockOfInk),
  "gardens-smudge": { ...SMUDGE, paint: smudge },
  "gardens-note": { ...NOTE, paint: note },
};
