/** The before/after sheets' look, saved as JPEG: a tenth of the PNG, and as
 *  clear. */
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { saveSheet } from "../champion-redesign/sheet";

/** The labels are English and Vietnamese: one face with both. */
const LABEL = "font:700 26px 'DejaVu Sans',sans-serif";

const STYLE = `
  main{padding:20px;width:1960px;background:#f4ecd8;color:#1b1420}
  h1{${LABEL};font-size:38px;margin:0 0 16px} h2{${LABEL};font-size:30px;margin:26px 0 10px}
  .pair{display:flex;gap:12px;margin-bottom:10px} .pair>div{flex:1}
  .pair img{display:block;width:100%}
  .cut img{aspect-ratio:667/259;object-fit:cover;object-position:50% 48%}
  .tag{${LABEL};font-size:22px} p{${LABEL};font-weight:400;margin:6px 0;line-height:1.4}`;

export const ffmpeg = (...args: string[]) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);

/** One moment, before on the left and after on the right; `cut` leaves out
 *  the player's bars over and under the page. */
export const pair = (
  seconds: number,
  before: string,
  after: string,
  { cut = false } = {},
) =>
  `<div class="pair${cut ? " cut" : ""}">${(
    [
      ["TRƯỚC", before],
      ["SAU", after],
    ] as const
  )
    .map(
      ([label, image]) =>
        `<div><b class="tag">${label} · ${seconds.toFixed(1)}s</b><img src="${image}"></div>`,
    )
    .join("")}</div>`;

export async function saveSheetJpeg(file: string, body: string) {
  const png = join(mkdtempSync(join(tmpdir(), "faces-sheet-")), "sheet.png");
  await saveSheet(png, body, STYLE);
  ffmpeg("-i", png, "-q:v", "3", file);
}
