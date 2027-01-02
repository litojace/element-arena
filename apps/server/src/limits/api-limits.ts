import { createHash } from "node:crypto";
import type { Request, RequestHandler } from "express";
import type { AccountProvider } from "../accounts.js";
import { WindowLimits } from "../abuse-limits.js";
import { RefillLimits } from "./refill.js";

/*
 * How often one player, and one address, may ask the /api
 * (docs/network-performance.md, "Requests a tap makes").
 *
 * A signed-in player is counted by their account, so several people behind
 * one address (a family, a school) each have an allowance of their own, up
 * to a ceiling for the address. A login the server hasn't seen accepted
 * counts against its address, on the small allowance everybody had before.
 */
export const API_LIMITS = {
  /** Requests a minute from one address, whoever sends them. */
  address: 600,
  /** Requests a minute from one player. A quick player makes far fewer. */
  account: 240,
  /** Requests a minute from one address with logins not (yet) accepted. */
  unverified: 120,
} as const;

/** Routes with an allowance of their own, below the player's: a minute. */
const STRICT: readonly { name: string; perMinute: number; paths: string[] }[] =
  [
    {
      name: "buy",
      perMinute: 60,
      paths: [
        "/shop/buy",
        "/account/den/buy",
        "/pets/try",
        "/pets/rent",
        "/pets/skin",
      ],
    },
    // Friend codes are short: nobody types twenty a minute.
    { name: "code", perMinute: 20, paths: ["/friends/request"] },
    {
      name: "report",
      perMinute: 10,
      paths: ["/reports", "/avatar-photo/report"],
    },
    {
      name: "account",
      perMinute: 10,
      paths: ["/account/delete", "/account/apple", "/account/name"],
    },
    // A tap claims one medal, or all of them: nobody needs more.
    { name: "claim", perMinute: 60, paths: ["/achievements/claim"] },
    { name: "photo", perMinute: 10, paths: ["/account/avatar-photo"] },
  ];
const strictOf = (req: Request) =>
  req.method === "POST"
    ? STRICT.find((s) => s.paths.includes(req.path))
    : undefined;
/** Pictures anyone may see: asked without a login, many on one screen. */
const isPublicPicture = (req: Request) =>
  req.method === "GET" && /^\/avatar(-photo|\/of)\/[^/]+$/.test(req.path);

/** A login is remembered as accepted this long after it last was. */
const KNOWN_MS = 10 * 60_000;
const KNOWN_MOST = 20_000;

export class ApiLimits {
  private readonly addresses = new RefillLimits(
    API_LIMITS.address,
    API_LIMITS.address,
  );
  private readonly accounts = new RefillLimits(
    API_LIMITS.account,
    API_LIMITS.account,
  );
  private readonly unverified = new WindowLimits(API_LIMITS.unverified, 60_000);
  private readonly strict = new Map(
    STRICT.map((s) => [s.name, new RefillLimits(s.perMinute, s.perMinute)]),
  );
  /** Whose login a token is, by its hash: only ones the server accepted. */
  private readonly known = new Map<string, { id: string; until: number }>();

  /** The same provider, whose accepted logins these limits learn. */
  watching(provider: AccountProvider): AccountProvider {
    const authenticate = async (token: string) => {
      const account = await provider.authenticate(token);
      if (account) this.learn(token, account.id);
      else this.known.delete(hash(token));
      return account;
    };
    return new Proxy(provider, {
      get: (target, key, receiver) =>
        key === "authenticate"
          ? authenticate
          : Reflect.get(target, key, receiver),
    });
  }
  learn(token: string, id: string, now = Date.now()) {
    const key = hash(token);
    // Kept in the order last seen, so the oldest are the first to go.
    this.known.delete(key);
    this.known.set(key, { id, until: now + KNOWN_MS });
    for (const [old, k] of this.known) {
      if (this.known.size <= KNOWN_MOST && k.until > now) break;
      this.known.delete(old);
    }
  }
  /** Whose accepted login this is, or null. */
  accountOf(token: string, now = Date.now()) {
    const known = token ? this.known.get(hash(token)) : undefined;
    return known && known.until > now ? known.id : null;
  }
  /** Counts more work for one player than the one request it came in. */
  charge = (accountId: string, amount: number) => {
    if (amount > 0) this.accounts.spend(accountId, amount);
  };
  /**
   * Counts a request. How long to wait (ms) when it is one too many, else 0;
   * `settle` is for its end: a new login that was accepted after all doesn't
   * count against its address.
   */
  take(
    req: Request,
    address: string,
    now = Date.now(),
  ): { wait: number; settle?: () => void } {
    const over = this.addresses.take(address, now);
    if (over) return { wait: over };
    if (isPublicPicture(req)) return { wait: 0 };
    const token = tokenOf(req);
    const account = this.accountOf(token, now);
    const strict = strictOf(req);
    if (strict) {
      const wait = this.strict
        .get(strict.name)!
        .take(account ?? `address:${address}`, now);
      if (wait) return { wait };
    }
    if (account) return { wait: this.accounts.take(account, now) };
    if (!this.unverified.take(address, now))
      return { wait: this.unverified.left(address, now) };
    return {
      wait: 0,
      settle: () => {
        if (this.accountOf(token)) this.unverified.giveBack(address);
      },
    };
  }
}

const hash = (token: string) =>
  createHash("sha256").update(token).digest("base64");
const tokenOf = (req: Request) => {
  const header = req.get("authorization") ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
};

/** Refuses what is over the limits: 429, and when to ask again. */
export function limitApi(
  limits: ApiLimits,
  addressOf: (req: Request) => string,
): RequestHandler {
  return (req, res, next) => {
    if (req.path === "/health") return next();
    const { wait, settle } = limits.take(req, addressOf(req));
    if (wait)
      return void res
        .status(429)
        .setHeader("Retry-After", String(Math.ceil(wait / 1000)))
        .json({ error: "Too many account requests. Try again shortly." });
    if (settle) res.once("finish", settle);
    next();
  };
}
