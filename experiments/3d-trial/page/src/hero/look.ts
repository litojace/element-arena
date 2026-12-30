import * as THREE from "three";
import type { FaceLook } from "./face";
import type { Swing } from "./springs";

/** How one version of him is drawn: which files, what light does to him, what his lines are like. */
export interface Look {
  files: string;
  cel: boolean;
  rim: number;
  ink: { width: number; tint: THREE.Color };
  face: FaceLook;
  /** What lags behind him and swings to rest. */
  swings: Swing[];
}

const EARS_AND_TAIL: Swing[] = [
  ["earR", [0.3, 0, 0.95], 210, 13, 0.62, 0.5],
  ["earL", [-0.3, 0, 0.95], 210, 13, 0.62, 0.5],
  ["tail1", [0.2, 0.9, 0.2], 150, 12, 0.22, 0.3],
  ["tail2", [0.5, 0.6, 0.5], 130, 10, 0.28, 0.35],
  ["tail3", [0.2, 0.2, 0.95], 110, 9, 0.34, 0.4],
  ["tail4", [0, 0, 1], 95, 8, 0.4, 0.45],
  ["tail5", [0, 0, 1], 80, 7, 0.46, 0.5],
];

/** A color as a shader adds it. */
export const linear = (r: number, g: number, b: number) =>
  new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);

/** Scarf and whole wings, on a body whose wings do not fold. */
const SCARF_AND_WINGS: Swing[] = [
  ["scarf", [0.1, -0.35, -0.95], 90, 7, 0.75, 0.9],
  ["wingR", [0.9, 0.3, -0.3], 160, 10, 0.5, 0.45],
  ["wingL", [-0.9, 0.3, -0.3], 160, 10, 0.5, 0.45],
];

/** Everyone who can be played. */
export const LOOKS = {
  /** The 2D drawing turned solid. */
  a: {
    files: "voltkit",
    cel: false,
    rim: 0.62,
    ink: { width: 0.0017, tint: linear(0.2, 0.14, 0.12) },
    face: {
      eyeRows: 1,
      mouth: "pictures",
      lid: [linear(1, 0.6, 0.1), linear(1, 0.68, 0.16)],
      line: linear(0.127, 0.056, 0.011),
      cel: false,
    },
    swings: [...EARS_AND_TAIL, ...SCARF_AND_WINGS],
  },
  /** His own design in 3D: a little animal in an anime game's light. */
  b: {
    files: "voltkit_b",
    cel: true,
    rim: 0.5,
    ink: { width: 0.00115, tint: linear(0.42, 0.2, 0.16) },
    face: {
      eyeRows: 2,
      mouth: "pictures",
      lid: [linear(1, 0.66, 0.17), linear(1, 0.74, 0.25)],
      line: linear(0.07, 0.025, 0.012),
      cel: true,
    },
    swings: [
      ...EARS_AND_TAIL,
      ["scarf", [0.1, 0.35, -0.95], 60, 6, 0.8, 1.2],
      ["scarf2", [0.1, 0.45, -0.9], 45, 5, 0.6, 0.9],
      ["wingR", [0.9, 0.3, -0.3], 160, 11, 0.35, 0.4],
      ["wingL", [-0.9, 0.3, -0.3], 160, 11, 0.35, 0.4],
    ],
  },
  /** The design the owner chose: number 2, Anime. */
  anime: {
    files: "design_anime",
    cel: true,
    rim: 0.5,
    ink: { width: 0.0013, tint: linear(0.36, 0.17, 0.14) },
    face: {
      eyeRows: 2,
      mouth: { wider: 1.11 },
      lid: [linear(1, 0.68, 0.17), linear(1, 0.76, 0.26)],
      line: linear(0.07, 0.018, 0.016),
      bareLids: true,
      cel: true,
    },
    swings: [...EARS_AND_TAIL, ...SCARF_AND_WINGS],
  },
} satisfies Record<string, Look>;

export type Version = keyof typeof LOOKS;
