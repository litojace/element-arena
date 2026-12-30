import * as THREE from "three";

/**
 * The look every solid thing shares: Lambert light through a soft two-step
 * ramp, a warm line where light turns to shade, a sky-coloured rim, and (where
 * a part is glossy) a sharp highlight and a painted reflection.
 */
export const lightRig = {
  /** Towards the sun, in the world. */
  sun: new THREE.Vector3(-0.52, 0.92, 0.42).normalize(),
  rim: new THREE.Color("#fff3d0"),
  sky: new THREE.Color("#cfefff"),
  ground: new THREE.Color("#5f7a35"),
};

/** Sun through a thin skin: a finish whose gloss is below nothing. */
const THROUGH = /* glsl */ `
	#ifdef TOON_FINISH
	irradiance += saturate( - vFinish.x ) * saturate( 0.25 - toonNL ) * directLight.color * vec3( 1.0, 0.86, 0.6 );
	#endif`;

const RAMP = /* glsl */ `
	float toonNL = dot( geometryNormal, directLight.direction );
	float lit = smoothstep( -0.08, 0.38, toonNL ) * 0.8 + 0.2 * saturate( toonNL );
	vec3 irradiance = lit * directLight.color;
	float turn = smoothstep( -0.3, 0.02, toonNL ) * ( 1.0 - smoothstep( 0.02, 0.45, toonNL ) );
	irradiance += turn * directLight.color * vec3( 0.34, 0.12, 0.03 ) * TOON_WARM;${THROUGH}`;

/** An illustrator's light: three flat tones with a saturated line where they meet, and coloured shade. */
const CEL = /* glsl */ `
	float toonNL = dot( geometryNormal, directLight.direction );
	float lit = smoothstep( 0.0, 0.07, toonNL ) * 0.8 + smoothstep( 0.5, 0.58, toonNL ) * 0.2;
	vec3 irradiance = lit * directLight.color;
	float turn = smoothstep( -0.1, 0.01, toonNL ) * ( 1.0 - smoothstep( 0.03, 0.13, toonNL ) );
	irradiance += turn * directLight.color * vec3( 0.3, 0.06, 0.0 );${THROUGH}`;
/** Three's soft shadow turns its few samples by a noise per pixel: grain on flat tones. Here more samples, all fixed. */
const SMOOTH_SHADOW = (() => {
  const chunk = THREE.ShaderChunk.shadowmap_pars_fragment,
    grainy = /float phi = interleavedGradientNoise[^;]*;\s*shadow = \([\s\S]*?\) \* 0\.2;/;
  if (!grainy.test(chunk)) throw new Error("toon: three's shadowmap_pars_fragment has changed; SMOOTH_SHADOW finds nothing to replace");
  return chunk.replace(
    grainy,
    `shadow = 0.0;
				for ( int i = 0; i < 14; i ++ )
					shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 14, 0.0 ) * radius, shadowCoord.z ) );
				shadow /= 14.0;`,
  );
})();
/** What shade does to a colour: a little cooler and redder, never grey. */
const SHADE_TINT = "vec3( 0.98, 0.76, 0.86 )";

export interface ToonOptions {
  map?: THREE.Texture | null;
  color?: THREE.ColorRepresentation;
  vertexColors?: boolean;
  /** Gloss in the mesh's second UV pair (below 0: a thin skin light comes through), and glow in the map's alpha (1 none, .5 full). */
  finish?: boolean;
  rim?: number;
  warm?: number;
  /** Flat steps of light in place of the soft ramp. */
  cel?: boolean;
  side?: THREE.Side;
  /** A leaf or blade: both its faces are lit from the side its normal was given. */
  leaf?: boolean;
  transparent?: boolean;
  alphaTest?: number;
  /** More GLSL: declarations and code after the usual vertex and fragment steps. */
  vertexHead?: string;
  vertexBody?: string;
  fragmentHead?: string;
  colorBody?: string;
  endBody?: string;
  uniforms?: Record<string, THREE.IUniform>;
}

export function toonMaterial(o: ToonOptions): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({
    map: o.map ?? null,
    color: o.color ?? "#ffffff",
    vertexColors: o.vertexColors ?? false,
    side: o.side ?? THREE.FrontSide,
    transparent: o.transparent ?? false,
    alphaTest: o.alphaTest ?? 0,
  });
  const uniforms: Record<string, THREE.IUniform> = {
    rimColor: { value: lightRig.rim },
    skyColor: { value: lightRig.sky },
    groundColor: { value: lightRig.ground },
    flash: { value: new THREE.Color(0, 0, 0) },
    ...o.uniforms,
  };
  m.userData.uniforms = uniforms;
  m.defines = { TOON_WARM: (o.warm ?? 0.6).toFixed(3), TOON_RIM: (o.rim ?? 0.35).toFixed(3) };
  if (o.finish) m.defines.TOON_FINISH = "";
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
#ifdef TOON_FINISH
attribute vec2 uv1;
varying vec2 vFinish;
#endif
${o.vertexHead ?? ""}`,
      )
      .replace(
        "#include <fog_vertex>",
        `#include <fog_vertex>
