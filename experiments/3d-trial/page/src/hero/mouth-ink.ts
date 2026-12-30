import * as THREE from "three";

/** A colour as the shader adds light: linear. */
const ink = (hex: string) => `vec3( ${new THREE.Color(hex).toArray().map((v) => v.toFixed(4)).join(", ")} )`;

/** Draws a mouth from its numbers (mouth-shape.ts): lips, dark, tongue, teeth, and the line up to his nose. */
export const MOUTH_INK = /* glsl */ `
uniform vec4 lips, inside;
uniform float square;
#define LIP_LINE 0.046
/** Where the lips meet, across his face. */
float lipAt( float x ) {
	float t = clamp( x / lips.x, -1.0, 1.0 ), a = abs( t );
	return 0.42 - max( lips.z, 0.0 ) * sin( 3.1416 * a ) + max( - lips.z, 0.0 ) * ( 1.0 - a * a ) + lips.y * a * a + lips.w * t * a;
}
/** Below 0 inside the opening, 0 on its edge. */
float opening( vec2 p ) {
	float n = mix( 2.2, 7.0, square ), a = p.x / lips.x;
	// Its floor is one round curve, whatever the two curves of the lips above do.
	float top = 0.42 - max( lips.z, 0.0 ) * 0.6 + lips.y * a * a + lips.w * a * abs( a );
	// Lips in one arch make a round mouth: its roof is a curve too. Otherwise the lip line cuts it off.
	float d = p.y < top ? ( top - p.y ) / max( inside.x, 0.02 ) : ( p.y - top ) / max( - lips.z, 0.02 ) * step( lips.z, 0.0 );
	return pow( pow( abs( p.x ) / ( lips.x * inside.y ), n ) + pow( d, n ), 1.0 / n ) - 1.0;
}
vec4 mouthInk( vec2 p, float px ) {
	const float h = 0.004;
	float lip = lipAt( p.x ), open = inside.x, gap = lips.x * inside.y;
	// Lines never thinner than a pixel: his mouth still reads from the play camera.
	float line = max( LIP_LINE, px * 0.62 );
	float slope = ( lipAt( p.x + h ) - lipAt( p.x - h ) ) / ( 2.0 * h );
	vec2 end = vec2( sign( p.x ) * lips.x, lipAt( sign( p.x ) * lips.x ) );
	float toLip = abs( p.x ) > lips.x ? length( p - end ) : abs( p.y - lip ) / sqrt( 1.0 + slope * slope );
	float e = opening( p );
	vec2 grow = vec2( opening( p + vec2( h, 0.0 ) ) - opening( p - vec2( h, 0.0 ) ), opening( p + vec2( 0.0, h ) ) - opening( p - vec2( 0.0, h ) ) ) / ( 2.0 * h );
	float edge = e / max( length( grow ), 0.3 );
	float shown = smoothstep( 0.02, 0.1, open ), under = smoothstep( px, -px, p.y - lip );
	float round_ = smoothstep( 0.02, 0.1, - lips.z ) * shown;
	float hole = smoothstep( px, -px, edge ) * max( under, round_ ) * shown;

	vec3 c = mix( ${ink("#571c24")}, ${ink("#3a1019")}, smoothstep( 0.3, 0.0, ( lip - p.y ) / max( open, 0.05 ) ) );
	float floor_ = 0.42 - max( lips.z, 0.0 ) * 0.6 - open, tall = open * inside.w;
	float tongue = length( vec2( p.x / ( gap * 0.74 ), ( p.y - floor_ ) / max( tall, 0.01 ) ) );
	c = mix( c, ${ink("#ff8c9b")}, smoothstep( 1.0 + px * 3.0, 1.0 - px * 3.0, tongue ) );
	c = mix( c, ${ink("#ffb0b8")}, smoothstep( 0.62, 0.4, tongue ) * 0.5 );
	// One soft row that follows the lip, its corners round; clenched, the gaps between them show.
	float row = inside.z * ( 1.0 - 0.75 * pow( abs( p.x ) / gap, 6.0 ) ), clenched = smoothstep( 0.75, 0.95, inside.z / max( open, 0.05 ) );
	float tooth = smoothstep( px, -px, ( lip - p.y ) - mix( row, 9.0, clenched ) ) * smoothstep( 0.02, 0.06, inside.z );
	c = mix( c, ${ink("#fffaf0")}, tooth );
	float between = min( abs( abs( p.x ) - gap * 0.34 ), abs( lip - p.y - open * 0.52 ) );
	c = mix( c, ${ink("#d9bfb0")}, tooth * clenched * smoothstep( 0.016 + px, 0.016, between ) );

	float drawn = smoothstep( line + px, line - px, toLip ) * ( 1.0 - round_ );
	drawn = max( drawn, smoothstep( line + px, line - px, abs( edge ) ) * shown * max( smoothstep( line, 0.0, p.y - lip ), round_ ) );
	float nose = length( vec2( p.x, p.y - clamp( p.y, lipAt( 0.0 ), 0.96 ) ) );
	drawn = max( drawn, smoothstep( line * 0.92 + px, line * 0.92 - px, nose ) );
	return vec4( mix( c, ${ink("#5b2f1c")}, drawn ), max( hole, drawn ) );
}`;
