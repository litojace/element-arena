import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { flutter } from "../../fx-bits/feather";
import { fxFor, type Fx } from "../../fx-engine";
import { clamp01, pop } from "../../skins/fx-timing";
import { hold, type Moment } from "../../ultimate-fx/held";
import { MIND } from "../../ultimate-fx/mind-maze";
import { leaf, type Pt } from "../../ultimate-fx/solids";
import type { Lasting, MoveFx } from "../move";

/**
 * Wing Cloak: "Block 60% of damage for 3 seconds." Two great wings fold round
 * it from behind and close in front, low, under its face; on each a false eye
 * stares out, as an owlet moth's does. They stand for as long as the guard
 * does and are flung open the moment it is over.
 */
const FEET = 17,
  FEATHERS = 6,
  GOES = 0.26;

/** One feather of a wing: ink, its tone, a pale edge, the darker tip. */
function pinion(
  fx: Fx,
  layer: number,
  root: Pt,
  tip: Pt,
  half: number,
  tone: number,
  alpha: number,
) {
  const g = fx.stand(layer),
    dx = tip.x - root.x,
    dy = tip.y - root.y,
    long = Math.max(1, Math.hypot(dx, dy)),
    past = (k: number): Pt => ({ x: root.x + dx * k, y: root.y + dy * k });
  leaf(g, root, past(1 + 2.4 / long), half + 1.7, MIND.ink, alpha);
  leaf(g, root, tip, half, mixColour(tone, MIND.ink, 0.28), alpha);
  leaf(g, root, past(0.8), half * 0.86, tone, alpha);
  const [a, b] = [past(0.1), past(0.76)];
  g.lineStyle(1.3, mixColour(tone, MIND.pale, 0.7), 0.9 * alpha).lineBetween(
    a.x - half * 0.3,
    a.y,
    b.x - half * 0.25,
    b.y,
  );
}

/** The false eye on a wing: rings of ink, gold and pale round a dark heart. */
function eyespot(
  fx: Fx,
  layer: number,
  at: Pt,
  r: number,
  color: number,
  alpha: number,
) {
  const g = fx.stand(layer);
  for (const [k, tone] of [
    [1.18, MIND.ink],
    [1, 0xffd76a],
    [0.74, mixColour(color, MIND.ink, 0.35)],
    [0.48, MIND.ink],
  ])
    g.fillStyle(tone, alpha).fillEllipse(
      at.x,
      at.y,
      r * 1.8 * k,
      r * 2 * k,
      20,
    );
  g.fillStyle(0xffffff, alpha).fillCircle(
    at.x - r * 0.18,
    at.y - r * 0.24,
    r * 0.17,
  );
}

function cloak(fx: Fx, { held, age, gone }: Moment<Lasting>) {
  const { x, y, color } = held,
    flung = smoothstep(0, 0.8, gone),
    alpha = smoothstep(-0.03, 0.05, age) * (1 - smoothstep(0.35, 1, gone)),
    breath = fx.reduced ? 0 : 0.03 * Math.sin(age * 5),
    front = y + FEET + 2;
  for (const side of [-1, 1]) {
    // Shut, the feathers fan down across its front; open, out to its side.
    for (let i = 0; i < FEATHERS; i++) {
      const u = i / (FEATHERS - 1),
        shut = fx.reduced
          ? 1 - flung
          : pop(clamp01((age - 0.02 * (FEATHERS - 1 - i)) / 0.16)) - flung,
        // From straight out (the first) round to almost straight down.
        folded = 0.32 + 1.12 * u + breath,
        spread = -0.85 + 0.95 * u,
        a = spread + (folded - spread) * shut,
        root = { x: x + side * (17 - 4 * u), y: y - 3 + 2 * u },
        long = 29 - 4 * u,
        tone = mixColour(color, MIND.violet, 0.5 - 0.42 * u);
      pinion(
        fx,
        i < 2 ? y + FEET - 4 : front,
        root,
        {
          x: root.x + side * Math.cos(a) * long,
          y: root.y + Math.sin(a) * long,
        },
        6.4,
        tone,
        alpha,
      );
    }
    eyespot(
      fx,
      front,
      { x: x + side * (20 + 12 * flung), y: y + 9 - 12 * flung },
      6.4 * smoothstep(0.08, 0.2, age),
      color,
      alpha,
    );
  }
}

/** Feathers shaken loose as the wings clap shut. */
const cast: MoveFx["cast"] = (scene, _a, x, y, _angle, color, shot) => {
  const fx = fxFor(scene),
    lasts = 0.7;
  shot(lasts * 1000, (k) =>
    flutter(
      fx,
      { x, y: y + 6 },
      12,
      fx.lavish ? 5 : 2,
      fx.reduced ? 20 : 44,
      k * lasts,
      lasts,
      [mixColour(color, MIND.violet, 0.4), MIND.pale],
      x + y,
    ),
  );
};

export const wingCloak: MoveFx = {
  cast,
  lasting: (scene, on) => hold(scene, `cloak:${on.id}`, { ...on }, GOES, cloak),
};
