import * as THREE from 'three';
import { seeded } from '../peace';
import { Route, type Step, type Stop, type Way } from './route';

/**
 * The shape of the sun, much smaller than life: a ball of fire with a way over it, down through a sunspot,
 * round its core and out at the back. What is solid is given as one field of numbers, below zero in the open:
 * the ball without its tunnels, and `Rod`s for everything that burns or flies about.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const { PI, sin, cos, max, min, abs, hypot } = Math;

export type Zone = 'space' | 'corona' | 'arches' | 'storm' | 'spot' | 'foam' | 'glow' | 'core' | 'comb' | 'river' | 'crust' | 'loops' | 'rocks' | 'out';
export const NAMES: Record<Zone, string> = {
  space: 'NINETY MILLION MILES OUT', corona: 'THE CORONA', arches: 'THE FIRE ARCHES', storm: 'THE FLARE STORM', spot: 'THE SUNSPOT', foam: 'THE BOILING ZONE', glow: 'THE RADIANT ZONE', core: 'THE CORE', comb: 'THE PILLARS OF FIRE', river: 'THE BURSTS', crust: 'UP TO THE SURFACE', loops: 'THE FAR SIDE', rocks: 'THE ROCKS', out: 'THE WAY HOME',
};
/** Middle and size of the sun, of its core, and of the hall round that. */
export const MID = V(0, 0, -3100), R = 1700, CORE = 150, HALL = 335;

/** Over the surface: so many degrees from the top towards us, so far to the right, so high. */
const over = (deg: number, x: number, alt: number): V3 => V(x / R, cos((deg * PI) / 180), sin((deg * PI) / 180)).normalize().multiplyScalar(R + alt).add(MID);
const stop = (p: V3, r: number, zone?: Zone): Stop<Zone> => [p.x, p.y, p.z, r, 1, zone];
const on = (deg: number, x: number, alt: number, r: number, zone?: Zone): Stop<Zone> => stop(over(deg, x, alt), r, zone);
/** Where the way goes in and comes out, and how wide the spots are there. */
export const MOUTHS = [over(-11.5, 0, 0), V(0, 8, -4800)], MOUTH = 150;
/** All the spots: where, and how wide. */
export const SPOTS: [V3, number][] = [[MOUTHS[0], 190], [MOUTHS[1], 190], [over(37, 210, 0), 120], [over(20, -20, 0), 90], [over(30, -330, 0), 150], [over(6, 420, 0), 170], [over(12, -470, 0), 130], [V(-420, 330, 0).setZ(-Math.sqrt(R * R - 420 * 420 - 330 * 330)).add(MID), 160]];

