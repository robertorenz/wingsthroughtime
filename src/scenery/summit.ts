import * as THREE from 'three';
import { seeded } from '../peace';
import { Country, bend, type Bend, type Course, type Part, type Slide, type Timber } from './country';
import type { Rod } from './furnace';
import { trunks, type Plant, type Sort } from './greens';
import { lumps } from './hollow';

/**
 * The shape of the White Mountain: a ridge at the top, a glacier with its crevasses, caves in the ice, the long slope
 * where the snow comes down, and the frozen sea at the bottom. All that rolls, slides and falls is here as well.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const { PI, abs, exp, floor, hypot, max, min, sin, sqrt } = Math;

export type Zone = 'summit' | 'couloir' | 'glacier' | 'rift' | 'blue' | 'cracks' | 'slope' | 'seracs' | 'woods' | 'snout' | 'palace' | 'fjord';
const ICE = 0xff0000, ROCK = 0x000000;
/** The red in `soil` says how much of what is steep there is ice; the rest of it is rock. */
export const ZONES: Record<Zone, Part> = {
  summit: { name: 'THE SUMMIT RIDGE', rock: 0x8f857c, soil: ROCK },
  couloir: { name: 'THE COULOIR', rock: 0x8a8079, soil: ROCK },
  glacier: { name: 'THE GLACIER', rock: 0x827f80, soil: 0x900000 },
  rift: { name: 'THE GREAT CREVASSE', rock: 0x827f80, soil: ICE },
  blue: { name: 'THE BLUE CAVE', rock: 0x827f80, soil: ICE },
  cracks: { name: 'THE CREVASSES', rock: 0x827f80, soil: ICE },
  slope: { name: 'THE LONG SLOPE', rock: 0x958877, soil: ROCK },
  seracs: { name: 'THE ICE FALL', rock: 0x827f80, soil: ICE },
  woods: { name: 'THE SNOWED-IN FOREST', rock: 0x8c8172, soil: ROCK },
  snout: { name: 'THE GATE OF ICE', rock: 0x827f80, soil: ICE },
  palace: { name: 'THE ICE PALACE', rock: 0x827f80, soil: ICE },
  fjord: { name: 'THE FROZEN SEA', rock: 0x827f80, soil: ICE },
};
const b = bend<Zone>;
/** The same inside the ice: half the width of the cave. */
const c = (roof: number, ...a: Parameters<typeof b>): Bend<Zone> => ({ ...b(...a), roof });
const COURSE: Course<Zone>[] = [
  { id: 'top', next: [1, 2], bends: [b(0, 150, 1500, 15, 9, 120, 1330, 21, 'summit'), b(14, -80, 1497, 13, 7, 115, 1325, 21), b(-34, -300, 1480, 12, 7, 110, 1315, 21), b(22, -510, 1472, 13, 8, 110, 1338, 21), b(0, -670, 1464, 17, 8, 90, 1376, 21, 'couloir', 1392, -7), b(-12, -770, 1380, 18, 8, 50, 1408, 19), b(-84, -930, 1302, 20, 8, 56, 1366, 19), b(-60, -1100, 1232, 26, 10, 70, 1284, 19, 'glacier'), b(0, -1270, 1204, 48, 14, 90, 1244, 18), b(22, -1420, 1186, 30, 7, 24, 1222, 18, 'rift'), b(34, -1540, 1152, 19, 3, 12, 1206, 18), b(0, -1710, 1140, 17, 3, 11, 1196, 18), b(-44, -1870, 1130, 20, 4, 13, 1184, 18), b(0, -2020, 1120, 34, 10, 40, 1170, 18)] },
  { id: 'blue', next: [3], bends: [b(0, -2020, 1120, 34, 10, 40, 1170, 18, 'blue'), b(-112, -2130, 1108, 18, 4, 22, 1184, 16), c(21, -200, -2290, 1094, 17, 4, 16, 1182, 15), c(19, -180, -2490, 1074, 17, 4, 16, 1164, 15), c(24, -246, -2680, 1052, 20, 4, 16, 1146, 16), c(20, -170, -2860, 1030, 17, 4, 18, 1112, 15), b(-66, -2990, 1014, 24, 8, 40, 1068, 17), b(20, -3120, 1000, 42, 12, 70, 1030, 18)] },
  { id: 'cracks', next: [3], bends: [b(0, -2020, 1120, 34, 10, 40, 1170, 18, 'cracks'), b(128, -2130, 1106, 14, 3, 11, 1160, 17), b(228, -2300, 1090, 12, 3, 10, 1146, 17), b(186, -2480, 1072, 12, 3, 10, 1128, 17), b(250, -2660, 1054, 12, 3, 10, 1108, 17), b(164, -2860, 1032, 14, 3, 12, 1082, 17), b(84, -3000, 1014, 24, 8, 40, 1054, 17), b(20, -3120, 1000, 42, 12, 70, 1030, 18)] },
  { id: 'slope', next: [4, 5], bends: [b(20, -3120, 1000, 42, 12, 70, 1030, 18, 'slope'), b(42, -3300, 950, 54, 16, 110, 1012, 18), b(-40, -3550, 880, 58, 16, 120, 948, 18), b(-122, -3800, 812, 58, 16, 120, 882, 18), b(-62, -4060, 745, 54, 16, 120, 812, 18), b(40, -4300, 680, 48, 14, 110, 742, 18), b(0, -4520, 625, 36, 12, 70, 690, 18)] },
  { id: 'seracs', next: [6], bends: [b(0, -4520, 625, 36, 12, 70, 690, 18, 'seracs'), b(-118, -4650, 600, 33, 8, 40, 672, 19, undefined, 562, 5), b(-188, -4810, 556, 32, 8, 40, 640, 19), b(-204, -4950, 545, 32, 8, 40, 622, 19, undefined, 508, -5), b(-152, -5110, 500, 31, 8, 40, 586, 19), b(-60, -5280, 482, 34, 10, 60, 548, 18), b(0, -5400, 468, 36, 12, 60, 530, 18)] },
  { id: 'woods', next: [6], bends: [b(0, -4520, 625, 36, 12, 70, 690, 18, 'woods'), b(130, -4660, 590, 21, 8, 60, 640, 17), b(210, -4830, 552, 19, 8, 60, 598, 17), b(170, -5010, 518, 19, 8, 60, 564, 17), b(190, -5180, 492, 20, 8, 60, 538, 17), b(92, -5320, 476, 28, 10, 60, 528, 18), b(0, -5400, 468, 36, 12, 60, 530, 18)] },
  { id: 'low', next: [], bends: [b(0, -5400, 468, 36, 12, 60, 530, 18, 'snout'), b(12, -5520, 436, 30, 6, 30, 530, 18), c(30, -18, -5640, 392, 24, 5, 24, 516, 19, 'palace'), c(36, -82, -5820, 318, 28, 6, 24, 456, 21), c(50, -44, -6010, 236, 36, 6, 24, 390, 24), c(54, 58, -6200, 156, 40, 6, 24, 318, 25), c(40, 42, -6380, 88, 32, 6, 24, 224, 21), b(2, -6520, 36, 40, 12, 60, 110, 18), b(-20, -6680, 8, 60, 20, 90, 40, 16, 'fjord'), b(0, -6900, 1, 120, 40, 160, 10, 15), b(0, -7200, 0, 260, 60, 200, 5, 15), b(0, -7600, 0, 420, 60, 200, 4, 16)] },
];
export const GATE_Z = -7140, SEA_Z = -6660;

