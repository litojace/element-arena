import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { main } from "../../../scripts/youtube/publish.mjs";
import { createLog } from "../../../scripts/youtube/safe-log.mjs";
import {
  ACCESS,
  CHANNEL,
  NOW,
  SECRETS,
  SESSION,
  entry,
  fakeYouTube,
  film,
  no,
  plan,
  publicYes,
  run,
  yesFor,
} from "./fake-youtube";

// scripts/youtube/publish.mjs (docs/youtube.md) against a stand-in YouTube.
const onChannel = (changes: object = {}, status: object = {}) => ({
  id: "old1",
  snippet: {
    title: "A film",
    tags: ["tt-id-film"],
    publishedAt: "2027-01-01T00:00:00Z",
    ...changes,
  },
  contentDetails: { duration: "PT1M48S" },
  status: {
    privacyStatus: "private",
    selfDeclaredMadeForKids: false,
    uploadStatus: "processed",
    embeddable: true,
    license: "youtube",
    ...status,
  },
});

describe("what is refused before a single request", () => {
  const past = "2027-01-05T11:00:00-08:00";
  const future = "2027-01-09T17:40:00-08:00";
  const cases: [string, object, RegExp, object?][] = [
    ["no approval", { approved: undefined }, /approved is missing/],
    [
      "an approval with no words",
      { approved: { words: " ", at: past } },
      /approved is missing/,
    ],
    [
      "an approval from the future",
      { approved: { words: "ok", at: future } },
      /approved is missing/,
    ],
    ["no answer about kids", { madeForKids: undefined }, /made for kids/],
    [
      "an answer about kids that is not yes or no",
      { madeForKids: "false" },
      /made for kids/,
    ],
    ["no privacy", { privacyStatus: undefined }, /privacyStatus is missing/],
    [
      "an unknown privacy",
      { privacyStatus: "Private" },
      /privacyStatus is missing/,
    ],
    [
      "a public test",
      { test: true, privacyStatus: "public", ...publicYes },
      /only be "private"/,
    ],
    [
      "an unlisted test",
      { test: true, privacyStatus: "unlisted", ...publicYes },
      /only be "private"/,
    ],
    [
      "a scheduled test",
      { test: true, publishAt: future, ...publicYes },
      /may not have a publishAt/,
    ],
    [
      "public on a yes for private",
      { privacyStatus: "public" },
      /approved is for "private"/,
    ],
    [
      "unlisted on a yes for public",
      { privacyStatus: "unlisted", ...yesFor("public") },
      /would be unlisted/,
    ],
    [
      "scheduled on a yes for private",
      { publishAt: future },
      /would be scheduled/,
    ],
    [
      "a time that has passed",
      { publishAt: past, ...publicYes },
      /publishAt has passed/,
    ],
    [
      "a time with no zone",
      { publishAt: "2027-01-09T17:40:00", ...publicYes },
      /full time/,
    ],
    ["2.0 with no day", { shows2_0: true }, /not out yet/],
    [
      "2.0 before its day",
      { shows2_0: true },
      /not out yet/,
      { release2_0: future },
    ],
    ["2.0 in the words, unmarked", { title: "Hello 2.0" }, /name 2\.0/],
    ["nothing said about 2.0", { shows2_0: undefined }, /shows2_0 is missing/],
    [
      "a slip in a field's name",
      { publishat: future },
      /unknown field "publishat"/,
    ],
    ["a file outside the folder", { file: "../secret.mp4" }, /file:/],
    ["a title too long", { title: "x".repeat(101) }, /title:/],
  ];
  it.each(cases)("%s", async (_, changes, why, planChanges) => {
    const youtube = fakeYouTube();
    const r = await run(["upload", "film"], youtube, {
      plan: plan(entry(changes), planChanges),
    });
    expect(r.code).toBe(1);
    expect(r.out).toMatch(why);
    expect(youtube.requests).toHaveLength(0);
  });

  it("an id the plan doesn't have, or has twice", async () => {
    const youtube = fakeYouTube();
    const twice = plan(entry(), { videos: [entry(), entry()] });
    for (const [id, p] of [
      ["other", plan(entry())],
      ["film", twice],
    ] as const)
      expect((await run(["upload", id], youtube, { plan: p })).code).toBe(1);
    expect(youtube.requests).toHaveLength(0);
  });

  it("any branch but main, in Actions", async () => {
    const youtube = fakeYouTube();
    const env = { GITHUB_ACTIONS: "true", GITHUB_REF: "refs/heads/other" };
    const r = await run(["check"], youtube, { plan: plan(entry()), env });
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/only from main/);
    expect(youtube.requests).toHaveLength(0);
  });
});

