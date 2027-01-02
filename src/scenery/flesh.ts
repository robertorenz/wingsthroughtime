import * as THREE from 'three';
import type { Lamp, Piece } from './rooms';
import { LOOK, Skin, type Look } from './surfaces';

/**
 * Bodies without corners. A body is a handful of rods and eggs that melt into one another: a field of numbers
 * that is below zero inside it. What is seen is cut from that field, and the aircraft runs into the same field.
 * Measures are in metres as they are in life, with the nose towards -z and the feet on y = 0.
 */

const { clamp } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
export type Spot = [x: number, y: number, z: number];

interface Lump {
  /** On both sides: only x above zero is given. */
  both: boolean;
  x: number; y: number; z: number;
  /** A rod from there along d, from radius r to r + dr, pressed flat across by `flat`; or an egg of half sizes a, b, c. */
  rod: boolean; dx: number; dy: number; dz: number; long: number; r: number; dr: number; flat: number;
  a: number; b: number; c: number; cos: number; sin: number;
  /** How far it melts into the rest, its colour in the palette, and its surface. */
  melt: number; dye: number; look: number;
}

export class Flesh {
  private list: Lump[] = [];
  private dye = 0; private look: number = LOOK.hide; private melt = 0.05;
  /** Fleece and leaves: how deep the folds are, and how many go to a metre. */
  folds = 0; fine = 1;
  lo = V(Infinity, Infinity, Infinity); hi = V(-Infinity, -Infinity, -Infinity);

  /** What comes next has this colour and surface, and melts in this far. */
  as(dye: number, look: Look, melt = this.melt): this { this.dye = dye; this.look = LOOK[look]; this.melt = melt; return this; }
  fold(deep: number, fine: number): this { this.folds = deep; this.fine = fine; return this; }
  private put(q: Partial<Lump> & { x: number; y: number; z: number }, reach: [Spot, number, number, number][]): this {
    this.list.push({ both: false, rod: false, dx: 0, dy: 0, dz: 0, long: 1, r: 0, dr: 0, flat: 1, a: 1, b: 1, c: 1, cos: 1, sin: 0, melt: this.melt, dye: this.dye, look: this.look, ...q });
    for (const [[x, y, z], a, b, c] of reach) for (const s of q.both ? [1, -1] : [1]) { this.lo.min(V(x * s - a, y - b, z - c)); this.hi.max(V(x * s + a, y + b, z + c)); }
    return this;
  }
  /** Rods from point to point, each from one radius to the next. */
  rod(points: [...Spot, number][], flat = 1, both = false): this {
    for (let i = 1; i < points.length; i++) {
      const [x, y, z, r] = points[i - 1], [p, q, s, t] = points[i], dx = (p - x) / flat, dy = q - y, dz = s - z;
      this.put({ both, rod: true, x, y, z, dx, dy, dz, long: dx * dx + dy * dy + dz * dz || 1, r, dr: t - r, flat }, [[[x, y, z], r, r, r], [[p, q, s], t, t, t]]);
    }
    return this;
  }
  rods(points: [...Spot, number][], flat = 1): this { return this.rod(points, flat, true); }
  /** An egg, with its nose turned up by `tip`. */
  egg(x: number, y: number, z: number, a: number, b: number, c: number, tip = 0, both = false): this {
    const m = tip ? Math.max(b, c) : 0;
    return this.put({ both, x, y, z, a, b, c, cos: Math.cos(tip), sin: Math.sin(tip) }, [[[x, y, z], a, m || b, m || c]]);
  }
  eggs(x: number, y: number, z: number, a: number, b: number, c: number, tip = 0): this { return this.egg(x, y, z, a, b, c, tip, true); }

