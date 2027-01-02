import * as THREE from 'three';
import type { Rod } from './furnace';
import { keep, lit, LONG } from './outside';
import { leafTexture } from './textures';

/** What grows: each sort of plant is built once, one metre high and white, and dyed for itself wherever it stands. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { lerp, smoothstep } = THREE.MathUtils;

export type Sort = 'fir' | 'pine' | 'birch' | 'maple' | 'oak' | 'willow' | 'bush' | 'reed' | 'tuft' | 'snag' | 'palm' | 'fern' | 'cycad' | 'horsetail';
export interface Plant { sort: Sort; x: number; y: number; z: number; h: number; yaw: number; lean: number; /** Which way it leans. */ to: number; hue: number; q: number; near: boolean }

const SWAY = `#ifdef USE_INSTANCING
    float sway = max(transformed.y, 0.0) * 0.016; transformed.x += sin(uTime * 1.3 + instanceMatrix[3][0] * 0.11 + instanceMatrix[3][2] * 0.07) * sway; transformed.z += cos(uTime * 1.05 + instanceMatrix[3][0] * 0.09) * sway * 0.7;
  #endif
`;
/** Bark keeps its own colour, whatever the leaves are dyed with. */
const PLAIN = `if (uv.x > 1.5) { vColor.rgb = color.rgb; vMapUv = vec2(0.5); }`;
/** Leaves and needles: clumps with a ragged edge, lit through from behind. */
export const leafMat = (): THREE.MeshLambertMaterial => lit('leaf', { map: leafTexture(), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide }, {
  move: SWAY + PLAIN, normal: 'normal = normalize(vNormal);',
  color: 'diffuseColor.rgb *= 0.9 + 0.35 * texture2D(uGrain, vW.xz / 19.0 + vW.y / 23.0).b;',
  shine: 'float through = pow(max(dot(normalize(vW - cameraPosition), uSun), 0.0), 2.0); totalEmissiveRadiance += diffuseColor.rgb * (0.05 + 0.5 * through);',
});
export const bladeMat = (): THREE.MeshLambertMaterial => lit('blade', { vertexColors: true, side: THREE.DoubleSide }, { move: SWAY, normal: 'normal = normalize(mix(normalize(vNormal), (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, 0.8));' });

