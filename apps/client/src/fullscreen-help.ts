import { t } from "./i18n";
import { iconLabel } from "./menu-icons";
export type FullscreenPlatform = "iphone" | "ipad" | "android" | "desktop";
/** Rough platform guess for the instructions (iPadOS reports as a Mac with touch). */
export function fullscreenPlatform(
  userAgent: string,
  touchPoints: number,
): FullscreenPlatform {
  if (/iPhone|iPod/.test(userAgent)) return "iphone";
  if (
    /iPad/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && touchPoints > 1)
  )
    return "ipad";
  if (/Android/.test(userAgent)) return "android";
  return "desktop";
}
/** Dialog body for the "Want fullscreen?" menu item. */
export function fullscreenHelp(options: {
  standalone: boolean;
  platform: FullscreenPlatform;
  canPrompt: boolean;
  canFullscreen: boolean;
}) {
  const { standalone, platform, canPrompt, canFullscreen } = options;
  if (standalone)
    return `<h2 data-dialog-size="s">${t("battle.fullscreen.already")}</h2><p>${platform === "ipad" ? t("battle.fullscreen.already.ipad") : t("battle.fullscreen.already.phone")}</p>${
      platform === "ipad"
        ? `<p class="fullscreen-note">${t("battle.fullscreen.ipadNote")}</p>`
        : ""
    }`;
  // The browser's own button names, in bold inside the steps.
  const b = (text: string) => `<b>${text}</b>`;
  const label = (key: FullscreenLabel) =>
    b(t(`battle.fullscreen.label.${key}`));
  const openHome = `<li>${t("battle.fullscreen.openHome", { game: b("TussleTails") })}</li>`;
  const apple = `<ol class="fullscreen-steps"><li>${t("battle.fullscreen.openIn", { browser: b("Safari") })}</li><li>${t("battle.fullscreen.apple.share", { share: label("share"), more: b("⋯") })}</li><li>${t("battle.fullscreen.apple.add", { add: label("addHome"), confirm: label("add") })}</li>${openHome}</ol>`;
  const android = `<ol class="fullscreen-steps"><li>${t("battle.fullscreen.openIn", { browser: b("Chrome") })}</li><li>${t("battle.fullscreen.android.menu", { menu: b("⋮") })}</li><li>${t("battle.fullscreen.android.install", { install: label("installApp"), add: label("addHomeAndroid") })}</li>${openHome}</ol>`;
  const desktop = `<ol class="fullscreen-steps"><li>${t("battle.fullscreen.desktop.install", { install: label("install") })}</li><li>${t("battle.fullscreen.desktop.f11", { key: b("F11"), macKey: b("Ctrl+Cmd+F") })}</li></ol>`;
  const steps =
    platform === "iphone" || platform === "ipad"
      ? apple
      : platform === "android"
        ? android
        : desktop;
  const actions = [
    canPrompt
      ? `<button class="primary" id="fullscreen-install">${iconLabel("install", t("battle.fullscreen.button.install"))}</button>`
      : "",
    canFullscreen
      ? `<button class="secondary" id="fullscreen-now">${iconLabel("fullscreen", t("battle.fullscreen.button.now"))}</button>`
      : "",
  ].join("");
  return `<h2 data-dialog-size="s">${t("battle.fullscreen.title")}</h2><p>${t("battle.fullscreen.intro")}</p>${
    canPrompt ? `<p>${t("battle.fullscreen.oneTap")}</p>` : steps
  }${actions ? `<div class="fullscreen-actions">${actions}</div>` : ""}${
    platform === "iphone"
      ? `<p class="fullscreen-note">${t("battle.fullscreen.iphoneNote")}</p>`
      : ""
  }<p class="fullscreen-note">${t("battle.fullscreen.freeNote")}</p>`;
}

type FullscreenLabel =
  "share" | "addHome" | "add" | "installApp" | "addHomeAndroid" | "install";
