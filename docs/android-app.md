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
> there (`scripts/android/smoke.mjs`). The Google Play build has not
> been tried on a real phone: the checklist at the end is for the owner's Samsung S26 Ultra.

## What's where

| Path                                                          | What it is                                                                                                                                                                                                                                                |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/client/capacitor.config.ts`                             | The same app id as iOS (`com.litojace.elementarena`) and name; `android.includePlugins` leaves the store plugin out of the Android app.                                                                                                                   |
| `apps/client/android/`                                        | The Android Studio (Gradle) project. Commit changes to it; the built game (`app/src/main/assets/public`) and the generated config copies are ignored.                                                                                                     |
| `apps/client/android/app/src/main/java/.../MainActivity.java` | Full screen (immersive), the game drawn beside the camera hole, the screen kept on.                                                                                                                                                                       |
| `apps/client/android/app/src/main/AndroidManifest.xml`        | Landscape (`sensorLandscape`), a game (`appCategory`, so Android 16 keeps the landscape lock on tablets), no backup (the sign-in stays off Google's backup and the next phone: `res/xml/data_extraction_rules.xml`); the only permission is the internet. |
| `apps/client/android/app/build.gradle`                        | `versionCode` (from CI), `versionName` (`1.2`), and release signing read from the environment only.                                                                                                                                                       |
| `apps/client/src/native-app/app-platform.ts`                  | What each build offers: only the iPhone app sells; the Android app has Google's sign-in in the place of Apple's.                                                                                                                                          |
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
- **Google instead of Apple** on the log-in panel (see Signing in).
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
- **Sign in with Google** stands in the place of Apple's button, in this app
  only (`googleSignInHere`). It opens Android's own account sheet
  (`GoogleSignInPlugin.java`, Credential Manager), and Supabase checks the
  token and its nonce (`native-app/google-sign-in.ts`). The button is hidden
  until the repository variable `VITE_GOOGLE_CLIENT_ID` is set: the steps are
  in [accounts-setup.md](accounts-setup.md), "Google sign-in". It needs
  Google Play services on the phone. Such a player gets in on an iPhone or
  the website through **Forgot password**.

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
signed with a test key made for that one build, not for Google Play.)

**Uninstall the old one first.** Every test APK has a key of its own, and
Android refuses to put an app over one signed with another key ("App not
installed", the package conflicts). So before each newer test APK, and
before changing between a test APK and the Google Play app, long-press the
TussleTails icon → App info → **Uninstall**. You log in again after: an
account is on the server and comes back whole. **A guest account doesn't:** it
lives only on the phone, so save it with an email before uninstalling.

On the phone (menu names differ a little between makers):

1. Open that link in **Chrome**. Chrome says the file can be harmful:
   tap **Download anyway**.
2. Tap the download when it finishes (or open **Files → Downloads →
   TussleTails-test.apk**).
3. The first time, Android says Chrome isn't allowed to install apps: tap
   **Settings**, turn on **Allow from this source**, then go back.
4. Tap **Install**. Google Play Protect may say it doesn't know the app:
   tap **More details → Install anyway**.
5. Open **TussleTails** from the app drawer.

A pull request's APK is in its run's **Artifacts** instead (Actions → the
"Android app" run → `tussletails-test-apk`, a zip with the APK inside).

**Developer verification:** Google is starting to check who made an app that
is installed outside a store. It began on 30 Sep 2026 in Brazil, Indonesia,
Singapore and Thailand, for apps from certain stores only, and goes
worldwide "in 2027" (no month given). From then on a phone installs an app
that isn't registered only through Android's one-time "advanced flow" (with
a one-day wait) or over USB with `adb`. Apps in Play Console that use Play
App Signing are registered automatically, but this test APK is signed with
another key, so it may still meet that flow. Google Play's internal testing
avoids all of it
([Android: developer verification](https://developer.android.com/developer-verification),
[its FAQ](https://developer.android.com/developer-verification/guides/faq)).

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
   secret key: anyone can unpack an app. `VITE_GOOGLE_CLIENT_ID` is passed
   on when set (Signing in, above).
2. `npm run android:build`: checks the settings, builds the game in
   "android" mode, copies it into the Android project (`cap sync android`).
3. `./gradlew assembleDebug`: the test APK (artifact
   `tussletails-test-apk`). Gradle makes its debug key anew in each run, so
   one test APK never updates another ("Install the test APK", above). Don't
   make CI keep the key: the repository is public, and other runs can read a
   cache. (The workflow still has a cache step for it; it finds nothing to
   keep.)
4. With the upload key in the secrets (below): `./gradlew bundleRelease
assembleRelease`, the signed AAB for Play and a release APK (artifact
   `tussletails-release-aab`, kept 90 days). Without them: a notice, and no
   signing.
5. The **emulator** job installs the APK on an Android 15 emulator and
   checks, through the web view's DevTools, that the game runs as the
   Android app at `https://localhost`, has no store plugin, is landscape,
   and that Back doesn't leave the app. Screenshots, `facts.json` and the
   log are in the `android-smoke` artifact.
   The emulator draws with `-gpu swangle`. The renderer it takes otherwise
   (`swiftshader_indirect`) is deprecated, and its own code crashed the
   emulator in 12 of 45 launches of 2.0's title; with `swangle` it stayed up
   in 20 of 20 (2 Jan 2027). A real phone has neither.