class Sprout {
  p: number[] = []; n: number[] = []; u: number[] = []; c: number[] = [];
  tri(a: V3, b: V3, d: V3, na: V3, nb: V3, nd: V3, ua: number[], ub: number[], ud: number[], ca: THREE.Color, cb = ca, cd = ca): void { for (const [v, n, t, c] of [[a, na, ua, ca], [b, nb, ub, cb], [d, nd, ud, cd]] as const) { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.u.push(t[0], t[1]); this.c.push(c.r, c.g, c.b); } }
  done(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); for (const [k, l, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(l, s)); return keep(g); }
  /** A trunk; where the leaf picture is solid. Bark is darker than what the tree is dyed with would make it. */
  trunk(r0: number, r1: number, y0: number, y1: number, c: THREE.Color, n = 6, x1 = 0, z1 = 0, dyed = false): void { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, at = (q: number, r: number, y: number, k: number): V3 => V(Math.cos(q) * r + x1 * k, y, Math.sin(q) * r + z1 * k), na = V(Math.cos(a), 0, Math.sin(a)), nb = V(Math.cos(b), 0, Math.sin(b)), m = dyed ? [0.5, 0.5] : [2, 2]; this.tri(at(a, r0, y0, 0), at(a, r1, y1, 1), at(b, r0, y0, 0), na, na, nb, m, m, m, c); this.tri(at(b, r0, y0, 0), at(a, r1, y1, 1), at(b, r1, y1, 1), nb, na, nb, m, m, m, c); } }
}
const grey = (v: number): THREE.Color => new THREE.Color(v, v, v), BARK = new THREE.Color(0.115, 0.078, 0.052), WHITE = new THREE.Color(0.58, 0.56, 0.5);
/** All plants are one high and white; each is dyed for itself. */
function conifer(tiers: number, n: number, wide: number, bare: number, seed: number, open = 1): THREE.BufferGeometry {
  const s = new Sprout();
  s.trunk(0.016, 0.006, 0, Math.min(0.9, bare + 0.5), BARK, n > 8 ? 6 : 4);
  for (let k = 0; k < tiers; k++) {
    const t = k / tiers, y = lerp(bare, 0.94, t ** 0.92), r = wide * (1 - t) ** 0.85 * (0.86 + 0.28 * Math.abs(Math.sin(k * 2.3 + seed))) + 0.014, high = ((1 - bare) / tiers) * 1.75 * open, spin = k * 1.9 + seed;
    for (let i = 0; i < n; i++) {
      const at = (j: number): [V3, V3, number[]] => { const a = (j / n) * 6.2832 + spin, q = r * (j % 2 ? 0.74 : 1) * (1 + 0.16 * Math.sin(j * 5 + k * 3 + seed)); return [V(Math.cos(a) * q, y - r * 0.34 - (j % 2 ? 0 : 0.012), Math.sin(a) * q), V(Math.cos(a) * 0.75, 0.66, Math.sin(a) * 0.75), [0.2 + 0.6 * (j % 2), 0.98]]; };
      const [a, na, ua] = at(i), [b, nb, ub] = at((i + 1) % n === 0 && n % 2 === 0 ? 0 : i + 1), top = V(0, y + high * 0.6, 0);
      s.tri(top, b, a, V(Math.cos(spin), 1, Math.sin(spin)).normalize(), nb, na, [0.5, 0.52], ub, ua, grey(0.34 + 0.2 * t), grey(0.86 + 0.3 * t), grey(1.05 + 0.3 * t));
    }
  }
  return s.done();
}
/** A tree with a round crown of leafy clumps on a few boughs. */
function leafy(seed: number, o: { crown: number; wide: number; high: number; n: number; card: number; trunk: number; bark: THREE.Color; hang?: number; lo?: boolean }): THREE.BufferGeometry {
  let q = seed * 7919 + 1;
  const rnd = (): number => { q = (q * 16807) % 2147483647; return q / 2147483647; }, s = new Sprout(), balls: [V3, number][] = [[V(0, o.crown, 0), 1]];
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + seed, e = 0.52 + rnd() * 0.2; balls.push([V(Math.cos(a) * o.wide * e, o.crown + (rnd() - 0.55) * o.high * 0.9, Math.sin(a) * o.wide * e), 0.56 + rnd() * 0.16]); }
  if (o.trunk) { s.trunk(o.trunk, o.trunk * 0.55, 0, o.crown, o.bark, o.lo ? 4 : 7); if (!o.lo) for (let i = 1; i < 5; i++) { const [c] = balls[i]; s.trunk(o.trunk * 0.4, o.trunk * 0.16, o.crown * 0.58, c.y, o.bark, 4, c.x, c.z); } }
  for (const [c, k] of o.lo ? balls.slice(0, 1) : balls) { // dark inside, so that one cannot look through it
    const g = new THREE.IcosahedronGeometry(1, o.lo || !o.trunk || k < 1 ? 0 : 1), p = g.getAttribute('position'), r = k * 0.66;
    for (let i = 0; i < p.count; i += 3) { const v = [0, 1, 2].map((j) => V(p.getX(i + j), p.getY(i + j), p.getZ(i + j))), at = v.map((e) => V(c.x + e.x * o.wide * r, c.y + e.y * o.high * r, c.z + e.z * o.wide * r)), m = [0.5, 0.5]; s.tri(at[0], at[1], at[2], v[0], v[1], v[2], m, m, m, grey(0.42)); }
  }
  // Each clump is a little dome, so that none looks like a plate from the side.
  for (let i = 0; i < o.n; i++) {
    const [c, k] = balls[i % balls.length], y = 1 - 2 * ((i + 0.5) / o.n), a = i * 2.39996 + seed, f = Math.sqrt(1 - y * y), d = V(Math.cos(a) * f, y * 0.94 + 0.06, Math.sin(a) * f).normalize(), e = k * (0.78 + rnd() * 0.24), at = V(c.x + d.x * o.wide * e, c.y + d.y * o.high * e, c.z + d.z * o.wide * e), n = at.clone().sub(V(0, o.crown - o.high * 0.5, 0)).normalize().lerp(d, 0.4).normalize();
    const face = d.clone().add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(1.1)).normalize(), x = V(face.z, 0, -face.x).normalize(), up = face.clone().cross(x), turn = o.hang ? 0 : rnd() * 6.28, z = o.card * (0.75 + rnd() * 0.5), u = x.clone().multiplyScalar(Math.cos(turn)).addScaledVector(up, Math.sin(turn)).multiplyScalar(z), v = o.hang ? V(0, -z * o.hang, 0) : x.clone().multiplyScalar(-Math.sin(turn)).addScaledVector(up, Math.cos(turn)).multiplyScalar(z);
    const p = [at.clone().sub(u).sub(v), at.clone().add(u).sub(v), at.clone().add(u).add(v), at.clone().sub(u).add(v)], shade = grey(0.62 + 0.42 * smoothstep(at.y, o.crown - o.high, o.crown + o.high) + (rnd() - 0.5) * 0.3);
    if (o.lo) { s.tri(p[0], p[1], p[2], n, n, n, [0, 0], [1, 0], [1, 1], shade); s.tri(p[0], p[2], p[3], n, n, n, [0, 0], [1, 1], [0, 1], shade); continue; }
    const mid = at.clone().addScaledVector(d, z * 0.62), lit = shade.clone().multiplyScalar(1.12), q = [[0, 0], [1, 0], [1, 1], [0, 1]], ns = p.map((e) => n.clone().multiplyScalar(1.3).add(e.clone().sub(at).divideScalar(z * 1.6)).normalize());
    for (let j = 0; j < 4; j++) s.tri(mid, p[j], p[(j + 1) % 4], d, ns[j], ns[(j + 1) % 4], [0.5, 0.5], q[j], q[(j + 1) % 4], lit, shade, shade);
  }
  return s.done();
}
function blades(n: number, wide: number, long: number, flare: number, tip?: THREE.Color): THREE.BufferGeometry {
  const s = new Sprout(), up = V(0, 1, 0), m = [0, 0];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, r = 0.04 + 0.16 * ((i * 0.618) % 1), c = Math.cos(a), e = Math.sin(a), h = long * (0.65 + 0.35 * ((i * 0.37) % 1)), at = (t: number, q: number): V3 => V(c * (r + flare * t * t) - e * q * wide * (1 - t), h * t * (1 - 0.25 * flare * t), e * (r + flare * t * t) + c * q * wide * (1 - t));
    for (let k = 0; k < 3; k++) { const t0 = k / 3, t1 = (k + 1) / 3, c0 = grey(0.45 + 0.65 * t0), c1 = grey(0.45 + 0.65 * t1); s.tri(at(t0, -1), at(t0, 1), at(t1, -1), up, up, up, m, m, m, c0, c0, c1); if (k < 2) s.tri(at(t0, 1), at(t1, 1), at(t1, -1), up, up, up, m, m, m, c0, c1, c1); }
    if (tip && i % 3 === 0) { const q = at(0.96, 0); for (const k of [0, 1.57]) { const x = V(Math.cos(k) * 0.018, 0, Math.sin(k) * 0.018), t = q.clone().add(V(0, 0.17, 0)); s.tri(q.clone().sub(x), q.clone().add(x), t.clone().add(x), up, up, up, m, m, m, tip); s.tri(q.clone().sub(x), t.clone().add(x), t.clone().sub(x), up, up, up, m, m, m, tip); } }
  }
  return s.done();
}
/** Long feathered leaves round the top of a stem, or straight out of the ground. */
function fronds(o: { n: number; long: number; up: number; droop: number; top: number; trunk: number; wide: number; parts: number }): THREE.BufferGeometry {
  const s = new Sprout();
  if (o.trunk) s.trunk(o.trunk, o.trunk * 0.72, 0, o.top, new THREE.Color(0.85, 0.34, 0.5), 7, 0, 0, true);
  for (let i = 0; i < o.n; i++) {
    const a = i * 2.39996, c = Math.cos(a), e = Math.sin(a), el = o.up * (0.35 + 0.65 * ((i * 0.618) % 1)) - (o.trunk && i % 4 === 3 ? 0.7 : 0), long = o.long * (0.82 + 0.18 * Math.sin(i * 7)), at = (t: number, q: number): V3 => { const r = long * t * Math.cos(el), y = o.top + long * (t * Math.sin(el) - o.droop * t * t) - Math.abs(q) * 0.35; return V(c * r - e * q, y, e * r + c * q); }, n = V(c * 0.45, 0.9, e * 0.45), m = [0, 0];
    for (let k = 0; k < o.parts; k++) for (const side of [-1, 1]) {
      const t0 = k / o.parts, t1 = (k + 1) / o.parts, t = t0 + 1.25 / o.parts, w = o.wide * Math.sin(Math.PI * (0.1 + 0.88 * t0)) ** 0.7 * side, p = at(t0, 0), q = at(t1, 0), z = at(Math.min(1.05, t), w), c0 = grey(0.42 + 0.3 * t0), c1 = grey(0.95 + 0.25 * t0);
      if (side > 0) s.tri(p, q, z, n, n, n, m, m, m, c0, c0, c1); else s.tri(q, p, z, n, n, n, m, m, m, c0, c0, c1);
    }
  }
  return s.done();
}
const made = new Map<string, THREE.BufferGeometry>();
export const shape = (sort: Sort, lo: boolean): THREE.BufferGeometry => {
  const key = `${sort}${lo}`, MAKE: Record<Sort, () => THREE.BufferGeometry> = {
    fir: () => (lo ? conifer(4, 6, 0.17, 0.08, 1, 1.3) : conifer(13, 14, 0.165, 0.07, 1)),
    pine: () => (lo ? conifer(3, 6, 0.17, 0.3, 2, 1.3) : conifer(9, 12, 0.17, 0.3, 2.6, 0.8)),
    birch: () => leafy(3, { crown: 0.64, wide: 0.19, high: 0.3, n: lo ? 9 : 84, card: lo ? 0.19 : 0.07, trunk: 0.013, bark: WHITE, lo }),
    maple: () => leafy(5, { crown: 0.62, wide: 0.31, high: 0.31, n: lo ? 11 : 120, card: lo ? 0.25 : 0.09, trunk: 0.026, bark: BARK, lo }),
    oak: () => leafy(8, { crown: 0.64, wide: 0.36, high: 0.29, n: lo ? 12 : 136, card: lo ? 0.26 : 0.092, trunk: 0.034, bark: BARK, lo }),
    willow: () => leafy(11, { crown: 0.56, wide: 0.37, high: 0.32, n: lo ? 11 : 124, card: lo ? 0.2 : 0.072, trunk: 0.03, bark: BARK, hang: 1.9, lo }),
    bush: () => leafy(13, { crown: 0.42, wide: 0.62, high: 0.46, n: lo ? 8 : 40, card: lo ? 0.4 : 0.2, trunk: 0, bark: BARK, lo }),
    snag: () => { const s = new Sprout(); s.trunk(0.022, 0.004, 0, 1, grey(1), 6, 0.02, 0.01, true); if (!lo) for (let i = 0; i < 9; i++) { const y = 0.35 + i * 0.065, a = i * 2.4, r = 0.13 * (1.1 - y); s.trunk(0.006, 0.001, y, y + 0.03, grey(0.9), 3, Math.cos(a) * r, Math.sin(a) * r, true); } return s.done(); },
    reed: () => blades(lo ? 8 : 20, 0.02, 1, 0.16, new THREE.Color(0.5, 0.25, 0.12)),
    tuft: () => blades(lo ? 7 : 13, 0.045, 0.9, 0.6),
    palm: () => fronds({ n: lo ? 9 : 19, long: 0.37, up: 0.95, droop: 0.72, top: 0.8, trunk: 0.022, wide: 0.075, parts: lo ? 4 : 11 }),
    fern: () => fronds({ n: lo ? 7 : 13, long: 0.95, up: 1.15, droop: 0.62, top: 0, trunk: 0, wide: 0.2, parts: lo ? 3 : 8 }),
    cycad: () => fronds({ n: lo ? 9 : 22, long: 0.72, up: 1.05, droop: 0.5, top: 0.3, trunk: 0.1, wide: 0.1, parts: lo ? 3 : 9 }),
    horsetail: () => { const s = new Sprout(); s.trunk(0.018, 0.008, 0, 1, grey(0.8), 4, 0, 0, true); for (let k = 1; k < (lo ? 4 : 9); k++) { const y = k / (lo ? 4.2 : 9.4), r = 0.17 * (1.1 - y); for (let i = 0; i < (lo ? 5 : 9); i++) { const a = i * 0.7 + k, b = a + 0.16, up = V(0, 1, 0), z = V(Math.cos(a) * r, y + 0.07, Math.sin(a) * r); s.tri(V(0, y, 0), V(Math.cos(b) * r * 0.5, y + 0.015, Math.sin(b) * r * 0.5), z, up, up, up, [0, 0], [0, 0], [0, 0], grey(0.5), grey(0.8), grey(1.1)); } } return s.done(); },
  };
  if (!made.has(key)) made.set(key, MAKE[sort]());
  return made.get(key)!;
};
/** What each sort is dyed with, in September. */
export const DYES: Record<Sort, number[]> = {
  fir: [0x24402a, 0x2b4a2c, 0x1f3a2c, 0x33502f], pine: [0x3d5a30, 0x48632f, 0x36542f], birch: [0xe0aa2c, 0xd2b436, 0xa8a83c, 0xe6bc4a], maple: [0xc2401c, 0xd8661e, 0xb02f1c, 0xe08a26, 0x8a8a34], oak: [0x8a6a28, 0xa8752a, 0x6e7030, 0x9a5426],
  willow: [0x8c9a42, 0x9aa04a, 0x748a3e], bush: [0x6a7a34, 0x9a5a28, 0x88802e, 0xa84426, 0x567034], reed: [0xa89a54, 0x98a04e], tuft: [0x8a8c40, 0xa8944a, 0x6c7c38], snag: [0x9a9284, 0x857c6c],
  palm: [0x4f7a2c, 0x5f8a34, 0x42702e, 0x74913a], fern: [0x4c8a30, 0x62a03a, 0x3c7a30], cycad: [0x3f6e34, 0x58803a, 0x2f6238], horsetail: [0x5f9a4a, 0x7aa84e],
};
/** How far off a plant is drawn finely, and how far at all. */
const REACH: Record<Sort, [number, number]> = { fir: [260, 3200], pine: [260, 3200], birch: [260, 2400], maple: [280, 2600], oak: [300, 2600], willow: [240, 1700], bush: [150, 620], reed: [110, 330], tuft: [90, 250], snag: [200, 1300], palm: [240, 2200], fern: [110, 380], cycad: [160, 700], horsetail: [130, 420] };
/** What is small, and what is made of blades and not of clumps of leaves. */
const SMALL: readonly Sort[] = ['tuft', 'reed', 'bush', 'fern', 'cycad', 'horsetail'], BLADES: readonly Sort[] = ['tuft', 'reed', 'fern', 'cycad', 'horsetail', 'palm'];

