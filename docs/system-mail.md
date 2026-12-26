# System mail

Notices and gifts from the team, in the chat's **System** tab (owner,
16 Dec 2026: "the way well-known games send gifts after maintenance").

## What players see

- The chat drawer has a System tab after Friends, for every signed-in
  player (guests included: their account is real). Unread mail and gifts
  still waiting add to the chat button's badge and the tab's count.
- A row is the mail's title, "From the team", and the time it has left.
  Tap it to read the message. Its gift shows as parts: coins (gold), Void
  Shards for one champion, items and titles by name; an item or title the
  player already has says "Already yours".
- One control: **Claim** (gold) while the gift waits, **Claimed** (cream)
  after, **Expired** (dim) when the mail ran out or the team ended it. A
  notice with no gift has no control.
- Claiming opens the reward reveal every reward uses (coins, Void Shards,
  then each item and title), and says what was already yours.
- Read and claimed are kept on the server, so they follow the account
  across devices. Claimed and expired mail stays listed 30 days.

The team writes the title and body in English, and may add its own for
Spanish, Vietnamese, Simplified Chinese, Japanese and Korean (the admin
form's _Translations_): each player reads their language's, or the English
where none was written (`mailText` in `packages/shared/src/mail.ts`). The
team's words are shown as written: plain text, never HTML. Our own words
go through `t()` (`chat.mail.*`, and the database's refusals under
`server.db.mail*`).

## Sending (admins)

`POST /api/admin/mail` (`sendMailSchema` in `packages/shared/src/mail.ts`):

| Field        | What                                                       |
| ------------ | ---------------------------------------------------------- |
| `title`      | 3–60 characters                                            |
| `body`       | 1–1,000 characters                                         |
| `translations` | optional: `{ "vi": { "title", "body" }, … }` for es, vi, zh-Hans, ja, ko, the same lengths; an empty one is left out |
| `gift`       | `null`, or any of `coins`, `shards: {champion, amount}`, `items: [shop item ids]`, `titles: [title ids]` |
| `audience`   | `"all"` or `"player"`                                      |
| `playerId`   | the one account for `"player"`, else `null`                |
| `includeNew` | `"all"` only: also accounts made after it is sent (default no: a maintenance gift is for the players who were here) |
| `hours`      | 1 hour to 60 days                                          |

A gift is the team's choice per mail; there are no default amounts. Each
mail is capped at **50,000 coins** and **500 Void Shards** as a guard
against a typo (an extra zero): send two mails to give more. Items and
titles must be in the catalog, the champion must exist.

Every send and end is in `arena_admin_audit` (`send_mail`, `end_mail`):
who, the title, the gift, the audience and how many accounts it reached.
`GET /api/admin/mail` lists the latest 30 with read and claim counts.

## Sending from the game server

For mail the server owes one player (a refund, a fix), with the service
role only (players can't call it):

```sql
select public.arena_server_send_mail(
  p_player => '<account id>',
  p_title  => 'Coins back',
  p_body   => 'The Colours are gone: here are your coins.',
  p_gift   => '{"coins": 250}',
  p_ref    => 'colours-refund:<account id>',  -- once per ref, ever
  p_hours  => 720,                             -- 30 days to claim
  p_translations => '{"vi": {"title": "Trả lại xu", "body": "…"}}'  -- optional
);  -- returns the mail's id (the same id when the ref was sent before)
```

The `ref` makes a retry safe: the same ref never sends a second mail. The
gift is checked and capped like an admin's. Tell the player's open games
with a `mail` socket event if they should see it at once; otherwise it
shows the next time they sign in.

## How a claim is kept to once

`arena_mail_claim(id)`, in one transaction, with the player's own login:

1. the mail must be for this account (personal, or everyone's and either
   `include_new` or the account made before it), not expired or ended,
   and have a gift;
2. the player's state row is locked, and a claim already made is refused;
3. coins go through `arena_grant(…, 'mail', '<id>')` and shards through
   `arena_grant_shards(…, 'mail', '<id>')`, whose ledgers are unique per
   player, reason and ref (a second guard); shards stop at what that
   champion's Mythical still needs, and none go to a champion whose
   Mythical the player owns;
4. items (a bundle's own items) and titles are added once; one the player
   already has stays as it is, with nothing in its place, and is listed in
   `alreadyOwned`;
5. the state row records when and exactly what was given.

The tables have RLS on and no grants to players; the helpers are revoked
from everyone. `tests/integration/system-mail.test.ts` checks all of it,
`system-mail-routes.test.ts` the routes, `tests/unit/system-mail.test.ts`
the shared rules and the client's store.

## Where the code is

- `supabase/migrations/20261217120000_system_mail.sql`
- `packages/shared/src/mail.ts`: shapes and limits
- `apps/server/src/mail/routes.ts`: the routes; `server.ts` tells open games
- `apps/client/src/chat/mailbox.ts` (store), `mailbox-view.ts` (rows),
  `chat-ui.ts` (the tab), `app/mail-wiring.ts` (loading, the reveal)
- `apps/client/src/themes/poster/mail.css`
