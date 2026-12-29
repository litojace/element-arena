// Talks to Google for scripts/youtube: the access token, and one request to
// the YouTube Data API. An error says the request, the status and Google's
// own reason word, never a body, a header or an address.
import { Stop, reasonWord } from "./safe-log.mjs";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://www.googleapis.com/youtube/v3";
const SCOPES = [
  "https://www.googleapis.com/auth/youtube.force-ssl",
  "https://www.googleapis.com/auth/youtube",
];
const SECRETS = [
  "YOUTUBE_CLIENT_ID",
  "YOUTUBE_CLIENT_SECRET",
  "YOUTUBE_REFRESH_TOKEN",
];

const TOKEN_HELP = {
  invalid_grant:
    'the refresh token no longer works. The owner: in Google Cloud Console → Google Auth Platform → Audience, set the app to "In production" (a token made while it is in "Testing" ends after 7 days), make a new refresh token, and save it over YOUTUBE_REFRESH_TOKEN in the repository\'s secrets',
  invalid_client:
    "YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET don't belong together, or the client was deleted. The owner: save both again from the same OAuth client",
  unauthorized_client:
    "the refresh token was made with another OAuth client than YOUTUBE_CLIENT_ID. The owner: make it again with this one",
};

/** YouTube answered no. `reason` is Google's word for why. */
export class ApiError extends Stop {
  constructor(what, status, reason) {
    super(`${what}: YouTube answered ${status} (${reason})`);
    this.status = status;
    this.reason = reason;
  }
}

/** fetch, whose own errors can carry an address, turned into plain words. */
export async function send(fetch, what, url, init) {
  try {
    return await fetch(url, init);
  } catch (e) {
    throw new Stop(`${what}: no answer (${reasonWord(e?.cause?.code)})`);
  }
}

/** A refused response as an ApiError, keeping only the reason word. */
export async function refused(what, res) {
  const body = await res.json().catch(() => ({}));
  const reason = body?.error?.errors?.[0]?.reason ?? body?.error?.status;
  return new ApiError(what, res.status, reasonWord(reason));
}

function readSecrets(env, log) {
  const missing = SECRETS.filter((name) => !env[name]?.trim());
  if (missing.length)
    throw new Stop(
      `missing: ${missing.join(", ")}. The owner adds them in the repository's Settings → Secrets and variables → Actions`,
    );
  const values = SECRETS.map((name) => env[name].trim());
  values.forEach(log.hide);
  return values;
}

/** Signs in: `call(method, resource, query, body)` for the API, and the bearer header. */
export async function signIn({ fetch, env, log }) {
  const [client_id, client_secret, refresh_token] = readSecrets(env, log);
  const res = await send(fetch, "sign in", TOKEN_URL, {
    method: "POST",
    redirect: "error",
    body: new URLSearchParams({
      client_id,
      client_secret,
      refresh_token,
      grant_type: "refresh_token",
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token) {
    const word = reasonWord(body.error);
    throw new Stop(
      `sign in: Google answered ${res.status} (${word})${TOKEN_HELP[word] ? `: ${TOKEN_HELP[word]}` : ""}`,
    );
  }
  log.hide(body.access_token);
  if (
    typeof body.scope === "string" &&
    !body.scope.split(" ").some((s) => SCOPES.includes(s))
  )
    throw new Stop(
      "sign in: the refresh token lacks the youtube.force-ssl scope. The owner: make it again with that scope",
    );
  const headers = { authorization: `Bearer ${body.access_token}` };

  async function call(method, resource, query, payload) {
    const what = `${method} ${resource}`;
    const res = await send(
      fetch,
      what,
      `${API}/${resource}?${new URLSearchParams(query)}`,
      {
        method,
        redirect: "error",
        headers: payload
          ? { ...headers, "content-type": "application/json" }
          : headers,
        body: payload && JSON.stringify(payload),
      },
    );
    if (!res.ok) throw await refused(what, res);
    const answer = await res.json().catch(() => null);
    if (!answer) throw new Stop(`${what}: the answer could not be read`);
    return answer;
  }

  /** Every item of a list, over all its pages. */
  async function all(resource, query) {
    const items = [];
    let pageToken;
    do {
      const page = await call("GET", resource, {
        ...query,
        ...(pageToken && { pageToken }),
      });
      if (!Array.isArray(page.items))
        throw new Stop(`GET ${resource}: the answer has no list`);
      items.push(...page.items);
      pageToken = page.nextPageToken;
    } while (pageToken);
    return items;
  }

  return { call, all, headers };
}
