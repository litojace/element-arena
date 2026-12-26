/**
 * What is known of a film's sound (OUT/sound/<film>.wav) before mix.ts lays it
 * under its picture: a fight's was rendered from its cast, a Plaza shot's from
 * what its ball did (plaza-heard.ts).
 */
import { readFileSync } from "node:fs";
import { OUT } from "./plan";
import { PLAZA_SCENES } from "./plaza-scenes";
import { SCENES } from "./scenes";

export const isPlaza = (film: string) => film in PLAZA_SCENES;

export type Heard = {
  /** How many frames of sound come before the film's first picture. */
  lead: number;
  /** When a blow falls (s into the film): the song steps back for it. */
  blows: number[];
};

export function heardOf(film: string): Heard {
  if (isPlaza(film)) return { lead: 0, blows: [] };
  const { blows } = JSON.parse(
    readFileSync(`${OUT}/dumps/${film}-pick.json`, "utf8"),
  ) as { blows: number[] };
  return { lead: SCENES[film].warm, blows };
}
