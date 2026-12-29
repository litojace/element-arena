// Version A's eyes and mouths as one sheet of 256 px cells, 4 across and 2 down.
//   npx tsx experiments/3d-trial/tools/face-atlas.ts
import { EYE_BOX, EYES, MOUTH_BOX, MOUTHS } from "./faces/flat";
import { cell, sheet } from "./faces/sheet";

await sheet("voltkit-face.png", [
  ...EYES.map((e) => cell(e, EYE_BOX)),
  ...MOUTHS.map((m) => cell(m, MOUTH_BOX)),
]);
