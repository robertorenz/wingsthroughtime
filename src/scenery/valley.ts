import * as THREE from 'three';
import { seeded } from '../peace';
import { Country, PACE, bend, type Course, type Part, type Reach } from './country';
import { trunks, type Plant, type Sort } from './greens';

/**
 * The shape of the Great River: how the country lies round it, from a lake in the mountains down to the sea, and
 * all that stands in it. The river is a line with a width, a level and banks; the land follows from how far off
 * the line it is, and from that the walls of the canyons and the falls, wherever the level drops at once.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { smoothstep } = THREE.MathUtils;
const { PI, cos, floor, hypot, sin } = Math;

export type Zone = 'lake' | 'forest' | 'rapids' | 'brush' | 'falls' | 'canyon' | 'slot' | 'stairs' | 'horse' | 'woods' | 'delta';
/** What each part is called, and the colour of its rock and of its soil. */
export const ZONES: Record<Zone, Part> = {
  lake: { name: 'THE LAKE IN THE MOUNTAINS', rock: 0x8d877a, soil: 0x55602f },
  forest: { name: 'THE PINE FOREST', rock: 0x827c6e, soil: 0x4e5a2c },
  rapids: { name: 'THE RAPIDS', rock: 0x7c786e, soil: 0x525c30 },
  brush: { name: 'THE BRUSH', rock: 0x77705c, soil: 0x5a6030 },
  falls: { name: 'THE GREAT FALLS', rock: 0x8a7462, soil: 0x5a6234 },
  canyon: { name: 'THE RED CANYON', rock: 0xb4714c, soil: 0x9c8a54 },
  slot: { name: 'THE SLOT', rock: 0xc07c50, soil: 0xa48c58 },
  stairs: { name: 'THE STAIRS', rock: 0x9a7d62, soil: 0x707038 },
  horse: { name: 'THE HORSESHOE', rock: 0x75766c, soil: 0x5c6632 },
  woods: { name: 'THE OLD WOODS', rock: 0x746c5a, soil: 0x6a5a2c },
  delta: { name: 'THE MOUTH', rock: 0xa8966c, soil: 0x8a8648 },
};
const b = bend<Zone>;
const COURSE: Course<Zone>[] = [
  { id: 'upper', next: [1, 2], bends: [b(0, 160, 420, 95, 10, 90, 452, 17, 'lake'), b(-6, -60, 420, 95, 10, 90, 455, 16), b(20, -270, 420, 70, 9, 80, 455, 16), b(50, -430, 420, 34, 8, 60, 452, 16, 'forest'), b(-20, -640, 419, 23, 7, 60, 448, 16), b(-100, -850, 418, 21, 7, 55, 450, 16), b(-40, -1080, 416, 22, 7, 60, 446, 16), b(60, -1290, 414, 21, 7, 55, 446, 16), b(40, -1480, 412, 26, 9, 60, 446, 17)] },
  { id: 'rapids', next: [3], bends: [b(40, -1480, 412, 26, 9, 60, 446, 17, 'rapids'), b(-80, -1620, 408, 24, 8, 45, 448, 17), b(-185, -1810, 404, 25, 8, 40, 450, 17), b(-200, -2020, 400, 26, 8, 40, 446, 17), b(-110, -2210, 397, 25, 9, 45, 440, 17), b(30, -2370, 396, 36, 10, 60, 432, 18)] },
  { id: 'brush', next: [3], bends: [b(40, -1480, 412, 26, 9, 60, 446, 17, 'brush'), b(165, -1610, 409, 15, 6, 50, 446, 15), b(262, -1800, 405, 14, 6, 50, 442, 15), b(250, -2020, 401, 14, 6, 50, 440, 15), b(160, -2210, 398, 16, 7, 50, 436, 15), b(30, -2370, 396, 36, 10, 60, 432, 18)] },
  { id: 'gorge', next: [4, 5], bends: [b(30, -2370, 396, 36, 10, 60, 432, 18, 'falls'), b(34, -2480, 396, 44, 8, 50, 432, 18), b(34, -2570, 396, 46, 6, 36, 430, 18, undefined, 236, 10), b(34, -2640, 236, 62, 12, 46, 428, 20), b(26, -2790, 235, 34, 9, 44, 420, 20, 'canyon'), b(-60, -2980, 234, 25, 8, 40, 400, 20), b(-150, -3170, 233, 24, 8, 40, 395, 20), b(-100, -3390, 231, 23, 8, 38, 385, 20), b(30, -3580, 230, 24, 8, 38, 380, 20), b(66, -3770, 229, 25, 8, 40, 375, 20), b(-10, -3950, 228, 30, 10, 40, 370, 20)] },
  { id: 'slot', next: [6], bends: [b(-10, -3950, 228, 30, 10, 40, 370, 20, 'slot'), b(-130, -4060, 226, 13, 3, 18, 368, 18), b(-225, -4230, 222, 12, 3, 16, 366, 18), b(-185, -4430, 219, 12, 3, 16, 360, 18), b(-235, -4610, 216, 13, 3, 18, 350, 18, undefined, 156, 3), b(-215, -4690, 156, 20, 5, 24, 340, 18), b(-120, -4840, 153, 18, 5, 26, 300, 18), b(0, -4990, 150, 34, 10, 60, 240, 19)] },
  { id: 'stairs', next: [6], bends: [b(-10, -3950, 228, 30, 10, 40, 370, 20, 'stairs'), b(140, -4070, 226, 26, 8, 50, 350, 18), b(225, -4220, 224, 28, 8, 50, 330, 18, undefined, 205, 6), b(235, -4360, 204, 28, 8, 50, 310, 18, undefined, 186, -6), b(190, -4520, 185, 28, 8, 50, 280, 18, undefined, 170, 7), b(120, -4720, 169, 30, 8, 50, 255, 18, undefined, 153, 5), b(60, -4860, 152, 30, 9, 55, 246, 18), b(0, -4990, 150, 34, 10, 60, 240, 19)] },
  { id: 'low', next: [], bends: [b(0, -4990, 150, 34, 10, 60, 240, 19, 'horse'), b(10, -5140, 149, 70, 10, 60, 200, 19), b(14, -5300, 149, 108, 8, 50, 180, 19, undefined, 22, 46), b(14, -5400, 22, 112, 14, 60, 170, 20), b(0, -5570, 21, 44, 10, 60, 90, 18, 'woods'), b(-80, -5740, 20, 26, 8, 60, 56, 17), b(-165, -5940, 18, 23, 7, 55, 50, 17), b(-130, -6160, 15, 23, 7, 55, 48, 17), b(-10, -6340, 12, 24, 7, 55, 46, 17), b(80, -6530, 9, 24, 8, 60, 42, 17), b(40, -6720, 5, 34, 12, 90, 26, 17), b(0, -6900, 2, 70, 20, 120, 14, 16, 'delta'), b(0, -7120, 0.5, 130, 30, 160, 8, 15), b(0, -7420, 0, 260, 50, 200, 4, 15), b(0, -7700, 0, 420, 60, 200, 3, 16)] },
];
export const GATE_Z = -7330, SEA_Z = -7000;

