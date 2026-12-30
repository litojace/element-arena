import { describe, expect, it } from "vitest";
import {
  askedShots,
  oneByOne,
} from "../../scripts/series/continuity/asked-shots";

const FILM = oneByOne([
    { name: "1", lasts: 4 },
    { name: "2", lasts: 2 },
    { name: "2b", lasts: 3 },
    { name: "3", lasts: 5 },
  ]),
  names = (asked: string[], borders = false) =>
    askedShots(FILM, asked, { borders }).map((it) => it.name);

describe("the shots a check is asked for", () => {
  it("start one after the other", () => {
    expect(FILM.map((it) => it.from)).toEqual([0, 4, 6, 9]);
  });
  it("are all of them, those named, or those of a stretch", () => {
    expect(names([])).toEqual(["1", "2", "2b", "3"]);
    expect(names(["2b", "1"])).toEqual(["2b", "1"]);
    expect(names(["4-9"])).toEqual(["2", "2b"]);
  });
  it("have the shot on either side for a scene's borders", () => {
    expect(names(["6-9"], true)).toEqual(["2", "2b", "3"]);
  });
  it("are told of when the film has none such", () => {
    expect(() => names(["7"])).toThrow('no shot "7": it has 1 2 2b 3');
  });
});
