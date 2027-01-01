/*
 * The Plaza map: a small picture of the whole Plaza and its places' pins.
 * The map dialog and the map board by the square both show it. The picture
 * is made when the game is built, with everything that stands on the Plaza
 * (plaza/paint/map.ts), and loads with the Plaza (plaza-painted.ts).
 */
import {
  PLAZA,
  PLAZA_PLACES,
  type PlazaPlace,
} from "../../../../packages/shared/src/plaza";
import { t } from "../i18n";
import { placeName, placePin } from "./plaza-words";

const W = PLAZA.width,
  H = PLAZA.height;

/** The map's two sizes: the board by the square, and the map dialog. */
export const MAP_WIDTHS = [264, 900] as const;
export type MapWidth = (typeof MAP_WIDTHS)[number];

/**
 * The map's picture: `plaza`, a picture of the world with `margin` px round
 * it, from (0, 0) to (W, H), `width` px across. In the game this runs only
 * when the made picture didn't load, on the bare ground.
 */
export function paintPlazaMap(
  plaza: HTMLCanvasElement,
  margin: number,
  width: number,
): HTMLCanvasElement {
  const k = width / W,
    c = document.createElement("canvas");
  c.width = Math.round(width);
  c.height = Math.round(H * k);
  const g = c.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.drawImage(plaza, margin, margin, W, H, 0, 0, c.width, c.height);
  g.scale(k, k);
  // A little more contrast and warmth than the ground itself, as printed
  // park maps are: it reads at a small size.
  g.fillStyle = "rgba(255,240,200,.08)";
  g.fillRect(0, 0, W, H);
  // A soft vignette, so the edge reads as the map's edge.
  g.setTransform(1, 0, 0, 1, 0, 0);
  const v = g.createRadialGradient(
    c.width / 2,
    c.height / 2,
    c.height * 0.45,
    c.width / 2,
    c.height / 2,
    c.width * 0.62,
  );
  v.addColorStop(0, "rgba(20,30,20,0)");
  v.addColorStop(1, "rgba(20,30,20,.35)");
  g.fillStyle = v;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

/** A place's spot on the map, as a fraction of its width and height. */
export const mapFrac = (x: number, y: number) => ({ fx: x / W, fy: y / H });

/** The places' pins over the map (HTML), each one a Go button. */
export function mapPinsHtml(
  places: readonly PlazaPlace[],
  icon: (name: string) => string,
  questHere: (p: PlazaPlace) => boolean,
) {
  return places
    .map((p) => {
      const { fx, fy } = mapFrac(p.x, p.y);
      return `<button type="button" class="pz-pin${questHere(p) ? " quest" : ""}${p.label ? ` ${p.label}` : ""}" data-place="${p.id}" style="left:${(fx * 100).toFixed(2)}%;top:${(fy * 100).toFixed(2)}%" aria-label="${t("plaza.map.goTo", { place: placeName(p) })}">${icon(p.icon)}<span>${placePin(p)}</span></button>`;
    })
    .join("");
}

export { PLAZA_PLACES };
