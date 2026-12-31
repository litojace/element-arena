import { createClient } from "@supabase/supabase-js";
import { rpcError } from "../accounts.js";

/** Call one of the purchase functions; throws what the database refused. */
export type IapRpc = (
  name: string,
  args: Record<string, unknown>,
) => Promise<unknown>;

/**
 * The purchases' database, with the service role (players never call these
 * functions), or undefined where the server has no database.
 */
export function iapDatabase(): IapRpc | undefined {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return undefined;
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return async (name, args) => {
    const result = await db.rpc(name, args);
    if (result.error) throw rpcError(name, result.error, result.status);
    return result.data as unknown;
  };
}
