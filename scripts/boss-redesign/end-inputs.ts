// The pictures of each boss at a raid's end, and what each is drawn from.
// ends.ts notes a hash of the sources beside them; tests/unit/boss-ends.test.ts
// fails when they have changed since.
import { readFileSync } from "node:fs";
import { posedHash, type Guide } from "./guide-inputs";
import { PAINTED } from "./picture-inputs";

export const END_FOLDER = `${PAINTED}end/`;
export const END_NOTED = `${END_FOLDER}inputs/`;

/** Every way a boss can end, by its picture's name. */
export const BOSS_ENDS = [
  { end: "beaten", gilded: false, beaten: true },
  { end: "standing", gilded: false, beaten: false },
  { end: "gilded-beaten", gilded: true, beaten: true },
  { end: "gilded-standing", gilded: true, beaten: false },
];
export const endFile = (it: Guide, end: string) =>
  `${END_FOLDER}${it.guide}-${end}.webp`;

/** What some bosses' pictures are drawn from besides. */
const OWN: Partial<Record<Guide["boss"], string[]>> = {
  gloomshade: ["peek-inkpurr.ts", "put.ts"],
  prismatail: ["peek-prismell.ts"],
  emberwing: ["peek-lumiwick.ts", "put.ts"],
};
export const endHash = (it: Guide) =>
  posedHash(it, [
    "end.ts",
    "resting.ts",
    "../end-floor.ts",
    ...(OWN[it.boss] ?? []),
  ]);
/** A picture's sources as they were when it was drawn. */
export const notedEndHash = ({ guide }: Guide) =>
  readFileSync(`${END_NOTED}${guide}.txt`, "utf8").trim();
