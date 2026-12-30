import * as THREE from "three";
import { toonMaterial } from "../render/toon";
import type { Brows } from "./brows";
import { MOODS, type Mood, type MoodName } from "./moods";
import { DrawnMouth, type MouthMoves, PictureMouth } from "./mouth";
import { MOUTH_INK } from "./mouth-ink";
import type { SoundShape } from "./mouth-shape";

const EYES = { open: 0, happy: 1, hurt: 2, charged: 3 } as const;
export type Eyes = keyof typeof EYES;

export interface FaceLook {
  /** Rows of the sheet for his eyes: 1 (both share it) or 2 (right, left). */
  eyeRows: 1 | 2;
  /** His mouths: a last row of the sheet, or drawn from numbers over a patch this much wider than tall. */
  mouth: "pictures" | { wider: number };
  /** The fur a lid is made of, below and above, and its line: as the shader adds light, so linear. */
  lid: [THREE.Color, THREE.Color];
  line: THREE.Color;
  /** A shut eye is his own skin with a line on it, not a lid of its own. */
  bareLids?: boolean;
  cel: boolean;
}

/** How far a jaw drops at its widest, in his units. */
const JAW = 0.035;

const PICTURE_MOUTH = /* glsl */ `
uniform float mouth, gape;
#define LIP 0.72
vec4 mouthAt( sampler2D sheet, vec2 c, float rows ) {
	// Below the lip line a mouth is drawn as far open as it is by now.
	if ( c.y < LIP ) c.y = LIP - ( LIP - c.y ) / gape;
	vec4 t = texture2D( sheet, ( vec2( mouth, 0.0 ) + clamp( c, 0.004, 0.996 ) ) / vec2( 4.0, rows ), -0.6 );
	return vec4( t.rgb, c.y < 0.0 ? 0.0 : t.a );
}`;
const drawnMouth = (wider: number) => /* glsl */ `${MOUTH_INK}
vec4 mouthAt( sampler2D sheet, vec2 c, float rows ) {
	vec2 p = ( c * 2.0 - 1.0 ) * vec2( ${wider.toFixed(3)}, 1.0 );
	return mouthInk( p, length( fwidth( p ) ) * 0.6 );
}`;

/** The eyes and mouth: a sheet of drawings for his eyes, lids that close over them, and a mouth. */
export class Face {
  private eyes = { value: 0 };
  private mouth: MouthMoves;
  /** The upper and the lower lid. */
  private lids = { value: new THREE.Vector2() };
  private mood: Mood = MOODS.calm;
  private rested = new THREE.Vector2();
  private nextBlink = 1.6;
  private blink = -1;
  private chin: { bone: THREE.Bone; home: number } | null;
  readonly material: THREE.MeshLambertMaterial;