  private one(q: Lump, x: number, y: number, z: number): number {
    const u = (q.both ? Math.abs(x) : x) - q.x, v = y - q.y, w = z - q.z;
    if (q.rod) {
      const e = u / q.flat, t = clamp((e * q.dx + v * q.dy + w * q.dz) / q.long, 0, 1);
      return (Math.hypot(e - q.dx * t, v - q.dy * t, w - q.dz * t) - q.r - q.dr * t) * Math.min(1, q.flat);
    }
    const b = (v * q.cos + w * q.sin) / q.b, c = (w * q.cos - v * q.sin) / q.c, a = u / q.a, far = Math.hypot(a, b, c);
    return far < 1e-4 ? -Math.min(q.a, q.b, q.c) : (far * (far - 1)) / Math.hypot(a / q.a, b / q.b, c / q.c);
  }
  at(x: number, y: number, z: number): number {
    let d = 1e3;
    for (const q of this.list) {
      const e = this.one(q, x, y, z), h = Math.max(0, q.melt - Math.abs(d - e)) / q.melt;
      d = Math.min(d, e) - h * h * q.melt * 0.25;
    }
    if (this.folds && d < this.folds * 4) { const f = this.fine; d -= this.folds * (Math.sin(x * f + Math.sin(z * f * 0.7)) * Math.sin(y * f + Math.sin(x * f * 0.8)) * Math.sin(z * f + Math.sin(y * f * 0.6)) + 0.5 * Math.sin(x * f * 2.1 + 1) * Math.sin(y * f * 1.9 + 2) * Math.sin(z * f * 2.3)); }
    return d;
  }
  /** How much of each colour there is at a point, and which surface. */
  coat(x: number, y: number, z: number, out: number[]): number {
    let look = 0, best = Infinity, sum = 0;
    out.fill(0);
    for (const q of this.list) {
      const d = this.one(q, x, y, z), w = Math.exp(-Math.max(d, -0.02) / (q.melt * 0.22));
      out[q.dye] += w; sum += w;
      if (d < best) { best = d; look = q.look; }
    }
    for (let i = 0; i < out.length; i++) out[i] /= sum;
    return look;
  }
}

/** Part of an animal: its flesh, hard little things on it, and how it turns about a joint. */
export interface Part {
  flesh: Flesh; bits?: Piece[];
  joint?: Spot;
  /** How it is turned at a time: nodding, looking round, tilting; and how far it is lifted. */
  turn?: (time: number, b: Mood) => [number, number, number, number?];
  /** It looks at whoever flies by. */
  looks?: boolean;
}
/** What an animal is up to. */
export interface Mood { /** How far its head is down. */ down: number; /** Steps a second. */ pace: number; seed: number }
export interface Kind { parts: Part[]; /** The fineness of the mesh, in metres of life. */ cell: number; dyes: number }

// ---------------------------------------------------------------- from a field to a surface

interface Form { pos: THREE.BufferAttribute; nor: THREE.BufferAttribute; idx: THREE.BufferAttribute; /** Shares of the colours, and the colour of what has one of its own. */ mix: number[][]; own: number[]; look: number[]; nook: number[] }