#ifdef TOON_FINISH
	vFinish = uv1;
#endif`,
      )
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${o.vertexBody ?? ""}`);
    if (o.leaf) s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace(/normal \*= faceDirection;/g, ""));
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec3 rimColor, skyColor, groundColor, flash;
#ifdef TOON_FINISH
varying vec2 vFinish;
#endif
${o.fragmentHead ?? ""}`,
      )
      .replace(
        "#include <lights_lambert_pars_fragment>",
        THREE.ShaderChunk.lights_lambert_pars_fragment.replace(
          /float dotNL[^;]*;\s*vec3 irradiance[^;]*;/,
          o.cel ? CEL : RAMP,
        ),
      )
      .replace("#include <shadowmap_pars_fragment>", o.cel ? SMOOTH_SHADOW : "#include <shadowmap_pars_fragment>")
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>${o.cel ? `\n	reflectedLight.indirectDiffuse *= ${SHADE_TINT};` : ""}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
#ifdef TOON_FINISH
	float glow = saturate( ( 1.0 - diffuseColor.a ) * 2.0 );
	diffuseColor.a = 1.0;
#endif
${o.colorBody ?? ""}`,
      )
      .replace(
        "#include <opaque_fragment>",
        `
	vec3 V = normalize( vViewPosition );
	float facing = saturate( dot( normal, V ) );
	vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
	${o.cel ? "float edge = smoothstep( 0.62, 0.72, 1.0 - facing ) * smoothstep( 0.05, 0.4, dot( normal, upV ) );" : "float edge = pow( 1.0 - facing, 3.2 ) * smoothstep( -0.35, 0.75, dot( normal, upV ) );"}
	outgoingLight += edge * rimColor * ( diffuseColor.rgb * 0.8 + 0.2 ) * TOON_RIM;
#ifdef TOON_FINISH
	{
		float gloss = max( vFinish.x, 0.0 );
		vec3 r = reflect( - V, normal );
		float h = dot( r, upV );
		vec3 room = mix( groundColor * 0.5, skyColor * 1.25, smoothstep( -0.15, 0.55, h ) );
		room += vec3( 1.0, 0.96, 0.85 ) * smoothstep( 0.78, 0.9, h ) * 0.9;
		float fresnel = 0.16 + 0.84 * pow( 1.0 - facing, 4.0 );
		outgoingLight = mix( outgoingLight, room * mix( diffuseColor.rgb * 1.7, vec3( 1.0 ), 0.25 ), gloss * gloss * fresnel * 0.75 );
		#if NUM_DIR_LIGHTS > 0
		vec3 H = normalize( directionalLights[ 0 ].direction + V );
		float spot = pow( saturate( dot( normal, H ) ), mix( 14.0, 120.0, gloss ) );
		// A dull skin has a wide soft sheen, a polished one a clean spot.
		float polish = smoothstep( 0.2, 0.7, gloss );
		outgoingLight += smoothstep( 0.25 * polish, mix( 1.3, 0.6, polish ), spot ) * gloss * vec3( 1.0, 0.97, 0.88 ) * 0.9;
		#endif
		outgoingLight += diffuseColor.rgb * glow * glowPower;
	}
#endif
	outgoingLight += flash * ( 0.35 + 0.65 * ( 1.0 - facing ) );
${o.endBody ?? ""}
	#include <opaque_fragment>`,
      );
    if (o.finish)
      s.fragmentShader = s.fragmentShader.replace("uniform vec3 rimColor", "uniform float glowPower;\nuniform vec3 rimColor");
  };
  if (o.finish) uniforms.glowPower ??= { value: 1 };
  m.customProgramCacheKey = () =>
    [o.finish, o.cel, o.leaf, o.vertexHead, o.vertexBody, o.fragmentHead, o.colorBody, o.endBody].join("|");
  return m;
}

/** The ink round a figure: its own shell turned inside out, as wide on screen near and far. */
export function outlineMaterial(map: THREE.Texture | null, width: { value: number }, ink = new THREE.Color(0.2, 0.14, 0.12)): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, fog: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.inkWidth = width;
    s.uniforms.inkTint = { value: ink };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 uv1;\nuniform float inkWidth;")
      .replace(
        "#include <project_vertex>",
        // A skinned mesh's basic shader has already turned objectNormal with its bones.
        `#ifndef USE_SKINNING
	vec3 objectNormal = normal;
#endif
	vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );
	vec3 inkN = normalize( normalMatrix * objectNormal );
	mvPosition.xyz += inkN * inkWidth * uv1.y * clamp( - mvPosition.z, 1.5, 40.0 );
	mvPosition.z -= 0.004;
	gl_Position = projectionMatrix * mvPosition;`,
      );
    s.fragmentShader = s.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
	diffuseColor.rgb = pow( diffuseColor.rgb, vec3( 1.5 ) ) * inkTint;
	diffuseColor.a = 1.0;`,
    ).replace("#include <common>", "#include <common>\nuniform vec3 inkTint;");
  };
  return m;
}
