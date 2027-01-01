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

**The lead session approves the words** (owner, 31 Dec, about 1:45 PM PT:
"những caption cho reel trên các nền tảng thì m tự duyệt, đừng hỏi t, vì m
rành hơn t"): send it each title and description, never the owner. Films,
covers and going public still need the owner's own yes.

**American English, never British** (owner, 27 Dec), in every title,
description and caption. If an upload ever states its language, it is `en-US`.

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
| `hold <id>`         | Takes the publish time off a private video: it stays private.                                                          |
| `schedule <id>`     | Gives a private video on the channel the plan's `publishAt`, also to move its time.                                    |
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
| `replaces`                                   | Optional: the plan id of an uploaded, still private video this new cut takes the place of ("A new cut")                                                                                                               |
| `md5`                                        | Optional: the approved cut's checksum. Another file under that name is never sent                                                                                                                                     |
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
- **A new cut of a video that waits for its time.** YouTube can't swap a
  video's file. Add an entry with an id of its own and `replaces` naming the
  old one. `upload` first clears the old video's publish time and reads it
  back as private, and only then sends the new cut, so the two are never both
  public. If anything stops it in between, neither goes public. It refuses
  when the old video is public already: that is the owner's call. With `md5`
  set, `upload` may run before the new cut is on main: it holds the old video
  back, then stops, and a second run sends the film.
- **Stopping or moving a release.** On the owner's word: `hold <id>` clears the
  time at once, whatever the plan says. To move it, change `publishAt` and
  `approved` in the plan by a pull request, then run `schedule <id>`. After a
  hold that lasts, take `publishAt` out of the plan too, or the next
  `schedule` would bring the old time back. Neither touches a video that is
  public, and `schedule` refuses one that a new cut replaces.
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

## Reels go up here the same day (owner, 27 Dec)

Asked "Reel Instagram duyệt rồi thì đăng công khai luôn lên YouTube cùng ngày
không?", the owner answered "Đăng cả YouTube luôn". So a Reel they approve for
Instagram also goes public here that day, at the same time. It covers nothing
else: each film still needs its own yes, one that shows 2.0 waits for 2.0, and
replies, community posts and other films need the owner's word first.

- The words come from the approved Instagram caption, with "link in bio"
  replaced by the App Store link and `https://play.tussletails.com`, and
  `#shorts` in the title.
- **On time without a run at that minute:** a run can wait an hour or more for
  a runner. So upload in the morning, private, with `publishAt` at the Reel's
  time (`"for": "scheduled"` in the approval): YouTube makes it public by
  itself. Read it back after the upload, and again with `status` once its time
  has passed.

**Catching up** (owner, 27 Dec: "có còn reel nào bữa giờ đăng mà chưa đăng
trên youtube thì đăng luôn nha"): Reels already on Instagram and missing here
go up too, one a day. Compared that day by title and length: `27-teams-reel`
and `26-ffa-reel` were missing and are in the plan. `24-showcase` and
`08-skins` are never uploaded (the owner, that day: "Bỏ qua hai reel skin").
The duel (`25-duel-reel-repost`), the iPad, the App Store and the Christmas
Reels are on the channel, posted by hand: never send them again.

## What the owner does

1. In Google Cloud Console, the project with the YouTube Data API: an OAuth
   client, the app set to **In production**. A refresh token made while it is
   in "Testing" ends after 7 days. Publishing the app needs three things
   filled in on Google Auth Platform's Branding page: the home page
   (`https://tussletails.com/`), the privacy policy
   (`https://tussletails.com/privacy`) and the authorized domain
   (`tussletails.com`). Leave the logo empty.
2. Makes a refresh token for the game's channel with the scope
   `https://www.googleapis.com/auth/youtube.force-ssl`.
3. Saves `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` and
   `YOUTUBE_REFRESH_TOKEN` in the repository's Settings → Secrets and
   variables → Actions. Never in a chat.
4. For each video: says yes to that film, and answers whether it is made for
   kids (the lead session approves its words). The yes says who will see it: only us, or everyone.
   Making a private video public later is a yes of its own.

When `check` says `invalid_grant`, the refresh token has ended: steps 1 to 3
again.

**To take the access away**, at any time: remove the app at
[myaccount.google.com/permissions](https://myaccount.google.com/permissions),
signed in with the channel's Google account. The refresh token stops working;
then delete the three secrets in the repository's settings.

## Where it stands

- **27 Dec:** `check` signed in to
  [@tussletails](https://youtube.com/@tussletails), and the plan now holds its
  id. The private test the owner approved (26 Dec: "Cho đăng thử Reel 1.1
  riêng tư") went up once as `7j8kbjz5cw0`, read back as private and not made
  for kids. Its `test` mark keeps it private for good.
- **Posted by the owner by hand before that**, all public (by their
  titles and lengths): the duel of Cindrake and Sunbara (14 Dec), the iPad Reel (19 Dec), the App Store Reel
  (22 Dec), Reel 1.1 and the Christmas Reel (25 Dec). Don't post these again.