/** The surface of a body, `k` times as large as life; it can be put down and taken up again between slices. */
function* cut(f: Flesh, bits: readonly Piece[], cell: number, k: number, dyes: number): Generator<void, Form> {
  const lo = f.lo.clone().subScalar(cell * 2.5 + f.folds * 2), n = f.hi.clone().addScalar(cell * 2.5 + f.folds * 2).sub(lo).divideScalar(cell).ceil(), [X, Y, Z] = [n.x + 1, n.y + 1, n.z + 1];
  const val = new Float32Array(X * Y * Z), id = (x: number, y: number, z: number): number => (x * Y + y) * Z + z, B = 4, safe = cell * B * 0.87 * 1.7;
  for (let x = 0; x < X; x += B) for (let y = 0; y < Y; y += B) { yield; for (let z = 0; z < Z; z += B) {
    const m = (B - 1) / 2, d = f.at(lo.x + (x + m) * cell, lo.y + (y + m) * cell, lo.z + (z + m) * cell), far = Math.abs(d) > safe;
    for (let a = x; a < Math.min(X, x + B); a++) for (let b = y; b < Math.min(Y, y + B); b++) for (let c = z; c < Math.min(Z, z + B); c++) val[id(a, b, c)] = far ? d : f.at(lo.x + a * cell, lo.y + b * cell, lo.z + c * cell);
  } }
  const at = new Int32Array(X * Y * Z).fill(-1), pos: number[] = [], nor: number[] = [], idx: number[] = [], mix: number[][] = [], look: number[] = [], nook: number[] = [], own: number[] = [], e = cell * 0.5;
  for (let x = 0; x < X - 1; x++) for (let y = 0; y < Y - 1; y++) { if (y % 8 === 0) yield; for (let z = 0; z < Z - 1; z++) {
    let sx = 0, sy = 0, sz = 0, cuts = 0;
    for (const [a, b] of EDGES) {
      const p = val[id(x + (a & 1), y + ((a >> 1) & 1), z + (a >> 2))], q = val[id(x + (b & 1), y + ((b >> 1) & 1), z + (b >> 2))];
      if (p < 0 === q < 0) continue;
      const t = p / (p - q);
      sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); sz += (a >> 2) + t * ((b >> 2) - (a >> 2));
      cuts++;
    }
    if (!cuts) continue;
    let px = lo.x + (x + sx / cuts) * cell, py = lo.y + (y + sy / cuts) * cell, pz = lo.z + (z + sz / cuts) * cell;
    const g = (): [number, number, number, number] => {
      const a = f.at(px + e, py - e, pz - e), b = f.at(px - e, py - e, pz + e), c = f.at(px - e, py + e, pz - e), d = f.at(px + e, py + e, pz + e), u = a - b - c + d, v = -a - b + c + d, w = -a + b - c + d, l = Math.hypot(u, v, w) || 1;
      return [u / l, v / l, w / l, (a + b + c + d) / 4];
    };
    const [u, v, w, d] = g(), s = clamp(d, -e, e);
    px -= u * s; py -= v * s; pz -= w * s;
    at[id(x, y, z)] = pos.length / 3;
    pos.push(px * k, py * k, pz * k); nor.push(u, v, w);
    const m = new Array<number>(dyes).fill(0), h = cell * 3.5;
    look.push(f.coat(px, py, pz, m)); mix.push(m);
    nook.push(clamp(f.at(px + u * h, py + v * h, pz + w * h) / h, 0.3, 1));
  } }
  yield;
  for (let x = 1; x < X - 1; x++) for (let y = 1; y < Y - 1; y++) for (let z = 1; z < Z - 1; z++) {
    const here = val[id(x, y, z)] < 0;
    for (let d = 0; d < 3; d++) {
      const s: Spot[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], o = s[d], i = s[(d + 1) % 3], j = s[(d + 2) % 3];
      if (val[id(x + o[0], y + o[1], z + o[2])] < 0 === here) continue;
      const c = (p: number, q: number): number => at[id(x - p * i[0] - q * j[0], y - p * i[1] - q * j[1], z - p * i[2] - q * j[2])], a = c(1, 1), b = c(0, 1), e1 = c(0, 0), g = c(1, 0);
      if (here) idx.push(a, b, e1, a, e1, g); else idx.push(a, e1, b, a, g, e1);
    }
  }
  const skin = new Skin(), from = pos.length / 3;
  for (const q of bits) skin.piece({ ...q, x: q.x * k, y: q.y * k, z: q.z * k, a: q.a * k, b: q.b * k, c: q.c * k, r1: q.r1 === undefined ? undefined : q.r1 * k });
  for (let i = 0; i < skin.pos.length; i++) { pos.push(skin.pos[i]); nor.push(skin.nor[i]); own.push(skin.tint[i]); }
  for (let i = 0; i < skin.kind.length; i += 2) { look.push(skin.kind[i]); nook.push(1); }
  for (const i of skin.idx) idx.push(i + from);
  return { pos: new THREE.Float32BufferAttribute(pos, 3), nor: new THREE.Float32BufferAttribute(nor, 3), idx: new THREE.BufferAttribute(new Uint32Array(idx), 1), mix, own, look, nook };
}
const EDGES: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

// ---------------------------------------------------------------- one animal

const forms = new Map<string, Form>(), paints = new Map<string, THREE.BufferAttribute>();
const begun = new Map<string, Generator<void, Form>>();
const fine = (b: Animal, kind: Kind, i: number): number => kind.cell * (i && !b.kind.startsWith('tree') ? 0.62 : 1);
/** Work on the animals ahead, in the order given, until the time is up; true once there are none left to do. */
export function prepare(herd: readonly Beast[], until: number): boolean {
  for (const b of herd) for (let i = 0; i < b.limbs.length; i++) {
    const name = `${b.is.kind}/${i}`, { part } = b.limbs[i];
    if (forms.has(name)) continue;
    const work = begun.get(name) ?? cut(part.flesh, part.bits ?? [], fine(b.is, b.kind, i), 1, b.kind.dyes);
    begun.set(name, work);
    for (;;) {
      const r = work.next();
      if (r.done) { forms.set(name, r.value); begun.delete(name); break; }
      if (performance.now() > until) return false;
    }
  }
  return true;
}
/** Cut once as it is in life; every other size is the same with its points further apart. */
function grown(name: string, part: Part, cell: number, k: number, dyes: number): Form {
  let one = forms.get(name);
  if (!one) {
    const work = begun.get(name) ?? cut(part.flesh, part.bits ?? [], cell, 1, dyes);
    let r = work.next();
    while (!r.done) r = work.next();
    begun.delete(name);
    forms.set(name, (one = r.value));
  }
  return { ...one, pos: new THREE.Float32BufferAttribute((one.pos.array as Float32Array).map((v) => v * k), 3) };
}
const E = new THREE.Euler(0, 0, 0, 'YXZ'), M = new THREE.Matrix4(), N = V(), Q = V();

