import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Mason, stock } from './mason';

/** The machines of the Martians: how they are built, and how the ones with legs walk. Their front is -z, as with the aircraft. */

const { PI, abs, acos, cos, hypot, max, min, sin, sqrt } = Math;
const { clamp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

const BRONZE = 0x8a6a3e, DARK = 0x3c3a34, GREEN = 0x7dff8a, AMBER = 0xffa640;

/** How brightly it glows, how freshly it has been hit, how badly it is hurt, and how large its plates are. */
export interface Dials { uPower: { value: number }; uFlash: { value: number }; uHurt: { value: number }; uPlate: { value: number } }
export const dials = (plate: number): Dials => ({ uPower: { value: 1 }, uFlash: { value: 0 }, uHurt: { value: 0 }, uPlate: { value: plate } });

/** Dull bronze gone green at the seams, with the sky in it. */
export const machineMat = (own: Dials): THREE.MeshLambertMaterial => stock('machine', { vertexColors: true }, {
  vertPars: 'attribute vec3 aWall; varying vec3 vWall; varying vec3 vOwn;',
  vert: `vWall = aWall; vOwn = position;
    if (aWall.z > 15.5) { float t = aWall.x; transformed.x += (sin(uNow * 1.7 + aWall.y * 2.1 + t * 4.0) * 0.34 + sin(uNow * 0.7 + aWall.y) * 0.2) * t * t; transformed.z += cos(uNow * 1.3 + aWall.y * 3.7 + t * 3.0) * 0.3 * t * t; }`,
  pars: 'varying vec3 vWall; varying vec3 vOwn; uniform float uPower, uFlash, uHurt, uPlate;',
  color: `
    float k = floor(vWall.z + 0.5); vec3 c = diffuseColor.rgb;
    if (k == 15.0) { self += c * uPower * (1.1 + 0.25 * sin(uNow * 5.0 + vOwn.x * 3.0)); c *= 0.1; }
    else {
      vec2 q = vWall.xy * uPlate, f = fract(q), fw = fwidth(q) + 0.002; float w = max(fw.x, fw.y), seam = (1.0 - smoothstep(0.02, 0.05 + w, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)))) * (1.0 - smoothstep(0.1, 0.5, w));
      float n = texture2D(uNoise, vOwn.xy * 0.37 + vOwn.z * 0.29).b, m = texture2D(uNoise, vOwn.zy * 1.7 + vOwn.x).g, old = smoothstep(0.52, 0.72, n + seam * 0.18 + (m - 0.5) * 0.25);
      c *= 0.75 + 0.5 * hash1(floor(q)) * (1.0 - smoothstep(0.2, 0.8, w)) + 0.15 * m; c = mix(c, vec3(0.1, 0.24, 0.19), old * 0.62); c *= 1.0 - 0.6 * seam;
      float fr = pow(1.0 - max(dot(nw, eye), 0.0), 3.0); vec3 ray = reflect(-eye, nw);
      self += heavens(ray) * (c * 1.5 * (1.0 - old * 0.7) + 0.35 * fr) + uSunCol * pow(max(dot(ray, normalize(uSunDir)), 0.0), 26.0) * (1.0 - old * 0.8) * (c * 3.0 + 0.1);
      self += vec3(1.0, 0.3, 0.05) * pow(1.0 - abs(texture2D(uNoise, vOwn.xz * 0.11 + vOwn.y * 0.09).r * 2.0 - 1.0), 26.0 - uHurt * 18.0) * uHurt * (1.1 + 0.3 * sin(uNow * 11.0));
    }
    self += vec3(1.0, 0.85, 0.6) * uFlash * 0.45; diffuseColor.rgb = c;`,
}, own as unknown as Record<string, THREE.IUniform>);

/** Parts put together, each moved to its place. */
function join(parts: [Mason, THREE.Matrix4?][]): THREE.BufferGeometry {
  const g = mergeGeometries(parts.map(([m, t]) => { const q = m.geometry(); return t ? q.applyMatrix4(t) : q; }))!;
  g.computeBoundingSphere();
  return g;
}
const put = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: number | [number, number, number] = 1): THREE.Matrix4 => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? V(s, s, s) : V(...s));

