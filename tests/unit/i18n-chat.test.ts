import { afterEach, describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { useLanguage, type Messages } from "../../apps/client/src/i18n";
import { quickLine, refusalLine } from "../../apps/client/src/chat/quick-line";
import {
  CHAT_CALLS,
  CHAT_EMOTES,
  CHAT_PHRASES,
  quickRefusal,
  typingRefusal,
  type ChatContext,
  type ChatQuick,
} from "../../packages/shared/src/chat";
import {
  CHAT_NO_CONTACT,
  CHAT_NO_LINKS,
  filterChat,
} from "../../packages/shared/src/chat-filter";

// Chat in six languages (i18n/areas/chat/). Quick chat travels as an id
// and is translated as it is shown, so each player reads a preset in their
// own language; the shared rules word their refusals in English, and the
// drawer finds them by those words. So each English line here must still be
// the data's own words, and every quick line must have its key.
const en = MESSAGES.en as Record<string, string>;
const keys = (prefix: string) =>
  Object.keys(en).filter((k) => k.startsWith(prefix));

afterEach(() => useLanguage(MESSAGES.en as Messages));

describe("chat lines follow the shared data", () => {
  it("has every quick phrase and call, word for word", () => {
    const lines = { ...CHAT_PHRASES, ...CHAT_CALLS };
    expect(keys("chat.quick.").sort()).toEqual(
      Object.keys(lines)
        .map((id) => `chat.quick.${id}`)
        .sort(),
    );
    for (const [id, text] of Object.entries(lines))
      expect(en[`chat.quick.${id}`]).toBe(text);
  });

  it("has every refusal the shared rules give", () => {
    const said = new Set<string>();
    for (const mode of ["free", "quick", "off"] as const)
      for (const guest of [false, true])
        for (const inBattle of [false, true])
          for (const channel of [
            "party",
            "team",
            "room",
            "place",
            "friend",
          ] as const) {
            const c: ChatContext = { mode, guest, inBattle, channel };
            const typing = typingRefusal(c);
            if (typing) said.add(typing);
            for (const id of ["gg", "attack"] as ChatQuick[]) {
              const quick = quickRefusal(c, id);
              if (quick) said.add(quick);
            }
          }
    const refusals = keys("chat.refusal.").map((k) => en[k]);
    expect([...said].sort()).toEqual(refusals.sort());
  });

  it("has the chat filter's refusals", () => {
    expect(en["chat.filter.links"]).toBe(CHAT_NO_LINKS);
    expect(en["chat.filter.contact"]).toBe(CHAT_NO_CONTACT);
    const empty = filterChat("   ");
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(en["chat.filter.empty"]).toBe(empty.error);
  });

  it("shows a quick line in the reader's language, emotes as they are", () => {
    useLanguage(MESSAGES.vi as Messages);
    expect(quickLine("gg" as ChatQuick)).toBe(MESSAGES.vi["chat.quick.gg"]);
    expect(quickLine("attack" as ChatQuick)).toBe(
      MESSAGES.vi["chat.quick.attack"],
    );
    for (const [id, emoji] of Object.entries(CHAT_EMOTES))
      expect(quickLine(id as ChatQuick)).toBe(emoji);
  });

  it("translates the shared refusals and passes anything else through", () => {
    useLanguage(MESSAGES.es as Messages);
    expect(refusalLine(CHAT_NO_LINKS)).toBe(MESSAGES.es["chat.filter.links"]);
    expect(refusalLine("Calls are for battles.")).toBe(
      MESSAGES.es["chat.refusal.calls"],
    );
    expect(refusalLine("Something the server said.")).toBe(
      "Something the server said.",
    );
  });
});
