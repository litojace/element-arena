import { SERVER_TIME_HEADER } from "../../../../packages/shared/src/accounts";
import { noteServerTime } from "../server-clock";
import { refused, unreachable, unreadable } from "./api-problem";

/**
 * Ask the game server's /api as the signed-in player (`token`): GET, or POST
 * with a `body` (a picture as it is, anything else as JSON). Gives the
 * server's answer; every failure is an ApiProblem, worded for the player
 * (api-problem.ts).
 */
export async function askApi(
  path: string,
  token: string | undefined,
  body?: unknown,
): Promise<unknown> {
  const origin = import.meta.env.VITE_SERVER_URL || location.origin;
  const type = body instanceof Blob ? body.type : "application/json";
  const sentAt = Date.now();
  let response: Response;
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
    });
  } catch (error) {
    throw unreachable(path, error);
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
    throw refused(path, response.status, said?.error, said?.code);
  }
  return answer;
}