/** Down through the boiling zone in one wide turn to the left. */
const spiral = (): Stop<Zone>[] => Array.from({ length: 13 }, (_, i) => { const t = (i + 0.6) / 13, a = PI / 2 + 2 * PI * t, w = 245; return [-w + w * sin(a), lerp(1400, 262, t), lerp(-3590, -2850, t) + w * cos(a), (i < 2 ? 48 : 35) + 5 * sin(i * 2.1), 1, i === 0 ? 'foam' : i === 7 ? 'glow' : undefined] as Stop<Zone>; });
const WAYS: Way<Zone>[] = [
  { id: 'approach', next: [1, 2], stops: [[-10, 770, -560, 28, 1, 'space'], [34, 880, -860, 26], [-20, 1000, -1170, 26], [0, 1130, -1470, 26], on(46, 0, 110, 26, 'corona'), on(39, -46, 78, 24), on(33, 12, 74, 24)] },
  { id: 'arches', next: [3], stops: [on(33, 12, 74, 24, 'corona'), on(27, -120, 64, 22, 'arches'), on(20, -210, 58, 22), on(13, -215, 56, 22), on(6, -130, 62, 22), on(-1, 0, 86, 24)] },
  { id: 'storm', next: [3], stops: [on(33, 12, 74, 24, 'corona'), on(27, 130, 78, 25, 'storm'), on(20, 220, 70, 25), on(13, 225, 74, 25), on(6, 130, 76, 24), on(-1, 0, 86, 24)] },
  { id: 'down', next: [4, 5], stops: [on(-1, 0, 86, 24, 'spot'), on(-6, 0, 72, 30), on(-10, 0, 20, 46), on(-12.2, 0, -60, 50), on(-14.4, 0, -150, 50), on(-17, 0, -235, 48), ...spiral(), [0, 236, -2880, 36, 1, 'core']] },
  { id: 'comb', next: [6], stops: [[0, 236, -2880, 36, 1, 'core'], [-120, 190, -2950, 50], [-225, 70, -3060, 56], [-236, -30, -3160, 56], [-176, -80, -3290, 50], [-128, -90, -3410, 42, 1, 'comb'], [-210, -80, -3560, 42], [-320, -10, -3720, 42], [-300, 80, -3890, 42], [-180, 70, -4060, 40], [-60, 20, -4200, 36], [0, 0, -4330, 34]] },
  { id: 'river', next: [6], stops: [[0, 236, -2880, 36, 1, 'core'], [120, 190, -2950, 50], [228, 80, -3070, 56], [226, 10, -3190, 56], [170, 60, -3300, 50], [128, 100, -3410, 40, 1, 'river'], [210, 180, -3560, 38], [325, 120, -3720, 38], [300, -20, -3890, 38], [180, -60, -4060, 36], [60, -10, -4200, 36], [0, 0, -4330, 34]] },
  { id: 'home', next: [], stops: [[0, 0, -4330, 34, 1, 'crust'], [22, -14, -4480, 34], [0, 0, -4640, 38], [0, 8, -4780, 46], [0, 20, -4900, 34, 1, 'loops'], [34, 42, -5030, 24], [-34, 20, -5170, 24], [10, 56, -5320, 24], [-40, 90, -5490, 26, 1, 'rocks'], [40, 62, -5670, 26], [0, 100, -5860, 26], [-24, 92, -6030, 26, 1, 'out'], [0, 100, -6210, 24], [0, 104, -6390, 24], [0, 106, -6660, 24]] },
];
export const GATE_Z = -6390;

// ---------------------------------------------------------------- what burns and what flies about

/** A tapering rod with round ends, or a ball if both ends are one. */
export interface Rod { a: V3; b: V3; r0: number; r1: number }
const Q = V();
export function gap(k: Rod, x: number, y: number, z: number): number {
  const dx = k.b.x - k.a.x, dy = k.b.y - k.a.y, dz = k.b.z - k.a.z, l = dx * dx + dy * dy + dz * dz, t = l ? clamp(((x - k.a.x) * dx + (y - k.a.y) * dy + (z - k.a.z) * dz) / l, 0, 1) : 0;
  return hypot(x - k.a.x - dx * t, y - k.a.y - dy * t, z - k.a.z - dz * t) - k.r0 - (k.r1 - k.r0) * t;
}
/** Something that burns and stays: a line of points with a thickness at each. */
export interface Flame { points: V3[]; r: number[]; q: number; /** Out in the open, where it stands on the surface. */ outside: boolean; /** Too far off to run into. */ far?: boolean }
/** A jet of fire that comes out of the wall and goes again; `now` is how far out it is, `soon` whether it is about to. */
export interface Burst { a: V3; way: V3; long: number; r: number; every: number; phase: number; q: number; now: number; soon: number; rod: Rod; /** Right across the way: one has to wait for it, or go round. */ cross: boolean }
/** A rock on its way from one point to another and, once it is out of sight, again. */
export interface Rock { a: V3; b: V3; r: number; rate: number; phase: number; hot: boolean; q: number; at: V3; turn: V3; size: number; rod: Rod; kind: number; cross: boolean }

const CELL = 64;
interface Near { steps: Step<Zone>[]; rods: Rod[] }

