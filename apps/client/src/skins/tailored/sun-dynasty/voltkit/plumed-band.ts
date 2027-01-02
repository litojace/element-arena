import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit, TailoredLayer } from "../../types";
import { stoneAtBrow, circlet } from "../circlet";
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
  return (
    circlet(k, dir, { ink: INK, inlay: LAPIS }) +
    stoneAtBrow(dir, "voltkit", STORM, INK, 4.8)
  );
};
/** It stands at the brow: from behind, the head is in front of it. */
export const plumedBand = (dir: RedesignView): TailoredLayer =>
  dir === "up"
    ? { under: plume(dir), over: band(dir) }
    : { over: (k) => plume(dir)(k) + band(dir)(k) };
