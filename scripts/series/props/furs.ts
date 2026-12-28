/**
 * What the three champions' arms and legs are covered with: the game's own
 * colors for them, from the shoulder to the paw, and how thick they are.
 */
import { mixHex } from "../../../apps/client/src/champion-markings";
import { furOf } from "../../../apps/client/src/champion-redesign/plush/base";
import { mosslothPolished } from "../../../apps/client/src/champion-redesign/plush/mossloth";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { voltkitPolished } from "../../../apps/client/src/champion-redesign/plush/voltkit";
import type { Armed } from "../engine/resting";

export interface LimbFur {
  /** At a shoulder or a hip out of sight: the body's own. */
  root: string;
  /** The body's shade under a head, where a hidden root comes out of it. */
  shade: string;
  /** At the hip, on the body from the side: its body's side, low down. */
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
      thigh: "#ffd25e",
      middle: voltkit.coat,
      tip: voltkit.lit,
      sole: voltkit.mid,
      ink: voltkit.ink,
    },
    leg: {
      root: voltkit.mid,
      shade: voltkit.deep,
      thigh: "#ffd25e",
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
      thigh: "#e97e4d",
      middle: mixHex(orange, sock.coat, 0.55),
      tip: sock.coat,
      sole: sock.mid,
      ink: dark,
    },
    leg: {
      root: orange,
      shade: mixHex(dark, mid, 0.22),
      thigh: "#e97e4d",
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
      thigh: "#c8af87",
      middle: mossloth.coat,
      tip: mossloth.mid,
      sole: mossloth.mid,
      ink: mossloth.ink,
    },
    leg: {
      root: mossloth.mid,
      shade: mossloth.deep,
      thigh: "#c8af87",
      middle: mossloth.coat,
      tip: mossloth.coat,
      sole: mossloth.mid,
      ink: mossloth.ink,
    },
  },
};

/** Where a shoulder is on a body: on its side, or on the picture's left or
 *  right of one that looks at us. */
export type ShoulderAt = "side" | "left" | "right";
/** How far down the body from the shoulder's joint each color below is, in rig
 *  units: a body is darker right under its head. */
export const DOWN_THE_BODY = [-3, 0, 2, 4] as const;
/** The body's own fur round each shoulder, as its picture has it
 *  (check-paws.mts holds them to it). */
export const SHOULDER_FURS: Record<
  Armed,
  Record<ShoulderAt, readonly [string, string, string, string]>
> = {
  voltkit: {
    side: ["#f0ca6a", "#f9db89", "#ffe293", "#ffdf89"],
    left: ["#e7bb53", "#efca6d", "#f5d583", "#fbe097"],
    right: ["#e7b849", "#efc252", "#f5c95a", "#fbcf60"],
  },
  pyranda: {
    side: ["#cf683f", "#db7c53", "#e48c63", "#ec9b74"],
    left: ["#c85e35", "#d3754f", "#dc8861", "#e79c76"],
    right: ["#c85e35", "#d06639", "#d87043", "#df794d"],
  },
  mossloth: {
    side: ["#b49c76", "#c1aa85", "#ccb691", "#d4bf9b"],
    left: ["#b29873", "#c0a985", "#cab692", "#d5c19e"],
    right: ["#b09771", "#b79d76", "#bea47c", "#c3aa82"],
  },
};

/** And down the body of one who sits, round the near hip. */
export const DOWN_FROM_HIP = [-6, -2, 3] as const;
export const HIP_FURS: Record<Armed, readonly [string, string, string]> = {
  voltkit: ["#ffdb7e", "#ffd568", "#ffce52"],
  pyranda: ["#ee986e", "#ea8759", "#e6743f"],
  mossloth: ["#d4bf9b", "#cbb38c", "#c4a980"],
};
