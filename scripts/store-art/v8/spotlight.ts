/**
 * v8, "Open-mic night" (the owner's pick): a little theatre, and three
 * champions giving it everything. Cindrake belts at the stand, head back and
 * an arm flung up; Tidefin and Voltkit sing into the microphones in their
 * hands. A rockstar Quillpup has walked into the front of the big beam for
 * a set of its own, the speakers still run off Voltkit's tail, Lumoth (a
 * moth) can't keep away from the lamp, and the pit is full of backs and
 * glow sticks.
 *
 * Light: three lamps hang above and in front of the three singers. Each
 * figure on the stage throws one shadow per lamp, back across the floor and
 * away from that lamp's side (shadows.ts); nothing in the air throws one.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, PAPER, el, fig, mix, px } from "../v7/kit";
import type { Fig, Format } from "../v7/kit";
import { token } from "../../app-store/compose";
import { crowd } from "./crowd";
import { at, cutBySides, frame, pet, svgLayer, type Frame } from "./kit";
import { artPoint, noGroundShadow, singing, type Note } from "./perform";
import { cable, handMic, micStand, note, speaker, zap } from "./props";
import { curtain, lamp, pelmet } from "./scenery";
import { boxShadow, castShadows, type Cast } from "./shadows";

const HERO: CharacterId = "cindrake";
const NIGHT = mix(EL("shadow"), 22, INK);
/** A side singer's widest part (Tidefin's gills), as a share of its height, from its centre. */
const ACT_REACH = 0.5;
/** How far a shadow leans for each safe height its figure stands to a lamp's side. */
const LEAN = 0.55;
/** A shadow's length on the stage, as a share of its figure: the lamps are high. */
const REACH = 0.4;

/** A beam from a lamp at height top down to a pool on the floor at (x, y). */
function beam(
  id: string,
  x: number,
  top: number,
  y: number,
  r: number,
  c: string,
  o: number,
) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="${o * 0.25}"/></linearGradient></defs>
    <polygon points="${x - r * 0.22},${top} ${x + r * 0.22},${top} ${x + r},${y} ${x - r},${y}" fill="url(#${id})"/>
    <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.2}" fill="${c}" fill-opacity="${o * 1.6}"/>`;
}

