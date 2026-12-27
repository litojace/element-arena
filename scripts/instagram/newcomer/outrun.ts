/**
 * "You can't outrun this one": five slides from the Plaza stills
 * (outrun-scenes.ts, outrun-dock.spec.ts). The pet is where the game puts it;
 * the numbers are the Plaza's own.
 */
import path from "node:path";
import { PLAZA } from "../../../packages/shared/src/plaza";
import { OUT } from "../reels-2-0/plan";
import { PLAY_FREE, ROOT, fileUrl, slide } from "./look";

/** A still is 1080 x 1920; `x`, `y` its shown part's middle, `width` its width. */
type Shot = { still: string; x: number; y: number; width: number };
const STILL = 1080;

const picture = ({ still, x, y, width }: Shot, tall: number) => {
  const z = 952 / width;
  const src = fileUrl(
    path.relative(ROOT, path.resolve(ROOT, OUT, "stills", `${still}.png`)),
  );
  return `<div class="shot" style="height:${tall}px;background-image:url('${src}');background-size:${STILL * z}px;background-position:${476 - x * z}px ${tall / 2 - y * z}px"></div>`;
};

const LOOK = `.page { gap: 16px; } h1 { white-space: nowrap; font-size: 104px; line-height: 1.14; }
.shot { width: 952px; flex: none; border: 6px solid var(--ink); box-shadow: 8px 8px 0 var(--ink); background-repeat: no-repeat; }
.say { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center; }
.say p { font-size: 40px; } .say b { font: 400 66px/1.14 Anton; text-transform: uppercase; }`;

type Slide = {
  title: string;
  tall?: number;
  shot: Shot;
  line?: string;
  punch?: string;
};
const SLIDES: Slide[] = [
  {
    title: "You can't<br>outrun this one",
    shot: { still: "outrun-run/0000", x: 592, y: 1012, width: 860 },
    punch: "Pyranda tries anyway →",
  },
  {
    title: "Step 1: free Volt Boba",
    tall: 822,
    shot: { still: "outrun-truck/0017", x: 540, y: 950, width: 1080 },
    line: `${PLAZA.boba.seconds} seconds of speed.`,
    punch: "Still there.",
  },
  {
    title: "Step 2: through<br>the soccer game",
    shot: { still: "outrun-pitch/0032", x: 540, y: 935, width: 1000 },
    punch: "Still there.",
  },
  {
    title: "Step 3:<br>hide at the pond",
    shot: { still: "outrun-hide/0028", x: 480, y: 897, width: 820 },
    punch: "Yep.",
  },
  {
    title: "Caught you.<br>Now go fish.",
    shot: { still: "outrun-dock/0096", x: 520, y: 1026, width: 960 },
    line: "Your pet follows you all over the Plaza.",
  },
];

export const outrun = () =>
  SLIDES.map((s, n) => {
    const last = n === SLIDES.length - 1;
    return slide(
      n + 1,
      SLIDES.length,
      `<h1${s.tall ? ' style="font-size:96px"' : ""}>${s.title}</h1>${picture(s.shot, s.tall ?? (last ? 580 : 704))}<div class="say">${s.line ? `<p>${s.line}</p>` : ""}${s.punch ? `<b>${s.punch}</b>` : ""}</div>${last ? PLAY_FREE : ""}`,
      LOOK,
    );
  });
