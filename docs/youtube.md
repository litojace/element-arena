# YouTube

The game's YouTube channel, run by Claude sessions through Google's YouTube
Data API, the way [Instagram](instagram.md) runs through Meta's. The owner's
order (26 Dec 2026): the codes live in GitHub Secrets and are never printed
or asked for in a chat; videos go out from a workflow started by hand on
`main`; the privacy is always written; the first test is private; nothing
goes out before the owner approved it and answered whether it is made for
kids; 2.0's pictures wait for 2.0.

What may be said and shown is the same as on Instagram: the rules at the top
of [instagram.md](instagram.md), and "Reels first" there.

## Run it

Actions → **YouTube** → Run workflow, on `main`, or:

```bash
gh api -X POST repos/litojace/element-arena/actions/workflows/youtube.yml/dispatches \
  -f ref=main -f 'inputs[command]=check'
```

| Command             | What it does                                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `check`             | Signs in, names the channel, compares it with the plan, lists what is on it (title, day, length, privacy). Reads only. |
| `list`              | The plan's videos: draft (and why), ready, or how YouTube has them.                                                    |
| `status <id>`       | One video as YouTube has it.                                                                                           |
| `upload <id>`       | Sends an approved video, once, and reads it back.                                                                      |
| `publish <id>`      | Makes a private video public, on an approval of its own.                                                               |
| `comments`          | The last two weeks' published comments we haven't answered, without names.                                             |
| `reply <id> <text>` | Answers one comment on our channel, once.                                                                              |

`check` is the only way to learn whether the three secrets are there: a
session can't list them. The code is `scripts/youtube/` (`publish.mjs` is the
way in, `rules.mjs` every reason to refuse); tests are in
`tests/unit/youtube/`.

## The rules

**A video is an entry in `scripts/youtube/plan.json`**, changed by a pull
request. One without the owner's answers is a draft: the script refuses it
before any request.

| Field                                        | Meaning                                                                                                                                                                                                               |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `file`                                       | An `.mp4` in `apps/site/social/`                                                                                                                                                                                      |
| `title`, `description`, `tags`, `categoryId` | YouTube's own limits are checked; `"20"` is Gaming                                                                                                                                                                    |
| `privacyStatus`                              | Required: `private`, `unlisted` or `public`. YouTube takes a missing one as public                                                                                                                                    |
| `madeForKids`                                | Required: `true` or `false`, the owner's answer for this video. Their answer for the game's videos is no (`madeForKidsAnswer`); show it with each approval                                                            |
| `approved`                                   | Required: `{ "words": "…", "at": "2027-01-02T10:00:00-08:00", "for": "public" }`: the owner's own words, when, and who they said may see it (`private`, `unlisted`, `public` or `scheduled`). It must match the entry |
| `publicApproved`                             | The owner's separate yes (`words`, `at`) to make a private video public with `publish`                                                                                                                                |
| `notThese`                                   | Optional: ids of videos on the channel checked to be other films                                                                                                                                                      |
| `publishAt`                                  | Optional: when YouTube makes a private video public by itself                                                                                                                                                         |
| `test`                                       | `true` for a test: only ever private                                                                                                                                                                                  |
| `shows2_0`                                   | Required: whether it shows anything of 2.0. `true` waits for the plan's `release2_0`, the day 2.0 is out                                                                                                              |
| `videoId`                                    | YouTube's id, written here after the upload                                                                                                                                                                           |

- **Never twice.** Before it sends, `upload` reads every video on the channel
  and refuses if the entry's mark (a tag, `tt-id-<id>`) or its `videoId` is
  there, or if the list can't be read. The owner also posts films by hand: a
  video with the same title, the same length (within 1.5 s) or no length yet
  may be this film, so it refuses and prints their dates. Ask the lead
  session; ids of videos that are other films go in `notThese`. A film cut to
  another length under another title isn't caught: look at `check`'s list. A
  private `test` may repeat a film posted by hand, and says so. After a cut it asks YouTube
  how far the same upload got. When it says "look at the channel", run `list`
  before anything else.
- **Read back.** After `upload` and `publish` it reads the video from YouTube
  and fails with "NOT AS ASKED" if the privacy, the answer about kids or the
  time differs. Then open YouTube Studio at once.
- **After an upload**, write its `videoId` in the plan.
- **The logs are public.** They hold no code, token, upload address or
  Google's error text. Comments are printed without names, e-mail addresses or
  phone numbers, and `check` leaves out the title and id of a video that
  isn't public. The answer typed for `reply` is public anyway.
- **Only this workflow, only main.** The workflow and the script both refuse
  another branch, and no other workflow or branch may ever use the three
  codes (`tests/unit/youtube/` checks the workflows on main). GitHub itself
  doesn't stop someone who can push a branch, so this is a rule for sessions
  to keep. The owner chose it over a click of theirs before each run (26 Dec:
  "Giữ như cũ đi vì t cũng ko rãnh đi bấm duyệt"): they approve in chat, a
  session runs the workflow.
- **No command deletes** a video or a comment.
- **Quota:** 100 uploads a day, and 10,000 units a day for the rest (a read is
  1, a change or an answer 50).

## What the owner does

1. In Google Cloud Console, the project with the YouTube Data API: an OAuth
   client, the app set to **In production**. A refresh token made while it is
   in "Testing" ends after 7 days.
2. Makes a refresh token for the game's channel with the scope
   `https://www.googleapis.com/auth/youtube.force-ssl`.
3. Saves `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` and
   `YOUTUBE_REFRESH_TOKEN` in the repository's Settings → Secrets and
   variables → Actions. Never in a chat.
4. For each video: says yes to that film and its words, and answers whether it
   is made for kids. The yes says who will see it: only us, or everyone.
   Making a private video public later is a yes of its own.

When `check` says `invalid_grant`, the refresh token has ended: steps 1 to 3
again.

**To take the access away**, at any time: remove the app at
[myaccount.google.com/permissions](https://myaccount.google.com/permissions),
signed in with the channel's Google account. The refresh token stops working;
then delete the three secrets in the repository's settings.

## First time

1. Run `check`. The channel is
   [@tussletails](https://youtube.com/@tussletails) (the owner, 26 Dec). While
   the plan has only this handle, the script takes a channel with the same
   handle, for private uploads only. Write the id `check` prints in the plan's
   `channel` before anything others can see.
2. The private test the owner approved (26 Dec: "Cho đăng thử Reel 1.1 riêng
   tư"): `upload 31-update-reel`, the Reel on Instagram since 25 Dec. Its
   `test` mark keeps it private for good.
