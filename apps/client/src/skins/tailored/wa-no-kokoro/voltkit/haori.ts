import { group, line } from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";
import { fading } from "../../folds";
import { bolt, stormCloud } from "../../props/storm-cloud";
import { seatOf } from "../../trousers";
import type { Kit, TailorView } from "../../types";
import { haori, ROUND, sideOf, underKimono } from "../haori";
import { lightningFret } from "../patterns";
import { AMBER, CLOUD, GILT, INK, SHADE, SLATE, STORM } from "./cloth";

/**
 * The thunder beast's dress: a storm-indigo haori with a lightning fret round
 * its hem, over a pale kimono tucked into loose trousers and an amber sash.
 */
const fret = (on: Drape) => {
  const d = lightningFret(on, { from: 147, tall: 6.4, count: 9 });
  return (
    line(on.level(144.4) + on.level(155.8), GILT.base, 1.1, 0.9) +
    line(d, GILT.base, 1.7)
  );
};
/** On the back, where no front opens: a cloud with its bolt. */
const onTheBack = (k: Kit, on: Drape) =>
  sewn(
    stormCloud(k, "cloud", CLOUD) +
      group(bolt(k, "bolt", GILT), "translate(1 5) scale(.95)"),
    on.spot(0, 127),
    0.92,
  );
const sash = (k: Kit, on: Drape) =>
  k.form(
    on.band(137, 147),
    AMBER.base,
    line(on.level(140) + on.level(143.6), AMBER.deep, 1, 0.6) +
      line(on.level(137.6), AMBER.light, 1.1, 0.9) +
      fading(k, "sashfar", on.down(1, 134, 150), 13, AMBER.deep, 0.6, true),
  );
export const dress = (view: TailorView) => (k: Kit) => {
  const { dir } = view,
    on = ROUND[sideOf(dir)];
  return (
    underKimono(k, view, {
      cloth: CLOUD,
      neck: "#ffffff",
      piping: AMBER.base,
      ink: INK,
      shade: SHADE,
    }) +
    seatOf(k, dir, SLATE) +
    (dir === "up" ? "" : sash(k, on)) +
    haori(k, dir, {
      cloth: STORM,
      ink: INK,
      shade: SHADE,
      cord: [GILT.base, "#a15f12"],
      worn: fret,
      ...(dir === "up" && { emblem: () => onTheBack(k, on) }),
    })
  );
};
