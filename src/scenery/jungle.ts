import * as THREE from 'three';
import { seeded } from '../peace';
import { Caves } from './caves';
import { PACE, bend, type Bend, type Course, type Part, type Reach } from './country';
import type { Rod } from './furnace';
import { trunks, type Plant, type Sort } from './greens';
import { lumps } from './hollow';
import { hull, type Beast, type Breed, type Pose } from './saurians';

/**
 * The shape of Dinosaur Valley: a lagoon and a river through the jungle, a canyon full of wings, a volcano with its
 * crater and its lava tubes, a field of bones, and the shore. Who lives there, and where they run, is here too.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;
const { PI, abs, atan2, cos, exp, floor, hypot, max, min, sin } = Math;

export type Zone = 'lagoon' | 'jungle' | 'plain' | 'swamp' | 'rookery' | 'slopes' | 'crater' | 'tube' | 'bones' | 'king' | 'shore';
const ASH = 0x454244;
export const ZONES: Record<Zone, Part> = {
  lagoon: { name: 'THE LAGOON', rock: 0x8d8164, soil: 0x5c7030 },
  jungle: { name: 'THE FERN JUNGLE', rock: 0x7a7258, soil: 0x4a5f28 },
  plain: { name: 'THE STAMPEDE', rock: 0x9c7a52, soil: 0x9a8a4a },
  swamp: { name: 'THE SWAMP', rock: 0x6a6650, soil: 0x46502a },
  rookery: { name: 'THE ROOKERY', rock: 0xb08258, soil: 0x6c7a38 },
  slopes: { name: 'THE BLACK SLOPES', rock: 0x46454a, soil: ASH },
  crater: { name: 'THE CRATER', rock: 0x494446, soil: ASH },
  tube: { name: 'THE LAVA TUBE', rock: 0x424144, soil: ASH },
  bones: { name: 'THE FIELD OF BONES', rock: 0x84745c, soil: 0x85794c },
  king: { name: 'THE KING’S GROUND', rock: 0x80745a, soil: 0x5c6c30 },
  shore: { name: 'THE SHORE', rock: 0xa8966c, soil: 0x8a8648 },
};
/** Where the volcano has been at work, from 0 to 1. */
const HOT: Partial<Record<Zone, number>> = { slopes: 1, crater: 1, tube: 1, bones: 0.12 };
const b = bend<Zone>, c = (roof: number, ...a: Parameters<typeof b>): Bend<Zone> => ({ ...b(...a), roof });
const COURSE: Course<Zone>[] = [
  { id: 'top', next: [1, 2], bends: [b(0, 160, 120, 110, 12, 90, 148, 17, 'lagoon'), b(0, -60, 120, 110, 12, 90, 150, 17), b(20, -260, 120, 82, 10, 80, 154, 17), b(40, -430, 119, 36, 9, 60, 160, 17, 'jungle'), b(-50, -620, 118, 28, 8, 60, 158, 17), b(-120, -830, 117, 27, 8, 60, 160, 17), b(-40, -1050, 116, 28, 8, 60, 158, 17), b(60, -1260, 115, 27, 8, 60, 158, 17), b(20, -1460, 114, 34, 10, 70, 150, 18)] },
  { id: 'herd', next: [3], bends: [b(20, -1460, 114, 34, 10, 70, 150, 18, 'plain'), b(-60, -1560, 125, 44, 14, 80, 160, 18), b(-180, -1740, 125, 50, 16, 90, 162, 18), b(-240, -1960, 123, 50, 16, 90, 160, 18), b(-190, -2190, 119, 48, 16, 90, 156, 18), b(-70, -2370, 115, 42, 12, 70, 154, 18), b(0, -2470, 106, 36, 10, 60, 154, 18)] },
  { id: 'swamp', next: [3], bends: [b(20, -1460, 114, 34, 10, 70, 150, 18, 'swamp'), b(150, -1600, 113, 26, 10, 60, 146, 17), b(235, -1800, 111, 26, 10, 60, 144, 17), b(210, -2040, 109, 26, 10, 60, 144, 17), b(130, -2280, 107, 28, 10, 60, 146, 17), b(0, -2470, 106, 36, 10, 60, 154, 18)] },
  { id: 'rookery', next: [4, 5], bends: [b(0, -2470, 106, 36, 10, 60, 154, 18, 'rookery'), b(0, -2600, 105, 36, 8, 44, 230, 20), b(-80, -2790, 104, 34, 8, 40, 250, 22), b(-150, -3000, 103, 35, 8, 40, 256, 24), b(-90, -3230, 102, 37, 8, 40, 252, 24), b(40, -3430, 101, 36, 8, 40, 246, 24), b(70, -3620, 100, 38, 8, 50, 236, 22), b(10, -3800, 100, 44, 14, 80, 190, 18, 'slopes'), b(-40, -3960, 118, 24, 10, 70, 180, 19), b(-34, -4160, 166, 24, 10, 80, 226, 20), b(34, -4360, 220, 24, 10, 80, 288, 20), b(0, -4540, 262, 30, 12, 70, 336, 20)] },
  { id: 'crater', next: [6], bends: [b(0, -4540, 262, 30, 12, 70, 336, 20, 'crater'), b(-96, -4680, 298, 20, 5, 26, 404, 20), b(-148, -4810, 320, 44, 8, 44, 446, 22), b(-160, -4960, 324, 108, 10, 46, 464, 26), b(-150, -5120, 324, 108, 10, 46, 464, 26), b(-140, -5250, 324, 42, 6, 36, 444, 22), b(-122, -5350, 322, 29, 5, 26, 430, 36, undefined, 238, 3), b(-100, -5440, 236, 34, 8, 40, 340, 21), b(-40, -5580, 210, 34, 10, 60, 276, 19), b(0, -5720, 180, 36, 12, 70, 236, 18)] },
  { id: 'tube', next: [6], bends: [b(0, -4540, 262, 30, 12, 70, 336, 20, 'tube'), b(92, -4630, 262, 21, 4, 22, 372, 18), c(25, 170, -4780, 256, 17, 4, 18, 410, 18), c(23, 232, -4960, 246, 16, 4, 18, 420, 17), c(27, 196, -5150, 234, 19, 4, 18, 420, 19), c(40, 140, -5310, 224, 30, 4, 18, 400, 22), c(24, 92, -5480, 206, 17, 4, 18, 350, 18), b(44, -5610, 190, 26, 8, 40, 256, 18), b(0, -5720, 180, 36, 12, 70, 236, 18)] },
  { id: 'low', next: [], bends: [b(0, -5720, 180, 36, 12, 70, 236, 18, 'bones'), b(-30, -5870, 158, 42, 14, 80, 206, 18), b(-60, -6060, 130, 42, 14, 80, 176, 18), b(6, -6260, 102, 42, 14, 80, 148, 18), b(50, -6430, 78, 38, 12, 70, 122, 18, 'king'), b(0, -6620, 54, 46, 14, 80, 96, 18), b(-30, -6800, 30, 50, 16, 90, 66, 18), b(0, -6960, 10, 70, 20, 110, 30, 17, 'shore'), b(0, -7160, 1, 130, 30, 160, 8, 16), b(0, -7440, 0, 260, 50, 200, 4, 15), b(0, -7700, 0, 420, 60, 200, 3, 16)] },
];
export const GATE_Z = -7330, SEA_Z = -6900, VENT = { x: -155, z: -5040, rim: 470 };
/** From here on the river of the third way is lava, and it runs into the water. */
const MEET = -3835;

