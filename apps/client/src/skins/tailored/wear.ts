import type { CharacterId } from "@arena/shared";
import { proportion } from "../../art/creature-scale";
import { underMouth } from "../../art/mouths";
import type { Facing } from "../../animation/controller";
import { definitions, mirrored } from "../../champion-redesign/kit";
import {
  redesignOf,
  type ArmPose,
  type RedesignView,
} from "../../champion-redesign/registry";
import type { CreaturePart } from "../../creature-design";
import { REAR_ARMS_MIRRORED } from "../../creature-profile";
import { layOverTail } from "./over-tail";
import type { Kit, Piece, TailoredCostume } from "./types";

interface Wearing {
  id: CharacterId;
  dir: Facing;
  arms: ArmPose;
  /** TailorView.across. */
  across?: boolean;
  stage: number;
  small: boolean;
  /** The skin and its direction: what every id of the costume starts with. */
  outfit: string;
}
/** What a costume puts behind and over a part, in the body's own art units. */
interface Worn {
  under: string;
  over: string;
  leftSide: string;
  faceLight: string;
  keep?: string;
}
type WornLayers = Partial<Record<CreaturePart, Worn>>;
/** Right views are the left drawing mirrored. */
const drawnAs = (dir: Facing): RedesignView => (dir === "right" ? "left" : dir);
/** TailorView.facing. */
const facingOf = (costume: TailoredCostume, dir: Facing): Facing =>
  costume.ownRight ? dir : drawnAs(dir);
/** TailorView.armsDir. */
export const armsDrawnAs = (id: CharacterId, view: RedesignView) =>
  view === "up" && REAR_ARMS_MIRRORED.has(id) ? "down" : view;
const isArm = (part: string) => part === "armL" || part === "armR";

function drawWorn(costume: TailoredCostume, wearing: Wearing): WornLayers {
  const { id, dir, arms, across, stage, small, outfit } = wearing,
    view = drawnAs(dir);
  const worn: WornLayers = {};
  const own = costume.dress({
    dir: view,
    facing: facingOf(costume, dir),
    armsDir: armsDrawnAs(id, view),
    arms,
    across,
    raisedLonger: redesignOf(id)?.raisedLonger,
    stage,
    small,
  });
  const way =
    typeof costume.overTail === "function"
      ? costume.overTail(stage)
      : costume.overTail;
  const dressed = view === "up" && way ? layOverTail(id, way, own) : own;
  for (const [part, piece] of Object.entries(dressed)) {
    const { under, over, leftSide, faceLight, keep } = piece;
    // A raised arm changes its own drawing and nothing else.
    if (arms === "raised" && !isArm(part)) continue;
    const drawn = (piece: Piece | undefined, place: string) => {
      if (!piece) return "";
      const k: Kit = {
          ...definitions(`${outfit}-${view}-${part}-${place}`),
          wearer: { id, arms },
          view,
        },
        art = piece(k);
      return art && k.take() + art;
    };
    worn[part as CreaturePart] = {
      under: drawn(under, "u"),
      over: drawn(over, "o"),
      leftSide: drawn(leftSide, "l"),
      faceLight: drawn(faceLight, "f"),
      keep,
    };
  }
  return worn;
}

/**
 * The last outfit drawn, view by view. A rig asks for a champion's layers once
 * for its parts and again for each expression's eyes and each raised arm
 * (animation/assets.ts); drawing the outfit anew each time took a third of a
 * rig's drawing.
 */
const last = { outfit: "", views: new Map<string, WornLayers>() };
function wornIn(costume: TailoredCostume, wearing: Wearing): WornLayers {
  const outfit = `${wearing.outfit}/${wearing.stage}/${wearing.small}`,
    view = `${facingOf(costume, wearing.dir)}/${wearing.arms}/${!!wearing.across}`;
  if (outfit !== last.outfit) {
    last.outfit = outfit;
    last.views.clear();
  }
  const known = last.views.get(view);
  if (known) return known;
  const own = drawWorn(costume, wearing);
  const made =
    wearing.arms === "raised"
      ? { ...wornIn(costume, { ...wearing, arms: "rest" }), ...own }
      : own;
  last.views.set(view, made);
  return made;
}

/**
 * Puts a tailored costume on a champion's finished layers. Each part keeps its
 * own gradients beside its art, because the rig paints every part as a picture
 * of its own; and it takes the part's proportions, because a costume is drawn
 * in the body's art units.
 */
export function wearTailored(
  layers: Record<CreaturePart, string>,
  costume: TailoredCostume,
  wearing: Wearing,
) {
  const turned = wearing.dir === "right",
    // Only a Mythical's costume grows with its Awakening; any other is the
    // same at every stage, and is not drawn again for one.
    stage = costume.whole ? wearing.stage : 1;
  const worn = wornIn(costume, { ...wearing, stage });
  // Drawn inside the head's own group, which has its proportions already.
  layers.head = underMouth(layers.head, worn.head?.faceLight ?? "");
  for (const [name, { under, over, leftSide, keep }] of Object.entries(worn)) {
    const part = name as CreaturePart;
    const matrix = proportion(part);
    const marks =
      part === "head" && costume.headdress ? ' data-headdress="1"' : "";
    const placed = (art: string) =>
      art &&
      `<g class="skin-accessory skin-tailored"${marks}><g transform="${matrix}">${turned ? mirrored(art) : art}</g></g>`;
    const kept = () => {
      if (keep === undefined) return layers[part];
      if (!keep) return "";
      const id = `${wearing.outfit}-${wearing.dir}-${part}-keep`,
        turn = turned ? " translate(200 0) scale(-1 1)" : "";
      return `<clipPath id="${id}"><path d="${keep}" transform="${matrix}${turn}"/></clipPath><g clip-path="url(#${id})">${layers[part]}</g>`;
    };
    layers[part] =
      placed(under) + kept() + placed(over + (turned ? "" : leftSide));
  }
}
