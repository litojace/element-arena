// Prismell's own moments: chips knocked off its shell, gems that go round it
// when it is dizzy, the show it makes of a new chapter, and the bed of
// crystal it is left on.
import type { Moment, MomentKind } from "../kit/moments";
import { easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import {
  drawPanes,
  drawSplinters,
  drawTeeth,
  flare,
  FOOT,
  lit,
  shellOf,
  whole,
} from "./glass";
import { deep, GLASS, SPECTRUM } from "./palette";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 2,
  hurt: 0.8,
  stagger: 1.4,
  beaten: 3,
};
/** How long it draws the light in, and holds it (s). */
const DRAWS = 0.55,
  HOLDS = 0.1;
function chapter(stage: Stage, m: Moment) {
  const { shell } = shellOf(stage),
    { solid } = stage.fx,
    count = stage.low ? 7 : 12,
    ground = m.y + FOOT,
    out = m.age - DRAWS - HOLDS;
  if (out < 0) {
    // Gems come to it from all round, winding in.
    const u = m.age / DRAWS;
    for (let i = 0; i < count; i++) {
      const k = smooth((u - 0.22 * hash(m.seed + i)) / 0.78),
        a = (i / count) * TAU + k * 2.4,
        far = 240 * (1 - k);
      if (k < 1)
        stage.put(
          `gem-${Math.floor(u * 14 + i) % 4}`,
          shell.x + Math.cos(a) * far,
          ground + Math.sin(a) * far * 0.8,
          mix(26, ground - shell.y, k),
          {
            scale: 0.78 * (1 - 0.6 * k),
            tint: SPECTRUM[i % 6],
            alpha: smooth(u * 6) * smooth((1 - k) * 6),
            clear: true,
          },
        );
    }
    flare(
      solid,
      shell.x,
      shell.y,
      20 + 40 * smooth(u),
      GLASS.sun[1],
      smooth(u * 2),
      u,
    );
    return;
  }
  // One ring of every color runs out over the floor, and the gems with it.
  const u = out / 0.95;
  if (u < 1) {
    const r = mix(70, 340, easeOut(u) * 0.7 + u * 0.3),
      wide = mix(56, 26, u) * (stage.low ? 0.7 : 1),
      show = smooth(u / 0.06) * (1 - smooth((u - 0.4) / 0.6));
    drawPanes(stage, { x: m.x, y: ground }, whole(r + wide / 2, r - wide / 2), {
      size: 44,
      seed: m.seed,
      color: (across, chance) =>
        chance > 0.7
          ? GLASS.white
          : deep(SPECTRUM[Math.floor(across * 12) % 6], 0.25 * chance),
      alpha: (_, chance) => show * (0.55 + 0.35 * chance),
    });
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + 0.2 + u * 0.5,
        x = m.x + Math.cos(a) * r,
        y = ground + Math.sin(a) * r;
      if (stage.sees(x, y, 40, 130))
        stage.put(
          `gem-${Math.floor(out * 13 + i) % 4}`,
          x,
          y,
          24 + 92 * Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1 - 0.4 * u),
          {
            scale: 0.85,
            tint: SPECTRUM[i % 6],
            alpha: smooth(u * 9) * smooth((1 - u) / 0.3),
          },
        );
    }
  }
  const flash = 1 - smooth(out / 0.5);
  flare(solid, shell.x, shell.y, 150 * flash, GLASS.sun[1], flash, out);
}
/** Beaten: the last colors run out of its shell, and crystal grows where they fall. */
function beaten(stage: Stage, m: Moment) {
  const ground = m.y + FOOT,
    left = 1 - smooth((m.age - 2.2) / 0.8),
    count = stage.low ? 8 : 13;
  drawSplinters(
    stage,
    thrownRound(
      m.x,
      ground,
      40,
      stage.low ? 7 : 14,
      [80, 240],
      [220, 420],
      m.seed,
    ),
    m.age,
    { colors: SPECTRUM, up: 50, left: 1 - smooth((m.age - 0.8) / 0.4) },
  );
  for (let i = 0; i < count; i++) {
    const s = m.seed + i * 5,
      a = ((i + 0.4 * hash(s)) / count) * TAU;
    drawTeeth(
      stage,
      m.x + Math.cos(a) * (104 + 14 * hash(s + 1)),
      ground + Math.sin(a) * (50 + 8 * hash(s + 2)),
      (m.age - 0.12 - 0.05 * i) * 0.45,
      {
        scale: 0.5 + 0.28 * hash(s + 3),
        tint: lit(SPECTRUM[i % 6], 0.3),
        left,
        seed: s,
      },
    );
  }
}
export function drawMoment(stage: Stage, m: Moment) {
  if (m.kind === "chapter") return chapter(stage, m);
  if (m.kind === "beaten") return beaten(stage, m);
  const { shell, top } = shellOf(stage),
    ground = m.y + FOOT,
    dizzy = m.kind === "stagger";
  drawSplinters(
    stage,
    thrownRound(
      shell.x,
      ground,
      40,
      dizzy ? (stage.low ? 4 : 8) : 3,
      [50, 150],
      [90, 220],
      m.seed,
    ),
    m.age,
    {
      colors: SPECTRUM,
      up: ground - shell.y,
      size: 0.5,
      left: 1 - smooth((m.age - 0.45) / 0.35),
    },
  );
  if (!dizzy) return;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + m.age * 5;
    stage.put(
      `gem-${Math.floor(m.age * 10 + i) % 4}`,
      top.x + Math.cos(a) * 54,
      ground + 2 * Math.sin(a),
      ground - top.y + 12 + 13 * Math.sin(a),
      {
        scale: 0.42,
        tint: SPECTRUM[i * 2],
        alpha: smooth(m.age / 0.15) * smooth((1.4 - m.age) / 0.35),
        clear: true,
      },
    );
  }
}
