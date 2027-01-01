"""The materials of the App Store stage."""
import bpy



def _material(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree
    n.nodes.clear()
    out = n.nodes.new("ShaderNodeOutputMaterial")
    n.links.new(build(n), out.inputs[0])
    return m


def _mixed(n, share, under, over):
    """`over` laid on `under` by `share`."""
    x = n.nodes.new("ShaderNodeMixShader")
    n.links.new(share, x.inputs[0])
    n.links.new(under, x.inputs[1])
    n.links.new(over, x.inputs[2])
    return x.outputs[0]


def _picture(n, path, data=False):
    i = n.nodes.new("ShaderNodeTexImage")
    i.image = bpy.data.images.load(path, check_existing=True)
    i.extension = "CLIP"
    if data:
        i.image.colorspace_settings.name = "Non-Color"
    return i


def plastic(name, color, rough, metal=0, coat=0):
    def build(n):
        p = n.nodes.new("ShaderNodeBsdfPrincipled")
        for key, value in {"Base Color": (*color, 1), "Roughness": rough, "Metallic": metal, "Coat Weight": coat}.items():
            p.inputs[key].default_value = value
        return p.outputs[0]
    return _material(name, build)


def drawn(name, art, normals, own, puff=.9):
    """A figure's drawing: the scene's light on its rounded form, and `own`
    much of its color whatever the light."""
    def build(n):
        color, form = _picture(n, art), _picture(n, normals, True)
        bump = n.nodes.new("ShaderNodeNormalMap")
        bump.inputs[0].default_value = puff
        n.links.new(form.outputs[0], bump.inputs[1])
        lit, own_light, both = (n.nodes.new("ShaderNode" + k) for k in ("BsdfDiffuse", "Emission", "AddShader"))
        for shader in (lit, own_light):
            n.links.new(color.outputs[0], shader.inputs[0])
        n.links.new(bump.outputs[0], lit.inputs[2])
        own_light.inputs[1].default_value = own
        n.links.new(lit.outputs[0], both.inputs[0])
        n.links.new(own_light.outputs[0], both.inputs[1])
        return _mixed(n, color.outputs[1], n.nodes.new("ShaderNodeBsdfTransparent").outputs[0], both.outputs[0])
    return _material(name, build)


def window():
    """The device's screen: an opening, through which picture.py shows the
    game's own capture, to the pixel."""
    return _material("window", lambda n: n.nodes.new("ShaderNodeHoldout").outputs[0])
