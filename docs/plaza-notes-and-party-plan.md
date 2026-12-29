# Plan: playing the fountain with your party

The owner's idea and choice, 29 Dec 2026 ("tính năng party nên được đem qua
bên plaza luôn từ lobby", then "Làm nút chọn"). To build after 2.0 and before
story mode opens to players: until then nobody holds a note. How the notes
work today: `docs/keeper-notes.md` on main.

## The party on the Plaza

- The Lobby's party comes along: who is in it, who is on this Plaza, invite
  and leave from there (leave is red). One shared part with the Lobby's party
  bar, never a second copy.
- A party made in the Lobby stays together on the Plaza, to hang out (owner,
  29 Dec). Today a visitor joins the first copy with room (50 a copy,
  `PlazaWorld.join`), whoever they are with, so friends can be split. A party
  goes to its members' copy, a few places are kept for parties and friends,
  and one that can't fit goes to another copy whole.

## Who hears your notes

A choice on the keys' tray, remembered, **Party** at first:

|                 | Party                                   | Whole Plaza               |
| --------------- | --------------------------------------- | ------------------------- |
| Who hears it    | You and your party (alone: only you)    | Everyone near, as now     |
| How fast        | Fast enough for a real tune             | As now: 0.3 s, 8 in 8 s   |
| Everybody else  | Sees the notes, hears nothing           | Hears them, and may join  |

- The server decides who is sent the sound; the client never just mutes it.
- Settings get a switch that silences other people's notes.
- Blocked players stay unheard and unseen, as now.
- The faster pace needs its own cap on the server, chosen by playing tunes.

## The song steps back

While your keys are open the Plaza's song fades down, and comes back slowly
when you put them away or walk off. The same for a listener while the party
plays. Today the docs say it steps back only during the fountain's show.

## To decide while building

- Party notes and the fountain's answer: proposed that a party's eight notes
  wake it for everyone to see, and that only the party hears it.
- Apps 1.0 to 1.2 must keep working: they know neither the choice nor the bar.
