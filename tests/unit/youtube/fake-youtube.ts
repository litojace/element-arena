import { main } from "../../../scripts/youtube/publish.mjs";

// A stand-in for Google's sign-in and the YouTube Data API: it keeps the
// channel's videos and every request, so a test can say what was sent.
export const SECRETS = {
  YOUTUBE_CLIENT_ID: "the-client-id",
  YOUTUBE_CLIENT_SECRET: "the-client-secret",
  YOUTUBE_REFRESH_TOKEN: "the-refresh-token",
};
export const ACCESS = "the-access-token";
export const SESSION =
  "https://www.googleapis.com/upload/youtube/v3/videos?upload_id=the-session";
export const CHANNEL = "UCours";
export const NOW = Date.parse("2027-01-05T20:00:00Z");

/** An MP4 with nothing but its length. */
export function film(seconds = 20) {
  const bytes = new Uint8Array(40);
  const view = new DataView(bytes.buffer);
  const name = (at: number, text: string) =>
    [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  view.setUint32(0, 40);
  name(4, "moov");
  view.setUint32(8, 32);
  name(12, "mvhd");
  view.setUint32(28, 1000);
  view.setUint32(32, seconds * 1000);
  return bytes;
}

const yes = { words: "ok đăng đi", at: "2027-01-05T10:00:00-08:00" };

/** An entry that may be uploaded, but for what `changes` says (undefined drops a field). */
export const entry = (changes: Record<string, unknown> = {}) =>
  Object.fromEntries(
    Object.entries({
      id: "film",
      file: "film.mp4",
      title: "A film",
      description: "Words",
      tags: ["TussleTails"],
      categoryId: "20",
      privacyStatus: "private",
      madeForKids: false,
      approved: { ...yes, for: "private" },
      shows2_0: false,
      ...changes,
    }).filter(([, v]) => v !== undefined),
  );
/** The one yes an upload needs, for who will see it. */
export const yesFor = (who: string) => ({ approved: { ...yes, for: who } });
export const publicYes = { publicApproved: yes };

export const plan = (video: object, changes: object = {}) => ({
  channel: { id: CHANNEL, handle: "@ours" },
  mediaDir: "nowhere",
  release2_0: null,
  videos: [video],
  ...changes,
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });
export const no = (status: number, reason: string) =>
  json(
    { error: { message: `${ACCESS} ${SESSION}`, errors: [{ reason }] } },
    status,
  );

type Request = { method: string; url: URL; body: any; headers: Headers };
type Answer = (r: Request) => Response | undefined;

/** `answer` may take a request over; what it leaves gets the usual reply. */
export function fakeYouTube(
  videos: any[] = [],
  answer: Answer = () => undefined,
) {
  const requests: Request[] = [];
  const usual = ({ method, url, body }: Request): Response => {
    const at = `${method} ${url.host}${url.pathname}`;
    const items = (list: unknown[]) => json({ items: list });
    switch (at) {
      case "POST oauth2.googleapis.com/token":
        return json({
          access_token: ACCESS,
          scope: "https://www.googleapis.com/auth/youtube.force-ssl",
        });
      case "GET www.googleapis.com/youtube/v3/channels":
        return items([
          {
            id: CHANNEL,
            snippet: { title: "TussleTails", customUrl: "@ours" },
            contentDetails: { relatedPlaylists: { uploads: "UUours" } },
          },
        ]);
      case "GET www.googleapis.com/youtube/v3/playlistItems":
        return items(
          videos.map((v) => ({ contentDetails: { videoId: v.id } })),
        );
      case "GET www.googleapis.com/youtube/v3/videos": {
        const ids = url.searchParams.get("id")!.split(",");
        return items(videos.filter((v) => ids.includes(v.id)));
      }
      case "PUT www.googleapis.com/youtube/v3/videos": {
        const video = videos.find((v) => v.id === body.id);
        // A part replaces what was there, as YouTube's does.
        video.status = { uploadStatus: "processed", ...body.status };
        return json(video);
      }
      case "POST www.googleapis.com/upload/youtube/v3/videos":
        pending = body;
        return new Response(null, {
          status: 200,
          headers: { location: SESSION },
        });
      case "PUT www.googleapis.com/upload/youtube/v3/videos":
        return create();
    }
    throw new Error(`no stand-in for ${at}`);
  };
  let pending: any;
  /** The upload is whole: the video is on the channel. */
  const create = (id = "new1") => {
    videos.push({
      id,
      snippet: pending.snippet,
      contentDetails: { duration: "PT0S" },
      status: { uploadStatus: "uploaded", ...pending.status },
    });
    return json({ id }, 201);
  };
  const fetch = async (input: string, init: any = {}) => {
    const { body } = init;
    const request = {
      method: init.method ?? "GET",
      url: new URL(input),
      headers: new Headers(init.headers),
      body: typeof body === "string" ? JSON.parse(body) : body,
    };
    requests.push(request);
    return answer(request) ?? usual(request);
  };
  const sent = (method: string, path: string) =>
    requests.filter(
      (r) => r.method === method && r.url.pathname.endsWith(path),
    );
  return {
    videos,
    requests,
    fetch,
    create,
    /** Requests that open an upload: each could make a video. */
    inserts: () => sent("POST", "/upload/youtube/v3/videos"),
    chunks: () => sent("PUT", "/upload/youtube/v3/videos"),
    updates: () =>
      sent("PUT", "/youtube/v3/videos").filter(
        (r) => !r.url.pathname.includes("upload"),
      ),
    replies: () => sent("POST", "/v3/comments"),
  };
}

/** Runs one command against the stand-in; returns its exit code and output. */
export async function run(
  args: string[],
  youtube: ReturnType<typeof fakeYouTube>,
  given: { plan: object; env?: object; bytes?: Uint8Array },
) {
  const lines: string[] = [];
  const code = await main(args, {
    fetch: youtube.fetch,
    env: { ...SECRETS, ...given.env },
    plan: given.plan,
    readFile: () => given.bytes ?? film(),
    write: (line: string) => lines.push(line),
    now: () => NOW,
    wait: async () => {},
  } as any);
  return { code, lines, out: lines.join("\n") };
}
