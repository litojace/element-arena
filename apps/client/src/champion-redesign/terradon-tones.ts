import { mixHex } from "../champion-markings";
import type { definitions } from "./kit";
import type { RedesignContext } from "./registry";

export type Kit = ReturnType<typeof definitions>;
export type Tones = ReturnType<typeof tonesOf>;

/** Every tone comes from the palette worn, so a skin recolors all of it. */
export function tonesOf({ palette: p }: RedesignContext) {
  const rock = mixHex(mixHex(p.mid, p.dark, 0.5), "#7d5557", 0.3);
  return {
    p,
    rock,
    rockLight: mixHex(rock, p.light, 0.42),
    rockDark: mixHex(rock, p.dark, 0.55),
    snow: mixHex("#ffffff", p.light, 0.18),
    snowShade: mixHex(mixHex("#ffffff", p.mid, 0.3), "#8fa6cf", 0.4),
    moss: mixHex(p.glow, p.dark, 0.2),
    mossLight: mixHex(p.glow, "#ffffff", 0.3),
    mossDark: mixHex(p.glow, p.dark, 0.48),
    skinShade: mixHex(p.mid, p.dark, 0.32),
    horn: mixHex(p.light, "#ffffff", 0.4),
  };
}
