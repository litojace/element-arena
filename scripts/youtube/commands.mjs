// What scripts/youtube/publish.mjs can do, one function per command. Each
// takes the run's context: { fetch, env, log, plan, readFile, now, wait }.
import { createHash } from "node:crypto";
import { signIn } from "./api.mjs";
import {
  channelVideos,
  lookalikes,
  oneLine,
  planChannel,
  readVideo,
  signedInChannel,
  uploadOf,
} from "./channel.mjs";
import { listComments, replyTo } from "./comments.mjs";
import { filmSeconds } from "./film-length.mjs";
import { entryById, idTag, refusals } from "./rules.mjs";
import { Stop, quoted } from "./safe-log.mjs";
import { openSession, sendFile } from "./upload.mjs";

const link = (video) => `https://youtu.be/${video.id}`;

function planEntry(plan, id) {
  const entry = entryById(plan, id);
  if (!entry) throw new Stop(`plan.json has no single video ${quoted(id)}`);
  return entry;
}

/** The entry, or a stop with every reason it may not go. */
function allowed(ctx, id, action) {
  const entry = planEntry(ctx.plan, id);
  const why = refusals(entry, ctx.plan, { now: ctx.now(), action });
  if (why.length)
    throw new Stop(`${id}: refused\n${why.map((w) => `- ${w}`).join("\n")}`);
  return entry;
}

const describe = (video) => {
  const s = video.status ?? {};
  const parts = [
    `${video.id} ${s.privacyStatus}`,
    s.publishAt && `public at ${s.publishAt}`,
    `made for kids: ${s.selfDeclaredMadeForKids ?? "not said"}`,
    `${s.uploadStatus}`,
    s.failureReason ?? s.rejectionReason,
    link(video),
  ];
  return parts.filter(Boolean).join(", ");
};

/** How the video on YouTube differs from what was asked. */
function differences(video, asked) {
  const s = video.status ?? {};
  const why = [];
  if (s.privacyStatus !== asked.privacyStatus)
    why.push(`privacy is ${s.privacyStatus}, asked ${asked.privacyStatus}`);
  if (s.selfDeclaredMadeForKids !== asked.madeForKids)
    why.push(
      `made for kids is ${s.selfDeclaredMadeForKids}, asked ${asked.madeForKids}`,
    );
  if ((Date.parse(s.publishAt) || 0) !== (Date.parse(asked.publishAt) || 0))
    why.push(
      `publish time is ${s.publishAt ?? "none"}, asked ${asked.publishAt ?? "none"}`,
    );
  if (["failed", "rejected", "deleted"].includes(s.uploadStatus))
    why.push(`YouTube says the upload is ${s.uploadStatus}`);
  return why;
}

/** Reads the video back until it is as asked; YouTube can take a moment. */
async function confirm(ctx, api, videoId, asked) {
  let problem;
  for (let i = 0; i < 5; i++) {
    if (i) await ctx.wait(3000 * i);
    try {
      const video = await readVideo(api, videoId);
      const why = differences(video, asked);
      if (!why.length) return video;
      problem = why.join("; ");
    } catch (e) {
      if (!(e instanceof Stop)) throw e;
      problem = e.message;
    }
  }
  throw new Stop(
    `VIDEO ${videoId} IS ON YOUTUBE BUT NOT AS ASKED: ${problem}. Check it in YouTube Studio now; don't upload it again`,
  );
}

async function check(ctx) {
  const api = await signIn(ctx);
  const channel = await signedInChannel(api);
  ctx.log.say(
    `signed in to ${quoted(channel.title)}, handle ${quoted(channel.handle)}, id ${channel.id}`,
  );
  await planChannel(api, ctx.plan);
  ctx.log.say(
    ctx.plan.channel.id
      ? "it is the plan's channel, by its id"
      : "it is the plan's channel, by its handle: write this id in plan.json too",
  );
  const videos = await channelVideos(api, channel);
  ctx.log.say(`${videos.length} videos on it`);
  for (const video of videos) ctx.log.say(`- ${oneLine(video)}`);
}

async function list(ctx) {
  const api = await signIn(ctx);
  const channel = await planChannel(api, ctx.plan);
  const videos = await channelVideos(api, channel);
  ctx.log.say(`${videos.length} videos on the channel`);
  for (const entry of ctx.plan.videos) {
    const video = uploadOf(entry, videos);
    const why = refusals(entry, ctx.plan, { now: ctx.now(), action: "upload" });
    ctx.log.say(
      `${entry.id}: ${video ? describe(video) : why.length ? `draft (${why.join("; ")})` : "ready to upload"}`,
    );
  }
}

