import { beforeAll, describe, expect, it } from "vitest";
import { answerBack } from "../../apps/client/src/android-back";

// Node has Event and EventTarget but no DOM: a page made of EventTargets is
// enough for the order Back follows (android-back.ts). That Escape really
// closes the game's panels and opens Settings in a match is the visual
// spec's job (tests/visual/android-back.spec.ts).
beforeAll(() => {
  if (!("KeyboardEvent" in globalThis))
    (globalThis as { KeyboardEvent?: unknown }).KeyboardEvent = class extends (
      Event
    ) {
      key: string;
      code: string;
      constructor(type: string, init: KeyboardEventInit & EventInit = {}) {
        super(type, init);
        this.key = init.key ?? "";
        this.code = init.code ?? "";
      }
    };
});

class FakeDialog extends EventTarget {
  open = true;
  close() {
    this.open = false;
  }
}

function page(o: { dialogs?: FakeDialog[]; onEscape?: (e: Event) => void }) {
  const body = new EventTarget();
  if (o.onEscape) body.addEventListener("keydown", o.onEscape);
  return {
    body,
    activeElement: null,
    documentElement: body,
    querySelectorAll: () => (o.dialogs ?? []).filter((d) => d.open),
  } as unknown as Document;
}

describe("Back in the Android app", () => {
  it("closes the dialog on top first, and nothing else", () => {
    const under = new FakeDialog();
    const top = new FakeDialog();
    let escapes = 0;
    let minimized = 0;
    const doc = page({ dialogs: [under, top], onEscape: () => escapes++ });
    expect(
      answerBack({ doc, atTop: () => true, minimize: () => minimized++ }),
    ).toBe("dialog");
    expect([under.open, top.open, escapes, minimized]).toEqual([
      true,
      false,
      0,
      0,
    ]);
  });

  it("leaves a dialog open when it refuses to cancel", () => {
    const busy = new FakeDialog();
    busy.addEventListener("cancel", (e) => e.preventDefault());
    const doc = page({ dialogs: [busy] });
    answerBack({ doc, atTop: () => false, minimize: () => {} });
    expect(busy.open).toBe(true);
  });

  it("passes Escape to the game; a screen that takes it keeps the app open", () => {
    let minimized = 0;
    const doc = page({
      onEscape: (e) => {
        expect((e as KeyboardEvent).key).toBe("Escape");
        e.preventDefault();
      },
    });
    expect(
      answerBack({ doc, atTop: () => true, minimize: () => minimized++ }),
    ).toBe("escape");
    expect(minimized).toBe(0);
  });

  it("goes to the background only from the top, when nothing took Escape", () => {
    let minimized = 0;
    const minimize = () => minimized++;
    expect(answerBack({ doc: page({}), atTop: () => false, minimize })).toBe(
      "nothing",
    );
    expect(minimized).toBe(0);
    expect(answerBack({ doc: page({}), atTop: () => true, minimize })).toBe(
      "background",
    );
    expect(minimized).toBe(1);
  });

  it("asks where it is before the Escape, so closing a panel never also leaves", () => {
    // A panel that closes on Escape without preventDefault: the home screen
    // behind it is the top only once it has closed.
    let panelOpen = true;
    let minimized = 0;
    const doc = page({ onEscape: () => (panelOpen = false) });
    expect(
      answerBack({ doc, atTop: () => !panelOpen, minimize: () => minimized++ }),
    ).toBe("nothing");
    expect(minimized).toBe(0);
  });
});
