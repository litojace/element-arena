/**
 * A champion's open eye, each in its own shape (EYE_STYLE), so faces read
 * apart: a big glossy chibi eye, a dark shape holding an element-coloured
 * iris, a pupil and catchlights. What it holds is what looks round.
 */
import type { EyeStyle } from "../creature-design";
import { owlRings } from "../skins/owl-eye";
import type { gazeShift } from "./story-faces";

type Looks = ReturnType<typeof gazeShift>;
type Ellipse = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
) => string;

interface StyledEye {
  x: number;
  y: number;
  w: number;
  h: number;
  /** The iris's colour. */
  ring: string;
  style: EyeStyle;
}
/** The face it is on, and what it is drawn with. */
interface EyeFace {
  /** +1 when the nose is to the right of this eye, -1 to the left. */
  toNose: number;
  profile: boolean;
  /** At rest: the shapes with a brow of their own show it. */
  resting: boolean;
  /** Where it looks (story-faces.ts), if it is told. */
  looks: Looks;
  ink: string;
  /** The champion's own dark, for lid lines and brows. */
  dark: string;
  skin: string | null;
  e: Ellipse;
  iris: Ellipse;
  sparkle: (x: number, y: number, r: number) => string;
  /** The eye's own big catchlight, unless a finish takes its place. */
  ownGlint: (svg: string) => string;
}

const n = (v: number) => +v.toFixed(2);

/** What is inside an eye of `w` by `h`, moved to where it looks. */
export const lookingFrom = (svg: string, looks: Looks, w: number, h: number) =>
  looks && svg
    ? `<g transform="translate(${n(looks.x * w)} ${n(looks.y * h)})">${svg}</g>`
    : svg;

