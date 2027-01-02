/**
 * A crew member as one still picture of the game's own drawing, in its Sky
 * Pirates clothes and in the middle of its job: the arms turned about their
 * shoulders, a tool in the paw, the body leaning over flat feet. The game
 * never draws it: scripts/welcome-crew paints it once (docs/welcome-deck.md).
 */
import type { CharacterId } from "@arena/shared";
import { partLayout } from "../animation/assets";
import { creatureParts } from "../art/creature-part-order";
import type { Gaze } from "../art/story-faces";
import {
  type AnyMood,
  type CreaturePart,
  creatureSvgRenderer,
} from "../creature-design";
import { liesOverShoulders } from "../skins/tailored/over-shoulders";
import { FEET, FIGURE_BOX } from "./figure-box";
import { type MarkName, markSvg } from "./marks";
import { type ToolName, toolSvg } from "./tools";

export interface Pose {
  facing: "left" | "right" | "down";
  /** The face that goes with the job. */
  mood?: AnyMood;
  gaze?: Gaze;
  /** Eyes shut, in a nap. */
  asleep?: boolean;
  /** How far each arm is raised from where it rests, in degrees. Seen from
   *  the front, "far" is the arm on the picture's left. */
  farLift?: number;
  nearLift?: number;
  /** In the near paw. */
  tool?: ToolName;
  /** A cartoon sign of how it goes (marks.ts). */
  mark?: MarkName;
  /** The body leans about the hips, over flat feet, clockwise in degrees. */
  lean?: number;
  /** Lying down: the whole of it turned, feet and all, in degrees. */
  lying?: number;
}

/** The picture's own pixels for each of the drawing's units. */
const SHARP = 3;

const SHADOW = /<ellipse class="fighter-shadow"[^>]*\/>/;
const LEGS = ["legL", "legR"] as const;
const isLeg = (part: CreaturePart) =>
  (LEGS as readonly CreaturePart[]).includes(part);
const FACE: readonly CreaturePart[] = [
  "earFar",
  "head",
  "ears",
  "eyes",
  "flame",
  "hat",
  "scarf",
];

/** The posed figure, as an image's address. */
export function crewPicture(id: CharacterId, pose: Pose): string {
  const { facing, mood, gaze, asleep, farLift = 0, nearLift = 0 } = pose;
  const look = { skin: `${id}-sky-pirates` };
  const view = FIGURE_BOX.join(" ");
  const [x, y, w, h] = FIGURE_BOX;
  const layer = (raised: boolean, shown: (part: CreaturePart) => boolean) =>
    creatureSvgRenderer(
      id,
      facing,
      mood,
      look,
      false,
      raised ? "raised" : "rest",
      false,
      gaze,
    )(
      undefined,
      view,
      creatureParts.filter((part) => !shown(part)),
    )
      .replace(SHADOW, "")
      .replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
  const arm = (part: "armL" | "armR", lift: number) => {
    const at = partLayout(id, part, facing, look);
    const shoulder = [at.x * 2 + 100, at.y * 2 + 130] as const;
    const up = facing === "left" || (facing === "down" && part === "armL");
    const tool = part === "armR" && pose.tool;
    return `<g transform="rotate(${up ? lift : -lift} ${shoulder.join(" ")})">${layer(lift !== 0, (p) => p === part)}${tool ? toolSvg(tool, shoulder, facing) : ""}</g>`;
  };
  const isArm = (part: CreaturePart) => part === "armL" || part === "armR";
  const { lean = 0, lying = 0 } = pose;
  // From the front a raised arm lies over the torso, if what it wears there
  // does not cover the shoulder (raisedOverTorso).
  const covered = facing === "down" && liesOverShoulders(look.skin, "down"),
    farOver = facing === "down" && farLift !== 0 && !covered,
    nearUnder = covered && nearLift !== 0;
  const drawn = [
    farOver ? "" : arm("armL", farLift),
    nearUnder ? arm("armR", nearLift) : "",
    layer(
      false,
      (part) => !isArm(part) && !FACE.includes(part) && !(lean && isLeg(part)),
    ),
    farOver ? arm("armL", farLift) : "",
    nearLift ? "" : arm("armR", 0),
    layer(false, (part) => FACE.includes(part) && !(asleep && part === "eyes")),
    asleep ? closedEye(id, facing) : "",
    // Raised, the near arm comes before the chin.
    nearLift && !nearUnder ? arm("armR", nearLift) : "",
    pose.mark ? markSvg(pose.mark, facing) : "",
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * SHARP}" height="${h * SHARP}" viewBox="${view}">${lean ? layer(false, isLeg) : ""}${turned(lean || lying, lean ? hips(id, facing) : FEET, drawn.join(""))}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const turned = (degrees: number, about: readonly number[], drawn: string) =>
  `<g transform="rotate(${degrees} ${about.join(" ")})">${drawn}</g>`;

/** Between the tops of its legs: what a body leans about. */
function hips(id: CharacterId, facing: Pose["facing"]) {
  const [left, right] = LEGS.map((leg) =>
    partLayout(id, leg, facing, { skin: `${id}-sky-pirates` }),
  );
  return [left!.x + right!.x + 100, left!.y + right!.y + 130] as const;
}

/** The lid of the one eye seen from the side: a soft line that sags. */
function closedEye(id: CharacterId, facing: Pose["facing"]) {
  const [x, y, w, h] = partLayout(id, "eyes", facing, {
    skin: `${id}-sky-pirates`,
  }).box;
  const middle = y + h * 0.52;
  return `<path d="M${x + w * 0.2} ${middle}Q${x + w * 0.5} ${middle + w * 0.42} ${x + w * 0.8} ${middle}" fill="none" stroke="#33233f" stroke-width="2.6" stroke-linecap="round"/>`;
}
