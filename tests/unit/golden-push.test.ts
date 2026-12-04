import { describe, expect, it } from "vitest";
import {
  AnnouncementPush,
  GoldenHourPush,
  goldenPayload,
  pacificDay,
  type PushDevice,
  type PushStore,
} from "../../apps/server/src/push";
import { goldenHour } from "../../packages/shared/src/golden-hour";

// Golden Hour's notification (owner, 1 Dec 2026): once per Golden Hour, to
// devices that want game news, claimed in the database so two servers or a
// restart send it once, and never late.
const device = (n: number): PushDevice => ({
  endpoint: `https://push.example/${n}`,
  p256dh: "p",
  auth: "a",
});
function setup(claimed = new Set<string>()) {
  const sent: string[] = [];
  const store: PushStore = {
    save: async () => {},
    remove: async () => {},
    list: async () => [],
    newsPage: async (after) => (after ? [] : [device(1), device(2), device(3)]),
    newsCount: async () => 3,
    claimGolden: async (day) => {
      if (claimed.has(day)) return false;
      claimed.add(day);
      return true;
    },
  };
  const announce = new AnnouncementPush(store, {
    publicKey: "k",
    send: async (_d, payload) => {
      sent.push(payload);
      return "sent";
    },
  });
  return { store, announce, sent, claimed };
}
const at = (iso: string) => Date.parse(iso);

describe("Golden Hour's notification", () => {
  it("goes once as Golden Hour starts, to every game-news device", async () => {
    const { store, announce, sent } = setup();
    const push = new GoldenHourPush(store, announce, goldenHour);
    // Friday 5:59 PM Pacific: not yet.
    expect(await push.tick(at("2026-12-04T17:59:00-08:00"))).toBeNull();
    const r = await push.tick(at("2026-12-04T18:01:00-08:00"));
    expect(r).toEqual({ sent: 3, gone: 0, failed: 0 });
    expect(sent.map((p) => JSON.parse(p))).toEqual(
      Array(3).fill(goldenPayload("2026-12-04")),
    );
    // The next minutes: nothing more.
    expect(await push.tick(at("2026-12-04T18:02:00-08:00"))).toBeNull();
    expect(await push.tick(at("2026-12-04T20:30:00-08:00"))).toBeNull();
    expect(sent).toHaveLength(3);
    // Saturday's is its own.
    expect(await push.tick(at("2026-12-05T18:00:30-08:00"))).not.toBeNull();
    expect(sent).toHaveLength(6);
  });

  it("is sent by one server only, and never late", async () => {
    const shared = new Set<string>();
    const a = setup(shared),
      b = setup(shared);
    const one = new GoldenHourPush(a.store, a.announce, goldenHour);
    const two = new GoldenHourPush(b.store, b.announce, goldenHour);
    await one.tick(at("2026-12-04T18:00:10-08:00"));
    await two.tick(at("2026-12-04T18:00:20-08:00"));
    expect(a.sent).toHaveLength(3);
    expect(b.sent).toHaveLength(0);
    // A server that starts at 7 PM (half an hour late) says nothing.
    const late = setup();
    const three = new GoldenHourPush(late.store, late.announce, goldenHour);
    expect(await three.tick(at("2026-12-06T19:00:00-08:00"))).toBeNull();
    expect(late.sent).toHaveLength(0);
    // Weekdays: never.
    expect(await three.tick(at("2026-12-08T18:00:30-08:00"))).toBeNull();
  });

  it("says when it ends, by the Pacific day it starts on", () => {
    expect(pacificDay(at("2026-12-05T02:05:00Z"))).toBe("2026-12-04");
    const p = goldenPayload("2026-12-04");
    expect(p.kind).toBe("announcement");
    expect(p.tag).toBe("golden-2026-12-04");
    expect(p.body).toContain("9 PM Pacific");
    expect(p.body.length).toBeLessThanOrEqual(180);
  });

  it("tells of the Weekend Cup: its start Friday, its last night Sunday", () => {
    const fri = goldenPayload("2026-12-04").body;
    const sat = goldenPayload("2026-12-05").body;
    const sun = goldenPayload("2026-12-06").body;
    expect(fri).toContain("Weekend Cup starts");
    expect(sat).toContain("Weekend Cup points");
    expect(sun).toContain("Last night of the Weekend Cup");
    for (const b of [fri, sat, sun]) expect(b.length).toBeLessThanOrEqual(180);
  });
});
