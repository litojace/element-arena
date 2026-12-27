// The channel this run is signed in to, and what is on it.
import { ApiError } from "./api.mjs";
import { Stop, quoted } from "./safe-log.mjs";
import { idTag } from "./rules.mjs";

/** The signed-in channel: id, handle, title and its uploads playlist. */
export async function signedInChannel(api) {
  const { items } = await api.call("GET", "channels", {
    part: "snippet,contentDetails",
    mine: "true",
  });
  if (items?.length !== 1)
    throw new Stop(
      `expected one channel for this sign-in, found ${items?.length ?? 0}`,
    );
  const [c] = items;
  const uploads = c.contentDetails?.relatedPlaylists?.uploads;
  if (!c.id || !uploads)
    throw new Stop("the channel's uploads list could not be read");
  return {
    id: c.id,
    handle: c.snippet?.customUrl ?? null,
    title: c.snippet?.title ?? "",
    uploads,
  };
}

/** The signed-in channel, which must be the one the plan names. */
export async function planChannel(api, plan) {
  if (!plan.channel?.id)
    throw new Stop(
      "plan.json names no channel yet: run `check`, then write its id and handle there",
    );
  const channel = await signedInChannel(api);
  if (channel.id !== plan.channel.id)
    throw new Stop(
      `wrong channel: signed in to ${quoted(channel.title)} (${channel.id}), the plan is for ${plan.channel.id}`,
    );
  return channel;
}

/** The ids of every video on the channel, private ones too. */
async function uploadIds(api, channel) {
  try {
    const items = await api.all("playlistItems", {
      part: "contentDetails",
      playlistId: channel.uploads,
      maxResults: "50",
    });
    return items.map((i) => i.contentDetails.videoId);
  } catch (e) {
    // A channel with no video yet may have no uploads list at all. Only a
    // second look that also finds nothing may call it empty.
    if (!(e instanceof ApiError) || e.reason !== "playlistNotFound") throw e;
    const found = await api.all("search", {
      part: "id",
      forMine: "true",
      type: "video",
      maxResults: "50",
    });
    if (found.length)
      throw new Stop(
        `the uploads list can't be read, though the channel has ${found.length} videos`,
      );
    return [];
  }
}

/** Every video on the channel, with its words and its status. */
export async function channelVideos(api, channel) {
  const ids = [...new Set(await uploadIds(api, channel))];
  const videos = [];
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const { items } = await api.call("GET", "videos", {
      part: "snippet,status",
      id: batch.join(","),
      maxResults: "50",
    });
    // One we can't see could be the very one we are about to send again.
    if (items?.length !== batch.length)
      throw new Stop(
        `the channel lists ${batch.length} videos but only ${items?.length ?? 0} can be read`,
      );
    videos.push(...items);
  }
  return videos;
}

/** One video of ours, read back from YouTube. */
export async function readVideo(api, videoId) {
  const { items } = await api.call("GET", "videos", {
    part: "snippet,status",
    id: videoId,
  });
  if (items?.length !== 1)
    throw new Stop(`video ${videoId} can't be read back from YouTube`);
  return items[0];
}

const marked = (entry, video) =>
  video.id === entry.videoId ||
  (video.snippet?.tags ?? []).includes(idTag(entry));

/** Videos that are this entry, or could be: its mark, its recorded id or its title. */
export const lookalikes = (entry, videos) =>
  videos.filter(
    (v) =>
      marked(entry, v) ||
      v.snippet?.title?.trim().toLowerCase() ===
        entry.title.trim().toLowerCase(),
  );

/** The one video that is surely this entry's: a title alone is not enough. */
export function uploadOf(entry, videos) {
  const found = videos.filter((v) => marked(entry, v));
  if (found.length > 1)
    throw new Stop(
      `${entry.id} is on the channel ${found.length} times: ${found.map((v) => v.id).join(", ")}`,
    );
  return found[0] ?? null;
}
