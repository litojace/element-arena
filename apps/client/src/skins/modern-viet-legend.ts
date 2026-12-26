import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import { rabbitLantern } from "./hung-lights";
import { bladeUnseen, lotusSpot } from "./legend-details";
import { DESIGNS, type Design, type Kit } from "./modern-designs";
import "./modern-viet";

/**
 * Hồn Việt as a Legendary (design preview): each champion's Epic costume,
 * made fuller, with the champion's own prop traded for one from its story
 * (Astrabun's mallet becomes a Trung Thu rabbit lantern, Sunbara's yuzu a
 * crown of hoa mai, Tidefin's fin-blade a lotus lamp, Terradon's shell the
 * golden shell of Kim Quy).
 */
const GOLD = "#f2c14e",
  GOLD_DARK = "#a8823a";
const epic = (id: CharacterId, k: Kit) => DESIGNS.viet?.[id]?.(k);

export const VIET_LEGEND: Partial<Record<CharacterId, Design>> = {
  // Thỏ Ngọc: the mallet becomes a rabbit lantern on a bamboo rod (its head
  // repainted red, a lantern drawn over it); a long silk shawl and the moon.
  astrabun(k) {
    epic("astrabun", k);
    const { x: cx, y: cy, hung, rod } = rabbitLantern(k),
      w = 19,
      h = 17;
    if (rod) k.put("armR", rod, true);
    k.put(
      "armR",
      hung(
        "<g>" +
          k.lume(
            "pulse",
            `<ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${h}" fill="#e8322a" stroke="${k.ink}" stroke-width="1"/>` +
              [-0.5, 0, 0.5]
                .map((u) =>
                  k.line(
                    `M${cx + u * w} ${cy - h + 1}Q${cx + u * w * 1.4} ${cy} ${cx + u * w} ${cy + h - 1}`,
                    "#b81f1a",
                    0.8,
                  ),
                )
                .join(""),
            0,
            "#ffb347",
          ) +
          // Rabbit ears on the lantern and gold caps.
          k.path(
            `M${cx - 6} ${cy - h + 2}l-3 -10l6 6Z M${cx + 6} ${cy - h + 2}l3 -10l-6 6Z`,
            "#f4f1f8",
            k.ink,
            0.6,
          ) +
          k.rect(
            cx - w * 0.6,
            cy - h - 1,
            w * 1.2,
            3,
            1,
            GOLD,
            GOLD_DARK,
            0.5,
          ) +
          k.rect(
            cx - w * 0.6,
            cy + h - 2,
            w * 1.2,
            3,
            1,
            GOLD,
            GOLD_DARK,
            0.5,
          ) +
          k.line(`M${cx} ${cy + h + 1}v6`, "#e8322a", 1) +
          "</g>",
      ),
    );
    // A long silk shawl over the shoulders, its ends trailing.
    if (!k.back) {
      const c = k.C + k.side * 3;
      k.put(
        "body",
        k.path(
          `M${c - 16} ${k.T - 2}Q${c} ${k.T + 6} ${c + 16} ${k.T - 2}L${c + 18} ${k.T + 2}Q${c} ${k.T + 12} ${c - 18} ${k.T + 2}Z`,
          "#c9b8f0",
          k.ink,
          0.7,
        ) +
          k.lume(
            "twinkle",
            [0, 1, 2]
              .map((i) =>
                k.circle(
                  c - 10 + i * 10,
                  k.T + 5 + (i % 2) * 2,
                  0.9,
                  "#ffffff",
                  "none",
                  0,
                ),
              )
              .join(""),
            2,
            "#ffffff",
          ),
      );
    }
  },
  // Xuân Hoa Mai: the yuzu gives way to a crown of hoa mai whose hearts glow,
  // a gold-embroidered red áo dài, and a lì xì envelope at the sash.
  sunbara(k) {
    epic("sunbara", k);
    const x = k.hx + k.side * 2,
      y = k.ht - 2;
    const bloom = (bx: number, by: number, r: number, i: number) =>
      Array.from({ length: 5 }, (_, j) => {
        const a = (j / 5) * Math.PI * 2 - Math.PI / 2;
        return k.circle(
          bx + Math.cos(a) * r,
          by + Math.sin(a) * r,
          r * 0.8,
          "#ffd84a",
          "#c8902a",
          0.5,
        );
      }).join("") +
      k.lume(
        "pulse",
        k.circle(bx, by, r * 0.55, "#ff8a1a", "none", 0),
        i,
        "#ffb347",
      );
    const blooms = k.side
      ? [
          [x, y - 6, 7],
          [x - k.side * 12, y + 2, 5],
        ]
      : [
          [x, y - 8, 8],
          [x - 15, y + 1, 5.5],
          [x + 15, y + 1, 5.5],
        ];
    k.put(
      "flame",
      k.line(
        `M${x - 22} ${y + 8}Q${x} ${y - 2} ${x + 22} ${y + 8}`,
        "#7a4a24",
        2,
      ) + blooms.map(([bx, by, r], i) => bloom(bx, by, r, i)).join(""),
    );
    if (!k.back) {
      const c = k.C + k.side * 3;
      k.put(
        "body",
        k.rect(
          c + (k.side ? 0 : -14),
          k.B - 14,
          7,
          9,
          1,
          "#e8322a",
          GOLD,
          0.8,
        ) +
          k.circle(c + (k.side ? 3.5 : -10.5), k.B - 9.5, 1.4, GOLD, "none", 0),
      );
    }
  },
  // Kim Quy: the golden turtle of the legend; its shell plates turn gold and
  // glow along their seams.
  terradon(k) {
    epic("terradon", k);
    // The shell (wings part) spans the back; draw gold plates over it.
    const plates = (cx: number, cy: number, s: number) =>
      [
        [0, 0],
        [-1, -0.6],
        [1, -0.6],
        [-1, 0.6],
        [1, 0.6],
        [0, -1.2],
        [0, 1.2],
      ]
        .map(([u, v], i) => {
          const px = cx + u * 12 * s,
            py = cy + v * 10 * s;
          const pts = Array.from({ length: 6 }, (_, j) => {
            const a = (j / 6) * Math.PI * 2;
            return `${(px + Math.cos(a) * 7 * s).toFixed(1)} ${(py + Math.sin(a) * 6 * s).toFixed(1)}`;
          });
          return k.lume(
            i % 2 ? "chase" : "pulse",
            k.path(`M${pts.join("L")}Z`, "#e6c46a", "#a8823a", 1),
            i,
            GOLD,
          );
        })
        .join("");
    // On the shell itself, which the costume's back now sits under
    // (backUnder): the plates cover its plated part, clear of the moss.
    if (k.back) k.put("scarf", plates(100, 136, 1.55));
    else if (k.side) {
      // A redesigned head hangs over the shell's front: further back and down.
      const [out, y] = redesignOf(k.id) ? [38, 131] : [34, 126];
      k.put("scarf", plates(100 - k.side * out, y, 0.85));
    }
  },
  // Hoa Đăng: the fin-blade becomes a lotus lamp held up, its flame glowing.
  tidefin(k) {
    epic("tidefin", k);
    if (bladeUnseen(k)) return;
    const { x: bx, y: by, part } = lotusSpot(k);
    const flip = "";
    k.put(
      part,
      `<g${flip} transform="translate(${bx} ${by}) scale(1.7) translate(${-bx} ${-by})">` +
        [-1, -0.5, 0, 0.5, 1]
          .map((s) =>
            k.path(
              `M${bx} ${by + 4}Q${bx + s * 12} ${by} ${bx + s * 7} ${by - 8}Q${bx + s * 3} ${by - 2} ${bx} ${by + 4}Z`,
              "#ff9ac0",
              k.ink,
              0.6,
            ),
          )
          .join("") +
        k.lume(
          "pulse",
          k.path(
            `M${bx} ${by - 14}Q${bx + 3} ${by - 8} ${bx} ${by - 4}Q${bx - 3} ${by - 8} ${bx} ${by - 14}Z`,
            "#ffd84a",
            "#ff8a1a",
            0.6,
          ),
          0,
          "#ffb347",
        ) +
        "</g>",
    );
  },
};

const ROSTER: CharacterId[] = [
  "voltkit",
  "cindrake",
  "tidefin",
  "auralynx",
  "lumoth",
  "mystowl",
  "terradon",
  "duskveil",
  "coilemur",
  "pyranda",
  "glacelle",
  "halcyra",
  "sunbara",
  "astrabun",
  "wombolder",
  "shadopus",
  "pangrove",
  "mossloth",
];
for (const id of ROSTER) {
  const own = VIET_LEGEND[id];
  (DESIGNS.vietlegend ??= {})[id] = (k) => {
    if (own) own(k);
    else epic(id, k);
  };
}
