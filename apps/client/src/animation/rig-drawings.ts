import { CHARACTERS, type CharacterId } from "@arena/shared";
import { MOODS, creatureSvgRenderer, type SkinLook } from "../creature-design";
import { isHeldUp } from "../skins/free-paw";
import { SKIN_ART } from "../skins/skin-art";
import type { Facing } from "./controller";
import {
  LUME_CUT_CLOSE,
  LUME_CUT_OPEN,
  lumeDrawings,
  partsFor,
  raisedArmFits,
  risingArms,
  skinSuffix,
  type Part,
} from "./assets";

/**
 * Everything a rig texture is made from, drawn: the input to the measured
 * crop boxes (rig-bounds.data.ts, scripts/rig-bounds) and to the check that
 * they are current (tests/unit/rig-bounds-fresh.test.ts). Not loaded by the
 * game.
 */
export const RIG_DIRS: readonly Facing[] = ["down", "left", "right", "up"];
/** The Awakening stages a skin can be worn at (shop.ts awakeningStage). */
const STAGES = [1, 2, 3] as const;

/** One look a champion's rig can wear: its own, or a skin at a stage. */
export interface RigLook {
  /** `id` + `skinSuffix`: the key its textures and measured boxes share. */
  key: string;
  id: CharacterId;
  look: SkinLook | null;
}

/**
 * Every look whose textures differ, champion by champion: the champion's
 * own, then each of its skins at each stage that changes its art (a skin
 * whose art doesn't change with the stage is one look, as its textures are).
 */
export function rigLooks(): RigLook[] {
  const out: RigLook[] = [];
  const skins = Object.keys(SKIN_ART).sort();
  for (const id of Object.keys(CHARACTERS).sort() as CharacterId[]) {
    const seen = new Set<string>([id]);
    out.push({ key: id, id, look: null });
    for (const skin of skins.filter((s) => s.startsWith(`${id}-`)))
      for (const stage of STAGES) {
        const look = { skin, stage };
        const key = id + skinSuffix(id, look);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ key, id, look });
      }
  }
  return out;
}

/** The drawings one part's textures take in a view: itself, moods, lights. */
export interface PartDrawings {
  dir: Facing;
  part: Part;
  /** Drawers, each taking the viewBox (art units "x y w h"). */
  draw: ((viewBox: string) => string)[];
}

/**
 * Each part's drawings for a look, in every view: the part, its light
 * layers (lumeDrawings, glow included), for the eyes each expression, and
 * for an arm the game draws a second time as it is raised (a redesign's:
 * risingArms, raisedArmFits), that too: both share one crop.
 */
export function lookDrawings({ id, look }: RigLook): PartDrawings[] {
  return RIG_DIRS.flatMap((dir) => {
    const normal = creatureSvgRenderer(id, dir, "normal", look);
    const moods =
      dir === "up"
        ? []
        : MOODS.map((mood) => creatureSvgRenderer(id, dir, mood, look));
    const lifted = risingArms(id, dir);
    const raised = lifted.length
      ? creatureSvgRenderer(id, dir, "normal", look, false, "raised")
      : null;
    return partsFor(id).map((part) => {
      const own = (viewBox: string) => normal(part, viewBox);
      const draw = [own];
      // A light layer per way of glowing; which there are doesn't depend on
      // the viewBox, so they are found once.
      lumeDrawings(own("0 0 1 1")).forEach((_, i) =>
        draw.push((viewBox) => lumeDrawings(own(viewBox))[i].svg),
      );
      if (part === "eyes")
        for (const render of moods)
          draw.push((viewBox) => render(part, viewBox));
      const arm = lifted.find((a) => a === part);
      if (
        raised &&
        arm &&
        !isHeldUp(own("0 0 1 1")) &&
        raisedArmFits(id, dir, arm, raised(arm))
      )
        draw.push((viewBox) => raised(arm, viewBox));
      return { dir, part, draw };
    });
  });
}

/**
 * The drawing with its ids renamed in order of appearance: the art numbers
 * some ids with a running count (a skin's clip paths), so the same drawing
 * made twice can differ only in them.
 */
export function canonicalIds(svg: string) {
  const ids = [
    ...new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])),
  ];
  if (!ids.length) return svg;
  const name = new Map(ids.map((id, i) => [id, `i${i}`]));
  const escaped = ids
    .sort((a, b) => b.length - a.length)
    .map((id) => id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return svg.replace(
    new RegExp(`(?<=[\\s]id="|#)(${escaped.join("|")})(?=["')])`, "g"),
    (id) => name.get(id)!,
  );
}
/**
 * The drawing with every decimal rounded to a thousandth: Node and the
 * browser can differ in the last digits of the same sum or angle
 * (Math.atan's last bits), and nothing drawn changes that little.
 */
export function roundedNumbers(svg: string) {
  return svg.replace(/-?\d*\.\d+(?:e-?\d+)?/g, (n) =>
    String(Math.round(+n * 1000) / 1000),
  );
}
/**
 * The drawing without a light layer's cut (assets.ts `lumeCut`): a copy of
 * the part's own drawing, which the fingerprint already reads, so it adds
 * nothing to it.
 */
export function withoutLumeCut(svg: string) {
  const open = svg.indexOf(LUME_CUT_OPEN);
  if (open < 0) return svg;
  const close = svg.indexOf(LUME_CUT_CLOSE, open) + LUME_CUT_CLOSE.length;
  return svg.slice(0, open) + svg.slice(close);
}
/** The viewBox drawings are fingerprinted at (any fixed one would do). */
const PRINT_BOX = "-200 -200 600 600";
/**
 * A short fingerprint of everything a look's textures draw: a change to any
 * of its drawings changes it. cyrb53 (a 53-bit string hash) as 14 hex
 * digits, the same in Node and the browser. `only` one part's, if asked.
 */
export function lookFingerprint(look: RigLook, only?: Part): string {
  let h1 = 0xdeadbeef,
    h2 = 0x41c6ce57;
  const add = (text: string) => {
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
  };
  for (const { dir, part, draw } of lookDrawings(look)) {
    if (only && part !== only) continue;
    add(`${dir}/${part}\0`);
    for (const d of draw)
      add(roundedNumbers(canonicalIds(withoutLumeCut(d(PRINT_BOX)))) + "\0");
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0))
    .toString(16)
    .padStart(14, "0");
}
