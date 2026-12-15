/**
 * v8, "Open-mic night" (the owner's pick): a little theatre, and three
 * champions giving it everything. Cindrake belts at the stand, head back and
 * an arm flung up; Tidefin and Voltkit sing into the microphones in their
 * hands. A rockstar Quillpup has walked into the front of the big beam for
 * a set of its own, the speakers still run off Voltkit's tail, Lumoth (a
 * moth) is dizzy with all the lights, and the pit is full of backs and
 * neon sticks.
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
import {
  artPoint,
  both,
  inPaw,
  noGroundShadow,
  reach,
  singing,
  type Note,
} from "./perform";
import {
  cable,
  handMic,
  micStand,
  note,
  soundWaves,
  speaker,
  zap,
} from "./props";
import { confetti } from "./cheer";
import {
  backdrop,
  curtain,
  footlights,
  lamp,
  mirrorBall,
  pelmet,
  truss,
  washLight,
} from "./scenery";
import { boxShadow, castShadows, type Cast } from "./shadows";

const HERO: CharacterId = "cindrake";
const NIGHT = mix(EL("shadow"), 22, INK);
/** A side singer's widest part (Tidefin's gills), as a share of its height, from its centre. */
const ACT_REACH = 0.5;
/**
 * A champion's arm is drawn out from its side, so turned up at the rig's
 * joint it would hang in the air beside the body. This brings a raised arm
 * back onto its shoulder: art units towards the body and down, measured on
 * renders of the three singers.
 */
const ONTO_SHOULDER = { dx: 11, dy: 5 };
/** A raised arm's pose: its turn, and the nudge onto the shoulder (mirrored for the arm on our right). */
const raised = (arm: "armL" | "armR", turn: number) => ({
  r: turn,
  dx: arm === "armL" ? ONTO_SHOULDER.dx : -ONTO_SHOULDER.dx,
  dy: ONTO_SHOULDER.dy,
});
/** The party's colours: confetti, wash lights and the crowd's sparkles. */
const PARTY = [
  GOLD,
  PAPER,
  EL("water"),
  EL("psychic"),
  EL("nature"),
  token("hot"),
];
/** Wash lights on the truss: [x, where its beam lands, colour], x in safe heights from the middle. */
const WASHES: [number, number, string][] = [
  [-2.2, -1.5, EL("psychic")],
  [-1.35, -2.0, token("hot")],
  [1.35, 2.0, EL("water")],
  [2.2, 1.5, EL("psychic")],
];
/** How high the lamps hang over the stage floor, in safe heights. */
const LAMP_HEIGHT = 1.3;
/** How far back a shadow falls, as a share of its figure: the lamps are a little in front. */
const REACH = 0.36;
/** A lamp further to the side than this (safe heights) lights a figure too weakly to shadow it. */
const LAMP_RANGE = 1.2;

/**
 * A beam from a lamp at height top down to a pool on the floor at (x, y):
 * a soft-edged cone that fades as it falls, a brighter core, and the pool
 * it makes, brightest in the middle.
 */
