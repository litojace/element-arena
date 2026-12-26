import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { onTheWing } from "../../../carry-strap";
import { nicks, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { INK, IRON, ROBE } from "./iron";
import { clothFill } from "../../fabric";

/**
 * Its wings are the arms of the armor: three rows of steel feathers over a
 * lining of judge's silk, riveted at the shoulder.
 */
const OPEN =
  "M116 116Q146 116 156 140Q163 156 159 167Q152 171 147 164Q142 173 134 167Q127 172 120 162Z";
const ROWS = {
  open: [
    "M124 150L146 143L160 160L158 172L151 164L148 177L140 167L134 178L128 166L121 170Z",
    "M121 137L143 128L159 144L161 156L152 150L150 161L141 153L136 163L129 153L122 157Z",
    "M117 114Q142 110 155 131L156 143L147 137L144 148L135 139L130 149L124 139L118 142Z",
  ],
  folded: [
    "M104 156L128 147L156 160L160 167L149 165L144 174L135 167L128 175L120 167L112 171Z",
    "M98 145L121 135L146 152L150 159L139 156L134 166L125 158L118 167L110 158L102 162Z",
    "M94 130Q108 111 125 125L138 141L140 148L130 146L125 156L116 147L108 156L102 146L95 149Z",
  ],
  back: [
    "M101 158L122 147L145 150L143 166L137 160L132 174L125 164L117 175L111 164L103 171Z",
    "M101 143L122 132L143 137L145 150L137 146L132 158L125 149L117 160L110 150L102 157Z",
    "M103 114Q128 109 137 127L141 138L132 134L128 145L121 136L114 147L108 137L102 143Z",
  ],
};
const RUNES = {
  open: "M130 122L141 128M139 119L148 130",
  folded: "M104 128L113 134M112 122L122 131",
  back: "M111 121L120 128M121 118L130 126",
};
const wing = (
  k: Kit,
  name: string,
  how: keyof typeof ROWS,
  { stage }: TailorView,
) =>
  (how === "open"
    ? k.form(
        OPEN,
        clothFill(k, `${name}l`, ROBE, [118, 130, 158, 150]),
        line("M124 120Q140 140 138 168", INK, 3, 0.5),
      )
    : "") +
  ROWS[how]
    .map((d, i) =>
      plate(k, `${name}${i}`, d, IRON, {
        span: [110, 118 + 14 * (2 - i), 156, 140 + 14 * (2 - i)],
        rim: 1.3,
        inner: i === 1 ? nicks(IRON, "M134 144l4 -2M130 142l3 -2") : "",
      }),
    )
    .join("") +
  rune(IRON, RUNES[how], 1.4 + stage * 0.1) +
  rivets(
    IRON,
    how === "open"
      ? [
          [124, 119],
          [150, 136],
        ]
      : how === "folded"
        ? [
            [100, 134],
            [132, 142],
          ]
        : [
            [108, 118],
            [136, 134],
          ],
    1.5,
  );
export const wings = (view: TailorView): TailoredLayer => ({
  keep: "",
  over: (k) =>
    onTheWing(
      view.dir === "left"
        ? wing(k, "n", "folded", view)
        : view.dir === "up"
          ? group(wing(k, "r", "back", view), PARTED) +
            mirrored(group(wing(k, "l", "back", view), PARTED))
          : wing(k, "r", "open", view) + mirrored(wing(k, "l", "open", view)),
    ),
});
/** From behind they hang at its sides, the robe between them. */
const PARTED = "translate(33 0) scale(.84 1) rotate(-4 118 116)";
