# The iOS app (iPhone and iPad)

The App Store version of TussleTails is the same client as the website,
inside a native shell made with [Capacitor](https://capacitorjs.com/) 8. The
game's pages are built into the app (not loaded from the website), and the
app talks to the same game server on Render and the same Supabase project.

> **Not built yet.** The Xcode project was generated and edited on Linux,
> where Xcode can't run. The project file parses, and every step up to
> `cap sync` has been run, but nothing has been compiled or run on an
> iPhone. Expect the first build on a Mac to need small fixes.

## What's where

| Path                                        | What it is                                                                                                                                                                                                             |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/client/capacitor.config.ts`           | App name, bundle ID (`com.litojace.elementarena`), dark background, no page bounce.                                                                                                                                    |
| `apps/client/ios/`                          | The Xcode project. Commit changes to it; `ios/App/App/public` (the built game) and the generated config copies are ignored.                                                                                            |
| `apps/client/ios/App/App/AppleSignIn.swift` | Native Sign in with Apple (a small plugin inside the app) and the view controller that registers it.                                                                                                                   |
| `apps/client/ios/App/App/App.entitlements`  | The Sign in with Apple and Associated Domains (`applinks:play.tussletails.com`) capabilities.                                                                                                                          |
| `apps/client/ios/App/App/Info.plist`        | Landscape only, full screen on iPad, status bar hidden, "no special encryption" (export compliance), and why it adds to Photos (saving a shared card: without `NSPhotoLibraryAddUsageDescription` iOS closes the app). |
| `apps/client/src/native.ts`                 | Everything in the client that knows it's in the app.                                                                                                                                                                   |
| `apps/server/src/apple.ts`                  | Trading Apple's sign-in code for a refresh token, and revoking it.                                                                                                                                                     |
| `supabase/migrations/111_apple_tokens.sql`  | Where the server keeps those tokens.                                                                                                                                                                                   |
| `scripts/check-native-env.mjs`              | Stops the build if the app's settings are missing.                                                                                                                                                                     |
| `node scripts/generate-icons.mjs`           | Draws the app icon (default, dark and tinted), and PWA icons from `scripts/app-icon.svg`.                                                                                                                              |

The app runs on **iPhone and iPad** (`TARGETED_DEVICE_FAMILY = "1,2"` in
the Xcode project, since 24 Nov 2026). See [iPad](#ipad) below.

## What's different in the app

- **Landscape only**, set by the app itself, so iPhone players never see the
  "turn your phone sideways" cover the website needs (Safari can't lock
  rotation; an app can).
- **No service worker, update banner or "Want fullscreen?"**: the App Store
  delivers updates. The app never asks the web view for full screen either
  (`isInstalled()` in `orientation.ts` counts the app as installed, and the
  battle's full-screen button is hidden): Capacitor turns on WebKit's element
  full screen, and a match start used to show iOS's "capacitor://localhost is
  in full screen" banner and an X over the game.
- **Edge swipes need a second swipe.** In a match, a thumb near an edge
  shouldn't leave the game: the first swipe from an edge goes to the game,
  and a second opens Home, the app switcher or Control Center
  (`ArenaViewController`'s `preferredScreenEdgesDeferringSystemGestures`).
  The home bar stays on screen: when it auto-hides
  (`prefersHomeIndicatorAutoHidden`), iOS drops the deferral for the bottom
  edge and any touch brings the bar back, so one swipe up during a match went
  straight Home. Capacitor's SystemBars plugin owns that property and turns
  it on with `plugins.SystemBars.hidden`, so leave that option out of
  `capacitor.config.ts`; the status bar is hidden by Info.plist and
  `StatusBar.hide()` instead.
- **No zoom anywhere.** Two quick taps in the Plaza zoomed the whole game
  in (owner, 19 Nov 2026): the website locks zoom only in touch battles, and
  Capacitor turns off pinch but not WebKit's double-tap zoom. The app keeps
  the viewport at `maximum-scale=1, user-scalable=no` for good
  (`lockAppZoom` in `zoom-guard.ts`); iOS's own Zoom accessibility setting
  still works.
- **The screen never locks while the game is open** (`SceneDelegate`):
  briefings, waiting and watching can go a while without a touch, and a
  locked phone drops its game connection.
- **Haptics:** hits tap the Taptic Engine (`@capacitor/haptics`). iPhones have no web vibration, so the website
  can't do this on iPhone.
- **Coming back from the background reconnects at once.** iOS pauses an app
  soon after you switch away, which drops its game connection.
- **Sign in with Apple** opens Apple's own sheet. Email, password and guest
  play work as on the website.
- Email links (confirm your email, reset your password) open the **website**
  in Safari. The player then logs in to the app with their email and password.
- **Settings → App icon** switches the Home Screen icon between the default
  (Pyranda vs Glacelle) and three alternates; iOS confirms the change with its
  own alert. It takes the place of **Settings → Display**, since the app is
  always full screen.

### iPad

On an iPad the app fills the whole screen, in landscape, like on an iPhone.
The game itself already handled iPads in Safari (a larger pixel budget for
the big iPads in `render-budget.ts`, the turn-sideways cover, the screen
pin); `tests/visual/ipad-app-screens.spec.ts` checks the Lobby, Shop,
Fighters and Plaza at the four iPad screen sizes (1024 × 768 iPad mini and
9.7", 1180 × 820 iPad Air, 1194 × 834 iPad Pro 11", 1366 × 1024 iPad Pro 13").

- **Full screen, no Split View or Stage Manager windows.** `Info.plist`
  sets `UIRequiresFullScreen`: an iPad app that supports fewer than all four
  orientations must opt out of iPad multitasking, or App Store validation
  refuses the upload, and the game is landscape only (a fighter's arena
  doesn't fit a portrait window). Apple deprecated the key in iPadOS 26
  ([TN3192](https://developer.apple.com/documentation/technotes/tn3192-migrating-your-app-from-the-deprecated-uirequiresfullscreen-key)):
  it still works for apps built with the iOS 26 SDK (Xcode 26), but from
  the iOS 27 SDK the system resizes the app's window anyway. Before
  building with Xcode 27, decide how the app handles a resizable window;
  the game already lays out at any landscape size and covers a portrait one
  with "turn sideways" (`#rotate-gate`). Never add
  `UIRequiresFullScreenIgnoredStartingWithVersion`: it switches the key off
  early. `tests/unit/ios-ipad.test.ts` checks these settings.
- **No haptics** on iPads (they have no Taptic Engine): the haptics plugin
  does nothing there.
- The app icons are single 1024 px "universal" images, so Xcode makes the
  iPad sizes too.

### Alternate app icons

Each alternate is an icon set in `Assets.xcassets` (`AppIcon-Pyranda`,
`AppIcon-SplitFace`, `AppIcon-StareDown`), drawn from `scripts/app-icons/`
by `node scripts/generate-icons.mjs` with dark and tinted versions, as
Apple asks of alternates too. `ios/App/App/AppIcon.swift` switches the icon
(`setAlternateIconName`), and `apps/client/src/app-icon-setting.ts` draws
the picker.

To add one: draw its SVG in `scripts/app-icons/`, then add its set name in
three places: `ALTERNATES` in the generator, `APP_ICONS` in
`app-icon-setting.ts`, and the **Alternate App Icon Sets** build setting
(`ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES`, Debug and Release) in the
Xcode project. `tests/unit/app-icons.test.ts` fails until all three agree.
The same icons can be tested on the App Store with
[product page optimization](https://developer.apple.com/app-store/product-page-optimization/),
which only offers icons built into the app.

## Email links open the app (Universal Links)

A sign-up, password-reset or change-email link opens the app when it is
installed (owner, 19 Dec 2026); otherwise Safari opens the email-link page
(`apps/client/src/auth/landing.ts`), which says to go back to the app and
log in.

- The emails link straight to `https://play.tussletails.com/?auth=<step>&token_hash=…`
  (`supabase/templates/README.md`). iOS opens an app only for the address
  that was tapped, so links through Supabase's own verify address (the
  older emails) always open Safari.
- The site lists the app for those addresses:
  `apps/client/public/.well-known/apple-app-site-association` (the Team ID
  and bundle ID, and one `components` entry per step, matched on
  `?auth=`). The build copies it to `dist/.well-known/`. Apple's CDN
  fetches it when the app is installed or updated, and caches it for up to
  a day: a change to the file reaches phones that slowly.
- The app claims the site: `App.entitlements`,
  `com.apple.developer.associated-domains` = `applinks:play.tussletails.com`.
  The App ID needs **Associated Domains** ticked in Certificates, IDs &
  Profiles, or signing fails.
- `SceneDelegate.swift` forwards the link (`scene(_:continue:)`, and the
  launch options on a cold start) through Capacitor's
  `SceneDelegateProxy`; `auth/app-links.ts` hears it (`appUrlOpen`,
  `App.getLaunchUrl()`), and the app verifies the token itself, so a
  confirmed sign-up is signed in at once and a reset link opens the
  new-password form.
- `tests/unit/universal-links.test.ts` keeps the file, the entitlement,
  `capacitor.config.ts` and the templates naming the same app, host and
  steps.
- To check on a phone: install the TestFlight build, then tap a link in
  Mail. Long-pressing a link shows "Open in TussleTails" when iOS has the
  file. Apple's copy: `https://app-site-association.cdn-apple.com/a/v1/play.tussletails.com`.

## One-time setup

You need the [Sign in with Apple setup](accounts-setup.md#sign-in-with-apple-optional-off-by-default)
for the website first (App ID, Services ID, key, Supabase provider). Then:

1. **Bundle ID.** In [Identifiers](https://developer.apple.com/account/resources/identifiers/list),
   the App ID must be the bundle ID in `capacitor.config.ts`
   (`com.litojace.elementarena`) with **Sign in with Apple** ticked. If you
   registered a different one, change `appId` in `capacitor.config.ts` and
   `PRODUCT_BUNDLE_IDENTIFIER` in the Xcode project (Signing & Capabilities)
   before the first upload. It can't change after release.
2. **Supabase.** In **Authentication → Sign In / Providers → Apple**, add the
   bundle ID to **Client IDs** after the Services ID, separated by a comma:
   `com.litojace.elementarena.web,com.litojace.elementarena`. Tokens from
   the app are issued to the bundle ID, and Supabase refuses ones for a
   client it doesn't list.
3. **Database.** Nothing to do: migrations 109, 110 and 111 already ran on
   production (they are in `supabase/applied-baseline.txt`), and later ones
   run on their own with each push to `main` ([auto-migrations.md](auto-migrations.md)).
4. **Game server (Render, web service).** Add:
   - `APPLE_TEAM_ID`: your Team ID;
   - `APPLE_KEY_ID`: the Key ID of your Sign in with Apple key;
   - `APPLE_PRIVATE_KEY`: the text of that key's `.p8` file (paste it whole;
     Render keeps the line breaks);
   - `APPLE_APP_BUNDLE_ID`: `com.litojace.elementarena`;
   - `SUPABASE_SERVICE_ROLE_KEY`, if it isn't there yet (raids already use it).
     Keep these on the web service only, never in the repository or the
     static site. Without them the app still signs in with Apple; deleting an
     account then can't revoke Apple's token, and the player is told how to
     remove the app in their Apple Account settings instead.
5. **Allowed origins.** Nothing to do: the server always accepts the app's
   origin (`capacitor://localhost`) next to `CLIENT_ORIGIN`. `CLIENT_ORIGIN`
   now also takes several sites separated by commas.

## Building on a Mac

You need a Mac with **Xcode 26** (App Store uploads must be built with the
iOS 26 SDK) and Node 22.

1. `npm ci --include=dev`
2. Create `apps/client/.env.ios` (git ignores it) with the website's public
   values and the full server address:

   ```
   VITE_SERVER_URL=https://element-arena-np34.onrender.com
   VITE_SITE_URL=https://play.tussletails.com
   VITE_SUPABASE_URL=https://YOUR_GAME_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=your anon key
   VITE_APPLE_SIGN_IN=on
   ```

   Only the public anon key goes here, never the service-role key: the app
   is a file anyone can unpack.

3. `npm run ios:build` checks those settings, builds the game in "ios" mode
   and copies it into the Xcode project (`cap sync ios`). Run it again after
   every change to the game.
4. `npm run ios:open` opens Xcode. Xcode no longer offers "Update to
   Recommended Settings": the project has the safe ones and records Xcode
   27.2 as its last check (`LastUpgradeCheck = 2720`). It keeps iOS 15 as
   the oldest supported version on purpose. If a newer Xcode offers it again,
   press **Cancel** (changes made there make the next `git pull` refuse) and
   update the project in the repo instead. In the **App** target, **Signing &
   Capabilities**: pick your Team, check that **Sign in with Apple** is
   listed (it comes from `App.entitlements`), and let Xcode manage signing.
5. Plug in an iPhone, unlock it and tap **Trust**. The first time, turn on
   **Settings → Privacy & Security → Developer Mode** on the iPhone (it
   restarts). Choose the iPhone in Xcode's device menu and press **Run**.
   Check: sign up, log in, guest play,
   Sign in with Apple, a bot match, a two-phone match, the Plaza, switching
   away and back mid-match, and deleting an account made with Apple.
6. **On an iPad**, the same way: plug it in (USB-C or Lightning), unlock it
   and tap **Trust**; the first time, turn on **Settings → Privacy &
   Security → Developer Mode** on the iPad (it restarts). Choose the iPad in
   Xcode's device menu and press **Run**. Or, without an iPad, choose an
   iPad simulator (iPad mini, iPad Air, iPad Pro 13") in the same menu.
   Check:
   - the game fills the screen in landscape, with no black bars and no
     iPhone-sized window in the middle;
   - turning the iPad over (landscape left and right) turns the game, and
     holding it upright keeps the game sideways;
   - the Lobby, Shop, Fighters, Raids and the Plaza fit, with nothing cut
     off at the edges or under the camera;
   - a bot match plays with touch controls (and, if you have one, with a
     Magic Keyboard or trackpad attached);
   - Sign in with Apple opens Apple's sheet over the game;
   - Settings → App icon changes the Home Screen icon;
   - swiping up from the bottom during a match needs a second swipe to go
     Home, and there is no Split View or Slide Over window from the dock.

## Story mode stays out of the apps

Story mode is being built behind `STORY_MODE_ON` (`src/story/story-flag.ts`).
While it is off, the "ios" and "android" builds leave out its pictures, recorded sounds and
words (`apps/client/build-tools/story-cut.ts`, used by `vite.config.ts`):
about 56 MB of a zipped build on 29 Dec 2026, and more with each chapter. They are known by
where they live (`src/story/`, `src/sounds/**/story-*`,
`src/i18n/areas/story*/`, and the lines a story room sends,
`packages/shared/src/story/lines/c<n>.ts`), so a new chapter needs no change; story content
kept anywhere else would ship. The one exception is the friends' avatars,
public files that Vite copies whole: the cut takes the 18 listed in
`packages/shared/src/story/friend-avatars.ts` out of the finished build, and
empties that list, so the app shows the default avatar for a player who
wears one. The world map and the comics are left out whole
(`src/story/load-screens.ts`, 27 Dec 2026). Some of its code stays (results,
stars, chests, Keepers), along with its styles and its rewards' names, short
descriptions and artwork, because the game's own files import them. No screen
reaches it. The reviewer's notes say so
([app-store-listing.md](app-store-listing.md), sections 3b and 3c).

Turning `STORY_MODE_ON` on puts everything back in the next build of both apps
(`leavesStoryOut` in `story-cut.ts` is the one rule). The website is always
built with the content: an admin account can try the story early there. In the
apps an admin gets the same answer as any player: nothing, and no request.

## Xcode Cloud

Xcode Cloud builds the app on Apple's Macs, each night at about 12:00 AM PT
from `main` and whenever someone presses **Start Build** (the
"App | Default | Archive - iOS" check on GitHub). It only clones the repo, so
`apps/client/ios/App/ci_scripts/ci_post_clone.sh` does what steps 1 and 3
above do on a Mac: installs Node 22, runs `npm ci` and `npm run ios:build`.
Until it existed (1 Dec 2026), every build stopped at "Could not resolve
package dependencies": `CapApp-SPM/Package.swift` points at the Capacitor
packages in `node_modules`.

The settings from step 2 go in App Store Connect instead of a file: the app
→ **Xcode Cloud** → **Manage Workflows** → the workflow → **Environment** →
**Environment Variables**: `VITE_SERVER_URL`, `VITE_SITE_URL`,
`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (tick **Secret**) and
`VITE_APPLE_SIGN_IN` = `on`. Without them the build stops at
`scripts/check-native-env.mjs`, which names what is missing.

Node comes from nodejs.org, not from Homebrew: one fixed version, checked
against its published SHA-256, with up to three tries
(`tests/unit/ios-ci-post-clone.test.ts`). Homebrew stopped three builds on
22 Dec 2026: twice a parallel download tripped over its own file, then its
Node 22 wanted a library Homebrew no longer shipped. To update Node, change the
version and both checksums in the script together. When a build fails, read the
first error in the "Run ci_post_clone.sh script" log: a later one ("Could not
resolve package dependencies", "Failed to catalog app correctly") is often only
its result.

The script must stay executable in git (`git ls-files -s` shows `100755`):
Xcode Cloud skips a script it can't run.

Xcode Cloud also builds with automatic Swift package resolution off, so the
Swift packages' versions are pinned in
`App.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/Package.resolved`
(only `capacitor-swift-pm`; the plugins are local packages in
`node_modules`). After a Capacitor update changes the version in
`CapApp-SPM/Package.swift`, let Xcode update that file (File → Packages →
Resolve Package Versions) and commit it. Until then the script tries to
resolve it on Xcode Cloud itself.

### Nightly builds, and choosing the right one

The nightly schedule is worked out from the runs (10 to 24 Dec 2026: one just
after midnight PT on every night but one, whatever was merged), not read in App
Store Connect. To see or change it: the app → **Xcode Cloud** → **Manage
Workflows** → **Default** → **Start Conditions**
([Apple's page](https://developer.apple.com/documentation/xcode/configuring-start-conditions)).

- **Choose a build by its commit, never as "the newest".** A nightly build
  takes a higher number than the release build made a few hours before, from
  whatever `main` is by then: 1.1 went to review with 584, that night's, and
  not 583, the one tested. Read the commit on the build's page in Xcode Cloud
  before you attach it to a version.
- **Don't press Start Build just before midnight PT.** By default a new build
  cancels the same workflow's build in progress.

### TestFlight from Xcode Cloud

To have the "Default" workflow's builds reach the
testers on TestFlight, in App Store Connect → the app → **Xcode Cloud** →
**Manage Workflows** → **Default**:

1. **Actions → +** → **Archive**, platform **iOS**, deployment preparation
   **TestFlight and App Store**.
2. **Post-Actions → +** → **TestFlight Internal Testing**, and pick a group
   of testers (create one under **TestFlight → Internal Testing** first:
   people in the App Store Connect team).
3. Save. The next build archives and uploads; it reaches
   TestFlight after Apple processes it (often 10–30 minutes), and testers
   get a notification from the TestFlight app.

Xcode Cloud numbers its builds itself, so every upload has a higher build
number without editing the project. The **version** (1.0, 1.1…) is still
`MARKETING_VERSION` in the project: raise it for each App Store release,
since the in-app update notice compares it (below), with Android's
`versionName` (`tests/unit/store-version.test.ts` keeps them the same). It is
2.0 for the next release, as 1.2 has been on the App Store since 30 Dec 2026:
App Store Connect takes no new build for a version that is already out.

## The update notice

The app carries its own copy of the game, so it falls behind the server
until the player installs a newer one. On connecting, the server sends the
App Store's version of the app (`apps/server/src/app-store.ts`, from
Apple's public lookup, kept 15 minutes) and the skills it knows. Once a
launch, in the Lobby or the Plaza (`apps/client/src/app-outdated.ts`):

- the App Store has a higher version than the app: **"A new version is
  out"** with **Update**, which opens the game's App Store page, and
  **Later**;
- the server has skills the app lacks, but the store has nothing newer (the
  update is in review, or the game isn't on the store yet): **"An update is
  on its way"**, with no button.

Apple's lookup can take some hours after a release to show the new version.
TestFlight builds get the same notices; TestFlight itself tells testers
about new builds.

## TestFlight and the App Store

**Live:** version 1.1 since 24 Dec 2026, built from `cfb6c90` (1.0 since 21 Dec
2026, from `1957671`), at
https://apps.apple.com/app/id6834571864 (`APP_STORE_URL` in
`apps/server/src/app-store.ts`). Players on an iPhone or iPad are sent there
by the website ([website.md](website.md), "The iPhone and iPad app") and,
once, by the game in Safari (`apps/client/src/iphone-app-offer.ts`). The
public TestFlight link is no longer given out; TestFlight is for testing
the next version. The steps below set up the first release and still hold
for each upload.

1. In [App Store Connect](https://appstoreconnect.apple.com/), create the
   app with the same bundle ID.
2. In Xcode, set the version (Marketing Version) and build number, choose
   **Any iOS Device**, then **Product → Archive → Distribute App → App
   Store Connect**. The build shows up in TestFlight after processing.
   The project starts at version 1.0, build 1, which is right for the first
   upload. Every later upload needs a higher build number (App target →
   **General** → Identity), even for the same version: App Store Connect
   refuses a build number it has seen.
3. Fill in the listing:
   - **Privacy:** the privacy policy URL, `https://play.tussletails.com/privacy.html` (`apps/client/public/privacy.html`; the game links to it from the menu and the sign-in panel), and the privacy
     answers: email address and user ID (accounts), gameplay content
     (matches, progress), and performance data (`arena-perf` logs frame
     rates, device memory and cores without the account; `arena-load` logs
     load times with it, so answer "linked").
   - **Age rating** questionnaire: choose **13+**. The game asks for a
     birth month and year before anyone makes an account and refuses
     under-13s (`apps/client/src/age-gate.ts`), and the privacy policy says
     it isn't for children under 13. Also: cartoon fighting. **Messaging and
     Chat: yes** (party, room and nearby chat, and messages between friends;
     text filtered on the server, links and contact details refused; quick
     chat only with strangers and for guests; report from a message, block,
     mute, chat off with the gear in the chat; docs/chat-plan.md).
     User-generated content: chat only. Party, room and nearby chat aren't
     stored; messages between friends are (the last 200 per pair, deleted
     with either account). Social media: no (no feed). Apple lists Messaging
     and Chat under 4+, so the rating stays 13+ from the age gate. App
     Privacy: add "Other User Content", **collected** (friends' messages are
     stored on our server), **linked to the user** (they carry account IDs),
     purpose App Functionality, not used for tracking.
   - **App Review notes:** a demo account (email and password), and that
     _Battle an AI bot_ plays a full match alone. The game server must be
     awake and healthy while Apple reviews.
   - **Support URL:** `https://play.tussletails.com/support.html`
     (`apps/client/public/support.html`). App Store Connect requires one.
   - **Pricing:** Free, with one In-App Purchase, the Founder Pack
     (Non-Consumable, $9.99, once per account; [founder-pack.md](founder-pack.md)).
     Selling it needs the Paid Apps Agreement, tax and banking forms
     (founder-pack.md, "What the owner must do"); selling coins on their
     own was put off ([iap-research.md](iap-research.md)).
   - Screenshots in landscape, made by the script in
     [app-store-screenshots.md](app-store-screenshots.md). App Store Connect
     shows which iPhone sizes it requires. Since the app runs on iPad, it
     also requires **iPad screenshots** (the 13" iPad size, 2752 × 2064 in
     landscape): the script makes those too, in the game's iPad layout.
4. Submit for review.

## Account deletion and Apple

When a player signs in with Apple in the app, the app hands Apple's
one-time authorization code to the server (`POST /api/account/apple`). The
server trades it with Apple for a refresh token, checks that Apple's answer
names the same Apple account the player is signed in with, and keeps the
token (migration 111). When the player deletes their account, the server
revokes the token with Apple first, then deletes the account. If Apple
refuses, the account is deleted anyway, as Apple asks.

Players who signed in with Apple **on the website** have no kept token (the
website's sign-in goes through Supabase's page), so deleting their account
can't revoke it; they're told how to remove the app in their Apple Account
settings. Signing in once in the iOS app keeps a token for them too.
