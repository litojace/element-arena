import * as THREE from "three";
import { toonMaterial } from "../render/toon";

export const EYES = { open: 0, happy: 1, hurt: 2, charged: 3 } as const;
export const MOUTHS = { smile: 0, shout: 1, teeth: 2, oh: 3 } as const;
export type Eyes = keyof typeof EYES;
export type Mouth = keyof typeof MOUTHS;

/** The eyes and mouth: one sheet of drawings, a cell each, and lids that close over the eyes. */
export class Face {
  private eyes = { value: 0 };
  private mouth = { value: 0 };
  private lid = { value: 0 };
  private nextBlink = 1.6;
  private blink = -1;
  readonly material: THREE.MeshLambertMaterial;

  constructor(sheet: THREE.Texture) {
    this.material = toonMaterial({
      map: sheet,
      transparent: true,
      rim: 0.1,
      warm: 0.2,
      uniforms: { eyes: this.eyes, mouth: this.mouth, lid: this.lid },
      vertexHead: "attribute vec2 uv1;\nvarying float vKind;\nvarying vec2 vCell;",
      vertexBody: "vKind = uv1.x;\nvCell = vec2( uv.x, 1.0 - uv.y );",
      fragmentHead: "uniform float eyes, mouth, lid;\nvarying float vKind;\nvarying vec2 vCell;",
      colorBody: /* glsl */ `
	{
		bool isEye = vKind < 1.5;
		vec2 c = vCell;
		if ( isEye && eyes > 1.5 && eyes < 2.5 && vKind < 0.5 ) c.x = 1.0 - c.x;
		vec2 at = vec2( isEye ? eyes : mouth, isEye ? 1.0 : 0.0 );
		vec2 sheetUv = ( at + clamp( c, 0.004, 0.996 ) ) / vec2( 4.0, 2.0 );
		vec4 t = texture2D( map, sheetUv, -0.6 );
		diffuseColor = vec4( t.rgb, t.a );
		if ( isEye && lid > 0.001 && ( eyes < 0.5 || eyes > 2.5 ) ) {
			vec2 p = c * 2.0 - 1.0;
			float top = mix( 1.25, -0.42, lid ) + 0.2 * p.x * p.x * ( 2.0 * lid - 1.0 );
			float low = mix( -1.25, -0.5, lid );
			float w = fwidth( p.y ) + 0.01;
			float shut = max( smoothstep( top - w, top + w, p.y ), smoothstep( low + w, low - w, p.y ) );
			vec3 fur = mix( vec3( 1.0, 0.60, 0.1 ), vec3( 1.0, 0.68, 0.16 ), p.y * 0.5 + 0.5 );
			diffuseColor.rgb = mix( diffuseColor.rgb, fur, shut );
			float line = smoothstep( 0.1 + w, 0.1 - w, abs( p.y - top ) ) * smoothstep( 1.0, 0.9, length( p * vec2( 1.0, 0.7 ) ) );
			diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.127, 0.056, 0.011 ), line );
		}
	}`,
      // Eyes are wet: they keep their own light in shade.
      endBody: `if ( vKind < 1.5 ) outgoingLight = mix( outgoingLight, diffuseColor.rgb, 0.45 );
	if ( eyes > 2.5 && vKind < 1.5 ) outgoingLight += diffuseColor.rgb * smoothstep( 0.35, 0.8, diffuseColor.g ) * 0.9;`,
    });
    this.material.polygonOffset = true;
    this.material.polygonOffsetFactor = -2;
    this.material.polygonOffsetUnits = -2;
  }

  show(eyes: Eyes, mouth: Mouth) {
    this.eyes.value = EYES[eyes];
    this.mouth.value = MOUTHS[mouth];
  }

  update(dt: number) {
    if (this.blink < 0) {
      this.nextBlink -= dt;
      if (this.nextBlink <= 0) this.blink = 0;
    } else {
      this.blink += dt / 0.2;
      this.lid.value = Math.sin(Math.min(1, this.blink) * Math.PI) ** 0.7;
      if (this.blink >= 1) {
        this.blink = -1;
        this.lid.value = 0;
        this.nextBlink = Math.random() < 0.2 ? 0.14 : 2 + Math.random() * 2.6;
      }
    }
  }
}
