/**
 * The connection dot by the battle gear (apps/client/src/ping-badge.ts) in
 * the App Store pictures. The captures have no server: the harness answers
 * the client's ping from the page itself, so the dot timed how busy the
 * capture machine was, and heavy fights wore a red "laggy connection" dot.
 */
import type { Page } from "@playwright/test";

/** Answers the client's ping at once, before the page's scripts run. */
export async function answerPingAtOnce(page: Page) {
  await page.addInitScript(() => {
    type Reply = (error: null, answer: unknown) => void;
    type Sender = { emit(event: string, data: unknown, reply?: Reply): void };
    type Socket = { timeout(ms: number): Sender };
    let socket: Socket | undefined;
    // The harness's stand-in socket puts itself here (harness/stubs.ts).
    Object.defineProperty(window, "__sock", {
      configurable: true,
      get: () => socket,
      set(made: Socket) {
        const timeout = made.timeout.bind(made);
        made.timeout = (ms) => {
          const sender = timeout(ms);
          return {
            emit: (event, data, reply) =>
              event === "rtt"
                ? reply?.(null, { ok: true })
                : sender.emit(event, data, reply),
          };
        };
        socket = made;
      },
    });
  });
}

/** Throws unless the fight on screen shows a good connection. */
export async function checkConnectionDot(page: Page, where: string) {
  const level = await page.evaluate(
    () => document.querySelector<HTMLElement>(".ping-badge")?.dataset.level,
  );
  if (level !== "good")
    throw new Error(
      `${where}: the connection dot is ${level ?? "missing"}, not good`,
    );
}
