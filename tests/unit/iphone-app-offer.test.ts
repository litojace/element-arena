import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import {
  IPHONE_APP_OFFER,
  IPHONE_APP_OFFER_MARKUP,
  iphoneAppOfferDue,
} from "../../apps/client/src/iphone-app-offer";

// The App Store app is offered once in Safari on an iPhone or iPad, from
// level 2, never in the app itself (iphone-app-offer.ts).
describe("iPhone app offer", () => {
  const due = (o: Partial<Parameters<typeof iphoneAppOfferDue>[0]>) =>
    iphoneAppOfferDue({
      ios: true,
      native: false,
      answered: false,
      level: 3,
      ...o,
    });
  it("is offered in Safari on an iPhone or iPad from level 2", () => {
    expect(due({})).toBe(true);
    expect(due({ level: IPHONE_APP_OFFER.fromLevel })).toBe(true);
  });
  it("waits for a new player's first match", () => {
    expect(due({ level: 1 })).toBe(false);
    expect(due({ level: undefined })).toBe(false);
  });
  it("is never offered in the app, elsewhere, twice, or to a test browser", () => {
    expect(due({ native: true })).toBe(false);
    expect(due({ ios: false })).toBe(false);
    expect(due({ answered: true })).toBe(false);
    expect(due({ automated: true })).toBe(false);
  });
  it("sends players through the website's short link, which counts them", () => {
    expect(IPHONE_APP_OFFER.url).toBe("https://tussletails.com/iphone/");
    expect(IPHONE_APP_OFFER_MARKUP).toContain('id="iphone-app-get"');
    expect(IPHONE_APP_OFFER_MARKUP).toContain('id="iphone-app-later"');
  });
  it("asks people who answered the beta's offer once more", () => {
    expect(IPHONE_APP_OFFER.key).not.toBe("ea-iphone-beta");
  });
  // Poster sets kickers, titles and buttons in capitals; Apple's marketing
  // guidelines never allow its names in all capitals, and always in English.
  it("keeps Apple's names out of the capitals, in every language", () => {
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      const line = (key: string) =>
        (lines as Record<string, string>)[`misc.iphoneApp.${key}`];
      for (const key of ["kicker", "title", "get", "notNow"])
        expect(line(key), `${lang} ${key}`).not.toMatch(
          /iphone|ipad|app store/i,
        );
      for (const name of ["TussleTails", "iPhone", "iPad", "App Store"])
        expect(line("text"), lang).toContain(name);
      expect(line("text"), lang).not.toMatch(/testflight|beta/i);
    }
  });
});
