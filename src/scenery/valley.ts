import * as THREE from 'three';
import { seeded } from '../peace';
import { gap, type Rod } from './furnace';
import { lumps } from './hollow';
import { Route, type Step, type Stop, type Way } from './route';

/**
 * The shape of the Great River: how the country lies round it, from a lake in the mountains down to the sea, and
 * all that stands in it. The river is a line with a width, a level and banks; the land follows from how far off
 * the line it is, and from that the walls of the canyons and the falls, wherever the level drops at once.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const { PI, abs, cos, floor, hypot, max, min, sin, sqrt } = Math;

export type Zone = 'lake' | 'forest' | 'rapids' | 'brush' | 'falls' | 'canyon' | 'slot' | 'stairs' | 'horse' | 'woods' | 'delta';
/** What each part is called, and the colour of its rock and of its soil. */
export const ZONES: Record<Zone, { name: string; rock: number; soil: number }> = {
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

/** A point of the river: half its width, its shore, how far the sides take to climb up to the `rim`, how high one flies over it. */
interface Bend { x: number; z: number; level: number; half: number; bank: number; run: number; rim: number; fly: number; zone?: Zone; /** A fall: the level at its foot, and how far its middle is worn back. */ below?: number; horn?: number }
const b = (x: number, z: number, level: number, half: number, bank: number, run: number, rim: number, fly: number, zone?: Zone, below?: number, horn = 0): Bend => ({ x, z, level, half, bank, run, rim, fly, zone, below, horn });
const COURSE: { id: string; next: number[]; bends: Bend[] }[] = [
  { id: 'upper', next: [1, 2], bends: [b(0, 160, 420, 95, 10, 90, 452, 17, 'lake'), b(-6, -60, 420, 95, 10, 90, 455, 16), b(20, -270, 420, 70, 9, 80, 455, 16), b(50, -430, 420, 34, 8, 60, 452, 16, 'forest'), b(-20, -640, 419, 23, 7, 60, 448, 16), b(-100, -850, 418, 21, 7, 55, 450, 16), b(-40, -1080, 416, 22, 7, 60, 446, 16), b(60, -1290, 414, 21, 7, 55, 446, 16), b(40, -1480, 412, 26, 9, 60, 446, 17)] },
  { id: 'rapids', next: [3], bends: [b(40, -1480, 412, 26, 9, 60, 446, 17, 'rapids'), b(-80, -1620, 408, 24, 8, 45, 448, 17), b(-185, -1810, 404, 25, 8, 40, 450, 17), b(-200, -2020, 400, 26, 8, 40, 446, 17), b(-110, -2210, 397, 25, 9, 45, 440, 17), b(30, -2370, 396, 36, 10, 60, 432, 18)] },
  { id: 'brush', next: [3], bends: [b(40, -1480, 412, 26, 9, 60, 446, 17, 'brush'), b(165, -1610, 409, 15, 6, 50, 446, 15), b(262, -1800, 405, 14, 6, 50, 442, 15), b(250, -2020, 401, 14, 6, 50, 440, 15), b(160, -2210, 398, 16, 7, 50, 436, 15), b(30, -2370, 396, 36, 10, 60, 432, 18)] },
  { id: 'gorge', next: [4, 5], bends: [b(30, -2370, 396, 36, 10, 60, 432, 18, 'falls'), b(34, -2480, 396, 44, 8, 50, 432, 18), b(34, -2570, 396, 46, 6, 36, 430, 18, undefined, 236, 10), b(34, -2640, 236, 62, 12, 46, 428, 20), b(26, -2790, 235, 34, 9, 44, 420, 20, 'canyon'), b(-60, -2980, 234, 25, 8, 40, 400, 20), b(-150, -3170, 233, 24, 8, 40, 395, 20), b(-100, -3390, 231, 23, 8, 38, 385, 20), b(30, -3580, 230, 24, 8, 38, 380, 20), b(66, -3770, 229, 25, 8, 40, 375, 20), b(-10, -3950, 228, 30, 10, 40, 370, 20)] },
  { id: 'slot', next: [6], bends: [b(-10, -3950, 228, 30, 10, 40, 370, 20, 'slot'), b(-130, -4060, 226, 13, 3, 18, 368, 18), b(-225, -4230, 222, 12, 3, 16, 366, 18), b(-185, -4430, 219, 12, 3, 16, 360, 18), b(-235, -4610, 216, 13, 3, 18, 350, 18, undefined, 156, 3), b(-215, -4690, 156, 20, 5, 24, 340, 18), b(-120, -4840, 153, 18, 5, 26, 300, 18), b(0, -4990, 150, 34, 10, 60, 240, 19)] },
  { id: 'stairs', next: [6], bends: [b(-10, -3950, 228, 30, 10, 40, 370, 20, 'stairs'), b(140, -4070, 226, 26, 8, 50, 350, 18), b(225, -4220, 224, 28, 8, 50, 330, 18, undefined, 205, 6), b(235, -4360, 204, 28, 8, 50, 310, 18, undefined, 186, -6), b(190, -4520, 185, 28, 8, 50, 280, 18, undefined, 170, 7), b(120, -4720, 169, 30, 8, 50, 255, 18, undefined, 153, 5), b(60, -4860, 152, 30, 9, 55, 246, 18), b(0, -4990, 150, 34, 10, 60, 240, 19)] },
  { id: 'low', next: [], bends: [b(0, -4990, 150, 34, 10, 60, 240, 19, 'horse'), b(10, -5140, 149, 70, 10, 60, 200, 19), b(14, -5300, 149, 108, 8, 50, 180, 19, undefined, 22, 46), b(14, -5400, 22, 112, 14, 60, 170, 20), b(0, -5570, 21, 44, 10, 60, 90, 18, 'woods'), b(-80, -5740, 20, 26, 8, 60, 56, 17), b(-165, -5940, 18, 23, 7, 55, 50, 17), b(-130, -6160, 15, 23, 7, 55, 48, 17), b(-10, -6340, 12, 24, 7, 55, 46, 17), b(80, -6530, 9, 24, 8, 60, 42, 17), b(40, -6720, 5, 34, 12, 90, 26, 17), b(0, -6900, 2, 70, 20, 120, 14, 16, 'delta'), b(0, -7120, 0.5, 130, 30, 160, 8, 15), b(0, -7420, 0, 260, 50, 200, 4, 15), b(0, -7700, 0, 420, 60, 200, 3, 16)] },
];
export const GATE_Z = -7330, SEA_Z = -7000;

/** One step of the river itself. */
export interface Reach { x: number; z: number; /** Along it, and across it to the right. */ ux: number; uz: number; s: number; q: number; level: number; half: number; bank: number; run: number; rim: number; fly: number; zone: Zone; rock: THREE.Color; soil: THREE.Color }
export interface Fall { way: number; s: number; i: number; top: number; low: number; half: number; horn: number; at: Reach }
/** What is known of a place on the map. */
export interface Spot { d: number; half: number; level: number; bank: number; rim: number; run: number; way: number; i: number; g: number }

const PACE = 6, CELL = 60, GRID = 5, X0 = -720, Z0 = -8300, NX = 289, NZ = 1741, BIN = 32;
export type Sort = 'fir' | 'pine' | 'birch' | 'maple' | 'oak' | 'willow' | 'bush' | 'reed' | 'tuft' | 'snag';
export interface Plant { sort: Sort; x: number; y: number; z: number; h: number; yaw: number; lean: number; /** Which way it leans. */ to: number; hue: number; q: number; near: boolean }
export interface Stone { at: V3; r: number; q: number; kind: number }
/** Something long made of wood: a fallen trunk, or a tree bent right over the water. */
export interface Limb { points: V3[]; r: number[]; q: number; leafy: boolean }
/** A tree that comes down when somebody flies near. */
export interface Timber { foot: V3; h: number; /** Where it falls. */ to: V3; q: number; state: 'stands' | 'falls' | 'lies'; a: number; v: number; rest: number; rod: Rod; tip: V3 }
/** A rock that breaks loose from the rim. */
export interface Slide { from: V3; to: V3; r: number; q: number; t: number; state: 'waits' | 'falls' | 'gone'; at: V3; rod: Rod; wait: number }

export class Valley extends Route<Zone> {
  readonly rivers: Reach[][] = [];
  readonly falls: Fall[] = [];
  readonly plants: Plant[] = []; readonly stones: Stone[] = []; readonly limbs: Limb[] = []; readonly timbers: Timber[] = []; readonly slides: Slide[] = [];
  /** Arches and needles of rock, part of the ground. */
  readonly bars: Rod[] = [];
  private cells = new Map<number, Reach[][]>();
  private high = new Float32Array(NX * NZ).fill(NaN); private steep = new Float32Array(NX * NZ).fill(NaN); private wild = new Float32Array(NX * NZ);
  private bins = new Map<number, Rod[]>();
  private live: Rod[] = [];
  private cg = 0; private ck = 1; private cw = 0;

  constructor() {
    super();
    const ways: Way<Zone>[] = COURSE.map((c, way) => ({ id: c.id, next: c.next, open: true, stops: this.run(c.bends, way) }));
    this.lay(ways, 1);
    for (const [way, river] of this.rivers.entries()) { const w = this.ways[way], all = river[river.length - 1].s; for (const r of river) r.q = lerp(this.steps[w.from].q, this.steps[w.to].q, r.s / all); }
    const last = this.ways[6];
    this.length = this.steps.slice(last.from, last.to + 1).reduce((a, s) => (abs(s.at.z - GATE_Z) < abs(a.at.z - GATE_Z) ? s : a)).q;
    const rnd = seeded('down the river');
    this.carveRock(rnd);
    this.swing();
    this.boulders(rnd);
    this.clear();
    this.grow(rnd);
  }

  /** The river as a chain of steps, and the way over it: along the water, and steeply down where it falls. */
  private run(bends: Bend[], way: number): Stop<Zone>[] {
    const c = new THREE.CatmullRomCurve3(bends.map((p) => V(p.x, 0, p.z)), false, 'centripetal');
    c.arcLengthDivisions = 600;
    const long = c.getLength(), n = Math.round(long / PACE), river: Reach[] = [], y: number[] = [], last = bends.length - 1;
    let zone = bends[0].zone!;
    const falls: Fall[] = [], A = new THREE.Color(), B = new THREE.Color();
    for (let i = 0, was = 0; i <= n; i++) {
      const t = c.getUtoTmapping(i / n, 0) * last, k = min(last - 1, floor(t + 1e-6)), u = clamp(t - k, 0, 1), e = smoothstep(u, 0, 1), p = bends[k], o = bends[k + 1], at = c.getPointAt(i / n), on = c.getTangentAt(i / n);
      for (let j = was; j <= k; j++) zone = bends[j].zone ?? zone;
      let then = zone; // the colours change over the whole stretch before the next part
      then = o.zone ?? zone;
      const reach: Reach = { x: at.x, z: at.z, ux: on.x, uz: on.z, s: (i / n) * long, q: 0, level: lerp(p.below ?? p.level, o.level, u), half: lerp(p.half, o.half, e), bank: lerp(p.bank, o.bank, e), run: lerp(p.run, o.run, e), rim: lerp(p.rim, o.rim, e), fly: lerp(p.fly, o.fly, e), zone, rock: A.setHex(ZONES[zone].rock).lerp(B.setHex(ZONES[then].rock), e).clone(), soil: A.setHex(ZONES[zone].soil).lerp(B.setHex(ZONES[then].soil), e).clone() };
      if (k > was && p.below !== undefined) falls.push({ way, s: reach.s, i, top: p.level, low: p.below, half: p.half, horn: p.horn!, at: reach });
      was = k;
      river.push(reach);
    }
    this.rivers.push(river);
    this.falls.push(...falls);
    for (const r of river) {
      let h = r.level + r.fly;
      for (const f of falls) if (r.s >= f.s - 12) h = max(h, f.top + f.at.fly - (r.s - f.s + 12) * 1.12);
      y.push(h);
    }
    for (let k = 0; k < 6; k++) { const was = [...y]; for (let i = 1; i < y.length - 1; i++) y[i] = (was[i - 1] + 2 * was[i] + was[i + 1]) / 4; }
    const stops: Stop<Zone>[] = [];
    let told: Zone | undefined;
    const put = (i: number): void => { const r = river[i]; stops.push([r.x, y[i], r.z, clamp(r.half + r.bank * 0.5, 14.5, 32), 0.85, r.zone !== told ? (told = r.zone) : undefined]); };
    const m = Math.round(n / 5);
    for (let i = 0; i <= m; i++) put(Math.round((i / m) * n));
    return stops;
  }

  // -------------------------------------------------------------- the land

  /** All the reaches of each way that could be the nearest to something in this cell. */
  private cell(x: number, z: number): Reach[][] {
    const i = floor(x / CELL), j = floor(z / CELL), key = (i + 200) * 1000 + (j + 400);
    let c = this.cells.get(key);
    if (!c) {
      const cx = (i + 0.5) * CELL, cz = (j + 0.5) * CELL;
      c = this.rivers.map((river) => {
        let d = Infinity;
        for (let k = 0; k < river.length; k += 3) d = min(d, hypot(river[k].x - cx, river[k].z - cz));
        return river.filter((r) => hypot(r.x - cx, r.z - cz) < d + CELL * 1.5 + 14);
      });
      this.cells.set(key, c);
    }
    return c;
  }

  /** The height of the ground anywhere, worked out afresh, and how it lies to the river. */
  spot(x: number, z: number): Spot {
    const wx = x + lumps(x / 47, 0.5, z / 47) * 7, wz = z + lumps(x / 47 + 9, 3.5, z / 47) * 7, hills = lumps(x / 230, 7.5, z / 230) * 24 + lumps(x / 74, 1.5, z / 74) * 7, fine = lumps(x / 27, 5.5, z / 27), finer = lumps(x / 11, 2.5, z / 11);
    const out: Spot = { d: 1e9, half: 0, level: 0, bank: 0, rim: 0, run: 1, way: 0, i: 0, g: 1e9 };
    let close = 1e9;
    const each: [number, number][] = [];
    for (const [way, list] of this.cell(x, z).entries()) {
      let best = list[0], e = Infinity;
      for (const r of list) { const d = (r.x - wx) ** 2 + (r.z - wz) ** 2; if (d < e) { e = d; best = r; } }
      const river = this.rivers[way], i = Math.round(best.s / (river[1].s - river[0].s));
      // Between two steps; before the first and after the last one it is round the end.
      let o = (wx - best.x) * best.ux + (wz - best.z) * best.uz;
      const next = river[clamp(i + (o < 0 ? -1 : 1), 0, river.length - 1)], t = next === best ? 0 : clamp(abs(o) / PACE, 0, 1), m = (k: 'half' | 'bank' | 'run' | 'rim'): number => lerp(best[k], next[k], t);
      if (next !== best) o -= clamp(o, -PACE, PACE);
      let d = hypot(o, (wz - best.z) * best.ux - (wx - best.x) * best.uz);
      const half = m('half'), bank = m('bank'), run = m('run'), rim = m('rim'), s = best.s + t * PACE * (next.s < best.s ? -1 : 1);
      let level = t < 0.5 ? best.level : next.level;
      for (const f of this.falls) if (f.way === way && abs(s - f.s) < abs(f.horn) * 1.6 + 24) level = s < f.s + f.horn * min(1.5, (d / f.half) ** 2) + fine * 2.2 * smoothstep(d, f.half * 0.5, f.half * 1.2) ? f.top + max(0, f.s - s) * 0.002 : f.low;
      const wall = rim - level - 2, steep = clamp(wall / run / 2.2, 0, 1);
      d += smoothstep(d, half * 0.7, half + bank) * (fine * min(7, bank * 0.5 + run * 0.1) + finer * 1.6);
      const off = d - half;
      let g: number;
      if (off < 0) g = level - 0.7 - min(5, half * 0.16) * (1 - (d / half) ** 2);
      else if (off < bank) g = level - 0.7 + 2.9 * smoothstep(off, 0, bank);
      else {
        const u = clamp((off - bank) / run, 0, 1), n = max(3, Math.round(wall / 26)), k = u * n, stairs = (floor(k) + smoothstep(k % 1, 0.45, 1)) / n, beyond = max(0, off - bank - run), rough = clamp((rim - level) / 40, 0.08, 1);
        g = level + 2.2 + wall * lerp(smoothstep(u, 0, 1) * 0.6 + u * 0.4, u >= 1 ? 1 : stairs, steep) + min(beyond, 1400) * 0.045 * rough + hills * smoothstep(beyond, -run * 0.4, 110) * rough + fine * 1.2 * (1 - steep);
      }
      if (off < close) { close = off; out.d = d; out.half = half; out.level = level; out.bank = bank; out.rim = rim; out.run = run; out.way = way; out.i = i; }
      each.push([off, g]);
    }
    // Where two arms lie side by side the lower one cuts in; one far off says nothing about the land here.
    for (const [off, g] of each) out.g = min(out.g, g + smoothstep(off - close, 50, 330) * 700);
    // The coast: the sea is beyond it.
    out.g -= smoothstep(-z, 7450, 8000) * (out.g + 30);
    return out;
  }

  private node(i: number, j: number): number {
    const k = i * NZ + j;
    if (Number.isNaN(this.high[k])) { const s = this.spot(X0 + i * GRID, Z0 + j * GRID); this.high[k] = s.g; this.wild[k] = smoothstep(s.rim - s.level, 45, 100) * smoothstep(s.d - s.half, -2, 10); }
    return this.high[k];
  }
  private slant(i: number, j: number): number {
    const k = i * NZ + j;
    if (Number.isNaN(this.steep[k])) this.steep[k] = 1 / sqrt(1 + ((this.node(min(NX - 1, i + 1), j) - this.node(max(0, i - 1), j)) / (2 * GRID)) ** 2 + ((this.node(i, min(NZ - 1, j + 1)) - this.node(i, max(0, j - 1))) / (2 * GRID)) ** 2);
    return this.steep[k];
  }
  /** The height of the ground, quickly. */
  ground(x: number, z: number): number {
    const u = (x - X0) / GRID, v = (z - Z0) / GRID;
    if (u < 0 || v < 0 || u >= NX - 1 || v >= NZ - 1) return this.spot(x, z).g;
    const i = floor(u), j = floor(v), a = u - i, c = v - j, p = this.node(i, j), q = this.node(i, j + 1);
    const l = p + (q - p) * c, r0 = this.node(i + 1, j), r = r0 + (this.node(i + 1, j + 1) - r0) * c;
    return l + (r - l) * a;
  }
  /** The same with how steep and how rocky it is there. */
  private column(x: number, z: number): void {
    this.cg = this.ground(x, z);
    const i = clamp(Math.round((x - X0) / GRID), 1, NX - 2), j = clamp(Math.round((z - Z0) / GRID), 1, NZ - 2);
    this.ck = this.slant(i, j); this.cw = this.wild[i * NZ + j];
  }
  private rough(x: number, y: number, z: number): number { return this.cw * (lumps(x / 23, y / 15, z / 23) * 3.1 + lumps(x / 8.5 + 40, y / 6, z / 8.5) * 1.2); }
  private stone(v: number, x: number, y: number, z: number): number {
    for (const k of this.bars) { if (abs(z - k.a.z) > 130 || abs(x - k.a.x) > 130) continue; const w = -gap(k, x, y, z) + lumps(x / 9, y / 7, z / 9) * 1.3, h = max(7 - abs(v - w), 0) / 7; v = max(v, w) + h * h * 1.75; }
    return v;
  }
  /** Above zero in the ground: for cutting its surface. */
  solid(x: number, y: number, z: number): number {
    this.column(x, z);
    const v = (this.cg - y) * this.ck;
    return this.stone(abs(v) < 12 ? v + this.rough(x, y, z) : v, x, y, z);
  }
  /** Ground and rock: below zero in the open, and there about as far as it is to the nearest wall. */
  view(x: number, y: number, z: number): number {
    this.column(x, z);
    const { cg, ck, cw } = this;
    let v = (cg - y) * (y > cg ? 1 : ck);
    if (v < 0) for (const r of [4, 8, 13, 20]) { if (r >= -v) break; for (let a = 0; a < 8; a++) { const up = y - this.ground(x + RING[a][0] * r, z + RING[a][1] * r); v = max(v, -(up > 0 ? sqrt(r * r + up * up) : r)); } }
    this.cw = cw;
    return this.stone(abs(v) < 12 ? v + this.rough(x, y, z) * (v < -5 ? 0.5 : 1) : v, x, y, z);
  }
  at(x: number, y: number, z: number): number {
    let v = this.view(x, y, z);
    const bin = this.bins.get((floor(x / BIN) + 100) * 1000 + floor(z / BIN) + 500);
    if (bin) for (const k of bin) v = max(v, -gap(k, x, y, z));
    for (const k of this.live) v = max(v, -gap(k, x, y, z));
    return v;
  }
  /** One more thing to run into. */
  private stand(k: Rod): void {
    const r = max(k.r0, k.r1) + 13;
    for (let i = floor((min(k.a.x, k.b.x) - r) / BIN); i <= floor((max(k.a.x, k.b.x) + r) / BIN); i++) for (let j = floor((min(k.a.z, k.b.z) - r) / BIN); j <= floor((max(k.a.z, k.b.z) + r) / BIN); j++) { const key = (i + 100) * 1000 + j + 500, bin = this.bins.get(key); if (bin) bin.push(k); else this.bins.set(key, [k]); }
  }
  /** Where the water stands at a place, or nothing if that is dry land. */
  water(x: number, z: number): number | null { const s = this.spot(x, z); return z < SEA_Z - 300 && s.g < 0 ? 0 : s.d < s.half + 1.5 ? s.level : null; }

  // -------------------------------------------------------------- what stands in it

  /** A point over the river: so far along a way, so far to the right, so high over the water. */
  over(way: number, k: number, side: number, up: number): V3 { const r = this.reach(way, k); return V(r.x - r.uz * side, r.level + up, r.z + r.ux * side); }
  reach(way: number, k: number): Reach { const r = this.rivers[way]; return r[clamp(Math.round(k * (r.length - 1)), 0, r.length - 1)]; }

  private carveRock(rnd: () => number): void {
    const arch = (way: number, k: number, high: number, r: number, skew: number): void => {
      const c = this.reach(way, k), w = c.half + c.bank + c.run * 0.55, n = 5, p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * 2 - 1; return this.over(way, k, a * w, high * (1 - 0.34 * a * a) + skew * a).add(V(c.ux, 0, c.uz).multiplyScalar(skew * 0.5 * a)); });
      for (let i = 1; i <= n; i++) this.bars.push({ a: p[i - 1], b: p[i], r0: r * (1 + 0.5 * abs((i - 1) / n - 0.5)), r1: r * (1 + 0.5 * abs(i / n - 0.5)) });
    };
    for (const [k, h, r, skew] of [[0.36, 62, 9, 12], [0.47, 47, 7.5, -10], [0.57, 74, 11, 8], [0.68, 45, 7, 14], [0.8, 58, 9, -12], [0.91, 50, 8, 6]]) arch(3, k, h, r, skew);
    for (const [k, h, r] of [[0.3, 58, 6], [0.44, 44, 5], [0.58, 66, 7]]) arch(4, k, h, r, 5);
    arch(5, 0.28, 64, 9, 8);
    const needle = (way: number, k: number, side: number, h: number, r: number): void => { const a = this.over(way, k, side, -8); this.bars.push({ a, b: a.clone().add(V((rnd() - 0.5) * 9, h * 0.55, (rnd() - 0.5) * 9)), r0: r, r1: r * 0.55 }, { a: a.clone().add(V(0, h * 0.5, 0)), b: a.clone().add(V((rnd() - 0.5) * 10, h, (rnd() - 0.5) * 8)), r0: r * 0.62, r1: r * 0.42 }); };
    for (const [k, side, h, r] of [[0.415, 11, 54, 8], [0.52, -12, 64, 9], [0.63, 10, 40, 7], [0.74, -11, 60, 8.5], [0.86, 9, 46, 7.5]]) needle(3, k, side, h, r);
    for (const [k, side, h, r] of [[0.14, -30, 34, 9], [0.17, 34, 26, 10], [0.2, 4, 30, 8]]) needle(6, k * 0.5, side, h, r);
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

  /** Whether something keeps clear of the line through it all. */
  private keeps(k: Rod, far = 10.6): boolean {
    const x = (k.a.x + k.b.x) / 2, z = (k.a.z + k.b.z) / 2, r = k.a.distanceTo(k.b) / 2 + max(k.r0, k.r1) + far;
    for (const s of this.lineNear(x, z, r)) if (gap(k, s.safe.x, s.safe.y, s.safe.z) < far) return false;
    return true;
  }
  private rows = new Map<number, Step<Zone>[]>();
  private lineNear(x: number, z: number, r: number): Step<Zone>[] {
    if (!this.rows.size) for (const s of this.steps) { const j = floor(s.safe.z / 60), row = this.rows.get(j); if (row) row.push(s); else this.rows.set(j, [s]); }
    const out: Step<Zone>[] = [];
    for (let j = floor((z - r) / 60); j <= floor((z + r) / 60); j++) for (const s of this.rows.get(j) ?? []) if (abs(s.safe.x - x) < r) out.push(s);
    return out;
  }

  /** Crown and trunk of a plant as rods; the small ones are nothing to an aircraft. */
  private static rods(p: Plant): Rod[] {
    const a = V(p.x, p.y, p.z), up = V(sin(p.lean) * cos(p.to), cos(p.lean), sin(p.lean) * sin(p.to)), at = (k: number): V3 => a.clone().addScaledVector(up, p.h * k);
    if (p.sort === 'fir' || p.sort === 'pine') return [{ a: at(0.1), b: at(0.97), r0: p.h * (p.sort === 'fir' ? 0.13 : 0.11), r1: 0.3 }];
    if (p.sort === 'snag') return [{ a, b: at(0.95), r0: p.h * 0.03, r1: 0.3 }];
    if (p.sort === 'bush' || p.sort === 'reed' || p.sort === 'tuft') return [];
    const wide = p.sort === 'birch' ? 0.2 : p.sort === 'willow' ? 0.33 : 0.29;
    return [{ a, b: at(0.5), r0: p.h * 0.035, r1: p.h * 0.03 }, { a: at(p.sort === 'willow' ? 0.5 : 0.56), b: at(p.sort === 'birch' ? 0.8 : 0.7), r0: p.h * wide * 0.88, r1: p.h * wide * 0.8 }];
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
    const add = (c: Reach, off: number, side: number, along: number, low: boolean): void => {
      const d = c.half + off, x = c.x - c.uz * d * side + c.ux * along, z = c.z + c.ux * d * side + c.uz * along, s = this.spot(x, z), rise = s.g - s.level, e = s.d - s.half;
      if (e < 1.2 || rise < (low ? 0.3 : 1.3) || s.g < 0.6) return;
      const slope = hypot(this.ground(x + 4, z) - this.ground(x - 4, z), this.ground(x, z + 4) - this.ground(x, z - 4)) / 8;
      if (slope > (low ? 1.1 : 1.5)) return;
      const zone = this.rivers[s.way][s.i].zone, [sort, h] = low ? (rise < 1.6 && e < 7 && rnd() < (zone === 'delta' || zone === 'brush' || zone === 'lake' ? 0.8 : 0.25) ? ['reed', 2.4 + rnd() * 2.2] : rnd() < 0.3 ? ['bush', 1.6 + rnd() * 2.4] : ['tuft', 1.2 + rnd() * 1.3]) as [Sort, number] : pick(zone, e, rise);
      const small = sort === 'bush' || sort === 'tuft' || sort === 'reed';
      if (!low && !free(x, z, small ? 1.5 : h * (sort === 'fir' || sort === 'pine' ? 0.085 : 0.14))) return;
      const p: Plant = { sort, x, y: s.g - (small ? 0.15 : 0.5), z, h, yaw: rnd() * 6.28, lean: !small && e < 14 ? rnd() * 0.16 : rnd() * 0.03, to: Math.atan2(-c.ux * side, c.uz * side), hue: rnd(), q: c.q, near: e < 150 };
      if (!small) { const rods = Valley.rods(p); if (e < 60 && !rods.every((k) => this.keeps(k))) return; if (e < 170) rods.forEach((k) => this.stand(k)); }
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
      const c = this.reach(way, k), foot = this.over(way, k, side * (c.half + 5), 0), h = c.half * 2 + 14 + rnd() * 6, to = V(c.uz * side, 0, -c.ux * side).addScaledVector(V(c.ux, 0, c.uz), 0.25).normalize();
      foot.y = this.ground(foot.x, foot.z) - 0.4;
      const far = foot.clone().addScaledVector(to, h * 0.9), rest = Math.acos(clamp((max(this.ground(far.x, far.z), c.level) + 2.5 - foot.y) / h, -1, 1));
      this.timbers.push({ foot, h, to, q: c.q, state: 'stands', a: 0.02, v: 0, rest, rod: { a: foot, b: V(), r0: h * 0.1, r1: 0.4 }, tip: V() });
    }
    for (const [way, k, side] of [[3, 0.4, 1], [3, 0.49, -1], [3, 0.6, 1], [3, 0.66, -1], [3, 0.77, 1], [3, 0.88, -1], [4, 0.24, 1], [4, 0.36, -1], [4, 0.5, 1], [5, 0.2, -1], [5, 0.62, 1]]) {
      const c = this.reach(way, k), from = this.over(way, k, side * (c.half + c.bank + c.run * 0.9), (c.rim - c.level) * 0.84 + 6);
      const r = 4 + rnd() * 3.5;
      from.y = this.ground(from.x, from.z) + r * 0.55;
      this.slides.push({ from, to: this.over(way, k, side * (rnd() * 0.5 - 0.1) * c.half, -r), r, q: c.q, t: 0, state: 'waits', at: from.clone(), rod: { a: V(), b: V(), r0: r, r1: r }, wait: rnd() * 0.5 });
    }
    for (const t of this.timbers) this.pose(t);
  }

  private pose(t: Timber): void { t.tip.copy(t.foot).addScaledVector(t.to, sin(t.a) * t.h); t.tip.y += cos(t.a) * t.h; t.rod.b.copy(t.tip); }
  /** Let fall what is about to fall. `say` hears of it. */
  stir(dt: number, p: V3, fwd: V3, speed: number, say: (what: 'creak' | 'crash' | 'loose' | 'splash', at: V3) => void): void {
    this.live.length = 0;
    for (const t of this.timbers) {
      const d = hypot(t.foot.x - p.x, t.foot.z - p.z), toward = (t.foot.x - p.x) * fwd.x + (t.foot.z - p.z) * fwd.z;
      if (t.state === 'stands' && toward > 0 && d < 46 + speed * 1.9 && abs(t.foot.y - p.y) < 90) { t.state = 'falls'; say('creak', t.foot); }
      if (t.state === 'falls') {
        t.v += (0.1 + 0.85 * sin(t.a)) * dt; t.a += t.v * dt;
        if (t.a >= t.rest) { t.a = t.rest; t.state = 'lies'; say('crash', t.tip); }
        this.pose(t);
      }
      if (d < t.h + 60) this.live.push(t.rod);
    }
    for (const k of this.slides) {
      if (k.state === 'gone') continue;
      const d = hypot(k.to.x - p.x, k.to.z - p.z), toward = (k.to.x - p.x) * fwd.x + (k.to.z - p.z) * fwd.z;
      // It takes as long to come down as the aircraft takes to get there, or nearly so.
      const time = sqrt((2 * (k.from.y - k.to.y)) / 20);
      if (k.state === 'waits' && toward > 0 && d < speed * (time + 0.35 + k.wait) && p.y < k.from.y + 40) { k.state = 'falls'; say('loose', k.from); }
      if (k.state !== 'falls') continue;
      k.t += dt;
      const u = k.t / time;
      k.at.lerpVectors(k.from, k.to, min(1, u * 1.15)).setY(k.from.y - 10 * k.t * k.t);
      const floor_ = this.view(k.at.x, k.at.y, k.at.z);
      if (floor_ > 0 && k.at.y > k.to.y + 12) k.at.addScaledVector(V(k.to.x - k.from.x, 0, k.to.z - k.from.z).normalize(), floor_); // down the steps of the wall
      if (k.at.y < k.to.y + k.r * 0.5) { k.state = 'gone'; say('splash', k.at); continue; }
      k.rod.a.copy(k.at); k.rod.b.copy(k.at);
      if (k.at.distanceTo(p) < 90) this.live.push(k.rod);
    }
  }
}
const RING = Array.from({ length: 8 }, (_, a) => [cos((a * PI) / 4), sin((a * PI) / 4)]);
