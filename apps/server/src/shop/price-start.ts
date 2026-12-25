import type { Economy } from "../../../../packages/shared/src/shop.js";
import {
  shopPricesAt,
  SHOP_PRICES,
} from "../../../../packages/shared/src/shop-prices.js";

/**
 * When version 2.0's Shop prices start (docs/coin-packs.md, "The day the new
 * prices start"): SHOP_PRICES_FROM on the Render web service, the owner's to
 * set. The same moment for every player on 2.0 and the website; apps 1.x keep
 * their own list whatever it says.
 * - a moment, "2027-01-15T10:00:00-08:00" (its time zone is required, so
 *   nobody has to guess which one was meant);
 * - "on": now; "off" or missing: not yet.
 * Anything else is "not yet" too, and said in the log at the start: a typing
 * mistake may keep the old prices, never raise them.
 */
const MOMENT =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

export function readPriceStart(setting: string | undefined): {
  from: string | null;
  understood: boolean;
} {
  const value = setting?.trim() ?? "";
  if (/^(off|0|false)?$/i.test(value)) return { from: null, understood: true };
  if (/^(on|1|true)$/i.test(value))
    return { from: new Date(0).toISOString(), understood: true };
  const at = MOMENT.test(value) ? Date.parse(value) : NaN;
  return Number.isFinite(at)
    ? { from: new Date(at).toISOString(), understood: true }
    : { from: null, understood: false };
}

/** The setting now, as the client gets it: a moment (ISO), or null. */
export const newPricesFrom = (env = process.env) =>
  readPriceStart(env.SHOP_PRICES_FROM).from;

/** Does version 2.0 pay the new prices now? */
export const newPricesOn = (env = process.env, now = Date.now()) =>
  shopPricesAt(newPricesFrom(env), now) === SHOP_PRICES;

/**
 * The player's shop state (arena_economy) with the start of the new prices:
 * every answer that carries the one carries the other, so a client never
 * holds a state that doesn't say which prices are right.
 */
export const withPriceStart = (economy: unknown) => ({
  ...(economy as Economy),
  newPricesFrom: newPricesFrom(),
});

/** One line at the server's start: what the setting was read as. */
export function logPriceStart(
  log: (event: string, details: Record<string, unknown>) => void,
  env = process.env,
) {
  const { from, understood } = readPriceStart(env.SHOP_PRICES_FROM);
  log("shop-prices", {
    newPricesFrom: from ?? "not set",
    ...(understood
      ? {}
      : { problem: "SHOP_PRICES_FROM is not a moment with a time zone" }),
  });
}
