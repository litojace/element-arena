import { line, mirrored } from "../../../../champion-redesign/kit";
import { goldwork, tile } from "../../vestment/porcelain";
import type { Kit } from "../../types";
import { WARE } from "./ware";

/**
 * Stage III: its wings are two banks of cloud that the wind rose rises out of,
 * white above, dark with rain below, a gold bolt hanging from each.
 */
const BANK =
  "M112 122Q108 106 122 101Q121 86 137 84Q142 66 160 70Q172 54 187 63Q203 66 202 81Q213 92 204 103Q205 117 190 116Q182 128 168 121Q156 131 144 124Q128 134 112 122Z";
const RAIN =
  "M124 118Q120 130 134 132Q144 141 155 133Q167 141 177 131Q191 133 195 121Q206 116 201 104Q160 96 124 118Z";
const CURLS =
  "M146 100Q140 90 149 86Q159 86 156 95M180 92Q174 80 184 76Q195 77 191 87M170 113Q163 106 171 101Q180 101 177 109";
const BOLT = "M180 124L170 140H177L172 155L189 135H181L187 124Z";
const wing = (k: Kit, name: string) =>
  goldwork(k, `${name}b`, BOLT, [172, 126, 188, 150]) +
  tile(k, `${name}r`, RAIN, WARE, {
    span: [130, 104, 196, 138],
    colored: true,
    rim: 1.4,
  }) +
  tile(k, `${name}w`, BANK, WARE, {
    span: [118, 66, 200, 126],
    rim: 1.6,
    inner:
      line("M116 121Q160 124 203 104", WARE.glaze, 12, 0.6) +
      line(CURLS, WARE.pool, 2, 0.8),
  });
export const cloudWings = (k: Kit) => wing(k, "wr") + mirrored(wing(k, "wl"));