6. On `main`: the APK replaces the `android-test` pre-release.

`versionCode` is the workflow's run number, so each upload to Play is
higher. `versionName` (`1.2` in `app/build.gradle`) is what players see:
raise it for each store release, as `MARKETING_VERSION` on iOS. The first
Google Play build starts at 1.2, the iPhone app's version on `main`.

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

The key and its passwords never go in the repository or a chat, and no
session ever needs to see them. Google asks for an RSA key of at least 2048
bits ([Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756))
that is valid past 22 Oct 2033
([Android: sign your app](https://developer.android.com/studio/publish/app-signing));
the command below makes 4096 bits, valid for about 27 years. Pick **one** way.

**Way A: on your own computer**, with Android Studio installed (Java's
`keytool` comes with it; use its terminal):

```
keytool -genkeypair -v -storetype PKCS12 -keystore tussletails-upload.jks \
  -alias upload -keyalg RSA -keysize 4096 -validity 10000 \
  -dname "CN=TussleTails"
```

It asks for a password twice: pick a long one and keep it in your password
manager. (With PKCS12 the key's password is the same as the keystore's.)

**Way B: in the browser, with nothing to install** (Google Cloud Shell, a
small Linux computer in a browser tab; use the Google account you trust with
the key):

1. Open [shell.cloud.google.com](https://shell.cloud.google.com) in Chrome on
   a computer, sign in and accept its terms. (Not checked: whether Google
   asks a new account for anything more. It should not need a payment card;
   if it asks for one, stop and use way A.)
2. Type `keytool -help` and press Enter. A list of commands means Java is
   there. (Google's list of Cloud Shell's tools names Maven and Gradle, which
   run on Java, but not Java itself.) If it says "command not found", run
   `sudo apt-get update && sudo apt-get install -y default-jdk-headless`.
3. Paste the `keytool -genkeypair` command from way A and press Enter. Type
   the password twice: nothing shows while you type.
4. Make the text copy GitHub needs, then download both files to your
   computer (allow the download when the browser asks):

   ```
   base64 -w 0 tussletails-upload.jks > tussletails-upload-base64.txt
   cloudshell download tussletails-upload.jks
   cloudshell download tussletails-upload-base64.txt
   ```

   The menu does the same: **⋮ More → Download**
   ([Google: manage files with Cloud Shell](https://cloud.google.com/shell/docs/uploading-and-downloading-files)).

5. Check that both files are in your Downloads, then delete them from Cloud
   Shell, which keeps your home folder between visits:

   ```
   rm tussletails-upload.jks tussletails-upload-base64.txt
   ```

Either way, keep `tussletails-upload.jks` somewhere backed up, outside the
repository.

Then put it in GitHub (the repository → **Settings → Secrets and variables →
Actions → New repository secret**), four secrets:

| Secret                             | Value                                                                                                                                                                                  |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ANDROID_UPLOAD_KEYSTORE_BASE64`   | The file as base64: on a Mac `base64 -i tussletails-upload.jks \| pbcopy`, then paste. From way B: open `tussletails-upload-base64.txt`, copy all of it, paste, then delete that file. |
| `ANDROID_UPLOAD_KEYSTORE_PASSWORD` | The password you picked.                                                                                                                                                               |
| `ANDROID_UPLOAD_KEY_ALIAS`         | `upload`                                                                                                                                                                               |
| `ANDROID_UPLOAD_KEY_PASSWORD`      | The same password.                                                                                                                                                                     |

(On Windows: `certutil -encode tussletails-upload.jks key.txt`, then paste
`key.txt` without its BEGIN/END lines, and delete `key.txt`.)

Add all four before the next build: with only some of them the release step
fails. Then Actions → Android app → **Run workflow** on `main` makes the
signed AAB (or the next push to `main` that changes the game does).

## What Google Play checks in the build

| Rule                                                                                                                                                     | This app                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New apps and updates target **Android 16 (API 36)** since 31 Aug 2026 ([Android](https://developer.android.com/google/play/requirements/target-sdk))     | `targetSdkVersion` 36 (`variables.gradle`, `tests/unit/android-app.test.ts`), read back from the test APK of 29 Dec 2026                                                               |
| Native libraries work with **16 KB memory pages**; an app without any already does ([Android](https://developer.android.com/guide/practices/page-sizes)) | No `.so` file and no `lib` folder in the test APK of 29 Dec 2026, so nothing to do. Check again when a plugin is added: `unzip -l TussleTails-test.apk \| grep '\.so$'` prints nothing |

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
   - **Verify a phone:** a new personal account must show it has a real
     Android phone before its app can be made available on Google Play. On
     Play Console's Home page the account owner scans a QR code, installs the
     **Google Play Console** app on the phone (Android 10 or later, not
     rooted: the S26 Ultra is fine), signs in, picks the account and taps
     **Verify**
     ([Google: device verification](https://support.google.com/googleplay/android-developer/answer/14316361)).
   - **What players can see of you:** Google Play shows a personal account's
     **legal name, country and developer email**, and the **full address**
     once the account makes money on Google Play
     ([Google: required information](https://support.google.com/googleplay/android-developer/answer/13628312)).
     The app sells nothing on Android today. The developer name on the store
     page is yours to pick and can change. Use an email you don't mind being
     public. Some developers report on Google's forum that their address
     showed without selling anything: look at your own developer page before
     the app goes public.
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
4. **Internal testing** (up to 100 testers; can start before the app's setup
   is finished): Test and release → Testing → **Internal testing** → Create
   new release → upload the AAB from the `tussletails-release-aab` artifact →
   release notes → Save → **Review release** → **Start rollout**. Add testers
   by email (a Google account each) under **Testers**, and send them the
   opt-in link. They install from the Play Store app. This also checks the
   update path through Play.
   - The app's **first** release is reviewed even here: a few hours, up to
     seven days or, rarely, longer. Later ones reach testers within minutes.
   - The opt-in link can take several hours to work the first time
     ([Google: set up a test](https://support.google.com/googleplay/android-developer/answer/9845334)).
   - Internal testers don't count toward the 12 in step 5: that rule names a
     closed test.
5. **Closed testing: 12 testers for 14 days.** It can start only **after the
   app's setup is finished** (the Dashboard's list: the store page and App
   content below). Personal developer accounts created after 13 Nov 2023
   must run a closed test with **at least 12 testers opted in for the last
   14 days in a row** before they can apply for production
   ([Google: App testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465)).
   A tester who leaves and comes back starts again from day one, so invite
   15 to 20. Testing → **Closed testing** → create a track, upload the same
   AAB, add a tester list (or a Google Group), share the opt-in link. The
   testers should really play, on several days: Google asks how they were
   found, how much they used the app, what they said and what you changed
   when you **Apply for production** from the Dashboard, and can ask for more
   testing when testers weren't active. The answer usually takes seven days
   or less.
   - **Which build goes on a track:** only one that works with the
     production server that day. A 2.0 client goes up only once 2.0's server
     is live; it is then an update of the same app, and the testers' 14 days
     run on.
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
- **Data safety:** collected, encrypted in transit, deleted on request (the
  player card's Delete account), and not shared (Supabase, Render, Resend and
  Cloudflare only work for the game):
  - Personal info → **Email address** and **User IDs** (accounts), **Name**
    (the player name): app functionality, account management;
  - Photos and videos → **Photos** (a player's own avatar picture,
    optional): app functionality;
  - Messages → **Other in-app messages** (friends' messages, stored, the last
    200 per pair; other chat is only in memory): app functionality;
  - App activity → **Other user-generated content** (reports players send)
    and **Other actions** (matches, progress): app functionality;
  - App info and performance → **Diagnostics** (frame rates, phone model and
    Android version in `arena-perf`, load times with the account in
    `arena-load`, connection drops): app functionality, analytics.
  - No location, contacts, payments, crash reports or advertising ID.
    Check these against the privacy policy before sending: Google compares
    them.
- **Government apps, financial features, health, news:** No.
- **Account deletion URL** (Play asks for one, next to deletion inside the
  app): `https://tussletails.com/privacy/#deleting-your-account` names the
  app, the steps in the game and the email for players who can't sign in. A
  page of its own would be clearer to a reviewer (owner to approve the
  wording: legal text).
- **To settle first (legal wording, owner):**
  - the privacy policy's first lines name the iPhone app only, and it says
    the phone's model and system version are sent "in the iPhone app": the
    Android app sends them too (`native.ts`, `loadDeviceInfo`);
  - Google's
    [user-generated content policy](https://support.google.com/googleplay/android-developer/answer/9876937)
    asks that players accept the app's terms before they post (chat, player
    pictures). The game has reporting, blocking and filters, but no terms of
    use to accept.

## Checklist for the S26 Ultra

What only a real phone can show. Note anything odd with a screenshot
(Power + Volume down).

1. **Install** it from Google Play (the internal testing link) or as the test
   APK above; it opens to the game, sideways, with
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
9. **The update path:** when a newer build is on the test track, update in the
   Play Store: you stay logged in. A test APK and a Google Play build are
   signed with different keys: uninstall one before installing the other.
10. **The Shop:** no Founder pack, no real-money price anywhere.

## Open questions for the owner

- **Selling the Founder pack on Android** (real money): Google Play
  Billing, the price, the merchant account. Off until you decide.
- **Sign in with Apple on Android** for players who made their account on
  iPhone: Forgot password covers them today; build the browser round trip?
- **Notifications on Android** (Firebase, a key on Render).
- **The store listing text** above, the feature graphic and screenshots,
  and the account-deletion page's wording.