export class Furnace extends Route<Zone> {
  readonly flames: Flame[] = []; readonly bursts: Burst[] = []; readonly rocks: Rock[] = [];
  private rods: Rod[] = [];
  private near = new Map<number, Near>();
  private live: Rod[] = [];
  /** While the way is laid, all that moves takes up all the room that it ever needs. */
  private laying = true;

  constructor() {
    super();
    this.lay(WAYS, 1);
    const out = this.ways[6];
    for (let i = out.from, d = Infinity; i <= out.to; i++) { const e = abs(this.steps[i].at.z - GATE_Z); if (e < d) { d = e; this.length = this.steps[i].q; } }
    this.fill(seeded('through the sun'));
    for (const b of this.bursts) if (!b.cross) this.rods.push({ a: b.a, b: b.a.clone().addScaledVector(b.way, b.long), r0: b.r, r1: b.r * 0.6 });
    for (const k of this.rocks) if (!k.cross) this.rods.push({ a: k.a, b: k.b, r0: k.r, r1: k.r });
    this.swing();
    this.clear();
    this.settle();
    this.rods.length = 0;
    for (const f of this.flames) if (!f.far) for (let i = 1; i < f.points.length; i++) this.rods.push({ a: f.points[i - 1], b: f.points[i], r0: f.r[i - 1], r1: f.r[i] });
    this.near.clear();
    this.laying = false;
  }

  /** How far a place is above the surface. */
  alt(p: V3): number { return p.distanceTo(MID) - R; }

  private around(x: number, y: number, z: number): Near {
    const i = Math.floor(x / CELL), j = Math.floor(y / CELL), k = Math.floor(z / CELL), key = ((i + 100) * 400 + (j + 100)) * 400 + (k + 300);
    let n = this.near.get(key);
    if (!n) {
      const cx = (i + 0.5) * CELL, cy = (j + 0.5) * CELL, cz = (k + 0.5) * CELL, e = CELL * 0.87;
      n = { steps: this.steps.filter((s) => s.at.distanceTo(Q.set(cx, cy, cz)) < s.r + e + 50 && s.at.distanceTo(MID) < R + 80), rods: this.rods.filter((q) => gap(q, cx, cy, cz) < e + 16) };
      this.near.set(key, n);
    }
    return n;
  }

  /** The bare sun with its tunnels and its core: below zero in the open. */
  shell(x: number, y: number, z: number): number { return max(this.walls(x, y, z), CORE - hypot(x - MID.x, y - MID.y, z - MID.z)); }
  /** The same without the core. */
  walls(x: number, y: number, z: number): number {
    const far = hypot(x - MID.x, y - MID.y, z - MID.z), out = R - far;
    if (out < -90) return max(out, -60);
    let way = 60;
    for (const s of this.around(x, y, z).steps) way = min(way, hypot(x - s.at.x, y - s.at.y, z - s.at.z) - s.r);
    way = min(way, far - HALL);
    const deep = clamp(out / 60, 0, 1);
    way += deep * (4.5 * sin(x / 21 + 1.3 * sin(z / 33)) * sin(y / 24 + 1) * sin(z / 19 + sin(x / 37)) + 2 * sin(x / 9 + 1) * sin(y / 10 + 2) * sin(z / 8.5));
    const k = 46, h = max(0, k - abs(way - out)) / k;
    return max(min(way, out) - h * h * k * 0.25, -60);
  }
  at(x: number, y: number, z: number): number {
    let v = this.shell(x, y, z);
    for (const q of this.around(x, y, z).rods) v = max(v, -gap(q, x, y, z));
    if (!this.laying) for (const q of this.live) v = max(v, -gap(q, x, y, z));
    return v;
  }
  /** The camera looks through fire, but not through walls. */
  view(x: number, y: number, z: number): number { return this.shell(x, y, z); }