/** An icicle on the roof or the floor of a cave. */
export interface Spike { at: V3; tip: V3; r: number; q: number }
export interface Stone { at: V3; r: number; q: number; kind: number; ice: boolean }
/** A snowball that rolls across the slope and grows. */
export interface Ball { from: V3; to: V3; r: number; q: number; t: number; long: number; state: 'waits' | 'rolls' | 'burst'; at: V3; rod: Rod; wait: number; turn: number }
/** Snow that comes down from one side and crosses the way. */
export interface Slip { way: number; k: number; side: number; q: number; fires: boolean; state: 'waits' | 'runs' | 'lies'; t: number; rods: Rod[]; /** How far across the front is now. */ across: number; from: number; to: number }
/** A hole in the roof of a cave, and where its light falls. */
export interface Shaft { x: number; z: number; r: number; y0: number; y1: number; q: number }
export type Pose = 'walks' | 'stands' | 'sits' | 'lies' | 'begs';
export interface Bear { at: V3; yaw: number; pose: Pose; size: number; q: number; /** It is on a floe. */ afloat: boolean }
export interface Floe { at: V3; r: number; q: number; seed: number }
export type News = 'creak' | 'crash' | 'loose' | 'splash' | 'ball' | 'burst' | 'slip' | 'lies';

const GRID = 5, X0 = -720, Z0 = -8300, NX = 289, NZ = 1741;
const SLIP = 4.6;

