import * as THREE from "three";
import { toonMaterial } from "../render/toon";
import type { Brows } from "./brows";
import { type Mouth, MouthMoves } from "./mouth";

export const EYES = { open: 0, happy: 1, hurt: 2, charged: 3 } as const;
export type Eyes = keyof typeof EYES;

export interface FaceLook {
  /** Rows of the sheet: 2 (both eyes share one, then mouths), 3 (right eye, left eye, mouths) or 4 (two rows of mouths). */
  rows: 2 | 3 | 4;
  /** The fur a lid is made of, below and above, and its line: as the shader adds light, so linear. */
  lid: [THREE.Color, THREE.Color];
  line: THREE.Color;
  /** Fur behind eyes drawn as a line (happy, hurt), where the socket under them is dark. */
  furBehindLines?: boolean;
  cel: boolean;
}

/** The eyes and mouth: one sheet of drawings, a cell each, and lids that close over the eyes. */
export class Face {
  private eyes = { value: 0 };
  private mouth: MouthMoves;
  private lid = { value: 0 };
  private nextBlink = 1.6;
  private blink = -1;
  readonly material: THREE.MeshLambertMaterial;

  constructor(
    sheet: THREE.Texture,
    look: FaceLook,
    private brows: Brows | null,
  ) {
    this.mouth = new MouthMoves(look.rows === 4);
    this.material = toonMaterial({
      map: sheet,
      transparent: true,
      rim: 0.1,
      warm: 0.2,
      cel: look.cel,
      uniforms: {
        eyes: this.eyes,
        mouth: this.mouth.drawn,
        gape: this.mouth.gape,
        lid: this.lid,
        rows: { value: look.rows },
        lidLow: { value: look.lid[0] },
        lidHigh: { value: look.lid[1] },
        lidLine: { value: look.line },
        furBehind: { value: look.furBehindLines ? 1 : 0 },
      },
      vertexHead:
        "attribute vec2 uv1;\nvarying float vKind;\nvarying vec2 vCell;",
      vertexBody: "vKind = uv1.x;\nvCell = vec2( uv.x, 1.0 - uv.y );",
      fragmentHead:
        "uniform float eyes, mouth, gape, lid, rows, furBehind;\nuniform vec3 lidLow, lidHigh, lidLine;\n#define LIP 0.72\nvarying float vKind;\nvarying vec2 vCell;",
      colorBody: /* glsl */ `
	{
		bool isEye = vKind < 1.5;
		vec2 c = vCell;
		if ( isEye && rows < 2.5 && eyes > 1.5 && eyes < 2.5 && vKind < 0.5 ) c.x = 1.0 - c.x;
		vec2 at = isEye
			? vec2( eyes, vKind < 0.5 ? rows - 1.0 : max( rows - 2.0, 1.0 ) )
			: vec2( mod( mouth, 4.0 ), max( rows - 3.0, 0.0 ) - floor( mouth / 4.0 ) );
		// Below the lip line a mouth is drawn as far open as it is by now.
		if ( ! isEye && c.y < LIP ) c.y = LIP - ( LIP - c.y ) / gape;
		bool chin = c.y < 0.0;
		vec2 sheetUv = ( at + clamp( c, 0.004, 0.996 ) ) / vec2( 4.0, rows );
		vec4 t = texture2D( map, sheetUv, -0.6 );
		diffuseColor = vec4( t.rgb, chin ? 0.0 : t.a );
		if ( isEye && furBehind > 0.5 && eyes > 0.5 && eyes < 2.5 ) {
			float eye = texture2D( map, ( vec2( 0.0, at.y ) + clamp( c, 0.004, 0.996 ) ) / vec2( 4.0, rows ), -0.6 ).a;
			diffuseColor = vec4( mix( mix( lidLow, lidHigh, c.y ), t.rgb, t.a ), max( eye, t.a ) );
		}
		if ( isEye && lid > 0.001 && ( eyes < 0.5 || eyes > 2.5 ) ) {
			vec2 p = c * 2.0 - 1.0;
			float top = mix( 1.25, -0.42, lid ) + 0.2 * p.x * p.x * ( 2.0 * lid - 1.0 );
			float low = mix( -1.25, -0.44, lid ) + 0.2 * p.x * p.x * lid;
			float w = fwidth( p.y ) + 0.01;
			float shut = max( smoothstep( top - w, top + w, p.y ), smoothstep( low + w, low - w, p.y ) );
			vec3 fur = mix( lidLow, lidHigh, p.y * 0.5 + 0.5 );
			diffuseColor.rgb = mix( diffuseColor.rgb, fur, shut );
			float line = smoothstep( 0.1 + w, 0.1 - w, abs( p.y - top ) ) * smoothstep( 1.0, 0.9, length( p * vec2( 1.0, 0.7 ) ) );
			diffuseColor.rgb = mix( diffuseColor.rgb, lidLine, line );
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
    this.mouth.to(mouth);
    this.brows?.show(eyes, mouth);
  }

  /** For stills: his lids held this far down, 0..1, until the next update. */
  shut(lids: number) {
    this.lid.value = lids;
  }

  /** After the clips have posed the bones: the brows are moved on top of them. */
  update(dt: number) {
    this.brows?.update(dt);
    this.mouth.update(dt);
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
