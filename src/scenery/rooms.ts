import * as THREE from 'three';
import { Route, type Step, type Way } from './route';
import type { Look } from './surfaces';

/**
 * A building that is flown through: `Room`s, which are boxes of air, and `Piece`s and `Mover`s, which stand
 * and move in them. What is drawn is made from these, and so is what the aircraft runs into. Everything is in
 * the building's own measure: x across, h up, and s along it, which is -z.
 */

const { clamp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

export type Coat = [Look, number];


/** A box of air with its walls: from and to in x, h and s, and how the walls, floor and ceiling look. */
export interface Room { id: string; zone: string; x0: number; x1: number; y0: number; y1: number; s0: number; s1: number; wall: Coat; floor: Coat; roof: Coat; /** Water that has run together in there, as a depth over the middle of the floor. */ wet?: number }
export const room = (id: string, zone: string, [x0, x1]: [number, number], [y0, y1]: [number, number], [s0, s1]: [number, number], wall: Coat, floor: Coat, roof: Coat, wet?: number): Room => ({ id, zone, x0, x1, y0, y1, s0, s1, wall, floor, roof, wet });

/** Something solid, or only to be looked at: a box, an upright or lying cylinder (`r1` is the far end), or a ball. Half sizes. */
export interface Piece { t: 'box' | 'cyl' | 'ball'; x: number; y: number; z: number; a: number; b: number; c: number; r1?: number; axis?: 'x' | 'y' | 'z'; yaw?: number; /** Leaning to the side, counter to the clock as one flies in. */ roll?: number; /** Leaning over; only for what is not solid. */ tip?: number; look: Look; color: number; ghost?: boolean }

/** From a point to the side of it; below zero inside. */
export function gapTo(q: Piece, x: number, y: number, z: number): number {
  let u = x - q.x, v = y - q.y, w = z - q.z;
  if (q.yaw) { const c = Math.cos(q.yaw), s = Math.sin(q.yaw), k = u; u = k * c - w * s; w = k * s + w * c; }
  if (q.roll) { const c = Math.cos(q.roll), s = Math.sin(q.roll), k = u; u = k * c + v * s; v = v * c - k * s; }
  if (q.t === 'box') {
    const a = Math.abs(u) - q.a, b = Math.abs(v) - q.b, c = Math.abs(w) - q.c, m = Math.max(a, b, c);
    return m <= 0 ? m : Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0));
  }
  if (q.t === 'ball') return (Math.hypot(u / q.a, v / q.b, w / q.c) - 1) * Math.min(q.a, q.b, q.c);
  if (q.axis === 'x') { const k = u; u = v; v = k; } else if (q.axis === 'z') { const k = w; w = v; v = k; }
  const k = clamp(v / q.b / 2 + 0.5, 0, 1), side = Math.hypot(u, w) - (q.a + ((q.r1 ?? q.a) - q.a) * k), end = Math.abs(v) - q.b;
  return Math.max(side, end) <= 0 ? Math.max(side, end) : Math.hypot(Math.max(side, 0), Math.max(end, 0));
}

/** Something that moves: its pieces are given from its own middle, and `set` puts it where it is now. */
export interface Mover {
  /** To and fro on a chain, sideways, up and down, once down, on the water, slowly up and down; round an upright axle, one that lies along and one that lies across, along `path`, and however `pose` has it. */
  kind: 'swing' | 'slide' | 'pump' | 'door' | 'float' | 'lift' | 'spin' | 'wheel' | 'roll' | 'ride' | 'track'; room: string; x: number; y: number; z: number; pieces: Piece[];
  /** How far it goes, how fast, and where in its round it begins. */
  far: number; rate: number; phase: number;
  /** How far its parts stick out from its middle, if that is a long way. */
  size: number;
  /** Where it is after so many seconds, and which way it faces. */
  path?: (time: number, at: V3) => number;
  /** All of where it is, for what turns over as well. */
  pose?: (time: number, now: THREE.Matrix4) => void;
  /** All the room that it may take up, for those who lay the way. */
  reach: Piece[];
  /** 0 until somebody comes near, for what waits. */
  t: number;
  now: THREE.Matrix4; back: THREE.Matrix4; group: THREE.Group | null;
}