  find(p: V3, last?: Step<Zone>): Step<Zone> {
    if (!last) return super.find(p);
    const way = this.ways[last.way], out = this.alt(p) > 6;
    let best = last, d = Infinity;
    for (const w of this.ways.keys()) if (w === last.way || way.next.includes(w) || this.ways[w].next.includes(last.way)) for (let i = this.ways[w].from; i <= this.ways[w].to; i++) {
      const s = this.steps[i], e = s.at.distanceToSquared(p);
      // Whoever is over the surface is not in the tunnel below it.
      if (e < d && abs(s.q - last.q) < 80 && (!out || this.alt(s.at) > -30)) { d = e; best = s; }
    }
    return best;
  }

  // -------------------------------------------------------------- where it all is

  private flame(points: V3[], r: number[], q: number, outside: boolean, far = false): void {
    this.flames.push({ points, r, q, outside, far });
    if (!far) for (let i = 1; i < points.length; i++) this.rods.push({ a: points[i - 1], b: points[i], r0: r[i - 1], r1: r[i] });
  }
  /** An arch of fire over the step `s`, standing on the surface, `wide` from one foot to the other. */
  private arch(s: Step<Zone>, wide: number, high: number, r: number, lean: number, aside = 0, far = false): void {
    const up = s.at.clone().sub(MID).normalize(), side = s.on.clone().cross(up).normalize(), foot = MID.clone().addScaledVector(up, R - 14).addScaledVector(side, aside), on = s.on.clone().addScaledVector(up, -s.on.dot(up)).normalize();
    const points: V3[] = [], rs: number[] = [];
    for (let i = 0; i <= 18; i++) { const a = (i / 18) * PI, c = cos(a), h = sin(a); points.push(foot.clone().addScaledVector(side, -c * wide * (1 + 0.12 * h)).addScaledVector(on, h * lean + 2.5 * sin(i * 1.1) * h).sub(MID).setLength(R - 14 + h * high + 1.5 * sin(i * 1.7) * h).add(MID)); rs.push(r * (1 + 1.1 * (1 - h) ** 3)); }
    this.flame(points, rs, s.q, true, far);
  }

  private fill(rnd: () => number): void {
    const { steps } = this, pick = (way: number, k: number): Step<Zone> => { const w = this.ways[way]; return steps[Math.round(lerp(w.from, w.to, k))]; }, first = (zone: Zone, way: number): number => { const w = this.ways[way]; for (let i = w.from; i <= w.to; i++) if (steps[i].zone === zone) return i; return w.from; };
    /** Any direction across the way at a step. */
    const across = (s: Step<Zone>, a: number): V3 => { const x = V(-s.on.z, 0, s.on.x).normalize(), y = s.on.clone().cross(x).normalize(); return x.multiplyScalar(cos(a)).addScaledVector(y, sin(a)); };
    const rock = (a: V3, b: V3, r: number, rate: number, q: number, hot = false, cross = false): void => { this.rocks.push({ cross, a, b, r, rate, phase: rnd(), hot, q, at: a.clone(), turn: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5), size: 1, rod: { a: V(), b: V(), r0: r, r1: r }, kind: Math.floor(rnd() * 4) }); };
    const burst = (a: V3, way: V3, long: number, r: number, every: number, phase: number, q: number, cross = false): void => { this.bursts.push({ cross, a, way: way.normalize(), long, r, every, phase, q, now: 0, soon: 0, rod: { a, b: a.clone(), r0: r, r1: r } }); };
    /** From the way across to the wall. */
    const wall = (s: Step<Zone>, dir: V3): number => { let d = 4; while (d < 150 && this.shell(s.at.x + dir.x * d, s.at.y + dir.y * d, s.at.z + dir.z * d) < 0) d += 2; return d; };

