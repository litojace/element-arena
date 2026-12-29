"""Words into the sounds they are made of (the ARPAbet of CMUdict: a vowel ends
in how it is stressed, 1 the most and 0 not at all).

CMUdict knows ordinary words. OWN has what it lacks: names, and cries, which
are written in an episode's `cries.json` as one of these.
"""

import re
from functools import cache

import cmudict

#: Each way a word may be said, most usual first.
OWN = {
    "voltkit": ["V OW1 L T K IH0 T"],
    "volt": ["V OW1 L T"],
    "pyranda": ["P AY0 R AE1 N D AH0"],
    "mossloth": ["M AO1 S L AO2 TH", "M AO1 S L OW2 TH"],
    "cindrake": ["S IH1 N D R EY2 K"],
    "glacelle": ["G L AH0 S EH1 L"],
    "um": ["AH1 M"],
    # ("It", broken off.)
    "ih": ["IH1"],
}
#: Cries: what the mouth does, not a word anybody could hear.
CRIES = {"aaaah": "AA1", "yelp": "AA1", "ow": "AW1"}


def bare(sound: str) -> str:
    """The sound without its stress."""
    return sound.rstrip("012")


def is_vowel(sound: str) -> bool:
    return sound != bare(sound)


#: Sounds after which an 's is an S, or needs a vowel of its own.
SHARP = frozenset("P T K F TH".split())
HISSING = frozenset("S Z SH ZH CH JH".split())


@cache
def _dictionary() -> dict[str, list[list[str]]]:
    return cmudict.dict()


def words_of(text: str) -> list[str]:
    """The words of a caption, as the dictionary spells them."""
    plain = text.lower().replace("’", "'")
    return re.findall(r"[a-z]+(?:'[a-z]+)*", plain)


def readings(word: str) -> list[tuple[str, ...]]:
    """Every way `word` may be said."""
    if word in CRIES:
        return [tuple(CRIES[word].split())]
    if word in OWN:
        return [tuple(way.split()) for way in OWN[word]]
    ways = _dictionary().get(word)
    if ways:
        return [tuple(way) for way in ways]
    if word.endswith("'s"):
        return [(*way, *_with_s(way[-1])) for way in readings(word[:-2])]
    raise KeyError(f'"{word}" is in no dictionary: add it to OWN in pronounce.py')


def _with_s(last: str) -> tuple[str, ...]:
    if last in HISSING:
        return ("IH0", "Z")
    return ("S",) if last in SHARP else ("Z",)