interface Limb { part: Part; now: THREE.Matrix4; back: THREE.Matrix4; /** The ball that it fits into, in its own measure, large. */ mid: V3; r: number; gaze: number; poses: THREE.Matrix4[] }
/** Where an animal stands, how large it is and what it does; `kind` is its name in the herd book. */
export interface Animal {
  kind: string; room: string; x: number; y: number; s: number; yaw: number; k: number; dyes: readonly number[];
  mood: Mood;
  /** Where it is after so many seconds, and which way it faces; it goes round for ever. */
  path?: (time: number, at: V3) => { yaw: number; nose?: number };
  /** All the room that it may take up while it runs about, for those who lay the way. */
  reach?: Piece[];
  /** Not there until called for. */
  away?: boolean;
}

export class Beast {
  readonly limbs: Limb[];
  readonly at: V3; yaw: number; nose = 0;
  /** As far as any of it reaches from `heart`. */
  readonly r: number; private readonly rise: number;
  constructor(readonly is: Animal, readonly kind: Kind) {
    this.at = V(is.x, is.y, -is.s);
    this.yaw = is.yaw;
    const box = new THREE.Box3();
    this.limbs = kind.parts.map((part) => {
      const mid = part.flesh.lo.clone().add(part.flesh.hi).multiplyScalar(is.k / 2), r = (part.flesh.hi.distanceTo(part.flesh.lo) * is.k) / 2;
      box.union(new THREE.Box3(part.flesh.lo.clone(), part.flesh.hi.clone()));
      return { part, now: new THREE.Matrix4(), back: new THREE.Matrix4(), mid, r, gaze: 0, poses: [] };
    });
    this.rise = ((box.min.y + box.max.y) / 2) * is.k;
    this.r = (box.max.distanceTo(box.min) / 2) * is.k * 1.15;
    for (const t of [0, 1.3, 2.9, 4.7]) { this.stir(t, 0, null); for (const l of this.limbs) if (!t || l.part.turn) l.poses.push(l.back.clone()); }
    this.stir(0, 0, null);
  }
  heart(out: V3): V3 { return out.copy(this.at).setY(this.at.y + this.rise); }

  /** Put it where it is now; `p` is who flies by. */
  stir(time: number, dt: number, p: V3 | null): void {
    const { is } = this, k = is.k, t = time + is.mood.seed * 7.3;
    if (is.path) { const w = is.path(time, this.at); this.yaw = w.yaw; this.nose = w.nose ?? 0; }
    for (const l of this.limbs) {
      const { joint = [0, 0, 0], turn } = l.part, [a, b, c, up = 0] = turn ? turn(t, is.mood) : [0, 0, 0];
      let look = 0;
      if (l.part.looks && p) {
        const dx = p.x - this.at.x, dz = p.z - this.at.z, d = Math.hypot(dx, dz), to = Math.atan2(-dx, -dz) - this.yaw, turnTo = Math.atan2(Math.sin(to), Math.cos(to));
        look = d < 330 && d > 30 && Math.abs(turnTo) < 2 && !is.mood.down ? clamp(turnTo, -0.65, 0.65) : 0;
      }
      l.gaze += (look - l.gaze) * (1 - Math.exp(-1.6 * dt));
      l.now.makeRotationFromEuler(E.set(this.nose, this.yaw, 0)).setPosition(this.at);
      M.makeRotationFromEuler(E.set(a, b + l.gaze, c)).setPosition(joint[0] * k, (joint[1] + up) * k, joint[2] * k);
      l.now.multiply(M).multiply(M.makeTranslation(-joint[0] * k, -joint[1] * k, -joint[2] * k));
      l.back.copy(l.now).invert();
    }
  }

