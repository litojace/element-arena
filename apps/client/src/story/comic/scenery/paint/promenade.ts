/**
 * Prism Promenade's pictures (docs/story-scenery.md; chapter 5's backdrops,
 * docs/story/chapter-5.md on claude/story-design), painted by
 * scripts/story-paint at the Vale's frame.
 *
 * - `promenade-far`, `promenade-wide`: a midnight as bright as noon: the
 *   washed-out sky and the Sun Atrium, opaque; the glass-roofed boulevard;
 * - `promenade-dusk-far`, `promenade-dusk`: the first real evening in
 *   weeks, looking west: the sunset behind the arch, opaque; the boulevard,
 *   its lamps out; `-near`, `-middle`, `-last`: what each group of its lamps
 *   adds as it catches, laid in that order (night.ts);
 * - `promenade-haze`: the light hanging in the air under the roof, calm
 *   enough to read a caption on;
 * - `promenade-arch`: the arch's near column, the sunglasses stall leaning
 *   on it; `promenade-counter`: the stall's counter, along a close shot;
 * - `promenade-door`, `promenade-door-trinket`: two doorsteps, opaque;
 * - `promenade-lamp`, `-glow`: the lamp Lumoth can't pass, and its light;
 * - `promenade-photo`: the photo spot's gilt frame;
 * - `promenade-night-far`, `promenade-night`: that night from the Atrium's
 *   terrace: the stars and the peaks, opaque; the glass roof lit from
 *   inside, the balustrade; `promenade-night-light`: one small light;
 * - `promenade-afterglow-far`: the evening's sky once its sun is gone, opaque;
 * - `promenade-late-far`, `promenade-late`: the boulevard to the west arch,
 *   late that night: the moon, opaque; every lamp lit;
 * - `-soft`: out of focus, behind a close shot.
 */
import { PROMENADE_BOXES } from "../promenade-places";
import { FRAME } from "../vale-frame";
import { cropped } from "./crop";
import { paintLamplight, paintMoonlit } from "./night";
import { closeLamp, lampGlow, photoSpot } from "./promenade-close";
import { doorstep } from "./promenade-doorstep";
import { archAndStall, counterTop } from "./promenade-stall";
import { NIGHT_SCENE, highLight, nightFar } from "./promenade-terrace";
import {
  afterglowFar,
  duskFar,
  duskScene,
  lateFar,
  LATE_SCENE,
  promenadeFar,
  promenadeWide,
  roofHaze,
} from "./promenade-wide";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const whole = (paint: ScenePicture["paint"]): ScenePicture => ({
  w: FRAME.w,
  h: FRAME.h,
  scale: DEN_SCALE,
  paint,
});

/** Something drawn to its own box in the frame. */
const inBox = (
  { w, h }: { w: number; h: number },
  paint: ScenePicture["paint"],
): ScenePicture => ({ w, h, scale: DEN_SCALE, paint });

export const PROMENADE_SET = {
  id: "promenade",
  pictures: {
    "promenade-far": { ...whole(promenadeFar), opaque: true },
    "promenade-wide": whole(promenadeWide),
    "promenade-dusk-far": { ...whole(duskFar), opaque: true },
    "promenade-afterglow-far": { ...whole(afterglowFar), opaque: true },
    "promenade-dusk": whole((c) => paintMoonlit(c, duskScene("out"))),
    "promenade-dusk-near": cropped(PROMENADE_BOXES.duskNear, (c) => {
      paintLamplight(c, duskScene("near"), "near");
    }),
    "promenade-dusk-middle": cropped(PROMENADE_BOXES.duskMiddle, (c) => {
      paintLamplight(c, duskScene("middle"), "middle");
    }),
    "promenade-dusk-last": cropped(PROMENADE_BOXES.duskLast, (c) => {
      paintLamplight(c, duskScene("last"), "last");
    }),
    "promenade-haze": inBox(PROMENADE_BOXES.haze, roofHaze),
    "promenade-arch": inBox(PROMENADE_BOXES.arch, archAndStall),
    "promenade-counter": inBox(PROMENADE_BOXES.counter, counterTop),
    "promenade-door": { ...whole(doorstep("sunny")), opaque: true },
    "promenade-door-trinket": { ...whole(doorstep("trinket")), opaque: true },
    "promenade-lamp": inBox(PROMENADE_BOXES.lamp, closeLamp),
    "promenade-lamp-glow": inBox(PROMENADE_BOXES.lampGlow, lampGlow),
    "promenade-photo": inBox(PROMENADE_BOXES.photo, photoSpot),
    "promenade-night-far": { ...whole(nightFar), opaque: true },
    "promenade-night": whole((c) => paintMoonlit(c, NIGHT_SCENE)),
    "promenade-night-light": inBox(PROMENADE_BOXES.highLight, highLight),
    "promenade-late-far": { ...whole(lateFar), opaque: true },
    "promenade-late": whole((c) => paintMoonlit(c, LATE_SCENE)),
  },
  soft: {
    "promenade-far-soft": { from: "promenade-far", blur: 14 },
    "promenade-wide-soft": { from: "promenade-wide", blur: 9 },
    "promenade-night-soft": { from: "promenade-night", blur: 8 },
  },
} satisfies ScenerySet;