const SHELL: [number, number][] = [[0, -0.34], [0.42, -0.33], [0.6, -0.27], [0.93, -0.08], [1, 0], [1, 0.05], [0.94, 0.09], [0.9, 0.2], [0.76, 0.36], [0.55, 0.47], [0.3, 0.54], [0, 0.56]];
const onShell = (a: number, t: number, k = 1.015): [number, number, number] => { const e = t * PI / 2, r = cos(e) ** 0.8 * 0.95; return [sin(a) * r * k, 0.07 + 0.49 * sin(e) * k, cos(a) * r * 1.22 * k]; };

/** A hood, one metre from its middle to its side; the large one has a crown instead of a basket. */
export function hoodGeometry(queen: boolean): THREE.BufferGeometry {
  const shell = new Mason().coat('metal', BRONZE).turned(0, 0, 0, SHELL, 28), own = new Mason().coat('metal', DARK);
  // Ribs over its back, and the collar that the legs hang from.
  for (const a of [0.5, 1.15, 1.9, 2.55]) for (const e of [-1, 1]) { let was: [number, number, number] | null = null; for (let i = 0; i <= 9; i++) { const p = onShell(e * a, i / 9); if (was) own.coat('metal', queen ? 0xa88246 : 0x9a7844).bar(was, p, 0.028, 5); was = p; } }
  own.coat('metal', DARK).turned(0, -0.46, 0, [[0.3, 0], [0.5, 0.03], [0.56, 0.1], [0.5, 0.18]], 18);
  const eye = new Mason().coat('metal', 0x4a4438).turned(0, 0, 0, [[0.3, -0.16], [0.3, 0.02], [0.24, 0.06], [0.21, 0.02]], 18).coat('glow', GREEN).turned(0, 0, 0, [[0.22, 0], [0.17, 0.06], [0.08, 0.1], [0, 0.11]], 14);
  const parts: [Mason, THREE.Matrix4?][] = [[shell, put(0, 0, 0, 0, 0, 0, [1, 1, 1.22])]];
  for (const e of [-1, 1]) parts.push([eye, put(e * 0.4, 0.2, -1.0, -PI / 2 + 0.16, -e * 0.34, 0, queen ? 0.72 : 0.86)]);
  if (queen) for (const [x, y, s] of [[0, 0.36, 0.5], [-0.72, 0.16, 0.42], [0.72, 0.16, 0.42]] as const) parts.push([eye, put(x, y, -0.96 + abs(x) * 0.38, -PI / 2 + 0.3, -x * 0.9, 0, s)]);
  // The brow over the eyes, and a jaw under them.
  own.coat('metal', 0x7a5d38).box(0, 0.34, -0.96, 1.15, 0.07, 0.42, { top: 0.8 }).box(0, -0.03, -1.14, 0.9, 0.09, 0.3, { top: 0.85 }).coat('glow', GREEN);
  for (const x of [-0.24, -0.08, 0.08, 0.24]) own.ball(x, 0.01, -1.29, 0.028, 0.028, 6);
  // Long arms that hang down and feel about.
  const feel = new Mason();
  for (let i = 0; i < (queen ? 11 : 6); i++) {
    const a = PI + (i / (queen ? 10 : 5) - 0.5) * (queen ? 4.6 : 2), x = sin(a) * 0.55, z = cos(a) * 0.72, long = (queen ? 0.9 : 1.3) + 0.5 * abs(sin(i * 2.3));
    feel.coat('metal', 0x6b665a); const n = 9; for (let j = 0; j < n; j++) tentacle(feel, x, -0.25 - (j / n) * long, z, -0.25 - ((j + 1) / n) * long, 0.045 * (1 - j / n) + 0.008, 0.045 * (1 - (j + 1) / n) + 0.008, j / n, (j + 1) / n, i);
  }
  for (const e of [-1, 1]) own.coat('metal', DARK).bar([e * 0.45, 0.2, 0.85], [e * 0.52, 0.34, 1.34], 0.1, 8, 0.13).coat('glow', 0x4fdc6c).bar([e * 0.515, 0.33, 1.32], [e * 0.52, 0.345, 1.35], 0.1, 8, 0.09);
  if (queen) for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * 0.52, p = onShell(a, 0.42), h = 0.34 + 0.2 * cos((i - 4) * 0.5); own.coat('metal', 0xa88246).bar(p, [p[0] * 1.24, p[1] + h, p[2] * 1.24], 0.045, 6, 0.006); own.coat('glow', GREEN).ball(p[0] * 1.24, p[1] + h, p[2] * 1.24, 0.02, 0.03, 6); }
  else {
    // The basket on its back: nobody likes to think about what it is for.
    own.coat('metal', 0xb0a890); for (let i = 0; i <= 6; i++) { const x = (i / 6 - 0.5) * 0.9; own.bar([x, 0.36, 0.75], [x * 1.25, 0.1, 1.5], 0.014, 4).bar([x * 1.25, 0.1, 1.5], [x * 1.2, -0.22, 1.12], 0.014, 4); } for (const [y, z, k] of [[0.1, 1.5, 1.25], [-0.06, 1.32, 1.22], [0.23, 1.12, 1.12]]) own.bar([-0.45 * k, y, z], [0.45 * k, y, z], 0.016, 4);
  }
  return join([...parts, [own], [feel]]);
}
/** The same hood in other colours, with whatever else belongs on it. */
export function dressed(more: Mason | null, tint: readonly [number, number, number]): THREE.BufferGeometry {
  const g = hoodGeometry(false), c = g.getAttribute('color'), w = g.getAttribute('aWall'); for (let i = 0; i < c.count; i++) if (Math.round(w.getZ(i)) !== 15) c.setXYZ(i, c.getX(i) * tint[0], c.getY(i) * tint[1], c.getZ(i) * tint[2]);
  if (!more) return g;
  const all = mergeGeometries([g, more.geometry()])!; all.computeBoundingSphere(); return all;
}
/** One that wades: low and wide, with a pair of claws in front. */
export function crabGeometry(): THREE.BufferGeometry {
  const m = new Mason(); for (const e of [-1, 1]) { m.coat('metal', 0x5d7a74).bar([e * 0.8, -0.05, -0.5], [e * 1.45, 0.1, -1.1], 0.13, 8, 0.1).ball(e * 1.45, 0.1, -1.1, 0.17, 0.17, 9).bar([e * 1.45, 0.1, -1.1], [e * 1.15, -0.02, -1.75], 0.12, 8, 0.15); for (const k of [-1, 1]) m.coat('metal', 0xb08a4e).bar([e * 1.15 + k * 0.1, -0.02, -1.72], [e * 1.12 + k * 0.24, -0.02, -2.05], 0.12, 7, 0.1).bar([e * 1.12 + k * 0.24, -0.02, -2.05], [e * 1.1 + k * 0.05, -0.02, -2.45], 0.1, 7, 0.015); m.coat('metal', 0x3c3a34).bar([e * 0.3, 0.42, -0.9], [e * 0.38, 0.8, -1.05], 0.04, 6).coat('glow', GREEN).ball(e * 0.38, 0.84, -1.05, 0.09, 0.09, 8); }
  return dressed(m, [0.72, 1.05, 1.05]);
}
function tentacle(m: Mason, x: number, y0: number, z: number, y1: number, r0: number, r1: number, t0: number, t1: number, i: number): void {
  for (let s = 0; s < 5; s++) { const a = (s / 5) * PI * 2, b = ((s + 1) / 5) * PI * 2, v = [[a, y0, r0, t0], [b, y0, r0, t0], [b, y1, r1, t1], [a, y1, r1, t1]] as const; for (const q of [0, 2, 1, 0, 3, 2]) { const [g, y, r, t] = v[q]; m.coat('leaf', 0x6b665a).put([x + sin(g) * r, y, z + cos(g) * r], [sin(g), 0, cos(g)], t, i); } }
}