    // Rocks: some hang there, some drift across, and some come flying with a tail of fire.
    for (const [way, from, to, n] of [[0, 4, first('corona', 0), 30], [6, first('rocks', 6), first('out', 6) + 12, 30]] as const) for (let i = 0; i < n; i++) {
      const s = steps[Math.round(from + ((to - from) * (i + 0.5)) / n)], a = rnd() * 2 * PI, dir = across(s, a), r = 7 + rnd() ** 2 * 26;
      if (i % 3 === 0) { const cross = i % 2 === 0 && (way > 0 || i > 6), off = across(s, a + PI / 2).multiplyScalar((cross ? rnd() * 5 : 18 + r + rnd() * 16) * (rnd() < 0.5 ? 1 : -1)); rock(s.at.clone().add(off).addScaledVector(dir, -190), s.at.clone().add(off).addScaledVector(dir, 190), min(r, cross ? 11 : 15), 0.05 + rnd() * 0.05, s.q, false, cross); }
      else { const p = s.at.clone().addScaledVector(dir, r + 15 + rnd() * 70); rock(p, p, r, 0, s.q); }
    }
    for (const [way, from, to, n] of [[0, 10, first('corona', 0) + 8, 7], [6, first('loops', 6) + 14, first('out', 6) + 6, 7], [1, pick(1, 0.1).i, pick(1, 0.9).i, 4], [2, pick(2, 0.1).i, pick(2, 0.9).i, 7]] as const) for (let i = 0; i < n; i++) {
      // Nearly along the way, and towards us.
      const s = steps[Math.round(from + ((to - from) * (i + 0.5)) / n)], a = (way ? 0.3 + rnd() * 2.5 : rnd() * 6.28), dir = across(s, a), up = s.at.clone().sub(MID).normalize(), cross = i % 2 === 1, off = cross ? dir.multiplyScalar(rnd() * 4) : way === 0 || way === 6 ? dir.multiplyScalar(19 + rnd() * 14) : up.multiplyScalar(20 + rnd() * 12).addScaledVector(across(s, 0), (rnd() - 0.5) * 50), mid = s.at.clone().add(off), run = s.on.clone().multiplyScalar(-1).addScaledVector(across(s, rnd() * 6.28), 0.12).normalize();
      rock(mid.clone().addScaledVector(run, -420), mid.clone().addScaledVector(run, 260), 4 + rnd() * 3, 0.16 + rnd() * 0.08, s.q, true, cross);
    }

    // Arches to fly under, one behind the other, and great ones on the horizon.
    for (const [k, w, h, r, lean] of [[0.72, 64, 118, 8, 10], [0.86, 58, 104, 7, -12]]) this.arch(pick(0, k), w, h, r, lean);
    for (const [k, w, h, r, lean, aside] of [[0.14, 56, 104, 8, 14, 0], [0.24, 50, 94, 7, -10, 6], [0.35, 52, 96, 9, 12, -6], [0.44, 46, 90, 6, 20, 8], [0.53, 50, 88, 8, -16, 0], [0.62, 44, 90, 6, 6, -6], [0.7, 54, 98, 9, 18, 4], [0.8, 48, 92, 7, -14, 0], [0.9, 58, 110, 8, 8, 0]]) this.arch(pick(1, k), w, h, r, lean, aside);
    for (const [k, w, h, r] of [[0.3, 84, 150, 9], [0.66, 90, 156, 10]]) this.arch(pick(2, k), w, h, r, 12);
    this.arch(pick(3, 0.022), 60, 118, 8, 8);
    for (let i = 0; i < 11; i++) { const w = i % 3, s = pick(w, 0.45 + rnd() * 0.5), q = rnd() < 0.5 ? -1 : 1; this.arch(s, 90 + rnd() * 120, 170 + rnd() * 240, 8 + rnd() * 7, (rnd() - 0.5) * 160, q * (430 + rnd() * 420), true); }
    // Behind the sun they stand out from its side, one round the way after another.
    for (const [i, z] of [-4905, -4975, -5060, -5150, -5250].entries()) {
      const s = steps.slice(this.ways[6].from).reduce((a, b) => (abs(b.at.z - z + 44) < abs(a.at.z - z + 44) ? b : a)), turn = i * 0.9 + 0.3, x = V(cos(turn), sin(turn), 0), y = V(-sin(turn), cos(turn), 0).multiplyScalar(31), w = 46 + i * 3, points: V3[] = [], rs: number[] = [];
      for (let j = 0; j <= 20; j++) { const a = (j / 20) * PI, h = sin(a), foot = V(0, 8, -4788), off = -cos(a) * w; points.push(j === 0 || j === 20 ? foot.clone().addScaledVector(x, off * 2.6) : V(lerp(0, s.at.x, h), lerp(8, s.at.y, h), 0).addScaledVector(x, off * (1 + 1.6 * (1 - h) ** 2)).addScaledVector(y, h).setZ(lerp(-4788, z - 44, h ** 0.7))); rs.push(6.5 * (1 + 1.2 * (1 - h) ** 3)); }
      this.flame(points, rs, s.q, true);
    }