/** Crown and trunk of a plant as rods; the small ones are nothing to an aircraft. */
export function trunks(p: Plant): Rod[] {
  const a = V(p.x, p.y, p.z), up = V(Math.sin(p.lean) * Math.cos(p.to), Math.cos(p.lean), Math.sin(p.lean) * Math.sin(p.to)), at = (k: number): V3 => a.clone().addScaledVector(up, p.h * k);
  if (p.sort === 'fir' || p.sort === 'pine') return [{ a: at(0.1), b: at(0.97), r0: p.h * (p.sort === 'fir' ? 0.13 : 0.11), r1: 0.3 }];
  if (p.sort === 'snag') return [{ a, b: at(0.95), r0: p.h * 0.03, r1: 0.3 }];
  if (SMALL.includes(p.sort)) return [];
  if (p.sort === 'palm') return [{ a, b: at(0.84), r0: p.h * 0.024, r1: p.h * 0.05 }, { a: at(0.84), b: at(0.94), r0: p.h * 0.17, r1: p.h * 0.1 }];
  const wide = p.sort === 'birch' ? 0.2 : p.sort === 'willow' ? 0.33 : 0.29;
  return [{ a, b: at(0.5), r0: p.h * 0.035, r1: p.h * 0.03 }, { a: at(p.sort === 'willow' ? 0.5 : 0.56), b: at(p.sort === 'birch' ? 0.8 : 0.7), r0: p.h * wide * 0.88, r1: p.h * wide * 0.8 }];
}