/** A lamp: its light stays in its own room. */
export interface Lamp { x: number; y: number; z: number; r: number; g: number; b: number; far: number; room: string }
/** Where steam comes out, or water. */
export interface Vent { at: V3; dir: V3; room: string }
type Opt = Partial<Pick<Piece, 'yaw' | 'roll' | 'tip' | 'ghost' | 'axis' | 'r1'>>;
/** Puts things into rooms. Here `y` is where a thing stands, and `s` counts along the way in. */
export class Fitter {
  pieces: Piece[] = []; movers: Mover[] = []; lamps: Lamp[] = []; vents: Vent[] = [];
  private into: Piece[] | null = null;
  box(look: Look, color: number, x: number, y: number, s: number, w: number, h: number, d: number, o: Opt = {}): this { return this.put({ t: 'box', x, y: y + h / 2, z: -s, a: w / 2, b: h / 2, c: d / 2, look, color, ...o }); }
  cyl(look: Look, color: number, x: number, y: number, s: number, r: number, h: number, o: Opt = {}): this { return this.put({ t: 'cyl', x, y: o.axis && o.axis !== 'y' ? y : y + h / 2, z: -s, a: r, b: h / 2, c: r, look, color, ...o }); }
  ball(look: Look, color: number, x: number, y: number, s: number, a: number, b = a, c = a, o: Opt = {}): this { return this.put({ t: 'ball', x, y, z: -s, a, b, c, look, color, ...o }); }
  private put(p: Piece): this { (this.into ?? this.pieces).push(p); return this; }
  lamp(room: string, x: number, y: number, s: number, far: number, color = 0xffc27a, k = 1.5): this {
    const c = new THREE.Color(color);
    this.lamps.push({ x, y, z: -s, r: c.r * k, g: c.g * k, b: c.b * k, far, room });
    return this;
  }
  vent(room: string, x: number, y: number, s: number, dx: number, dy: number, ds: number): this { this.vents.push({ at: V(x, y, -s), dir: V(dx, dy, -ds), room }); return this; }
  /** What is put in by `make` moves together, around the point x, y, s. */
  move(kind: Mover['kind'], room: string, x: number, y: number, s: number, o: { far: number; rate?: number; phase?: number; size?: number; path?: Mover['path']; pose?: Mover['pose'] }, reach: Piece[], make: () => void): this {
    const pieces: Piece[] = (this.into = []);
    make();
    this.into = null;
    this.movers.push({ kind, room, x, y, z: -s, pieces, far: o.far, rate: o.rate ?? 1, phase: o.phase ?? 0, size: o.size ?? 0, path: o.path, pose: o.pose, reach, t: 0, now: new THREE.Matrix4(), back: new THREE.Matrix4(), group: null });
    return this;
  }
}
export const zoneBox = (x: number, y: number, s: number, w: number, h: number, d: number): Piece => ({ t: 'box', x, y: y + h / 2, z: -s, a: w / 2, b: h / 2, c: d / 2, look: 'plain', color: 0 });
export const zoneCyl = (x: number, y: number, s: number, r: number, h: number): Piece => ({ t: 'cyl', x, y: y + h / 2, z: -s, a: r, b: h / 2, c: r, look: 'plain', color: 0 });


// ---------------------------------------------------------------- the whole of it

const CELL = 32;
interface Near { rooms: Room[]; solids: Piece[]; big: Piece[] }
const M = V(), N = V();

export abstract class Building<Z extends string = string> extends Route<Z> {
  readonly pieces: Piece[]; readonly movers: Mover[]; readonly lamps: Lamp[]; readonly vents: Vent[];
  private level = new THREE.Matrix4();
  /** What hangs leans this way. */
  protected lean = 0;
  private near = new Map<number, Near>();
  /** The movers close by. */
  private live: Mover[] = [];
  /** While the way is being laid, all the room that the movers need counts as solid. */
  protected laying = true;
  private solid: Piece[];

  /** `tilt` is from the building's own measure to the world's. */
  constructor(readonly rooms: Room[], f: Fitter, readonly tilt = new THREE.Matrix4()) {
    super();
    this.level.copy(tilt).invert();
    this.pieces = f.pieces; this.movers = f.movers; this.lamps = f.lamps; this.vents = f.vents;
    this.solid = [...f.pieces.filter((p) => !p.ghost), ...f.movers.flatMap((m) => m.reach)];
  }

  /** Lay the way through it; the gate stands `gate` metres along, on the last stretch. */
  protected open(ways: Way<Z>[], gate: number): void {
    this.lay(ways, 1, (v) => v.applyMatrix4(this.tilt));
    const out = this.ways[this.ways.length - 1];
    for (let i = out.from, d = Infinity; i <= out.to; i++) { const s = this.steps[i], e = Math.abs(-this.local(s.at, M).z - gate); if (e < d && (i === out.from || s.at.z < this.steps[out.from].at.z)) { d = e; this.length = s.q; } }
    this.swing();
    this.clear();
    this.laying = false;
    this.solid = this.pieces.filter((p) => !p.ghost);
    this.near.clear();
  }

  /** From outside to its walls and roofs; below zero inside. */
  abstract hull(x: number, y: number, z: number): number;
  /** All the air there is besides the rooms: below zero in it. */
  protected beyond(x: number, y: number, z: number): number { return -this.hull(x, y, z); }

  /** From the world into the building. */
  local(p: V3, out: V3): V3 { return out.copy(p).applyMatrix4(this.level); }
  /** Out of the building into the world: x, height, metres along. */
  world(x: number, h: number, s: number, out = V()): V3 { return out.set(x, h, -s).applyMatrix4(this.tilt); }

