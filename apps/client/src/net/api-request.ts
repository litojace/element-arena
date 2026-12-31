import { SERVER_TIME_HEADER } from "../../../../packages/shared/src/accounts";
import { noteServerTime } from "../server-clock";
import { refused, unreachable, unreadable } from "./api-problem";
import { patiently, readPatience } from "./patience";

export interface AskOptions {
  /** Give up on an answer after this long (ms). */
  timeoutMs?: number;
  /** The page may close before the answer: the request goes on without it. */
  leaving?: boolean;
}

/**
 * Ask the game server's /api as the signed-in player (`token`): GET, or POST
 * with a `body` (a picture as it is, anything else as JSON). Gives the
 * server's answer; every failure is an ApiProblem, worded for the player
 * (api-problem.ts). A read the server had no room for is asked again a
 * moment later (patience.ts); a POST never is, here.
 */
export function askApi(
  path: string,
  token: string | undefined,
  body?: unknown,
  options: AskOptions = {},
): Promise<unknown> {
  const ask = () => askOnce(path, token, body, options);
  return body === undefined ? patiently(ask, readPatience) : ask();
}

async function askOnce(
  path: string,
  token: string | undefined,
  body: unknown,
  { timeoutMs, leaving }: AskOptions,
): Promise<unknown> {
  const origin = import.meta.env.VITE_SERVER_URL || location.origin;
  const type = body instanceof Blob ? body.type : "application/json";
  const sentAt = Date.now();
  let response: Response;
  const stop = timeoutMs ? new AbortController() : undefined;
  const timer = stop && setTimeout(() => stop.abort(), timeoutMs);
  try {
    response = await fetch(new URL(path, origin), {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Authorization: `Bearer ${token ?? ""}`,
        ...(body === undefined ? {} : { "Content-Type": type }),
      },
      body:
        body === undefined || body instanceof Blob
          ? body
          : JSON.stringify(body),
      ...(leaving ? { keepalive: true } : {}),
      ...(stop ? { signal: stop.signal } : {}),
    });
  } catch (error) {
    throw unreachable(path, error);
  } finally {
    clearTimeout(timer);
  }
  noteServerTime(response.headers.get(SERVER_TIME_HEADER), sentAt, Date.now());
  let answer: unknown;
  try {
    answer = await response.json();
  } catch {
    throw unreadable(path, response.status);
  }
  if (!response.ok) {
    const said = answer as { error?: unknown; code?: unknown } | null;
    const seconds = Number(response.headers.get("Retry-After") || NaN);
    throw refused(
      path,
      response.status,
      said?.error,
      said?.code,
      Number.isFinite(seconds) ? seconds * 1000 : undefined,
    );
  }
  return answer;
}
