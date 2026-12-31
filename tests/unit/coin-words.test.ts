import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { coinWords, plainCoinWords } from "../../apps/client/src/ui/coin-words";

/** What a screen reader hears, and what is seen beside the coin. */
const heard = (html: string) => html.replace(/<[^>]+>/g, "");
const seen = (html: string) =>
  heard(html.replace(/<span class="sr-only">.*?<\/span>/g, ""));

describe("a coin amount in a line", () => {
  it("shows the coin before the amount, and keeps the word for a screen reader", () => {
    const html = coinWords("You beat a rival! [coins]+1,600 coins[/coins] now");
    expect(seen(html)).toBe("You beat a rival! +1,600 now");
    expect(heard(html)).toBe("You beat a rival! +1,600 coins now");
    expect(html.indexOf("<svg")).toBeLessThan(html.indexOf("+1,600"));
  });
  it("takes the word before the amount too", () => {
    const html = coinWords("현상금 획득: [coins]코인 +100[/coins]");
    expect(seen(html)).toBe("현상금 획득: +100");
    expect(heard(html)).toBe("현상금 획득: 코인 +100");
  });
  it("escapes everything else, and never fails on a line's words", () => {
    expect(coinWords('<b onclick="x">hi</b>')).toBe(
      "&lt;b onclick=&quot;x&quot;&gt;hi&lt;/b&gt;",
    );
    expect(coinWords("[coins]<i>none[/coins]")).toBe("&lt;i&gt;none");
  });
  it("is marked once in the same lines of every language, and reads as the plain line", () => {
    const marked = (
      Object.keys(MESSAGES.en) as (keyof typeof MESSAGES.en)[]
    ).filter((key) => /\[\/?coins\]/.test(MESSAGES.en[key]));
    expect(marked.length).toBeGreaterThan(10);
    for (const [id, lines] of Object.entries(MESSAGES))
      for (const key of Object.keys(MESSAGES.en) as typeof marked) {
        const line = lines[key].replace(/\{\w+\}/g, "1,600"),
          html = coinWords(line);
        expect(html.split("<svg").length - 1, `${id} ${key}`).toBe(
          marked.includes(key) ? 1 : 0,
        );
        if (!marked.includes(key)) continue;
        expect(html, `${id} ${key}`).not.toMatch(/\[\/?coins\]/);
        expect(heard(html), `${id} ${key}`).toBe(
          plainCoinWords(line).replace(/&/g, "&amp;").replace(/'/g, "&#39;"),
        );
        // The word is only heard: the coin says it.
        expect(seen(html), `${id} ${key}`).not.toMatch(
          /1,600( coins| xu| monedas| 金币|コイン| ?코인)|코인 \+?1,600/,
        );
      }
  });
});
