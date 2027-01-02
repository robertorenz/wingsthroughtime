import * as THREE from 'three';
import { gap, type Rod } from './furnace';
import { lumps } from './hollow';
import { Route, type Step, type Stop, type Way } from './route';

/**
 * Open country that is worked out from a line: a river, or the way down a mountain. The line has a width, a level
 * and sides, and the land follows from how far off the line it is. The walls of canyons and the falls, where the
 * level drops at once, come from the same figures, and so does all that one can run into.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const { PI, abs, cos, floor, hypot, max, min, sin, sqrt } = Math;

/** A point of the line: half its width, its shore, how far the sides take to climb up to the `rim`, how high one flies over it. */
export interface Bend<Z extends string = string> { x: number; z: number; level: number; half: number; bank: number; run: number; rim: number; fly: number; zone?: Z; /** A fall: the level at its foot, and how far its middle is worn back. */ below?: number; horn?: number; /** A cave from here to the next point that has one: half its width. */ roof?: number }
export const bend = <Z extends string>(x: number, z: number, level: number, half: number, bank: number, run: number, rim: number, fly: number, zone?: Z, below?: number, horn = 0): Bend<Z> => ({ x, z, level, half, bank, run, rim, fly, zone, below, horn });

/** One step of the line itself. */
export interface Reach<Z extends string = string> { x: number; z: number; /** Along it, and across it to the right. */ ux: number; uz: number; s: number; q: number; level: number; half: number; bank: number; run: number; rim: number; fly: number; zone: Z; rock: THREE.Color; soil: THREE.Color; roof: number }
export interface Fall { way: number; s: number; i: number; top: number; low: number; half: number; horn: number; at: Reach }
/** What is known of a place on the map. */
export interface Spot { d: number; half: number; level: number; bank: number; rim: number; run: number; way: number; i: number; g: number }

export const PACE = 6, CELL = 60, GRID = 5, X0 = -720, Z0 = -8300, NX = 289, NZ = 1741, BIN = 32;
/** A tree that comes down when somebody flies near. */
export interface Timber { foot: V3; h: number; /** Where it falls. */ to: V3; q: number; state: 'stands' | 'falls' | 'lies'; a: number; v: number; rest: number; rod: Rod; tip: V3 }
/** A rock that breaks loose from the rim. */
export interface Slide { from: V3; to: V3; r: number; q: number; t: number; state: 'waits' | 'falls' | 'gone'; at: V3; rod: Rod; wait: number }

/** What a part of it is called, and the colour of its rock and of its soil. */
export interface Part { name: string; rock: number; soil: number }
export interface Course<Z extends string> { id: string; next: number[]; bends: Bend<Z>[] }

export abstract class Country<Z extends string = string> extends Route<Z> {
  readonly rivers: Reach<Z>[][] = [];
  readonly falls: Fall[] = [];
  readonly timbers: Timber[] = []; readonly slides: Slide[] = [];
  /** Arches and needles of rock, part of the ground. */
  readonly bars: Rod[] = [];
  private cells = new Map<number, Reach<Z>[][]>();
  private high = new Float32Array(NX * NZ).fill(NaN); private steep = new Float32Array(NX * NZ).fill(NaN); private wild = new Float32Array(NX * NZ);
  private bins = new Map<number, Rod[]>();
  protected live: Rod[] = [];
  private cg = 0; private ck = 1; private cw = 0;

  /** The gate stands where the last way passes `gate`, a z. */
  constructor(course: Course<Z>[], private parts: Record<Z, Part>, gate: number) {
    super();
    const ways: Way<Z>[] = course.map((c, way) => ({ id: c.id, next: c.next, open: true, stops: this.run(c.bends, way) }));
    this.lay(ways, 1);
    for (const [way, river] of this.rivers.entries()) { const w = this.ways[way], all = river[river.length - 1].s; for (const r of river) r.q = lerp(this.steps[w.from].q, this.steps[w.to].q, r.s / all); }
    const last = this.ways[this.ways.length - 1];
    this.length = this.steps.slice(last.from, last.to + 1).reduce((a, s) => (abs(s.at.z - gate) < abs(a.at.z - gate) ? s : a)).q;
  }

  /** What the land adds `away` from the line, and where the coast is: for each to say. */
  protected shape(g: number, _away: number, _x: number, _z: number): number { return g; }
  /** What is hollow under the ground: gives the figure for a place, or less than that where it is open. */
  protected hollow(v: number, _x: number, _y: number, _z: number): number { return v; }

