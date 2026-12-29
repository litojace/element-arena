import * as THREE from "three";
import { toonMaterial, type ToonOptions } from "./toon";

const SHORTEST_HAIR = 0.0015;

/** Only the triangles hair stands on: every layer draws them once more, so bare ones would cost for nothing. */
function hairyPart(skin: THREE.BufferGeometry): THREE.BufferGeometry {
  const corners = skin.index,
    long = skin.getAttribute("uv2");
  if (!corners || !long)
    throw new Error(
      "velvet: the mesh needs an index and its hair's length in uv2",
    );
  const hairy: number[] = [];
  for (let i = 0; i < corners.count; i += 3) {
    const corner = [corners.getX(i), corners.getX(i + 1), corners.getX(i + 2)];
    if (corner.some((v) => long.getX(v) >= SHORTEST_HAIR))
      hairy.push(...corner);
  }
  const part = new THREE.BufferGeometry();
  for (const [name, values] of Object.entries(skin.attributes))
    part.setAttribute(name, values);
  part.setIndex(hairy);
  return part;
}

/**
 * Short velvety hair standing on a skin: the mesh drawn again and again, each a
 * little further out, keeping only a dot of every hair. How long the hair is at
 * a place comes in the mesh's third UV pair (0: none).
 */
export function velvet(
  body: THREE.Mesh,
  look: Pick<ToonOptions, "map" | "rim" | "warm">,
  layers = 16,
  hairs = 1000,
) {
  const hairy = hairyPart(body.geometry);
  for (let i = 1; i <= layers; i++) {
    const layer = body.clone();
    layer.geometry = hairy;
    layer.name = `velvet ${i}`;
    layer.material = toonMaterial({
      ...look,
      uniforms: { height: { value: i / layers }, hairs: { value: hairs } },
      vertexHead:
        "attribute vec2 uv2;\nuniform float height;\nvarying float vLong;",
      // Hair leans down under its own weight, more towards its tip.
      vertexBody:
        "vLong = uv2.x;\ntransformed += objectNormal * uv2.x * height + vec3( 0.0, -0.9, 0.0 ) * uv2.x * height * height;",
      fragmentHead:
        "uniform float height, hairs;\nvarying float vLong;\nfloat dice( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }\nfloat tuft( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f *= f * ( 3.0 - 2.0 * f ); return mix( mix( dice( i ), dice( i + vec2( 1.0, 0.0 ) ), f.x ), mix( dice( i + vec2( 0.0, 1.0 ) ), dice( i + 1.0 ), f.x ), f.y ); }",
      colorBody: /* glsl */ `
	{
		if ( vLong < ${SHORTEST_HAIR} ) discard;
		vec2 at = vMapUv * hairs, cell = floor( at );
		vec2 off = fract( at ) - 0.5 - 0.5 * ( vec2( dice( cell ), dice( cell + 17.0 ) ) - 0.5 );
		// Long hair gathers into tufts.
		float tall = ( 0.45 + 0.55 * dice( cell + 5.0 ) ) * mix( 1.0, 0.25 + 0.9 * tuft( at / 22.0 ), smoothstep( 0.02, 0.06, vLong ) );
		if ( height > tall || length( off ) > 0.52 * ( 1.0 - 0.75 * height / tall ) ) discard;
		diffuseColor.a = 1.0;
		// Dark at the roots, lit at the tips, and no two hairs quite alike.
		diffuseColor.rgb *= ( 0.74 + 0.5 * height ) * ( 0.93 + 0.14 * dice( cell + 31.0 ) );
	}`,
    });
    layer.castShadow = false;
    layer.receiveShadow = true;
    layer.frustumCulled = false;
    body.parent!.add(layer);
  }
}