async function status(ctx, id) {
  const entry = planEntry(ctx.plan, id);
  const api = await signIn(ctx);
  const channel = await planChannel(api, ctx.plan);
  const video = uploadOf(entry, await channelVideos(api, channel));
  ctx.log.say(`${id}: ${video ? describe(video) : "not on the channel"}`);
}

/** Waits for the channel's list to show the video, so the next run sees it. */
async function untilListed(ctx, api, channel, videoId) {
  for (let i = 0; i < 8; i++) {
    if (i) await ctx.wait(15_000);
    try {
      const videos = await channelVideos(api, channel);
      if (videos.some((v) => v.id === videoId)) return;
    } catch (e) {
      if (!(e instanceof Stop)) throw e;
    }
  }
  ctx.log.say(
    `WARNING: the channel's list does not show ${videoId} yet. Write its videoId in plan.json before any other upload`,
  );
}

function fileOf(ctx, entry) {
  let bytes;
  try {
    bytes = ctx.readFile(entry.file);
  } catch (e) {
    throw new Stop(`${entry.id}: can't read ${entry.file} (${e?.code})`);
  }
  if (!bytes.length) throw new Stop(`${entry.id}: ${entry.file} is empty`);
  return bytes;
}

/** Stops if the file isn't the cut the owner approved (`md5` in the plan). */
function theApprovedCut(entry, bytes) {
  if (!entry.md5) return;
  const found = createHash("md5").update(bytes).digest("hex");
  if (found !== entry.md5)
    throw new Stop(
      `${entry.id}: ${entry.file} is not the approved cut (md5 ${found}, not ${entry.md5}). The film was not sent`,
    );
}

/**
 * Stops if this entry went up before, or if the owner may have posted the
 * film by hand. A private test may repeat such a film; it only says so.
 */
function notThereYet(ctx, entry, seconds, videos) {
  const ours = uploadOf(entry, videos);
  if (ours)
    throw new Stop(
      `${entry.id}: already on the channel (${ours.id}), not sent again`,
    );
  const alike = lookalikes(entry, seconds, videos);
  if (!alike.length) return;
  const which = alike.map((v) => `- ${oneLine(v)}`).join("\n");
  if (!entry.test)
    throw new Stop(
      `${entry.id}: may be on the channel already (same title or length). Ask the lead session; if they are other films, put their ids in notThese\n${which}`,
    );
  ctx.log.say(
    `NOTE: this film may be on the channel already; sent anyway, as a private test\n${which}`,
  );
}

/** The status fields an update would reset if it left them out. */
const KEPT = [
  "embeddable",
  "license",
  "publicStatsViewable",
  "containsSyntheticMedia",
];

/**
 * Sets a video's privacy, keeps its other settings and reads it back. An
 * update clears what it leaves out, so without a `publishAt` in what is
 * asked, a scheduled publish time goes.
 */
async function setPrivacy(ctx, api, video, asked) {
  const { status: before } = video;
  const kept = KEPT.filter((k) => before[k] !== undefined);
  await api.call(
    "PUT",
    "videos",
    { part: "status" },
    {
      id: video.id,
      status: {
        ...Object.fromEntries(kept.map((k) => [k, before[k]])),
        privacyStatus: asked.privacyStatus,
        selfDeclaredMadeForKids: asked.madeForKids,
        ...(asked.publishAt && { publishAt: asked.publishAt }),
      },
    },
  );
  return confirm(ctx, api, video.id, asked);
}

/** Stops a private video from going public at its set time. */
async function keepPrivate(ctx, api, entry, video) {
  const { privacyStatus, publishAt } = video.status ?? {};
  if (privacyStatus !== "private")
    throw new Stop(
      `${entry.id}: ${video.id} is ${privacyStatus} already, so it can't be held back or replaced unseen. Ask the owner`,
    );
  if (!publishAt) {
    ctx.log.say(`already private, with no publish time: ${describe(video)}`);
    return;
  }
  const after = await setPrivacy(ctx, api, video, {
    privacyStatus: "private",
    madeForKids: entry.madeForKids,
  });
  ctx.log.say(`stays private, publish time cleared: ${describe(after)}`);
}

/** The entry's video on our channel, or a stop. */
async function onOurChannel(ctx, api, entry) {
  const channel = await planChannel(api, ctx.plan, { seen: true });
  const video = uploadOf(entry, await channelVideos(api, channel));
  if (!video)
    throw new Stop(`${entry.id}: not on the channel, upload it first`);
  return video;
}