export interface Stone { at: V3; r: number; q: number; kind: number; hot: boolean }
/** Something long and round: a trunk in the swamp, a creeper, a rib. */
export interface Limb { points: V3[]; r: number[]; q: number; what: 'trunk' | 'vine' | 'bone' }
export type News = 'creak' | 'crash' | 'loose' | 'splash' | 'stampede' | 'snap' | 'call' | 'step' | 'flock' | 'blast';

export class Jungle extends Caves<Zone> {
  readonly plants: Plant[] = []; readonly stones: Stone[] = []; readonly limbs: Limb[] = []; readonly beasts: Beast[] = [];
  readonly nests: V3[] = []; readonly vents: V3[] = [];
  /** Skulls, and how large and which way they lie. */
  readonly skulls: { at: V3; yaw: number; size: number; q: number }[] = [];
  /** How hot it is along each way. */
  private heat: Float32Array[];
  /** Seconds since the volcano last blew, and until it does again. */
  blast = 6; next = 9;
  private clock = 0;

  constructor() {
    super(COURSE, ZONES, GATE_Z);
    const rnd = seeded('the valley that time forgot');
    this.heat = this.rivers.map((r) => { const h = r.map((c_) => HOT[c_.zone] ?? 0), out = new Float32Array(r.length); for (let i = 0; i < r.length; i++) { let s = 0; for (let k = -12; k <= 12; k++) s += h[clamp(i + k, 0, r.length - 1)]; out[i] = s / 25; } return out; });
    this.rocks(rnd);
    this.swing();
    this.litter(rnd);
    this.settle(rnd);
    this.clear();
    this.grow(rnd);
    this.danger(rnd);
  }

  /** The volcano stands over everything, and at the end is the sea. */
  protected shape(g: number, away: number, x: number, z: number): number {
    const r = hypot(x - VENT.x, z - VENT.z), a = atan2(z - VENT.z, x - VENT.x), gully = abs(lumps(cos(a) * 3.1, r / 260, sin(a) * 3.1)), cone = (560 * exp(-max(0, r - 190) / 1000) - 86) * smoothstep(r, 60, 180) + (gully - 0.3) * 70 * smoothstep(r, 190, 420) * smoothstep(r, 2200, 900);
    return lerp(g, max(g, cone), smoothstep(away, 24, 170) * smoothstep(r, 2500, 1500)) - smoothstep(-z, 7450, 8000) * (g + 30);
  }
  hot(way: number, i: number): number { return this.heat[way][clamp(i, 0, this.heat[way].length - 1)]; }
  /** What flows at a step of a way, and how high it stands: water, lava, or nothing. */
  flow(way: number, i: number): { lava: boolean; level: number } | null {
    const r = this.rivers[way], c_ = r[i], n = r.length - 1, dry = c_.zone === 'plain' || way === 6;
    if (c_.z < -7000) return null;
    if (way === 1) return i < 15 ? { lava: false, level: r[0].level } : i > n - 15 ? { lava: false, level: r[n].level } : null;
    if (way === 3 && c_.z > MEET) return { lava: false, level: max(100, c_.level) };
    if (way === 3 || c_.zone === 'crater' || c_.zone === 'tube') return { lava: true, level: c_.level };
    if (way === 6) return i < 30 ? { lava: true, level: c_.level - 0.008 * i * i } : null;
    return dry ? null : { lava: false, level: c_.level };
  }

