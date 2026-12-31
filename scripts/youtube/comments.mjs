// The comments on our videos that we have not answered, and answering one
// (the rules for what to say: docs/instagram.md, "Running the account").
import { Stop, quoted, withoutContacts } from "./safe-log.mjs";

const DAYS = 14;
const DAY = 24 * 3600_000;

/** Whether the channel already answered in this thread; a thread lists only some replies. */
async function answered(api, channel, thread) {
  const ours = (c) => c.snippet?.authorChannelId?.value === channel.id;
  const listed = thread.replies?.comments ?? [];
  if (listed.some(ours)) return true;
  if ((thread.snippet?.totalReplyCount ?? 0) <= listed.length) return false;
  const replies = await api.all("comments", {
    part: "snippet",
    parentId: thread.id,
    maxResults: "100",
  });
  return replies.some(ours);
}

/** Prints the last two weeks' unanswered comments, oldest first, with no names. */
export async function listComments({ api, channel, log, now }) {
  // Only published ones: what is held for review is not for a public log.
  const threads = await api.all("commentThreads", {
    part: "snippet,replies",
    allThreadsRelatedToChannelId: channel.id,
    moderationStatus: "published",
    order: "time",
    maxResults: "100",
  });
  const open = [];
  for (const thread of threads) {
    const c = thread.snippet.topLevelComment.snippet;
    if (Date.parse(c.publishedAt) < now - DAYS * DAY) continue;
    if (c.authorChannelId?.value === channel.id) continue;
    if (!(await answered(api, channel, thread)))
      open.push({ id: thread.id, video: thread.snippet.videoId, ...c });
  }
  open.sort((a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt));
  for (const c of open)
    log.say(
      `${c.id} on ${c.video} at ${c.publishedAt}: ${quoted(withoutContacts(c.textOriginal ?? c.textDisplay))}`,
    );
  if (!open.length) log.say("no comments to answer");
}

/** Answers one comment on our own video, once. */
export async function replyTo({ api, channel, log, id, text }) {
  if (!id || !text?.trim()) throw new Stop("usage: reply <comment-id> <text>");
  const { items } = await api.call("GET", "commentThreads", {
    part: "snippet,replies",
    id,
  });
  if (items?.length !== 1) throw new Stop(`no comment ${quoted(id)}`);
  const [thread] = items;
  if (thread.snippet?.channelId !== channel.id)
    throw new Stop("that comment is not on our channel");
  if (await answered(api, channel, thread))
    throw new Stop("that comment already has our answer");
  const reply = await api.call(
    "POST",
    "comments",
    { part: "snippet" },
    { snippet: { parentId: thread.id, textOriginal: text.trim() } },
  );
  log.say(`replied to ${thread.id}: ${reply.id}`);
}
