/** Its head, side on and to us: ears, face, muzzle and woolly cap. */
import type { HeadView, SheepFace } from "../sheep-art";
import { form, line, n, oval, path } from "./brush";
import { balls } from "./eyes";
import { fleece } from "./fleece";
import type { SheepLook } from "./look";

interface Ear {
  id: string;
  x: number;
  y: number;
  /** -1: to the left. */
  side: 1 | -1;
  /** Degrees up. */
  up: number;
  far?: boolean;
}
function ear({ id, x, y, side, up, far }: Ear, k: SheepLook, width: number) {
  const inside =
    path("M2 1.6Q9 5.6 17 1Q12 7.5 2 5Z", k.skin.dark, 'opacity=".5"') +
    path("M3 -.4Q8.5 -4.6 13.6 -.9Q15 1 11.6 1.9Q7 3 3 1.5Z", "url(#inner)") +
    line("M4 .7Q8.6 -1.4 12.4 .1", k.inner.dark, 1, 'opacity=".55"') +
    line("M2.6 -3.4Q8 -6 12.6 -3.2", k.skin.light, 1.3, 'opacity=".75"');
  return `<g transform="translate(${x} ${y}) scale(${side} 1) rotate(${-up})">${form(
    `ear-${id}`,
    "M0 -3.6C4 -6.6 11 -7 15 -2.6C17.6 .6 15.6 3.6 11.6 4.4C7 5.4 3 5 0 3.6Z",
    far ? k.skin.far : "url(#skin)",
    inside,
    k.ink,
    width,
  )}</g>`;
}

function mouth(x: number, face: SheepFace, k: SheepLook) {
  const nose =
    path(
      `M${x - 3.2} -7C${x - 2.4} -8.6 ${x + 2.4} -8.6 ${x + 3.2} -7C${x + 3.2} -5.2 ${n(x + 1.3)} -4 ${x} -3.9C${n(x - 1.3)} -4 ${x - 3.2} -5.2 ${x - 3.2} -7Z`,
      "url(#nose)",
    ) +
    line(
      `M${n(x - 1.5)} -7.5Q${x} -8 ${n(x + 1.3)} -7.5`,
      "#fff",
      0.9,
      'opacity=".55"',
    ) +
    line(
      `M${n(x - 1.9)} -6.1q.5 .9 1.1 .5M${n(x + 1.9)} -6.1q-.5 .9 -1.1 .5`,
      k.ink,
      0.9,
      'opacity=".8"',
    );
  const open = (ry: number, rx: number, y: number) =>
    line(`M${x} -3.9V${n(y - ry)}`, k.ink, 1.2) +
    form(
      "mouth",
      `M${n(x - rx)} ${y}A${rx} ${ry} 0 1 1 ${n(x + rx)} ${y}A${rx} ${ry} 0 1 1 ${n(x - rx)} ${y}Z`,
      "#6b2b3c",
      oval(x, y + ry * 0.75, rx * 0.8, ry * 0.55, "#f08a8c"),
      k.ink,
      1.3,
    );
  if (face === "sings") return nose + open(4.1, 3.7, 1.6);
  if (face === "wide") return nose + open(2.1, 1.9, 0.9);
  const smile = face === "happy" ? 3.8 : 2.4;
  return (
    nose +
    line(
      `M${x} -3.9V-2.2M${n(x - 4.4)} -2.6Q${n(x - 2.2)} ${n(smile - 1.6)} ${x} -2.2Q${n(x + 2.2)} ${n(smile - 1.6)} ${n(x + 4.4)} -2.6`,
      k.ink,
      1.4,
    ) +
    line(`M${n(x - 1.6)} 2.4Q${x} 3.1 ${n(x + 1.6)} 2.4`, k.muzzle.dark, 1)
  );
}

/** A daisy tucked in its wool. */
const daisy = (x: number, y: number, k: SheepLook, width: number) => {
  const petals = Array.from({ length: 8 }, (_, i) => {
    const turn = i * 45 + 8;
    return `<g transform="rotate(${turn})">${path("M-1.3 -1.6C-2 -4.6 -1 -5.8 0 -5.8C1 -5.8 2 -4.6 1.3 -1.6Z", i % 2 ? "#fff7fb" : "#ffe3ee", `stroke="${k.ink}" stroke-width="${width * 0.62}"`)}</g>`;
  }).join("");
  return `<g transform="translate(${x} ${y})">${petals}${oval(0, 0, 2.2, 2.1, "url(#brass)", `stroke="${k.ink}" stroke-width="${width * 0.62}"`)}</g>`;
};

const FACE: Record<HeadView, string> = {
  side: "M-12.6 -17C-12.6 -25 -7 -30 3 -30C13 -30 18.6 -25.4 18.8 -17C19 -12.6 21.4 -9 22.4 -4.4C23 3.6 18 7.4 11 7.4C2.6 7.4 -2.6 4.6 -6.4 -.4C-10 -5 -12.6 -10 -12.6 -17Z",
  front:
    "M-14.6 -17C-14.6 -25.4 -9 -30 0 -30C9 -30 14.6 -25.4 14.6 -17C14.8 -11.4 13.8 -7.6 12.6 -2.8C11 4.2 6.6 7.4 0 7.4C-6.6 7.4 -11 4.2 -12.6 -2.8C-13.8 -7.6 -14.8 -11.4 -14.6 -17Z",
};

export function head(
  view: HeadView,
  face: SheepFace,
  k: SheepLook,
  width: number,
) {
  const side = view === "side";
  // Up when it pricks them, out when it sings, a little down at rest.
  const up = face === "wide" ? 30 : face === "sings" ? 6 : -16;
  const m = side ? 12 : 0;
  const cap = side ? { cx: 2, rx: 12.2 } : { cx: 0, rx: 12.8 };
  const blush = side ? [-5.2, 20.4] : [-10.6, 10.6];
  const inside =
    // The jaw turns from the light, and the cap shades the brow.
    oval(
      side ? 2 : -1,
      -14,
      21,
      23,
      "none",
      `stroke="${k.skin.dark}" stroke-width="9" opacity=".28"`,
    ) +
    oval(cap.cx, -23.5, cap.rx + 1.6, 6.4, k.skin.dark, 'opacity=".5"') +
    oval(m, -1.4, side ? 10 : 9.8, 7.8, k.skin.dark, 'opacity=".3"') +
    oval(m, -0.8, side ? 9.4 : 9.2, 7.4, "url(#muzzle)") +
    oval(m - 1, -9.4, 3, 1.5, k.skin.light, 'opacity=".5"') +
    blush.map((x) => oval(x, -5.4, 5, 3.6, "url(#blush)")).join("");
  return (
    ear(
      {
        id: "b",
        x: side ? 12 : 12.4,
        y: -20,
        side: 1,
        up: side ? up + 14 : up,
        far: side,
      },
      k,
      width,
    ) +
    ear({ id: "a", x: side ? -9.6 : -12.4, y: -20, side: -1, up }, k, width) +
    form("face", FACE[view], "url(#skin)", inside, k.ink, width) +
    balls(view, face, k) +
    `<g transform="translate(${side ? 0.8 : 0} ${side ? 0.7 : 0})">${mouth(m, face, k)}</g>` +
    fleece(
      {
        id: "cap",
        ...cap,
        cy: -28.6,
        ry: 6.8,
        puffs: 9,
        phase: 0.35,
        locks: 0.66,
        width,
      },
      k,
    ) +
    (k.wears === "flower" ? daisy(side ? -7.4 : -10, -25.4, k, width) : "")
  );
}
