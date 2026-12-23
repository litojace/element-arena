// How today's Lumiwick lays each of its parts (boss-lumiwick-paint.ts).
import {
  VIEW_YAW,
  armStates,
  clamp,
  lerp,
  makeView,
  surf,
  yS,
} from "../../boss-lumiwick-shape";
import type { LumiParts } from "./skeleton";

/** Scorch marks that appear as it heats up: angle, height, drawing, size. */
const MARKS = [
  { ph: 2, phi: -1.25, y: 44, n: "burn_0", s: 1 },
  { ph: 2, phi: 1.55, y: -30, n: "burn_1", s: 1 },
  { ph: 2, phi: 2.6, y: 20, n: "burn_2", s: 1 },
  { ph: 2, phi: -2.3, y: -22, n: "burn_0", s: 0.9 },
  { ph: 2, phi: 0.8, y: 54, n: "burn_2", s: 0.75 },
  { ph: 3, phi: -1.55, y: -8, n: "hole", s: 0.9 },
  { ph: 3, phi: 2.0, y: 48, n: "hole", s: 1 },
  { ph: 3, phi: -1.9, y: 10, n: "burn_1", s: 1.1 },
  { ph: 3, phi: 3.0, y: -36, n: "hole", s: 0.9 },
  { ph: 3, phi: 1.15, y: 14, n: "burn_0", s: 0.85 },
  { ph: 3, phi: -0.4, y: 60, n: "burn_1", s: 0.8 },
];
const MARKED = VIEW_YAW.map((yaw) => {
  const V = makeView(yaw);
  return MARKS.map((m) => ({
    ...m,
    q: V.P(surf(m.phi, m.y, 0.4)),
    c: Math.cos(m.phi + yaw),
  }));
});
const CURL_TIP = VIEW_YAW.map((yaw) => makeView(yaw).P({ x: 0, y: 30, z: 13 }));
const HEAT_BY_PHASE = [0, 0, 0.28, 0.55];

export const TODAYS_PARTS: LumiParts = {
  arm({ P, view, live, upright, place }, side, at, rot) {
    const pose = side === "L" ? P.al : P.ar,
      mirrored = (view === 0 || view === 4) && side === "R",
      k = armStates(pose) > 1 ? (side === "L" ? P.flutL : P.flutR) : 0;
    const lay = (key: string, state: number, alpha: number) =>
      place(
        key,
        `arm_${view}_${mirrored ? "L" : side}_${pose}_${state}`,
        upright,
        at.x,
        at.y,
        rot,
        alpha,
        mirrored ? -1 : 1,
        1,
      );
    if (k < 0.02) lay(`arm${side}`, 0, live);
    else if (k > 0.98) lay(`arm${side}`, 1, live);
    else {
      lay(`arm${side}`, 0, live * clamp(2 - 2 * k));
      lay(`arm${side}b`, 1, live * clamp(2 * k));
    }
  },
  // the wick flame under the hem, behind the hoop
  wick({ P, upright, place }, at, size) {
    if (size <= 0.04) return;
    const i = Math.floor(P.wickF) % 3,
      k = P.wickF - Math.floor(P.wickF),
      wide = Math.min(1.6, 0.75 + size * 0.25);
    const lay = (key: string, n: number, alpha: number) =>
      place(
        key,
        `wick_${n}`,
        upright,
        at.x,
        at.y,
        P.wickRot,
        alpha,
        wide,
        size,
      );
    lay("wick", i, 1 - k * 0.6);
    lay("wickb", (i + 1) % 3, k);
  },
  halo({ P, phase, live, upright, sy, hemY, place }) {
    const size = 1 + 0.05 * phase + P.flare * 0.15;
    place(
      "halo",
      "halo",
      upright,
      0,
      yS(10) * sy + hemY * (1 - sy),
      0,
      (0.32 + 0.1 * phase + 0.3 * P.flare + 0.2 * P.heat) *
        ((1 - P.dim) * live),
      size,
      size,
      true,
    );
  },
  paper({ P, view, phase, live, body, place }) {
    if (P.dim < 0.99) place("body", `body_${view}`, body, 0, 0, 0, live);
    if (P.dim > 0.01) place("dim", `dim_${view}`, body, 0, 0, 0, P.dim * live);
    const heat =
      (HEAT_BY_PHASE[phase] + P.heat * 0.45 + P.flare * 0.25) *
      (1 - P.dim) *
      live;
    place("heat", "heat", body, 0, 0, 0, heat, 1, 1, true);
    MARKED[view].forEach((mark, i) => {
      if (phase >= mark.ph && mark.c > 0.2)
        place(
          `mark${i}`,
          mark.n,
          body,
          mark.q.x,
          mark.q.y,
          0,
          live,
          mark.s * Math.pow(mark.c, 0.8),
          mark.s,
        );
    });
  },
  // the crown curl, lit from phase 2
  crown({ P, view, phase, live, upright, place }, at) {
    place("curl", `curl_${view}`, upright, at.x, at.y, P.curlRot, live);
    const c = Math.cos(P.curlRot),
      s = Math.sin(P.curlRot),
      up = CURL_TIP[view],
      tip = {
        x: at.x + up.x * c - up.y * s,
        y: at.y + up.x * s + up.y * c,
      };
    if (phase >= 2 && live > 0.5 && P.dim < 0.5) {
      const size = phase >= 3 ? 0.5 : 0.36;
      place(
        "curlFlame",
        `flame_${Math.floor(P.wickF) % 3}`,
        upright,
        tip.x,
        tip.y + 4,
        0,
        0.95,
        size,
        size * P.flick,
        true,
      );
    }
    return tip;
  },
  // the flame heart, shown when grounded
  heart({ P, upright, place }, at) {
    if (P.heart <= 0.01) return;
    const pulse = 1 + Math.sin(P.clock * 5) * 0.06;
    place(
      "heart",
      "heart",
      upright,
      at.x,
      at.y,
      0,
      P.heart,
      pulse * lerp(0.5, 0.8, P.heart),
    );
  },
};