export class Mountain extends Country<Zone> {
  readonly plants: Plant[] = []; readonly stones: Stone[] = []; readonly spikes: Spike[] = []; readonly balls: Ball[] = []; readonly slips: Slip[] = []; readonly shafts: Shaft[] = []; readonly bears: Bear[] = []; readonly floes: Floe[] = [];
  readonly icicles = new Set<Slide>(); readonly seracs = new Set<Timber>();
  /** The avalanche from behind: how far down the slope its front is, and how fast it is. */
  readonly chase = { fires: false, state: 'waits' as 'waits' | 'runs' | 'over', s: 0, v: 46, way: 3 };
  private caveX = new Float32Array(NX * NZ).fill(NaN); private caveY = new Float32Array(NX * NZ); private caveR = new Float32Array(NX * NZ);
  private tx = 0; private ty = 0; private tr = 0;
  private hollows: { way: number; i: number }[][] = [];

  /** `luck` decides which of the avalanches come down this time. */
  constructor(luck: () => number) {
    super(COURSE, ZONES, GATE_Z);
    const rnd = seeded('down the white mountain');
    for (const [way, river] of this.rivers.entries()) river.forEach((r, i) => { if (r.roof) { const j = floor(-r.z / 60); (this.hollows[j] ??= []).push({ way, i }); } });
    this.carve(rnd);
    this.swing();
    this.litter(rnd);
    this.clear();
    this.hang(rnd);
    this.grow(rnd);
    this.danger(rnd, luck);
    this.live_(rnd);
  }

  /** Peaks all round, and a flat sea at the end. */
  protected shape(g: number, away: number, x: number, z: number): number {
    const sea = smoothstep(-z, 6500, 6950), far = smoothstep(away, 130, 640) * (1 - sea * 0.82) * lerp(0.3, 1, smoothstep(-z, 500, 1600));
    if (far <= 0) return g;
    const one = 1 - abs(lumps(x / 330, 4.5, z / 330)) * 1.5, two = 1 - abs(lumps(x / 120, 8.5, z / 120)) * 1.4;
    return g + far * (max(0, one) ** 1.6 * 290 + max(0, two) * 62 * max(0.2, one));
  }

  // -------------------------------------------------------------- inside the ice

  private cave(i: number, j: number): number {
    const k = i * NZ + j;
    if (!Number.isNaN(this.caveX[k])) return k;
    const x = X0 + i * GRID, z = Z0 + j * GRID, row = floor(-z / 60);
    let e = Infinity, best: { way: number; i: number } | null = null;
    for (let n = row - 2; n <= row + 2; n++) for (const h of this.hollows[n] ?? []) { const r = this.rivers[h.way][h.i], d = (r.x - x) ** 2 + (r.z - z) ** 2; if (d < e) { e = d; best = h; } }
    if (!best) { this.caveX[k] = 1e3; this.caveR[k] = 20; return k; }
    const river = this.rivers[best.way], r = river[best.i], o = (x - r.x) * r.ux + (z - r.z) * r.uz, side = abs((z - r.z) * r.ux - (x - r.x) * r.uz), slope = (river[min(river.length - 1, best.i + 1)].level - river[max(0, best.i - 1)].level) / 12;
    this.caveX[k] = hypot(side, max(0, abs(o) - 46)); this.caveY[k] = r.level + clamp(o, -60, 60) * slope; this.caveR[k] = r.roof;
    return k;
  }
  /** Where a place is to the cave that is nearest to it, seen from above. */
  private tunnel(x: number, z: number): boolean {
    const u = clamp((x - X0) / GRID, 0, NX - 1.001), v = clamp((z - Z0) / GRID, 0, NZ - 1.001), i = floor(u), j = floor(v), a = u - i, d = v - j;
    const p = this.cave(i, j);
    if (this.caveX[p] > 150) { this.tx = 1e3; return false; }
    const q = this.cave(i, j + 1), r = this.cave(i + 1, j), s = this.cave(i + 1, j + 1), mix = (f: Float32Array): number => lerp(lerp(f[p], f[q], d), lerp(f[r], f[s], d), a);
    this.tx = mix(this.caveX); this.ty = mix(this.caveY); this.tr = mix(this.caveR);
    return this.tx < 150;
  }
  /** Below zero in a cave. */
  private inside(x: number, y: number, z: number): number {
    if (!this.tunnel(x, z)) return 60;
    const { tx, ty, tr } = this, hw = tr * 1.15, vh = tr * 0.85;
    let v = (hypot(tx / hw, (y - ty - tr * 0.6) / vh) - 1) * vh * 0.94;
    if (v > 40) v = 40;
    v = max(v, ty - 0.4 - y);
    if (abs(v) < 9) v += lumps(x / 13, y / 9, z / 13) * 2.1 + lumps(x / 31, y / 23, z / 31) * 2.4;
    for (const s of this.shafts) { const d = hypot(x - s.x, z - s.z); if (d < s.r + 30 && y > s.y0) v = min(v, d - s.r * (1 + 0.18 * lumps(x / 7, y / 11, z / 7))); }
    return v;
  }
  protected hollow(v: number, x: number, y: number, z: number): number { return v < -24 ? v : min(v, this.inside(x, y, z)); }
  /** How deep under the ice a place is, from 0 in the open to 1. */
  under(x: number, y: number, z: number): number { return this.tunnel(x, z) && this.tx < this.tr * 1.15 + 9 && y < this.ty + this.tr * 1.45 + 9 ? smoothstep(this.ground(x, z) - y, 6, 26) : 0; }
  /** How much daylight gets to a place in the ice. */
  day(x: number, y: number, z: number): number {
    let d = 0;
    for (const s of this.shafts) d += exp(-hypot(x - s.x, (y - s.y0) * 0.6, z - s.z) / 27) * 1.3;
    for (const m of this.mouths) d += exp(-hypot(x - m.x, z - m.z) / 46) * 1.1;
    return min(1, d);
  }
  private mouths: { x: number; z: number }[] = [];
  /** How low and high there is a cave round there. */
  deep(x: number, z: number): [number, number] | null { return this.tunnel(x, z) && this.tx < this.tr * 1.15 + 12 ? [this.ty - 6, this.ty + this.tr * 1.45 + 8] : null; }
  /** The height of the roof over a point of a way, so far to the side. */
  private roof(way: number, k: number, side: number): number { const r = this.reach(way, k); return r.level + r.roof * 0.6 + r.roof * 0.85 * sqrt(max(0.02, 1 - (side / (r.roof * 1.15)) ** 2)); }
  /** The height of whatever one would land on. */
  floor(x: number, y: number, z: number): number { const g = this.ground(x, z); return y < g - 4 && this.tunnel(x, z) ? this.ty : g; }

