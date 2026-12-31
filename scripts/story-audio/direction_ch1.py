"""Sample 1: how chapter 1's first two comics sound in the council's direction,
as data: what each page's music does, its place if it has one, and its one
sound. Times are ms into the page, as in the comic's own files; pitches are
semitones that bring a recording to the Keepers' C major.
"""
HUM = -1.62  # A flat 3 +27 cents to 35 under G3: flat as the script asks, until the finale.
SOUR = 3.39  # 209 Hz up to 254: 50 cents under DO, on purpose now.

PAGES = {
    "ch1.opening": {
        "road": dict(place="story-bed-meadow.m4a", sounds=[
            (300, "story-hum.m4a", "plot", HUM), (1100, "story-sour.m4a", "plot", SOUR)]),
        "why": dict(),
        "wake": dict(sounds=[(1000, "story-snore.m4a", "effect", 0)]),
        # The valley stops dead before the KRUMP, and the music comes out of it.
        "burst": dict(place_ends=0, sounds=[(300, "story-burst.m4a", "hit", 0)],
                      music=("calm", 800, 0)),
        "reply": dict(sounds=[(2050, "story-rumble.m4a", "effect", 0)]),
    },
    "ch1.planA": {
        # "Now hold still a second. Feel that?": the valley does, then the Hum.
        "feel-that": dict(place="story-bed-meadow.m4a", place_ends=2900, sounds=[
            (3700, "story-hum.m4a", "plot", HUM)]),
        # "Ours is the first note: DO." The tune starts on it, over the Hum.
        "the-hum": dict(sounds=[(300, "story-hum.m4a", "plot", HUM)], music=("calm", 3000, 0)),
        "it-naps": dict(),
        "every-morning": dict(sounds=[(1740, "story-bonk.m4a", "hit", 0),
                                      (2150, "story-keeper-note.m4a", "note", 0)]),
        "this-week": dict(music=("trouble", 0, 0), sounds=[
            (2950, "story-stone-lands-1.m4a", "effect", 0)]),
        "wonky": dict(),
        "bulldoze": dict(music=("calm", 0, 16)),
        "coming-with-me": dict(),
    },
}

BETWEEN = "Trận đấu ở giữa được lược bớt"
#: The film: each comic from a page's opening to some seconds into another.
CLIPS = [
    dict(comic="ch1.opening", first="road", last="reply", for_s=None),
    dict(comic="ch1.planA", first="feel-that", last="coming-with-me", for_s=5.2, before=BETWEEN),
]
SIDES = [
    dict(name="A", label="A · Hiện tại", note="Âm thanh như trong game bây giờ", pages=None),
    dict(name="B", label="B · Đề xuất", note="Ít tiếng hơn, cốt truyện có nhạc riêng", pages=PAGES),
]
