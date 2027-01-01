/**
 * After the screenshots are made (screenshots.spec.ts, which runs first):
 * every seam of each finished set joins (seam-check.ts). SEAMS_IN=<folder>
 * checks a set kept elsewhere, laid out as app-store-screenshots/ is.
 */
import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { SHOTS } from "./strip";
import { seamMedallion } from "./figures";
import { OUT } from "./out";
import { roadTone } from "./road";
import { DEVICES } from "./scenes";
import { seamProblems, type Picture } from "./seam-check";
import { token } from "./tokens";

const DIR = process.env.SEAMS_IN ?? OUT;
const only = process.env.DEVICES?.split(",");
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];

for (const device of DEVICES.filter((d) => !only || only.includes(d.name)))
  test(`${device.name} seams join`, async ({ page }) => {
    const files = SHOTS.map(
      (s, i) => `${DIR}/${device.name}/${i + 1}-${s.scene}.jpg`,
    );
    const missing = files.filter((f) => !existsSync(f));
    test.skip(missing.length > 0, `not rendered: ${missing.join(", ")}`);
    const pictures: Picture[] = [];
    for (const file of files) {
      const { width, height, pixels } = await page.evaluate(async (jpeg) => {
        const image = new Image();
        image.src = `data:image/jpeg;base64,${jpeg}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const g = canvas.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(image, 0, 0);
        const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
        let text = "";
        for (let i = 0; i < data.length; i += 32_768)
          text += String.fromCharCode(...data.subarray(i, i + 32_768));
        return {
          width: canvas.width,
          height: canvas.height,
          pixels: btoa(text),
        };
      }, readFileSync(file).toString("base64"));
      pictures.push({ width, height, data: Buffer.from(pixels, "base64") });
    }
    const problems = pictures.slice(1).flatMap((right, k) => {
      const left = pictures[k];
      const u = left.height / 100;
      return seamProblems(left, right, {
        gold: roadTone(rgb(token("gold")), rgb(token("ink"))),
        medallion: seamMedallion(
          { width: left.width, height: left.height, u },
          k,
        ),
      }).map((p) => `seam ${k + 1}: ${p}`);
    });
    expect(problems, problems.join("\n")).toEqual([]);
  });