  // -------------------------------------------------------------- what stands there

  private carve(rnd: () => number): void {
    for (const river of this.rivers) for (let i = 1; i < river.length; i++) if (!river[i].roof !== !river[i - 1].roof) this.mouths.push({ x: river[i].x, z: river[i].z });
    for (const [way, k, r] of [[1, 0.3, 7], [1, 0.55, 8], [1, 0.72, 6], [6, 0.17, 8], [6, 0.285, 11], [6, 0.36, 9]]) { const p = this.reach(way, k), side = (rnd() - 0.5) * p.roof * 0.7, x = p.x - p.uz * side, z = p.z + p.ux * side; this.shafts.push({ x, z, r, y0: p.level + p.roof * 0.8, y1: this.ground(x, z), q: p.q }); }
    // Rocks that stick out of the ridge, and the walls of the couloir.
    for (const [k, side, h, r] of [[0.05, 24, 44, 9], [0.1, -23, 56, 10], [0.155, 22, 62, 11], [0.2, -21, 46, 9], [0.245, 23, 70, 12], [0.275, -24, 58, 11], [0.3, 27, 50, 10], [0.39, 9, 40, 7], [0.445, -10, 46, 7]]) this.needle(rnd, 0, k, side, h, r);
    this.arch(0, 0.215, 54, 7, 9); this.arch(0, 0.42, 46, 7, 8);
    // Bridges of snow over the crevasses.
    for (const [k, h, r, skew] of [[0.765, 47, 4.5, 3], [0.81, 41, 3.6, -5], [0.86, 50, 5.5, 4], [0.9, 42, 4, -3]]) this.arch(0, k, h, r, skew);
    for (const [k, h, r, skew] of [[0.13, 44, 4, 3], [0.22, 39, 3.5, -4], [0.3, 46, 5, 5], [0.39, 38, 3.4, -3], [0.47, 45, 5, 3], [0.56, 40, 3.6, -5], [0.64, 44, 4.6, 4], [0.73, 39, 3.6, -3]]) this.arch(2, k, h, r, skew);
    for (const [k, h, r, skew] of [[0.2, 52, 6, 8], [0.55, 58, 7, -9], [0.82, 50, 6, 8]]) this.arch(4, k, h, r, skew);
    // Towers in the ice fall, pillars in the palace.
    for (const [k, side, h, r] of [[0.1, -12, 40, 8], [0.16, 13, 34, 7], [0.3, -13, 52, 9], [0.37, 12, 44, 8], [0.44, -10, 38, 7], [0.63, 12, 50, 9], [0.7, -12, 42, 8], [0.77, 11, 36, 7]]) this.needle(rnd, 4, k, side, h, r);
    for (const [k, side, r] of [[0.19, 12, 3.4], [0.225, -14, 4], [0.262, 14, 4.6], [0.3, -17, 5], [0.325, 19, 5], [0.35, -12, 4.2], [0.385, 15, 5], [0.415, -15, 4]]) { const a = this.over(6, k, side, -6), z = this.over(6, k, side * 1.15, this.roof(6, k, side) - this.reach(6, k).level + 4), m = a.clone().lerp(z, 0.5); this.bars.push({ a, b: m, r0: r * 1.7, r1: r * 0.8 }, { a: m, b: z, r0: r * 0.8, r1: r * 1.9 }); }
    // Icebergs, frozen in.
    for (const [k, side, h, r] of [[0.66, 46, 44, 17], [0.7, -40, 34, 14], [0.735, 62, 60, 21], [0.775, -74, 52, 19], [0.8, 20, 26, 9], [0.83, 96, 66, 24], [0.85, -110, 60, 22]]) { this.needle(rnd, 6, k, side, h, r); for (const [a, e, q] of [[1.05, 0.62, 0.72], [0.5, 0.44, 0.95], [0.35, 0.3, 0.9]]) this.needle(rnd, 6, k + a * r * 0.00042, side + (side < 0 ? -a : a) * r, h * e, r * q); }
  }

