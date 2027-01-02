"""The Spire asleep on the night map: moonlight alone, its windows dark."""
import trailkit  # noqa: F401
import bpy
from noise import rgb, to_linear
from spire_view.tower import dimmed, stand_tower
from vale_night.light import moonrise

ASLEEP = 0.06  # how much of its own light is left
# A map is read at a glance: its moon is nearer than the Vale's.
CLEARER = 1.7
ROPE, MOON_ON_ROPE = "#dfe4ff", 0.3


def hemp():
    """What the balloon is tied with by night. Gold only mirrors the dark sky;
    pale rope catches the moon, so one sees the balloon is held."""
    m = bpy.data.materials.new("hemp")
    m.use_nodes = True
    skin = m.node_tree.nodes["Principled BSDF"]
    colour = (*to_linear(rgb(ROPE)), 1)
    skin.inputs["Base Color"].default_value = skin.inputs["Emission Color"].default_value = colour
    skin.inputs["Roughness"].default_value = 0.9
    return m


def moonlit(rope):
    """The moon along it: at a pixel's width its light alone is lost."""
    rope.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = MOON_ON_ROPE


def build(camera, look_only=False, shining=ASLEEP):
    rope = hemp()
    dimmed(stand_tower((0, 0, 0), 1.0, rope), shining)
    moonlit(rope)
    moonrise()
    for o in bpy.context.scene.objects:
        if o.type == "LIGHT" and o.data.type == "SUN":
            o.data.energy *= CLEARER
    return camera
