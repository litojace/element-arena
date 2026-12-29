# Play Console → App content: answers to copy

**Draft for the owner to approve and enter.** Checked on 29 Dec 2026 against
the code on `main` (25df7ca) and the live privacy page. The order follows
Google's help page; Play Console may show the cards in another order or word
them a little differently. **If a question isn't here, stop and ask rather
than guess.**

## Settle these two first

They are legal wording, so they are yours to approve. Neither blocks internal
testing. Settle both before the closed test, which needs App content finished.

1. **The privacy policy names only the iPhone app** in its first lines, and
   says the phone's model and system version are sent "in the iPhone app".
   The Android app sends them too (`native.ts`, `loadDeviceInfo`).
2. **There are no terms of use.** Google's
   [user-generated content policy](https://support.google.com/googleplay/android-developer/answer/9876937)
   asks that players accept terms before they post (chat, player pictures).
   The game has filters, report, block and mute, but nothing to accept.

## 1. Privacy policy

`https://tussletails.com/privacy/`

## 2. Ads

Does your app contain ads? **No.**

## 3. App access

**All or some functionality is restricted.** Add one set of instructions:

| Field        | Value                                                 |
| ------------ | ----------------------------------------------------- |
| Name         | `Demo account`                                        |
| Username     | **OWNER:** the demo account's email                   |
| Password     | **OWNER:** its password. Type it only in Play Console |
| Instructions | the text below                                        |

```
Tap Log in and use the email and password above. No code or second step is needed.
Without an account: confirm a birth month and year (13 or older), then tap Play as a guest.
To play a full match alone: in the Lobby tap PLAY, then Vs AI, then Easy. No other player is needed.
Move with the left joystick. Aim and cast with the buttons on the right.
Friends and typed chat need an account, which the demo account has.
The game is in landscape only and needs an internet connection.
```

**OWNER, make the demo account:** a normal email account, not your own, not a
guest. Confirm its email. Play it to **level 6** (raids open at 2, missions 3,
the Plaza 4, the Shop 5, ranks 6). Add one friend and send a message, so Friends
isn't empty. Leave the language in English. The one made for Apple works too
if it meets this.

## 4. Content rating

Start the questionnaire: your email, category **Game**. Then:

| Topic                                     | Answer                                                                |
| ----------------------------------------- | --------------------------------------------------------------------- |
| Violence                                  | **Yes**: cartoon or fantasy, creatures fighting, in every match       |
| Blood, gore, realistic or sexual violence | No. A beaten fighter is knocked out                                   |
| Violence against humans or real animals   | No: made-up creatures only                                            |
| Fear or horror                            | No                                                                    |
| Sexual content or nudity                  | No                                                                    |
| Bad language, crude humor                 | No. Chat is filtered                                                  |
| Drugs, alcohol, tobacco                   | No                                                                    |
| Gambling, real or simulated               | No                                                                    |
| Users can interact or exchange content    | **Yes**: chat, messages, names, pictures. Filter, report, block, mute |
| Shares the user's location with others    | No                                                                    |
| Digital purchases with real money         | **No** in this version. Changes to Yes before anything is sold        |
| Paid random items (loot boxes)            | No                                                                    |
| Web browser or search engine; news        | No                                                                    |

The topics are what this questionnaire covers; its exact wording is only
visible in Play Console. Save the rating it gives you. Fill it in again when
real money comes.

## 5. Target audience and content

- Age groups: tick **13–15**, **16–17** and **18 and over**. Nothing under 13
  (the game's age gate refuses them).
- If it asks whether the store page could **appeal to children** without
  meaning to: I suggest **Yes**, honestly. The creatures are cute, and Google
  questions listings like that. **OWNER** decides. Not checked: what label
  Google then shows.
- "Restrict minor access": leave off. It is for 18+ apps.

## 6. Data safety

| Question                                                | Answer                                                   |
| ------------------------------------------------------- | -------------------------------------------------------- |
| Does your app collect or share any required data types? | **Yes**                                                  |
| Is all of it encrypted in transit?                      | **Yes**                                                  |
| How can users create an account?                        | **Username and password** (email and password)           |
| Delete account URL                                      | `https://tussletails.com/privacy/#deleting-your-account` |
| Can users ask to delete some data but keep the account? | **No** (optional question)                               |

Tick only these data types. For every one: **Collected: yes. Shared: no.
Processed ephemerally: no.**

| Data type                                       | What it is                                                | Required? | Purposes                              |
| ----------------------------------------------- | --------------------------------------------------------- | --------- | ------------------------------------- |
| Personal info → **Name**                        | The player name                                           | Required  | App functionality, Account management |
| Personal info → **Email address**               | Accounts by email; guests give none                       | Optional  | App functionality, Account management |
| Personal info → **User IDs**                    | The account's ID and friend code                          | Required  | App functionality, Account management |
| Photos and videos → **Photos**                  | A player's own avatar picture                             | Optional  | App functionality                     |
| Messages → **Other in-app messages**            | Messages between friends, the last 200 a pair             | Optional  | App functionality                     |
| App activity → **Other user-generated content** | Reports a player sends                                    | Optional  | App functionality                     |
| App activity → **Other actions**                | Matches, progress, coins, items, friends                  | Required  | App functionality                     |
| App info and performance → **Diagnostics**      | Frame rates, load times, dropped connections, phone model | Required  | App functionality, Analytics          |

Leave everything else empty: location, financial info and purchase history,
health, contacts, calendar, audio, files, web history, installed apps, crash
logs, and device or other IDs.

Why "Shared: no": Supabase, Render, Resend and Cloudflare only work for the
game, which Google doesn't count as sharing. Party, room and Plaza chat is kept
in memory only while the chat is open; the messages row covers it.

**Before you submit,** Google compares this with the privacy policy.

## 7. Advertising ID

Does your app use an advertising ID? **No.** (The test APK of 29 Dec asks for no
`AD_ID` permission.)

## 8. The other declarations

| Card               | Answer                                        |
| ------------------ | --------------------------------------------- |
| Government apps    | No                                            |
| Financial features | My app doesn't provide any financial features |
| Health             | My app doesn't have any health features       |
| News               | No                                            |

The names of these cards were confirmed only indirectly.

## What was read, and what wasn't

Checked in the code: every feature and data row. Google's help pages
([App content](https://support.google.com/googleplay/android-developer/answer/9859455),
[data safety](https://support.google.com/googleplay/android-developer/answer/10787469),
[target age](https://support.google.com/googleplay/android-developer/answer/9867159),
[account deletion](https://support.google.com/googleplay/android-developer/answer/13327111))
were read only as search results, since that site is blocked from here. Not
checked: Play Console itself.