describe("upload", () => {
  it("lets 2.0's pictures go once 2.0 is out", async () => {
    const youtube = fakeYouTube();
    const out = plan(entry({ shows2_0: true }), {
      release2_0: "2027-01-05T00:00:00-08:00",
    });
    expect((await run(["upload", "film"], youtube, { plan: out })).code).toBe(
      0,
    );
  });

  it("always says the privacy and the answer about kids, then reads them back", async () => {
    const youtube = fakeYouTube();
    const r = await run(["upload", "film"], youtube, { plan: plan(entry()) });
    expect(r.out).toMatch(/read back: new1 private/);
    expect(r.code).toBe(0);
    const [insert] = youtube.inserts();
    expect(insert.body.status).toEqual({
      privacyStatus: "private",
      selfDeclaredMadeForKids: false,
    });
    expect(insert.body.snippet.tags).toContain("tt-id-film");
    expect(insert.url.searchParams.get("notifySubscribers")).toBe("false");
  });

  it("fails loudly when the video came out public", async () => {
    const youtube = fakeYouTube([], (r) => {
      if (r.method === "GET" && r.url.pathname.endsWith("/v3/videos"))
        for (const v of youtube.videos) v.status.privacyStatus = "public";
      return undefined;
    });
    const r = await run(["upload", "film"], youtube, { plan: plan(entry()) });
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/NOT AS ASKED: privacy is public, asked private/);
  });

  it("never sends an entry twice, even under an edited title", async () => {
    for (const e of [entry(), entry({ test: true })]) {
      const youtube = fakeYouTube([onChannel({ title: "Edited" })]);
      const r = await run(["upload", "film"], youtube, { plan: plan(e) });
      expect(r.code).toBe(1);
      expect(r.out).toMatch(/already on the channel \(old1\)/);
      expect(youtube.inserts()).toHaveLength(0);
    }
  });

  const byHand = (title: string, duration?: string) => ({
    ...onChannel({ title, tags: undefined }, { privacyStatus: "public" }),
    contentDetails: { duration },
  });

  it.each([
    ["the same title", byHand("a FILM ", "PT1M48S")],
    ["the same length", byHand("Mine", "PT21S")],
    ["no length yet", byHand("Mine", "PT0S")],
  ])("asks first about a film posted by hand: %s", async (_, video) => {
    const refusing = fakeYouTube([video]);
    const r = await run(["upload", "film"], refusing, { plan: plan(entry()) });
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/may be on the channel.*Ask the lead[^]*old1/);
    expect(refusing.inserts()).toHaveLength(0);

    // Checked to be another film, or only a private test: it goes.
    for (const e of [entry({ notThese: ["old1"] }), entry({ test: true })]) {
      const youtube = fakeYouTube([video]);
      const sent = await run(["upload", "film"], youtube, { plan: plan(e) });
      expect(sent.code).toBe(0);
      expect(youtube.inserts()).toHaveLength(1);
      expect(sent.out.includes("NOTE")).toBe(e.test === true);
    }
  });

  it("sends beside a film of another length", async () => {
    const youtube = fakeYouTube([byHand("Mine", "PT23S")]);
    const r = await run(["upload", "film"], youtube, { plan: plan(entry()) });
    expect(r.code).toBe(0);
  });

  it.each([
    ["public", { privacyStatus: "public" }],
    ["scheduled", { publishAt: "2027-01-09T17:40:00-08:00" }],
  ])("needs one yes for a %s video, when it says so", async (who, changes) => {
    const youtube = fakeYouTube();
    const p = plan(entry({ ...changes, ...yesFor(who) }));
    expect((await run(["upload", "film"], youtube, { plan: p })).code).toBe(0);
    const [insert] = youtube.inserts();
    expect(insert.body.status).toMatchObject(changes);
    expect(insert.url.searchParams.get("notifySubscribers")).toBe("true");
  });

  it("finds it on the list's second page", async () => {
    const youtube = fakeYouTube([onChannel()], (r) =>
      r.url.pathname.endsWith("/playlistItems") &&
      !r.url.searchParams.has("pageToken")
        ? new Response(JSON.stringify({ items: [], nextPageToken: "p2" }))
        : undefined,
    );
    const r = await run(["upload", "film"], youtube, { plan: plan(entry()) });
    expect(r.out).toMatch(/already on the channel/);
  });

  it("refuses when plan.json already has its video", async () => {
    const youtube = fakeYouTube();
    const p = plan(entry({ videoId: "old1" }));
    expect((await run(["upload", "film"], youtube, { plan: p })).code).toBe(1);
    expect(youtube.requests).toHaveLength(0);
  });

  it.each([
    ["the list fails", "/playlistItems", () => no(403, "quotaExceeded")],
    [
      "a listed video is hidden",
      "/v3/videos",
      () => new Response('{"items":[]}'),
    ],
  ])("refuses when %s", async (_, path, reply) => {
    const youtube = fakeYouTube(
      [onChannel({ title: "Other", tags: [] })],
      (r) =>
        r.method === "GET" && r.url.pathname.endsWith(path)
          ? reply()
          : undefined,
    );
    const r = await run(["upload", "film"], youtube, { plan: plan(entry()) });
    expect(r.code).toBe(1);
    expect(youtube.inserts()).toHaveLength(0);
  });

  it.each([
    ["sends to an empty channel with no uploads list", [], 1],
    ["refuses when that list is missing but videos exist", [{ id: {} }], 0],
  ])("%s", async (_, found, inserts) => {
    const youtube = fakeYouTube([], (r) => {
      if (r.url.pathname.endsWith("/search"))
        return new Response(JSON.stringify({ items: found }));
      return r.url.pathname.endsWith("/playlistItems") && !youtube.videos.length
        ? no(404, "playlistNotFound")
        : undefined;
    });
    await run(["upload", "film"], youtube, { plan: plan(entry()) });
    expect(youtube.inserts()).toHaveLength(inserts);
  });

  it("takes the handle for a private video while the plan has no id", async () => {
    const youtube = fakeYouTube();
    const p = plan(entry(), { channel: { id: null, handle: "@Ours" } });
    expect((await run(["upload", "film"], youtube, { plan: p })).code).toBe(0);
  });

  it.each([
    [
      "another id, though the handle fits",
      { id: "UCother", handle: "@ours" },
      /wrong channel/,
    ],
    ["another handle", { id: null, handle: "@others" }, /wrong channel/],
    ["no channel in the plan", { id: null, handle: null }, /names no channel/],
  ])("refuses on %s", async (_, channel, why) => {
    const youtube = fakeYouTube();
    const p = plan(entry(), { channel });
    for (const args of [["upload", "film"], ["check"]]) {
      const r = await run(args, youtube, { plan: p });
      expect(r.code).toBe(1);
      expect(r.out).toMatch(why);
    }
    expect(youtube.inserts()).toHaveLength(0);
  });

  it("wants the channel's id, not its handle, for what others will see", async () => {
    const channel = { id: null, handle: "@ours" };
    const everyone = { privacyStatus: "public", ...yesFor("public") };
    for (const [args, e] of [
      [["upload", "film"], entry(everyone)],
      [["publish", "film"], entry(publicYes)],
      [["reply", "c1", "hi"], entry()],
    ] as const) {
      const youtube = fakeYouTube();
      const r = await run([...args], youtube, { plan: plan(e, { channel }) });
      expect(r.code).toBe(1);
      expect(r.out).toMatch(/not its id/);
    }
  });
});

