/**
 * The game's first script (index.html): the player's language, then the
 * game (main.ts). Screens word their lines as their scripts load, so a
 * language other than English (its own script, i18n/locales/) has to be in
 * place before any of them runs. The game's script and stylesheet are
 * fetched with the page all the same (vite.config.ts, preloadGame).
 *
 * An email link opened in a browser (sign-up, a reset, a new email) gets
 * its own small page instead of the game (auth/landing.ts; owner, 19 Dec
 * 2026). In the app, links arrive through iOS instead (auth/app-links.ts).
 */
import { languageReady } from "./i18n";
import { readEmailLink } from "./auth/email-link";
import { wordRotateGate } from "./app/rotate-gate-words";
import { openDawnSky } from "./curtain/dawn-sky";

openDawnSky();

const emailLink = readEmailLink(location.href);

languageReady()
  .then(async () => {
    wordRotateGate();
    if (!emailLink) await import("./main");
    else await (await import("./auth/landing")).openEmailLinkPage(emailLink);
  })
  .catch((error: unknown) => {
    // The boot screen's watch (index.html) reloads on a script that failed
    // to load: it hears an uncaught error, which a rejected import isn't.
    setTimeout(() => {
      throw error;
    });
  });
