import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { EIGHTH_COLOUR, NOTE_COLOURS } from "../../story/octave/note-colours";
import { leafNote, leafSeed, LEAF_NOTE } from "../leaf-note";
import { hash, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  contactShadow,
  disc,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Octave entrance (the story's finale): eight tree stumps push up out of the
 * floor behind the fighter, each higher than the last, like a scale. A seed
 * hops up them and lights each in its Keeper's colour; on the eighth it
 * sprouts into the eighth note, and all eight shine together.
 *
 * Seconds: the stumps are up by 0.55; the seed lands on the first at 0.42 and
 * on the eighth at 1.22, which has sprouted by 1.5; they sink away 2.0–2.5.
 */
const LENGTH = 2.5;
const FIRST = 0.42,
  STEP = 0.115,
  LAST = FIRST + STEP * 7;

const BARK = { ink: 0x24160f, deep: 0x4a3121, base: 0x7a5538, lit: 0xa67c50 };
const WOOD = { ring: 0xb88f5c, base: 0xe6c793, lit: 0xf8e6bf };
const MOSS = { shade: 0x4b6a2f, base: 0x7d9c49 };
/** What each stump shines in: its note's colour. The first note's is the
 *  brown of the wood itself, so it glows as embers do, or it never looks lit. */
const EMBER = 0xffa53a;
const COLOURS = [EMBER, ...NOTE_COLOURS.slice(1), EIGHTH_COLOUR];

/** Each stump: where it stands, four to each side of the fighter (the inner
 *  ones further back), and how high. */
const STUMPS = [15, 27, 40, 53, 68, 83, 98, 116].map((h, i) => {
  const x = [-143, -112, -81, -49, 46, 75, 102, 127][i];
  return {
    x,
    y: -11 - 10 * (1 - (x / 143) ** 2),
    w: i === 7 ? 22 : 18.5 + 1.5 * hash(i + 4),
    h,
  };
});
type Stump = (typeof STUMPS)[number];
/** How much of its width a stump's cut top is seen deep. */
const TOP = 0.3;

/** How far up stump `i` stands at `t`: pushed up in turn, last down first. */
const upAt = (t: number, i: number) =>
  pop(span(t, 0.02 + i * 0.045, 0.24 + i * 0.045)) *
  (1 - smoothstep(0, 1, span(t, 1.98 + (7 - i) * 0.03, 2.28 + (7 - i) * 0.03)));

/** When the seed lands on stump `i`, and how brightly it shines at `t`. */
const landsAt = (i: number) => FIRST + STEP * i;
const shineAt = (t: number, i: number) => {
  const own = smoothstep(landsAt(i) - 0.03, landsAt(i) + 0.05, t),
    after = mix(1, 0.62, smoothstep(landsAt(i) + 0.1, landsAt(i) + 0.4, t)),
    all = smoothstep(LAST, LAST + 0.16, t) * (1 - smoothstep(1.75, 2.1, t));
  return own * Math.max(after * (1 - smoothstep(1.8, 2.1, t)), all);
};

const ellipse = (x: number, y: number, rx: number, ry: number, n = 22): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { x: x + Math.cos(a) * rx, y: y + Math.sin(a) * ry };
  });