/** Draw them, in groups: `job` is asked to do it when one is `q` metres on, and `part` takes what it makes, seen up to `far` and from `from`. */
export function planting(plants: readonly Plant[], job: (q: number, run: () => void) => void, part: (mesh: THREE.InstancedMesh, far: number, from?: number) => void, leaves = leafMat(), grass = bladeMat(), dye: Partial<Record<Sort, number[]>> = {}): void {
  const A = new THREE.Color(), B = new THREE.Color(), groups = new Map<string, Plant[]>();
  for (const p of plants) { const small = SMALL.includes(p.sort) && p.sort !== 'cycad', l = small ? LONG / 3 : LONG, key = `${p.sort},${Math.floor(p.z / l)},${small ? 0 : Math.floor(p.x / 300)},${p.near ? 1 : 0}`, g = groups.get(key); if (g) g.push(p); else groups.set(key, [p]); }
  for (const list of groups.values()) {
    const sort = list[0].sort, [fine, far] = REACH[sort], near = list[0].near, flat = BLADES.includes(sort), q = list.reduce((a, p) => Math.min(a, p.q), Infinity);
    job(q - Math.min(far, 1500) - 150, () => {
      const make = (lo: boolean): THREE.InstancedMesh => {
        const m = new THREE.InstancedMesh(shape(sort, lo), flat ? grass : leaves, list.length), o = new THREE.Object3D(), lean = new THREE.Quaternion(), dyes = dye[sort] ?? DYES[sort];
        list.forEach((p, i) => {
          o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.yaw, 0); o.quaternion.premultiply(lean.setFromAxisAngle(V(Math.sin(p.to), 0, -Math.cos(p.to)), p.lean));
          const w = p.h * (0.9 + 0.25 * ((p.hue * 13) % 1)); o.scale.set(w, p.h, w); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
          const k = p.hue * dyes.length, n = Math.floor(k); m.setColorAt(i, A.setHex(dyes[n]).lerp(B.setHex(dyes[(n + 1) % dyes.length]), (k - n) * 0.5).multiplyScalar(0.85 + 0.4 * ((p.hue * 7) % 1)));
        });
        m.computeBoundingSphere();
        m.receiveShadow = true;
        m.castShadow = (!flat || sort === 'palm' || sort === 'cycad') && !lo;
        return m;
      };
      if (near) part(make(false), fine);
      part(make(true), far, near ? fine : -Infinity);
    });
  }
}