    // The flare storm: jets out of the surface beside the way, slanting over it.
    for (let i = 0; i < 20; i++) {
      const s = pick(2, 0.1 + (i / 20) * 0.84), up = s.at.clone().sub(MID).normalize(), side = s.on.clone().cross(up).normalize(), q = i % 2 ? 1 : -1, cross = i % 4 === 2, foot = MID.clone().addScaledVector(up, R - 8).addScaledVector(side, q * (cross ? 40 : 26 + (i % 3) * 16));
      burst(foot, cross ? s.at.clone().sub(foot) : up.clone().addScaledVector(side, -q * (i % 4 === 0 ? 0.3 : 0.04) + (rnd() - 0.5) * 0.16), 130 + rnd() * 130, cross ? 7 : 7 + rnd() * 5, 5 + rnd() * 2.5, rnd() * 7, s.q, cross);
    }
    for (const [way, a, b, n] of [[0, 0.68, 0.96, 6], [1, 0.1, 0.95, 8]] as const) for (let i = 0; i < n; i++) { const s = pick(way, lerp(a, b, (i + rnd() * 0.6) / n)), up = s.at.clone().sub(MID).normalize(), side = s.on.clone().cross(up).normalize(); burst(MID.clone().addScaledVector(up, R - 8).addScaledVector(side, (i % 2 ? 1 : -1) * (80 + rnd() * 50)), up.clone(), 160 + rnd() * 160, 9 + rnd() * 6, 6 + rnd() * 3, rnd() * 8, s.q); }

