import { describe, expect, it } from "vitest";
import {
  giftIsEmpty,
  mailSchema,
  mailText,
  mailState,
  mailUnseen,
  sendMailSchema,
  type Mail,
} from "../../packages/shared/src/mail";
import { createMailbox } from "../../apps/client/src/chat/mailbox";

// System mail's shared rules and the client's store (docs/system-mail.md).
const NOW = Date.parse("2026-12-17T03:00:00Z");
const mail = (over: Partial<Mail> = {}): Mail => ({
  id: 1,
  title: "Sorry for the wait!",
  body: "Maintenance ran long.",
  gift: { coins: 500 },
  createdAt: "2026-12-16T03:00:00Z",
  expiresAt: "2026-12-20T03:00:00Z",
  ended: false,
  read: false,
  claimedAt: null,
  given: null,
  translations: {},
  ...over,
});

describe("mailState", () => {
  it("says what a mail waits for", () => {
    expect(mailState(mail(), NOW)).toBe("claimable");
    expect(mailState(mail({ gift: null }), NOW)).toBe("notice");
    expect(mailState(mail({ claimedAt: "2026-12-16T05:00:00Z" }), NOW)).toBe(
      "claimed",
    );
    expect(mailState(mail({ ended: true }), NOW)).toBe("expired");
    expect(mailState(mail({ expiresAt: "2026-12-17T03:00:00Z" }), NOW)).toBe(
      "expired",
    );
    // Claimed stays claimed after it expires.
    expect(
      mailState(mail({ claimedAt: "2026-12-16T05:00:00Z", ended: true }), NOW),
    ).toBe("claimed");
  });

  it("counts unread mail and gifts still waiting, each once", () => {
    expect(
      mailUnseen(
        [
          mail({ id: 1 }), // unread and a gift: 1
          mail({ id: 2, read: true }), // read, gift waits: 1
          mail({ id: 3, gift: null }), // unread notice: 1
          mail({ id: 4, gift: null, read: true }), // read notice: 0
          mail({ id: 5, claimedAt: "2026-12-16T05:00:00Z" }), // done: 0
          mail({ id: 6, ended: true }), // gone: 0
        ],
        NOW,
      ),
    ).toBe(3);
  });

  it("treats a gift with no parts as none", () => {
    expect(giftIsEmpty(null)).toBe(true);
    expect(giftIsEmpty({})).toBe(true);
    expect(giftIsEmpty({ items: [] })).toBe(true);
    expect(giftIsEmpty({ coins: 1 })).toBe(false);
  });
});

describe("mailText", () => {
  it("shows the player's language, or the English", () => {
    const m = mail({
      translations: { vi: { title: "Xin lỗi!", body: "Cảm ơn." } },
    });
    expect(mailText(m, "vi")).toEqual({ title: "Xin lỗi!", body: "Cảm ơn." });
    expect(mailText(m, "es")).toEqual({
      title: "Sorry for the wait!",
      body: "Maintenance ran long.",
    });
    expect(mailText(m, "en").title).toBe("Sorry for the wait!");
  });

  it("keeps the English where translations are unknown, both ways", () => {
    // An older answer with no translations: parsed, and read in English.
    const old: Record<string, unknown> = { ...mail() };
    delete old.translations;
    const parsed = mailSchema.parse(old);
    expect(parsed.translations).toEqual({});
    expect(mailText(parsed, "vi").title).toBe("Sorry for the wait!");
    // An older app reads only title and body: always the English.
    const sent = mailSchema.parse(
      mail({ translations: { vi: { title: "Xin lỗi!", body: "Cảm ơn." } } }),
    );
    expect([sent.title, sent.body]).toEqual([
      "Sorry for the wait!",
      "Maintenance ran long.",
    ]);
  });
});

describe("sendMailSchema", () => {
  const base = {
    title: "Sorry!",
    body: "Here you go.",
    gift: null,
    audience: "all",
    playerId: null,
    hours: 24,
  };
  it("defaults 'everyone' to the accounts that exist now", () => {
    expect(sendMailSchema.parse(base).includeNew).toBe(false);
  });
  it("caps a mail's coins and shards (a typo guard)", () => {
    expect(
      sendMailSchema.safeParse({ ...base, gift: { coins: 50_000 } }).success,
    ).toBe(true);
    expect(
      sendMailSchema.safeParse({ ...base, gift: { coins: 50_001 } }).success,
    ).toBe(false);
    expect(
      sendMailSchema.safeParse({
        ...base,
        gift: { shards: { champion: "pangrove", amount: 501 } },
      }).success,
    ).toBe(false);
  });
});

describe("createMailbox", () => {
  it("keeps read and claimed as the server says, and drops a load after sign-out", async () => {
    const reads: number[][] = [];
    let answer: (v: unknown) => void = () => {};
    const box = createMailbox({
      list: () => new Promise((resolve) => (answer = resolve)),
      read: async (ids) => reads.push(ids),
      claim: async () => ({
        coins: 500,
        shards: null,
        items: [],
        titles: [],
        alreadyOwned: [],
      }),
    });
    let changes = 0;
    box.onChange(() => changes++);
    const loading = box.load();
    answer({ now: "2026-12-17T03:00:00Z", mail: [mail(), mail({ id: 2 })] });
    await loading;
    expect(box.mail()?.length).toBe(2);
    expect(box.unseen()).toBe(2);
    box.markRead([1, 2]);
    box.markRead([1, 2]); // Already read: nothing sent again.
    expect(reads).toEqual([[1, 2]]);
    const given = await box.claim(1);
    expect(given.coins).toBe(500);
    expect(box.mail()?.find((m) => m.id === 1)?.given?.coins).toBe(500);
    expect(box.unseen()).toBe(1);
    // Signed out while a load is on its way: its answer is not kept.
    const late = box.load();
    box.clear();
    answer({ now: "2026-12-17T03:00:00Z", mail: [mail()] });
    await late;
    expect(box.mail()).toBeNull();
    expect(changes).toBeGreaterThan(0);
  });
});