/** Takes the publish time off a private video. Asks for no approval: it only makes less public. */
async function hold(ctx, id) {
  const entry = planEntry(ctx.plan, id);
  if (typeof entry.madeForKids !== "boolean")
    throw new Stop(`${id}: madeForKids is missing in plan.json`);
  const api = await signIn(ctx);
  await keepPrivate(ctx, api, entry, await onOurChannel(ctx, api, entry));
}

/** Gives a private video the publish time the plan says, on the owner's yes. */
async function schedule(ctx, id) {
  const entry = allowed(ctx, id, "schedule");
  const api = await signIn(ctx);
  const video = await onOurChannel(ctx, api, entry);
  const { privacyStatus } = video.status ?? {};
  if (privacyStatus !== "private")
    throw new Stop(`${id}: it is ${privacyStatus} already, not private`);
  const after = await setPrivacy(ctx, api, video, entry);
  ctx.log.say(`scheduled: ${describe(after)}`);
}

async function upload(ctx, id) {
  const entry = allowed(ctx, id, "upload");
  if (entry.videoId)
    throw new Stop(`${id}: already uploaded as ${entry.videoId} (plan.json)`);
  const bytes = fileOf(ctx, entry);
  const seconds = filmSeconds(bytes);
  if (!seconds) throw new Stop(`${id}: can't read how long ${entry.file} is`);
  const older = entry.replaces && planEntry(ctx.plan, entry.replaces);
  const api = await signIn(ctx);
  const channel = await planChannel(api, ctx.plan, {
    seen: entry.privacyStatus !== "private" || entry.publishAt !== undefined,
  });
  const videos = await channelVideos(api, channel);
  const replaced = older && uploadOf(older, videos);
  notThereYet(
    ctx,
    entry,
    seconds,
    videos.filter((v) => v !== replaced),
  );
  if (replaced) await keepPrivate(ctx, api, older, replaced);
  // After the older one is held back, so that may be done before the new
  // cut has reached main.
  theApprovedCut(entry, bytes);
  const session = await openSession({
    ...ctx,
    headers: api.headers,
    size: bytes.length,
    // Subscribers hear of a video others will see, never of a private one.
    notify: entry.privacyStatus === "public" || entry.publishAt !== undefined,
    video: {
      snippet: {
        title: entry.title,
        description: entry.description,
        tags: [...entry.tags, idTag(entry)],
        categoryId: entry.categoryId,
      },
      status: {
        privacyStatus: entry.privacyStatus,
        selfDeclaredMadeForKids: entry.madeForKids,
        ...(entry.publishAt && { publishAt: entry.publishAt }),
      },
    },
  });
  const videoId = await sendFile({
    ...ctx,
    headers: api.headers,
    session,
    bytes,
  });
  ctx.log.say(`uploaded ${id} as ${videoId}: write this videoId in plan.json`);
  const video = await confirm(ctx, api, videoId, entry);
  ctx.log.say(`read back: ${describe(video)}`);
  await untilListed(ctx, api, channel, videoId);
}

async function publish(ctx, id) {
  const entry = allowed(ctx, id, "publish");
  const api = await signIn(ctx);
  const video = await onOurChannel(ctx, api, entry);
  const { status: before } = video;
  if (before.privacyStatus !== "private")
    throw new Stop(`${id}: it is ${before.privacyStatus} already, not private`);
  if (before.uploadStatus !== "processed")
    throw new Stop(
      `${id}: YouTube has not processed it (${before.uploadStatus})`,
    );
  const after = await setPrivacy(ctx, api, video, {
    privacyStatus: "public",
    madeForKids: entry.madeForKids,
  });
  ctx.log.say(`public: ${describe(after)}`);
}

async function comments(ctx) {
  const api = await signIn(ctx);
  const channel = await planChannel(api, ctx.plan);
  await listComments({ api, channel, log: ctx.log, now: ctx.now() });
}

async function reply(ctx, id, text) {
  if (!id || !text?.trim()) throw new Stop("usage: reply <comment-id> <text>");
  const api = await signIn(ctx);
  const channel = await planChannel(api, ctx.plan, { seen: true });
  await replyTo({ api, channel, log: ctx.log, id, text });
}

export const COMMANDS = {
  check,
  list,
  status,
  upload,
  hold,
  schedule,
  publish,
  comments,
  reply,
};
