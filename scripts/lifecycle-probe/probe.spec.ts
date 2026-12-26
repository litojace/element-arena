import { test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createRoom,
  openHub,
  openPlayPanel,
  openPlaza,
  pushUntilBattle,
} from "../../tests/visual/helpers";

/**
 * Wraps EventTarget.addEventListener before the game loads and records each
 * lifecycle listener added on `window` or `document`: the phase, target,
 * event, calling file and function (for an app/lifecycle.ts hook, the file
 * that called the hook) and its options. A move onto app/lifecycle.ts must
 * leave both lists identical to main's (README.md).
 */
const OUT_DIR = resolve(
  fileURLToPath(new URL(".", import.meta.url)),
  "../../test-results/lifecycle-probe",
);
const LABEL = process.env.PROBE_LABEL ?? "branch";

async function recordListeners(page: Page) {
  await page.addInitScript(() => {
    const events = new Set([
      "visibilitychange",
      "pagehide",
      "pageshow",
      "freeze",
      "resume",
      "blur",
      "focus",
      "online",
      "offline",
      "beforeunload",
    ]);
    const w = window as unknown as { __probe: string[]; __phase: string };
    w.__probe = [];
    w.__phase = "start";
    const add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (
      this: EventTarget,
      type: string,
      listener: EventListenerOrEventListenerObject | null,
      options?: boolean | AddEventListenerOptions,
    ) {
      if (events.has(type) && (this === window || this === document)) {
        const frames = (new Error().stack ?? "").split("\n").slice(2);
        const caller =
          frames.find((line) => !line.includes("app/lifecycle.ts")) ?? "?";
        const file =
          caller.match(
            /\/(apps\/[^?:)]+|node_modules\/[^?:)]+|@vite\/[^?:)]+)/,
          )?.[1] ?? "?";
        const fn = caller.match(/at ([\w.$<>]+) \(/)?.[1] ?? "";
        const flags =
          typeof options === "object"
            ? (["capture", "once", "passive", "signal"] as const)
                .filter((key) => options[key])
                .join("+")
            : options
              ? "capture"
              : "";
        const target = this === window ? "window" : "document";
        w.__probe.push(
          [w.__phase, target, type, file, fn, flags || "-"].join(" "),
        );
      }
      return add.call(this, type, listener, options);
    };
  });
}

async function save(page: Page, flow: string) {
  const list = await page.evaluate(
    () => (window as unknown as { __probe: string[] }).__probe,
  );
  mkdirSync(OUT_DIR, { recursive: true });
  const file = resolve(OUT_DIR, `${LABEL}.${flow}.txt`);
  writeFileSync(
    file,
    list.map((line, i) => `${i + 1} ${line}`).join("\n") + "\n",
  );
  console.log(`${list.length} listeners: ${file}`);
}

test("start, the Lobby and a duel", async ({ page }) => {
  test.setTimeout(150_000);
  await recordListeners(page);
  await openHub(page);
  await page.evaluate(() => {
    const w = window as unknown as {
      __phase: string;
      __room: (mode: string, o: object) => void;
    };
    w.__phase = "match";
    w.__room("pvp", { phase: "playing" });
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.waitForTimeout(1500);
  await save(page, "duel");
});

test("start and the Plaza", async ({ page }) => {
  test.setTimeout(150_000);
  await recordListeners(page);
  await openPlaza(page);
  await page.waitForTimeout(1000);
  await save(page, "plaza");
});
