import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit, TailoredLayer } from "../../types";
import { browStone, circlet } from "../circlet";
import { LAPIS } from "../metal";
import { ostrichPlume } from "../props/ostrich-plume";
import { INK, STORM } from "./cloth";

/** The band of a driver: a storm stone on the brow, a tall plume behind it. */
const PLUMES: Record<RedesignView, readonly Pt[]> = {
  down: [
    [100, 64],
    [99, 48],
    [101, 33],
    [108, 22],
  ],
  left: [
    [78, 65],
    [76, 49],
    [79, 34],
    [89, 24],
  ],
  up: [
    [100, 60],
    [101, 46],
    [99, 33],
    [92, 22],
  ],
};
const STONE: Partial<Record<RedesignView, readonly [Pt, number]>> = {
  down: [[100, 67], 1],
  left: [[70, 69.4], 0.8],
};
const plume = (dir: RedesignView) => (k: Kit) =>
  ostrichPlume(k, "plume", {
    run: PLUMES[dir],
    half: [3, 9.4, 7],
    tones: {
      lit: "#ffffff",
      base: "#fbf3e2",
      deep: "#9fb8cf",
      quill: "#d9a43c",
    },
  });
const band = (dir: RedesignView) => (k: Kit) => {
  const stone = STONE[dir];
  return (
    circlet(k, dir, { ink: INK, inlay: LAPIS }) +
    (stone ? browStone(stone[0], STORM, INK, 4.8, stone[1]) : "")
  );
};
/** It stands at the brow: from behind, the head is in front of it. */
export const plumedBand = (dir: RedesignView): TailoredLayer =>
  dir === "up"
    ? { under: plume(dir), over: band(dir) }
    : { over: (k) => plume(dir)(k) + band(dir)(k) };