/** The thing that makes the heat-ray; it turns where it is aimed, and the ray comes out at 0, 0, -0.62. */
export const rayGeometry = (): THREE.BufferGeometry => join([
  [new Mason().coat('metal', 0x5b5548).ball(0, 0, 0, 0.13, 0.13, 10).box(0, -0.1, -0.24, 0.24, 0.2, 0.42).coat('metal', BRONZE).box(0, 0.1, -0.22, 0.14, 0.06, 0.34)],
  [new Mason().coat('metal', 0x7a5d38).turned(0, 0, 0, [[0.1, 0], [0.13, 0.1], [0.2, 0.18], [0.17, 0.16], [0.1, 0.09]], 14).coat('glow', 0xc8ffb0).turned(0, 0, 0, [[0.14, 0.13], [0, 0.12]], 12), put(0, 0, -0.43, -PI / 2)],
]);

/** Something that glows and can be shot out: the lungs along the rim of the large one, and the heart beneath her. */
export const lungGeometry = (): THREE.BufferGeometry => join([[new Mason().coat('glow', AMBER).ball(0, 0, 0, 0.13, 0.13, 12).coat('metal', 0x5b5548).turned(0, -0.13, 0, [[0.17, 0], [0.19, 0.05], [0.14, 0.08]], 12).turned(0, 0.06, 0, [[0.14, 0], [0.19, 0.03], [0.1, 0.09]], 12)]]);
export const heartGeometry = (): THREE.BufferGeometry => join([[new Mason().coat('glow', 0xff7a3a).ball(0, 0, 0, 0.2, 0.2, 18).coat('metal', DARK).turned(0, 0.06, 0, [[0.34, 0.1], [0.3, 0], [0.2, 0.02], [0.2, 0.14]], 18)]]);
/** One of the five plates that cover the heart; it turns about its outer edge. */
export const petalGeometry = (): THREE.BufferGeometry => join([[new Mason().coat('metal', 0x7a5d38).quad([-0.21, 0, 0], [0.21, 0, 0], [0.02, -0.07, -0.36], [-0.02, -0.07, -0.36]).quad([0.21, 0.03, 0], [-0.21, 0.03, 0], [-0.02, -0.03, -0.36], [0.02, -0.03, -0.36])]]);

