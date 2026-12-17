/**
 * The admin panel's Mail section (docs/system-mail.md): write a mail from
 * the team, with an optional gift, to everyone or to one player; see it as
 * players will (the System tab's own row); confirm; then the sent list
 * with how many read and claimed it, and End now.
 *
 * The admin panel (admin-panel.ts) owns the dialog, the tabs and the
 * toast; it hands this section its clicks, typing and forms. Every gift
 * amount is the team's choice: the form starts empty, and the server holds
 * the typo caps (MAIL_LIMITS) and checks the catalog.
 */
import {
  MAIL_LANGS,
  MAIL_LIMITS,
  adminMailSchema,
  mailCatalogSchema,
  sendMailSchema,
  type AdminMail,
  type Mail,
  type MailCatalog,
  type MailGift,
  type MailGiftView,
  type MailLang,
  type MailTranslations,
} from "../../../../packages/shared/src/mail";
import { CHARACTERS } from "../../../../packages/shared/src/characters";
import type { PlayerDirectory } from "../../../../packages/shared/src/accounts";
import { mailRow } from "../chat/mailbox-view";
import { askConfirm } from "../ui/hub-panel";
import { buttonIcon } from "../menu-icons";
import { z } from "zod";

export interface MailSectionHost {
  api(path: string, body?: unknown): Promise<unknown>;
  /** The panel's toast. */
  say(text: string, error?: boolean): void;
  /** Draw the section again from what is loaded. */
  redraw(): void;
  /** Load and draw again (after a send or an end). */
  reload(): Promise<void>;
}

/** How long a mail lasts (MAIL_LIMITS: 1 hour to 60 days). */
export const MAIL_HOURS = [
  { hours: 24, label: "1 day" },
  { hours: 72, label: "3 days" },
  { hours: 168, label: "7 days" },
  { hours: 336, label: "14 days" },
  { hours: 720, label: "30 days" },
  { hours: 1440, label: "60 days" },
] as const;

