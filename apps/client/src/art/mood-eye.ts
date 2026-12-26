/**
 * The shapes a mood draws in place of an open eye: happy arcs, squeezed
 * chevrons, dizzy spirals, and the drooping lids of one that has just lost
 * (for eyes of light, which have no lid to lower; the others keep their own
 * eye under a lid, focus-brow.ts).
 */
import type { Redesign } from "../champion-redesign/registry";
import type { Mood } from "../creature-design";
import type { FightingEye } from "./fighting-lid";
import { focusBrow } from "./focus-brow";

/** Every one of these is drawn round this line. */
const Y = 93;

/** `toNose`: which way its nose is (fighting-lid.ts); a chevron points there. */
export function drawMoodEye(
  mood: Mood,
  eye: Omit<FightingEye, "y">,
  ink: string,
  face: { redesign?: Pick<Redesign, "lowBrow" | "lowLid"> },
) {
  const { x, w, h, toNose: k } = eye,
    y = Y;
  const s = ` stroke="${ink}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  if (mood === "happy")
    return `<path d="M${x - w * 0.95} ${y + 3}Q${x} ${y - h * 1.05} ${x + w * 0.95} ${y + 3}"${s}/>`;
  if (mood === "hurt")
    return `<path d="M${x - k * w * 0.75} ${y - h * 0.6}L${x + k * w * 0.6} ${y}L${x - k * w * 0.75} ${y + h * 0.6}"${s}/>`;
  if (mood === "beaten")
    // The brow's inner end is up, the other way round from a fighter's.
    return `<path d="M${x - w * 0.95} ${y}Q${x} ${y + h * 0.8} ${x + w * 0.95} ${y}"${s}/>${focusBrow({ ...eye, toNose: -k }, ink, face)}`;
  if (mood === "dizzy") {
    // A spiral of half-turns that each grow a little, always turning one way.
    const r = Math.max(w, h) * 0.95;
    const pts = [0.08, -0.26, 0.46, -0.7, 0.95].map((f) => x + f * r);
    let d = `M${pts[0].toFixed(1)} ${y}`;
    for (let i = 1; i < pts.length; i++) {
      const rad = Math.abs(pts[i] - pts[i - 1]) / 2;
      d += `A${rad.toFixed(1)} ${rad.toFixed(1)} 0 0 1 ${pts[i].toFixed(1)} ${y}`;
    }
    return `<path d="${d}"${s.replace("4.2", "3.4")}/>`;
  }
  return "";
}