  /** The river as a chain of steps, and the way over it: along the water, and steeply down where it falls. */
  private run(bends: Bend<Z>[], way: number): Stop<Z>[] {
    const c = new THREE.CatmullRomCurve3(bends.map((p) => V(p.x, 0, p.z)), false, 'centripetal');
    c.arcLengthDivisions = 600;
    const long = c.getLength(), n = Math.round(long / PACE), river: Reach<Z>[] = [], y: number[] = [], last = bends.length - 1;
    let zone = bends[0].zone!;
    const falls: Fall[] = [], A = new THREE.Color(), B = new THREE.Color();
    for (let i = 0, was = 0; i <= n; i++) {
      const t = c.getUtoTmapping(i / n, 0) * last, k = min(last - 1, floor(t + 1e-6)), u = clamp(t - k, 0, 1), e = smoothstep(u, 0, 1), p = bends[k], o = bends[k + 1], at = c.getPointAt(i / n), on = c.getTangentAt(i / n);
      for (let j = was; j <= k; j++) zone = bends[j].zone ?? zone;
      let then = zone; // the colours change over the whole stretch before the next part
      then = o.zone ?? zone;
      const reach: Reach<Z> = { x: at.x, z: at.z, ux: on.x, uz: on.z, s: (i / n) * long, q: 0, level: lerp(p.below ?? p.level, o.level, u), half: lerp(p.half, o.half, e), bank: lerp(p.bank, o.bank, e), run: lerp(p.run, o.run, e), rim: lerp(p.rim, o.rim, e), fly: lerp(p.fly, o.fly, e), zone, rock: A.setHex(this.parts[zone].rock).lerp(B.setHex(this.parts[then].rock), e).clone(), soil: A.setHex(this.parts[zone].soil).lerp(B.setHex(this.parts[then].soil), e).clone(), roof: p.roof && o.roof ? lerp(p.roof, o.roof, e) : 0 };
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
    const stops: Stop<Z>[] = [];
    let told: Z | undefined;
    const put = (i: number): void => { const r = river[i]; stops.push([r.x, y[i], r.z, clamp(r.half + r.bank * 0.5, 14.5, 32), 0.85, r.zone !== told ? (told = r.zone) : undefined]); };
    const m = Math.round(n / 5);
    for (let i = 0; i <= m; i++) put(Math.round((i / m) * n));
    return stops;
  }

  // -------------------------------------------------------------- the land

  /** All the reaches of each way that could be the nearest to something in this cell. */
  private cell(x: number, z: number): Reach<Z>[][] {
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
      if (best.roof) g = level + 2.2 + wall + hills * 0.5 + fine * 1.2; // the roof of a cave
      each.push([off, g]);
    }
    // Where two arms lie side by side the lower one cuts in; one far off says nothing about the land here.
    for (const [off, g] of each) out.g = min(out.g, g + smoothstep(off - close, 50, 330) * 700 + max(0, off - close - 330) * 6);
    out.g = this.shape(out.g, close, x, z);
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
    return this.stone(this.hollow(abs(v) < 12 ? v + this.rough(x, y, z) : v, x, y, z), x, y, z);
  }
  /** Ground and rock: below zero in the open, and there about as far as it is to the nearest wall. */
  view(x: number, y: number, z: number): number {
    this.column(x, z);
    const { cg, ck, cw } = this;
    let v = (cg - y) * (y > cg ? 1 : ck);
    if (v < 0) for (const r of [4, 8, 13, 20]) { if (r >= -v) break; for (let a = 0; a < 8; a++) { const up = y - this.ground(x + RING[a][0] * r, z + RING[a][1] * r); v = max(v, -(up > 0 ? sqrt(r * r + up * up) : r)); } }
    this.cw = cw;
    return this.stone(this.hollow(abs(v) < 12 ? v + this.rough(x, y, z) * (v < -5 ? 0.5 : 1) : v, x, y, z), x, y, z);
  }
  at(x: number, y: number, z: number): number {
    let v = this.view(x, y, z);
    const bin = this.bins.get((floor(x / BIN) + 100) * 1000 + floor(z / BIN) + 500);
    if (bin) for (const k of bin) v = max(v, -gap(k, x, y, z));
    for (const k of this.live) v = max(v, -gap(k, x, y, z));
    return v;
  }
  /** One more thing to run into. */
  protected stand(k: Rod): void {
    const r = max(k.r0, k.r1) + 13;
    for (let i = floor((min(k.a.x, k.b.x) - r) / BIN); i <= floor((max(k.a.x, k.b.x) + r) / BIN); i++) for (let j = floor((min(k.a.z, k.b.z) - r) / BIN); j <= floor((max(k.a.z, k.b.z) + r) / BIN); j++) { const key = (i + 100) * 1000 + j + 500, bin = this.bins.get(key); if (bin) bin.push(k); else this.bins.set(key, [k]); }
  }