describe("a new cut that replaces a scheduled video", () => {
  const time = "2027-01-06T01:40:00Z";
  const scheduled = { publishAt: time, ...yesFor("scheduled") };
  const newCut = entry({ id: "film-2", replaces: "film", ...scheduled });
  const twoCuts = plan(newCut, {
    videos: [entry({ ...scheduled, videoId: "old1" }), newCut],
  });
  const send = (youtube: ReturnType<typeof fakeYouTube>, p = twoCuts) =>
    run(["upload", "film-2"], youtube, { plan: p });

  it("clears the old one's publish time, then sends the new one", async () => {
    const youtube = fakeYouTube([onChannel({}, { publishAt: time })]);
    const r = await send(youtube);
    expect(r.code, r.out).toBe(0);
    expect(youtube.updates()[0].body).toEqual({
      id: "old1",
      status: {
        privacyStatus: "private",
        selfDeclaredMadeForKids: false,
        embeddable: true,
        license: "youtube",
      },
    });
    const { requests } = youtube;
    expect(requests.indexOf(youtube.updates()[0])).toBeLessThan(
      requests.indexOf(youtube.inserts()[0]),
    );
    const [old, fresh] = youtube.videos.map((v) => v.status);
    expect(old.publishAt).toBeUndefined();
    expect(fresh).toMatchObject({ privacyStatus: "private", publishAt: time });
  });

  it("holds the old one back before the approved cut is on main", async () => {
    const youtube = fakeYouTube([onChannel({}, { publishAt: time })]);
    const md5 = createHash("md5").update(film()).digest("hex");
    const pinned = (sum: string) =>
      plan(newCut, { videos: [twoCuts.videos[0], { ...newCut, md5: sum }] });
    const early = await send(youtube, pinned("0".repeat(32)));
    expect(early.code).toBe(1);
    expect(early.out).toMatch(/not the approved cut/);
    expect(youtube.videos[0].status.publishAt).toBeUndefined();
    expect(youtube.inserts()).toHaveLength(0);

    const later = await send(youtube, pinned(md5));
    expect(later.code, later.out).toBe(0);
    expect(youtube.updates()).toHaveLength(1);
    expect(youtube.inserts()).toHaveLength(1);
  });

  it("changes nothing on an old one the owner made private by hand", async () => {
    const youtube = fakeYouTube([onChannel()]);
    const r = await send(youtube);
    expect(r.code, r.out).toBe(0);
    expect(youtube.updates()).toHaveLength(0);
    expect(youtube.inserts()).toHaveLength(1);
  });

  it("sends nothing when the old one would still go public", async () => {
    const youtube = fakeYouTube(
      [onChannel({}, { publishAt: time })],
      ({ method, url }) =>
        method === "PUT" && url.pathname === "/youtube/v3/videos"
          ? new Response("{}")
          : undefined,
    );
    const r = await send(youtube);
    expect(r.out).toMatch(/old1 IS ON YOUTUBE BUT NOT AS ASKED: publish time/);
    expect(youtube.inserts()).toHaveLength(0);
  });

  it("refuses when the old one is public already", async () => {
    const youtube = fakeYouTube([onChannel({}, { privacyStatus: "public" })]);
    const r = await send(youtube);
    expect(r.out).toMatch(/old1 is public already/);
    expect(youtube.updates()).toHaveLength(0);
    expect(youtube.inserts()).toHaveLength(0);
  });

  it("refuses to replace itself, or an entry the plan lacks", async () => {
    for (const replaces of ["film-2", "gone"]) {
      const youtube = fakeYouTube([onChannel({}, { publishAt: time })]);
      const r = await send(youtube, plan({ ...newCut, replaces }));
      expect(r.code).toBe(1);
      expect(youtube.requests).toHaveLength(0);
    }
  });
});