  private litter(rnd: () => number): void {
    const put = (way: number, k: number, side: number, r: number, ice: boolean): void => { const p = this.over(way, k, side, 0); p.y = (this.reach(way, k).roof ? this.reach(way, k).level : this.ground(p.x, p.z)) + r * 0.25; this.stones.push({ at: p, r, q: this.reach(way, k).q, kind: floor(rnd() * 4), ice }); };
    for (const [way, n, from, to, r, ice] of [[0, 46, 0.36, 0.7, 4.5, 0], [0, 26, 0.72, 0.99, 3.4, 1], [1, 40, 0.1, 0.9, 3.4, 1], [2, 34, 0.1, 0.9, 2.6, 1], [3, 76, 0.03, 0.97, 7, 0], [4, 80, 0.04, 0.95, 6, 1], [5, 30, 0.05, 0.95, 3.4, 0], [6, 62, 0.05, 0.5, 4.4, 1]] as const) for (let i = 0; i < n; i++) { const k = from + ((i + rnd()) / n) * (to - from), w = this.reach(way, k).half; put(way, k, (rnd() < 0.5 ? -1 : 1) * (rnd() < 0.55 ? w * (0.8 + rnd() * 0.5) : rnd() * w), 1.4 + rnd() ** 2 * r, !!ice); }
    for (let i = 0; i < 11; i++) put(3, 0.06 + i * 0.083, (i % 2 ? 1 : -1) * (9 + rnd() * 16), 9 + rnd() * 5, false); // rocks as large as a house
    for (const s of this.stones) this.stand({ a: s.at, b: s.at, r0: s.r * 0.94, r1: s.r * 0.94 });
    // The large icicles; whoever flies there goes round them.
    for (const way of [1, 6]) for (let k = 0.12; k < 0.9; k += way === 1 ? 0.016 : 0.0085) { const r = this.reach(way, k); if (r.roof) this.spike(way, k, (rnd() * 2 - 1) * r.roof * 0.9, 5 + rnd() ** 2 * r.roof * 0.42, rnd() < 0.68); }
  }
  private spike(way: number, k: number, side: number, long: number, hangs: boolean, polite = false): void {
    const c = this.reach(way, k), at = this.over(way, k, side, 0);
    at.y = hangs ? this.roof(way, k, side) + 2.5 : c.level - 1;
    for (const s of this.shafts) if (hypot(at.x - s.x, at.z - s.z) < s.r + 3) return;
    const tip = at.clone().add(V((long * 0.06 * side) / 20, hangs ? -long - 2.5 : long * 0.8, 0)), r = 0.7 + long * 0.11, rod = { a: at, b: tip, r0: r, r1: 0.15 };
    if (polite && !this.keeps(rod, 9.6)) return;
    this.stand(rod);
    this.spikes.push({ at, tip, r, q: c.q });
  }
  /** The small ones, where they are in nobody's way. */
  private hang(rnd: () => number): void {
    for (const way of [1, 6]) for (let k = 0.1; k < 0.92; k += way === 1 ? 0.0042 : 0.0024) { const r = this.reach(way, k); if (r.roof) this.spike(way, k, (rnd() * 2 - 1) * r.roof, 1.6 + rnd() ** 2 * 7, rnd() < 0.82, true); }
  }

