/**
 * v8a, "Open-mic night": Cindrake has the spotlight and the microphone,
 * and nobody else on stage is helping. A rockstar Quillpup has walked into
 * the beam for a set of its own, Voltkit is powering the speakers through
 * its tail, Lumoth (a moth) can't keep away from the lamp, and the crowd
 * in the dark waves glow sticks, all but Mossloth, who faces the wrong way.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, PAPER, el, fig, mix, px } from "../v7/kit";
import type { Fig, Format } from "../v7/kit";
import { token } from "../../app-store/compose";
import { at, cutBySides, frame, pet, svgLayer, type Frame } from "./kit";
import { cable, glowStick, micStand, note, speaker, zap } from "./props";
import { curtain, lamp, pelmet } from "./scenery";

const HERO: CharacterId = "cindrake";
const NIGHT = mix(EL("shadow"), 22, INK);
/** A side act's widest part (Tidefin's gills), as a share of its height, from its centre. */
const ACT_REACH = 0.5;
/**
 * The crowd, seen from behind at the foot of the stage: [id, x, height,
 * glow stick colour or none]. Mossloth alone faces us.
 */
type Fan = [CharacterId, number, number, string | null, Fig["dir"]];
const CROWD: Fan[] = [
  ["astrabun", -0.92, 0.5, EL("psychic"), "up"],
  ["pangrove", 0.95, 0.5, EL("nature"), "up"],
  ["mossloth", -1.5, 0.5, null, "down"],
  ["auralynx", 1.52, 0.52, EL("aura"), "up"],
  ["wombolder", -2.08, 0.52, GOLD, "up"],
  ["halcyra", 2.1, 0.5, token("hot"), "up"],
  ["glacelle", -2.64, 0.5, EL("water"), "up"],
  ["pyranda", 2.66, 0.5, EL("fire"), "up"],
];

/** A beam from above the canvas down to a pool on the floor at (x, y). */
function beam(
  fr: Frame,
  id: string,
  x: number,
  y: number,
  r: number,
  c: string,
  o: number,
) {
  const top = -fr.H * 0.05;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="${o * 0.25}"/></linearGradient></defs>
    <polygon points="${x - r * 0.22},${top} ${x + r * 0.22},${top} ${x + r},${y} ${x - r},${y}" fill="url(#${id})"/>
    <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.2}" fill="${c}" fill-opacity="${o * 1.6}"/>`;
}