function beam(
  id: string,
  x: number,
  top: number,
  y: number,
  r: number,
  c: string,
  o: number,
) {
  const cone = (k: number) =>
    `${x - r * 0.22 * k},${top} ${x + r * 0.22 * k},${top} ${x + r * k},${y} ${x - r * k},${y}`;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="${o * 0.2}"/></linearGradient>
    <radialGradient id="${id}-pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${mix(c, 60, "#fff")}" stop-opacity="${Math.min(1, o * 2.6)}"/><stop offset=".7" stop-color="${c}" stop-opacity="${o * 1.3}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
    <filter id="${id}-soft" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="${(r * 0.05).toFixed(1)}"/></filter></defs>
    <polygon points="${cone(1)}" fill="url(#${id})" filter="url(#${id}-soft)"/><polygon points="${cone(0.55)}" fill="url(#${id})" fill-opacity=".6"/>
    <ellipse cx="${x}" cy="${y}" rx="${r * 1.1}" ry="${r * 0.22}" fill="url(#${id}-pool)"/>`;
}

export function spotlight(f: Format) {
  const fr = frame(f);
  const { W, H, S, cx, base } = fr;
  const hero = el(HERO);
  const horizon = base - S * 0.44;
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
  // The back wall: dark drapes with little lights, behind everything.
  parts.push(
    svgLayer(
      fr,
      1,
      backdrop(W, S * 0.16, horizon, S * 0.34, mix(GOLD, 60, PAPER)),
    ),
  );
  // The side singers stand as far out as the safe area lets them, a little
  // smaller where it is narrow (the search art).
  const scale = Math.min(1, fr.half / 1.25);
  const actH = 0.84 * scale * S;
  const actX = fr.half - (actH / S) * ACT_REACH;
  const left = at(fr, -actX, 0.1);
  const right = at(fr, actX, 0.1);
  // The lamps hang high enough that the pelmet hides their yokes and stems.
  const lampY = S * 0.25;
  const lamps = [left.x, cx, right.x];
  /**
   * A figure's shadows: one per lamp near enough. A lamp to one side throws
   * the shadow out to the other, as long as the figure times how far aside
   * the lamp is over how high it hangs; its own lamp's falls straight back.
   */
  const casts = (x: number): Cast[] =>
    lamps
      .filter((lx) => Math.abs(x - lx) < LAMP_RANGE * S)
      .map((lx) => ({
        lean: (x - lx) / S / LAMP_HEIGHT / REACH,
        length: REACH,
        dark: Math.abs(x - lx) < S * 0.2 ? 0.62 : 0.5,
      }));
  const amp = at(fr, actX + 0.62 * scale, 0.02);
  const ampW = S * 0.36 * scale;
  const amps = amp.x + ampW < W;
  /** Every Quillpup on the stage is one size: they stand at one depth. */
  const pupH = S * 0.4;

  parts.push(
    svgLayer(
      fr,
      2,
      WASHES.map(([x, to, colour], k) =>
        washLight(
          `wash${k}`,
          cx + x * S,
          lampY - S * 0.03,
          S * 0.055,
          cx + to * S,
          horizon + S * 0.1,
          colour,
        ),
      ).join("") +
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
      truss(drape * 0.7, W - drape * 0.7, lampY - S * 0.2, S * 0.07) +
        mirrorBall(cx - S * 0.62, S * 0.36, S * 0.1, S * 0.2) +
        lamp(left.x, lampY, S * 0.115, el("tidefin")) +
        lamp(right.x, lampY, S * 0.115, el("voltkit")) +
        lamp(cx, lampY + S * 0.03, S * 0.145, mix(PAPER, 60, hero)) +
        confetti(W, lampY, lampY + S * 0.7, S * 0.04, PARTY) +
        curtain(W, "left", drape, lip - S * 0.06) +
        curtain(W, "right", drape, lip - S * 0.06) +
        pelmet(W, S * 0.16),
    ),
  );

  /** A champion on the stage with its shadows. */
  const onStage = (id: CharacterId, o: Fig, z: number) => {
    const look: Fig = {
      ...o,
      tweak: o.tweak ?? noGroundShadow,
      whole: true,
      shadow: false,
    };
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
  /** A singer: posed, its mouth open, with whatever it holds in its paw. */
  const singer = (
    id: CharacterId,
    o: Fig,
    sung: Note,
    held: (svg: string) => string,
    z: number,
  ) =>
    onStage(id, { ...o, tweak: both(singing(id, sung), held), edge: "rim" }, z);

  // The speakers, their shadows, and who sits on them: Mystowl in its
  // mortarboard has the one seat with a view; the DJ has the other. Both
  // are as deep on the stage as the singers, so they are drawn at that scale.
  const stage: string[] = [];
  if (amps) {
    const far = 2 * cx - amp.x;
    stage.push(
      boxShadow("sl", far, amp.y, ampW, {
        lean: (far - cx) / S / LAMP_HEIGHT / REACH / 2,
        length: REACH,
        dark: 0.5,
      }),
      boxShadow("sr", amp.x, amp.y, ampW, {
        lean: (amp.x - cx) / S / LAMP_HEIGHT / REACH / 2,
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
        h: actH * 0.9,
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
        h: pupH * scale,
        view: "front3q",
        z: 9,
      }),
    );
  }
  parts.push(svgLayer(fr, 4, stage.join("")));

  // The three singers, both paws at work (points below are in the art's own
  // units: the mouth is at about 100, 113). Each arm is drawn over the head,
  // so a raised paw shows.
  // Tidefin leans in: a microphone up beside its mouth, its other paw waving.
  const tideMic = reach("tidefin", "armR", "down", { x: 112, y: 122 });
  const tideWave = reach("tidefin", "armL", "down", { x: 54, y: 116 });
  singer(
    "tidefin",
    {
      ...left,
      h: actH,
      mood: "normal",
      pose: {
        armL: raised("armL", tideWave.turn),
        armR: tideMic.turn,
        head: 7,
        legL: 10,
        legR: -10,
      },
      rot: 6,
      light: el("tidefin"),
    },
    "aah",
    both(
      inPaw("armL", ""),
      inPaw("armR", handMic(tideMic.paw.x, tideMic.paw.y + 2, 104, 119, 27)),
    ),
    6,
  );
  // Voltkit throws its head back: a microphone at its mouth, a fist in the air.
  const voltMic = reach("voltkit", "armL", "down", { x: 88, y: 122 });
  const voltFist = reach("voltkit", "armR", "down", { x: 148, y: 108 });
  const powerLook: Fig = {
    ...right,
    h: actH,
    mood: "happy",
    pose: { armL: voltMic.turn, armR: raised("armR", voltFist.turn), head: 9 },
    rot: -5,
    light: el("voltkit"),
  };
  singer(
    "voltkit",
    powerLook,
    "belt",
    both(
      inPaw("armR", ""),
      inPaw("armL", handMic(voltMic.paw.x, voltMic.paw.y + 2, 96, 120, 27)),
    ),
    6,
  );
  // Cindrake, the rock singer: the stand tipped over towards it, one paw
  // gripping it, the other punching the air. The stand runs from the floor
  // through that paw to just under its mouth.
  const heroGrip = reach(HERO, "armL", "down", { x: 76, y: 146 });
  const heroFist = reach(HERO, "armR", "down", { x: 150, y: 110 });
  const micTip = { x: 94, y: 124 };
  const slope = (heroGrip.paw.x - micTip.x) / (heroGrip.paw.y - micTip.y);
  const standFoot = { x: micTip.x + slope * (178 - micTip.y), y: 178 };
  const standLength = Math.hypot(
    standFoot.x - micTip.x,
    standFoot.y - micTip.y,
  );
  singer(
    HERO,
    {
      x: cx,
      y: base,
      h: S * 0.97,
      mood: "happy",
      pose: {
        armL: heroGrip.turn,
        armR: raised("armR", heroFist.turn),
        head: -9,
      },
      light: mix(GOLD, 50, hero),
    },
    "belt",
    both(
      inPaw("armR", ""),
      inPaw(
        "armL",
        micStand(
          standFoot.x,
          standFoot.y,
          standLength / 1.2,
          (Math.atan2(micTip.x - standFoot.x, standFoot.y - micTip.y) * 180) /
            Math.PI,
        ),
      ),
    ),
    8,
  );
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
  // The song.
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
      notes
        .map(([x, up, r, c, tilt]) => {
          const p = at(fr, x, up);
          return note(p.x, p.y, S * r, c, tilt);
        })
        .join(""),
    ),
  );
  // The show-stealer: a rockstar Quillpup at the front of the hero's beam.
  const thief = at(fr, 0.44, 0.03);
  const thiefH = pupH;
  parts.push(
    castShadows(
      (x, y) => pet("pet-quillpup-rockstar", { x, y, h: thiefH, z: 0 }),
      thief,
      thiefH,
      casts(thief.x),
      3,
    ),
    pet("pet-quillpup-rockstar", { ...thief, h: thiefH, z: 10 }),
  );
  // Lumoth, a moth, drawn to the lights: out to the side, clear of the
  // lamps, and in the air, so it throws no shadow.
  parts.push(
    fig("lumoth", {
      ...at(fr, actX + 0.52, 1.02),
      h: S * 0.4,
      mood: "dizzy",
      rot: -14,
      tweak: noGroundShadow,
      edge: "rim",
      light: mix(PAPER, 60, hero),
      shadow: false,
      z: 6,
    }),
  );
  // Sound off the speakers, footlights along the stage's front, and the
  // crowd with its cheering: shouts, hearts and sparkles over the heads.
  if (amps)
    parts.push(
      svgLayer(
        fr,
        7,
        soundWaves(
          amp.x + ampW * 0.5,
          amp.y - ampW * 0.5,
          ampW * 0.5,
          1,
          PAPER,
        ) +
          soundWaves(
            2 * cx - amp.x - ampW * 0.5,
            amp.y - ampW * 0.5,
            ampW * 0.5,
            -1,
            PAPER,
          ),
      ),
    );
  parts.push(
    svgLayer(fr, 11, footlights(W, lip, S * 0.035, S * 0.3)),
    crowd(fr, hero),
  );
  return parts.join("");
}