    // Inside: tongues of fire from the walls, pillars right across, and bursts.
    for (const w of [3, 4, 5, 6]) {
      let turn = rnd() * 6;
      for (let i = w === 3 ? first('foam', 3) - 12 : w === 6 ? this.ways[w].from : first(w === 4 ? 'comb' : 'river', w) - 4; i < this.ways[w].to - (w === 3 ? 14 : 4); i += w === 4 ? 6 : w === 5 ? 7 : 8) {
        const s = steps[i];
        if (this.alt(s.at) > -60 || s.at.distanceTo(MID) < HALL + 24) continue;
        turn += 1.1 + rnd() * 1.1;
        const dir = across(s, turn), d = wall(s, dir), foot = s.at.clone().addScaledVector(dir, d + 7);
        if (w === 4 && rnd() < 0.62) { // from wall to wall, beside the middle
          const off = across(s, turn + PI / 2).multiplyScalar((rnd() < 0.5 ? -1 : 1) * (15 + rnd() * 8)), e = wall(s, dir.clone().negate()), a = foot.clone().add(off), b = s.at.clone().add(off).addScaledVector(dir, -e - 8), list = Array.from({ length: 9 }, (_, j) => a.clone().lerp(b, j / 8).addScaledVector(s.on, 2.5 * sin(j * 1.3 + turn)));
          this.flame(list, list.map((_, j) => 3.4 + 5.5 * abs(j / 4 - 1) ** 3), s.q, false);
        } else if (rnd() < (w === 5 ? 0.6 : 0.24)) {
          const cross = this.bursts.length % 3 === 0;
          burst(foot, dir.clone().negate().addScaledVector(s.on, cross ? 0 : (rnd() - 0.5) * 0.5), d * (cross ? 1.35 : 0.75 + rnd() * 0.25), 5.5 + rnd() * (cross ? 0.5 : 2), 4.5 + rnd() * 2, rnd() * 6, s.q, cross);
        }
        else { const long = d * (0.45 + rnd() * 0.3), list = Array.from({ length: 7 }, (_, j) => foot.clone().addScaledVector(dir, (-j / 6) * (long + 7)).addScaledVector(s.on, sin(j * 0.9 + turn) * 2.5)); this.flame(list, list.map((_, j) => 9.5 * (1 - j / 6) ** 1.3 + 1.6), s.q, false); }
      }
    }
    // Rocks that have fallen in go round the core for ever; they are not in the way.
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI, p = V(cos(a) * 215, 150 * sin(a * 2 + 1), sin(a) * 215).add(MID); if (steps.some((s) => s.at.distanceTo(p) < 44)) continue; rock(p, p, 8 + rnd() * 9, 0, steps[this.ways[4].from].q); }
  }

  /** Whatever still stands too close to the line through it all gives way a little. */
  private settle(): void {
    const ease = (rods: () => Rod[], q: number, move: (by: V3) => void): void => {
      for (let n = 0; n < 12; n++) {
        let worst = -9, by: V3 | null = null;
        for (const s of this.steps) if (abs(s.q - q) < 260) for (const k of rods()) {
          const d = -gap(k, s.safe.x, s.safe.y, s.safe.z);
          if (d <= worst) continue;
          worst = d;
          const on = k.b.clone().sub(k.a), t = on.lengthSq() ? clamp(s.safe.clone().sub(k.a).dot(on) / on.lengthSq(), 0, 1) : 0;
          by = k.a.clone().addScaledVector(on, t).sub(s.safe).normalize().multiplyScalar(d + 9.5);
        }
        if (!by) return;
        move(by);
      }
    };
    for (const f of this.flames) if (!f.far) ease(() => f.points.slice(1).map((b, i) => ({ a: f.points[i], b, r0: f.r[i], r1: f.r[i + 1] })), f.q, (by) => f.points.forEach((p) => p.add(by)));
    for (const b of this.bursts) if (!b.cross) ease(() => [{ a: b.a, b: b.a.clone().addScaledVector(b.way, b.long), r0: b.r, r1: b.r * 0.6 }], b.q, (by) => b.a.add(by));
    for (const k of this.rocks) if (!k.cross) ease(() => [{ a: k.a, b: k.b, r0: k.r, r1: k.r }], k.q, (by) => { k.a.add(by); if (k.b !== k.a) k.b.add(by); k.at.copy(k.a); });
  }

  /** Put everything where it is at this moment. */
  stir(time: number, p: V3): void {
    this.live.length = 0;
    for (const b of this.bursts) {
      const t = (time + b.phase) % b.every;
      b.soon = smoothstep(t, 0, 1.3) * (1 - smoothstep(t, 1.3, 1.9));
      b.now = smoothstep(t, 1.4, 1.85) * (1 - smoothstep(t, 2.9, 3.6));
      if (b.now < 0.04 || b.a.distanceTo(p) > b.long + 90) continue;
      b.rod.b.copy(b.a).addScaledVector(b.way, b.long * b.now);
      b.rod.r0 = b.r * (0.4 + 0.6 * b.now); b.rod.r1 = b.rod.r0 * 0.5;
      this.live.push(b.rod);
    }
    for (const k of this.rocks) {
      const t = (time * k.rate + k.phase) % 1;
      if (k.rate) { k.at.lerpVectors(k.a, k.b, t); k.size = smoothstep(t, 0, 0.12) * (1 - smoothstep(t, 0.88, 1)); }
      if (k.at.distanceTo(p) > k.r + 90) continue;
      k.rod.a.copy(k.at); k.rod.b.copy(k.at);
      k.rod.r0 = k.rod.r1 = k.r * k.size * 0.93;
      this.live.push(k.rod);
    }
  }
}
