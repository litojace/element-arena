# Terms of use: the Agree panel

Between sign-in and the Lobby, a panel asks a player to accept the Terms of Use.
Google Play asks for this before players add content such as chat and pictures
([user-generated content](https://support.google.com/googleplay/android-developer/answer/9876937)).

**The panel is off.** `TERMS_VERSION` in `packages/shared/src/terms.ts` is
`null`: nobody is asked and nothing links to a Terms page.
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

## To publish it

Only once the owner has read and approved both full pages. In one pull request:

1. Add `apps/client/public/terms.html`, without its draft notice and with the
   date. Add `terms` to `PAGES` and the link rule in
   `apps/site/tools/legal-pages.mjs`, run it, and add the page to the sitemap.
2. Publish the privacy policy's new words with the same date. They include the
   record of agreeing.
3. Link the page from the footers and beside the privacy policy in Settings.
4. Set `TERMS_VERSION` to that date (`"2027-01-05"`). This turns the panel on.
5. After the deploy, open the page on play.tussletails.com. Then build the app: a
   build made earlier never asks.

**To turn it off again,** set `TERMS_VERSION` to `null` and take the page away.

**The legal name never goes in this repository,** which is public. It stands on
the published pages (owner, 27 Dec) and is put in when the site is built, from a
setting the owner types into Render. The pull request that publishes the page
brings that build step.
