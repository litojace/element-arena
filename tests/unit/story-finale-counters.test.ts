import { expect, it } from "vitest";
import ja from "../../apps/client/src/i18n/areas/story/finale-ja";
import ko from "../../apps/client/src/i18n/areas/story/finale-ko";
import zhHans from "../../apps/client/src/i18n/areas/story/finale-zh-Hans";
import { piecesOf } from "../../apps/client/src/story/comic/bubbles/line-breaks";

/**
 * A number and what it counts stay on one line of a bubble: Terradon's
 * "a hundred years" was parted in Korean (백 / 년 전이네), 27 Dec 2026.
 */
const LANGUAGES = {
  ko: {
    lines: ko,
    ends: /(?:^|[\s…])(?:한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|백|몇|첫)\s$/u,
    counts: /^(?:년|주|번|음씩|자리|박자|판)/u,
  },
  ja: {
    lines: ja,
    ends: /[\d一二三四五六七八九十百千何]$/u,
    counts: /^(?:年|人|回|本|音|拍|度|号|つ)/u,
  },
  "zh-Hans": {
    lines: zhHans,
    ends: /[\d一二三四五六七八九十百千几两]$/u,
    counts: /^(?:年|个|只|次|种|道|拍|场|把|座|颗|号|条)/u,
  },
};

for (const [locale, { lines, ends, counts }] of Object.entries(LANGUAGES))
  it(`keeps each number of the finale with its counter in ${locale}`, () => {
    // (Its own title is a heading, never a bubble's.)
    const parted = Object.entries(lines)
      .filter(([key]) => key.startsWith("story.finale.") && !/title$/.test(key))
      .filter(([, line]) =>
        piecesOf(line, locale).some(
          (piece, i, all) => ends.test(piece) && counts.test(all[i + 1] ?? ""),
        ),
      )
      .map(([key, line]) => `${key}: ${line}`);
    expect(parted).toEqual([]);
  });
