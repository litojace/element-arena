import { describe, expect, it } from "vitest";
import type { Progress, Rival } from "../../packages/shared/src/accounts";
import type { Economy } from "../../packages/shared/src/shop";
import { RIVAL } from "../../packages/shared/src/shop";
import { rivalsMarkup } from "../../apps/client/src/screens/profile-view";
import { rivalNews } from "../../apps/client/src/accounts";

// Rivals on your card and the news after a match (migration 20261202150000).
const rival = (fields: Partial<Rival> = {}): Rival => ({
  name: "Kai",
  avatar: null,
  theirWins: 3,
  myWins: 1,
  beaten: false,
  ...fields,
});
const progress = (rivals?: Rival[]) => ({ rivals }) as unknown as Progress;

describe("rivals on the card", () => {
  it("show nothing until there is one", () => {
    expect(rivalsMarkup(null)).toBe("");
    expect(rivalsMarkup(progress())).toBe("");
    expect(rivalsMarkup(progress([]))).toBe("");
  });
  it("give your record first, and say what beating one pays", () => {
    const html = rivalsMarkup(progress([rival()]));
    expect(html).toContain('id="pf-rivals-h">Rivals<');
    expect(html).toContain(">1–3<");
    expect(html).toContain(
      `aria-label="Kai: you 1–3, beat them for ${RIVAL.coins} coins"`,
    );
    expect(html).not.toContain("pf-rival-mark");
  });
  it("tick one you've beaten, and escape names", () => {
    const html = rivalsMarkup(
      progress([rival({ name: "<b>Rae</b>", beaten: true, myWins: 1234 })]),
    );
    expect(html).toContain("pf-rival is-beaten");
    expect(html).toContain("1,234–3");
    expect(html).toContain("&lt;b&gt;Rae&lt;/b&gt;: you 1,234–3, beaten");
    expect(html).not.toContain("<b>Rae</b>");
  });
});

describe("the news after a match", () => {
  const at = (rivalToday?: number) => ({ rivalToday }) as Economy;
  it("says when you beat a rival, with the coins", () => {
    expect(rivalNews(at(0), at(RIVAL.coins))).toBe(
      `You beat a rival! [coins]+${RIVAL.coins} coins[/coins]`,
    );
    expect(rivalNews(at(), at(RIVAL.coins))).toBe(
      `You beat a rival! [coins]+${RIVAL.coins} coins[/coins]`,
    );
  });
  it("stays quiet otherwise (first load, nothing new)", () => {
    expect(rivalNews(undefined, at(50))).toBeNull();
    expect(rivalNews(at(50), at(50))).toBeNull();
    expect(rivalNews(at(), at())).toBeNull();
  });
});