describe("hold and schedule", () => {
  const time = "2027-01-06T01:40:00Z";
  const later = "2027-01-08T01:40:00Z";
  const kept = {
    privacyStatus: "private",
    selfDeclaredMadeForKids: false,
    embeddable: true,
    license: "youtube",
  };
  const planned = entry({ publishAt: later, ...yesFor("scheduled") });
  const go = (
    command: string,
    video: any,
    p: object = plan(planned),
  ): Promise<[Awaited<ReturnType<typeof run>>, any]> => {
    const youtube = fakeYouTube(video ? [video] : []);
    return run([command, "film"], youtube, { plan: p }).then((r) => [
      r,
      youtube,
    ]);
  };

  it("hold takes the publish time off and keeps the rest", async () => {
    const [r, youtube] = await go("hold", onChannel({}, { publishAt: time }));
    expect(r.code, r.out).toBe(0);
    expect(youtube.updates()).toHaveLength(1);
    expect(youtube.updates()[0].body).toEqual({ id: "old1", status: kept });
  });

  it("hold needs no approval, and works once the plan's time has passed", async () => {
    const past = entry({
      approved: undefined,
      publishAt: "2027-01-05T01:40:00Z",
    });
    const video = onChannel({}, { publishAt: time });
    const [r, youtube] = await go("hold", video, plan(past));
    expect(r.code, r.out).toBe(0);
    expect(youtube.videos[0].status.publishAt).toBeUndefined();
  });

  it("hold sends nothing when there is no time to take off", async () => {
    const [r, youtube] = await go("hold", onChannel());
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/already private/);
    expect(youtube.updates()).toHaveLength(0);
  });

  it("schedule sets the plan's time on a held video, or moves it", async () => {
    for (const publishAt of [undefined, time]) {
      const [r, youtube] = await go("schedule", onChannel({}, { publishAt }));
      expect(r.code, r.out).toBe(0);
      expect(youtube.updates()[0].body).toEqual({
        id: "old1",
        status: { ...kept, publishAt: later },
      });
    }
  });

  it.each([
    ["hold", "a public video", "public", undefined, /is public already/],
    ["schedule", "a public video", "public", undefined, /is public already/],
    ["schedule", "no time", "private", entry(), /publishAt is missing/],
    [
      "schedule",
      "a time that has passed",
      "private",
      { ...planned, publishAt: "2027-01-05T01:40:00Z" },
      /has passed/,
    ],
    [
      "schedule",
      "a yes for something else",
      "private",
      { ...planned, ...yesFor("private") },
      /must name it/,
    ],
  ])("%s refuses %s", async (command, _, privacyStatus, e, why) => {
    const video = onChannel({}, { privacyStatus });
    const [r, youtube] = await go(command, video, plan(e ?? planned));
    expect(r.code).toBe(1);
    expect(r.out).toMatch(why);
    expect(youtube.updates()).toHaveLength(0);
  });

  it("schedule refuses a video that a new cut replaces", async () => {
    const newCut = entry({ id: "film-2", replaces: "film" });
    const p = plan(planned, { videos: [planned, newCut] });
    const [r, youtube] = await go("schedule", onChannel(), p);
    expect(r.out).toMatch(/new cut replaces it/);
    expect(youtube.updates()).toHaveLength(0);
  });

  it("both refuse a video that isn't on the channel", async () => {
    for (const command of ["hold", "schedule"]) {
      const [r, youtube] = await go(command, null);
      expect(r.out).toMatch(/not on the channel/);
      expect(youtube.updates()).toHaveLength(0);
    }
  });
});

