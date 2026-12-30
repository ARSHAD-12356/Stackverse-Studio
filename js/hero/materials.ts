import { Curve, TubeGeometry, Vector3 } from 'three';

// Three-lobed path, viewed down its axis. The third harmonic weaves the
// strands under and over one another at the three crossings.
class Trefoil extends Curve<Vector3> {
  constructor() { super(); }

  getPoint(t: number, point = new Vector3()) {
    const a = t * Math.PI * 2;
    return point.set(
      66 * Math.sin(a) + 139 * Math.sin(2 * a),
      -66 * Math.cos(a) + 139 * Math.cos(2 * a),
      83 * Math.sin(3 * a),
    );
  }
}

export function sculptureGeometry(low: boolean) {
  return new TubeGeometry(new Trefoil(), low ? 180 : 288, 43.5, low ? 36 : 56, true);
}

// All three finishes share an analytic studio environment. Reflecting long
// softboxes in view space keeps their highlights fixed as the object turns.
// Colours below are display-referred, also used in the phone's offscreen pass.
export const vertex = `
  varying vec3 vPosition, vNormal, vLocal;
  varying vec2 vUv;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.);
    vPosition = p.xyz;
    vNormal = normalMatrix * normal;
    vLocal = position;
    vUv = uv;
    gl_Position = projectionMatrix * p;
  }
`;

const studio = `
  varying vec3 vPosition, vNormal, vLocal;
  varying vec2 vUv;
  uniform float uLight, uNight;
  float band(float x, float width) {
    float a = x / width;
    return 1. / (1. + a*a);
  }
  float boxes(vec3 r) {
    float a = dot(r, vec3(.84, -.35, .41)) + .36 + .08 * uLight;
    float b = dot(r, vec3(.2, .91, -.25)) - .65;
    float c = dot(r, vec3(.62, .61, .43)) + .71;
    return band(a, .09) + .5 * band(a+.16, .02)
      + .85 * band(b, .135) + .62 * band(c, .043);
  }
`;

export const violet = studio + `
  uniform float uHover;
  const float TAU = 6.283185;
  void main() {
    vec3 eye = normalize(-vPosition);
    vec3 base = normalize(vNormal);
    float edge = clamp(dot(eye, base), 0., 1.);
    // A bent normal along the tube circumference gives every flute a
    // different reflection. Fade subpixel ridges instead of letting them alias.
    float angle = vUv.y * 30. * TAU;
    float detail = 1. - smoothstep(1.25, 4.8, fwidth(angle));
    vec3 dx = dFdx(vPosition), dy = dFdy(vPosition);
    vec3 tangent = normalize(dFdy(vUv.x) * dx - dFdx(vUv.x) * dy);
    float ripple = sin(angle) + .4 * sin(2. * angle);
    vec3 N = normalize(base + tangent * ripple * detail * .098);
    vec3 r = reflect(-eye, N);
    float depth = smoothstep(-110., 105., vLocal.z);
    float sheen = boxes(r);
    float strip = band(dot(r, vec3(-.78, .47, .39)) - .52 + .095 * uLight, .08);
    float rim = pow(1.-edge, 2.35);
    float face = clamp(.54 + .33 * N.y - .12 * N.x + .14 * r.z, 0., 1.);
    float groove = pow(max(0., cos(angle)), 6.) * detail;
    vec3 color = mix(vec3(.075,.004,.117), vec3(.445,.003,.76), face * (.43 + .57 * depth));
    color += vec3(.27,.105,.425) * (sheen + .36 * strip);
    color *= 1. - .42 * groove;
    color += vec3(.19,.092,.29) * detail * pow(max(0.,-sin(angle)), 5.);
    color += vec3(.48,.22,.6) * rim;
    float key = pow(max(0., dot(r,normalize(vec3(-.58,.52,.6)))), 9.);
    float white = pow(sheen * .79, 3.) * (.32 + .6 * depth)
      + strip * (.35 + .47 * depth) + .88 * key + .35 * rim;
    color += vec3(.62,.83,.8) * white * (1. + .38 * uHover);
    color += vec3(.012,.00,.08) * (uNight + uHover);
    gl_FragColor = vec4(color, 1.);
  }
`;

export const chrome = studio + `
  uniform vec3 uTint;
  uniform float uOpacity;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 eye = normalize(-vPosition);
    vec3 r = reflect(-eye,n);
    float border = 1. - abs(dot(n, eye));
    float streak = .5 + .5 * cos(10.*r.y - 7.*r.x + .024*(vLocal.x + vLocal.y) + uLight);
    float f = boxes(r) + band(r.z-.84,.055) + streak * .32;
    vec3 c = uTint * (.32 + .7 * streak + .47 * border);
    c += vec3(.94,.88,1.) * (.55 * f * f + .46 * pow(border,3.));
    gl_FragColor = vec4(c, uOpacity);
  }
`;

export const pointerGlass = studio + `
  void main() {
    vec3 n = normalize(vNormal);
    vec3 r = reflect(normalize(vPosition), n);
    vec2 p = vLocal.xy / 110.;
    float light = band(p.x+p.y*.7-.12+uLight*.07,.29);
    vec3 c = mix(vec3(.20,0.,.48), vec3(.58,.017,1.), light);
    c += vec3(.15,.02,.34) * band(p.x-p.y*.35-.25,.2);
    c += vec3(.59,.45,.74) * pow(1. - n.z, .55);
    c += vec3(.7,.55,.8) * pow(boxes(r), 2.) * (1.-.97 * n.z);
    gl_FragColor = vec4(c,1.);
  }
`;

export const shadow = `
  varying vec2 vUv;
  uniform float strength;
  uniform vec3 tint;
  void main() {
    vec2 p = vUv * 2. - 1.;
    float density = exp(-dot(p, p)*4.6);
    gl_FragColor = vec4(tint, density * strength);
  }
`;
