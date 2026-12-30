# Closed test: release text and clicks

For the build that asks testers to agree to the Terms of Use. The words on the
buttons come from Google's help pages, not from Play Console itself, so a label
may differ a little.

## Before you start

- Done on December 30, 2026: the Terms and privacy pull request (#2074) is
  merged, and these two pages are live:
  <https://play.tussletails.com/terms.html> and
  <https://play.tussletails.com/privacy.html>.
- Play Console's **Dashboard** shows the app's setup finished
  ([store-page.md](store-page.md), [app-content.md](app-content.md)).
  Until then, **Create new release** can stay gray.
- The build works with the server that is live that day. **Never a 2.0 build
  before 2.0's server is live.**

## The build

**Version 1.2, version code 205:**
[Android run 205](https://github.com/litojace/element-arena/actions/runs/52822431831),
built from #2074's merge (d8a124c79) and signed with the upload key. It asks for
the Terms and leaves the unopened story out. GitHub keeps the file until
March 30, 2027.

Codes 204 and lower have no Terms panel: don't use them for this test.

1. Open the run's link → **Artifacts** → download `tussletails-release-aab`.
2. Unzip it. You need the file ending in `.aab`, not `.apk`.

## Text to paste

**Release name** (only you see it; 50 characters at most):

```
1.2 (205) closed test 1
```

**Release notes** (keep both tag lines):

```
<en-US>
Welcome to the TussleTails test!
- Fight in 1v1, 2v2 and free-for-all, raid giant bosses and climb the Spire
- New: the game asks you once to agree to our Terms of Use
- Something odd? Send a screenshot and the time it happened
</en-US>
```

## The clicks

1. [Play Console](https://play.google.com/console) → **TussleTails** → **Test
   and release → Testing → Closed testing**.
2. Next to the closed track, choose **Manage track**. (**Create track** makes
   one if there is none.)
3. **Countries / regions** tab: add each country your testers' Google accounts
   are in.
4. **Testers** tab → **Create email list**. Name it `Closed testers`, add 15 to
   20 Google account emails, **Save**, and tick the list. Add a feedback email
   or web address if it asks, then **Save**.
5. **Releases** tab → **Create new release** → **Upload** the `.aab`. Check that
   it shows 205 and version 1.2.
6. Paste the release name and notes → **Next**.
7. Read what it lists. An **error** stops you: send a screenshot. Send a
   **warning** too, before you go on.
8. **Save and publish**. If Play Console then lists the change under
   **Publishing overview**, send it for review there.
9. Google may review the release first; its help pages give no time. Once it is
   published: **Testers** tab → **Copy link**. Put it in the
   message in [testers.md](testers.md) and send it.

## Look at it first yourself

Before the testers get the link, on the S26 Ultra:

1. **Leave the internal test first:** open the internal test's link and choose to
   leave. Google gives nobody in an internal test the closed test's build.
2. Open the closed test's link, accept, then install or update from Google Play.

Anyone else who was an internal tester does the same.

| Try this                                      | It should                                         |
| --------------------------------------------- | ------------------------------------------------- |
| Open the game with your account               | Ask you to agree to the Terms, before the Lobby   |
| Tap **Terms of Use**, then **Privacy policy** | Open the live pages, with the right name and date |
| Tap **Agree**, close the game, reopen         | Go straight to the Lobby, without asking again    |
| Play as a new guest                           | Ask the guest once too                            |

If you already agreed on the website with the same account, the app doesn't ask:
use a new guest to see the panel.

## The 14 days

- Google counts **12 testers who stay opted in for the last 14 days in a row**.
  Internal testers don't count.
- A tester who leaves and comes back starts again from day one. Google's pages
  don't say that a newer build restarts anyone's count.
- Keep notes of what testers say and what you change. Google asks for both when
  you apply for production.