/** A saucer, as the radar saw them in 1952: nine metres across the rim. */
export function saucerGeometry(): THREE.BufferGeometry {
  const m = new Mason().coat('metal', 0xaab2b6).turned(0, 0, 0, [[1.6, -1.5], [5.4, -0.9], [8.4, -0.25], [8.9, 0], [8.4, 0.3], [5, 1.1], [3, 1.6]], 30).coat('metal', 0xa88246).turned(0, 0, 0, [[8.7, -0.18], [9.4, 0], [8.7, 0.18]], 30).coat('glow', 0xbfffd0).turned(0, 1.5, 0, [[2.9, 0], [2.6, 1.1], [1.5, 1.9], [0, 2.2]], 18).coat('glow', GREEN).turned(0, 0, 0, [[0, -1.9], [1.5, -1.75], [1.7, -1.4]], 16);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; m.coat('glow', i % 2 ? 0xffb04a : GREEN).ball(sin(a) * 6.9, -0.75, cos(a) * 6.9, 0.6, 0.4, 7); }
  return m.geometry();
}
/** The one that flies: a flat thing like a ray in the sea, 15 metres from tip to tip. */
export function mantaGeometry(): THREE.BufferGeometry {
  const m = new Mason(), n = 22, w = 7.6, edge = (u: number): [number, number] => { const a = abs(u); return [-3.1 + 6.4 * a ** 1.7, 3.5 * (1 - a) ** 0.62 + 2.9 * a ** 1.4]; }, rows = [0, 0.08, 0.25, 0.5, 0.78, 1];
  const p = (u: number, t: number, e: number): [number, number, number] => { const [z0, z1] = edge(u), th = 0.95 * (1 - abs(u)) ** 0.8 * (sqrt(t) * (1 - t) * 2.3) + 0.02; return [u * w, e * th + 0.9 * abs(u) ** 2.2 * (1 - abs(u) * 0.3), z0 + (z1 - z0) * t]; };
  for (let i = 0; i < n; i++) for (let j = 1; j < rows.length; j++) {
    const a = i / n * 2 - 1, b = (i + 1) / n * 2 - 1, s = rows[j - 1], t = rows[j], uv = (q: number, r: number): [number, number] => [q * w, r * 6];
    m.coat('metal', j === 1 ? 0xb08a4e : 0x8a6a3e).quad(p(a, t, 1), p(b, t, 1), p(b, s, 1), p(a, s, 1), [uv(a, t), uv(b, t), uv(b, s), uv(a, s)]);
    m.coat('metal', 0x50483a).quad(p(a, s, -1), p(b, s, -1), p(b, t, -1), p(a, t, -1), [uv(a, s), uv(b, s), uv(b, t), uv(a, t)]);
  }
  m.coat('glow', GREEN).ball(0, 0.75, -1.1, 0.95, 0.62, 12).coat('metal', DARK).turned(0, 0.42, -1.1, [[1.2, 0], [1.05, 0.3], [0.9, 0.28]], 14);
  for (const e of [-1, 1]) m.coat('metal', DARK).bar([e * 1.9, 0.25, 1.2], [e * 1.9, 0.3, 3.5], 0.55, 9, 0.42).coat('glow', GREEN).bar([e * 1.9, 0.3, 3.4], [e * 1.9, 0.3, 3.55], 0.4, 9, 0.3).coat('metal', 0xb0a890).bar([e * 0.9, -0.5, -2.2], [e * 0.45, -0.6, -4.3], 0.1, 5, 0.03);
  m.coat('metal', 0x8a6a3e).bar([0, 0.3, 3.2], [0, 0.9, 6.6], 0.2, 6, 0.03);
  return join([[m]]);
}