  /** A point over the river: so far along a way, so far to the right, so high over the water. */
  over(way: number, k: number, side: number, up: number): V3 { const r = this.reach(way, k); return V(r.x - r.uz * side, r.level + up, r.z + r.ux * side); }
  reach(way: number, k: number): Reach<Z> { const r = this.rivers[way]; return r[clamp(Math.round(k * (r.length - 1)), 0, r.length - 1)]; }

  /** An arch of rock across the line, or a needle that stands beside it. */
  protected arch(way: number, k: number, high: number, r: number, skew: number): void {
    const c = this.reach(way, k), w = c.half + c.bank + c.run * 0.55, n = 5, p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * 2 - 1; return this.over(way, k, a * w, high * (1 - 0.34 * a * a) + skew * a).add(V(c.ux, 0, c.uz).multiplyScalar(skew * 0.5 * a)); });
    for (let i = 1; i <= n; i++) this.bars.push({ a: p[i - 1], b: p[i], r0: r * (1 + 0.5 * abs((i - 1) / n - 0.5)), r1: r * (1 + 0.5 * abs(i / n - 0.5)) });
  }
  protected needle(rnd: () => number, way: number, k: number, side: number, h: number, r: number): void { const a = this.over(way, k, side, -8); this.bars.push({ a, b: a.clone().add(V((rnd() - 0.5) * 9, h * 0.55, (rnd() - 0.5) * 9)), r0: r, r1: r * 0.55 }, { a: a.clone().add(V(0, h * 0.5, 0)), b: a.clone().add(V((rnd() - 0.5) * 10, h, (rnd() - 0.5) * 8)), r0: r * 0.62, r1: r * 0.42 }); }

  /** Whether something keeps clear of the line through it all. */
  protected keeps(k: Rod, far = 10.6): boolean {
    const x = (k.a.x + k.b.x) / 2, z = (k.a.z + k.b.z) / 2, r = k.a.distanceTo(k.b) / 2 + max(k.r0, k.r1) + far;
    for (const s of this.lineNear(x, z, r)) if (gap(k, s.safe.x, s.safe.y, s.safe.z) < far) return false;
    return true;
  }
  private rows = new Map<number, Step<Z>[]>();
  private lineNear(x: number, z: number, r: number): Step<Z>[] {
    if (!this.rows.size) for (const s of this.steps) { const j = floor(s.safe.z / 60), row = this.rows.get(j); if (row) row.push(s); else this.rows.set(j, [s]); }
    const out: Step<Z>[] = [];
    for (let j = floor((z - r) / 60); j <= floor((z + r) / 60); j++) for (const s of this.rows.get(j) ?? []) if (abs(s.safe.x - x) < r) out.push(s);
    return out;
  }

  /** Something tall beside the line that comes down across it, `thick` times as thick as it is high. */
  protected topple(way: number, k: number, side: number, h: number, thick = 0.1, tip = 0.4): Timber {
    const c = this.reach(way, k), foot = this.over(way, k, side * (c.half + 5), 0), to = V(c.uz * side, 0, -c.ux * side).addScaledVector(V(c.ux, 0, c.uz), 0.25).normalize();
    foot.y = this.ground(foot.x, foot.z) - 0.4;
    const far = foot.clone().addScaledVector(to, h * 0.9), rest = Math.acos(clamp((max(this.ground(far.x, far.z), c.level) + 2.5 - foot.y) / h, -1, 1)), t: Timber = { foot, h, to, q: c.q, state: 'stands', a: 0.02, v: 0, rest, rod: { a: foot, b: V(), r0: h * thick, r1: tip }, tip: V() };
    this.timbers.push(t);
    this.pose(t);
    return t;
  }
  /** Something that breaks loose as one comes near. */
  protected loosen(from: V3, to: V3, r: number, q: number, wait: number): Slide {
    const s: Slide = { from, to, r, q, t: 0, state: 'waits', at: from.clone(), rod: { a: V(), b: V(), r0: r, r1: r }, wait };
    this.slides.push(s);
    return s;
  }

  protected pose(t: Timber): void { t.tip.copy(t.foot).addScaledVector(t.to, sin(t.a) * t.h); t.tip.y += cos(t.a) * t.h; t.rod.b.copy(t.tip); }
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
