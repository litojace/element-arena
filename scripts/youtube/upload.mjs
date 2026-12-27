// Sends one file to YouTube by its resumable protocol
// (developers.google.com/youtube/data/guides/using_resumable_upload_protocol).
// One session makes at most one video. After a cut, the session itself is
// asked how far it got; a second session is never opened here.
import { refused, send } from "./api.mjs";
import { Stop } from "./safe-log.mjs";

const UPLOAD = "https://www.googleapis.com/upload/youtube/v3/videos";
/** A multiple of 256 KB, as the protocol asks. */
export const CHUNK = 8 * 1024 * 1024;
const TRIES = 6;
const LOOK_FIRST =
  "Look at the channel (`list`) before you upload again: the video may be there";

/** Opens the upload and returns its session address, which is a secret. */
export async function openSession({
  fetch,
  headers,
  log,
  size,
  video,
  notify,
}) {
  const query = new URLSearchParams({
    uploadType: "resumable",
    part: "snippet,status",
    notifySubscribers: String(notify),
  });
  const res = await send(fetch, "open the upload", `${UPLOAD}?${query}`, {
    method: "POST",
    redirect: "error",
    headers: {
      ...headers,
      "content-type": "application/json; charset=UTF-8",
      "x-upload-content-length": String(size),
      "x-upload-content-type": "video/mp4",
    },
    body: JSON.stringify(video),
  });
  if (!res.ok) throw await refused("open the upload", res);
  const session = res.headers.get("location");
  log.hide(session);
  // The token goes to this address too: only ever to Google.
  const url = URL.parse(session ?? "");
  if (url?.protocol !== "https:" || !url.hostname.endsWith(".googleapis.com"))
    throw new Stop("open the upload: YouTube gave no usable address");
  return session;
}

/** Bytes the session holds, from a 308's Range ("bytes=0-999999"); none without one. */
function received(res, size) {
  const range = res.headers.get("range");
  if (!range) return 0;
  const end = /^bytes=0-(\d+)$/.exec(range)?.[1];
  const held = Number(end) + 1;
  if (!end || held > size)
    throw new Stop(`upload: YouTube's progress makes no sense. ${LOOK_FIRST}`);
  return held;
}

/**
 * Sends the bytes and returns the new video's id.
 * `wait(ms)` is the pause between tries.
 */
export async function sendFile({ fetch, headers, session, bytes, log, wait }) {
  const size = bytes.length;
  const put = (range, body) =>
    fetch(session, {
      method: "PUT",
      // 308 here means "go on", not "go elsewhere".
      redirect: "manual",
      headers: { ...headers, "content-range": range },
      body,
    });
  let at = 0;
  let failures = 0;
  let asking = false;
  while (failures < TRIES) {
    const end = Math.min(at + CHUNK, size);
    let res = null;
    try {
      res = asking
        ? await put(`bytes */${size}`, new Uint8Array(0))
        : await put(`bytes ${at}-${end - 1}/${size}`, bytes.subarray(at, end));
    } catch {
      // Cut: no telling how much arrived. Ask below.
    }
    if (res?.status === 200 || res?.status === 201) {
      const id = (await res.json().catch(() => null))?.id;
      if (id) return id;
      throw new Stop(
        `upload: finished, but its answer was lost. ${LOOK_FIRST}`,
      );
    }
    if (res?.status === 308) {
      const held = received(res, size);
      const grew = held > at;
      const onlyAsked = asking && held < size;
      at = held;
      // Everything arrived but no video yet: ask again, nothing is left to send.
      asking = at >= size;
      if (grew) {
        failures = 0;
        log.say(`sent ${Math.round((at / size) * 100)}%`);
      } else if (!onlyAsked) {
        failures++;
        await wait(1000 * 2 ** failures);
      }
      continue;
    }
    if (res && res.status < 500) {
      const e = await refused("upload", res);
      throw new Stop(`${e.message}. ${LOOK_FIRST}`);
    }
    failures++;
    asking = true;
    log.say(`cut at ${Math.round((at / size) * 100)}%, asking how far it got`);
    await wait(1000 * 2 ** failures);
  }
  throw new Stop(`upload: gave up after ${TRIES} tries. ${LOOK_FIRST}`);
}
