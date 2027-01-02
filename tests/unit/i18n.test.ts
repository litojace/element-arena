import { beforeEach, describe, expect, it, vi } from "vitest";

// The game's languages (apps/client/src/i18n, docs/localization.md): every
// language has every line, with the same {params}; lines are plain text,
// safe in HTML; none is rude; the device, then the choice, picks the
// language, and <html lang> follows it.

const store = new Map<string, string>();
const root = { lang: "" };
let search = "";
let events: string[] = [];
beforeEach(() => {
  store.clear();
  root.lang = "";
  search = "";
  events = [];
  vi.resetModules();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
  vi.stubGlobal("document", {
    documentElement: root,
    dispatchEvent: (e: Event) => void events.push(e.type),
  });
  vi.stubGlobal("location", {
    get search() {
      return search;
    },
  });
  vi.stubGlobal("navigator", { languages: ["ko-KR"], language: "ko-KR" });
});
// As the game starts (boot.ts): the module, then the player's language.
const load = async () => {
  const m = await import("../../apps/client/src/i18n");
  await m.languageReady();
  return m;
};
const loadAll = () => import("../../apps/client/src/i18n/all");

const params = (line: string) =>
  [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("the language files", () => {
  it("have every English line, and only those, with the same {params}", async () => {
    const { MESSAGES } = await loadAll();
    const en = MESSAGES.en;
    for (const [id, lines] of Object.entries(MESSAGES)) {
      expect(Object.keys(lines).sort(), id).toEqual(Object.keys(en).sort());
      for (const [key, line] of Object.entries(lines)) {
        expect(line.trim(), `${id} ${key} is empty`).not.toBe("");
        expect(params(line), `${id} ${key}'s {params}`).toEqual(
          params(en[key as keyof typeof en]),
        );
      }
    }
  });

  it("keep each key in one area of the game", async () => {
    const { AREA_KEYS } = await loadAll();
    const all = AREA_KEYS.flat();
    expect(all.filter((k, i) => all.indexOf(k) !== i)).toEqual([]);
  });

  it("are plain text, safe to put in HTML as they are", async () => {
    const { MESSAGES } = await loadAll();
    for (const [id, lines] of Object.entries(MESSAGES))
      for (const [key, line] of Object.entries(lines))
        // No tag, no quote that could end an attribute, no character
        // reference ("& " alone is fine in HTML).
        expect(line, `${id} ${key}`).not.toMatch(/[<>"]|&[#A-Za-z]/);
  });

  it("are never rude", async () => {
    // Cute and funny, never a swear word (owner, 3 Dec 2026). Latin
    // scripts match whole words ("computadora" is fine); the others match
    // the word itself (Chinese 操作, "controls", is fine: only its oaths).
    const words: Record<string, RegExp> = {
      en: /\b(fuck\w*|shit\w*|bitch\w*|damn\w*|ass|asshole|crap|wtf|stfu)\b/i,
      vi: /(^|[^\p{L}])(đéo|địt|đụ|đm|đmm|vcl|vkl|vl|cặc|lồn|buồi|chó má|mẹ mày)(?![\p{L}])/iu,
      es: /\b(mierda|puta\w*|put[oa]|pendej\w*|cabr[oó]n\w*|ching\w*|verga|joder|jodid\w*|coño|culero|carajo|mamada)\b/i,
      "zh-Hans": /(卧槽|我操|操你|妈的|他妈|傻逼|煞笔|牛逼|屌|靠北|滚蛋)/,
      ja: /(クソ|くそ|糞|死ね|ファック|ぶっ殺|殺すぞ|うざ)/,
      ko: /(씨발|시발|ㅅㅂ|ㅆㅂ|개새끼|병신|ㅂㅅ|존나|ㅈㄴ|좆|닥쳐|꺼져)/,
    };
    const { MESSAGES } = await loadAll();
    for (const [id, lines] of Object.entries(MESSAGES))
      for (const [key, line] of Object.entries(lines))
        expect(line, `${id} ${key}`).not.toMatch(words[id]);
  });
});

describe("choosing a language", () => {
  it("follows the device's language on the first visit", async () => {
    const m = await load();
    expect(m.locale()).toBe("ko");
    expect(root.lang).toBe("ko");
    expect(m.t("settings.title")).toBe("설정");
    // Not kept: a later change of the device's language still counts.
    expect(store.has("ea-locale")).toBe(false);
  });

  it("is English on a device in a language it doesn't have", async () => {
    vi.stubGlobal("navigator", { languages: ["de-DE"], language: "de-DE" });
    const m = await load();
    expect(m.locale()).toBe("en");
    expect(root.lang).toBe("en");
    expect(m.t("settings.title")).toBe("Settings");
  });

  it("keeps a player's choice over the device's language", async () => {
    store.set("ea-locale", "es");
    expect((await load()).locale()).toBe("es");
  });

  it("?lang= picks the language and keeps it", async () => {
    search = "?lang=vi";
    const m = await load();
    expect(m.locale()).toBe("vi");
    expect(root.lang).toBe("vi");
    expect(store.get("ea-locale")).toBe("vi");
    expect(m.t("settings.title")).toBe("Cài đặt");
    // The next visit, without it.
    search = "";
    vi.resetModules();
    expect((await load()).locale()).toBe("vi");
  });

  it("ignores a ?lang= it doesn't have", async () => {
    search = "?lang=fr";
    const m = await load();
    expect(m.locale()).toBe("ko");
    expect(store.has("ea-locale")).toBe(false);
  });

  it("switches now, keeps it and tells open screens", async () => {
    search = "?lang=en";
    const m = await load();
    expect(await m.setLocale("ja")).toBe(true);
    expect(m.locale()).toBe("ja");
    expect(root.lang).toBe("ja");
    expect(store.get("ea-locale")).toBe("ja");
    expect(events).toEqual(["ea-locale-change"]);
    expect(m.t("settings.title")).toBe("設定");
  });

  it("changes and keeps nothing when a picked language can't load", async () => {
    vi.doMock("../../apps/client/src/i18n/locales/vi", () => {
      throw new Error("offline");
    });
    const m = await load();
    expect(await m.setLocale("vi")).toBe(false);
    expect(m.locale()).toBe("ko");
    expect(store.has("ea-locale")).toBe(false);
    expect(events).toEqual([]);
    vi.doUnmock("../../apps/client/src/i18n/locales/vi");
  });

  it("plays in English this visit when a language's script can't load", async () => {
    vi.doMock("../../apps/client/src/i18n/locales/vi", () => {
      throw new Error("offline");
    });
    search = "?lang=vi";
    const m = await load();
    expect(m.locale()).toBe("en");
    expect(root.lang).toBe("en");
    expect(m.t("settings.title")).toBe("Settings");
    // The choice stays, for the next visit.
    expect(store.get("ea-locale")).toBe("vi");
    vi.doUnmock("../../apps/client/src/i18n/locales/vi");
  });

  it("fills {params}", async () => {
    search = "?lang=es";
    const m = await load();
    expect(m.t("skills.slot", { n: 2, seconds: 8 })).toBe(
      "Habilidad 2 · 8 s de enfriamiento",
    );
    await m.setLocale("ko");
    expect(m.t("skills.title", { name: "Pyranda" })).toBe("Pyranda의 스킬");
  });

  it("translated() gives a data line by id, else the data's English", async () => {
    search = "?lang=ja";
    const m = await load();
    expect(m.translated("settings.title", "Settings")).toBe("設定");
    expect(m.translated("missions.nope", "Win {n} matches", { n: 3 })).toBe(
      "Win 3 matches",
    );
  });

  it("matches the device's language to the closest one it has", async () => {
    const { deviceLocale } = await load();
    expect(deviceLocale(["vi-VN"])).toBe("vi");
    expect(deviceLocale(["es-MX", "en-US"])).toBe("es");
    expect(deviceLocale(["zh-CN"])).toBe("zh-Hans");
    expect(deviceLocale(["zh-Hans-US"])).toBe("zh-Hans");
    // Traditional Chinese readers aren't handed Simplified.
    expect(deviceLocale(["zh-TW", "ja-JP"])).toBe("ja");
    expect(deviceLocale(["zh-Hant-HK"])).toBe("en");
    expect(deviceLocale(["fr-FR", "ko-KR"])).toBe("ko");
    expect(deviceLocale(["de-DE"])).toBe("en");
    expect(deviceLocale([])).toBe("en");
  });
});
