/**
 * What the three champions' arms and legs are covered with: the game's own
 * colors for them, from the shoulder to the paw, and how thick they are.
 */
import { mixHex } from "../../../apps/client/src/champion-markings";
import { furOf } from "../../../apps/client/src/champion-redesign/plush/base";
import { mosslothPolished } from "../../../apps/client/src/champion-redesign/plush/mossloth";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { voltkitPolished } from "../../../apps/client/src/champion-redesign/plush/voltkit";
import type { Armed } from "../engine/arms";

export interface LimbFur {
  /** At the shoulder or the hip: the body's own. */
  root: string;
  /** The body's shade under a head, where a hidden root comes out of it. */
  shade: string;
  /** Over the thigh of one who sits: its body's side, low down. */
  thigh: string;
  /** Halfway along, and at the paw's end. */
  middle: string;
  tip: string;
  /** Under a foot, turned away from the light. */
  sole: string;
  ink: string;
}
export type LimbKind = "arm" | "leg";

const voltkit = furOf(voltkitPolished.palette!, 0.3),
  mossloth = furOf(mosslothPolished.palette!, 0.26),
  { dark, light, mid } = pyrandaPolished.palette!;
/** Pyranda's dark socks, as its drawing mixes them (plush/pyranda.ts). */
const sock = {
  coat: mixHex(dark, mid, 0.5),
  mid: mixHex(dark, mid, 0.36),
};
const orange = mixHex(mid, light, 0.36);

export const LIMB_FURS: Record<Armed, Record<LimbKind, LimbFur>> = {
  voltkit: {
    arm: {
      root: voltkit.coat,
      shade: voltkit.deep,
      thigh: voltkit.mid,
      middle: voltkit.coat,
      tip: voltkit.lit,
      sole: voltkit.mid,
      ink: voltkit.ink,
    },
    leg: {
      root: voltkit.mid,
      shade: voltkit.deep,
      thigh: voltkit.mid,
      middle: voltkit.coat,
      tip: voltkit.coat,
      sole: voltkit.mid,
      ink: voltkit.ink,
    },
  },
  pyranda: {
    arm: {
      root: orange,
      shade: mixHex(mid, dark, 0.3),
      thigh: mixHex(mid, light, 0.16),
      middle: mixHex(orange, sock.coat, 0.55),
      tip: sock.coat,
      sole: sock.mid,
      ink: dark,
    },
    leg: {
      root: orange,
      shade: mixHex(dark, mid, 0.22),
      thigh: mixHex(mid, light, 0.16),
      middle: sock.coat,
      tip: sock.coat,
      sole: sock.mid,
      ink: dark,
    },
  },
  mossloth: {
    arm: {
      root: mossloth.coat,
      shade: mossloth.deep,
      thigh: mossloth.mid,
      middle: mossloth.coat,
      tip: mossloth.mid,
      sole: mossloth.mid,
      ink: mossloth.ink,
    },
    leg: {
      root: mossloth.mid,
      shade: mossloth.deep,
      thigh: mossloth.mid,
      middle: mossloth.coat,
      tip: mossloth.coat,
      sole: mossloth.mid,
      ink: mossloth.ink,
    },
  },
};
