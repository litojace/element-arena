# The Android app (Google Play)

The Google Play version of TussleTails is the same client as the website and
the iPhone app, inside Capacitor 8's Android shell, as
[the iOS app](ios-app.md) is inside its iOS one. The game's pages are built
into the app (not loaded from the website), and the app talks to the same
game server on Render and the same Supabase project.

> **Not run on a real phone yet.** The Android project was made on Linux
> without the Android SDK (this container can't download it). Every build
> runs on GitHub Actions instead (`.github/workflows/android.yml`), which also
> installs the app on an Android 15 emulator and checks that the game runs
> there (`scripts/android/smoke.mjs`). Nothing has been tried on a real
> phone: the checklist at the end is for the owner's Motorola.

## What's where

| Path                                                          | What it is                                                                                                                                                                                                                                                |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/client/capacitor.config.ts`                             | The same app id as iOS (`com.litojace.elementarena`) and name; `android.includePlugins` leaves the store plugin out of the Android app.                                                                                                                   |
| `apps/client/android/`                                        | The Android Studio (Gradle) project. Commit changes to it; the built game (`app/src/main/assets/public`) and the generated config copies are ignored.                                                                                                     |
| `apps/client/android/app/src/main/java/.../MainActivity.java` | Full screen (immersive), the game drawn beside the camera hole, the screen kept on.                                                                                                                                                                       |
| `apps/client/android/app/src/main/AndroidManifest.xml`        | Landscape (`sensorLandscape`), a game (`appCategory`, so Android 16 keeps the landscape lock on tablets), no backup (the sign-in stays off Google's backup and the next phone: `res/xml/data_extraction_rules.xml`); the only permission is the internet. |
| `apps/client/android/app/build.gradle`                        | `versionCode` (from CI), `versionName` (`1.0`), and release signing read from the environment only.                                                                                                                                                       |
| `apps/client/src/native-app/app-platform.ts`                  | What each build offers: only the iPhone app sells; the Android app has no Apple sign-in.                                                                                                                                                                  |
| `apps/client/src/native-app/android-back.ts`                  | Android's Back.                                                                                                                                                                                                                                           |
| `apps/server/src/api-cors.ts`                                 | The server accepts the Android app's origin, `https://localhost`, next to the iPhone app's `capacitor://localhost`.                                                                                                                                       |
| `scripts/check-native-env.mjs android`                        | Stops the build if the app's settings are missing.                                                                                                                                                                                                        |
| `scripts/android/public-build-env.mjs`                        | The public settings CI builds with.                                                                                                                                                                                                                       |
| `node scripts/generate-icons.mjs --android`                   | Draws the launcher icons (adaptive, square and round) and launch pictures from `scripts/app-icon.svg`, the iPhone icon's art.                                                                                                                             |
| `tests/unit/android-app.test.ts`                              | Keeps the plugin list, landscape, no billing permission and env-only signing.                                                                                                                                                                             |

The iOS app is untouched by all this: nothing under `apps/client/ios/`
changed, `npm run ios:build` runs as before, and `capacitor.config.ts`'s
`ios` block is the same.

## What's different in the Android app

- **Landscape only, full screen.** The status and navigation bars hide; a
  swipe in from an edge shows them for a moment (immersive mode). The game
  draws beside the camera hole and keeps its buttons clear of it with the
  same safe-area insets as on iPhone (Capacitor hands the cutout to the web
  view; on Android System WebView 140 and later through `env()`, before that
  by padding the view).
- **The screen never locks while the game is open**, as on iPhone.
- **Low-latency Wi-Fi during a match** (below).
- **Back** is the game's Escape key: it closes the top confirmation, sheet,
  panel or dialog, and in a match opens the game menu, whose red Leave asks
  before leaving. Back never closes the app: in landscape the back gesture
  is a swipe in from the side of the screen, where a thumb rests in a fight,
  and one stray swipe must not end a match. Players leave with Home, as from
  any game. (Without this, Capacitor would do nothing on Back at the Lobby
  and step back through the page's history elsewhere.)
- **No purchases at all** (see Purchases below).
- **No Sign in with Apple** (see Signing in).
- **No notifications** yet (see Notifications).
- **No service worker, update banner or "Want fullscreen?"**, as on iPhone.
- **Haptics:** hits use the phone's vibration motor (`@capacitor/haptics`).
- **The update notice:** the App Store offer ("A new version is out") is
  iPhone-only. On Android the app says "An update is on its way" when the
  server has skills the app lacks (`app-outdated.ts`). Offering the Play
  Store update the same way (Play's in-app updates) is a follow-up.
- **Settings has no App icon card** (Android has no alternate icons).

### Wi-Fi in a match

On the owner's Moto the game's round trip doubled during play only (the
LEAD's reading of the match reports, 21 Dec 2026: rttP50 / ping 1.8–2.1
there, 0.95–1.04 on every other device type over 14 days). Android's Wi-Fi
power saving holds packets back between beacons when the phone looks idle
on the network. So while a match runs (from the briefing to the last
intermission), the app holds a **low-latency Wi-Fi lock**
(`WifiManager.WIFI_MODE_FULL_LOW_LATENCY`, tag `arena-match`, Android 10 and
later; it needs the `WAKE_LOCK` permission):

- `apps/client/src/native-app/match-network.ts` follows the room's phase
  (`onStateChange` in `app/app-state.ts`) and asks once per change;
- `MatchNetworkPlugin.java` holds and releases it, drops it whenever the
  app goes to the background (Android honours it only in the foreground with
  the screen on) and takes it back on return if the match is still on;
- the emulator check holds it, sees it in `dumpsys wifi`, and releases it.

Whether it brings the Moto's round trip back down shows in the match
reports after the owner plays with a build that has it.

### Purchases

Google Play's Payments policy requires Google Play Billing for digital goods
sold in an app. The Founder pack is sold only through Apple's StoreKit
today ([founder-pack.md](founder-pack.md)), so the Android app sells
nothing:

- `storeSellsHere` (`app-platform.ts`) is true only on iPhone, so the store
  plugin is null on Android and the Shop never draws the Founder card, its
  Buy or its Restore Purchases;
- the Android build doesn't even contain the store plugin
  (`android.includePlugins`), so it has no Play Billing library and asks for
  no `BILLING` permission (`tests/unit/android-app.test.ts`);
- the game has no web or Stripe checkout anywhere (checked: no Stripe, PayPal
  or checkout code in the client or server; the only payments are the
  App Store's);
- no Play Billing products exist.

Coins, skins and everything else in the Shop are bought with coins earned
in the game, which Play allows.

Selling the Founder pack on Android needs the owner first (real money): a
Google Play merchant account, the product in Play Console, a price, and the
server's Google check (`/api/founder/google` exists, untested). Until then,
leave it as is.

### Signing in

- **Email and password, and guest play,** work as on the website.
- **Sign in with Apple is not offered** (`appleSignInHere`). Apple's own
  sheet exists only on iPhone, and the website's Apple page sends the
  player back to the website in the browser, not to the app. A player whose
  account was made with Apple should still get in through **Forgot
  password** on the sign-in panel: Supabase sends their account's email
  (Apple's "Hide My Email" addresses forward to the real inbox) a link to
  set a password, then they log in with email and password. Not checked
  with a real Apple-made account: try it before telling players. Making Apple's web sign-in come back into the app
  (a browser tab and an App Link back) is a follow-up.
- There is no Google sign-in on any platform today.

### Email links

Confirm-your-email and reset-password links open the **website** in the
browser, which says to go back to the app and log in, as the iPhone app did
before Universal Links. Opening the app from those links needs Android App
Links: an `intent-filter` for `play.tussletails.com` with `autoVerify`, and
`apps/client/public/.well-known/assetlinks.json` naming the app id and the
SHA-256 fingerprint of **Play's app signing key** (Play Console → Test and
release → App integrity → App signing), which only exists once the app is
in Play Console. A follow-up after the first upload.

### Notifications

The game's notifications for friends' messages are web push (the server's
`PUSH_VAPID_*` keys). Android's web view has no web push, so the app hides
the row, as the iPhone app does (`chat/push-setup.ts`). Android
notifications need Firebase Cloud Messaging: a Firebase project
(`google-services.json` in `apps/client/android/app/`),
`@capacitor/push-notifications`, and the server sending through FCM with a
service account. That reaches outside the repo (a Google account, a secret
key on Render): owner first.

### The Content-Security-Policy

`apps/client/security-headers.json` is the website's headers on Render. The
app's pages come from inside the app (Capacitor's local server at
`https://localhost`), which sends no such headers, and `index.html` has no
CSP of its own: as on iPhone, the app runs without the website's CSP, and
nothing in it changes for Android. What the app does need is the game
server's CORS: the server now accepts `https://localhost`
(`ANDROID_APP_ORIGIN` in `api-cors.ts`, `tests/integration/api-cors.test.ts`).
Supabase accepts any origin with the publishable key. **The production
server must have this change (deployed with it) before the app can sign in
or play online.**

## Install the test APK on a phone

Every push to `main` that changes the game builds a test APK and puts it at
one fixed link:

**https://github.com/litojace/element-arena/releases/download/android-test/TussleTails-test.apk**

(The "android-test" pre-release on GitHub: public, like the website. It is
signed with a test key, not for Google Play.)

On the Motorola:

1. Open that link in **Chrome**. Chrome says the file can be harmful:
   tap **Download anyway**.
2. Tap the download when it finishes (or open **Files → Downloads →
   TussleTails-test.apk**).
3. The first time, Android says Chrome isn't allowed to install apps: tap
   **Settings**, turn on **Allow from this source**, then go back.
4. Tap **Install**. Google Play Protect may say it doesn't know the app:
   tap **More details → Install anyway**.
5. Open **TussleTails** from the app drawer.

A newer test APK installs over the old one the same way (same test key,
kept between CI runs). If Android ever says "App not installed" because the
package conflicts, uninstall TussleTails first (long-press its icon → App
info → Uninstall) and install again; you'll need to log in again.

A pull request's APK is in its run's **Artifacts** instead (Actions → the
"Android app" run → `tussletails-test-apk`, a zip with the APK inside).

**Timing risk:** Google is rolling out developer verification for apps
installed outside Play: reported for Brazil, Indonesia, Singapore and
Thailand from 30 Sep 2026 and worldwide from January 2027 (press reports;
Google's own page wasn't reachable from here, not checked). After it
reaches the US, a phone may only install this test APK through Android's
"advanced flow" (Developer options, then a 24-hour wait) or over USB with
`adb install`, unless the app and its key are registered to a verified
developer. Testing through Play's internal track avoids this.

## Building

### On CI (the usual way)

`.github/workflows/android.yml`, on GitHub's Ubuntu runners (they have the
Android SDK), with Node 22 and Java 21:

1. `node scripts/android/public-build-env.mjs` sets the public settings:
   the repository's **Actions variables** `VITE_SERVER_URL`,
   `VITE_SITE_URL`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` when
   set; otherwise the production addresses the website uses and the
   **publishable** Supabase key the live website hands every visitor, read
   from its scripts and checked with Supabase. Never the service-role or a
   secret key: anyone can unpack an app.
2. `npm run android:build`: checks the settings, builds the game in
   "android" mode, copies it into the Android project (`cap sync android`).
3. `./gradlew assembleDebug`: the test APK (artifact
   `tussletails-test-apk`). The debug key is cached between runs, so test
   APKs update each other.
4. With the upload key in the secrets (below): `./gradlew bundleRelease
assembleRelease`, the signed AAB for Play and a release APK (artifact
   `tussletails-release-aab`, kept 90 days). Without them: a notice, and no
   signing.
5. The **emulator** job installs the APK on an Android 15 emulator and
   checks, through the web view's DevTools, that the game runs as the
   Android app at `https://localhost`, has no store plugin, is landscape,
   and that Back doesn't leave the app. Screenshots, `facts.json` and the
   log are in the `android-smoke` artifact.
6. On `main`: the APK replaces the `android-test` pre-release.

`versionCode` is the workflow's run number, so each upload to Play is
higher. `versionName` (`1.0` in `app/build.gradle`) is what players see:
raise it for each store release, as `MARKETING_VERSION` on iOS.

### On a computer (Android Studio)

With Android Studio (it brings the SDK and Java), Node 22:

1. `npm ci --include=dev`
2. Create `apps/client/.env.android` (git ignores it):

   ```
   VITE_SERVER_URL=https://element-arena-np34.onrender.com
   VITE_SITE_URL=https://play.tussletails.com
   VITE_SUPABASE_URL=https://YOUR_GAME_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=your publishable (anon) key
   ```

3. `npm run android:build`, again after every change to the game.
4. `npm run android:open` opens Android Studio. Plug in the phone with USB
   debugging on (Settings → About phone → tap **Build number** 7 times,
   then Settings → System → Developer options → **USB debugging**), pick it
   and press **Run**.

## Signing (the upload key)

Google Play signs the app players get with **its own** key (Play App
Signing, the default for every new app). You sign each upload with an
**upload key** that stays yours. If the upload key is lost or leaked, Play
Console can reset it (Play app signing page → **Request upload key reset**),
so it isn't fatal, but keep it safe.

The key and its passwords never go in the repository or a chat. Make it on
your own computer (Java's `keytool` comes with Android Studio; on a Mac or
PC with Android Studio installed, use its terminal):

```
keytool -genkeypair -v -storetype PKCS12 -keystore tussletails-upload.jks \
  -alias upload -keyalg RSA -keysize 4096 -validity 10000 \
  -dname "CN=TussleTails"
```

It asks for a password twice: pick a long one and keep it in your password
manager. (With PKCS12 the key's password is the same as the keystore's.)
Keep `tussletails-upload.jks` somewhere backed up, outside the repository.

Then put it in GitHub (the repository → **Settings → Secrets and variables →
Actions → New repository secret**), four secrets:

| Secret                             | Value                                                                                  |
| ---------------------------------- | -------------------------------------------------------------------------------------- |
| `ANDROID_UPLOAD_KEYSTORE_BASE64`   | The file as base64: on a Mac `base64 -i tussletails-upload.jks \| pbcopy`, then paste. |
| `ANDROID_UPLOAD_KEYSTORE_PASSWORD` | The password you picked.                                                               |
| `ANDROID_UPLOAD_KEY_ALIAS`         | `upload`                                                                               |
| `ANDROID_UPLOAD_KEY_PASSWORD`      | The same password.                                                                     |

(On Windows: `certutil -encode tussletails-upload.jks key.txt`, then paste
`key.txt` without its BEGIN/END lines, and delete `key.txt`.)

The next run of the "Android app" workflow on `main` (or Actions → Android
app → **Run workflow**) makes the signed AAB.

## Google Play Console, step by step

1. **Developer account: personal** (owner's choice, 21 Dec 2026).
   [Play Console](https://play.google.com/console) → sign up as yourself
   (a personal account)
   ([Google: Get started with Play Console](https://support.google.com/googleplay/android-developer/answer/6112435)):
   - pay the one-time **US$25** registration fee with a credit or debit
     card (no prepaid cards);
   - verify your identity with a government ID and a card in your **legal
     name**. Enter the details exactly as on the ID: Google doesn't refund
     the fee when they don't check out.
   - A personal account has the 12-tester, 14-day closed test in step 5.
   - Later, the app can move to an organization account (a company with a
     D-U-N-S number) with Play Console's app transfer: users, ratings and
     the store listing go with it; test groups and reports don't
     ([Google: Transfer apps to a different developer account](https://support.google.com/googleplay/android-developer/answer/6230247)).

2. **Create the app.** Create app → name **TussleTails**, default language
   English (United States), **Game**, **Free**, and tick the declarations.
   The app id is fixed by the first upload: `com.litojace.elementarena`.
3. **Play App Signing.** On the first upload Play makes the app signing key
   itself (keep "Google-generated key"). Your upload key is the one in the
   GitHub secrets above.
4. **Internal testing** (minutes, up to 100 testers, no review wait):
   Test and release → Testing → **Internal testing** → Create new release →
   upload the AAB from the `tussletails-release-aab` artifact → release
   notes → Save → **Review release** → **Start rollout**. Add testers by
   email (a Google account each) under **Testers**, and send them the
   opt-in link. They install from the Play Store app. This also checks the
   update path through Play.
5. **Closed testing: 12 testers for 14 days.** Personal developer accounts
   created after 13 Nov 2023 must run a closed test with **at least 12
   testers who stay opted in for at least 14 days in a row** before they
   can apply for production; review of the application usually takes up to
   7 days
   ([Google: App testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465);
   the count was 20 until December 2024). Testers who leave before 14 days
   don't count, so invite a few more than 12. Testing → **Closed testing**
   → create a track, upload the same AAB, add a tester list (or a Google
   Group), share the opt-in link. Play then asks questions about the test
   (how testers were found, what feedback changed) when you **Apply for
   production** from the Dashboard.
6. **Production:** once approved, Test and release → **Production** →
   Create new release with an AAB, pick countries, and send for review.

Before the first review, fill in **Grow users → Store presence** and **App
content** (Policy → App content):

### Store listing (draft for the owner to approve)

Not published. Legal wording stays English; the rest follows the game's
voice ([localization.md](localization.md), "English (en)").

- **App name** (30 characters max): `TussleTails`
- **Short description** (80 max):
  `Cute critters, big fights. Duel, team up and raid with friends in 2v2 and more!`
- **Full description** (4,000 max):

  > Pick a critter. Throw hands. Look adorable doing it. 🐾
  >
  > TussleTails is a fast, cute arena brawler for your phone, in
  > landscape with touch controls.
  >
  > ⚔️ 18 fighters, 9 elements: each with a basic attack, three skills and
  > an ultimate that lights up the whole court.
  > 🥊 Duels, 2v2 teams and free-for-all, against players or bots (Easy,
  > Normal, Hard). Searching alone? Bots fill the empty seats.
  > 🎲 Roulette: a random fighter for everyone, every round.
  > 🐉 Co-op raids: 1 to 4 players against seven giant bosses.
  > 🗼 The Spire: a 70-floor climb with your squad.
  > 🌳 The Plaza: hang out, emote, play ball and grab daily gifts.
  > 👗 Skins, pets, titles and frames, all earned with coins you win in
  > the game.
  >
  > Free to play. No ads. Chat with care: messages are filtered, and you
  > can report, block and mute. For ages 13 and up.

- **Graphics:** the app icon 512 × 512 (`apps/client/public/icons/arena-512.png`
  is the same art), a feature graphic 1024 × 500, and 2–8 phone
  screenshots (landscape; the App Store script makes them:
  [app-store-screenshots.md](app-store-screenshots.md)). Not made yet.
- **Category:** Game → Action. **Contact email** and the **privacy policy**:
  `https://play.tussletails.com/privacy.html`; website
  `https://play.tussletails.com`.

### App content (answers drafted from the iOS ones in ios-app.md)

- **Privacy policy:** `https://play.tussletails.com/privacy.html`.
- **Ads:** No.
- **App access:** some features need an account → give Play's reviewers a
  demo account (email and password) and say that _Battle an AI bot_ plays a
  full match alone. The game server must be awake during review.
- **Target audience and content:** 13 and over (the game's age gate refuses
  under-13s: `age-gate.ts`). Not designed for children.
- **Content rating** (the IARC questionnaire): category **Game**; cartoon
  or fantasy violence (cute creatures fighting, no blood); **users can
  interact** (party, room and nearby chat, messages between friends;
  filtered, report, block and mute); no gambling, no real-money purchases
  in this version; shares no location.
- **Data safety:** collected, not sold, not shared with third parties for
  their own use, encrypted in transit, and players can ask for deletion
  (the profile's Delete account):
  - Personal info → **Email address** (accounts) and **User IDs**: app
    functionality, account management;
  - App activity → **In-game activity** (matches, progress) and **Other
    user-generated content** (friends' messages, stored, the last 200 per
    pair): app functionality;
  - App info and performance → **Diagnostics** (frame rates, device memory
    and cores in `arena-perf`; load times with the account in
    `arena-load`): analytics, app functionality.
  - No location, contacts, photos, payments or advertising IDs.
    Check these against the privacy policy before sending: Google compares
    them.
- **Government apps, financial features, health, news:** No.
- **Account deletion URL** (Play asks for one): a page on the website that
  says how to delete an account; the game's own **Delete account** is in
  Settings. Not made yet (owner to approve the wording: legal text).

## Checklist for the Motorola (moto g stylus 2025)

What only a real phone can show. Note anything odd with a screenshot
(Power + Volume down).

1. **Install** the test APK as above; it opens to the game, sideways, with
   no status or navigation bar.
2. **Sign in:** sign up with email (the confirm email opens the website:
   then log in in the app), log in, log out, guest play, Forgot password.
   There is no Apple button.
3. **A bot match** (PLAY → Vs AI → Easy): touch controls, skills, the
   result screen. Hits buzz.
4. **The Plaza:** walk, jump, an emote, a ball kick.
5. **Landscape and the camera hole:** turn the phone both ways (the game
   turns with it, never upright); the camera hole never covers a button, a
   name or the health bars, on either side.
6. **Back** (the gesture from the side, or the button if you use 3-button
   navigation): closes a panel or dialog; in a match opens the menu;
   never leaves the app. Also swipe in from the left edge mid-fight: it
   should not end the match.
7. **Frame rate:** the app has no address bar for `?perf=1`, so in the
   Lobby open Settings and tap the word **Graphics** five times within 3
   seconds ("Frame rate read-out on"): the frame rate shows over every
   screen and in battle. Play a bot match and screenshot the numbers. The
   server also logs each match's numbers on its own (`arena_perf_reports`,
   shell `android-app`); tell us the match's time so they can be found. Tap
   Graphics five times again to turn it off.
8. **Switch away and back** mid-match (Home, then the app again): it
   reconnects. Play two or three online matches on Wi-Fi: their reports
   show whether the round trip stays near the ping (Wi-Fi lock above).
9. **The update path:** after a new test APK is up, install it over the old
   one: you stay logged in.
10. **The Shop:** no Founder pack, no real-money price anywhere.

## Open questions for the owner

- **Selling the Founder pack on Android** (real money): Google Play
  Billing, the price, the merchant account. Off until you decide.
- **Sign in with Apple on Android** for players who made their account on
  iPhone: Forgot password covers them today; build the browser round trip?
- **Notifications on Android** (Firebase, a key on Render).
- **The store listing text** above, the feature graphic and screenshots,
  and the account-deletion page's wording.
