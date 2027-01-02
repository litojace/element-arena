# Terms of use: the Agree panel

Between sign-in and the Lobby, a panel asks a player to accept the Terms of Use.
Google Play asks for this before players add content such as chat and pictures
([user-generated content](https://support.google.com/googleplay/android-developer/answer/9876937)).

**The switch** is `TERMS_VERSION` in `packages/shared/src/terms.ts`: the day the
Terms take effect, or `null` for no panel and no links.
`tests/unit/terms-page-live.test.ts` fails when it is set without the page, or
the page is there without it.

## How it works

- **Who:** new and existing players, guests too, once for each `TERMS_VERSION`.
  A small correction to the page keeps the old date and asks nobody.
- **The panel** (`apps/client/src/screens/terms-gate.ts`): the Terms and the
  privacy policy, **Agree**, **Log out** and **Delete account**.
- **When** (`apps/client/src/legal/terms-agreement.ts`): never during a match or
  while watching one; those players are asked at the next start. An invite link
  waits for the yes, then joins.
- **If the server doesn't answer in 5 seconds,** the game opens and asks at the
  next start.
- **What is kept:** the version and the time, in `arena_terms_agreements`
  (migration `20261227150000`). It goes with the account.
- **The server never refuses anyone** for not agreeing
  (`apps/server/src/legal/terms-routes.ts`). Apps 1.0, 1.1 and 1.2 have no panel
  and play on as before.

## The pages

| Page           | Source                            | Players read it at                                              |
| -------------- | --------------------------------- | --------------------------------------------------------------- |
| Terms of Use   | `apps/client/public/terms.html`   | `play.tussletails.com/terms.html`, `tussletails.com/terms/`     |
| Privacy policy | `apps/client/public/privacy.html` | `play.tussletails.com/privacy.html`, `tussletails.com/privacy/` |

`node apps/site/tools/legal-pages.mjs` writes the website's copies. The iPhone
and Android apps carry neither page: they open the live one, so an app never
shows an old text, a blank or a placeholder.

## The legal name

This repository is public, so the name is never in it. Both pages hold
`{{LEGAL_NAME}}`, and `scripts/legal-name.mjs` puts the name in when Render
builds the site. Without the name, Render's build **stops with a message** and
the site already live stays up. No log shows the name. Builds elsewhere (tests, a
developer's machine) show "Sample Name (not a published page)".

The name is readable by anyone who opens the published page; only the repository
stays without it.

**Before the pull request that publishes the pages is merged,** the owner types
it into Render, at [dashboard.render.com](https://dashboard.render.com), once for
each of the three services **2D-POKEMON** (the game), **element-arena** (the
server, which builds the same pages) and **element-arena-site** (the website):

1. Open the service, then **Environment** in its left menu.
2. Under **Environment Variables**: **Edit** if it is shown, then **Add variable**.
3. Key: `LEGAL_NAME`. Value: the name exactly as the pages should say it. Copy
   and paste it, so all three are the same.
4. In the save menu, choose **Save only**. The merge then starts the build.

To change the name later, change it in all three and choose **Save, rebuild, and
deploy**.

## To publish a change

1. The owner reads and approves the words first.
2. Edit the source page and run `node apps/site/tools/legal-pages.mjs`.
3. For a change that matters, put the new day in the page (twice) and in
   `TERMS_VERSION`: everyone is asked again. A small correction keeps both.
4. After the deploy, open the four addresses above. Only then build the apps: a
   build asks for the version it was made with.

## To publish 2.0's words

The owner approved them on January 1, 2027
([legal-2-0-changes.md](legal-2-0-changes.md)). They wait in
`apps/client/legal-drafts/`, and the owner says yes once more on the day.

| When                                                                        | Command                                                  | What goes up                     |
| --------------------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------- |
| With 2.0's server, before the app is built for Apple                        | `node scripts/publish-legal-drafts.mjs terms 2027-01-05` | The Terms and the privacy policy |
| Right before `COIN_PACKS_ENABLED` is switched on, never before 2.0's server | `node scripts/publish-legal-drafts.mjs coin-packs`       | The Support page's three answers |

- **The day is given there and nowhere else.** The command puts it on both pages
  and in `TERMS_VERSION`, so every player is asked to agree again. Use the day the
  merge reaches players.
- The command changes files in the checkout, writes the website's copies and
  deletes the drafts it used. Players get it with the merge. The legal name stays
  `{{LEGAL_NAME}}` and comes from Render as before.
- If a live page gets new words first, `tests/unit/legal-drafts.test.ts` fails:
  bring them into the draft.

**To take the panel away,** set `TERMS_VERSION` to `null` and remove the page
with its links.
