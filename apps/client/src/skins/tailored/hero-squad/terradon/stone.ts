import { fabric } from "../../fabric";
import type { Kit } from "../../types";
import { FURS } from "../props/furs";

export const INK = FURS.terradon.ink,
  PAW = { fur: FURS.terradon };
export const HIDE = fabric("cotton", "#9a6a42", {
    light: "#e2b98a",
    deep: "#54331f",
  }),
  STONE = { light: "#efe8dc", base: "#a99f92", deep: "#5d564f" };
export const stoneFill = (
  k: Kit,
  name: string,
  span: readonly [number, number, number, number],
) =>
  k.linear(name, span, [
    [0, STONE.light],
    [0.4, STONE.base],
    [1, "#746b62"],
  ]);
