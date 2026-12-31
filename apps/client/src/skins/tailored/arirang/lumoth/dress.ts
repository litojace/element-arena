import type { TailorView, Kit } from "../../types";
import { chima } from "../chima";
import { goreum, jeogori } from "../jeogori";
import { norigae } from "../props/norigae";
import { BLUE, GOLD, INK, JADE, RED, SHADE } from "./cloth";

/** A short jade jacket over a long blue skirt, a jade pendant at its ribbon. */
const jacket = jeogori({
  cloth: JADE,
  collar: RED,
  ink: INK,
  shade: SHADE,
  foot: 137,
});
const TIED = {
  down: { at: [89.4, 133], loop: 0.9, pendant: [98.6, 136] },
  left: { at: [80, 133], loop: 0.7, pendant: [87, 136] },
  right: { at: [95.8, 133], loop: -0.6, pendant: [89.4, 136] },
} as const;
const TASSEL = { lit: "#ffb0b8", base: "#e2405a", deep: "#8a1838" };
export const dress = (view: TailorView) => (k: Kit) => {
  const { dir, facing } = view,
    tied = facing === "up" ? undefined : TIED[facing];
  return (
    chima(k, dir, { cloth: BLUE, from: 126, gold: GOLD }) +
    jacket(view)(k) +
    (tied
      ? norigae(k, [...tied.pendant], { ink: INK, silk: TASSEL }) +
        goreum(k, [...tied.at], tied.loop, RED, 26)
      : "")
  );
};
