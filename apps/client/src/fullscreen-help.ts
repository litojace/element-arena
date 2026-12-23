import { iconLabel } from "./menu-icons";
import { t } from "./i18n";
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
  // Steps name the phone's own buttons in bold: markup goes in params.
  const b = (word: string) => `<b>${word}</b>`;
  const li = (line: string) => `<li>${line}</li>`;
  if (standalone)
    return `<h2 data-dialog-size="s">${t("misc.fs.alreadyTitle")}</h2><p>${t(platform === "ipad" ? "misc.fs.already.ipad" : "misc.fs.already.phone")}</p>${
      platform === "ipad"
        ? `<p class="fullscreen-note">${t("misc.fs.ipadNote")}</p>`
        : ""
    }`;
  const openGame = li(t("misc.fs.openGame", { app: b("TussleTails") }));
  const apple = `<ol class="fullscreen-steps">${li(t("misc.fs.openIn", { app: b("Safari") }))}${li(t("misc.fs.apple.share", { share: b(t("misc.fs.ui.share")), more: b("⋯") }))}${li(t("misc.fs.apple.add", { add: b(t("misc.fs.ui.addHome")), confirm: b(t("misc.fs.ui.add")) }))}${openGame}</ol>`;
  const android = `<ol class="fullscreen-steps">${li(t("misc.fs.openIn", { app: b("Chrome") }))}${li(t("misc.fs.android.menu", { menu: b("⋮") }))}${li(t("misc.fs.android.install", { install: b(t("misc.fs.ui.installApp")), add: b(t("misc.fs.ui.addHomeAndroid")) }))}${openGame}</ol>`;
  const desktop = `<ol class="fullscreen-steps">${li(t("misc.fs.desktop.install", { install: b(t("misc.fs.ui.install")) }))}${li(t("misc.fs.desktop.key", { key: b("F11"), mac: b("Ctrl+Cmd+F") }))}</ol>`;
  const steps =
    platform === "iphone" || platform === "ipad"
      ? apple
      : platform === "android"
        ? android
        : desktop;
  const actions = [
    canPrompt
      ? `<button class="primary" id="fullscreen-install">${iconLabel("install", t("misc.fs.addButton"))}</button>`
      : "",
    canFullscreen
      ? `<button class="secondary" id="fullscreen-now">${iconLabel("fullscreen", t("misc.fs.nowButton"))}</button>`
      : "",
  ].join("");
  return `<h2 data-dialog-size="s">${t("misc.fs.title")}</h2><p>${t("misc.fs.intro")}</p>${
    canPrompt ? `<p>${t("misc.fs.oneTap")}</p>` : steps
  }${actions ? `<div class="fullscreen-actions">${actions}</div>` : ""}${
    platform === "iphone"
      ? `<p class="fullscreen-note">${t("misc.fs.iphoneNote")}</p>`
      : ""
  }<p class="fullscreen-note">${t("misc.fs.free")}</p>`;
}
