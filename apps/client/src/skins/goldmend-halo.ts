import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { PROFILE_HEAD_WIDTH, profileFaceOrder } from "../creature-profile";
import {
  ELEMENT_LIGHT,
  GLAZE,
  GOLDMEND_LOOK,
  HALO_OF,
  type GoldmendLook,
  type HaloKind,
} from "./goldmend-look";
import { r1, stageKit } from "./goldmend-kit";
import { headSpan, skullTop } from "./head-fit";
import type { Kit } from "./modern-designs";

/**
 * The Goldmend halo, in perspective (owner, 12 Dec: "vầng hào quang trên đầu
 * cho theo perspective, tức là phần nào cần che body tướng phần nào ko"): a
 * ring of light at the crown, seen from a little above. Its far half goes
 * behind the head and the ears (the `earFar` layer, drawn before them in
 * every view) and its near half in front, crossing the top of the head
 * above the brow (the head-top layer; on the head itself where a crest is
 * drawn behind the head in profile, as for the Void Knights' helms). A
 * champion whose head ends in a tall tip (Duskveil's hood, Terradon's
 * sapling) wears it round the tip, so the tip passes through it.
 */
const TILT = 0.32;

/** Where a champion's halo is in this view (outline units), and its half-width. */
export function haloPlace(
  k: Pick<Kit, "id" | "side" | "back">,
  look: GoldmendLook,
) {
  if (look.halo) {
    const [a, b] = headSpan(k, look.halo.y);
    return { x: (a + b) / 2, y: look.halo.y, r: look.halo.r };
  }
  // At the crown: a little wider than the head just below its top, so the
  // near half crosses the skull and the far half rises behind it.
  const top = skullTop(k);
  const [a, b] = headSpan(k, top + 8);
  return { x: (a + b) / 2, y: top - 3, r: Math.min(32, (b - a) / 2 + 5) };
}

/** One half of an ellipse: the far (upper) or near (lower) half. */
const halfArc = (x: number, y: number, rx: number, half: "far" | "near") => {
  const ry = rx * TILT;
  return half === "far"
    ? `M${r1(x - rx)} ${r1(y)}A${r1(rx)} ${r1(ry)} 0 0 1 ${r1(x + rx)} ${r1(y)}`
    : `M${r1(x + rx)} ${r1(y)}A${r1(rx)} ${r1(ry)} 0 0 1 ${r1(x - rx)} ${r1(y)}`;
};

/** The ring's half: a soft glow, a gold bevel, the element's light, a white-hot core. */
function band(d: string, light: string, hot: string, far: boolean) {
  // The far half is a shade dimmer: it is behind.
  const a = far ? 0.75 : 1;
  return (
    `<path d="${d}" fill="none" stroke="${light}" stroke-width="8" stroke-opacity="${0.5 * a}" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${GLAZE.giltDark}" stroke-width="3.8" stroke-linecap="round"${far ? ' stroke-opacity=".85"' : ""}/>` +
    `<path d="${d}" fill="none" stroke="${light}" stroke-width="2.5" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${hot}" stroke-width="0.9" stroke-linecap="round"/>`
  );
}

