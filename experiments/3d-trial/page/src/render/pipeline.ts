import * as THREE from "three";

const FULL = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;

const DOWN = /* glsl */ `
varying vec2 vUv; uniform sampler2D src; uniform vec2 px; uniform float knee;
vec3 take( vec2 o ) { return texture2D( src, vUv + o * px ).rgb; }
void main() {
	vec3 c = take( vec2( 0.0 ) ) * 4.0 + take( vec2( -1.0, -1.0 ) ) + take( vec2( 1.0, -1.0 ) ) + take( vec2( -1.0, 1.0 ) ) + take( vec2( 1.0, 1.0 ) );
	c /= 8.0;
	if ( knee > 0.0 ) {
		float l = max( c.r, max( c.g, c.b ) );
		c = min( c, vec3( 6.0 ) ) * smoothstep( knee, knee + 0.7, l );
	}
	gl_FragColor = vec4( c, 1.0 );
}`;

const UP = /* glsl */ `
varying vec2 vUv; uniform sampler2D src; uniform vec2 px; uniform float gain;
vec3 take( vec2 o ) { return texture2D( src, vUv + o * px ).rgb; }
void main() {
	vec3 c = take( vec2( -1.0, 0.0 ) ) + take( vec2( 1.0, 0.0 ) ) + take( vec2( 0.0, -1.0 ) ) + take( vec2( 0.0, 1.0 ) );
	c += 2.0 * ( take( vec2( -0.5, -0.5 ) ) + take( vec2( 0.5, -0.5 ) ) + take( vec2( -0.5, 0.5 ) ) + take( vec2( 0.5, 0.5 ) ) );
	gl_FragColor = vec4( c / 12.0 * gain, 1.0 );
}`;

const FINAL = /* glsl */ `
varying vec2 vUv; uniform sampler2D scene, bloom; uniform float bloomGain, flash, vignette, dusk; uniform vec3 flashTint;
// Khronos' neutral curve: bright colours keep their hue.
vec3 neutral( vec3 c ) {
	float x = min( c.r, min( c.g, c.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	c -= offset;
	float peak = max( c.r, max( c.g, c.b ) );
	if ( peak < 0.76 ) return c;
	float d = 0.24;
	float np = 1.0 - d * d / ( peak + d - 0.76 );
	c *= np / peak;
	return mix( vec3( np ), c, 1.0 / ( 0.15 * ( peak - np ) + 1.0 ) );
}
void main() {
	vec3 c = texture2D( scene, vUv ).rgb;
	// Under the storm the marsh goes blue and dim; what shines keeps its light.
	float calm = 1.0 - smoothstep( 0.9, 1.6, max( c.r, max( c.g, c.b ) ) );
	c = mix( c, ( c * 0.82 + 0.18 * dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ) ) * vec3( 0.34, 0.42, 0.72 ), dusk * calm * 0.9 );
#ifdef BLOOM
	c += texture2D( bloom, vUv ).rgb * bloomGain;
#endif
	c = mix( c, flashTint, flash );
	c = neutral( c * 1.04 );
	float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
	c = mix( vec3( l ), c, 1.04 );
	c += ( vec3( 0.012, 0.004, 0.026 ) ) * ( 1.0 - smoothstep( 0.0, 0.3, l ) );
	c *= mix( vec3( 1.0 ), vec3( 1.035, 1.005, 0.95 ), smoothstep( 0.25, 0.9, l ) );
	vec2 q = ( vUv - 0.5 ) * vec2( 1.0, 0.86 );
	c *= 1.0 - vignette * smoothstep( 0.3, 0.8, length( q ) );
	c = pow( max( c, 0.0 ), vec3( 1.0 / 2.2 ) );
	c = mix( c, c * c * ( 3.0 - 2.0 * c ), 0.16 );
	c += ( fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5 ) / 255.0;
	gl_FragColor = vec4( c, 1.0 );
}`;

/** Draws the scene into a float picture, spreads its bright parts, grades it, shows it. */
export class Pipeline {
  readonly flash = { value: 0 };
  readonly dusk = { value: 0 };
  readonly flashTint = { value: new THREE.Color("#fff6da") };
  bloomOn = true;
  private scene: THREE.WebGLRenderTarget;
  private mips: THREE.WebGLRenderTarget[] = [];
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private stage = new THREE.Scene();
  private down = this.pass(DOWN, { src: { value: null }, px: { value: new THREE.Vector2() }, knee: { value: 0 } });
  private up = this.pass(UP, { src: { value: null }, px: { value: new THREE.Vector2() }, gain: { value: 1 } });
  private final = this.pass(FINAL, {
    scene: { value: null },
    bloom: { value: null },
    bloomGain: { value: 0.55 },
    flash: this.flash,
    dusk: this.dusk,
    flashTint: this.flashTint,
    vignette: { value: 0.32 },
  });

  constructor(
    private gl: THREE.WebGLRenderer,
    private samples = 4,
  ) {
    this.up.blending = THREE.AdditiveBlending;
    this.quad.frustumCulled = false;
    this.stage.add(this.quad);
    this.scene = this.target(4, 4, true);
    gl.info.autoReset = false;
  }

  private pass(fragmentShader: string, uniforms: Record<string, THREE.IUniform>) {
    return new THREE.ShaderMaterial({
      vertexShader: FULL,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
  }

  private target(w: number, h: number, main = false) {
    return new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      samples: main ? this.samples : 0,
      depthBuffer: main,
    });
  }

  size(width: number, height: number, ratio: number, samples: number) {
    this.gl.setPixelRatio(ratio);
    this.gl.setSize(width, height, false);
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio);
    if (samples !== this.samples) {
      this.scene.dispose();
      this.samples = samples;
      this.scene = this.target(w, h, true);
    } else this.scene.setSize(w, h);
    this.mips.forEach((m) => m.dispose());
    this.mips = [2, 4, 8, 16, 32].map((d) => this.target(Math.max(2, Math.ceil(w / d)), Math.max(2, Math.ceil(h / d))));
  }

  private draw(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null, clear = true) {
    this.quad.material = m;
    this.gl.setRenderTarget(to);
    this.gl.autoClear = clear;
    this.gl.render(this.stage, this.cam);
    this.gl.autoClear = true;
  }

  render(scene: THREE.Scene, camera: THREE.Camera) {
    this.gl.info.reset();
    this.gl.setRenderTarget(this.scene);
    this.gl.render(scene, camera);
    if (this.bloomOn) {
      let src = this.scene.texture;
      for (const [i, m] of this.mips.entries()) {
        this.down.uniforms.src.value = src;
        const img = src.image as { width: number; height: number };
        this.down.uniforms.px.value.set(1 / img.width, 1 / img.height);
        this.down.uniforms.knee.value = i === 0 ? 1.12 : 0;
        this.draw(this.down, m);
        src = m.texture;
      }
      for (let i = this.mips.length - 1; i > 0; i--) {
        const from = this.mips[i]!;
        this.up.uniforms.src.value = from.texture;
        this.up.uniforms.px.value.set(1 / from.width, 1 / from.height);
        this.up.uniforms.gain.value = 0.72;
        this.draw(this.up, this.mips[i - 1]!, false);
      }
    }
    const on = this.bloomOn;
    if (("BLOOM" in this.final.defines) !== on) {
      this.final.defines = on ? { BLOOM: "" } : {};
      this.final.needsUpdate = true;
    }
    this.final.uniforms.scene.value = this.scene.texture;
    this.final.uniforms.bloom.value = this.mips[0]!.texture;
    this.draw(this.final, null);
  }
}
