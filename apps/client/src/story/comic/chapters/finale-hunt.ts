/**
 * Everybody who came along (the finale's night road): the whole roster as
 * dark shapes in the scenery, under their own lamps (scripts/comic-blender/vale_night/lanterns.py).
 */
import type { CharacterId } from "@arena/shared";
import type { ComicActor } from "../comic-types";

/**
 * The hunt in the dark behind you: where each stands (across, up and how
 * tall, in percent of the road's picture), back row first, the farther the
 * paler. Terradon sits in the road with Mossloth asleep on its back, who
 * came along without knowing it; Cindrake and Voltkit stand in front of
 * them, in the light.
 */
type Row = Partial<Record<CharacterId, readonly [number, number, number]>>;
const CROWD: readonly { haze: number; row: Row }[] = [
  {
    haze: 1,
    row: {
      mystowl: [15, 25.5, 22],
      glacelle: [19.4, 25.5, 22],
      coilemur: [23.6, 25.5, 22],
      sunbara: [27.6, 25.5, 22],
      duskveil: [31.8, 25.5, 22],
      auralynx: [35.8, 25.5, 22],
    },
  },
  {
    haze: 0.5,
    row: {
      tidefin: [17.2, 21.5, 24],
      lumoth: [25.6, 21.5, 24],
      halcyra: [29.8, 21.5, 24],
      astrabun: [34, 21.5, 24],
    },
  },
  {
    haze: 0.1,
    row: {
      shadopus: [15.2, 17, 26],
      pyranda: [23.4, 17, 26],
      pangrove: [28.8, 17, 26],
      wombolder: [37.4, 17, 26],
    },
  },
];

/** All of them but `without`: those the panel shows in the light. */
export const hunt = (without: readonly CharacterId[] = []): ComicActor[] =>
  CROWD.flatMap(({ haze, row }) =>
    Object.entries(row)
      .filter(([who]) => !without.includes(who as CharacterId))
      .map(([who, [x, bottom, height]]) => ({
        who: who as CharacterId,
        pose: "idle",
        facing: "right",
        layer: "mid",
        silhouette: true,
        haze,
        spot: { x, bottom, height },
      })),
  );
