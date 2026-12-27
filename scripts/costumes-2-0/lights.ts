// The trial costumes' lights over one round of them, standing still: when each
// kind is at its brightest and at its lowest (animation/rig.ts, lumeStrength).
//   npx tsx scripts/costumes-2-0/lights.ts <out.png>
// VITE_TAILORED=today: the costumes of before.
import { CHARACTERS } from "@arena/shared";
import { withHarness } from "../champion-redesign/harness";
import { saveSheet } from "../champion-redesign/sheet";
import {
  FILM_WIDTH,
  skinMoments,
  VERSIONS,
} from "../champion-redesign/skin-film";
import { COLLECTION, COSTUMED } from "./champions";

const [, , out] = process.argv;
const AT = [1.3, 1.6, 1.95, 2.6];
const [, polished] = VERSIONS[1];
const rows: string[] = [];
await withHarness(async () => {
  for (const id of COSTUMED) {
    const shots = await skinMoments(
      id,
      COLLECTION,
      polished,
      [{ move: "idle", seconds: 3 }],
      AT,
    );
    rows.push(
      `<div class="row"><b>${CHARACTERS[id].name}</b>${shots.map((src) => `<img src="${src}" width="${FILM_WIDTH}">`).join("")}</div>`,
    );
  }
});
await saveSheet(
  out,
  `<div class="row"><b></b>${AT.map((t) => `<em>${t} s</em>`).join("")}</div>${rows.join("")}`,
  `.row{align-items:center;gap:6px;margin:0 0 6px}.row b{width:70px}em{width:${FILM_WIDTH}px;font-style:normal}`,
);
