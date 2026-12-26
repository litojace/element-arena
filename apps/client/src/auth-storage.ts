/**
 * Where the signed-in session is kept on this device: the Supabase client's
 * storage and its key, and "Remember me". Moved out of accounts.ts as it
 * was, so another page of the game can share the same session.
 */
import { isNativeApp } from "./native";
import {
  sessionCookieStorage,
  sessionDomain,
} from "../../../packages/shared/src/session-cookie";

export const storageKey = "parena-auth";
/**
 * On tussletails.com (and the old elementarenausa.com) the session lives in
 * a cookie for the whole domain, shared with the website's account area and
 * its Play button (packages/shared/src/session-cookie.ts,
 * docs/website-accounts.md). Anywhere
 * else (other hosts, local dev, the iPhone app) it stays in this origin's
 * storage as before.
 */
const ownStorage = {
  getItem: (key: string) =>
    localStorage.getItem(key) ?? sessionStorage.getItem(key),
  setItem: (key: string, value: string) => {
    (localStorage.getItem("parena-remember") === "yes"
      ? localStorage
      : sessionStorage
    ).setItem(key, value);
  },
  removeItem: (key: string) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  },
};
/** A session too big to share (MAX_SHARED) stays in ownStorage, unshared. */
const cookieDomain =
  typeof document !== "undefined" && !isNativeApp()
    ? sessionDomain(location.hostname)
    : null;
export const sharedCookie = cookieDomain
  ? sessionCookieStorage(document, ownStorage, cookieDomain)
  : null;
sharedCookie?.adopt(storageKey);
export const storage = sharedCookie ?? ownStorage;

export function remember(value: boolean) {
  if (value) localStorage.setItem("parena-remember", "yes");
  else localStorage.removeItem("parena-remember");
  if (sharedCookie) return sharedCookie.remember(value, storageKey);
  const token = storage.getItem(storageKey);
  storage.removeItem(storageKey);
  if (token) storage.setItem(storageKey, token);
}