const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const icon = buttonIcon;
const plural = (n: number, word: string) =>
  `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;
/** The admin panel's open dialog: a confirm shows inside it, or it would
 *  sit under the panel (the top layer). */
const inDialog = () =>
  document.querySelector<HTMLElement>("dialog[open]") ?? document.body;
const championName = (id: string) =>
  (CHARACTERS as Record<string, { name: string } | undefined>)[id]?.name ?? id;

/** Each language's name in the form, in its own words. */
const LANG_NAMES: Record<MailLang, string> = {
  es: "Español",
  vi: "Tiếng Việt",
  "zh-Hans": "简体中文",
  ja: "日本語",
  ko: "한국어",
};
type PreviewLang = "en" | MailLang;

interface Draft {
  title: string;
  body: string;
  /** The team's own words per language (empty: that language reads the
   *  English). */
  translations: Record<MailLang, { title: string; body: string }>;
  coins: string;
  shardChampion: string;
  shards: string;
  items: string[];
  titles: string[];
  audience: "all" | "player";
  player: { id: string; name: string } | null;
  includeNew: boolean;
  hours: number;
}
const emptyDraft = (): Draft => ({
  title: "",
  body: "",
  translations: Object.fromEntries(
    MAIL_LANGS.map((l) => [l, { title: "", body: "" }]),
  ) as Draft["translations"],
  coins: "",
  shardChampion: "",
  shards: "",
  items: [],
  titles: [],
  audience: "all",
  player: null,
  includeNew: false,
  hours: 72,
});
/** A whole number typed in a field, or undefined. */
const count = (text: string) => {
  const n = Number(text.trim());
  return text.trim() && Number.isInteger(n) && n > 0 ? n : undefined;
};

export class AdminMailSection {
  private list: AdminMail[] = [];
  private catalog: MailCatalog | null = null;
  private error = "";
  private draft = emptyDraft();
  /** Players found for "One player" (null: not searched yet). */
  private found: PlayerDirectory["players"] | null = null;
  /** The language the preview shows. */
  private previewLang: PreviewLang = "en";

  constructor(private host: MailSectionHost) {}

  async load() {
    const { api } = this.host;
    await Promise.all([
      api("/api/admin/mail").then(
        (value) => {
          this.list = z.array(adminMailSchema).parse(value);
          this.error = "";
        },
        (error: unknown) => {
          this.list = [];
          this.error =
            error instanceof Error ? error.message : "Mail is unavailable.";
        },
      ),
      this.catalog
        ? null
        : api("/api/admin/mail/catalog").then(
            (value) => (this.catalog = mailCatalogSchema.parse(value)),
            () => (this.catalog = null),
          ),
    ]);
  }

  /** The section's line under its title. */
  sub() {
    const running = this.list.filter(
      (m) => !m.endedAt && Date.parse(m.expiresAt) > Date.now(),
    ).length;
    return running
      ? `${running} running · in every player's System tab`
      : "Notices and gifts in the chat's System tab";
  }

  // ------------------------------------------------------------ the gift

  /** The gift as the server takes it (null: a notice). */
  private gift(): MailGift | null {
    const d = this.draft;
    const gift: MailGift = {};
    const coins = count(d.coins);
    if (coins) gift.coins = coins;
    const shards = count(d.shards);
    if (shards && d.shardChampion)
      gift.shards = { champion: d.shardChampion, amount: shards };
    if (d.items.length) gift.items = d.items;
    if (d.titles.length) gift.titles = d.titles;
    return Object.keys(gift).length ? gift : null;
  }
  /** The translations as the server takes them: only filled languages. */
  private translations(): MailTranslations {
    const out: MailTranslations = {};
    for (const lang of MAIL_LANGS) {
      const t = this.draft.translations[lang];
      if (t.title.trim() || t.body.trim())
        out[lang] = { title: t.title.trim(), body: t.body.trim() };
    }
    return out;
  }
  /** "es, vi" or "English only". */
  private languageWords(translations: Record<string, unknown>) {
    const langs = Object.keys(translations);
    return langs.length
      ? `English + ${langs.map((l) => LANG_NAMES[l as MailLang] ?? l).join(", ")}`
      : "English only (every language reads it)";
  }

  /** The gift with names, as a player's row shows it. */
  private giftView(gift: MailGift | null): MailGiftView | null {
    if (!gift) return null;
    const items = this.catalog?.items ?? [];
    const titles = this.catalog?.titles ?? [];
    return {
      coins: gift.coins,
      shards: gift.shards,
      items: gift.items?.map((id) => ({
        id,
        name: items.find((i) => i.id === id)?.name ?? id,
      })),
      titles: gift.titles?.map((id) => ({
        id,
        name: titles.find((t) => t.id === id)?.name ?? id,
      })),
    };
  }
  /** The gift in words for the confirm and the list. */
  private giftWords(view: MailGiftView | null) {
    if (!view) return "No gift (a notice)";
    const parts: string[] = [];
    if (view.coins) parts.push(plural(view.coins, "coin"));
    if (view.shards)
      parts.push(
        `${plural(view.shards.amount, "Void Shard")} for ${championName(view.shards.champion)}`,
      );
    for (const i of view.items ?? []) parts.push(i.name);
    for (const t of view.titles ?? []) parts.push(`the title ${t.name}`);
    return parts.join(", ");
  }

  // ---------------------------------------------------------------- body

  body() {
    return `${this.form()}${this.sentList()}`;
  }

  private form() {
    const d = this.draft;
    const c = this.catalog;
    const audience = (["all", "player"] as const)
      .map(
        (a) =>
          `<button type="button" class="${d.audience === a ? "active" : ""}" data-act="mail-audience" data-audience="${a}" aria-pressed="${d.audience === a}">${a === "all" ? "Everyone" : "One player"}</button>`,
      )
      .join("");
    const who =
      d.audience === "all"
        ? `<label class="adm-check"><input type="checkbox" name="includeNew"${d.includeNew ? " checked" : ""}><span><b>Also accounts made later</b><small>Off: only the accounts that exist when it is sent (a maintenance gift). On: new accounts get it too, until it expires.</small></span></label>`
        : this.playerPicker();
    const champions = (c?.champions ?? [])
      .map(
        (id) =>
          `<option value="${escape(id)}"${id === d.shardChampion ? " selected" : ""}>${escape(championName(id))}</option>`,
      )
      .join("");
    const picked = (ids: string[], kind: "item" | "title") =>
      ids
        .map((id) => {
          const name =
            kind === "item"
              ? (c?.items.find((i) => i.id === id)?.name ?? id)
              : (c?.titles.find((t) => t.id === id)?.name ?? id);
          return `<span class="adm-mail-picked">${escape(name)}<button type="button" data-act="mail-unpick" data-kind="${kind}" data-id="${escape(id)}" aria-label="Remove ${escape(name)}">×</button></span>`;
        })
        .join("");
    const itemOptions = (c?.items ?? [])
      .filter((i) => !d.items.includes(i.id))
      .map(
        (i) =>
          `<option value="${escape(i.id)}">${escape(i.name)} · ${escape(i.kind === "bundle" ? "bundle" : (i.slot ?? i.kind))}${i.active ? "" : " (not for sale)"}</option>`,
      )
      .join("");
    const titleOptions = (c?.titles ?? [])
      .filter((t) => !d.titles.includes(t.id))
      .map((t) => `<option value="${t.id}">${escape(t.name)}</option>`)
      .join("");
    const gift = `<fieldset class="adm-mail-gift"><legend>Gift <small>optional · the team's choice, no defaults</small></legend><div class="adm-mail-grid"><label><span>Coins</span><input name="coins" type="number" inputmode="numeric" min="1" max="${MAIL_LIMITS.coinsMax}" step="1" placeholder="None" value="${escape(d.coins)}"></label><label><span>Void Shards</span><input name="shards" type="number" inputmode="numeric" min="1" max="${MAIL_LIMITS.shardsMax}" step="1" placeholder="None" value="${escape(d.shards)}"></label><label><span>For champion</span><select name="shardChampion"><option value="">Choose…</option>${champions}</select></label></div><div class="adm-mail-picks"><select data-act="mail-pick-item" aria-label="Add an item"><option value="">+ Add item…</option>${itemOptions}</select>${picked(d.items, "item")}</div><div class="adm-mail-picks"><select data-act="mail-pick-title" aria-label="Add a title"><option value="">+ Add title…</option>${titleOptions}</select>${picked(d.titles, "title")}</div><small class="adm-mail-caps">At most ${MAIL_LIMITS.coinsMax.toLocaleString()} coins and ${MAIL_LIMITS.shardsMax} Void Shards a mail (a typo guard): send two mails for more. An item or title a player already has stays as it is.</small></fieldset>`;
    return `<form class="adm-panel adm-mail" data-form="mail"><label class="adm-field-block"><span>Title</span><input name="title" maxlength="${MAIL_LIMITS.titleMax}" required placeholder="e.g. Sorry for the wait!" value="${escape(d.title)}" autocomplete="off"><small data-mail-count="title">${d.title.length} / ${MAIL_LIMITS.titleMax}</small></label><label class="adm-field-block"><span>Message</span><textarea name="body" rows="3" maxlength="${MAIL_LIMITS.bodyMax}" required placeholder="What happened, and what this is for. Shown as written.">${escape(d.body)}</textarea><small data-mail-count="body">${d.body.length} / ${MAIL_LIMITS.bodyMax}</small></label>${this.translationFields()}${gift}<div class="adm-announce-row"><div class="adm-chips" role="group" aria-label="Send to">${audience}</div><label class="adm-hours"><span>Claim within</span><select name="hours" aria-label="Claim within">${MAIL_HOURS.map((h) => `<option value="${h.hours}"${h.hours === d.hours ? " selected" : ""}>${h.label}</option>`).join("")}</select></label></div>${who}<div class="adm-mail-preview"><span class="adm-mail-preview-label">Players see</span><div class="adm-chips adm-mail-langs" role="group" aria-label="Preview language">${(["en", ...MAIL_LANGS] as PreviewLang[]).map((l) => `<button type="button" class="${this.previewLang === l ? "active" : ""}" data-act="mail-preview-lang" data-lang="${l}" aria-pressed="${this.previewLang === l}">${l === "en" ? "English" : LANG_NAMES[l]}</button>`).join("")}</div><ol class="adm-mail-row" data-mail-preview></ol></div><div class="adm-actions"><button class="adm-btn adm-btn-primary">${icon("send")}<span>Review &amp; send</span></button><button type="button" class="adm-btn" data-act="mail-clear">Clear</button></div></form>`;
  }

  /** The team's own words in the other five languages, folded away. */
  private translationFields() {
    const d = this.draft;
    const filled = MAIL_LANGS.filter(
      (l) => d.translations[l].title.trim() || d.translations[l].body.trim(),
    ).length;
    const rows = MAIL_LANGS.map((l) => {
      const t = d.translations[l];
      return `<fieldset class="adm-mail-lang" lang="${l}"><legend>${LANG_NAMES[l]}</legend><input name="title-${l}" maxlength="${MAIL_LIMITS.titleMax}" placeholder="Title (empty: English)" value="${escape(t.title)}" autocomplete="off" aria-label="Title, ${LANG_NAMES[l]}"><textarea name="body-${l}" rows="2" maxlength="${MAIL_LIMITS.bodyMax}" placeholder="Message (empty: English)" aria-label="Message, ${LANG_NAMES[l]}">${escape(t.body)}</textarea></fieldset>`;
    }).join("");
    return `<details class="adm-mail-langs-fold"${filled ? " open" : ""}><summary>Translations <small>optional · ${filled ? `${filled} of ${MAIL_LANGS.length} written` : "players in other languages read the English"}</small></summary>${rows}</details>`;
  }

  private playerPicker() {
    const d = this.draft;
    const chosen = d.player
      ? `<p class="adm-mail-to">To <b>${escape(d.player.name)}</b> <button type="button" class="adm-link" data-act="mail-unplayer">Change</button></p>`
      : "";
    const results =
      !d.player && this.found
        ? this.found.length
          ? `<ul class="adm-mini-list">${this.found
              .slice(0, 8)
              .map(
                (p) =>
                  `<li><button type="button" data-act="mail-player" data-id="${p.id}" data-name="${escape(p.displayName)}"><span class="adm-mini-text"><strong>${escape(p.displayName)}</strong></span><small>${p.id.slice(0, 8)}</small></button></li>`,
              )
              .join("")}</ul>`
          : `<p class="adm-sub">No player found.</p>`
        : "";
    return (
      chosen ||
      `<div class="adm-mail-find"><span class="adm-search-box">${buttonIcon("search")}<input name="find" placeholder="Name or player ID" aria-label="Find a player" autocomplete="off" enterkeyhint="search"></span><button type="button" class="adm-btn" data-act="mail-find">Find</button></div>${results}`
    );
  }

  private sentList() {
    if (this.error)
      return `<p class="admin-notice adm-notice">${icon("info")}<span>${escape(this.error)}</span></p>`;
    if (!this.list.length)
      return `<div class="adm-empty">${icon("mail")}<p>No mail sent yet.</p></div>`;
    const now = Date.now();
    return `<div class="adm-list">${this.list
      .map((m) => {
        const running = !m.endedAt && Date.parse(m.expiresAt) > now;
        const to =
          m.audience === "player"
            ? `To ${escape(m.player ?? "a deleted player")}`
            : m.includeNew
              ? "Everyone, new accounts too"
              : "Everyone then";
        const by = m.by ? escape(m.by) : m.ref ? "Game server" : "Admin";
        return `<article class="adm-panel adm-sent${running ? "" : " is-ended"}" data-mail-sent="${m.id}"><header><span class="adm-tone tone-event">${to}</span><small>${by} · ${new Date(m.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</small><span class="${running ? "adm-running" : "adm-done-tag"}">${running ? "Running" : m.endedAt ? "Ended" : "Expired"}</span></header><p><b>${escape(m.title)}</b></p><p class="adm-sub">${escape(this.languageWords(m.translations))}</p><p class="adm-mail-gift-line">${escape(this.giftWords(m.gift))}</p><p class="adm-sub">Reaches ${plural(m.reach, "account")} · ${m.read.toLocaleString()} read · ${m.claimed.toLocaleString()} claimed</p>${running ? `<div class="adm-actions"><button type="button" class="adm-btn adm-btn-danger" data-act="mail-end" data-id="${m.id}">${icon("cancel")}<span>End now</span></button></div>` : ""}</article>`;
      })
      .join("")}</div>`;
  }

  /** The preview: the System tab's own row, from the draft. */
  afterDraw() {
    const preview = document.querySelector<HTMLElement>(
      "#adm-root [data-mail-preview]",
    );
    if (!preview) return;
    const d = this.draft;
    const now = Date.now();
    const sample: Mail = {
      id: 1,
      title: d.title.trim() || "Your title",
      body: d.body.trim() || "Your message",
      translations: this.translations(),
      gift: this.giftView(this.gift()),
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + d.hours * 3_600_000).toISOString(),
      ended: false,
      read: false,
      claimedAt: null,
      given: null,
    };
    const row = mailRow(sample, now, true, this.previewLang);
    // A picture of the row, not a control.
    row.querySelectorAll("button").forEach((b) => (b.tabIndex = -1));
    preview.replaceChildren(row);
  }

  // ------------------------------------------------------------ events

  /** Typing in the form: keep the draft and the preview current. */
  input(field: Element): boolean {
    const form = field.closest<HTMLFormElement>('form[data-form="mail"]');
    if (!form) return false;
    if ((field as HTMLInputElement).name === "find") return true;
    this.read(form);
    for (const key of ["title", "body"] as const) {
      const counter = form.querySelector(`[data-mail-count="${key}"]`);
      if (counter)
        counter.textContent = `${this.draft[key].length} / ${key === "title" ? MAIL_LIMITS.titleMax : MAIL_LIMITS.bodyMax}`;
    }
    this.afterDraw();
    return true;
  }
  private read(form: HTMLFormElement) {
    const f = new FormData(form);
    const d = this.draft;
    d.title = String(f.get("title") ?? "");
    d.body = String(f.get("body") ?? "");
    d.coins = String(f.get("coins") ?? "");
    d.shards = String(f.get("shards") ?? "");
    d.shardChampion = String(f.get("shardChampion") ?? "");
    d.hours = Number(f.get("hours")) || d.hours;
    for (const lang of MAIL_LANGS)
      d.translations[lang] = {
        title: String(f.get(`title-${lang}`) ?? ""),
        body: String(f.get(`body-${lang}`) ?? ""),
      };
    if (d.audience === "all") d.includeNew = f.get("includeNew") === "on";
  }

  /** A select changed (the item and title pickers). */
  change(select: HTMLSelectElement): boolean {
    const form = select.closest<HTMLFormElement>('form[data-form="mail"]');
    if (!form) return false;
    this.read(form);
    const act = select.dataset.act;
    if (act === "mail-pick-item" && select.value)
      this.draft.items = [...this.draft.items, select.value].slice(
        0,
        MAIL_LIMITS.itemsMax,
      );
    else if (act === "mail-pick-title" && select.value)
      this.draft.titles = [...this.draft.titles, select.value].slice(
        0,
        MAIL_LIMITS.titlesMax,
      );
    else {
      this.afterDraw();
      return true;
    }
    this.host.redraw();
    return true;
  }

  /** A button with data-act="mail-…". */
  async click(act: string, button: HTMLButtonElement) {
    const form = button.closest<HTMLFormElement>('form[data-form="mail"]');
    if (form) this.read(form);
    const d = this.draft;
    switch (act) {
      case "mail-audience":
        d.audience = button.dataset.audience === "player" ? "player" : "all";
        if (d.audience === "player") d.includeNew = false;
        return this.host.redraw();
      case "mail-unpick": {
        const id = button.dataset.id!;
        if (button.dataset.kind === "item")
          d.items = d.items.filter((x) => x !== id);
        else d.titles = d.titles.filter((x) => x !== id);
        return this.host.redraw();
      }
      case "mail-find": {
        const search =
          form?.querySelector<HTMLInputElement>('input[name="find"]')?.value ??
          "";
        if (!search.trim()) return;
        button.disabled = true;
        try {
          const dir = (await this.host.api(
            `/api/admin/players?search=${encodeURIComponent(search.trim())}&offset=0&sort=new`,
          )) as PlayerDirectory;
          this.found = dir.players;
        } catch (error) {
          this.host.say(
            error instanceof Error ? error.message : "Search failed.",
            true,
          );
        }
        return this.host.redraw();
      }
      case "mail-player":
        d.player = { id: button.dataset.id!, name: button.dataset.name ?? "" };
        this.found = null;
        return this.host.redraw();
      case "mail-unplayer":
        d.player = null;
        return this.host.redraw();
      case "mail-preview-lang":
        this.previewLang = (button.dataset.lang ?? "en") as PreviewLang;
        return this.host.redraw();
      case "mail-clear":
        this.draft = emptyDraft();
        this.found = null;
        return this.host.redraw();
      case "mail-end": {
        const id = Number(button.dataset.id);
        const mail = this.list.find((m) => m.id === id);
        const sure = await askConfirm(
          {
            kicker: "End mail",
            title: mail?.title ?? "This mail",
            lines: [
              ["Claimed so far", mail ? mail.claimed.toLocaleString() : "?"],
              ["After this", "Unclaimed gifts can't be claimed"],
            ],
            confirm: "End now",
            confirmIcon: "cancel",
            danger: true,
          },
          inDialog(),
        );
        if (!sure) return;
        button.disabled = true;
        try {
          await this.host.api("/api/admin/mail/end", { id });
          await this.host.reload();
          this.host.say("Mail ended. Its gift can't be claimed any more.");
        } catch (error) {
          this.host.say(
            error instanceof Error ? error.message : "Request failed.",
            true,
          );
          if (button.isConnected) button.disabled = false;
        }
        return;
      }
    }
  }

  /** "Review & send": check, confirm, send. */
  async submit(form: HTMLFormElement) {
    // Enter in the player search finds, it doesn't send.
    const find = form.querySelector<HTMLButtonElement>(
      '[data-act="mail-find"]',
    );
    if (find && document.activeElement?.getAttribute("name") === "find")
      return this.click("mail-find", find);
    this.read(form);
    const d = this.draft;
    const request = sendMailSchema.safeParse({
      title: d.title,
      body: d.body,
      gift: this.gift(),
      audience: d.audience,
      playerId: d.audience === "player" ? (d.player?.id ?? null) : null,
      includeNew: d.audience === "all" && d.includeNew,
      translations: this.translations(),
      hours: d.hours,
    });
    if (!request.success) {
      const issue = request.error.issues[0];
      return this.host.say(
        `${issue.path.join(".") || "Mail"}: ${issue.message}`,
        true,
      );
    }
    if (
      (count(d.shards) && !d.shardChampion) ||
      (d.shards.trim() && !count(d.shards))
    )
      return this.host.say(
        "Void Shards need a whole number and a champion.",
        true,
      );
    if (d.coins.trim() && !count(d.coins))
      return this.host.say("Coins must be a whole number.", true);
    const everyone = d.audience === "all";
    const hours =
      MAIL_HOURS.find((h) => h.hours === d.hours)?.label ?? `${d.hours} hours`;
    const sure = await askConfirm(
      {
        kicker: everyone ? "Send to every player" : "Send to one player",
        title: request.data.title,
        lines: [
          [
            "To",
            escape(
              everyone
                ? d.includeNew
                  ? "Every account, and accounts made before it expires"
                  : "Every account that exists now"
                : (d.player?.name ?? ""),
            ),
          ],
          ["Gift", escape(this.giftWords(this.giftView(request.data.gift)))],
          ["Claim within", escape(hours)],
          ["Languages", escape(this.languageWords(request.data.translations))],
        ],
        extra: `<p class="adm-mail-confirm-note">${everyone ? "It can't be unsent: End now stops new claims, but gifts already claimed stay claimed." : "It can't be unsent: End now stops the claim."}</p>`,
        confirm: "Send",
        confirmIcon: "send",
        danger: everyone,
      },
      inDialog(),
    );
    if (!sure) return;
    const button = form.querySelector<HTMLButtonElement>(
      "button:not([type=button])",
    );
    if (button) button.disabled = true;
    try {
      const sent = adminMailSchema
        .pick({ id: true, reach: true })
        .parse(await this.host.api("/api/admin/mail", request.data));
      this.draft = emptyDraft();
      this.found = null;
      await this.host.reload();
      this.host.say(`Sent. It reaches ${plural(sent.reach, "account")}.`);
    } catch (error) {
      this.host.say(
        error instanceof Error ? error.message : "Sending failed.",
        true,
      );
      if (button?.isConnected) button.disabled = false;
    }
  }
}
