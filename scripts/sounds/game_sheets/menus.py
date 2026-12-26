"""Outside a fight: a tap, a purchase, a match found."""
from skill_sheet import Sheet, bell, noise, tone
from skill_sheets.recordings import POPS, SPELLS
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import KENNEY


def make(cut):
    sheet = Sheet("menus")
    # The most repeated sound of all: a soft little "tok", no click in it.
    for i, (n, rate) in enumerate(((10, 0.95), (9, 0.9), (4, 1.0))):
        pop = lowpass(cut.load(POPS + f"pop{n}.ogg"), 1800)
        sheet.once(f"tap-{i + 1}", fade(speed(pop, rate)[: int(0.05 * SR)], 0.002, 0.03))
    # Bought: the bag closes, a few coins, and a small chord that says "yours".
    coins = cut.load(SPELLS + "item_coins_02.ogg", 0, 0.45)
    sheet.once("buy", mix(
        (fade(cut.load(KENNEY + "bookClose.ogg"), 0, 0.05), 0, 0.6),
        (fade(lowpass(coins, 5200), 0, 0.2), 0.05, 0.55),
        (bell(784, 0.35, 0.2), 0.16, 0.4), (bell(1047, 0.4, 0.2), 0.24, 0.42), (bell(1319, 0.55, 0.2), 0.32, 0.4),
    ))
    # Found: heard from across a room, twice, and glad about it.
    horn = mix(
        (tone(523, 523, 0.13, 0.01, 0.13, "reed"), 0, 0.5), (tone(784, 784, 0.26, 0.01, 0.26, "reed"), 0.13, 0.55),
        (bell(1047, 0.3, 0.25), 0.13, 0.3),
    )
    sheet.once("match-found", mix((horn, 0, 0.9), (horn, 0.46, 0.8), (highpass(noise(900, 3000, 0.3, 0.05, 0.25), 600), 0.13, 0.08)))
    return sheet
