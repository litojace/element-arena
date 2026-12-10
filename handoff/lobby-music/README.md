# Lobby music handoff (owner approved, 10 Dec 2026)

The owner chose **V1** of Arena Stance for the Lobby (and so the Plaza).
They listened to its loop seam and approved it as it is: no extra fade.

- `Arena_Stance-source.mp3`: the owner's Gemini file (178.5 s, MP3).
- `lobby-v1-preview.m4a`: the preview the owner approved.

How V1 was made from the source (ffmpeg):

    ffmpeg -ss 0.08 -to 176.12 -i Arena_Stance-source.mp3 \
      -af "atempo=0.92,bass=g=2:f=150,treble=g=-3:f=6000,lowpass=f=9000,loudnorm=I=-16:TP=-1.5:LRA=11" \
      -ar 44100 -c:a aac -b:a 128k lobby.m4a

0.08 s and 176.12 s trim the digital silence at each end. The song ends on a hard stop.
This branch is a handoff only, never merged.
