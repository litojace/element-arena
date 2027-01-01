// The results' buttons end inside their row (results/screen/fit-words.ts).
import { expect, it } from "vitest";
import { fitFoot } from "../../apps/client/src/results/screen/fit-words";

const ROW_END = 793;
/** A row whose last button ends `over` px past it, less with every step. */
function foot(over: readonly number[]) {
  const steps = new Set<string>();
  const end = () => over[Math.min(steps.size, over.length - 1)];
  return {
    steps,
    classList: {
      add: (step: string) => steps.add(step),
      remove: (...all: string[]) => all.forEach((step) => steps.delete(step)),
    },
    // What a browser says of them: whole numbers, 1 px of slant counted in.
    clientWidth: 352,
    get scrollWidth() {
      return 352 + Math.ceil(Math.max(0, end()));
    },
    getBoundingClientRect: () => ({ right: ROW_END }),
    lastElementChild: {
      getBoundingClientRect: () => ({ right: ROW_END + end() }),
    },
  };
}
const fit = (row: ReturnType<typeof foot>) => {
  fitFoot(row as unknown as HTMLElement);
  return [...row.steps];
};

it("leaves buttons alone that fit", () => {
  expect(fit(foot([0]))).toEqual([]);
});

it("closes up until the gold button ends in its row, a part of a pixel over too", () => {
  // Japanese beside the Dynamic Island: 1.4 px past it after the first step.
  expect(fit(foot([7.4, 1.4, 0]))).toEqual(["is-tight", "is-tightest"]);
});

it("ends at its last step when nothing is enough", () => {
  expect(fit(foot([40]))).toEqual(["is-tight", "is-tightest", "is-bare"]);
});
