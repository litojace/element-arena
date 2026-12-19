# Auth email templates

Branded HTML for the emails Supabase Auth sends (through Resend, from
`TussleTails <noreply@mail.tussletails.com>`; `noreply@mail.elementarenausa.com` before 3 Dec 2026). Supabase does not read these
files: paste each one into **Supabase → Authentication → Emails → Templates**.

| Template in Supabase | Subject                              | File                    |
| -------------------- | ------------------------------------ | ----------------------- |
| Confirm signup       | `Confirm your TussleTails account`   | `confirm-signup.html`   |
| Reset password       | `Reset your TussleTails password`    | `reset-password.html`   |
| Change email address | `Confirm your new TussleTails email` | `change-email.html`     |
| Reauthentication     | `Your TussleTails verification code` | `reauthentication.html` |

- **The links go straight to the game** (since 19 Dec 2026), not through
  `{{ .ConfirmationURL }}` (Supabase's own `…supabase.co/auth/v1/verify`
  address, which then redirects):

  | Template             | Link                                                                                       |
  | -------------------- | ------------------------------------------------------------------------------------------ |
  | Confirm signup       | `{{ .SiteURL }}/?auth=email-confirmed&amp;token_hash={{ .TokenHash }}&amp;type=email`      |
  | Reset password       | `{{ .SiteURL }}/?auth=reset-password&amp;token_hash={{ .TokenHash }}&amp;type=recovery`    |
  | Change email address | `{{ .SiteURL }}/?auth=email-changed&amp;token_hash={{ .TokenHash }}&amp;type=email_change` |

  Why: iOS opens the app for a link only when the address tapped is on
  `play.tussletails.com` (Universal Links, `docs/ios-app.md`), never after a
  redirect from another host. The game spends the token itself
  (`verifyOtp`, `apps/client/src/auth/email-link.ts`): in the app, or in a
  browser on the email-link page (`auth/landing.ts`), which works in any
  browser because nothing waits on the browser that asked. A mail scanner
  that only fetches the page doesn't spend it, and a reset token is spent
  only when the new password is saved. `{{ .SiteURL }}` is the Site URL in
  Authentication → URL Configuration (`https://play.tussletails.com`).
  Links in mails sent before the new templates were pasted still work
  (the page reads both).
  `tests/unit/email-templates.test.ts` renders each link and checks the
  game reads it as its step.

- `{{ .Email }}` is a Supabase template variable; keep it as it is.
  `change-email.html` also uses `{{ .NewEmail }}`, and
  `reauthentication.html` uses `{{ .Token }}`. No variable goes into an image
  URL, and only `{{ .TokenHash }}` (hex Supabase makes) into a query string.
- **Change email address:** with **Secure email change** on (Authentication →
  Providers → Email), Supabase sends this one to both the old and the new
  address; the change happens only once it is confirmed. It shows
  old → new and tells anyone who didn't ask to change their password.
- **Reauthentication:** the one-time code (`{{ .Token }}`, 8 digits with the project's current Email OTP length) a player types to
  prove it's them, with no link: an Apple account setting its first password,
  or a password change on a session older than 24 hours when **Secure
  password change** is on. It says never to share the code.
  Replace Supabase's default subject (`{{ .Token }} is your verification
code`) with the one in the table: a code in the subject shows on lock
  screens and in notification previews.
- Images load from the live site: `/icons/arena-192.png` and
  `/email/hero.jpg` (in `apps/client/public`). **Deploy them before pasting
  the templates**, or the banner shows as a broken image.
- **In Poster, the game's one look** (owner, 27 Nov; `docs/ui-themes.md`),
  as the website and the Support and Privacy pages: an ink page (`#0d0d0f`),
  the card on ink-2 (`#1e1e22`) with a hard red offset shadow (`#e0143a`),
  the title in black capitals on the yellow (`#ffd84a`) under the painting,
  a small ink sticker above it, a yellow button on a red shadow, square
  markers, no rounded corners. Mail apps load no web fonts, so the capitals
  are `Arial Black` (Windows, Mac), then the phone's bold sans (Helvetica
  Neue on iPhone, Roboto on Android). The hard shadows are table cells, not
  `box-shadow`, which Gmail and Outlook drop: a red column and row, each
  starting with a page-coloured notch. Under 480 px wide, a media query
  takes the side padding from 32 to 20 px so the code and button labels
  keep one line on a 375 px phone (on a 320 px one the two longest labels
  wrap, centred).
- **Always dark, like the game** (owner, 25 Nov), also in mail apps that
  recolour emails in dark mode. Gmail on iPhone inverts the whole email,
  dark backgrounds included (a dark email turned light lavender with olive
  text), and ignores `color-scheme`. So:
  - Every coloured surface has its colour three times: `bgcolor`, inline
    `background-color`, and a `bg-*` class in `<style>` that paints the same
    colour as `linear-gradient(c, c)`. Gmail inverts colours but not
    background images. The class is in `<style>`, not inline: Gmail on
    Android breaks an inline `background-image` gradient
    ([email-bugs #135](https://github.com/hteumeuleu/email-bugs/issues/135)).
  - Every coloured text has a `t-*` class. Only in Gmail (`u + .body`, the
    `<u>` Gmail puts before the body, hence `<body class="body">`), it paints
    the text with a gradient of its own colour clipped to the letters
    (`background-clip: text; color: transparent`), so gold stays gold and
    white stays white after the inversion. This is the coloured-text
    variant of Rémi Parmentier's Gmail fix
    ([email-darkmode](https://github.com/matthieuSolente/email-darkmode),
    from email-bugs #68). Gmail keeps `<style>` only for Gmail and Google
    Workspace accounts; with another account in the Gmail app it may still
    invert.
  - No borders: lines, frames and shadows (the divider, the code's yellow
    frame, the red shadows) are a few px of a `bg-*` background.
  - `color-scheme: dark` (meta and CSS) tells Apple Mail and other apps that
    read it not to recolour. Outlook's apps recolour and mark what they
    changed (`data-ogsc`, `data-ogsb`); `<style>` sets the surfaces, the
    yellow and white words and the button's black text back.
  - Support data: [caniemail](https://www.caniemail.com/) (linear-gradient,
    background-clip, color-scheme, prefers-color-scheme rows).
  - `tests/unit/email-templates.test.ts` checks each colour has its class.
    A new colour needs both a `bg-*`/`t-*` rule in every template's
    `<style>` and the class on the element.
  - Contrast (WCAG AA): body text `#c8c8d0` on the card 10.0:1, bold
    words `#f2f2f5` 14.9:1, links and the code in yellow 12.0:1 (14.0:1 on
    the code's ink), the red warning words `#ff6b81` 6.1:1, black capitals
    on the yellow 14.0:1, footer `#9a9aa3` on the page 7.0:1.
- The banner is the loading-screen painting **rest-market**
  (`apps/client/src/art/loading-art/startup-art-rest-market.webp`, chosen by
  the owner on 25 Nov), cropped to 2.5:1 a little below the middle and saved
  at 1200x480 (shown at 600x240, sharp on phones) as JPEG, quality 85:

  ```bash
  python3 -c "from PIL import Image; im=Image.open('apps/client/src/art/loading-art/startup-art-rest-market.webp').convert('RGB'); w,h=im.size; t=int(w/2.5); y=int((h-t)*0.55); im.crop((0,y,w,y+t)).resize((1200,480),Image.LANCZOS).save('apps/client/public/email/hero.jpg',quality=85,optimize=True,progressive=True)"
  ```

  Any other painting in that folder works the same way. Update the `alt`
  text in the templates to match. The file keeps its name, so emails
  already sent show the new picture too.
