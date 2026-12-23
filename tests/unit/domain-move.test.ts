import { describe, expect, test } from "vitest";
import {
  carriedSession,
  keptRefreshToken,
  moveTo,
  newAddress,
} from "../../apps/client/src/domain-move";

const SITE = "https://play.tussletails.com";
const OLD = "https://play.elementarenausa.com/?room=AB12CD";
const kept = JSON.stringify({
  access_token: "acc",
  refresh_token: "ref-123",
  expires_at: 1_800_000_000,
  expires_in: 3600,
  token_type: "bearer",
  user: { id: "u1", email: "someone@example.com" },
});

test("only an old address moves, and only to an https address elsewhere", () => {
  expect(newAddress("play.elementarenausa.com", SITE)).toBe(SITE);
  expect(newAddress("parena.litojace.com", `${SITE}/`)).toBe(SITE);
  // The new address itself, the iPhone app, test hosts: nothing.
  expect(newAddress("play.tussletails.com", SITE)).toBeNull();
  expect(newAddress("localhost", SITE)).toBeNull();
  expect(newAddress("twod-pokemon.onrender.com", SITE)).toBeNull();
  // Before VITE_SITE_URL moves, the old address is still the game's.
  expect(
    newAddress("play.elementarenausa.com", "https://play.elementarenausa.com"),
  ).toBeNull();
  expect(newAddress("play.elementarenausa.com", "")).toBeNull();
  expect(newAddress("play.elementarenausa.com", undefined)).toBeNull();
  expect(newAddress("play.elementarenausa.com", "not a url")).toBeNull();
  expect(
    newAddress("play.elementarenausa.com", "http://play.tussletails.com"),
  ).toBeNull();
});

describe("moving to the new address", () => {
  test("signed out: same path and query, nothing forgotten", () => {
    expect(
      moveTo({ origin: SITE, href: OLD, kept: null, remembered: false }),
    ).toEqual({ url: `${SITE}/?room=AB12CD`, forget: false });
  });

  test("signed in: only the refresh token travels, and this address forgets the session", () => {
    const { url, forget } = moveTo({
      origin: SITE,
      href: OLD,
      kept,
      remembered: true,
    });
    expect(forget).toBe(true);
    const to = new URL(url);
    expect(to.origin + to.pathname + to.search).toBe(`${SITE}/?room=AB12CD`);
    // Nothing else of the stored session (access token, user, email) travels.
    expect(to.hash).toBe("#ea_refresh=ref-123&ea_remember=1");
    expect(url).not.toContain("acc");
    expect(url).not.toContain("example.com");
    expect(carriedSession(to.hash)).toEqual({
      refreshToken: "ref-123",
      remember: true,
    });
  });

  test("Remember me off stays off", () => {
    const { url } = moveTo({
      origin: SITE,
      href: OLD,
      kept,
      remembered: false,
    });
    expect(carriedSession(new URL(url).hash)).toEqual({
      refreshToken: "ref-123",
      remember: false,
    });
  });

  test("an email link that lands here carries its own result, not the old session", () => {
    for (const hash of [
      "#access_token=new&refresh_token=r&expires_in=3600&token_type=bearer&type=signup",
      "#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid",
    ]) {
      expect(
        moveTo({
          origin: SITE,
          href: `https://play.elementarenausa.com/?auth=email-confirmed${hash}`,
          kept,
          remembered: false,
        }),
      ).toEqual({ url: `${SITE}/?auth=email-confirmed${hash}`, forget: true });
    }
  });

  test("a stored value that isn't a session moves signed out", () => {
    for (const raw of [
      "",
      "{",
      "null",
      '{"access_token":"a"}',
      '{"refresh_token":""}',
    ]) {
      expect(keptRefreshToken(raw)).toBeNull();
      expect(
        moveTo({ origin: SITE, href: OLD, kept: raw, remembered: true }),
      ).toEqual({ url: `${SITE}/?room=AB12CD`, forget: false });
    }
  });
});

test("the new address finds a carried session only in its own fragment", () => {
  expect(carriedSession("")).toBeNull();
  expect(carriedSession("#access_token=a&refresh_token=b")).toBeNull();
  expect(carriedSession("#ea_refresh=")).toBeNull();
  expect(carriedSession("ea_refresh=x")).toEqual({
    refreshToken: "x",
    remember: false,
  });
});