  private around(x: number, y: number, z: number): Near {
    const i = Math.floor(x / CELL), j = Math.floor(y / CELL), k = Math.floor(z / CELL), key = ((i + 64) * 256 + (j + 64)) * 1024 + (k + 512);
    let n = this.near.get(key);
    if (!n) {
      const cx = (i + 0.5) * CELL, cy = (j + 0.5) * CELL, cz = (k + 0.5) * CELL, e = CELL / 2 + 16;
      const solids = this.solid.filter((p) => gapTo(p, cx, cy, cz) < e * 1.74);
      n = {
        rooms: this.rooms.filter((r) => r.x0 < cx + e && r.x1 > cx - e && r.y0 < cy + e && r.y1 > cy - e && -r.s1 < cz + e && -r.s0 > cz - e),
        solids, big: solids.filter((p) => Math.min(p.a, p.b, p.c) > 2.4),
      };
      this.near.set(key, n);
    }
    return n;
  }

  /** The bare building without what stands in it, in its own measure: below zero in the air. */
  shell(x: number, y: number, z: number, rooms: readonly Room[] = this.rooms): number {
    let v = 40;
    for (const r of rooms) v = Math.min(v, Math.max(r.x0 - x, x - r.x1, r.y0 - y, y - r.y1, -r.s1 - z, z + r.s0));
    return Math.min(v, this.beyond(x, y, z));
  }
  private field(p: V3, big: boolean): number {
    const { x, y, z } = this.local(p, M), n = this.around(x, y, z);
    let v = this.shell(x, y, z, n.rooms);
    for (const q of big ? n.big : n.solids) v = Math.max(v, -gapTo(q, x, y, z));
    if (big || this.laying) return v;
    for (const m of this.live) {
      N.set(x, y, z).applyMatrix4(m.back);
      for (const q of m.pieces) if (!q.ghost) v = Math.max(v, -gapTo(q, N.x, N.y, N.z));
    }
    return v;
  }
  at(x: number, y: number, z: number): number { return this.field(P.set(x, y, z), false); }
  view(x: number, y: number, z: number): number { return this.field(P.set(x, y, z), true); }

  /** The room that a place lies in. */
  within(x: number, y: number, z: number): Room | null {
    let best: Room | null = null, d = 0.5;
    for (const r of this.rooms) { const v = Math.max(r.x0 - x, x - r.x1, r.y0 - y, y - r.y1, -r.s1 - z, z + r.s0); if (v < d) { d = v; best = r; } }
    return best;
  }

  /** Put everything where it is at this moment; `p` is where the aircraft is. */
  stir(time: number, dt: number, p: V3): void {
    this.live.length = 0;
    const q = this.local(p, M).clone();
    for (const m of this.movers) {
      const d = Math.hypot(m.x - q.x, m.y - q.y, m.z - q.z);
      if (d > 420 + m.size) continue;
      if (m.pose) {
        m.pose(time * m.rate + m.phase, m.now);
        m.back.copy(m.now).invert();
        if (M.setFromMatrixPosition(m.now).distanceTo(q) < 130) this.live.push(m);
        continue;
      }
      const w = Math.sin(time * m.rate * 2 + m.phase);
      E.set(0, 0, 0);
      M.set(m.x, m.y, m.z);
      if (m.kind === 'swing') E.set(w * m.far * 0.4, 0, Math.cos(time * m.rate * 2 + m.phase) * m.far + this.lean);
      else if (m.kind === 'slide') M.x += w * m.far;
      else if (m.kind === 'pump') M.y += w * m.far;
      else if (m.kind === 'lift') M.y += (1 - Math.cos(time * m.rate * 2)) * m.far;
      else if (m.kind === 'door') {
        if (d < 190) m.t = Math.min(1, m.t + dt * m.rate);
        M.y -= m.far * smoothstep(m.t, 0, 1) - 0.5;
      } else if (m.kind === 'spin') E.y = m.phase + time * m.rate;
      else if (m.kind === 'wheel') E.z = m.phase + time * m.rate;
      else if (m.kind === 'roll') E.x = m.phase + time * m.rate;
      else if (m.kind === 'ride') E.y = m.path!(time * m.rate + m.phase, M);
      else this.float(m, time, w, M, E);
      m.now.makeRotationFromEuler(E).setPosition(M);
      m.back.copy(m.now).invert();
      if (d < 130 + m.size) this.live.push(m);
    }
  }

  /** Put something that swims where the water has it; `w` goes to and fro between -1 and 1. */
  protected float(_m: Mover, _time: number, _w: number, _at: V3, _turn: THREE.Euler): void { /* no water here */ }

  /** Near where one was: through a wall there may be another room, much further on. */
  find(p: V3, last?: Step<Z>): Step<Z> {
    if (!last) return super.find(p);
    const way = this.ways[last.way], ok = (w: number): boolean => w === last.way || way.next.includes(w) || this.ways[w].next.includes(last.way);
    let best = last, d = Infinity;
    for (const w of this.ways.keys()) if (ok(w)) for (let i = this.ways[w].from; i <= this.ways[w].to; i++) {
      const s = this.steps[i], e = s.at.distanceToSquared(p);
      if (e < d && Math.abs(s.q - last.q) < 80) { d = e; best = s; }
    }
    return best;
  }
}
const P = V(), E = new THREE.Euler();
