/**
 * Voltkit flies in from the left and catches the sign-in form's edge (560 x
 * 560): two paws and a braced foot on the wall at x 467.6, 83.5% across
 * (themes/poster/onboarding.css), its face turned to us with a wink.
 *
 * Far to near: lightning, tail and wings, far paw and foot, body, near leg,
 * head, scarf, near paw.
 */
import { path } from "../../../apps/client/src/champion-redesign/kit";
import { bolt, swish } from "../marks";
import type { Scene } from "../plate";
import { laugh, NECK, standing } from "../poses";
import { champion, own, solidArm, swapped, turned, type Point } from "../rig";

const WALL = 467.6;
/** The half of a face from this x on, 100 wide. */
const half = (from: number, art: string) =>
  own(
    `<defs><clipPath id="half"><rect x="${from}" width="100" height="200"/></clipPath></defs><g clip-path="url(#half)">`,
  ) + `${art}</g>`;
const SCALE = 2.15;

export function voltkit(): Scene {
  const body = champion("voltkit", "right");
  const face = champion("voltkit", "down");
  const at = (...art: string[]) => standing(421, 446, SCALE, -20, ...art);
  const head = (...art: string[]) =>
    // Its face to us, thrown back a little.
    turned(3, NECK, [-16, 0], ...art);
  // One eye wide open, the other shut in a wink.
  const winking =
    half(0, face.part("eyes")) +
    half(100, face.part("eyes", { mood: "happy" }));
  const arm = (degrees: number, [dx, dy]: Point) =>
    turned(
      degrees,
      body.joint("armR"),
      [dx, dy],
      body.part("armR", { arms: "raised" }, solidArm),
    );
  return {
    width: 560,
    height: 560,
    plates: [
      {
        name: "lightning",
        art:
          bolt(
            "290 380L168 408L198 424L92 458L128 474L16 548L186 500L156 484L262 452L232 434L330 420",
            "290 392L212 412L236 428L138 460L172 476L92 516L196 488L176 478L286 446L258 430L316 416",
          ) +
          bolt(
            "190 330L98 352L122 364L58 398L150 380L128 368L190 330",
            "150 346L118 356L142 367L100 386L140 375L122 364",
          ),
        light: "flat",
      },
      {
        name: "voltkit-back",
        art: at(body.part("tail"), body.part("backpiece"), body.part("wings")),
        light: "form",
        casts: true,
        edged: true,
      },
      {
        name: "voltkit-far",
        art: at(
          arm(-78, [13, -9]),
          turned(-26, body.joint("legL"), [2, 2], body.part("legL")),
        ),
        light: "form",
        casts: true,
        edged: true,
      },
      {
        name: "voltkit-body",
        art: at(body.part("body")),
        light: "form",
        casts: true,
        edged: true,
      },
      {
        name: "voltkit-leg",
        art: at(turned(-44, body.joint("legR"), [6, 4], body.part("legR"))),
        light: "form",
        casts: true,
        edged: true,
      },
      {
        name: "voltkit-head",
        art: at(
          head(
            face.part("earFar", { mood: "happy" }),
            face.part("head", { mood: "happy" }, (svg) =>
              swapped(
                svg,
                /<path d="M93\.6 107\.6[^>]*\/><ellipse cx="100" cy="114\.4"[^>]*\/>/,
                laugh(100, 107.2, 1.35),
              ),
            ),
            face.part("ears", { mood: "happy" }),
            winking,
            face.part("flame", { mood: "happy" }),
          ),
        ),
        light: "form",
        casts: true,
        edged: true,
      },
      {
        name: "voltkit-arm",
        art: at(body.part("scarf"), arm(-24, [7, 4])),
        light: "form",
        casts: true,
        edged: true,
      },
      {
        name: "speed",
        art:
          swish("M70 262L112 240", 4) +
          swish("M96 292L126 278", 4) +
          swish("M300 500L340 484", 4) +
          // Where it hits the wall.
          path(
            `M${WALL - 30} 494L${WALL - 20} 480M${WALL - 10} 504L${WALL - 7} 486`,
            "none",
            ' stroke="#2b1622" stroke-width="4" stroke-linecap="round" opacity=".8"',
          ),
        light: "flat",
      },
    ],
  };
}
