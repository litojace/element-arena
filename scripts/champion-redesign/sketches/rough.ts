import type { CharacterId } from "@arena/shared";

/**
 * The rough directions of Champions 2.0: a few flat shapes each, front view,
 * enough to judge an outline and an idea. Mirrored halves are drawn once, on
 * the viewer's right.
 */
export interface Rough {
  name: string;
  why: string;
  chosen?: boolean;
  art: string;
}
const INK = "#3a2418";
const shape = (d: string, fill: string) =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
const mark = (d: string, color: string, width = 2.4) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const both = (art: string) =>
  `${art}<g transform="translate(200 0) scale(-1 1)">${art}</g>`;
const eyes = (x = 22, y = 92) =>
  both(
    `<ellipse cx="${100 + x}" cy="${y}" rx="8" ry="10" fill="#1d1420"/><circle cx="${97 + x}" cy="${y - 4}" r="3" fill="#fff"/>`,
  );

export const ROUGHS: Partial<Record<CharacterId, Rough[]>> = {
  voltkit: [
    {
      name: "Kite with a storm in it",
      chosen: true,
      why: "The gliding skin is the champion: a square no one else has, and a big back to look at.",
      art:
        both(
          shape(
            "M100 116L156 112Q160 140 146 168L112 172L100 160Z",
            "#fff3c4",
          ) +
            shape(
              "M118 66Q116 30 142 30Q164 34 156 58Q148 74 130 76Z",
              "#ffd65b",
            ),
        ) +
        shape("M78 122Q100 114 122 122L118 174H82Z", "#ffd65b") +
        both(mark("M116 134L132 130L128 142L144 138", "#2fb7d6")) +
        shape(
          "M100 50Q140 50 144 84Q140 118 100 120Q60 118 56 84Q60 50 100 50Z",
          "#ffd65b",
        ) +
        mark("M100 52V72", "#6a4a1f", 7) +
        eyes(23),
    },
    {
      name: "Static fluff",
      why: "Funny, but a round ball of fluff again, and it buries every garment.",
      art:
        both(shape("M122 60Q124 34 144 36Q160 44 148 66L132 76Z", "#ffd65b")) +
        shape(
          "M100 46L112 54L126 48L132 62L148 64L146 80L160 90L150 104L160 120L146 128L148 146L132 148L128 164L112 160L100 172L88 160L72 164L68 148L52 146L54 128L40 120L50 104L40 90L54 80L52 64L68 62L74 48L88 54Z",
          "#ffe48a",
        ) +
        eyes(),
    },
    {
      name: "Living battery",
      why: "Reads as a gadget, not a sugar glider.",
      art:
        both(shape("M114 56L116 26H134L136 60Z", "#2fb7d6")) +
        shape(
          "M62 58Q100 44 138 58V118Q138 172 130 174H70Q62 172 62 118Z",
          "#ffd65b",
        ) +
        shape("M62 122H138V136H62ZM62 148H138V162H64Z", "#6a4a1f") +
        eyes(),
    },
  ],
  cindrake: [
    {
      name: "Banked ember",
      chosen: true,
      why: "Dark crust, fire in the cracks: fire is what it is made of. The wide newt head is new in the cast.",
      art:
        shape(
          "M126 164Q160 168 158 144Q156 132 164 126Q176 142 168 164Q152 184 120 176Z",
          "#5a2a22",
        ) +
        shape(
          "M74 118Q100 110 126 118Q134 150 124 174H76Q66 150 74 118Z",
          "#ff7a4f",
        ) +
        shape(
          "M100 58Q78 44 92 30Q94 38 98 34Q92 18 108 8Q106 24 116 28Q124 40 112 58Z",
          "#ffb02e",
        ) +
        shape(
          "M100 54Q132 54 146 74Q158 86 154 100Q142 120 100 120Q58 120 46 100Q42 86 54 74Q68 54 100 54Z",
          "#ff7a4f",
        ) +
        shape(
          "M100 54Q132 54 146 74L134 80L124 72L112 80L100 70L88 80L76 72L66 80L54 74Q68 54 100 54Z",
          "#5a2a22",
        ) +
        eyes(30, 96),
    },
    {
      name: "Campfire on legs",
      why: "Logs and a flame make a costume, and there is no head for a hat.",
      art:
        both(shape("M96 150L150 168L146 180L92 164Z", "#6b4128")) +
        shape(
          "M100 20Q104 48 128 58Q152 84 142 118Q136 154 100 160Q64 154 58 118Q50 88 74 64Q78 78 86 74Q82 44 100 20Z",
          "#ff7a4f",
        ) +
        eyes(20, 108),
    },
    {
      name: "Melting lava",
      why: "Loses the animal, and drips look like a slime.",
      art:
        shape("M100 58Q84 44 98 24Q112 40 106 58Z", "#ffb02e") +
        shape(
          "M100 52Q142 54 144 96L146 150Q144 160 138 150L136 164Q130 178 124 164L118 172Q110 182 104 170H92Q86 180 80 168L74 174Q66 180 64 162L58 158Q52 158 54 146L56 96Q58 54 100 52Z",
          "#ff7a4f",
        ) +
        eyes(),
    },
  ],
  wombolder: [
    {
      name: "The door of its own burrow",
      chosen: true,
      why: "A real wombat plugs its burrow with its rump. The square block is the outline, the boulder the door.",
      art:
        shape(
          "M56 108Q48 104 44 122L40 160Q44 176 62 176H138Q156 176 160 160L156 122Q152 104 144 108Z",
          "#8b8f99",
        ) +
        shape("M66 122Q100 112 134 122L138 176H62Z", "#b08a62") +
        both(shape("M126 60Q134 44 146 50Q152 60 142 74Z", "#b08a62")) +
        shape(
          "M66 56Q100 50 134 56Q150 62 150 88Q152 116 134 122Q100 128 66 122Q48 116 50 88Q50 62 66 56Z",
          "#b08a62",
        ) +
        shape("M86 92Q100 86 114 92Q116 106 100 108Q84 106 86 92Z", "#3e2a1a") +
        eyes(31, 88) +
        both(mark("M118 74L138 72", INK, 4)),
    },
    {
      name: "All boulder",
      why: "A rock with a face is a boss, not a wombat, and no skin would fit it.",
      art:
        shape(
          "M84 46L120 48L150 74L160 118L148 162L116 176H84L50 162L40 116L52 72Z",
          "#8b8f99",
        ) +
        shape("M68 78H132L138 118L116 132H84L62 118Z", "#b08a62") +
        eyes(20, 98),
    },
    {
      name: "Bulldozer paws",
      why: "Strong from the front, but the paws hide the body and every garment on it.",
      art:
        both(
          shape("M104 130L156 122L162 168Q160 180 146 178H106Z", "#8b8f99") +
            mark("M118 176V162M132 176V162M146 176V162", INK),
        ) +
        shape(
          "M66 54Q100 48 134 54Q148 64 148 92Q146 126 100 128Q54 126 52 92Q52 64 66 54Z",
          "#b08a62",
        ) +
        eyes(28, 90),
    },
  ],
};