describe("publish", () => {
  const ready = entry({ ...publicYes });

  it("makes a private video public and keeps its other settings", async () => {
    const youtube = fakeYouTube([onChannel()]);
    const r = await run(["publish", "film"], youtube, { plan: plan(ready) });
    expect(r.out).toMatch(/public: old1 public/);
    expect(youtube.updates()[0].body).toEqual({
      id: "old1",
      status: {
        privacyStatus: "public",
        selfDeclaredMadeForKids: false,
        embeddable: true,
        license: "youtube",
      },
    });
  });

  it.each([
    ["no separate yes", entry(), onChannel(), /publicApproved is missing/],
    ["a test", { ...ready, test: true }, onChannel(), /never made public/],
    [
      "a video with only its title",
      ready,
      onChannel({ tags: [] }),
      /not on the channel/,
    ],
    [
      "one already public",
      ready,
      onChannel({}, { privacyStatus: "public" }),
      /public already/,
    ],
    [
      "one still processing",
      ready,
      onChannel({}, { uploadStatus: "uploaded" }),
      /not processed/,
    ],
  ])("refuses %s", async (_, e, video, why) => {
    const youtube = fakeYouTube([video]);
    const r = await run(["publish", "film"], youtube, { plan: plan(e) });
    expect(r.code).toBe(1);
    expect(r.out).toMatch(why);
    expect(youtube.updates()).toHaveLength(0);
  });
});

