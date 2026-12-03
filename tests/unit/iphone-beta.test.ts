import { describe, expect, it } from "vitest";
import {
  IPHONE_BETA,
  IPHONE_BETA_MARKUP,
  iphoneBetaDue,
} from "../../apps/client/src/iphone-beta";

// The iPhone beta is offered once in Safari on an iPhone or iPad, from
// level 2, never in the app itself (iphone-beta.ts; owner, 3 Dec 2026).
describe("iPhone beta offer", () => {
  const due = (o: Partial<Parameters<typeof iphoneBetaDue>[0]>) =>
    iphoneBetaDue({
      ios: true,
      native: false,
      answered: false,
      level: 3,
      open: true,
      ...o,
    });
  it("is offered in Safari on an iPhone or iPad from level 2", () => {
    expect(due({})).toBe(true);
    expect(due({ level: IPHONE_BETA.fromLevel })).toBe(true);
  });
  it("waits for a new player's first match", () => {
    expect(due({ level: 1 })).toBe(false);
    expect(due({ level: undefined })).toBe(false);
  });
  it("is never offered in the app, elsewhere, twice, or once the beta closes", () => {
    expect(due({ native: true })).toBe(false);
    expect(due({ ios: false })).toBe(false);
    expect(due({ answered: true })).toBe(false);
    expect(due({ open: false })).toBe(false);
    expect(due({ automated: true })).toBe(false);
  });
  it("sends players through the website's short link, which counts them", () => {
    expect(IPHONE_BETA.url).toBe("https://elementarenausa.com/iphone/");
    expect(IPHONE_BETA_MARKUP).toContain('id="iphone-beta-join"');
    expect(IPHONE_BETA_MARKUP).toContain('id="iphone-beta-later"');
    expect(IPHONE_BETA_MARKUP).toContain(`${IPHONE_BETA.places} places`);
  });
});
