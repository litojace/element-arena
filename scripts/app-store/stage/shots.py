"""Reads the ten pictures' data (shots.json, places.json)."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def _read(name):
    with open(os.path.join(HERE, name)) as f:
        return json.load(f)


def shot(name, device):
    """A picture's data on one device: what is its own there comes first."""
    shots = _read("shots.json")
    if name not in shots:
        raise SystemExit(f'no picture "{name}": it has {", ".join(shots)}')
    data = shots[name]
    return {**data, **data.get("on", {}).get(device, {})}


def place(name):
    """A painted place's data, with the lens it was painted through."""
    data = _read("places.json")
    places, lenses = data["places"], data["lenses"]
    if name not in places:
        raise SystemExit(f'no place "{name}": it has {", ".join(places)}')
    return {**places[name], **lenses[places[name]["lens"]]}