/** Two bones, a knee and a foot. Every leg of every machine is one of each, pulled to its length. */
export const limbGeometry = { thigh: (): THREE.BufferGeometry => join([[new Mason().coat('metal', 0x6e6a5c).turned(0, 0, 0, [[0.9, 0], [1.25, 0.05], [1.1, 0.12], [0.8, 0.2], [0.72, 0.8], [1, 0.9], [0.9, 1]], 10).coat('metal', BRONZE).turned(0, 0.3, 0, [[0.78, 0], [1, 0.03], [1, 0.1], [0.78, 0.13]], 10)]]),
  shin: (): THREE.BufferGeometry => join([[new Mason().coat('metal', 0x6e6a5c).turned(0, 0, 0, [[0.9, 0], [1.05, 0.04], [0.8, 0.1], [0.62, 0.5], [0.4, 0.93], [0.6, 1]], 10).coat('metal', BRONZE).turned(0, 0.12, 0, [[0.78, 0], [0.98, 0.02], [0.9, 0.09], [0.7, 0.11]], 10)]]),
  knee: (): THREE.BufferGeometry => join([[new Mason().coat('metal', BRONZE).ball(0, 0, 0, 1.45, 1.45, 12).coat('metal', DARK).bar([-1.7, 0, 0], [1.7, 0, 0], 0.7, 9)]]),
  foot: (): THREE.BufferGeometry => { const m = new Mason().coat('metal', 0x5b5548).turned(0, 0, 0, [[2.1, 0], [1.9, 0.5], [0.9, 1.5], [0.6, 2.4]], 12); for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; m.coat('metal', BRONZE).bar([sin(a) * 1, 1.1, cos(a) * 1], [sin(a) * 3.6, 0.1, cos(a) * 3.6], 0.55, 6, 0.15); } return join([[m]]); },
};

interface Leg { a: number; foot: V3; from: V3; to: V3; /** How far into its step it is, or -1 while it stands. */ t: number }
const A = V(), B = V(), D = V(), E = V(), K = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4();