  // -------------------------------------------------------------- what stands there

  private rocks(rnd: () => number): void {
    this.arch(0, 0.14, 66, 10, 12); this.arch(0, 0.215, 50, 8, -9);
    for (const [k, h, r, skew] of [[0.2, 76, 10, 12], [0.33, 60, 8, -10], [0.46, 84, 11, 8]]) this.arch(3, k, h, r, skew);
    for (const [k, side, h, r] of [[0.09, 14, 50, 8], [0.16, -13, 66, 9], [0.255, 14, 74, 10], [0.295, -14, 56, 8], [0.38, 13, 70, 9], [0.425, -13, 58, 8], [0.51, 12, 64, 9]]) { this.needle(rnd, 3, k, side, h, r); const top = this.bars[this.bars.length - 1]; this.nests.push(top.b.clone().add(V(0, top.r1 - 0.6, 0))); } // with a nest on each
    for (const [k, side, h, r] of [[0.69, -17, 34, 7], [0.755, 15, 42, 8], [0.82, -15, 46, 8], [0.885, 16, 40, 7], [0.94, -18, 48, 9]]) this.needle(rnd, 3, k, side, h, r);
    for (const [k, side, h, r] of [[0.33, -34, 40, 12], [0.39, 22, 62, 13], [0.45, -24, 50, 11], [0.475, 64, 70, 17], [0.51, -72, 64, 16], [0.53, 14, 46, 10], [0.58, -20, 54, 11]]) this.needle(rnd, 4, k, side, h, r);
    for (const [k, side, h, r] of [[0.1, -46, 52, 12], [0.12, 52, 40, 14], [0.1, 74, 62, 15]]) this.needle(rnd, 0, k, side, h, r);
    // Pillars in the hall of the lava tube, and light that falls in.
    for (const [k, side, r] of [[0.66, 15, 4.6], [0.7, -18, 5.4], [0.735, 17, 5], [0.41, -10, 3.6]]) { const a = this.over(5, k, side, -6), z = this.over(5, k, side * 1.15, this.roof(5, k, side) - this.reach(5, k).level + 4), m = a.clone().lerp(z, 0.5); this.bars.push({ a, b: m, r0: r * 1.7, r1: r * 0.8 }, { a: m, b: z, r0: r * 0.8, r1: r * 1.9 }); }
    for (const [k, r] of [[0.3, 7], [0.5, 8], [0.705, 11]]) { const p = this.reach(5, k), side = (rnd() - 0.5) * p.roof * 0.6, x = p.x - p.uz * side, z = p.z + p.ux * side; this.shafts.push({ x, z, r, y0: p.level + p.roof * 0.8, y1: this.ground(x, z), q: p.q }); }
  }

