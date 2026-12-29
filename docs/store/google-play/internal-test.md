# Internal test: release text and clicks

For the first upload, in Play Console on a computer. The words on the buttons
come from Google's help pages read through search results, not from Play Console
itself, so a label may differ a little.

## Text to paste

**Release name** (only you see it; 50 characters at most):

```
1.2 (200) internal test 1
```

If the version code Play Console shows isn't 200, use the one it shows.

**Release notes** (keep both tag lines):

```
<en-US>
First Android test of TussleTails!
- Fight in 1v1, 2v2 and free-for-all, raid giant bosses and climb the Spire
- Play as a guest, or log in to bring your progress along
- Something odd? Send a screenshot and the time it happened
</en-US>
```

## Get the file

1. GitHub → **Actions** → the Android run for version code 200 → **Artifacts**
   → download `tussletails-release-aab`.
2. Unzip it. You need the file ending in `.aab`, not `.apk`.

No such artifact means the build found no upload key: tell the session, and
don't upload the debug APK instead.

## The clicks

1. [Play Console](https://play.google.com/console) → **TussleTails**.
2. Left menu: **Test and release → Testing → Internal testing**.
3. **Testers** tab → **Create email list**. Name it `Internal testers`, add your
   own Google account (the one the S26 Ultra's Play Store uses), **Save**. Tick
   the list. Add a feedback email or web address if it asks, then **Save**.
4. **Releases** tab → **Create new release**.
5. If it asks about app signing, keep the **Google-generated key**.
6. **Upload** the `.aab` and wait until it is processed. Check that it shows
   version code 200 and version 1.2.
7. Paste the release name and notes → **Next**.
8. Read what it lists. An **error** stops you: send a screenshot. A **warning**
   doesn't stop an internal test, but send that too.
9. **Save and publish** (it may say **Start rollout to Internal testing**).
10. **Testers** tab → **Copy link**, under how testers join.
11. On the S26 Ultra, uninstall any test APK from GitHub. Open the link with the
    account from step 3, accept, then install from Google Play.

## If it doesn't work yet

- **No link to copy:** the app must first show as published on the track.
- **"Item not found":** the first release is reviewed, which takes hours and
  sometimes a week or more; the link can need a few more hours. Also check the
  phone uses the account on the list.
- Internal testers don't count toward the 12 for the closed test.