  constructor(
    sheet: THREE.Texture,
    look: FaceLook,
    private brows: Brows | null,
    jaw: THREE.Bone | undefined,
  ) {
    this.chin = jaw ? { bone: jaw, home: jaw.position.z } : null;
    const pictures = look.mouth === "pictures",
      mouth = pictures ? new PictureMouth() : new DrawnMouth();
    this.mouth = mouth;
    this.material = toonMaterial({
      map: sheet,
      transparent: true,
      rim: 0.1,
      warm: 0.2,
      cel: look.cel,
      uniforms: {
        eyes: this.eyes,
        lids: this.lids,
        rows: { value: look.eyeRows + (pictures ? 1 : 0) },
        eyeRows: { value: look.eyeRows },
        lidLow: { value: look.lid[0] },
        lidHigh: { value: look.lid[1] },
        lidLine: { value: look.line },
        bareLids: { value: look.bareLids ? 1 : 0 },
        ...mouth.uniforms,
      },
      vertexHead:
        "attribute vec2 uv1;\nvarying float vKind;\nvarying vec2 vCell;",
      vertexBody: "vKind = uv1.x;\nvCell = vec2( uv.x, 1.0 - uv.y );",
      fragmentHead: `uniform float eyes, rows, eyeRows, bareLids;\nuniform vec2 lids;\nuniform vec3 lidLow, lidHigh, lidLine;\nvarying float vKind;\nvarying vec2 vCell;\n${look.mouth === "pictures" ? PICTURE_MOUTH : drawnMouth(look.mouth.wider)}`,
      colorBody: /* glsl */ `
	if ( vKind < 1.5 ) {
		vec2 c = vCell;
		bool right = vKind < 0.5, drawnShut = eyes > 0.5 && eyes < 2.5;
		if ( eyeRows < 1.5 && eyes > 1.5 && eyes < 2.5 && right ) c.x = 1.0 - c.x;
		vec2 at = vec2( eyes, right ? rows - 1.0 : rows - eyeRows );
		diffuseColor = texture2D( map, ( at + clamp( c, 0.004, 0.996 ) ) / vec2( 4.0, rows ), -0.6 );
		if ( ( lids.x > 0.001 || lids.y > 0.001 ) && ! drawnShut ) {
			vec2 p = c * 2.0 - 1.0;
			float top = mix( 1.25, -0.42, lids.x ) + mix( -0.5, 0.2, smoothstep( 0.35, 1.0, lids.x ) ) * p.x * p.x;
			float rise = max( lids.y, lids.x * lids.x );
			float low = mix( -1.25, -0.44, rise ) + 0.2 * p.x * p.x * rise;
			float w = fwidth( p.y ) + 0.01;
			float shut = max( smoothstep( top - w, top + w, p.y ), smoothstep( low + w, low - w, p.y ) );
			if ( bareLids > 0.5 ) diffuseColor.a *= 1.0 - shut;
			else diffuseColor.rgb = mix( diffuseColor.rgb, mix( lidLow, lidHigh, p.y * 0.5 + 0.5 ), shut );
			// The line is a lash: it thins to a point where the lids meet.
			float out_ = length( p * vec2( 1.0, 0.8 ) ), thick = 0.1 * ( 1.0 - 0.8 * smoothstep( 0.6, 1.06, out_ ) );
			float inEye = smoothstep( 1.06 + w, 1.06 - w, out_ );
			float line = smoothstep( thick + w, thick - w, abs( p.y - top ) );
			line = max( line, smoothstep( 0.035 + w, 0.035 - w, abs( p.y - low ) ) * smoothstep( 0.05, 0.12, lids.y ) * 0.8 ) * inEye;
			diffuseColor.rgb = mix( diffuseColor.rgb, lidLine, line );
			diffuseColor.a = max( diffuseColor.a, line );
		}
	} else diffuseColor = mouthAt( map, vCell, rows );`,
      // Eyes are wet: they keep their own light in shade.
      endBody: `if ( vKind < 1.5 ) outgoingLight = mix( outgoingLight, diffuseColor.rgb, 0.45 );
	if ( eyes > 2.5 && vKind < 1.5 ) outgoingLight += diffuseColor.rgb * smoothstep( 0.35, 0.8, diffuseColor.g ) * 0.9;`,
    });
    this.material.polygonOffset = true;
    this.material.polygonOffsetFactor = -2;
    this.material.polygonOffsetUnits = -2;
  }

  feel(name: MoodName) {
    this.mood = MOODS[name];
    this.eyes.value = EYES[this.mood.eyes];
    this.mouth.feel(this.mood);
    this.brows?.feel(this.mood);
  }

  /** His lips make this sound until the next; null: he is done. */
  say(sound: SoundShape | null) {
    this.mouth.say(sound);
  }

  /** For stills: his lids held this far down, 0..1, until the next update. */
  shut(lids: number) {
    this.lids.value.setScalar(lids);
  }

  /** After the clips have posed the bones: brows and jaw are moved on top of them. */
  update(dt: number) {
    this.brows?.update(dt);
    this.mouth.update(dt);
    if (this.chin) this.chin.bone.position.z = this.chin.home - this.mouth.jaw * JAW;
    const [upper, lower] = this.mood.lids,
      k = 1 - Math.exp(-dt * 14);
    this.rested.x += (upper - this.rested.x) * k;
    this.rested.y += (lower - this.rested.y) * k;
    this.lids.value.copy(this.rested);
    this.lids.value.x = Math.max(this.rested.x, this.blinking(dt));
  }

  private blinking(dt: number) {
    if (this.blink < 0) {
      this.nextBlink -= dt;
      if (this.nextBlink <= 0) this.blink = 0;
      return 0;
    }
    this.blink += dt / 0.2;
    if (this.blink < 1) return Math.sin(this.blink * Math.PI) ** 0.7;
    this.blink = -1;
    this.nextBlink = Math.random() < 0.2 ? 0.14 : 2 + Math.random() * 2.6;
    return 0;
  }
}