export function spotlight(f: Format) {
  const fr = frame(f);
  const { W, H, S, cx, base } = fr;
  const hero = el(HERO);
  const horizon = base - S * 0.3;
  const parts: string[] = [];
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(ellipse ${px(S * 2.6)} ${px(S * 1.5)} at ${px(cx)} ${px(base - S * 0.55)}, ${mix(hero, 42, NIGHT)} 0, ${mix(EL("shadow"), 46, INK)} 45%, ${NIGHT} 80%, ${INK} 130%)"></div>`);
  // The stage: darker than the wall, a lit line where they meet, and its
  // front edge, below which the crowd stands.
  const lip = base + S * 0.2;
  parts.push(
    svgLayer(
      fr,
      1,
      `<defs><linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(EL("shadow"), 34, INK)}"/><stop offset="1" stop-color="${mix(EL("shadow"), 20, INK)}"/></linearGradient>
       <radialGradient id="pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${mix(GOLD, 60, hero)}" stop-opacity=".95"/><stop offset=".6" stop-color="${hero}" stop-opacity=".5"/><stop offset="1" stop-color="${hero}" stop-opacity="0"/></radialGradient></defs>
       <rect x="0" y="${horizon}" width="${W}" height="${lip - horizon}" fill="url(#floor)"/>
       <line x1="0" y1="${horizon}" x2="${W}" y2="${horizon}" stroke="${mix(EL("shadow"), 70, PAPER)}" stroke-opacity=".35" stroke-width="${S * 0.008}"/>
       <rect x="0" y="${lip}" width="${W}" height="${H - lip}" fill="${INK}"/>
       <rect x="0" y="${lip}" width="${W}" height="${S * 0.05}" fill="${mix(EL("shadow"), 55, INK)}"/>
       <ellipse cx="${cx}" cy="${base - S * 0.02}" rx="${S * 1.05}" ry="${S * 0.2}" fill="url(#pool)"/>`,
    ),
  );
  // The side acts stand as far out as the safe area lets them, a little
  // smaller where it is narrow (the search art).
  const scale = Math.min(1, fr.half / 1.25);
  const actH = 0.84 * scale;
  const actX = fr.half - actH * ACT_REACH;
  const dancer = at(fr, -actX, 0.1);
  const power = at(fr, actX, 0.1);
  const amp = at(fr, actX + 0.62 * scale, 0.02);
  const ampW = S * 0.36 * scale;
  // Duskveil, who would rather not be seen: only just lit, at the back.
  const lurk = at(fr, -actX - 1.02, 0.2);
  if (!cutBySides(fr, lurk.x, S * 0.5))
    parts.push(
      fig("duskveil", {
        look: { skin: "duskveil-starlight-idol" },
        ...lurk,
        h: S * 0.5,
        mood: "focus",
        edge: "rim",
        light: mix(EL("shadow"), 50, INK),
        filter: "brightness(.5)",
        z: 2,
      }),
    );
  parts.push(
    svgLayer(
      fr,
      4,
      beam(fr, "b0", dancer.x, dancer.y, actH * S * 0.42, el("tidefin"), 0.2) +
        beam(fr, "b1", power.x, power.y, actH * S * 0.42, el("voltkit"), 0.2) +
        beam(
          fr,
          "bh",
          cx,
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
      lamp(dancer.x, S * 0.3, S * 0.1, el("tidefin")) +
        lamp(power.x, S * 0.3, S * 0.1, el("voltkit")) +
        lamp(cx, S * 0.34, S * 0.14, mix(PAPER, 60, hero)) +
        curtain(W, "left", drape, lip - S * 0.06) +
        curtain(W, "right", drape, lip - S * 0.06) +
        pelmet(W, S * 0.16),
    ),
  );
  // Mystowl, in its mortarboard, has found the one seat with a view.
  if (amp.x + ampW < W)
    parts.push(
      fig("mystowl", {
        x: 2 * cx - amp.x,
        y: amp.y - ampW * 1.5 + S * 0.03,
        h: S * 0.42 * scale,
        look: { skin: "mystowl-scholar" },
        mood: "focus",
        edge: "rim",
        light: mix(EL("psychic"), 60, INK),
        filter: "brightness(.8)",
        shadow: false,
        z: 6,
      }),
    );
  // Tidefin dances; Voltkit strains: its tail is what the speakers run on.
  parts.push(
    fig("tidefin", {
      ...dancer,
      h: actH * S,
      mood: "happy",
      pose: { armL: 110, armR: -110, legL: 12, legR: -12 },
      rot: -7,
      edge: "rim",
      light: el("tidefin"),
      z: 6,
    }),
    fig("voltkit", {
      ...power,
      h: actH * S,
      mood: "hurt",
      edge: "rim",
      light: el("voltkit"),
      z: 6,
    }),
  );
  const tail = { x: power.x + actH * S * 0.34, y: power.y - actH * S * 0.5 };
  const stage: string[] = [];
  if (amp.x + ampW < W) {
    stage.push(
      speaker(2 * cx - amp.x, amp.y, ampW),
      speaker(amp.x, amp.y, ampW),
      cable(
        tail.x,
        tail.y,
        amp.x - ampW * 0.5,
        amp.y - ampW * 0.3,
        S * 0.12,
        S * 0.012,
      ),
    );
    // The DJ, a Quillpup in headphones, on top of its speaker.
    parts.push(
      pet("pet-quillpup-dj", {
        x: amp.x,
        y: amp.y - ampW * 1.5 + S * 0.02,
        h: S * 0.34 * scale,
        view: "front3q",
        z: 9,
      }),
    );
  }
  stage.push(
    zap(tail.x + S * 0.02, tail.y - S * 0.14, S * 0.05, 15),
    zap(tail.x + S * 0.14, tail.y - S * 0.04, S * 0.036, 40),
    zap(power.x - actH * S * 0.36, power.y - actH * S * 0.8, S * 0.04, -25),
  );
  parts.push(svgLayer(fr, 7, stage.join("")));
  // The singer, and the song.
  parts.push(
    fig(HERO, {
      x: cx,
      y: base,
      h: S * 0.97,
      mood: "happy",
      pose: { armL: 50, armR: -120 },
      edge: "rim",
      light: mix(GOLD, 50, hero),
      z: 8,
    }),
  );
  const notes = [
    [-0.5, 0.92, 0.05, GOLD, -12],
    [0.5, 0.98, 0.06, PAPER, 10],
    [-0.36, 1.1, 0.04, PAPER, 8],
    [0.6, 0.66, 0.045, GOLD, -8],
    [0.42, 0.36, 0.035, GOLD, 14],
    [-0.78, 1.0, 0.045, GOLD, 12],
    [0.86, 1.06, 0.04, PAPER, -10],
    [-0.2, 1.3, 0.035, GOLD, -6],
  ] as const;
  parts.push(
    svgLayer(
      fr,
      9,
      micStand(cx - S * 0.38, base + S * 0.02, S * 0.3, 30) +
        notes
          .map(([x, up, r, c, tilt]) => {
            const p = at(fr, x, up);
            return note(p.x, p.y, S * r, c, tilt);
          })
          .join(""),
    ),
  );
  // The show-stealer: a rockstar Quillpup at the front of the hero's beam.
  const thief = at(fr, 0.4, -0.16);
  parts.push(
    svgLayer(
      fr,
      9,
      `<ellipse cx="${thief.x}" cy="${thief.y - S * 0.01}" rx="${S * 0.2}" ry="${S * 0.045}" fill="${token("hot")}" fill-opacity=".45"/>`,
    ),
    pet("pet-quillpup-rockstar", { ...thief, h: S * 0.4, z: 10 }),
  );
  // Lumoth, a moth, and the lamp.
  const moth = at(fr, 0.24, 1.14);
  parts.push(
    fig("lumoth", {
      ...moth,
      h: S * 0.42,
      mood: "dizzy",
      rot: 16,
      edge: "rim",
      light: mix(PAPER, 60, hero),
      shadow: false,
      z: 6,
    }),
  );
  // The crowd at the foot of the stage, whole or not at all.
  const sticks: string[] = [];
  CROWD.forEach(([id, x, h, stick, dir], i) => {
    const p = at(fr, x, -0.72);
    if (cutBySides(fr, p.x, h * S)) return;
    parts.push(
      fig(id, {
        ...p,
        h: h * S,
        dir,
        mood: "happy",
        pose: dir === "up" ? { armL: 120, armR: -120 } : undefined,
        edge: "rim",
        light: mix(hero, 70, INK),
        filter: "brightness(.86) saturate(.95)",
        shadow: false,
        z: 12,
      }),
    );
    if (stick)
      sticks.push(
        glowStick(
          p.x + (i % 2 ? 1 : -1) * h * S * 0.36,
          p.y - h * S * 0.62,
          S * 0.15,
          i % 2 ? 18 : -18,
          stick,
        ),
      );
  });
  // Firefly Sproutlings over the crowd: the lighters of this concert.
  [
    [-1.21, -0.2],
    [1.24, -0.22],
    [-2.36, -0.18],
    [2.4, -0.2],
  ].forEach(([x, up], i) => {
    const p = at(fr, x, up);
    if (cutBySides(fr, p.x, S * 0.3)) return;
    parts.push(
      pet("pet-sproutling-firefly", {
        ...p,
        h: S * 0.24,
        flip: i % 2 === 1,
        z: 13,
      }),
    );
  });
  // Two pets have the best places, in the middle, and are too small to
  // block anyone's view.
  const DIM = "brightness(.86) saturate(.95)";
  const front = at(fr, 0, -0.72);
  parts.push(
    pet("pet-shellkin-gentleman", {
      x: front.x - S * 0.3,
      y: front.y,
      h: S * 0.4,
      view: "back",
      filter: DIM,
      z: 12,
    }),
    pet("pet-quillpup-party", {
      x: front.x + S * 0.32,
      y: front.y,
      h: S * 0.34,
      view: "back",
      filter: DIM,
      z: 12,
    }),
    svgLayer(fr, 13, sticks.join("")),
  );
  return parts.join("");
}
