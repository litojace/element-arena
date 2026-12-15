/**
 * The crowd of the v8 store art, in the pit below the stage: everyone seen
 * from behind, facing the show. Champions are all one size and pets all
 * one size; who stands where is a list, from the middle outwards, so the
 * narrower search art keeps the middle of the same crowd.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, fig, mix } from "../v7/kit";
import type { Fig } from "../v7/kit";
import { token } from "../../app-store/compose";
import { at, cutBySides, pet, svgLayer, type Frame } from "./kit";
import { noGroundShadow } from "./perform";
import { glowStick } from "./props";
import { castShadows } from "./shadows";

/** Heights, in safe heights: every champion one, every pet the other. */
const CHAMPION = 0.46;
const PET = 0.3;
/** Shoulder to shoulder, in safe heights. */
const SPACING = 0.47;
/** The two rows' ground, in safe heights under the stage's: the far row, then the near one. */
const ROWS = [-0.5, -0.68];

type Fan =
  { champion: CharacterId; skin?: string; stick?: string } | { pet: string };
/** The far row, from the middle out: left, right, left, right. */
const FAR: Fan[] = [
  { pet: "pet-shellkin-gentleman" },
  { champion: "astrabun", skin: "starlight-idol", stick: EL("psychic") },
  { champion: "pangrove", stick: EL("nature") },
  { pet: "pet-quillpup-party" },
  { pet: "pet-quillpup-knight" },
  { champion: "auralynx", skin: "starlight-idol", stick: EL("aura") },
  { champion: "sunbara", skin: "neon-campus" },
  { pet: "pet-shellkin-treasure" },
  { pet: "pet-quillpup-pilot" },
  { champion: "glacelle", stick: EL("water") },
  { champion: "wombolder", stick: GOLD },
];
/** The near row, between the far row's shoulders. */
const NEAR: Fan[] = [
  { champion: "mossloth", stick: EL("nature") },
  { champion: "coilemur", skin: "starlight-idol", stick: token("hot") },
  { pet: "pet-quillpup-super" },
  { pet: "pet-shellkin-captain" },
  { champion: "halcyra", skin: "neon-campus", stick: EL("fire") },
  { champion: "pyranda", stick: EL("fire") },
  { pet: "pet-quillpup-cocoa" },
  { pet: "pet-shellkin-coral" },
  { champion: "terradon", skin: "starlight-idol", stick: GOLD },
  { champion: "shadopus", stick: EL("shadow") },
  { pet: "pet-quillpup-bandit" },
  { pet: "pet-shellkin-lagoon" },
];

/** The crowd: lit from the stage ahead of it, so its shadows fall towards us. */
export function crowd(fr: Frame, spill: string) {
  const { S, cx } = fr;
  const parts: string[] = [];
  const sticks: string[] = [];
  const row = (fans: Fan[], up: number, offset: number, z: number) =>
    fans.forEach((fan, i) => {
      // Middle out: 0, -1, 1, -2, 2 ... steps from the row's middle.
      const step = (i % 2 ? -1 : 1) * Math.ceil(i / 2) + offset;
      const p = at(fr, step * SPACING, up);
      const h = ("pet" in fan ? PET : CHAMPION) * S;
      if (cutBySides(fr, p.x, h)) return;
      const cast = [
        { lean: ((p.x - cx) / S) * 0.22, length: -0.42, dark: 0.5 },
      ];
      if ("pet" in fan) {
        const draw = (x: number, y: number, zz: number, filter?: string) =>
          pet(fan.pet, { x, y, h, view: "back", filter, z: zz });
        parts.push(
          castShadows((x, y) => draw(x, y, 0), p, h, cast, z - 1),
          draw(p.x, p.y, z, "brightness(.92)"),
        );
        return;
      }
      const look: Fig = {
        x: p.x,
        y: p.y,
        h,
        dir: "up",
        mood: "happy",
        pose: { armL: 120, armR: -120 },
        look: fan.skin ? { skin: `${fan.champion}-${fan.skin}` } : null,
        tweak: noGroundShadow,
        shadow: false,
      };
      parts.push(
        castShadows(
          (x, y) =>
            fig(fan.champion, {
              ...look,
              x,
              y: y + h * 0.05,
              edge: "none",
              z: 0,
            }),
          { x: p.x, y: p.y - h * 0.05 },
          h,
          cast,
          z - 1,
        ),
        // The stage's spill on heads and shoulders.
        fig(fan.champion, {
          ...look,
          edge: "rim",
          light: mix(spill, 70, INK),
          filter: "brightness(.95)",
          z,
        }),
      );
      if (fan.stick) {
        const side = i % 2 ? 1 : -1;
        sticks.push(
          glowStick(
            p.x + side * h * 0.36,
            p.y - h * 0.62,
            S * 0.13,
            side * 18,
            fan.stick,
          ),
        );
      }
    });
  row(FAR, ROWS[0], 0, 12);
  row(NEAR, ROWS[1], 0.5, 15);
  parts.push(svgLayer(fr, 16, sticks.join("")));
  return parts.join("");
}