/** The element's marks round the ring, on the half they belong to. */
function marks(
  kind: HaloKind,
  x: number,
  y: number,
  rx: number,
  light: string,
  hot: string,
  ink: string,
  half: "far" | "near",
) {
  const ry = rx * TILT;
  const n = kind === "rays" ? 10 : kind === "stones" ? 6 : 8;
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / n;
    if (Math.sin(a) < 0 !== (half === "far")) continue;
    const px = x + Math.cos(a) * rx,
      py = y + Math.sin(a) * ry;
    // Marks on the far half read smaller (further away).
    const s = half === "far" ? 4.2 : 5;
    switch (kind) {
      case "bolts":
        out.push(
          `<path d="M${r1(px + 0.6)} ${r1(py - 0.5)}L${r1(px - 1.8)} ${r1(py - s * 1.3)}L${r1(px + 0.2)} ${r1(py - s * 1.3)}L${r1(px - 1.2)} ${r1(py - s * 2.6)}L${r1(px + 2.4)} ${r1(py - s)}L${r1(px + 0.4)} ${r1(py - s)}Z" fill="${light}" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round"/>`,
        );
        break;
      case "rays":
        out.push(
          `<path d="M${r1(px)} ${r1(py - 1)}L${r1(px)} ${r1(py - s * 2.2)}" stroke="${light}" stroke-width="2.4" stroke-opacity=".5" stroke-linecap="round"/><path d="M${r1(px)} ${r1(py - 1)}L${r1(px)} ${r1(py - s * 2.2)}" stroke="${hot}" stroke-width="1" stroke-linecap="round"/>`,
        );
        break;
      case "stones":
        out.push(
          `<path d="M${r1(px - s)} ${r1(py - 1.2)}L${r1(px - s * 0.7)} ${r1(py - s * 1.5)}L${r1(px + s * 0.2)} ${r1(py - s * 2)}L${r1(px + s)} ${r1(py - s * 1.1)}L${r1(px + s * 0.8)} ${r1(py - 0.8)}Z" fill="${light}" stroke="${ink}" stroke-width="0.8" stroke-linejoin="round"/>` +
            `<path d="M${r1(px - s * 0.7)} ${r1(py - s * 1.5)}L${r1(px + s * 0.1)} ${r1(py - s * 0.9)}L${r1(px + s)} ${r1(py - s * 1.1)}" fill="none" stroke="${hot}" stroke-width="0.9"/>`,
        );
        break;
      case "crescent": {
        const c = `M${r1(px - s * 0.4)} ${r1(py - s * 2.2)}A${r1(s * 1.1)} ${r1(s * 1.1)} 0 1 0 ${r1(px + s * 0.9)} ${r1(py - 0.4)}A${r1(s * 0.85)} ${r1(s * 0.85)} 0 1 1 ${r1(px - s * 0.4)} ${r1(py - s * 2.2)}Z`;
        out.push(
          `<path d="${c}" fill="${hot}" stroke="${light}" stroke-width="0.9"/>`,
        );
        break;
      }
      default:
        out.push(
          `<circle cx="${r1(px)}" cy="${r1(py - 1.5)}" r="1.4" fill="${hot}" stroke="${light}" stroke-width="0.8"/>`,
        );
    }
  }
  return out.join("");
}

/** The layer the near half goes on: the head-top, or the head where the crest is behind it. */
function nearPart(id: CharacterId, dir: Facing): CreaturePart {
  if (dir === "down") return "flame";
  const order = profileFaceOrder(id, dir);
  return order.indexOf("flame") >= 0 &&
    order.indexOf("flame") < order.indexOf("head")
    ? "head"
    : "flame";
}

/** The halo's two halves, by rig part; Stage III adds a second, wider ring. */
export function haloSvg(
  k: Kit,
  look: GoldmendLook,
  stage: number,
  dir: Facing,
): [CreaturePart, string][] {
  const { light, hot } = ELEMENT_LIGHT[look.element];
  const p = haloPlace(k, look);
  const kind = HALO_OF[look.element];
  const half = (h: "far" | "near") =>
    (stage >= 3
      ? band(halfArc(p.x, p.y - 2.5, p.r * 1.3, h), light, hot, h === "far")
      : "") +
    band(halfArc(p.x, p.y, p.r, h), light, hot, h === "far") +
    marks(kind, p.x, p.y, p.r, light, hot, k.ink, h);
  // Un-widened in profile, as a hat is (the head's layers are drawn wider there).
  const m = 1 / PROFILE_HEAD_WIDTH;
  const wrap = (svg: string) =>
    k.lume(
      "pulse",
      k.side
        ? `<g data-halo="1" transform="matrix(${+m.toFixed(5)} 0 0 1 ${+(100 - 100 * m).toFixed(3)} 0)">${svg}</g>`
        : `<g data-halo="1">${svg}</g>`,
      4,
      light,
    );
  return [
    ["earFar", wrap(half("far"))],
    [nearPart(k.id, dir), wrap(half("near"))],
  ];
}

/**
 * Where a champion's halo is in this view, in the head layer's own
 * coordinates (before the profile widening), and its half-width: what the
 * effects pass to the rig's `mount` so a moment lights the halo the fighter
 * wears rather than drawing a second one (goldmend-fx.ts).
 */
export function haloAnchor(
  id: CharacterId,
  dir: Facing,
  head: { cx: number; top: number },
) {
  const look = GOLDMEND_LOOK[id];
  if (!look) return undefined;
  const p = haloPlace(stageKit(id, dir, head, []), look);
  const m = 1 / PROFILE_HEAD_WIDTH;
  return {
    x: dir === "left" || dir === "right" ? 100 + (p.x - 100) * m : p.x,
    y: p.y,
    r: p.r,
  };
}
