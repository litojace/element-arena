import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * The Mid-Autumn rabbit lantern (đèn con thỏ): split bamboo bent to the shape
 * of a sitting rabbit, colored cellophane over it, its face and fur painted
 * on, paper fringe under it, a candle inside. It faces left.
 */
export interface RabbitLantern {
  /** The end of the cord it hangs from. */
  from: Pt;
  size: number;
  /** Facing right. */
  turned?: boolean;
}
const RED = "#e93a35",
  DEEP = "#9c1626",
  PINK = "#ff9db0",
  GOLD = "#ffd04a",
  GREEN = "#2fa866",
  INK = "#4a1016";
const BODY =
  "M-15 15Q-15.6 8.6 -9.6 7Q-6.4 6 -2.8 7.8Q5 6.8 11 12Q17.4 18 16 26Q14.6 31.4 8 32H-9.6Q-13.4 31.6 -12 28Q-10.8 25.6 -9.4 24.4Q-14.4 21.4 -15 15Z";
const EARS = {
  far: "M-8.4 8.6Q-13.4 .6 -11.4 -5.6Q-9 -9.4 -6.4 -5Q-4.4 .8 -4.8 8Z",
  near: "M-5 8.4Q-5.6 -.4 -1.2 -5.8Q2.6 -8.6 3 -3.6Q2.4 3 -.8 9Z",
};

export function rabbitLantern(
  k: Kit,
  name: string,
  { from, size, turned }: RabbitLantern,
) {
  const film = k.radial(
    `${name}film`,
    [0, 21, 19],
    [
      [0, "#fff8c8"],
      [0.26, "#ffdf70"],
      [0.6, "#ff7a48"],
      [1, RED],
    ],
  );
  const ear = (d: string) =>
    path(d, RED, ' stroke-width="1.7"') +
    flat(d, PINK, 0.55).replace(
      "<path",
      '<path transform="translate(-1.2 .4) scale(.62 .72)"',
    );
  const fringe = Array.from({ length: 8 }, (_, i) => {
    const x = -10 + i * 2.7;
    return path(
      `M${x.toFixed(1)} 31.4h2.7l-.4 5.4h-1.9Z`,
      i % 2 ? GREEN : GOLD,
      ' stroke-width=".9"',
    );
  }).join("");
  const art =
    airLight(
      0,
      19,
      26,
      k.radial(
        `${name}air`,
        [0, 19, 26],
        [
          [0.4, "#ffd06a", 0.55],
          [1, "#ffb84a", 0],
        ],
      ),
    ) +
    line("M2 0V9", INK, 1.3) +
    fringe +
    dot(16.6, 23.4, 4.8, 4.6, INK) +
    dot(16.6, 23.4, 3.3, 3.1, "#fff2d8") +
    ear(EARS.far) +
    lit(
      k.form(
        BODY,
        film,
        // The haunch, and the ribs of the frame through the film.
        line("M3 31.6Q-1.4 23.4 4.6 19Q10.4 16.4 14 21", DEEP, 1.3, 0.75) +
          line("M-2.8 7.8Q-5.6 14 -9.4 24.4M4 8Q7 13 5.4 18.6", DEEP, 1, 0.6) +
          line("M7 23.4q2 -2.6 4.6 -1.6M7.6 27q2 -2 4.4 -1.4", "#fff3b8", 1.2) +
          line("M4 10Q9.6 11.4 12.6 16", "#ffffff", 1.5, 0.75),
      ),
      "#ffc45a",
    ) +
    ear(EARS.near) +
    dot(-10, 13.6, 1.9, 2.2, INK) +
    dot(-10.5, 12.9, 0.7, 0.8, "#ffffff") +
    dot(-7.4, 18, 2.3, 1.5, PINK, 0.95) +
    line("M-14.4 16.8q-1.8 .4 -3 0M-14.2 18.6q-1.4 1 -2.8 1", "#fff2d8", 0.9) +
    path(
      "M-9.4 23.4Q-4.4 26 -1.6 22.6L-1 25.2Q-5 28.4 -9.8 26Z",
      GOLD,
      ' stroke-width="1"',
    );
  return group(
    art,
    `translate(${from.join(" ")}) scale(${turned ? -size : size} ${size}) translate(-2 0)`,
  );
}