  /** From a point to the side of it, in the world's metres; `all` counts every way that it may be turned. */
  gap(x: number, y: number, z: number, all = false): number {
    let d = Math.hypot(x - this.at.x, y - this.at.y - this.rise, z - this.at.z) - this.r;
    if (d > 12) return d;
    d = Infinity;
    for (const l of this.limbs) for (const back of all ? l.poses : [l.back]) {
      N.set(x, y, z).applyMatrix4(back);
      const out = Q.copy(N).sub(l.mid).length() - l.r;
      d = Math.min(d, out > 12 ? out : l.part.flesh.at(N.x / this.is.k, N.y / this.is.k, N.z / this.is.k) * this.is.k);
    }
    return d;
  }

  /** Its parts as meshes; each keeps to where the limb is. */
  meshes(mat: THREE.Material, lamps: readonly Lamp[]): THREE.Mesh[] {
    const { is, kind } = this;
    return this.limbs.map((l, i) => {
      const key = `${is.kind}/${i}/${is.k}`, form = forms.get(key) ?? grown(`${is.kind}/${i}`, l.part, fine(is, kind, i), is.k, kind.dyes), n = form.pos.count, name = `${is.kind}/${i}/${is.dyes.join()}`;
      forms.set(key, form);
      let tint = paints.get(name);
      if (!tint) {
        const c = is.dyes.map((h) => new THREE.Color(h)), a = new Float32Array(n * 3);
        form.mix.forEach((m, j) => { for (let q = 0; q < m.length; q++) { a[j * 3] += m[q] * c[q].r; a[j * 3 + 1] += m[q] * c[q].g; a[j * 3 + 2] += m[q] * c[q].b; } });
        a.set(form.own, form.mix.length * 3);
        paints.set(name, (tint = new THREE.BufferAttribute(a, 3)));
      }
      const own = new Float32Array(n * 2), glow = new Float32Array(n * 3);
      for (let j = 0; j < n; j++) { own[j * 2] = form.look[j]; own[j * 2 + 1] = form.nook[j] + 2 * Math.floor(is.mood.seed * 50); }
      if (lamps.length) for (let j = 0; j < n; j++) {
        N.fromBufferAttribute(form.pos, j).applyMatrix4(l.now); Q.fromBufferAttribute(form.nor, j).transformDirection(l.now);
        for (const q of lamps) {
          const dx = q.x - N.x, dy = q.y - N.y, dz = q.z - N.z, d = Math.hypot(dx, dy, dz);
          if (d >= q.far) continue;
          const e = (1 - d / q.far) ** 2 * (0.2 + 0.8 * Math.max(0, (Q.x * dx + Q.y * dy + Q.z * dz) / (d + 1e-3)));
          glow[j * 3] += q.r * e; glow[j * 3 + 1] += q.g * e; glow[j * 3 + 2] += q.b * e;
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', form.pos); g.setAttribute('normal', form.nor); g.setAttribute('tint', tint);
      g.setAttribute('glow', new THREE.BufferAttribute(glow, 3)); g.setAttribute('kind', new THREE.BufferAttribute(own, 2));
      g.setIndex(form.idx);
      g.boundingSphere = new THREE.Sphere(l.mid.clone(), l.r * 1.1);
      const mesh = new THREE.Mesh(g, mat);
      mesh.matrixAutoUpdate = false;
      mesh.matrix = l.now;
      return mesh;
    });
  }
}

/** A body for somewhere else than the farm: one surface with its colours in it, `k` times as large as life. */
export function model(flesh: Flesh, bits: readonly Piece[], cell: number, k: number, dyes: readonly number[]): THREE.BufferGeometry {
  const work = cut(flesh, bits, cell, k, dyes.length);
  let r = work.next();
  while (!r.done) r = work.next();
  const f = r.value, g = new THREE.BufferGeometry(), n = f.pos.count, color = new Float32Array(n * 3), C = dyes.map((d) => new THREE.Color(d));
  for (let i = 0; i < n; i++) {
    const m = f.mix[i], c = [0, 0, 0];
    if (m) C.forEach((d, j) => { c[0] += d.r * m[j]; c[1] += d.g * m[j]; c[2] += d.b * m[j]; });
    else for (let j = 0; j < 3; j++) c[j] = f.own[(i - f.mix.length) * 3 + j];
    for (let j = 0; j < 3; j++) color[i * 3 + j] = c[j] * (0.45 + 0.55 * f.nook[i]);
  }
  g.setAttribute('position', f.pos); g.setAttribute('normal', f.nor); g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  g.setIndex(f.idx);
  g.computeBoundingSphere();
  return g;
}