  private litter(rnd: () => number): void {
    const put = (way: number, k: number, side: number, r: number, hot: boolean): void => { const p = this.over(way, k, side, 0), c_ = this.reach(way, k); p.y = (c_.roof ? c_.level : max(c_.level - 1, this.ground(p.x, p.z))) + r * 0.2; this.stones.push({ at: p, r, q: c_.q, kind: floor(rnd() * 4), hot }); };
    for (const [way, n, from, to, r] of [[0, 46, 0.24, 0.98, 3.4], [1, 40, 0.1, 0.95, 4.6], [3, 90, 0.03, 0.6, 5], [3, 70, 0.62, 0.98, 6], [4, 50, 0.06, 0.95, 4], [5, 40, 0.08, 0.92, 2.8], [6, 54, 0.04, 0.7, 4]]) for (let i = 0; i < n; i++) { const k = from + ((i + rnd()) / n) * (to - from), c_ = this.reach(way, k); put(way, k, (rnd() < 0.5 ? -1 : 1) * (rnd() < 0.72 ? c_.half + (rnd() - 0.3) * c_.bank : rnd() * c_.half), 1.3 + rnd() ** 2 * r, (HOT[c_.zone] ?? 0) > 0.5); }
    for (const s of this.stones) this.stand({ a: s.at, b: s.at, r0: s.r * 0.94, r1: s.r * 0.94 });
    const limb = (l: Limb, polite = false): boolean => { const rods: Rod[] = l.points.slice(1).map((p, i) => ({ a: l.points[i], b: p, r0: l.r[i], r1: l.r[i + 1] })); if (polite && !rods.every((k) => this.keeps(k, 9.6))) return false; if (l.what !== 'vine') rods.forEach((k) => this.stand(k)); this.limbs.push(l); return true; };
    // Giants that stand in the swamp on their own roots.
    for (let i = 0; i < 30; i++) {
      const k = 0.08 + i * 0.029, c_ = this.reach(2, k), side = (i % 2 ? 1 : -1) * (11 + rnd() * (c_.half - 7)), h = 62 + rnd() * 26, r = 3 + rnd() * 2.2, x = (rnd() - 0.5) * 7, z = (rnd() - 0.5) * 7, up = (u: number): V3 => this.over(2, k, side, -4 + h * u).add(V(x * u + sin(u * 5 + i) * 1.5, 0, z * u));
      limb({ what: 'trunk', q: c_.q, points: [0, 0.12, 0.3, 0.6, 1].map(up), r: [r * 2.1, r * 1.2, r, r * 0.85, r * 0.6] });
      for (let j = 0; j < 4; j++) { const a = j * 1.57 + rnd(), d = r * 2.6 + rnd() * 5; limb({ what: 'trunk', q: c_.q, points: [up(0.16), up(0.1).add(V(cos(a) * d * 0.5, 0, sin(a) * d * 0.5)), up(0).add(V(cos(a) * d, 0, sin(a) * d))], r: [r * 0.5, r * 0.42, r * 0.3] }); }
      if (i) { const w = this.over(2, k - 0.029, (i % 2 ? -1 : 1) * 12, h * 0.7), e = up(0.72); limb({ what: 'vine', q: c_.q, points: [e, e.clone().lerp(w, 0.3).add(V(0, -9, 0)), e.clone().lerp(w, 0.7).add(V(0, -10, 0)), w], r: [0.5, 0.35, 0.35, 0.5] }); }
    }
    // Three that lie where they fell: one flies in at the tail and out between the shoulders.
    for (const [from, to, high, wide] of [[0.05, 0.155, 60, 33], [0.19, 0.28, 54, 31], [0.32, 0.4, 58, 32]]) {
      const n = 16, spine: V3[] = [], all = to - from, r: number[] = [];
      for (let i = -4; i <= n + 3; i++) { const u = i / n, k = from + all * u; spine.push(this.over(6, k, sin(u * 2.4) * 5, u < 0 ? max(-1, high * (1 + u * 3.9)) : u > 1 ? high * (1 - (u - 1) * 2.4) : high * (0.94 + 0.1 * sin(u * PI)))); r.push(u < 0 ? 1.2 + (i + 4) * 0.35 : 2.9); }
      limb({ what: 'bone', q: this.reach(6, from).q, points: spine, r });
      for (let i = 0; i <= n; i += 2) {
        const u = i / n, k = from + all * u, w = wide * (0.86 + 0.14 * sin(u * PI)), top = spine[i + 4], c_ = this.reach(6, k);
        for (const s of [-1, 1]) { const broken = rnd() < 0.16; limb({ what: 'bone', q: c_.q, points: ([[0.42, 0.93], [0.86, 0.68], [1, 0.36], ...(broken ? [] : [[0.86, 0.04], [0.72, -0.05]])] as [number, number][]).reduce<V3[]>((a, [x, y]) => [...a, this.over(6, k, s * w * x, high * y)], [top.clone()]), r: broken ? [1.9, 1.7, 1.5, 0.5] : [1.9, 1.7, 1.5, 1.3, 1, 0.7] }); }
      }
      const at = this.over(6, to + 0.018, 15 * (high > 57 ? 1 : -1), 0), c_ = this.reach(6, to); at.y = this.ground(at.x, at.z) + 5;
      this.skulls.push({ at, yaw: atan2(-c_.ux, -c_.uz) + (high > 57 ? 0.5 : -0.5), size: 2.3, q: c_.q });
      this.stand({ a: at, b: at.clone().add(V(0, 5, 0)), r0: 10, r1: 8 });
    }
  }

  // -------------------------------------------------------------- who lives there