export function styledEye(
  { x, y, w, h, ring, style }: StyledEye,
  { toNose: k, profile, resting, looks, ink, dark, skin, ...art }: EyeFace,
) {
  const { e, iris, sparkle, ownGlint } = art;
  /** The eye's dark shape, and what it holds, which is what looks round. */
  const holding = (shape: string, inside: string) =>
    looks
      ? `${shape}<clipPath id="look${n(x * 10)}">${shape}</clipPath><g clip-path="url(#look${n(x * 10)})">${lookingFrom(inside, looks, w, h)}</g>`
      : shape + inside;
  const glints = `${ownGlint(e(x - w * 0.3, y - h * 0.36, w * 0.44, h * 0.38, "#ffffff"))}<circle cx="${n(x + w * 0.38)}" cy="${n(y + h * 0.34)}" r="${n(w * 0.17)}" fill="#fff"/><circle cx="${n(x + w * 0.42)}" cy="${n(y - h * 0.5)}" r="${n(w * 0.09)}" fill="#fff"/>`;
  const round = (lights: string) =>
    holding(
      e(x, y, w, h, ink),
      `${iris(x, y + h * 0.3, w * 0.74, h * 0.52, ring)}${e(x, y + h * 0.22, w * 0.42, h * 0.4, ink)}${lights}`,
    );
  if (style === "sparkle")
    // Star-shaped catchlights: the hyperactive look.
    return round(
      `${ownGlint(sparkle(n(x - w * 0.26), n(y - h * 0.3), n(w * 0.5)) + sparkle(n(x + w * 0.42), n(y - h * 0.52), n(w * 0.2)))}<circle cx="${n(x + w * 0.36)}" cy="${n(y + h * 0.36)}" r="${n(w * 0.15)}" fill="#fff"/>`,
    );
  if (style === "fierce") {
    // A slightly flattened upper lid, tipped a little toward the nose: cocky, not cross.
    const shape = `M${n(x - k * w)} ${y}A${n(w)} ${n(h)} 0 0 ${k === 1 ? 0 : 1} ${n(x + k * w)} ${y}Q${n(x + k * w)} ${n(y - h * 0.62)} ${n(x + k * w * 0.4)} ${n(y - h * 0.76)}Q${x} ${n(y - h * 0.9)} ${n(x - k * w * 0.45)} ${n(y - h * 0.9)}Q${n(x - k * w)} ${n(y - h * 0.84)} ${n(x - k * w)} ${y}Z`;
    return holding(
      `<path d="${shape}" fill="${ink}"/>`,
      `${iris(x, y + h * 0.28, w * 0.72, h * 0.5, ring)}${e(x, y + h * 0.2, w * 0.4, h * 0.36, ink)}${ownGlint(e(x - k * w * 0.22, y - h * 0.24, w * 0.4, h * 0.32, "#ffffff"))}<circle cx="${n(x + k * w * 0.32)}" cy="${n(y + h * 0.36)}" r="${n(w * 0.15)}" fill="#fff"/>${e(x + k * w * 0.38, y - h * 0.48, w * 0.09, h * 0.08, "#ffd34d")}`,
    );
  }
  if (style === "dewy") {
    // Extra-glossy eyes with lashes and a lower shine: dreamy.
    // Three lashes on the outer, upper edge, each pointing straight outward.
    const lashes = [0.35, 0.7, 1.05]
      .map((t) => {
        const a = Math.PI + t,
          dx = k * Math.cos(a),
          dy = Math.sin(a);
        return `M${n(x + dx * w)} ${n(y + dy * h)}l${n(dx * 5)} ${n(dy * 5)}`;
      })
      .join("");
    return `${round(`${glints}<path d="M${n(x - w * 0.5)} ${n(y + h * 0.55)}Q${x} ${n(y + h * 0.82)} ${n(x + w * 0.5)} ${n(y + h * 0.55)}" stroke="#ffffff" stroke-width="2" opacity=".55" fill="none" stroke-linecap="round"/>${ownGlint(sparkle(n(x + k * w * 0.05), n(y + h * 0.1), n(w * 0.14)))}`)}<path d="${lashes}" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  }
  if (style === "drop") {
    // A water-drop catchlight.
    const cx = x - w * 0.27,
      cy = y - h * 0.26,
      r = w * 0.27;
    return round(
      `${ownGlint(`<path d="M${n(cx)} ${n(cy - r * 1.55)}C${n(cx + r * 0.25)} ${n(cy - r * 0.7)} ${n(cx + r)} ${n(cy - r * 0.25)} ${n(cx + r)} ${n(cy + r * 0.25)}A${n(r)} ${n(r)} 0 0 1 ${n(cx - r)} ${n(cy + r * 0.25)}C${n(cx - r)} ${n(cy - r * 0.25)} ${n(cx - r * 0.25)} ${n(cy - r * 0.7)} ${n(cx)} ${n(cy - r * 1.55)}Z" fill="#fff" stroke="none"/>`)}<circle cx="${n(x + w * 0.38)}" cy="${n(y + h * 0.36)}" r="${n(w * 0.15)}" fill="#fff"/>${ownGlint(sparkle(n(x + w * 0.4), n(y - h * 0.5), n(w * 0.16)))}`,
    );
  }
  if (style === "gem")
    // Diamond-shaped catchlights, like the crystals Auralynx wears.
    return round(
      `${ownGlint(`<path d="M${n(x - w * 0.28)} ${n(y - h * 0.66)}L${n(x - w * 0.02)} ${n(y - h * 0.3)}L${n(x - w * 0.28)} ${n(y + h * 0.06)}L${n(x - w * 0.54)} ${n(y - h * 0.3)}Z" fill="#fff" stroke="none"/><path d="M${n(x + w * 0.38)} ${n(y + h * 0.2)}L${n(x + w * 0.5)} ${n(y + h * 0.36)}L${n(x + w * 0.38)} ${n(y + h * 0.52)}L${n(x + w * 0.26)} ${n(y + h * 0.36)}Z" fill="#fff" stroke="none"/>`)}`,
    );
  if (style === "owl")
    return holding(
      e(x, y, w, h, ink),
      `${iris(x, y, w * 0.8, h * 0.8, ring)}${owlRings(skin, { dark, iris: ring }, (share, color) => e(x, y, w * share, h * share, color))}${e(x, y, w * 0.27, h * 0.27, ink)}${ownGlint(e(x - w * 0.32, y - h * 0.34, w * 0.36, h * 0.3, "#ffffff"))}<circle cx="${n(x + w * 0.34)}" cy="${n(y + h * 0.32)}" r="${n(w * 0.14)}" fill="#fff"/>`,
    );
  if (style === "sleepy") {
    // Drowsy half-lowered lids with a soft lid line.
    const shape = `M${n(x - w)} ${n(y - h * 0.08)}Q${x} ${n(y - h * 0.6)} ${n(x + w)} ${n(y - h * 0.08)}A${n(w)} ${n(h)} 0 0 1 ${n(x - w)} ${n(y - h * 0.08)}Z`;
    return `${holding(`<path d="${shape}" fill="${ink}"/>`, `${iris(x, y + h * 0.3, w * 0.72, h * 0.48, ring)}${e(x, y + h * 0.26, w * 0.4, h * 0.34, ink)}${ownGlint(e(x - w * 0.3, y - h * 0.02, w * 0.28, h * 0.2, "#ffffff"))}<circle cx="${n(x + w * 0.34)}" cy="${n(y + h * 0.38)}" r="${n(w * 0.12)}" fill="#fff"/>`)}<path d="M${n(x - w * 0.96)} ${n(y - h * 0.08)}Q${x} ${n(y - h * 0.6)} ${n(x + w * 0.96)} ${n(y - h * 0.08)}" stroke="${dark}" stroke-width="1.8" stroke-linecap="round" opacity=".6" fill="none"/>`;
  }
  if (style === "glance" || style === "shy") {
    // Glance: a cheeky sideways look. Shy: eyes cast down and away.
    const [dx, dy] =
      // (Looking somewhere on purpose, neither: its look is the comic's.)
      looks
        ? [0, 0]
        : style === "glance"
          ? [profile ? -0.26 : 0.26, -0.05]
          : [-0.18, 0.18];
    const cx = x + dx * w,
      cy = y + dy * h;
    return holding(
      e(x, y, w, h, ink),
      `${iris(n(cx), n(cy + h * 0.2), n(w * 0.66), n(h * 0.48), ring)}${e(n(cx), n(cy + h * 0.14), n(w * 0.38), n(h * 0.36), ink)}${ownGlint(e(n(x - w * 0.28), n(y - h * 0.38), n(w * 0.4), n(h * 0.34), "#ffffff"))}<circle cx="${n(x + w * 0.4)}" cy="${n(y + h * 0.36)}" r="${n(w * 0.15)}" fill="#fff"/>`,
    );
  }
  if (style === "frost") {
    // Frosted lashes on the outer upper edge and an ice-diamond glint.
    const lash = (dx: number, dy: number, lx: number, ly: number) =>
      `M${n(x - k * dx)} ${n(y + dy)}l${n(-k * lx)} ${ly}`;
    return `${round(glints)}<path d="${lash(12, -9, 4, -3.5)}${lash(9, -12.5, 3, -4.2)}${lash(5, -14.5, 1.5, -4.6)}" stroke="#e9fbff" stroke-width="2.2" stroke-linecap="round" fill="none"/>${ownGlint(`<path d="M${n(x + k * 7)} ${y - 7}l2 3l-2 3l-2 -3Z" fill="#e9fbff" stroke="none"/>`)}`;
  }
  if (style === "keen") {
    // A marksman's level stare: a straight brow, sloping a touch toward the nose.
    const brow = resting
      ? `<path d="M${n(x - k * 12)} ${n(y - 13.5)}L${n(x + k * 8)} ${n(y - 12.2)}" stroke="${dark}" stroke-width="2.8" stroke-linecap="round" fill="none"/>`
      : "";
    return round(glints) + brow;
  }
  if (style === "content") {
    // Eyes closed in bliss, resting on the cheeks: a capybara in a hot spring.
    return `<path d="M${n(x - w * 0.9)} ${n(y - 1)}Q${x} ${n(y + h * 0.62)} ${n(x + w * 0.9)} ${n(y - 1)}" stroke="${ink}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M${n(x - k * w * 0.9)} ${n(y - 1)}l${n(-k * 3.2)} -2.6" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
  if (style === "star") {
    // A five-pointed star for a pupil: the moon rabbit.
    const r = w * 0.51,
      sx = x,
      sy = y + h * 0.19;
    const star = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        rr = i % 2 ? r * 0.45 : r;
      return `${i ? "L" : "M"}${n(sx + Math.cos(a) * rr)} ${n(sy + Math.sin(a) * rr)}`;
    }).join("");
    return holding(
      e(x, y, w, h, ink),
      `${iris(x, n(y + h * 0.15), n(w * 0.77), n(h * 0.71), ring)}<path d="${star}Z" fill="#ffe27a" stroke="none"/>${ownGlint(e(n(x - w * 0.3), n(y - h * 0.37), n(w * 0.34), n(h * 0.25), "#ffffff"))}`,
    );
  }
  if (style === "bead") {
    // Small, stubborn beady eyes under a heavy brow.
    const by = y - 6;
    const brow = resting
      ? `<path d="M${n(x - 10)} ${by - 9.5}H${n(x + 10)}" stroke="${dark}" stroke-width="4.2" stroke-linecap="round" fill="none"/>`
      : "";
    // (All of a bead is its pupil: it looks round as one.)
    return `${lookingFrom(`${e(x, by, n(w * 0.72), n(h * 0.62), ink)}${ownGlint(e(n(x - w * 0.23), n(by - h * 0.16), n(w * 0.26), n(w * 0.26), "#ffffff"))}`, looks, w, h)}${brow}`;
  }
  if (style === "leaf") {
    // A leaf-shaped catchlight with its midrib: the pangolin's sap-gold eyes.
    const lx = x - w * 0.3,
      ly = y - h * 0.32,
      r = w * 0.36;
    return round(
      `${ownGlint(`<path d="M${n(lx - r)} ${n(ly + r * 0.5)}Q${n(lx - r * 0.2)} ${n(ly - r)} ${n(lx + r)} ${n(ly - r * 0.5)}Q${n(lx + r * 0.2)} ${n(ly + r)} ${n(lx - r)} ${n(ly + r * 0.5)}Z" fill="#fff" stroke="none"/>`)}<circle cx="${n(x + w * 0.38)}" cy="${n(y + h * 0.36)}" r="${n(w * 0.15)}" fill="#fff"/>`,
    );
  }
  if (style === "lazy") {
    // Heavy, flat lids at half mast: a sloth in no hurry at all.
    const top = y - h * 0.12;
    const shape = `M${n(x - w)} ${n(top)}H${n(x + w)}A${n(w)} ${n(h)} 0 0 1 ${n(x - w)} ${n(top)}Z`;
    return `${holding(`<path d="${shape}" fill="${ink}"/>`, `${iris(x, y + h * 0.34, w * 0.7, h * 0.44, ring)}${e(x, y + h * 0.3, w * 0.38, h * 0.3, ink)}${ownGlint(e(x - w * 0.34, y + h * 0.08, w * 0.26, h * 0.17, "#ffffff"))}<circle cx="${n(x + w * 0.34)}" cy="${n(y + h * 0.42)}" r="${n(w * 0.11)}" fill="#fff"/>`)}<path d="M${n(x - w * 1.02)} ${n(top)}H${n(x + w * 1.02)}" stroke="${dark}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  }
  return round(glints);
}