  private grow(rnd: () => number): void {
    const put = (way: number, i: number, off: number, side: number, along: number): void => {
      const c = this.rivers[way][i], d = c.half + off, x = c.x - c.uz * d * side + c.ux * along, z = c.z + c.ux * d * side + c.uz * along, s = this.spot(x, z), e = s.d - s.half;
      if (e < 2 || this.tunnel(x, z)) return;
      const slope = hypot(this.ground(x + 4, z) - this.ground(x - 4, z), this.ground(x, z + 4) - this.ground(x, z - 4)) / 8, zone = this.rivers[s.way][s.i].zone;
      if (slope > 1.25 || (zone !== 'woods' && zone !== 'slope' && zone !== 'snout' && zone !== 'seracs')) return;
      const thin = zone === 'woods' ? 1 : zone === 'slope' ? smoothstep(-z, 3700, 4500) * smoothstep(e, 10, 60) * 0.5 : 0.24;
      if (rnd() > thin) return;
      const k = rnd(), sort: Sort = k < 0.8 ? 'fir' : k < 0.95 ? 'pine' : 'snag', h = (sort === 'snag' ? 12 : 17) + rnd() ** 1.5 * 22, p: Plant = { sort, x, y: this.ground(x, z) - 0.6, z, h, yaw: rnd() * 6.28, lean: rnd() * 0.05, to: rnd() * 6.28, hue: rnd(), q: c.q, near: e < 150 };
      const rods = trunks(p);
      if (e < 60 && !rods.every((r) => this.keeps(r))) return;
      if (e < 170) rods.forEach((r) => this.stand(r));
      this.plants.push(p);
    };
    for (const way of [3, 4, 5, 6]) for (let i = 0; i < this.rivers[way].length; i++) for (const side of [-1, 1]) { for (let n = 0; n < 4; n++) put(way, i, 3 + rnd() ** 1.4 * 90, side, (rnd() - 0.5) * 6); for (let n = 0; n < 4; n++) put(way, i, 90 + rnd() * 330, side, (rnd() - 0.5) * 40); }
  }

  // -------------------------------------------------------------- what comes down

