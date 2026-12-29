import { TERMS_VERSION } from "../../../packages/shared/src/terms";

/**
 * Agreeing to the Terms (legal/terms-routes.ts): window.__termsStanding is
 * where the player stands (none: they agreed to the Terms in force, if there
 * are any, as whoever already plays has), window.__termsSlow holds
 * the answer back, and each yes is pushed to window.__termsYes.
 */
interface TermsFake {
  __termsStanding?: { version: string; agreed: string | null };
  __termsSlow?: number;
  __termsYes?: unknown[];
}
export async function termsAnswer(init?: RequestInit) {
  const w = window as unknown as TermsFake;
  if (w.__termsSlow)
    await new Promise((resolve) => setTimeout(resolve, w.__termsSlow));
  if (init?.method === "POST") {
    const yes = JSON.parse(String(init.body)) as { version: string };
    (w.__termsYes ??= []).push(yes);
    if (w.__termsStanding) w.__termsStanding.agreed = yes.version;
    return Response.json({ ok: true });
  }
  return Response.json(
    w.__termsStanding ?? { version: TERMS_VERSION, agreed: TERMS_VERSION },
  );
}