/** Whatever walks on long legs. It is pushed about, and finds places for its feet. */
export class Walker {
  /** Where it is on the ground, and which way it looks. */
  at = V(); yaw = 0;
  readonly vel = V();
  readonly hood = V();
  /** How it is tilted, as an angle and a way. */
  readonly tilt = new THREE.Quaternion();
  readonly legs: Leg[];
  /** Thighs, shins, knees and feet: both ends of each bone, for what runs into them. */
  readonly bones: [V3, V3][] = [];
  /** How far up it has got out of its hole, 0 to 1; how far it has fallen over. */
  risen = 1; fallen = 0;
  private sway = 0;
  private fallTo = V(1, 0, 0);

  constructor(readonly h: number, readonly r: number, readonly out: number, n: number, readonly thick: number) {
    this.legs = Array.from({ length: n }, (_, i) => ({ a: PI + ((i + (n === 3 ? 0.5 : 0)) / n) * PI * 2, foot: V(), from: V(), to: V(), t: -1 }));
    this.bones = this.legs.flatMap(() => [[V(), V()], [V(), V()]] as [V3, V3][]);
  }

  place(x: number, z: number, yaw: number, y = 0): void {
    this.at.set(x, y, z); this.yaw = yaw; this.vel.set(0, 0, 0); this.fallen = 0; this.tilt.identity(); this.sway = 0;
    for (const l of this.legs) { this.home(l, l.foot); l.t = -1; }
  }
  private home(l: Leg, out: V3): V3 { const a = this.yaw + l.a; return out.set(this.at.x + sin(a) * this.out + this.vel.x * 0.9, this.at.y, this.at.z + cos(a) * this.out + this.vel.z * 0.9); }
  topple(x: number, z: number): void { this.fallTo.set(x, 0, z).normalize(); }

  /** `thud` is told where a foot has come down; `floor` is how high the country itself is. */
  step(dt: number, ground: (x: number, z: number) => number, thud: (at: V3) => void, floor?: (x: number, z: number) => number): void {
    const v = hypot(this.vel.x, this.vel.z), { legs } = this, free = legs.length > 3 ? 2 : 1;
    if (this.fallen <= 0) {
      this.at.addScaledVector(this.vel, dt); if (floor) this.at.y += (floor(this.at.x, this.at.z) - this.at.y) * min(1, dt * 1.6);
      this.sway += dt * (0.5 + v * 0.1);
      let busy = legs.filter((l) => l.t >= 0).length;
      const need = legs.map((l) => ({ l, d: floor ? hypot(this.home(l, A).x - l.foot.x, A.z - l.foot.z) : this.home(l, A).distanceTo(l.foot) })).sort((a, b) => b.d - a.d);
      for (const { l, d } of need) if (l.t < 0 && busy < free && d > this.out * 0.42) { l.t = 0; l.from.copy(l.foot); busy++; }
      for (const l of legs) if (l.t >= 0) {
        l.t += dt / (legs.length > 3 ? 1.15 : 0.72);
        this.home(l, l.to); { const b = floor?.(l.to.x, l.to.z) ?? 0, g = ground(l.to.x, l.to.z); l.to.y = max(-6, g > 60 + b ? b : min(b, g)); }
        const t = smoothstep(min(1, l.t), 0, 1); l.foot.lerpVectors(l.from, l.to, t); l.foot.y += sin(min(1, l.t) * PI) * this.h * 0.2;
        if (l.t >= 1) { l.t = -1; l.foot.copy(l.to); thud(l.foot); }
      }
    }
    const down = this.fallen ** 1.8, high = this.h * this.risen * (1 - down) + this.r * 0.2 * down + sin(this.sway * 2) * this.h * 0.012 * (1 - down);
    this.hood.set(this.at.x + this.fallTo.x * down * this.h * 0.55 + sin(this.sway) * this.r * 0.1, this.at.y + high, this.at.z + this.fallTo.z * down * this.h * 0.55 + cos(this.sway * 0.8) * this.r * 0.1);
    E.set(this.fallTo.z, 0, -this.fallTo.x);
    Q.setFromAxisAngle(E, down * 1.15);
    A.set(this.vel.z, 0, -this.vel.x).multiplyScalar(0.009 + 0); const lean = A.length();
    this.tilt.setFromAxisAngle(UP, this.yaw); if (lean > 1e-4) this.tilt.premultiply(K2.setFromAxisAngle(A.divideScalar(lean), lean)); this.tilt.premultiply(Q);
  }

