// A comic's cast against its shadows, in the page (the comic is open, its
// figures on plain ground): story-comic-cast-shadows.spec.ts asks.
import { GUESTS } from "../../../apps/client/src/story/comic/cast";
import type { Guest } from "../../../apps/client/src/story/comic/cast/guest";
import { SOLID_ALPHA } from "../../../apps/client/src/story/comic/figure-box";

/** The ways round a figure stands in the line-up. */
export const VIEWS = ["down", "left", "up"] as const;
/** Whose art has no back. */
const NO_BACK = ["snoozaku"];

/** Every guest with a body, and the ways round it can stand: a ribbon, a
 *  thing or flatter than any figure, hangs and stands on nothing. */
export const guestViews = () =>
  Object.entries(GUESTS as Record<string, Guest>)
    .filter(([, guest]) => !guest.faceless && !guest.shortest)
    .map(([id]) => ({
      id,
      views: VIEWS.filter((v) => v !== "up" || !NO_BACK.includes(id)),
    }));

/** How much of its body's width near the ground a shadow must show: all but
 *  a hanging wing's tip (Mystowl's from the back, which bobs: 0.85 to 0.96). */
export const LEAST = 0.8;
/** This high up its body, a share of its height, is near the ground. */
const NEAR_GROUND = 0.3;
/** Its widest rows there but for these: a tail, a wing's tip. */
const BUT_FOR = 0.25;
/** A shadow shows where it takes this share of the ground's light. */
const SHOWS = 0.125;

/** How wide the body in a figure's picture is near the ground, CSS px. */
function bodyWidth(figure: HTMLCanvasElement) {
  const { width, height } = figure;
  const { data } = figure.getContext("2d")!.getImageData(0, 0, width, height);
  const rows = new Array<number>(height).fill(0);
  for (let i = 0; i < width * height; i++)
    if (data[i * 4 + 3] >= SOLID_ALPHA) rows[Math.floor(i / width)]++;
  // (A spark is no body.)
  const own = (n: number) => n >= Math.max(3, width * 0.04);
  const last = rows.findLastIndex(own),
    tall = last - rows.findIndex(own);
  const low = rows
    .slice(Math.floor(last - tall * NEAR_GROUND), last + 1)
    .sort((a, b) => b - a);
  const seen = figure.getBoundingClientRect().width / width;
  return low[Math.floor(low.length * BUT_FOR)] * seen;
}

/** A PNG's pixels, from its base64. */
async function pixelsOf(png: string) {
  const image = new Image();
  image.src = `data:image/png;base64,${png}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const g = canvas.getContext("2d")!;
  g.drawImage(image, 0, 0);
  return g.getImageData(0, 0, image.width, image.height);
}

/** The columns of a picture that `shaded` has darker than `bare`. */
function darkened(shaded: ImageData, bare: ImageData) {
  const { width, height } = bare;
  const lightAt = ({ data }: ImageData, i: number) =>
    data[i] + data[i + 1] + data[i + 2];
  return Array.from({ length: width }, (_, x) => {
    for (let y = 0; y < height; y++) {
      const i = (y * width + x) * 4;
      if (lightAt(shaded, i) < lightAt(bare, i) * (1 - SHOWS)) return true;
    }
    return false;
  });
}

/**
 * How wide each figure of the page's one panel is near the ground, and how
 * wide its shadow shows, CSS px: from pictures of the panel with nobody in
 * it, its shadows on the ground and gone. Each view has an equal share of the
 * panel to itself, whoever stands there.
 */
export async function castWidths(shaded: string, bare: string) {
  const panel = document.querySelector(".sc-page.is-current .sc-panel")!;
  const figures = [...panel.querySelectorAll<HTMLCanvasElement>(".sc-actor")];
  const dark = darkened(await pixelsOf(shaded), await pixelsOf(bare));
  const density = dark.length / panel.getBoundingClientRect().width;
  const share = dark.length / VIEWS.length;
  return figures.map((figure, i) => ({
    body: bodyWidth(figure),
    shadow:
      dark
        .slice(Math.floor(i * share), Math.floor((i + 1) * share))
        .filter(Boolean).length / density,
  }));
}

/**
 * Whose shadow is narrower than its body near the ground on the page's shown
 * panels, up on a thing (ComicActor.on) as wide as that: a narrower thing
 * says so (`onWide`), and cuts it.
 */
export function narrowOnThings() {
  const shown = ".story-comic .sc-page.is-current .sc-panel.is-shown";
  const shades = document.querySelectorAll<HTMLElement>(
    `${shown} .sc-shade[data-on]:not([data-on-wide])`,
  );
  return [...shades].flatMap((shade) => {
    // Gone, with who it was under down in a hole: nothing to measure.
    if (Number(getComputedStyle(shade).opacity) === 0) return [];
    const { who, on, actor } = shade.dataset;
    const figure = shade.parentElement!.querySelector<HTMLCanvasElement>(
      `.sc-actor[data-actor="${actor}"]`,
    );
    if (!figure) return [`${who}, up on ${on}: a shadow of nobody`];
    const body = bodyWidth(figure),
      shadow = shade.getBoundingClientRect().width;
    if (shadow >= body * LEAST) return [];
    return [
      `${who}, up on ${on}: a shadow of ${shadow.toFixed()} px under ${body.toFixed()} px of body`,
    ];
  });
}
