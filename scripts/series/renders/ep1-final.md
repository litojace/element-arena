# Episode 1: the final file

The owner approved the whole film on 1 January 2027, a little after 4:03 AM PT:
"Duyệt tập 1", and the film with Voltkit's new goggles the same day, about
8:32 PM PT: "Duyệt cả hai" (both told by the coordinator). **It is locked.**
Posted nowhere; when and where is the owner's call.

|                                    | The film                                                           | Before the goggles                                                                     |
| ---------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| File, in `scripts/series/renders/` | `do-not-open-ep01-the-box.mp4`                                     | `do-not-open-ep01-the-box-before-goggles.mp4`                                          |
| SHA-256                            | `1d3a4b0b2435e212aadb74971a24ed6b9e1f73323aa33046047c653a4183a57d` | `be0c099307d23a62d161ae99ddbd2f7630826c32b15c6986fbcede9a801a006b`                     |
| Size                               | 45,232,584 bytes                                                   | 45,236,035 bytes                                                                       |
| Name until the owner's yes         | `ep1-do-not-open-1080-goggles-draft.mp4`                           | `ep1-do-not-open-1080.mp4`                                                             |
| Drawn by                           | `44ba1fa66`                                                        | `10548a382`; pictures 2736–2897 (1:31.2–1:36.6, the door from the road) by `13ae5f811` |

Both: 175.000 s, 5250 pictures at 30 a second, 1080 x 1920, H.264, BT.709.
The sound is one and the same stream: AAC, 48 kHz, −15.6 LUFS, highest peak
−1.9 dBFS, MD5 `d66ddc8fa71891b9151fcbf0fd91d1cc`. Only the goggles and their
strap differ; side by side: `ep1-goggles-approved-new.mp4`.

To see that a copy is this one: `sha256sum <file>`. The sound's MD5:
`ffmpeg -v error -i <file> -map 0:a -c copy -f md5 -`.

## Left as it is, on purpose

- 0:42.60: Pyranda's body goes 0.7 of a point to and fro as he walks off.
- 0:37.57 and 0:42.73: a light spot at Pyranda's heel for a few pictures, where
  the dark foot goes over into the coat.
- 1:46.13 and 1:46.17: Voltkit trips and turns over; a leg's line goes in one
  picture, and his legs change places with his body.
- 2:06.67–2:07.3: a soft pale spot at Mossloth's heel.
- From about 2:32 the lower cup of the goggles touches the top of Voltkit's
  brow; the brow and the worry still read.
- 0:27.5–0:30, the open door: its iron runs round the free edge and ends in a
  point on the outer face. From the road (1:34) the straps are at the hinges.

Nobody here could listen to the sound: it was measured. The pictures were
compared and checked by machine from first to last, and looked at one by one only
where something had changed.