function stump(
  g: G,
  s: Stage,
  { x, y, w, h }: Stump,
  i: number,
  up: number,
  shine: number,
  plain: boolean,
) {
  // Solid until it is all but level with the floor.
  const a = Math.min(1, up * h * 0.3);
  if (a <= 0) return;
  const top = y - h * up,
    deep = w * TOP;
  contactShadow(g, s, { x, y: y + 3, w: w * 2.3 }, a);
  // Its trunk, spreading into roots where it meets the floor.
  const side = (way: number, k = 1): Pt[] =>
      [0, 0.45, 0.78, 1].map((q) => ({
        x: x + way * w * k * (1 + 0.34 * q ** 5),
        y: mix(top, y, q),
      })),
    foot = Array.from({ length: 9 }, (_, j) => {
      const q = (j / 8) * Math.PI;
      return {
        x: x + Math.cos(q) * w * 1.34,
        y: y + Math.sin(q) * deep * (1.1 + 0.22 * (j % 2)),
      };
    }),
    trunk = [...side(1), ...foot, ...side(-1).reverse()];
  solidShape(g, trunk.map(s.at), BARK.base, BARK.ink, 1.9 * s.u, a);
  const patch = (from: number, to: number, colour: number, alpha = 1) =>
    g.fillStyle(colour, alpha * a).fillPoints(
      [
        { x: x + from * w, y: top + deep * Math.sqrt(1 - from * from) * 0.9 },
        { x: x + to * w, y: top + deep * Math.sqrt(1 - to * to) * 0.9 },
        { x: x + to * w * 1.12, y: y + deep * 0.72 * Math.sqrt(1 - to * to) },
        {
          x: x + from * w * 1.12,
          y: y + deep * 0.72 * Math.sqrt(1 - from * from),
        },
      ].map(s.at),
      true,
    );
  patch(0.3, 0.99, BARK.deep);
  patch(-0.86, -0.5, BARK.lit, 0.9);
  // Grooves down the bark, each its own length.
  if (!plain && h * up > 14) {
    g.lineStyle(1.5 * s.u, BARK.ink, 0.6 * a);
    for (let j = 0; j < 4; j++) {
      const q = -0.66 + j * 0.42 + 0.1 * hash(i * 5 + j),
        from = mix(0.12, 0.4, hash(i * 7 + j)),
        to = mix(0.6, 0.98, hash(i * 3 + j + 9)),
        p = s.at({ x: x + q * w, y: mix(top + deep, y, from) }),
        r = s.at({ x: x + q * w * 1.06, y: mix(top + deep, y, to) });
      g.lineBetween(p.x, p.y, r.x, r.y);
    }
  }
  // Its colour runs down the bark from the top while it shines, and thins.
  if (shine > 0) {
    const reach = Math.min(34, h * up * 0.8),
      bands = plain ? 2 : 10;
    g.fillStyle(COLOURS[i], (0.62 / bands) * shine * a);
    for (let j = 1; j <= bands; j++) {
      const low = Array.from({ length: 9 }, (_, n) => {
        const q = (n / 8) * Math.PI;
        return {
          x: x + Math.cos(q) * w,
          y: top + (reach * j) / bands + Math.sin(q) * deep,
        };
      });
      g.fillPoints(
        [{ x: x + w, y: top }, ...low, { x: x - w, y: top }].map(s.at),
        true,
      );
    }
  }
  // The cut top: wood, its rings, and its note's light in it.
  const face = mixColour(WOOD.base, COLOURS[i], 0.86 * shine);
  solidShape(
    g,
    ellipse(x, top, w * 1.02, deep * 1.06).map(s.at),
    face,
    BARK.ink,
    1.9 * s.u,
    a,
  );
  g.fillStyle(mixColour(WOOD.lit, 0xffffff, shine), (0.55 + 0.3 * shine) * a);
  g.fillPoints(
    ellipse(x - w * 0.1, top - deep * 0.1, w * 0.62, deep * 0.6).map(s.at),
    true,
  );
  g.lineStyle(1.1 * s.u, mixColour(WOOD.ring, COLOURS[i], shine), 0.9 * a);
  for (const k of plain ? [0.5] : [0.8, 0.5, 0.24])
    g.strokePoints(
      ellipse(x - w * 0.04, top, w * k, deep * k, 18).map(s.at),
      true,
    );
  // Its light stands over the cut, thinning as it goes up.
  if (shine > 0) {
    g.fillStyle(
      mixColour(COLOURS[i], 0xffffff, 0.35),
      (plain ? 0.2 : 0.09) * shine * a,
    );
    for (let j = 1; j <= (plain ? 1 : 4); j++) {
      const p = s.at({ x, y: top - j * (plain ? 3 : 1.7) });
      g.fillEllipse(
        p.x,
        p.y,
        w * 2 * (0.95 - j * 0.07) * s.u,
        (deep * 2 + j * 1.6) * s.u * 0.95,
        20,
      );
    }
  }
  // Moss over the rim, on some.
  if (!plain && i % 3 === 1) {
    const lip = [0, 1, 2, 3, 4].map((j) => {
      const q = 0.62 * Math.PI + j * 0.13 * Math.PI;
      return { x: x + Math.cos(q) * w * 1.03, y: top + Math.sin(q) * deep };
    });
    const hang = lip.map((p, j) => ({ x: p.x, y: p.y + (j % 2 ? 9 : 4) }));
    g.fillStyle(MOSS.shade, a).fillPoints(
      [...lip, ...hang.reverse()].map(s.at),
      true,
    );
    g.fillStyle(MOSS.base, a).fillPoints(
      [...lip, ...hang.map((p) => ({ x: p.x, y: p.y - 3 }))].map(s.at),
      true,
    );
  }
}