  private add(breed: Breed, pose: Pose, way: number, k: number, side: number, o: Partial<Beast> = {}): Beast {
    const c_ = this.reach(way, k), at = this.over(way, k, side, o.up ?? 0);
    if (pose !== 'flies' && pose !== 'joins') at.y = breed === 'sea' ? c_.level - 1 : this.ground(at.x, at.z) - 0.2 + (o.up ?? 0);
    const one: Beast = { breed, pose, size: 1, way, k, side, up: 0, at, yaw: atan2(-c_.ux, -c_.uz), q: c_.q, seed: (abs(at.x * 7.3 + at.z * 3.1) % 10) / 10, state: 'waits', t: 0, s: k * this.rivers[way][this.rivers[way].length - 1].s, v: 0, look: 0, snap: 0, told: false, rods: [], ...o };
    hull(one);
    if (pose === 'stands' || pose === 'hunts') for (const r of one.rods) this.stand({ a: r.a.clone(), b: r.b.clone(), r0: r.r0 + 0.4, r1: r.r1 + 0.4 });
    this.beasts.push(one);
    return one;
  }
  /** Turned towards the line, whichever side it stands on, and a bit ahead. */
  private settle(rnd: () => number): void {
    const facing = (way: number, k: number, side: number, off = 0.5): number => { const c_ = this.reach(way, k); return atan2(-c_.ux, -c_.uz) + (side > 0 ? 1 : -1) * (PI / 2) * (1 + off) ; };
    for (const [k, side] of [[0.05, 40], [0.065, -52], [0.1, 20], [0.15, -30], [0.175, 44]]) this.add('sea', 'swims', 0, k, side, { yaw: rnd() * 6.28, size: 0.9 + rnd() * 0.5 });
    // The long necks wade in the river and graze from the trees along it.
    for (const [k, side, size, off] of [[0.2, -58, 1.05, 0.3], [0.33, 24, 1, 0.2], [0.42, -25, 1.1, -0.2], [0.5, 27, 0.9, 0.5], [0.515, 40, 0.5, 0.5], [0.64, -26, 1.15, 0.2], [0.76, 26, 1, -0.3], [0.9, -30, 1.05, 0.4]]) this.add('longneck', 'stands', 0, k, side, { size, yaw: facing(0, k, side, off) });
    for (const [k, side] of [[0.38, 32], [0.57, -32], [0.585, -40], [0.7, 33], [0.83, -33]]) this.add('duckbill', 'stands', 0, k, side, { yaw: facing(0, k, side), size: 1 + rnd() * 0.25 });
    // The herd.
    for (let i = 0; i < 27; i++) this.add('horned', 'runs', 1, 0.14 + (i / 27) * 0.56 + rnd() * 0.01, (((i * 37) % 9) / 4 - 1) * 44 + (rnd() - 0.5) * 6, { size: 0.85 + rnd() * 0.45, v: 24 + rnd() * 5 });
    for (let i = 0; i < 16; i++) this.add('runner', 'runs', 1, 0.2 + (i / 16) * 0.5, (((i * 23) % 7) / 3 - 1) * 48, { size: 1 + rnd() * 0.3, v: 31 + rnd() * 5 });
    for (const [k, side] of [[0.3, 62], [0.47, -60], [0.62, 64], [0.8, -58]]) this.add('longneck', 'stands', 1, k, side * 0.75, { size: 1.05, yaw: facing(1, k, side, 0.3) });
    for (const [k, side] of [[0.17, -34], [0.74, 30]]) this.add('rex', 'runs', 1, k, side, { size: 1.05, v: 30 });
    for (const [k, side, breed] of [[0.14, 27, 'duckbill'], [0.25, -28, 'plated'], [0.37, 28, 'duckbill'], [0.52, -29, 'rex'], [0.64, 30, 'plated'], [0.77, -28, 'duckbill'], [0.86, 30, 'longneck']] as const) this.add(breed, breed === 'rex' ? 'hunts' : 'stands', 2, k, side, { yaw: facing(2, k, side), size: 1.1 });
    // Wings across the canyon, and nests on its steps.
    for (let i = 0; i < 20; i++) this.add('wing', 'flies', 3, 0.06 + i * 0.0262, 0, { up: 20 + ((i * 5) % 7) * 6, v: (i % 2 ? 1 : -1) * (0.5 + rnd() * 0.25), size: 0.9 + rnd() * 0.45, seed: rnd() });
    for (let i = 0; i < 5; i++) this.add('wing', 'flies', i < 3 ? 6 : 1, i < 3 ? 0.68 + i * 0.05 : 0.3 + i * 0.1, 0, { up: 34 + i * 3, v: 0.5, size: 1.1, seed: rnd() });
    for (const n of this.nests) { const c_ = this.rivers[3].reduce((a, e) => (hypot(e.x - n.x, e.z - n.z) < hypot(a.x - n.x, a.z - n.z) ? e : a)), k = c_.s / this.rivers[3][this.rivers[3].length - 1].s, side = (n.z - c_.z) * c_.ux - (n.x - c_.x) * c_.uz; this.add('wing', 'perches', 3, k, side, { size: 1.2, yaw: facing(3, k, side, -0.2) }).at.copy(n).y += 3; this.stand({ a: n, b: n.clone().add(V(0, 4, 0)), r0: 6, r1: 5 }); }
    for (let i = 0; i < 4; i++) this.add('wing', 'joins', 3, 0.06, i % 2 ? 1 : -1, { size: 0.8, v: i < 2 ? 0 : 1, seed: i * 0.21 });
    // The king, and his court.
    this.add('rex', 'hunts', 6, 0.505, -33, { size: 1.15, yaw: facing(6, 0.505, -33, 0.3) });
    this.add('rex', 'hunts', 6, 0.59, 27, { size: 1.9, yaw: facing(6, 0.59, 27, 0.25) });
    this.add('rex', 'hunts', 6, 0.66, -30, { size: 1.3, yaw: facing(6, 0.66, -30, 0.2) });
    for (const [k, side, breed, size] of [[0.46, 50, 'plated', 1.1], [0.43, -48, 'horned', 1.1], [0.71, 52, 'longneck', 1.1], [0.735, -60, 'longneck', 1], [0.74, -72, 'longneck', 0.5], [0.25, 52, 'plated', 1]] as const) this.add(breed, 'stands', 6, k, side, { size, yaw: facing(6, k, side) });
    for (const [k, side] of [[0.84, 60], [0.86, -70], [0.9, 30]]) this.add('sea', 'swims', 6, k, side, { yaw: rnd() * 6.28, size: 1.1 });
    // Some cross the river, right in front of one.
    for (const [way, k, side, size] of [[0, 0.57, 1, 0.9], [0, 0.9, -1, 0.9], [6, 0.44, 1, 0.9]]) this.add('longneck', 'crosses', way, k, side * (this.reach(way, k).half + 30), { size, yaw: facing(way, k, side, 0), v: 7 });
  }

