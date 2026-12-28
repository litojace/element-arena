import { expect, it, vi } from "vitest";
import { canvasPng } from "../../apps/client/src/art/canvas-png";

/** art/canvas-png.ts: off the page's thread, unless the curtain is waiting. */
const SLOW = new Blob(["slow"], { type: "image/png" });

function fakeCanvas() {
  let answer: (blob: Blob | null) => void = () => {};
  return {
    canvas: {
      toBlob: vi.fn((done: (blob: Blob | null) => void) => (answer = done)),
      toDataURL: vi.fn(() => `data:image/png;base64,${btoa("now")}`),
    },
    answer: (blob: Blob | null) => answer(blob),
  };
}
type Canvas = Parameters<typeof canvasPng>[0];

it("leaves the page smooth while nobody waits", async () => {
  const { canvas, answer } = fakeCanvas(),
    takeBack = vi.fn();
  const png = canvasPng(canvas as unknown as Canvas, () => takeBack);
  answer(SLOW);
  expect(await png).toBe(SLOW);
  expect(canvas.toDataURL).not.toHaveBeenCalled();
  // Nothing keeps the canvas in memory once it is done.
  expect(takeBack).toHaveBeenCalledOnce();
});

it("is encoded at once behind the loading curtain", async () => {
  const { canvas } = fakeCanvas();
  const png = await canvasPng(
    canvas as unknown as Canvas,
    (run) => (run(), () => {}),
  );
  expect(await png!.text()).toBe("now");
  expect(png!.type).toBe("image/png");
  expect(canvas.toBlob).not.toHaveBeenCalled();
});

it("doesn't wait for a slow one under way when the curtain asks", async () => {
  const { canvas, answer } = fakeCanvas();
  let hurry = () => {};
  const png = canvasPng(
    canvas as unknown as Canvas,
    (run) => ((hurry = run), () => {}),
  );
  expect(canvas.toBlob).toHaveBeenCalledOnce();
  hurry();
  expect(await (await png)!.text()).toBe("now");
  answer(SLOW);
});