describe("sign in", () => {
  it("names a missing secret by its name only", async () => {
    const youtube = fakeYouTube();
    const env = { YOUTUBE_CLIENT_SECRET: " " };
    const r = await run(["check"], youtube, { plan: plan(entry()), env });
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/missing: YOUTUBE_CLIENT_SECRET\./);
    expect(youtube.requests).toHaveLength(0);
  });

  it("says what the owner must do when the refresh token has ended", async () => {
    const youtube = fakeYouTube([], (r) =>
      r.url.pathname === "/token"
        ? new Response('{"error":"invalid_grant","error_description":"x"}', {
            status: 400,
          })
        : undefined,
    );
    const r = await run(["check"], youtube, { plan: plan(entry()) });
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/invalid_grant.*In production.*new refresh token/);
  });

  it("check reads, writes nothing, and gives the id a new plan needs", async () => {
    const youtube = fakeYouTube();
    const p = plan(entry(), { channel: { id: null, handle: "@ours" } });
    const r = await run(["check"], youtube, { plan: p });
    expect(r.code).toBe(0);
    expect(r.out).toContain(CHANNEL);
    const [signIn, ...rest] = youtube.requests;
    expect(signIn.url.pathname).toBe("/token");
    expect(rest.every((q) => q.method === "GET")).toBe(true);
  });
});

describe("check's list", () => {
  it("shows public titles, and keeps the others out of the public log", async () => {
    const youtube = fakeYouTube([
      onChannel({ title: "Seen by all" }, { privacyStatus: "public" }),
      {
        ...onChannel({ title: "Hidden" }, { privacyStatus: "unlisted" }),
        id: "sec9",
      },
    ]);
    const { out } = await run(["check"], youtube, { plan: plan(entry()) });
    expect(out).toMatch(
      /old1 "Seen by all", 2027-01-01T00:00:00Z, 108 s, public/,
    );
    expect(out).toMatch(
      /kept out of this log\), 2027-01-01T00:00:00Z, 108 s, unlisted/,
    );
    expect(out).not.toMatch(/Hidden|sec9/);
  });
});

