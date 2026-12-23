import type Phaser from "phaser";
import { CHARACTERS, type Ability } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { ease, type Follow, type Shot } from "../../fx-kits";
import { hold } from "../../ultimate-fx/held";
import { wingVeins } from "../../ultimate-fx/moth-wings";
import type { MoveFx } from "../move";
import { mothLook } from "./moth-look";
import { paperLantern } from "./paper-lantern";

/**
 * Lumoth · Kindle: a paper lantern unfolds behind it, catches, and folds in
 * to its body: the light goes up the veins of its wings. For as long as it is
 * stronger they burn, back from their tips to the root, so how long is left
 * can be seen on it.
 */
const LANTERN = 640,
  /** When the lantern is alight, and when it starts to fold in (shares). */
  ALIGHT = 0.5,
  FOLDS_IN = 0.66,
  SPAN = 54,
  GOES = 0.3;
/** How long it lasts (s). */
const LASTS =
  CHARACTERS.lumoth.skills.find((a) => a.id === "kindle")?.duration ?? 5;

function lights(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    look = mothLook(color),
    tones = {
      paper: mixColour(color, look.light, 0.45),
      flame: look.gold,
      ink: look.ink,
    };
  shot(LANTERN, (k) => {
    const me = at?.() ?? { x, y },
      opens = fx.reduced ? 1 : ease(smoothstep(0, 0.32, k)),
      folds = fx.reduced ? 0 : smoothstep(FOLDS_IN, 1, k),
      lit = smoothstep(ALIGHT - 0.16, ALIGHT, k);
    // A little on Lumoth itself: the lit paper behind it is the light.
    fx.glow(me.x, me.y - 14, 66, look.gold, 0.2 * lit * (1 - folds));
    paperLantern(
      fx.stand(me.y - 3),
      me.x,
      me.y - 14 + 12 * folds,
      // It folds flat as paper lanterns do, and never gets small.
      50 * (1 - 0.12 * folds),
      opens * (1 - 0.75 * folds),
      lit,
      tones,
      fadeInOut(k, 0.08, fx.reduced ? 0.4 : 0.24),
    );
  });
}

export interface Kindled {
  owner: string;
  /** Where it is drawn. */
  x: number;
  y: number;
  color: number;
  /** Seconds of it left. */
  left: number;
}
/** The lit veins on whoever is stronger for now. */
export function holdKindled(scene: Phaser.Scene, kindled: Kindled) {
  hold(scene, `kindled${kindled.owner}`, kindled, GOES, (fx, m) => {
    const { owner, x, y, color, left } = m.held,
      me = fx.follow(owner)() ?? { x, y },
      // They catch as the lantern folds in to them.
      caught = smoothstep(
        (LANTERN * FOLDS_IN) / 1000,
        LANTERN / 1000 + 0.05,
        m.age,
      ),
      beat = fx.reduced ? 1 : 0.86 + 0.14 * Math.sin(fx.time / 70);
    fx.essential(() =>
      wingVeins(
        fx.stand(me.y - 2),
        me.x,
        me.y - 4,
        SPAN,
        beat,
        mothLook(color),
        Math.min(1, left / LASTS),
        caught * (1 - m.gone),
      ),
    );
  });
}

export const kindle: MoveFx = { cast: lights };
