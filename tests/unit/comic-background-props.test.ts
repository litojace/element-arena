/**
 * A prop that is background (PictureProp.background): the bubbles may lie
 * over it. Every other prop still pushes them aside.
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { mapPanel } from "../../apps/client/src/story/comic/bubbles/panel-map";
import { CHAPTER_7_TRAM } from "../../apps/client/src/story/comic/chapters/chapter-7-tram";

const SIZE = { width: 320, height: 160 };
const BOX = { left: 0, top: 0, right: 320, bottom: 160, ...SIZE };

/** A canvas whose pen paints every pixel it is asked for. */
const paper = () => ({
  ...SIZE,
  getContext: () => ({
    save() {},
    restore() {},
    beginPath() {},
    rect() {},
    clip() {},
    drawImage() {},
    getImageData: (_x: number, _y: number, w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4).fill(255),
    }),
  }),
});

/** A panel one prop fills, with these classes. */
function panelWith(...classes: string[]) {
  const prop = {
    ...paper(),
    dataset: {},
    style: {},
    classList: { contains: (name: string) => classes.includes(name) },
    closest: () => null,
    getBoundingClientRect: () => BOX,
  };
  return {
    clientWidth: SIZE.width,
    clientHeight: SIZE.height,
    clientLeft: 0,
    clientTop: 0,
    getBoundingClientRect: () => BOX,
    querySelectorAll: (selector: string) =>
      selector.includes("canvas.sc-prop") ? [prop] : [],
  } as unknown as HTMLElement;
}

/** What a bubble pays to lie across the panel's middle. */
const across = (panel: HTMLElement) =>
  mapPanel(panel).strip(SIZE.height / 2, 0, SIZE.width);

beforeEach(() => vi.stubGlobal("document", { createElement: paper }));
afterEach(() => vi.unstubAllGlobals());

it("a prop pushes the bubbles aside", () => {
  expect(across(panelWith("sc-prop"))).toBeGreaterThan(0);
});

it("a background prop does not", () => {
  expect(across(panelWith("sc-prop", "is-background"))).toBe(0);
});

it("the tram at the stop is background in each of its panels", () => {
  const trams = CHAPTER_7_TRAM.pages
    .flatMap((page) => page.panels)
    .flatMap((panel) => panel.props ?? [])
    .filter((prop) => prop.picture === "coilworks-tram");
  expect(trams).toHaveLength(6);
  expect(trams.every((prop) => prop.background)).toBe(true);
});
