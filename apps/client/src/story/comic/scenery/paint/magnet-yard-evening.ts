/**
 * The Storm Twins' shades on the Magnet Yard's ground on a fine evening, before
 * the Hum slipped (chapter 7, Superpup's memory). They lie on the modeled yard
 * (scripts/comic-blender/coil_magnets).
 */
import { drawKeeper } from "../../../stickers/paint/keeper-figure";
import { css, hex, type Ctx } from "./brush";
import { piece } from "./coilworks-frame";
import type { ScenerySet } from "./scene-picture";

/** How far and how dark the low sun throws every shade, the Twins' too. */
const SHADE = { long: 0.5, dark: 0.42, col: hex("#3a2348") } as const;

const TWIN_SHADE = { w: 560, h: 260 } as const;

/** Where its crook's shade is in the picture, and its size over the rig's. */
const TWIN_AT = { x: 172, y: 34, scale: 2.9 } as const;

/**
 * A Storm Twin's shade: its own outline, an umbrella from crook to tip, laid
 * down toward the eye and away from the sun, each `facing` the other as in
 * the comic (eighths of a turn): `lean` to the right for each
 * step down, more the farther right of the sun it plays. It floats, so its
 * shade starts a little away from it, softest at its far end.
 */
const twinShade =
  (id: "fizz" | "crackle", facing: number, lean: number) => (c: Ctx) => {
    c.save();
    c.filter = "blur(6px)";
    // Down the picture is toward the eye; every row slides to the right.
    c.transform(1, 0, -lean * SHADE.long, -SHADE.long, TWIN_AT.x, TWIN_AT.y);
    drawKeeper(
      c,
      { id, pose: {}, facing },
      { x: 0, y: 0, scale: TWIN_AT.scale },
    );
    c.restore();
    c.save();
    c.globalCompositeOperation = "source-in";
    c.fillStyle = css(SHADE.col);
    c.fillRect(0, 0, TWIN_SHADE.w, TWIN_SHADE.h);
    c.restore();
    const fade = c.createLinearGradient(0, 0, 0, TWIN_SHADE.h);
    fade.addColorStop(0, `rgba(0,0,0,${SHADE.dark})`);
    fade.addColorStop(0.5, `rgba(0,0,0,${SHADE.dark})`);
    fade.addColorStop(0.95, "rgba(0,0,0,0)");
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = fade;
    c.fillRect(0, 0, TWIN_SHADE.w, TWIN_SHADE.h);
  };

export const MAGNET_YARD_EVENING_SET = {
  id: "magnet-yard-evening",
  pictures: {
    // Fizz's, almost in front of the sun, and Crackle's, well to its right.
    "fizz-shade": piece(TWIN_SHADE.w, TWIN_SHADE.h, twinShade("fizz", 2, 0.25)),
    "crackle-shade": piece(
      TWIN_SHADE.w,
      TWIN_SHADE.h,
      twinShade("crackle", -2, 0.95),
    ),
  },
} satisfies ScenerySet;