  private grow(rnd: () => number): void {
    const taken = new Map<number, [number, number, number][]>(), free = (x: number, z: number, r: number): boolean => {
      const i = floor(x / 16), j = floor(z / 16);
      for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) for (const [px, pz, pr] of taken.get((i + a + 200) * 2000 + j + e + 1000) ?? []) if ((px - x) ** 2 + (pz - z) ** 2 < (r + pr) ** 2) return false;
      const key = (i + 200) * 2000 + j + 1000, list = taken.get(key); if (list) list.push([x, z, r]); else taken.set(key, [[x, z, r]]);
      return true;
    };
    const pick = (zone: Zone, off: number): [Sort, number] => {
      const k = rnd();
      if (zone === 'plain' || zone === 'bones') return k < 0.3 ? ['palm', 17 + rnd() * 14] : k < 0.75 ? ['cycad', 4 + rnd() * 4] : k < 0.88 ? ['snag', 14 + rnd() * 10] : ['oak', 24 + rnd() * 12];
      if (zone === 'swamp') return k < 0.3 ? ['willow', 22 + rnd() * 18] : k < 0.52 ? ['horsetail', 9 + rnd() * 10] : k < 0.72 ? ['palm', 20 + rnd() * 16] : ['oak', 34 + rnd() * 22];
      if (zone === 'slopes') return k < 0.8 ? ['snag', 12 + rnd() * 14] : ['cycad', 3 + rnd() * 3];
      if (zone === 'rookery') return k < 0.45 ? ['palm', 15 + rnd() * 12] : k < 0.7 ? ['cycad', 4 + rnd() * 4] : ['oak', 22 + rnd() * 14];
      if (zone === 'lagoon' || zone === 'shore') return k < 0.66 ? ['palm', 18 + rnd() * 15] : k < 0.82 ? ['cycad', 4 + rnd() * 5] : ['oak', 26 + rnd() * 16];
      return off < 12 ? (k < 0.5 ? ['palm', 18 + rnd() * 14] : k < 0.8 ? ['cycad', 5 + rnd() * 5] : ['willow', 20 + rnd() * 12]) : k < 0.34 ? ['palm', 24 + rnd() * 20] : k < 0.74 ? ['oak', 34 + rnd() ** 1.4 * 32] : k < 0.86 ? ['willow', 26 + rnd() * 14] : ['cycad', 6 + rnd() * 6];
    };
    const add = (c_: Reach<Zone>, off: number, side: number, along: number, low: boolean): void => {
      const d = c_.half + off, x = c_.x - c_.uz * d * side + c_.ux * along, z = c_.z + c_.ux * d * side + c_.uz * along, s = this.spot(x, z), rise = s.g - s.level, e = s.d - s.half, hot = this.hot(s.way, s.i), zone = this.rivers[s.way][s.i].zone, dry = zone === 'plain' || zone === 'bones' || zone === 'king';
      if (e < (dry ? -6 : 1.2) || (rise < (low ? 0.3 : 1.3) && !dry) || s.g < 0.6 || rnd() < hot * (low ? 1.2 : 1.04) || this.tunnel(x, z)) return;
      const slope = hypot(this.ground(x + 4, z) - this.ground(x - 4, z), this.ground(x, z + 4) - this.ground(x, z - 4)) / 8;
      if (slope > (low ? 1.1 : 1.5)) return;
      const k = rnd(), [sort, h] = low ? ((dry ? (k < 0.8 ? ['tuft', 1.6 + rnd() * 1.6] : ['fern', 2 + rnd() * 2]) : rise < 1.6 && e < 7 && k < 0.5 ? ['horsetail', 3 + rnd() * 4] : k < 0.72 ? ['fern', 2.2 + rnd() * 3.4] : ['bush', 2 + rnd() * 3]) as [Sort, number]) : pick(hot > 0.3 ? 'slopes' : zone, e);
      const small = sort === 'bush' || sort === 'tuft' || sort === 'fern' || sort === 'cycad' || sort === 'horsetail';
      if (!low && !free(x, z, small ? 2.5 : h * (sort === 'palm' ? 0.13 : 0.15))) return;
      const p: Plant = { sort, x, y: s.g - (small ? 0.15 : 0.5), z, h, yaw: rnd() * 6.28, lean: sort === 'palm' ? rnd() * (e < 14 ? 0.34 : 0.14) : rnd() * 0.05, to: atan2(-c_.ux * side, c_.uz * side), hue: rnd(), q: c_.q, near: e < 150 };
      if (!small) { const rods = trunks(p); if (e < 60 && !rods.every((r) => this.keeps(r))) return; if (e < 170) rods.forEach((r) => this.stand(r)); }
      this.plants.push(p);
    };
    for (const river of this.rivers) for (const c_ of river) {
      const wall = c_.half + c_.bank + c_.run, steep = c_.rim - c_.level > 90, thin = c_.zone === 'shore' ? 0.3 : c_.zone === 'plain' || c_.zone === 'bones' ? 0.24 : c_.zone === 'rookery' ? 0.55 : c_.zone === 'slopes' ? 0.7 : 1;
      for (const side of [-1, 1]) {
        for (let k = 0; k < 4; k++) if (rnd() < thin) add(c_, 2 + rnd() ** 1.5 * 62, side, (rnd() - 0.5) * PACE, false);
        for (let k = 0; k < 3; k++) if (rnd() < thin) add(c_, (steep ? wall - c_.half : 40) + rnd() * 110, side, (rnd() - 0.5) * PACE * 2, false);
        for (let k = 0; k < 3; k++) if (rnd() < max(0.5, thin)) add(c_, 150 + rnd() ** 1.3 * 330, side, (rnd() - 0.5) * 60, false);
        for (let k = 0; k < 6; k++) add(c_, rnd() ** 1.4 * 36 - (c_.zone === 'plain' || c_.zone === 'bones' || c_.zone === 'king' ? c_.half * rnd() : 0), side, (rnd() - 0.5) * PACE, true);
      }
    }
  }

  // -------------------------------------------------------------- what happens

  private danger(rnd: () => number): void {
    for (const [way, k, side] of [[0, 0.45, 1], [0, 0.72, -1], [2, 0.31, 1], [2, 0.7, -1], [6, 0.54, 1]]) this.topple(way, k, side, this.reach(way, k).half * 2 + 12 + rnd() * 6, 0.045, 2.4);
    for (const [way, k, side] of [[3, 0.14, 1], [3, 0.31, -1], [3, 0.49, 1]]) { const c_ = this.reach(way, k), r = 4 + rnd() * 3, from = this.over(way, k, side * (c_.half + c_.bank + c_.run * 0.9), 0); from.y = this.ground(from.x, from.z) + r * 0.55; this.loosen(from, this.over(way, k, side * (rnd() * 0.5 - 0.1) * c_.half, -r), r, c_.q, rnd() * 0.5); }
    // Bombs out of the volcano: they come down glowing.
    for (const [way, k0, k1, n] of [[3, 0.66, 0.98, 13], [4, 0.05, 0.9, 17], [6, 0.02, 0.1, 3]]) for (let i = 0; i < n; i++) { const k = k0 + ((i + rnd() * 0.5) / n) * (k1 - k0), c_ = this.reach(way, k), to = this.over(way, k, (rnd() * 2 - 1) * min(c_.half, 34), -3), r = 3.2 + rnd() * 2.6; this.loosen(to.clone().add(V((rnd() - 0.5) * 60, 190 + rnd() * 50, -rnd() * 50)), to, r, c_.q, rnd() * 0.4 - 0.1); }
    for (const [way, k, side] of [[3, 0.7, 12], [3, 0.79, -13], [3, 0.86, 12], [3, 0.92, -12], [5, 0.55, 9], [6, 0.17, -10], [6, 0.3, 12]]) { const p = this.over(way, k, side, 0); p.y = this.reach(way, k).roof ? this.reach(way, k).level : this.ground(p.x, p.z); this.vents.push(p); }
  }

  /** Let all of them go about their day; `say` hears what is going on. */
  live_(dt: number, p: V3, fwd: V3, speed: number, step: { way: number; q: number }, say: (what: News, at: V3) => void): void {
    this.stir(dt, p, fwd, speed, say);
    this.clock += dt; this.blast += dt;
    if ((this.next -= dt) < 0) { this.next = 11.5; this.blast = 0; say('blast', V(VENT.x, 340, VENT.z)); }
    for (const a of this.beasts) {
      const far = a.at.distanceTo(p), ahead = a.q - step.q;
      if (far > 620 && a.state === 'waits' && a.pose !== 'joins') continue;
      if (a.pose === 'runs') {
        if (a.state === 'gone') continue;
        if (a.state === 'waits' && (step.way === a.way || step.way === 0) && ahead < 200 + speed * 1.3 && ahead > -60) { a.state = 'goes'; say('stampede', a.at); }
        if (a.state !== 'goes') continue;
        const river = this.rivers[a.way], all = river[river.length - 1].s;
        a.t += dt; a.s += a.v * min(1, a.t * 0.9) * dt;
        // At the end of the plain they turn off up the sides.
        const off = max(0, a.s - all + 170), c_ = river[clamp(floor(a.s / PACE), 0, river.length - 1)], c2 = river[clamp(floor(a.s / PACE) + 1, 0, river.length - 1)], u = (a.s / PACE) % 1, turn = a.side < 0 ? -1 : 1;
        if (off > 190) { a.state = 'gone'; continue; }
        const side = a.side + sin(a.t * 0.8 + a.seed * 9) * 4 + turn * off * 0.85, x = lerp(c_.x, c2.x, u) - c_.uz * side, z = lerp(c_.z, c2.z, u) + c_.ux * side;
        a.yaw = damp_(a.yaw, atan2(-(x - a.at.x), -(z - a.at.z)), 5 * dt);
        a.at.set(x, this.ground(x, z) - 0.1, z);
      } else if (a.pose === 'crosses') {
        if (a.state === 'waits' && ahead > 0 && ahead < speed * 6.4) { a.state = 'goes'; say('step', a.at); }
        if (a.state !== 'goes') { if (far < 160) { hull(a); this.live.push(...a.rods); } continue; }
        a.t += dt;
        const c_ = this.reach(a.way, a.k), from = a.side, side = from - Math.sign(from) * min(abs(from) * 2, a.v * a.t), x = c_.x - c_.uz * side, z = c_.z + c_.ux * side, was = floor((a.t - dt) * 0.9);
        if (floor(a.t * 0.9) !== was && far < 260) say('step', a.at);
        if (a.v * a.t > abs(from) * 2) a.state = 'gone';
        a.at.set(x, max(this.ground(x, z), c_.level - 5) - 0.2, z);
      } else if (a.pose === 'flies') {
        const c_ = this.reach(a.way, a.k), w = this.clock * a.v + a.seed * 6.28, W = c_.half + c_.bank + 6, x = cos(w) * W, l = sin(w) * 20;
        a.at.set(c_.x - c_.uz * x + c_.ux * l, c_.level + a.up + sin(this.clock * 0.9 + a.seed * 20) * 3, c_.z + c_.ux * x + c_.uz * l);
        const vx = -sin(w) * W * a.v, vl = cos(w) * 20 * a.v;
        a.yaw = atan2(-(-c_.uz * vx + c_.ux * vl), -(c_.ux * vx + c_.uz * vl)); a.look = a.v > 0 ? -1 : 1;
      } else if (a.pose === 'joins') { // two fly with one for a while, and later two more
        if (a.state === 'waits' && step.q > a.q + a.v * 900 && (step.way === 3 || step.way === 6)) { a.state = 'goes'; a.at.copy(p).addScaledVector(fwd, -60).add(V(0, 20, 0)); if (a.side > 0) say('flock', a.at); }
        if (a.state !== 'goes') continue;
        a.t += dt;
        const right = V(-fwd.z, 0, fwd.x).normalize(), leave = max(0, a.t - 15), want = p.clone().addScaledVector(fwd, 9 - leave * 16).addScaledVector(right, a.side * (17 + sin(a.t * 0.7) * 3 + leave * 14)).add(V(0, 2 + sin(a.t) * 2 + leave * 16, 0));
        a.at.set(damp(a.at.x, want.x, 2.6, dt), damp(a.at.y, want.y, 2.6, dt), damp(a.at.z, want.z, 2.6, dt)).addScaledVector(fwd, speed * dt * 0.82);
        a.yaw = atan2(-fwd.x, -fwd.z); a.look = -a.side * min(1, leave * 0.4) * 0.6;
        if (leave > 6) a.state = 'gone';
        continue;
      } else if (a.pose === 'swims') { a.at.y = this.reach(a.way, a.k).level - 1.2 + 0.7 * sin(this.clock * 0.5 + a.seed * 9) - 11 * smoothstep(sin(this.clock * 0.16 + a.seed * 30), 0.55, 0.95); a.yaw += dt * 0.05; }
      else if (a.pose === 'hunts') {
        // It looks at whoever comes, and snaps when they are near enough.
        let want = atan2(-(p.x - a.at.x), -(p.z - a.at.z)) - a.yaw; want = atan2(sin(want), cos(want));
        const sees = far < 210 && abs(want) < 1.9;
        a.look = damp(a.look, sees ? clamp(want, -1.15, 1.15) : 0, 3.4, dt);
        if (sees && !a.told && far < 190) { a.told = true; say('call', a.at); }
        const close = sees && far < 30 + 22 * a.size;
        if (close && a.state === 'waits') { a.state = 'goes'; a.t = 0; say('snap', a.at); }
        if (a.state === 'goes') { a.t += dt; a.snap = sin(min(1, a.t / 0.85) * PI) ** 0.7; if (a.t > 1.5) a.state = 'waits'; } else a.snap = damp(a.snap, sees && far < 190 ? 0.45 : 0, 4, dt);
        if (Number.isNaN(a.snap)) a.snap = 0;
      } else continue;
      if (far < 170) { hull(a); if (a.pose === 'hunts') this.live.push(a.rods[1], a.rods[2]); else this.live.push(...a.rods); }
    }
  }
}
/** Turn towards an angle by the shorter way. */
const damp_ = (from: number, to: number, k: number): number => from + atan2(sin(to - from), cos(to - from)) * min(1, k);
