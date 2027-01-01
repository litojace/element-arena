import type { Page } from "@playwright/test";

/**
 * What the real server adds around the harness's canned answers, for specs
 * about how much the game asks and what happens when it is slow or says no
 * (request-budget.spec.ts): each request is logged, takes `lag` ms, and a
 * change makes the server say "account-changed" to the player's own game
 * (apps/server/src/server.ts playerChanged), which is what made one tap cost
 * nine requests (30 Dec 2026).
 *
 * window.__net: `log` (every request, with the moment it left), `lag`,
 * `slow` (ms for the next requests of a path, one each), `late` (the same,
 * on the way back: the answer says what was true when it was asked for),
 * `limit` (how many of the next requests are answered 429).
 */
export interface NetServer {
  lag?: number;
  /** Speak as a server from before 2.0: no word on what changed, no
   *  /api/wear. */
  old?: boolean;
}
/** Requests after which the server tells the player's game something of
 *  theirs changed (accounts.ts onPlayerChanged), and what it says changed. */
const TELLS: Record<string, string | undefined> = {
  "/api/wear": "worn",
  "/api/shop/equip": "worn",
  "/api/raids/equip": "worn",
  "/api/account/avatar": "worn",
  "/api/account/title": "worn",
  "/api/pets/choose": "worn",
  "/api/shop/buy": "bought",
  "/api/pets/skin": "bought",
  "/api/pets/rent": "bought",
  "/api/pets/try": "bought",
  "/api/account/den/buy": "bought",
  "/api/account/name": undefined,
};

export async function netServer(page: Page, options: NetServer = {}) {
  await page.addInitScript(
    ({ options, tells }) => {
      const w = window as any;
      const net = (w.__net = {
        lag: options.lag ?? 0,
        old: !!options.old,
        limit: 0,
        slow: {} as Record<string, number[]>,
        late: {} as Record<string, number[]>,
        log: [] as { path: string; post: boolean; at: number; body: any }[],
      });
      w.__netFetch = async (input: URL | string, init: RequestInit = {}) => {
        const path = new URL(String(input), location.href).pathname;
        const post = init.method === "POST";
        net.log.push({
          path,
          post,
          at: performance.now(),
          body: typeof init.body === "string" ? JSON.parse(init.body) : null,
        });
        const wait = net.slow[path]?.shift() ?? net.lag;
        if (wait) await new Promise((r) => setTimeout(r, wait));
        if (net.limit > 0) {
          net.limit--;
          return Response.json(
            { error: "Too many account requests. Try again shortly." },
            { status: 429, headers: { "Retry-After": "1" } },
          );
        }
        if (net.old && path === "/api/wear")
          return Response.json(
            { error: "Unknown API endpoint." },
            { status: 404 },
          );
        const answer = await fetch(input, init);
        const back = net.late[path]?.shift();
        if (back) await new Promise((r) => setTimeout(r, back));
        if (post && answer.ok && path in tells)
          setTimeout(
            () =>
              w.__sock?.fire(
                "account-changed",
                net.old || !tells[path] ? undefined : { what: tells[path] },
              ),
            20,
          );
        return answer;
      };
    },
    { options, tells: TELLS },
  );
  // The one place the client asks from (askApi).
  await page.route(/\/net\/api-request\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    if (!body.includes("await fetch("))
      throw new Error("net/api-request.ts changed: no fetch to stand in for");
    await route.fulfill({
      response,
      body: body.replace("await fetch(", "await window.__netFetch("),
    });
  });
}
/** The requests that left since `mark` (0: all), as "POST /api/…" lines. */
export const asked = (page: Page, mark = 0) =>
  page.evaluate(
    (mark) =>
      (window as any).__net.log
        .slice(mark)
        .map((r: any) => `${r.post ? "POST" : "GET"} ${r.path}`) as string[],
    mark,
  );
export const askedSoFar = (page: Page) =>
  page.evaluate(() => (window as any).__net.log.length as number);
/** When each change (POST) since `mark` left, by the page's clock. */
export const changedAt = (page: Page, mark = 0) =>
  page.evaluate(
    (mark) =>
      (window as any).__net.log
        .slice(mark)
        .filter((r: any) => r.post)
        .map((r: any) => r.at) as number[],
    mark,
  );