export function spotlight(f: Format) {
  const fr = frame(f);
  const { W, H, S, cx, base } = fr;
  const hero = el(HERO);
  const horizon = base - S * 0.3;
  const lip = base + S * 0.2;
  const parts: string[] = [];
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(ellipse ${px(S * 2.6)} ${px(S * 1.5)} at ${px(cx)} ${px(base - S * 0.55)}, ${mix(hero, 42, NIGHT)} 0, ${mix(EL("shadow"), 46, INK)} 45%, ${NIGHT} 80%, ${INK} 130%)"></div>`);
  // The stage floor, its lit back edge and its front; below it the pit,
  // lit by what spills off the stage.
  parts.push(
    svgLayer(
      fr,
      1,
      `<defs><linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(EL("shadow"), 40, INK)}"/><stop offset="1" stop-color="${mix(EL("shadow"), 26, INK)}"/></linearGradient>
       <radialGradient id="pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${mix(GOLD, 60, hero)}" stop-opacity=".95"/><stop offset=".6" stop-color="${hero}" stop-opacity=".5"/><stop offset="1" stop-color="${hero}" stop-opacity="0"/></radialGradient>
       <radialGradient id="spill" cx=".5" cy="0" r=".75"><stop offset="0" stop-color="${mix(hero, 55, EL("shadow"))}" stop-opacity=".75"/><stop offset="1" stop-color="${mix(EL("shadow"), 40, INK)}" stop-opacity=".9"/></radialGradient></defs>
       <rect x="0" y="${horizon}" width="${W}" height="${lip - horizon}" fill="url(#floor)"/>
       <line x1="0" y1="${horizon}" x2="${W}" y2="${horizon}" stroke="${mix(EL("shadow"), 70, PAPER)}" stroke-opacity=".35" stroke-width="${S * 0.008}"/>
       <rect x="0" y="${lip}" width="${W}" height="${H - lip}" fill="${mix(EL("shadow"), 30, INK)}"/>
       <rect x="0" y="${lip}" width="${W}" height="${H - lip}" fill="url(#spill)"/>
       <rect x="0" y="${lip}" width="${W}" height="${S * 0.05}" fill="${mix(EL("shadow"), 62, INK)}"/>
       <ellipse cx="${cx}" cy="${base - S * 0.02}" rx="${S * 1.05}" ry="${S * 0.2}" fill="url(#pool)"/>`,
    ),
  );
  // The side singers stand as far out as the safe area lets them, a little
  // smaller where it is narrow (the search art).
  const scale = Math.min(1, fr.half / 1.25);
  const actH = 0.84 * scale * S;
  const actX = fr.half - (actH / S) * ACT_REACH;
  const left = at(fr, -actX, 0.1);
  const right = at(fr, actX, 0.1);
  const lampY = S * 0.3;
  const lamps = [left.x, cx, right.x];
  /** A figure's shadows: one per lamp, leaning away from it, its own lamp's the darkest. */
  const casts = (x: number): Cast[] =>
    lamps.map((lx) => ({
      lean: ((x - lx) / S) * LEAN,
      length: REACH,
      dark: Math.abs(x - lx) < S * 0.2 ? 0.5 : 0.3,
    }));
  const amp = at(fr, actX + 0.62 * scale, 0.02);
  const ampW = S * 0.36 * scale;
  const amps = amp.x + ampW < W;

  parts.push(
    svgLayer(
      fr,
      2,
      beam("b0", left.x, lampY, left.y, actH * 0.42, el("tidefin"), 0.2) +
        beam("b1", right.x, lampY, right.y, actH * 0.42, el("voltkit"), 0.2) +
        beam(
          "bh",
          cx,
          lampY,
          base - S * 0.02,
          S * 0.62,
          mix(PAPER, 60, hero),
          0.26,
        ),
    ),
  );
  // The house: curtains down the sides, a pelmet across the top, and the
  // three lamps the beams come from.
  const drape = Math.max(S * 0.3, (W / 2 - (actX + 1.5) * S) * 0.9);
  parts.push(
    svgLayer(
      fr,
      5,
      lamp(left.x, lampY, S * 0.1, el("tidefin")) +
        lamp(right.x, lampY, S * 0.1, el("voltkit")) +
        lamp(cx, lampY + S * 0.04, S * 0.14, mix(PAPER, 60, hero)) +
        curtain(W, "left", drape, lip - S * 0.06) +
        curtain(W, "right", drape, lip - S * 0.06) +
        pelmet(W, S * 0.16),
    ),
  );

  /** A champion on the stage with its shadows. */
  const onStage = (id: CharacterId, o: Fig, z: number) => {
    const look: Fig = { ...o, tweak: o.tweak ?? noGroundShadow, shadow: false };
    const feet = { x: o.x, y: o.y - o.h * 0.05 };
    parts.push(
      castShadows(
        (x, y) =>
          fig(id, {
            ...look,
            x,
            y: y + o.h * 0.05,
            edge: "none",
            filter: undefined,
            z: 0,
          }),
        feet,
        o.h,
        casts(o.x),
        3,
      ),
      fig(id, { ...look, z }),
    );
    return look;
  };
  /**
   * A singer: posed, mouth open and, with `mic` (the side of its chest the
   * holding hand comes to: -1 our left, 1 our right), a microphone held up
   * under its mouth.
   */
  const singer = (
    id: CharacterId,
    o: Fig,
    sung: Note,
    mic: -1 | 1 | null,
    z: number,
  ) => {
    const look = onStage(
      id,
      { ...o, tweak: singing(id, sung), edge: "rim" },
      z,
    );
    if (mic) {
      // In the art's own units: the hands meet at the chest, the mouth is above.
      const held = artPoint(look, 100 + mic * 9, 140);
      const under = artPoint(look, 100 + mic * 5, 124);
      parts.push(
        svgLayer(
          fr,
          z + 1,
          handMic(
            held.x,
            held.y,
            under.x,
            under.y,
            Math.hypot(under.x - held.x, under.y - held.y) / 0.8,
          ),
        ),
      );
    }
    return artPoint(look, 100, 112);
  };

  // Duskveil, in a top hat, hoping not to be asked up.
  const lurk = at(fr, -actX - 1.02, 0.2);
  if (!cutBySides(fr, lurk.x, S * 0.5))
    onStage(
      "duskveil",
      {
        ...lurk,
        h: S * 0.5,
        look: { skin: "duskveil-starlight-idol" },
        mood: "focus",
        edge: "rim",
        light: mix(EL("shadow"), 50, INK),
        filter: "brightness(.55)",
      },
      3,
    );
  // The speakers, their shadows, and who sits on them: Mystowl in its
  // mortarboard has the one seat with a view; the DJ has the other.
  const stage: string[] = [];
  if (amps) {
    const far = 2 * cx - amp.x;
    stage.push(
      boxShadow("sl", far, amp.y, ampW, {
        lean: ((far - cx) / S) * LEAN * 0.5,
        length: REACH,
        dark: 0.5,
      }),
      boxShadow("sr", amp.x, amp.y, ampW, {
        lean: ((amp.x - cx) / S) * LEAN * 0.5,
        length: REACH,
        dark: 0.5,
      }),
      speaker(far, amp.y, ampW),
      speaker(amp.x, amp.y, ampW),
    );
    parts.push(
      fig("mystowl", {
        x: far,
        y: amp.y - ampW * 1.5 + S * 0.03,
        h: S * 0.42 * scale,
        look: { skin: "mystowl-scholar" },
        mood: "happy",
        tweak: noGroundShadow,
        edge: "rim",
        light: mix(EL("psychic"), 60, INK),
        filter: "brightness(.85)",
        shadow: false,
        z: 6,
      }),
      pet("pet-quillpup-dj", {
        x: amp.x,
        y: amp.y - ampW * 1.5 + S * 0.02,
        h: S * 0.34 * scale,
        view: "front3q",
        z: 9,
      }),
    );
  }
  parts.push(svgLayer(fr, 4, stage.join("")));

  // The three singers. Tidefin leans in, a hand flung out; Voltkit throws its
  // head back; Cindrake belts at the stand.
  singer(
    "tidefin",
    {
      ...left,
      h: actH,
      mood: "normal",
      pose: { armL: 110, armR: 80, head: 7, legL: 10, legR: -10 },
      rot: 6,
      light: el("tidefin"),
    },
    "aah",
    1,
    6,
  );
  const powerLook: Fig = {
    ...right,
    h: actH,
    mood: "happy",
    pose: { armL: -80, armR: -125, head: 9 },
    rot: -5,
    light: el("voltkit"),
  };
  singer("voltkit", powerLook, "belt", -1, 6);
  const heroLook: Fig = {
    x: cx,
    y: base,
    h: S * 0.97,
    mood: "happy",
    pose: { armL: -40, armR: -130, head: -9 },
    light: mix(GOLD, 50, hero),
  };
  const heroMouth = singer(HERO, heroLook, "belt", null, 8);
  // Voltkit's tail still powers the speakers; it sings through it.
  const tail = artPoint({ ...powerLook, edge: "rim" }, 168, 92);
  const wires: string[] = [];
  if (amps)
    wires.push(
      cable(
        tail.x,
        tail.y,
        amp.x - ampW * 0.5,
        amp.y - ampW * 0.3,
        S * 0.12,
        S * 0.012,
      ),
    );
  wires.push(
    zap(tail.x + S * 0.04, tail.y - S * 0.13, S * 0.045, 15),
    zap(tail.x + S * 0.14, tail.y - S * 0.02, S * 0.034, 40),
  );
  parts.push(svgLayer(fr, 7, wires.join("")));
  // The stand, its head just under Cindrake's mouth, and the song.
  const foot = { x: cx - S * 0.36, y: base + S * 0.03 };
  const tip = { x: heroMouth.x - S * 0.07, y: heroMouth.y + S * 0.075 };
  const standH = Math.hypot(tip.x - foot.x, tip.y - foot.y) / 1.2;
  const notes = [
    [-0.5, 0.92, 0.05, GOLD, -12],
    [0.5, 0.98, 0.06, PAPER, 10],
    [-0.36, 1.1, 0.04, PAPER, 8],
    [0.45, 0.52, 0.04, GOLD, -8],
    [-0.78, 1.0, 0.045, GOLD, 12],
    [0.86, 1.06, 0.04, PAPER, -10],
    [-0.2, 1.3, 0.035, GOLD, -6],
    [1.1, 0.9, 0.035, GOLD, 8],
    [-1.12, 0.84, 0.035, PAPER, -8],
  ] as const;
  parts.push(
    svgLayer(
      fr,
      9,
      micStand(
        foot.x,
        foot.y,
        standH,
        (Math.atan2(tip.x - foot.x, foot.y - tip.y) * 180) / Math.PI,
      ) +
        notes
          .map(([x, up, r, c, tilt]) => {
            const p = at(fr, x, up);
            return note(p.x, p.y, S * r, c, tilt);
          })
          .join(""),
    ),
  );
  // The show-stealer: a rockstar Quillpup at the front of the hero's beam.
  const thief = at(fr, 0.42, -0.04);
  const thiefH = S * 0.4;
  parts.push(
    castShadows(
      (x, y) => pet("pet-quillpup-rockstar", { x, y, h: thiefH, z: 0 }),
      thief,
      thiefH,
      casts(thief.x),
      9,
    ),
    pet("pet-quillpup-rockstar", { ...thief, h: thiefH, z: 10 }),
  );
  // Lumoth, a moth, at the lamp: in the air, so it throws no shadow.
  parts.push(
    fig("lumoth", {
      ...at(fr, 0.24, 1.14),
      h: S * 0.42,
      mood: "dizzy",
      rot: 16,
      tweak: noGroundShadow,
      edge: "rim",
      light: mix(PAPER, 60, hero),
      shadow: false,
      z: 6,
    }),
  );
  // Firefly Sproutlings over the pit (in the air too): this concert's lighters.
  [-1.18, 1.18, -2.3, 2.3].forEach((x, i) => {
    const p = at(fr, x, -0.16);
    if (cutBySides(fr, p.x, S * 0.3)) return;
    parts.push(
      pet("pet-sproutling-firefly", {
        ...p,
        h: S * 0.22,
        flip: i % 2 === 1,
        z: 17,
      }),
    );
  });
  parts.push(crowd(fr, hero));
  return parts.join("");
}