export interface Stone { at: V3; r: number; q: number; kind: number }
/** Something long made of wood: a fallen trunk, or a tree bent right over the water. */
export interface Limb { points: V3[]; r: number[]; q: number; leafy: boolean }
export class Valley extends Country<Zone> {
  readonly plants: Plant[] = []; readonly stones: Stone[] = []; readonly limbs: Limb[] = [];

  constructor() {
    super(COURSE, ZONES, GATE_Z);
    const rnd = seeded('down the river');
    this.carveRock(rnd);
    this.swing();
    this.boulders(rnd);
    this.clear();
    this.grow(rnd);
  }

  /** The coast: the sea is beyond it. */
  protected shape(g: number, _away: number, _x: number, z: number): number { return g - smoothstep(-z, 7450, 8000) * (g + 30); }
  /** Where the water stands at a place, or nothing if that is dry land. */
  water(x: number, z: number): number | null { const s = this.spot(x, z); return z < SEA_Z - 300 && s.g < 0 ? 0 : s.d < s.half + 1.5 ? s.level : null; }

  // -------------------------------------------------------------- what stands in it

  private carveRock(rnd: () => number): void {
    for (const [k, h, r, skew] of [[0.36, 62, 9, 12], [0.47, 47, 7.5, -10], [0.57, 74, 11, 8], [0.68, 45, 7, 14], [0.8, 58, 9, -12], [0.91, 50, 8, 6]]) this.arch(3, k, h, r, skew);
    for (const [k, h, r] of [[0.3, 58, 6], [0.44, 44, 5], [0.58, 66, 7]]) this.arch(4, k, h, r, 5);
    this.arch(5, 0.28, 64, 9, 8);
    for (const [k, side, h, r] of [[0.415, 11, 54, 8], [0.52, -12, 64, 9], [0.63, 10, 40, 7], [0.74, -11, 60, 8.5], [0.86, 9, 46, 7.5]]) this.needle(rnd, 3, k, side, h, r);
    for (const [k, side, h, r] of [[0.14, -30, 34, 9], [0.17, 34, 26, 10], [0.2, 4, 30, 8]]) this.needle(rnd, 6, k * 0.5, side, h, r);
  }

