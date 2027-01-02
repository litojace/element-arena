"""The dream airship come alongside the balcony. Numbers from
scenery/paint/heights-balcony.ts: its stern and bow, its gunwale's row, its
keel's, its envelope, where its wheel stands."""
from floating_stones import things
from skyship import Envelope, Hull, helm, stay

AWAY = 8.0
STERN, BOW, GUNWALE, KEEL = 560, 1352, 752, 880
ENVELOPE = (900, 128, 500, 300)
WHEEL, WHEEL_R = 1094, 58
COTTON = ((600, 934, 78), (810, 936, 92), (1040, 936, 98), (1240, 934, 80))


def hull(camera):
    k = AWAY / camera.focal
    x, y = camera.spot((STERN + BOW) / 2, AWAY)
    return Hull((x, y, camera.eye - (GUNWALE - camera.horizon) * k), (BOW - STERN) * k, 0.62, (KEEL - GUNWALE) * k, 36 * k)


def near_side(camera):
    """What covers the feet of whoever is aboard, and the cloud it hangs in."""
    hull(camera).side(-1)
    for i, (unit, row, size) in enumerate(COTTON):
        things.cotton(camera, unit, row, size, 7.2, 880 + i)


def stand(camera):
    near_side(camera)
    h, k = hull(camera), AWAY / camera.focal
    h.side(1)
    h.deck(0.02)
    h.rail(1, 62 * k)
    unit, row, rx, rz = ENVELOPE
    e = Envelope((*camera.spot(unit, AWAY), camera.eye + (camera.horizon - row) * k), rx * k, rz * k)
    e.stand()
    for u, t in ((-0.52, -0.90), (-0.24, -0.34), (0.20, 0.30), (0.50, 0.90)):
        for side, a in ((1, -1.0), (-1, -2.14)):
            stay(e.on(u, a), h.on(t, 1.0, side), 3.2 * k)
    helm((*camera.spot(WHEEL, AWAY + 0.05), h.at[2] - 0.02), WHEEL_R * k)
