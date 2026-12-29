// The whole ram, put together from its parts as a view turns it: about the
// floor under it for its body, about its middle for its head.
import { vec, type Vec } from "../kit/view";
import type { Part } from "../sculpt/scene";
import { angerOf, type Anger } from "./anger";
import { crown, chip, type Chapter } from "./crown";
import { heart } from "./crystals";
import {
  HEAD,
  HEAD_VIEWS,
  HEART,
  HIPS,
  HORNS,
  LEG,
  onWool,
  type Hip,
} from "./measures";
import { fringe } from "./fringe";
import type { Stuff } from "./palette";
import { put } from "./place";
import { ear, horn, leg, skull } from "./ram";
import { fleece, mane } from "./wool";

export const LEFT = 1,
  RIGHT = -1;
export type Side = typeof LEFT | typeof RIGHT;
const sideName = (side: Side) => (side === LEFT ? "left" : "right");

export const hornAt = (
  view: number,
  side: Side,
  m: Stuff,
  chapter: Chapter = 1,
) => horn(side, HORNS[view][sideName(side)], m, angerOf(chapter, m).horn);
/** Where an ear leaves the head, and its tip from there. */
export const EAR = { root: vec(45, -17, -4), tip: vec(36, -20, 2) };
export const earAt = (side: Side, m: Stuff) =>
  put(ear(side, EAR.tip, m), vec(EAR.root.x * side, EAR.root.y, EAR.root.z));

/** What the crown is jammed on: all that hides another part of the head. */
export const crownless = (m: Stuff): Part[] => [skull(m), mane(m)];

/** All of its head, from the head's middle. */
export const headParts = (view: number, chapter: Chapter, m: Stuff): Part[] => [
  ...crownless(m),
  ...crown(chapter, m),
  hornAt(view, LEFT, m, chapter),
  hornAt(view, RIGHT, m, chapter),
  earAt(LEFT, m),
  earAt(RIGHT, m),
  ...fringe(m),
];
/** The head's parts as the body has them: for the shade they throw on it. */
export function headOnBody(view: number, chapter: Chapter, m: Stuff): Part[] {
  const turned = HEAD_VIEWS[view].yaw - (view * Math.PI) / 4;
  return headParts(view, chapter, m).map((part) =>
    put(part, HEAD, { yaw: -turned }),
  );
}
/** Crumbs of the pillar caught in its wool, clear of its horns: where from its middle, how big. */
const CRUMBS: [toward: Vec, r: number, turn: number][] = [
  [vec(-0.9, 0.12, -0.5), 11, 0.5],
  [vec(0.66, 0.42, -0.62), 11, 0.9],
];
/** How far a crumb stands out of the wool: most of it is seen. */
const CAUGHT = 21;
export const coatParts = (m: Stuff, anger?: Anger): Part[] => [
  fleece(m, anger?.wool),
  ...CRUMBS.map(([toward, r, turn], i) =>
    chip(`crumb${i}`, onWool(toward, CAUGHT), r, turn, m),
  ),
];
export const chest = (m: Stuff) => heart(HEART, m);
export const legAt = (hip: Hip, m: Stuff): Part[] =>
  leg(hip, LEG, m).map((part) => put(part, HIPS[hip]));