  private boulders(rnd: () => number): void {
    const put = (way: number, k: number, side: number, r: number, up = 0.1): void => { const at = this.over(way, k, side, r * up); this.stones.push({ at, r, q: this.reach(way, k).q, kind: floor(rnd() * 4) }); };
    for (let i = 0; i < 74; i++) { const k = 0.06 + (i / 74) * 0.88, c = this.reach(1, k); put(1, k, (rnd() * 2 - 1) * (c.half + 3), 2.6 + rnd() ** 2 * 7.5, rnd() * 0.45); }
    for (let i = 0; i < 9; i++) { const k = 0.12 + i * 0.093; put(1, k, (i % 2 ? 1 : -1) * (6 + rnd() * 9), 8 + rnd() * 4, 0.5 + rnd() * 0.4); } // the big ones, one on each side in turn
    for (const [way, n, r] of [[0, 46, 3.4], [3, 80, 5], [4, 26, 3], [5, 90, 4.6], [6, 50, 4]] as const) for (let i = 0; i < n; i++) { const k = (way === 0 ? 0.3 : 0.02) + rnd() * (way === 6 ? 0.55 : way === 0 ? 0.68 : 0.95), c = this.reach(way, k), edge = rnd() < 0.7; put(way, k, (rnd() < 0.5 ? -1 : 1) * (edge ? c.half + (rnd() - 0.4) * c.bank : rnd() * c.half), 1.4 + rnd() ** 2 * r, rnd() * 0.3); }
    for (const f of this.falls) { // at the foot of each fall, and a few on the edge
      const all = this.rivers[f.way][this.rivers[f.way].length - 1].s;
      for (let i = 0; i < f.half * 0.34; i++) put(f.way, (f.s + 9 + rnd() * 16 + f.horn) / all, (rnd() * 2 - 1) * f.half, 2 + rnd() * 5, 0.1);
      for (const q of [-0.55, 0.46, 0.72]) { const v = q * f.half; put(f.way, (f.s + f.horn * q * q - 5) / all, v, 2.4 + rnd() * 2.4, 0.2); }
    }
    for (const s of this.stones) this.stand({ a: s.at, b: s.at, r0: s.r * 0.94, r1: s.r * 0.94 });
  }

