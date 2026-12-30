/**
 * The game's logo as players know it (public/assets/wordmark.svg, stars and
 * all), for the last picture of a Reel's cut without the store's lines
 * (TikTok's; owner, 30 Dec: "sao logo game nhỏ xíu thế").
 */
import { ease, W, type G } from "./christmas-reel/kit";

const URL = "/assets/wordmark.svg";
/** The drawing's own box (its viewBox). */
const BOX = { width: 552, height: 362.6 };

/** Draws it `width` px wide, centered, its top at `top`; at `t` seconds from
 *  its start it has faded in and settled from a little smaller. */
export async function makeGameLogo(at: { top: number; width: number }) {
  const height = (at.width / BOX.width) * BOX.height;
  const im = new Image();
  // Drawn at its size in the picture, so it stays as sharp as its lines.
  const svg = await (await fetch(URL)).text();
  im.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      svg.replace(
        "<svg ",
        `<svg width="${at.width * 2}" height="${height * 2}" `,
      ),
    );
  await im.decode();
  return (g: G, t: number) => {
    const k = ease(t, 0, 0.4);
    if (!k) return;
    const size = 0.92 + 0.08 * k;
    g.save();
    g.globalAlpha = k;
    g.imageSmoothingQuality = "high";
    g.translate(W / 2, at.top + height / 2);
    g.scale(size, size);
    // A soft shade under it, no box.
    g.shadowColor = "rgba(20,14,40,.5)";
    g.shadowBlur = 16;
    g.shadowOffsetY = 7;
    g.drawImage(im, -at.width / 2, -height / 2, at.width, height);
    g.restore();
  };
}
