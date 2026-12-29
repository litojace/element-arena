/**
 * What the champions' arms and legs are covered with: the game's own
 * colors for them, from the shoulder to the paw, and how thick they are.
 */
import { mixHex } from "../../../apps/client/src/champion-markings";
import { furOf } from "../../../apps/client/src/champion-redesign/plush/base";
import { cindrakePolished } from "../../../apps/client/src/champion-redesign/plush/cindrake";
import { coilemurPolished } from "../../../apps/client/src/champion-redesign/plush/coilemur";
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
  cindrake = furOf(cindrakePolished.palette!, 0.3),
  coilemur = furOf(coilemurPolished.palette!, 0.4),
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
  cindrake: {
    arm: {
      root: cindrake.coat,
      shade: cindrake.deep,
      thigh: "#f87e51",
      middle: cindrake.coat,
      tip: mixHex(cindrake.lit, cindrake.coat, 0.45),
      sole: cindrake.mid,
      ink: cindrake.ink,
    },
    leg: {
      root: cindrake.mid,
      shade: cindrake.deep,
      thigh: "#f87e51",
      middle: cindrake.coat,
      tip: cindrake.coat,
      sole: cindrake.mid,
      ink: cindrake.ink,
    },
  },
  coilemur: {
    arm: {
      root: coilemur.coat,
      shade: coilemur.deep,
      thigh: "#c9cad4",
      middle: coilemur.coat,
      tip: mixHex(coilemur.lit, coilemur.coat, 0.45),
      sole: coilemur.mid,
      ink: coilemur.ink,
    },
    leg: {
      root: coilemur.mid,
      shade: coilemur.deep,
      thigh: "#c9cad4",
      middle: coilemur.coat,
      tip: coilemur.coat,
      sole: coilemur.mid,
      ink: coilemur.ink,
    },
  },
};

/** Where a shoulder is on a body: on its side, or on the picture's left or
 *  right of one that looks at us. */
export type ShoulderAt = "side" | FrontShoulder;
export type FrontShoulder = "left" | "right";
/** How far down the body from the shoulder's joint each color below is, in rig
 *  units: a body is darker right under its head. */
export const DOWN_THE_BODY = [-3, 0, 2, 4] as const;
/** The body's own fur round each shoulder from the front, as its picture has it
 *  (check-paws.mts holds them to it). From the side an arm is open there, and
 *  that fur is its body's very own. */
export const SHOULDER_FURS: Record<
  Armed,
  Record<FrontShoulder, readonly [string, string, string, string]>
> = {
  voltkit: {
    left: ["#e7bb53", "#efc865", "#f5d277", "#fcdb86"],
    right: ["#e7b849", "#efc252", "#f5c95a", "#fbcf60"],
  },
  pyranda: {
    left: ["#c85e35", "#d3754f", "#dc8861", "#e79c76"],
    right: ["#c85e35", "#d06639", "#d87043", "#df794d"],
  },
  mossloth: {
    left: ["#b29873", "#c0a985", "#cab692", "#d5c19e"],
    right: ["#b09771", "#b79d76", "#bea47c", "#c3aa82"],
  },
  cindrake: {
    left: ["#e1683f", "#ea7f55", "#f09064", "#f79e70"],
    right: ["#de623a", "#e86a40", "#ef7046", "#f5774a"],
  },
  coilemur: {
    left: ["#a3a3b5", "#b8b7c3", "#c8c5cc", "#d5d1d5"],
    right: ["#9b9cb3", "#a7a8bc", "#b0b0c2", "#b8b8c8"],
  },
};

/** And down the body of one who sits, round the near hip. */
export const DOWN_FROM_HIP = [-6, -2, 3] as const;
export const HIP_FURS: Record<Armed, readonly [string, string, string]> = {
  voltkit: ["#ffdb7e", "#ffd568", "#ffce52"],
  pyranda: ["#ee986e", "#ea8759", "#e6743f"],
  mossloth: ["#d4bf9b", "#cbb38c", "#c4a980"],
  cindrake: ["#fa996b", "#f98558", "#f87245"],
  coilemur: ["#d5d2d7", "#c7c6d1", "#b5b6c9"],
};
