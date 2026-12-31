"""The avenue's glass roof: gilt ribs from beam to beam, glass between them."""
import math

import trailkit  # noqa: F401
import bpy
import kit
from kinds import GLASS, THING
from kit import Shape, hue

import promenade_plan as plan

ACROSS = 14


def rib():
    return hue("#ecd49a", second="#fff2cc", rough=0.4, mottle=0.08, worn=0.2, vary=0)


def arch_at(turn, d):
    return plan.at(plan.COLUMNS * math.cos(turn), d, plan.VAULT["foot"] + plan.VAULT["rise"] * math.sin(turn))


def sheen(colour, strong, cover):
    """Glass one looks through: only a little light on it."""
    m = bpy.data.materials.new("sheen")
    m.use_nodes = True
    n = kit.Nodes(m)
    n.tree.nodes.remove(n.shader)
    shine = n.add("Emission", {0: kit.linear(colour), 1: strong})
    both = n.add("MixShader", {0: cover, 1: n.add("BsdfTransparent").outputs[0], 2: shine.outputs[0]})
    n.tree.links.new(both.outputs[0], n.tree.nodes["Material Output"].inputs[0])
    return m


def stand(colour="#ffffff", strong=1.0, cover=0.16, ribs=plan.COLONNADE):
    turns = [math.pi * i / 40 for i in range(41)]
    s = Shape("ribs").use(rib())
    for i, d in enumerate(ribs):
        s.tube([arch_at(t, d) for t in turns], 0.036, 8)
        if i + 1 < len(ribs):
            s.tube([arch_at(t, (d + ribs[i + 1]) / 2) for t in turns], 0.016, 6)
    ends = (ribs[0], ribs[-1])
    for k in range(1, ACROSS):
        t = math.pi * k / ACROSS
        s.tube([arch_at(t, d) for d in ends], 0.026 if k == ACROSS / 2 else 0.011, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING).visible_shadow = False
    # A pane here and there takes the light.
    g = Shape("panes", 9)
    for cover_, chance in ((cover, 0.30), (cover * 2.2, 0.12)):
        g.use(sheen(colour, strong, cover_))
        for a, b in zip(ribs, ribs[1:]):
            for half in ((a, (a + b) / 2), ((a + b) / 2, b)):
                for k in range(ACROSS):
                    if g.rnd.random() < chance:
                        t0, t1 = math.pi * k / ACROSS, math.pi * (k + 1) / ACROSS
                        g.add([arch_at(t0, half[0]), arch_at(t1, half[0]), arch_at(t1, half[1]), arch_at(t0, half[1])], [(0, 1, 2, 3)])
    o = kit.stand(g.mesh(), (0, 0, 0), index=GLASS)
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