  private danger(rnd: () => number, luck: () => number): void {
    for (const [way, k, side] of [[4, 0.14, 1], [4, 0.27, -1], [4, 0.5, 1], [4, 0.66, -1], [4, 0.86, 1]]) this.seracs.add(this.topple(way, k, side, this.reach(way, k).half * 1.5 + 8 + rnd() * 6, 0.15, 3.6));
    for (const [way, k, side] of [[5, 0.3, 1], [5, 0.52, -1], [5, 0.72, 1]]) this.topple(way, k, side, this.reach(way, k).half * 2 + 14 + rnd() * 6);
    for (const [way, k] of [[1, 0.29], [1, 0.4], [1, 0.5], [1, 0.62], [1, 0.74], [6, 0.17], [6, 0.215], [6, 0.255], [6, 0.29], [6, 0.34], [6, 0.38], [6, 0.42]]) { const c = this.reach(way, k), side = (rnd() - 0.5) * c.roof * 0.5, from = this.over(way, k, side, 0), r = 2.6 + rnd() * 1.6; from.y = this.roof(way, k, side) - 2; this.icicles.add(this.loosen(from, from.clone().setY(c.level - r), r, c.q, rnd() * 0.4)); }
    for (const [way, k, side] of [[0, 0.37, 1], [0, 0.43, -1], [0, 0.49, 1]]) { const c = this.reach(way, k), r = 4 + rnd() * 3, from = this.over(way, k, side * (c.half + c.bank + c.run * 0.9), 0); from.y = this.ground(from.x, from.z) + r * 0.5; this.loosen(from, this.over(way, k, side * (rnd() * 0.5 - 0.1) * c.half, -r), r, c.q, rnd() * 0.5); }
    // Snowballs: a few on the glacier, most of them on the long slope, and two down the forest.
    const ball = (way: number, k: number, side: number, r: number): void => {
      const c = this.reach(way, k), w = c.half + c.bank + c.run * 0.85, from = this.over(way, k - 0.02, side * w, 0), to = this.over(way, min(0.99, k + 0.04), -side * (c.half + c.bank * 0.7), 0);
      this.balls.push({ from, to, r, q: c.q, t: 0, long: 3.1 + w / 70, state: 'waits', at: from.clone(), rod: { a: V(), b: V(), r0: r, r1: r }, wait: rnd() * 0.55 - 0.1, turn: 0 });
    };
    for (let i = 0; i < 15; i++) ball(3, 0.07 + i * 0.06, i % 2 ? 1 : -1, 9 + rnd() * 4.5);
    ball(3, 0.33, 1, 8); ball(3, 0.63, -1, 8); ball(3, 0.81, 1, 8);
    ball(0, 0.58, 1, 8.5); ball(0, 0.635, -1, 9.5); ball(5, 0.42, 1, 8); ball(5, 0.86, -1, 9); ball(6, 0.03, 1, 9);
    for (const k of this.balls) { k.at.copy(k.from); k.at.y = this.ground(k.at.x, k.at.z) + k.r * 0.4; }
    // Avalanches on occasion: two or three of five from the side, and more often than not one from behind.
    const sites = [[0, 0.52, -1], [3, 0.22, 1], [3, 0.47, -1], [3, 0.72, 1], [4, 0.58, 1]], order = sites.map((_, i) => [luck(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i), n = luck() < 0.5 ? 2 : 3;
    sites.forEach(([way, k, side], i) => { const c = this.reach(way, k), from = c.half + c.bank + c.run * 0.95; this.slips.push({ way, k, side, q: c.q, fires: order.indexOf(i) < n, state: 'waits', t: 0, across: from, from, to: -c.half * 0.9, rods: Array.from({ length: 3 }, () => ({ a: V(), b: V(), r0: 1, r1: 1 })) }); });
    this.chase.fires = luck() < 0.65;
  }
  /** How thick the snow of a slip is, where its front is now. */
  private heap(s: Slip): number { return s.state === 'lies' ? lerp(13, 3, min(1, s.t / 2.5)) : lerp(9, 14.5, min(1, s.t / 1.4)); }
  private lay_(s: Slip): void {
    const c = this.reach(s.way, s.k), r = this.heap(s);
    s.rods.forEach((rod, i) => { const v = s.across + i * r * 1.15; for (const [p, e] of [[rod.a, -1], [rod.b, 1]] as const) { p.set(c.x - c.uz * v * s.side + c.ux * e * (30 - i * 4), 0, c.z + c.ux * v * s.side + c.uz * e * (30 - i * 4)); p.y = this.ground(p.x, p.z) + r * 0.25; } rod.r0 = rod.r1 = r * (1 - i * 0.12); });
  }

  /** Move all of it; `say` hears what is going on. */
  stirAll(dt: number, p: V3, fwd: V3, speed: number, step: { way: number; q: number; i: number }, say: (what: News, at: V3) => void): void {
    this.stir(dt, p, fwd, speed, say);
    for (const k of this.balls) {
      if (k.state === 'burst') continue;
      const mx = (k.from.x + k.to.x) / 2, mz = (k.from.z + k.to.z) / 2, d = hypot(mx - p.x, mz - p.z), toward = (mx - p.x) * fwd.x + (mz - p.z) * fwd.z;
      if (k.state === 'waits' && toward > 0 && d < speed * (k.long * 0.58 + k.wait) && abs(p.y - k.at.y) < 130) { k.state = 'rolls'; say('ball', k.at); }
      if (k.state !== 'rolls') continue;
      k.t += dt;
      const u = k.t / k.long, r = k.r * lerp(0.45, 1, min(1, u * 1.7)), x = k.at.x, z = k.at.z;
      k.at.lerpVectors(k.from, k.to, u * (0.55 + 0.45 * u));
      // It leaps where the ground falls away.
      k.at.y = this.ground(k.at.x, k.at.z) + r * 0.86 + abs(sin(u * PI * 3)) * 5 * (1 - u * 0.5);
      k.turn += hypot(k.at.x - x, k.at.z - z) / r;
      k.rod.r0 = k.rod.r1 = r;
      if (u >= 1) { k.state = 'burst'; say('burst', k.at); continue; }
      k.rod.a.copy(k.at); k.rod.b.copy(k.at);
      if (k.at.distanceTo(p) < 90) this.live.push(k.rod);
    }
    for (const s of this.slips) {
      if (!s.fires) continue;
      const c = this.reach(s.way, s.k), d = hypot(c.x - p.x, c.z - p.z), toward = (c.x - p.x) * fwd.x + (c.z - p.z) * fwd.z;
      if (s.state === 'waits' && step.way === s.way && toward > 0 && d < speed * SLIP * 0.74) { s.state = 'runs'; say('slip', this.over(s.way, s.k, s.side * s.from, 20)); }
      if (s.state === 'waits') continue;
      s.t += dt;
      if (s.state === 'runs') { const u = min(1, s.t / SLIP); s.across = lerp(s.from, s.to, u * (0.6 + 0.4 * u)); if (u >= 1) { s.state = 'lies'; s.t = 0; say('lies', this.over(s.way, s.k, 0, 0)); } }
      this.lay_(s);
      if (d < 260) this.live.push(...s.rods);
    }
    const a = this.chase, way = this.ways[a.way], q0 = this.steps[way.from].q, all = this.steps[way.to].q - q0;
    if (!a.fires || a.state === 'over') return;
    if (a.state === 'waits') { if (step.way === a.way && step.q > q0 + 110) { a.state = 'runs'; a.s = step.q - q0 - 175; say('slip', p); } return; }
    a.v = lerp(a.v, a.s > all * 0.86 ? 8 : 47, 1 - exp(-0.8 * dt));
    a.s += a.v * dt;
    if (a.v < 12 && a.s > all * 0.86) a.state = 'over';
  }
  /** How far behind the avalanche is, or nothing while there is none; below zero it is over the place. */
  behind(p: V3, step: { way: number; q: number }): number | null {
    const a = this.chase;
    if (a.state !== 'runs' || (step.way !== a.way && step.way < 4)) return null;
    const d = step.q - this.steps[this.ways[a.way].from].q - a.s;
    return d > 420 || (d < 0 && (p.y > this.ground(p.x, p.z) + 33 || d < -240)) ? null : d;
  }

  // -------------------------------------------------------------- who lives there

  private live_(rnd: () => number): void {
    const bear = (way: number, k: number, side: number, pose: Pose, size: number, turn = rnd() * 6.28): void => { const c = this.reach(way, k), at = this.over(way, k, side, 0); at.y = c.roof ? c.level - 0.3 : this.ground(at.x, at.z) - 0.1; this.bears.push({ at, yaw: turn, pose, size, q: c.q, afloat: false }); };
    const family = (way: number, k: number, side: number): void => { bear(way, k, side, 'walks', 1, 0.3); bear(way, k + 0.004, side + 5, 'walks', 0.5, 0.2); bear(way, k + 0.006, side - 3, 'walks', 0.46, 0.5); };
    family(0, 0.64, 26); bear(0, 0.67, -30, 'begs', 1.1, 2.6);
    bear(1, 0.56, -11, 'lies', 1); bear(1, 0.565, -6, 'sits', 0.55, 3); bear(2, 0.93, 16, 'stands', 1.05, 2.5);
    family(3, 0.17, -44); bear(3, 0.5, 48, 'begs', 1.1, 3.6); bear(4, 0.92, 24, 'sits', 1, 2.8); bear(5, 0.12, -20, 'begs', 1.05, 2.4); family(5, 0.9, 20);
    bear(6, 0.245, 21, 'sits', 1.05, 2.4); bear(6, 0.285, -25, 'begs', 1.25, 3.4); family(6, 0.33, 26); bear(6, 0.375, -22, 'lies', 1.1); bear(6, 0.43, 20, 'stands', 1, 3);
    bear(6, 0.56, -56, 'begs', 1.1, 3.7); family(6, 0.575, 60);
    // Floes on the black water, and bears on some of them.
    for (let i = 0; i < 130; i++) {
      const k = 0.625 + rnd() * 0.3, c = this.reach(6, k), side = (rnd() * 2 - 1) * (c.half + 10), at = this.over(6, k, side, 0).setY(0.1), r = 5 + rnd() ** 2 * 17;
      if (this.floes.some((f) => f.at.distanceTo(at) < (f.r + r) * 0.92) || at.z > SEA_Z - r) continue;
      this.floes.push({ at, r, q: c.q, seed: rnd() * 100 });
      if (r > 9 && rnd() < 0.5 && this.bears.length < 64) this.bears.push({ at: at.clone().setY(1.3), yaw: rnd() * 6.28, pose: (['walks', 'stands', 'sits', 'lies', 'begs'] as Pose[])[floor(rnd() * 5)], size: 0.9 + rnd() * 0.3, q: c.q, afloat: true });
    }
  }
}