/** The seed's foot: in from the left, a hop to each stump, still on the
 *  eighth. `squash`: flat as it lands (above 0), long in the air (below). */
function seedAt(t: number): Pt & { squash: number } {
  const spot = (i: number) => {
    const { x, y, h } = STUMPS[i];
    return { x, y: y - h * upAt(t, i) + 1 };
  };
  const k = (t - FIRST) / STEP,
    i = Math.min(7, Math.max(-1, Math.floor(k))),
    f = Math.min(1, k - i);
  const landed = (t - landsAt(Math.max(0, i))) / 0.07,
    press = i < 0 || landed > 1 ? 0 : Math.sin(landed * Math.PI);
  if (i >= 7) return { ...spot(7), squash: press };
  const from = i < 0 ? { x: STUMPS[0].x - 16, y: STUMPS[0].y - 78 } : spot(i),
    to = spot(i + 1),
    q = i < 0 ? span(t, FIRST - 0.24, FIRST) : f,
    hop = i < 0 ? 0 : 15;
  return {
    x: mix(from.x, to.x, q),
    y: mix(from.y, to.y, i < 0 ? q * q : q) - hop * 4 * q * (1 - q),
    squash: press - 0.5 * Math.sin(q * Math.PI),
  };
}

export const OCTAVE_ENTRANCE: DrawnEntrance = {
  length: LENGTH,
  still: 1.5,
  // The stairs are 346 wide: room past both ends, clear of the round corners.
  reach: { w: 404, h: 240, feet: 0.8 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      g = under,
      grown = span(t, LAST + 0.02, LAST + 0.3),
      all = smoothstep(LAST, LAST + 0.16, t) * (1 - smoothstep(1.75, 2.15, t));
    softPool(
      g,
      s,
      // As deep as the row of stumps, no more.
      { x: 0, y: -8, w: 330, flat: flat * 0.28 },
      LEAF_NOTE.base,
      0.5 * all,
      plain ? 5 : 11,
    );
    // The ones further back first.
    [3, 4, 2, 5, 1, 6, 0, 7].forEach((i) =>
      stump(g, s, STUMPS[i], i, upAt(t, i), shineAt(t, i), plain),
    );
    const away = 1 - smoothstep(1.98, 2.2, t),
      where = seedAt(t),
      p = s.at(where),
      seed = smoothstep(FIRST - 0.24, FIRST - 0.14, t) * away;
    if (grown <= 0) {
      leafSeed(g, p.x, p.y, 8.4 * s.u, seed, where.squash);
      return;
    }
    if (!plain) {
      g.fillStyle(LEAF_NOTE.lit, 0.022 * all);
      for (let r = 8; r <= 40; r += 4)
        disc(g, p.x + 4 * s.u, p.y - 20 * s.u, r * s.u);
    }
    leafNote(g, p.x, p.y - 10 * s.u, 14 * s.u, away, {
      fine: 2,
      grown: pop(grown),
      sway: 0.05 * Math.sin((t - LAST) * 6),
    });
  },
};
