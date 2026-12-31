"""Sample 2: three comics that turn (funny, eerie, tense), in the council's
direction (B) and with the films' orchestra where the page turns (C). The
sounds are the same on both sides; only the music differs. Data as in
direction_ch1.py, and `library`: (ms, theme, from s in its file, until), which
stops dead at `until`, a page and ms. Chapters 3 and 7 borrow chapter 1's two
loops: their own aren't written.
"""
BONK = [(1840, "story-bonk.m4a", "hit", 0)]
SNORT = [(2300, "story-snort.m4a", "effect", 0)]
SNORE = [(1300, "story-snore.m4a", "effect", 0)]
GIGGLE = [(3400, "story-copy-giggle.m4a", "effect", 0)]
PUFF = [(1000, "story-puff.m4a", "effect", 0)]
BOO = [(1400, "story-boo.m4a", "hit", 0)]
GRUMBLE = [(900, "story-grumble.m4a", "effect", 0)]
CLAP = [(2000, "story-thunder.m4a", "hit", 0)]
WIND, NIGHT, RAIN = "story-bed-wind.m4a", "story-bed-night.m4a", "story-bed-rain.m4a"

#: "...Did that work? Be honest.": the crickets come back.
HONEST = dict(place=NIGHT, place_from=3400)

#: The story's tune under the answer, cut off by "Planted WHAT?".
ANSWER = {
    "why": dict(music=("calm", 800, 0)),
    "holding": dict(),
    "once-before": dict(),
    "planted-what": dict(music_ends=500, sounds=SNORE),
}

STORY = {
    "ch1.askWhy": {
        "gate-wins": dict(place=WIND, sounds=BONK),
        "three-plans": dict(sounds=SNORT),
        **ANSWER, "why": dict(place_ends=0, **ANSWER["why"]),
    },
    "ch3.opening": {
        "gardens": dict(place=NIGHT, sounds=GIGGLE),
        "last-flame": dict(place_ends=1000, sounds=PUFF, music=("trouble", 1000, 0)),
        "boo": dict(music_ends=1400, sounds=BOO, **HONEST),
    },
    "ch7.beat": {
        "a-beat": dict(place=RAIN, sounds=GRUMBLE),
        "plan": dict(place_ends=0, music=("trouble", 0, 0)),
        "the-climb": dict(sounds=CLAP),
    },
}
TURNS = {
    "ch1.askWhy": {
        # The charge, dead on the BONK; "...Ow." has only the wind.
        "gate-wins": dict(library=[(0, "everyday", 32.16, ("gate-wins", 1840))],
                          place=WIND, place_from=2100, sounds=BONK),
        # It starts to be proud of three plans; the SNORT stops it.
        "three-plans": dict(place_ends=0, library=[(300, "everyday", 16, ("three-plans", 2300))],
                            sounds=SNORT),
        **ANSWER,
    },
    "ch3.opening": {
        **STORY["ch3.opening"],
        # The last flame goes out: one violin, which grows until BOO!
        "last-flame": dict(place_ends=1000, sounds=PUFF, library=[(1000, "dread", 32.3, ("boo", 1400))]),
        "boo": dict(sounds=BOO, **HONEST),
    },
    "ch7.beat": {
        "a-beat": dict(place=RAIN, sounds=GRUMBLE),
        "plan": dict(),
        # Its bass and tune come in on "Then we climb"; its end hit leaves for the fight.
        "the-climb": dict(place_ends=0, sounds=CLAP, library=[
            (0, "chase", 7.895, ("the-climb", 7895)), (7895, "chase", 28.35, ("the-climb", 9500))]),
    },
}

CLIPS = [
    dict(comic="ch1.askWhy", first="gate-wins", last="planted-what", for_s=None, bar="Hài · Chương 1"),
    dict(comic="ch3.opening", first="gardens", last="boo", for_s=5, bar="Rùng rợn · Chương 3", before="Chương 3"),
    dict(comic="ch7.beat", first="a-beat", last="the-climb", for_s=None, bar="Gay cấn · Chương 7", before="Chương 7"),
]
SIDES = [
    dict(name="B", label="B · Nhạc của truyện", note="Ít tiếng, chỉ có giai điệu riêng của cốt truyện", pages=STORY),
    dict(name="C", label="C · Thêm nhạc phim", note="Vẫn ít tiếng, dàn nhạc của phim vào ở khúc hài, rùng rợn, gay cấn", pages=TURNS),
]