describe("comments", () => {
  const thread = (id: string, text: string, changes: object = {}) => ({
    id,
    snippet: {
      channelId: CHANNEL,
      videoId: "old1",
      totalReplyCount: 0,
      topLevelComment: {
        snippet: {
          textOriginal: text,
          authorDisplayName: "@somebody",
          authorChannelId: { value: "UCfan" },
          publishedAt: new Date(NOW - 3600_000).toISOString(),
        },
      },
      ...changes,
    },
  });
  const ourReply = { snippet: { authorChannelId: { value: CHANNEL } } };
  const withThreads = (threads: object[]) =>
    fakeYouTube([], (r) => {
      const items = (list: object[]) =>
        new Response(JSON.stringify({ items: list }));
      if (r.url.pathname.endsWith("/commentThreads")) return items(threads);
      if (r.url.pathname.endsWith("/v3/comments"))
        return r.method === "GET"
          ? items([ourReply])
          : new Response('{"id":"r1"}');
      return undefined;
    });

  it("lists what is unanswered, with no names, contacts or runner commands", async () => {
    const youtube = withThreads([
      thread(
        "c1",
        "hi\n::stop-commands::x ##[error] me@mail.com +1 (714) 555-0123",
      ),
      { ...thread("c2", "answered"), replies: { comments: [ourReply] } },
      // YouTube sent only some of its replies: ours is among the rest.
      thread("c3", "answered further down", { totalReplyCount: 9 }),
    ]);
    const { lines } = await run(["comments"], youtube, { plan: plan(entry()) });
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^c1 on old1/);
    expect(lines[0]).not.toMatch(/::|##\[|somebody|me@mail|555/);
  });

  it("answers once, and only on our channel", async () => {
    const p = { plan: plan(entry()) };
    const ours = withThreads([thread("c1", "hi")]);
    expect((await run(["reply", "c1", "thanks!"], ours, p)).code).toBe(0);
    expect(ours.replies()[0].body.snippet).toEqual({
      parentId: "c1",
      textOriginal: "thanks!",
    });
    for (const t of [
      thread("c1", "hi", { channelId: "UCother" }),
      { ...thread("c1", "hi"), replies: { comments: [ourReply] } },
    ]) {
      const youtube = withThreads([t]);
      expect((await run(["reply", "c1", "thanks!"], youtube, p)).code).toBe(1);
      expect(youtube.replies()).toHaveLength(0);
    }
  });
});

describe("nothing secret in the output", () => {
  const secret = [...Object.values(SECRETS), ACCESS, SESSION, "the-session"];
  const clean = (lines: string[]) => {
    for (const line of lines.filter((l) => !l.startsWith("::add-mask::")))
      for (const s of secret) expect(line).not.toContain(s);
  };
  const boom = () => {
    throw new TypeError(`${ACCESS} ${SESSION}`);
  };

  it.each([
    ["a good upload", () => undefined],
    [
      "a refusal whose body holds them",
      (r: any) => (r.method === "PUT" ? no(400, SESSION) : undefined),
    ],
    [
      "a cut whose error holds them",
      (r: any) => (r.method === "PUT" ? boom() : undefined),
    ],
    [
      "an upload that won't open",
      (r: any) => (r.url.pathname.startsWith("/upload") ? boom() : undefined),
    ],
    [
      "an answer of the wrong shape",
      (r: any) =>
        r.url.pathname.endsWith("/playlistItems")
          ? new Response(`{"items":[{"${ACCESS}":1}]}`)
          : undefined,
    ],
  ])("%s", async (_, answer) => {
    const env = { GITHUB_ACTIONS: "true", GITHUB_REF: "refs/heads/main" };
    const r = await run(["upload", "film"], fakeYouTube([], answer as any), {
      plan: plan(entry()),
      env,
    });
    clean(r.lines);
    expect(r.lines).toContain(`::add-mask::${ACCESS}`);
  });

  it("takes a known secret out of any line", () => {
    const lines: string[] = [];
    const log = createLog({ write: (l: string) => lines.push(l) } as any);
    log.hide(ACCESS);
    log.say(`one ${ACCESS} two ${ACCESS}`);
    expect(lines).toEqual(["one *** two ***"]);
  });

  it("never prints an unexpected error's own words", async () => {
    const lines: string[] = [];
    const code = await main(["upload", "film"], {
      env: SECRETS,
      plan: plan(entry()),
      write: (line: string) => lines.push(line),
      now: () => {
        throw new TypeError("words nobody checked");
      },
    } as any);
    expect(code).toBe(1);
    expect(lines.join()).toMatch(/^upload: unexpected TypeError/);
    expect(lines.join()).not.toContain("nobody checked");
  });

  it("prints no mask line outside Actions, where nothing would hide it", async () => {
    const r = await run(["upload", "film"], fakeYouTube(), {
      plan: plan(entry()),
    });
    expect(r.out).not.toContain("add-mask");
    clean(r.lines);
  });
});