  private grow(rnd: () => number): void {
    const taken = new Map<number, [number, number, number][]>(), free = (x: number, z: number, r: number): boolean => {
      const i = floor(x / 16), j = floor(z / 16);
      for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const [px, pz, pr] of taken.get((i + a + 200) * 2000 + j + c + 1000) ?? []) if ((px - x) ** 2 + (pz - z) ** 2 < (r + pr) ** 2) return false;
      const key = (i + 200) * 2000 + j + 1000, list = taken.get(key); if (list) list.push([x, z, r]); else taken.set(key, [[x, z, r]]);
      return true;
    };
    const pick = (zone: Zone, off: number, rise: number): [Sort, number] => {
      const k = rnd(), wet = off < 16;
      if (zone === 'canyon' || zone === 'slot') return rise < 40 ? (k < 0.4 ? ['willow', 8 + rnd() * 8] : ['bush', 2 + rnd() * 2.5]) : k < 0.6 ? ['pine', 15 + rnd() * 14] : k < 0.72 ? ['snag', 12 + rnd() * 8] : ['bush', 2 + rnd() * 3];
      if (zone === 'stairs') return k < 0.5 ? ['pine', 20 + rnd() * 16] : k < 0.72 ? ['birch', 15 + rnd() * 9] : k < 0.86 ? ['maple', 15 + rnd() * 9] : ['bush', 2.5 + rnd() * 2];
      if (zone === 'brush') return wet ? (k < 0.55 ? ['willow', 11 + rnd() * 9] : ['bush', 3 + rnd() * 3.5]) : k < 0.35 ? ['willow', 13 + rnd() * 8] : k < 0.6 ? ['birch', 16 + rnd() * 9] : k < 0.76 ? ['maple', 15 + rnd() * 9] : ['fir', 24 + rnd() * 14];
      if (zone === 'horse') return k < 0.4 ? ['fir', 24 + rnd() * 14] : k < 0.64 ? ['birch', 16 + rnd() * 8] : ['maple', 18 + rnd() * 10];
      if (zone === 'woods') return k < 0.45 ? ['oak', 26 + rnd() * 16] : k < 0.78 ? ['maple', 22 + rnd() * 15] : k < 0.9 ? ['birch', 20 + rnd() * 8] : ['fir', 30 + rnd() * 14];
      if (zone === 'delta') return k < 0.4 ? ['willow', 9 + rnd() * 7] : ['bush', 2 + rnd() * 2.5];
      return k < 0.58 ? ['fir', 24 + rnd() ** 1.6 * 24] : k < 0.74 ? ['pine', 26 + rnd() * 18] : k < 0.9 ? ['birch', 16 + rnd() * 9] : k < 0.97 ? ['maple', 15 + rnd() * 9] : ['snag', 18 + rnd() * 12];
    };
    const add = (c: Reach<Zone>, off: number, side: number, along: number, low: boolean): void => {
      const d = c.half + off, x = c.x - c.uz * d * side + c.ux * along, z = c.z + c.ux * d * side + c.uz * along, s = this.spot(x, z), rise = s.g - s.level, e = s.d - s.half;
      if (e < 1.2 || rise < (low ? 0.3 : 1.3) || s.g < 0.6) return;
      const slope = hypot(this.ground(x + 4, z) - this.ground(x - 4, z), this.ground(x, z + 4) - this.ground(x, z - 4)) / 8;
      if (slope > (low ? 1.1 : 1.5)) return;
      const zone = this.rivers[s.way][s.i].zone, [sort, h] = low ? (rise < 1.6 && e < 7 && rnd() < (zone === 'delta' || zone === 'brush' || zone === 'lake' ? 0.8 : 0.25) ? ['reed', 2.4 + rnd() * 2.2] : rnd() < 0.3 ? ['bush', 1.6 + rnd() * 2.4] : ['tuft', 1.2 + rnd() * 1.3]) as [Sort, number] : pick(zone, e, rise);
      const small = sort === 'bush' || sort === 'tuft' || sort === 'reed';
      if (!low && !free(x, z, small ? 1.5 : h * (sort === 'fir' || sort === 'pine' ? 0.085 : 0.14))) return;
      const p: Plant = { sort, x, y: s.g - (small ? 0.15 : 0.5), z, h, yaw: rnd() * 6.28, lean: !small && e < 14 ? rnd() * 0.16 : rnd() * 0.03, to: Math.atan2(-c.ux * side, c.uz * side), hue: rnd(), q: c.q, near: e < 150 };
      if (!small) { const rods = trunks(p); if (e < 60 && !rods.every((k) => this.keeps(k))) return; if (e < 170) rods.forEach((k) => this.stand(k)); }
      this.plants.push(p);
    };
    for (const river of this.rivers) for (let i = 0; i < river.length; i++) {
      const c = river[i], bare = c.zone === 'canyon' || c.zone === 'slot', wall = c.half + c.bank + c.run, thin = c.zone === 'delta' ? 0.3 : bare ? 0.55 : c.zone === 'stairs' ? 0.7 : 1;
      for (const side of [-1, 1]) {
        for (let k = 0; k < 3; k++) if (rnd() < thin) add(c, 2 + rnd() ** 1.5 * 62, side, (rnd() - 0.5) * PACE, false);
        for (let k = 0; k < 3; k++) if (rnd() < thin) add(c, (bare ? wall - c.half : 40) + rnd() * 110, side, (rnd() - 0.5) * PACE * 2, false);
        for (let k = 0; k < 3; k++) if (rnd() < thin) add(c, 150 + rnd() ** 1.3 * 330, side, (rnd() - 0.5) * 60, false);
        for (let k = 0; k < 6; k++) add(c, rnd() ** 1.4 * 34, side, (rnd() - 0.5) * PACE, true);
      }
    }
    // Trees bent right over the narrow water, and trunks that lie across.
    const limb = (l: Limb, r: number): void => { for (let i = 1; i < l.points.length; i++) { const k = { a: l.points[i - 1], b: l.points[i], r0: l.r[i - 1] + r, r1: l.r[i] + r }; if (!this.keeps(k, 9.6)) return; } for (let i = 1; i < l.points.length; i++) this.stand({ a: l.points[i - 1], b: l.points[i], r0: l.r[i - 1] + r, r1: l.r[i] + r }); this.limbs.push(l); };
    const bow = (way: number, k: number, side: number, high: number, reach: number, r: number): void => {
      const c = this.reach(way, k), w = c.half + 4, n = 9, points = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * PI * reach; return this.over(way, k, -side * cos(a) * w, sin(a) * high + (i ? 0 : -2)).add(V(c.ux, 0, c.uz).multiplyScalar(4 * sin(i * 0.9 + k * 90))); });
      points[0].y = this.ground(points[0].x, points[0].z) - 1;
      limb({ points, r: points.map((_, i) => r * (1 - 0.72 * (i / n))), q: c.q, leafy: true }, 1.6);
    };
    for (let i = 0; i < 40; i++) bow(2, 0.14 + i * 0.0195, i % 2 ? 1 : -1, 31 + rnd() * 6, 0.62 + rnd() * 0.3, 1.1 + rnd() * 0.5);
    for (const k of [0.44, 0.52, 0.6, 0.71, 0.8, 0.9]) bow(0, k, rnd() < 0.5 ? 1 : -1, 36 + rnd() * 5, 0.6, 1.4);
    for (let i = 0; i < 14; i++) bow(6, 0.36 + i * 0.021, i % 2 ? 1 : -1, 37 + rnd() * 9, 0.55 + rnd() * 0.3, 1.9);
    const across = (way: number, k: number, h0: number, h1: number, r: number): void => { const c = this.reach(way, k), w = c.half + c.bank + 7, a = this.over(way, k, -w, h0), z = this.over(way, k, w, h1).add(V(c.ux, 0, c.uz).multiplyScalar(18)); limb({ points: Array.from({ length: 5 }, (_, i) => a.clone().lerp(z, i / 4)), r: [r, r * 0.93, r * 0.85, r * 0.75, r * 0.6], q: c.q, leafy: false }, 0); };
    for (const [way, k, h0, h1, r] of [[0, 0.5, 6, 3, 1.5], [0, 0.66, 34, 26, 1.4], [0, 0.77, 3, 7, 1.6], [0, 0.87, 30, 36, 1.4], [1, 0.3, 5, 8, 1.5], [1, 0.63, 32, 27, 1.4], [5, 0.5, 30, 38, 1.5], [6, 0.4, 7, 3, 2], [6, 0.48, 31, 38, 1.9], [6, 0.56, 3, 8, 2], [6, 0.64, 36, 30, 1.9]]) across(way, k, h0, h1, r);

    // What comes down: trees in the forests, rocks in the canyons. These do cross the way.
    for (const [way, k, side] of [[0, 0.58, 1], [0, 0.83, -1], [1, 0.48, 1], [2, 0.95, -1], [6, 0.44, -1], [6, 0.53, 1], [6, 0.61, -1]]) {
      const c = this.reach(way, k);
      this.topple(way, k, side, c.half * 2 + 14 + rnd() * 6);
    }
    for (const [way, k, side] of [[3, 0.4, 1], [3, 0.49, -1], [3, 0.6, 1], [3, 0.66, -1], [3, 0.77, 1], [3, 0.88, -1], [4, 0.24, 1], [4, 0.36, -1], [4, 0.5, 1], [5, 0.2, -1], [5, 0.62, 1]]) {
      const c = this.reach(way, k), from = this.over(way, k, side * (c.half + c.bank + c.run * 0.9), (c.rim - c.level) * 0.84 + 6);
      const r = 4 + rnd() * 3.5;
      from.y = this.ground(from.x, from.z) + r * 0.55;
      this.loosen(from, this.over(way, k, side * (rnd() * 0.5 - 0.1) * c.half, -r), r, c.q, rnd() * 0.5);
    }
  }
}