  /** Bend the legs so that they reach from the hood to the feet; `bone` is told where each part goes. */
  bend(part: (kind: 'thigh' | 'shin' | 'knee' | 'foot', m: THREE.Matrix4) => void): void {
    const l1 = this.h * 0.44, l2 = this.h * 0.9, t = this.thick;
    this.legs.forEach((l, i) => {
      const a = l.a; A.set(sin(a) * this.r * 0.5, -this.r * 0.36, cos(a) * this.r * 0.5).applyQuaternion(this.tilt).add(this.hood); // the hip
      E.set(l.foot.x - this.at.x, 0, l.foot.z - this.at.z).normalize().multiplyScalar(0.9).add(UP);
      leg(A, l.foot, E, l1, l2, t, this.yaw + l.a, part, this.bones[i * 2], this.bones[i * 2 + 1]);
    });
  }
}
/** One leg, from the hip `A` to its foot, with the knee out the way `pole` points. */
export function leg(hip: V3, foot: V3, pole: V3, l1: number, l2: number, t: number, turn: number, part: (kind: 'thigh' | 'shin' | 'knee' | 'foot', m: THREE.Matrix4) => void, thigh: [V3, V3], shin: [V3, V3]): void {
  A.copy(hip); B.copy(foot).setY(foot.y + t * 1.6);
  D.subVectors(B, A); const far = clamp(D.length(), abs(l2 - l1) + 0.5, l1 + l2 - 0.5); D.normalize();
  E.copy(pole); E.addScaledVector(D, -E.dot(D)).normalize();
  const k = acos(clamp((l1 * l1 + far * far - l2 * l2) / (2 * l1 * far), -1, 1));
  K.copy(A).addScaledVector(D, cos(k) * l1).addScaledVector(E, sin(k) * l1);
  thigh[0].copy(A); thigh[1].copy(K); shin[0].copy(K); shin[1].copy(B);
  part('thigh', limb(A, K, t * 1.15)); part('shin', limb(K, B, t));
  part('knee', M.compose(K, Q.setFromUnitVectors(X, E.crossVectors(D, UP).normalize()), B.set(t, t, t)));
  part('foot', M.compose(A.copy(foot).setY(foot.y - 0.2), Q.setFromAxisAngle(UP, turn), B.set(t, t, t)));
}
const X = V(1, 0, 0), K2 = new THREE.Quaternion(), S = V(), F = V();
function limb(a: V3, b: V3, r: number): THREE.Matrix4 { F.subVectors(b, a); const l = F.length(); return M.compose(a, Q.setFromUnitVectors(UP, F.divideScalar(l)), S.set(r, l, r)); }

/** All the legs there are, in four draws. */
export class Limbs {
  readonly root = new THREE.Group();
  private mesh: Record<'thigh' | 'shin' | 'knee' | 'foot', THREE.InstancedMesh>;
  private n = { thigh: 0, shin: 0, knee: 0, foot: 0 };
  constructor(many: number) {
    const mat = machineMat(dials(0.35)), make = (k: keyof typeof limbGeometry): THREE.InstancedMesh => { const m = new THREE.InstancedMesh(limbGeometry[k](), mat, many); m.castShadow = true; m.frustumCulled = false; this.root.add(m); return m; };
    this.mesh = { thigh: make('thigh'), shin: make('shin'), knee: make('knee'), foot: make('foot') };
  }
  clear(): void { this.n = { thigh: 0, shin: 0, knee: 0, foot: 0 }; }
  readonly add = (k: keyof typeof limbGeometry, m: THREE.Matrix4): void => { if (this.n[k] < this.mesh[k].instanceMatrix.count) this.mesh[k].setMatrixAt(this.n[k]++, m); };
  done(): void { for (const k of ['thigh', 'shin', 'knee', 'foot'] as const) { this.mesh[k].count = this.n[k]; this.mesh[k].instanceMatrix.needsUpdate = true; } }
}

