import * as THREE from 'three';
import { Mason, townMat, waterMat, type Wall } from './mason';

/** A whole city to fight over: its ground, its water, its blocks of houses, its sights, and what one can run into. Each city is one of these. */

const { PI, abs, cos, floor, hypot, max, min, sin, sqrt } = Math;
type V3 = THREE.Vector3;
type P3 = [number, number, number];
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

/** Something one can run into. Boxes are half as wide as they are in real life, and turned by `ry`. */
export interface Solid { x: number; z: number; y0: number; y1: number; /** Half its width and depth; `c` is 0 for what is round. */ a: number; c: number; ry: number; off?: boolean }
export interface Landmark { id: string; name: string; at: V3; /** How far out it reaches. */ r: number; mesh: THREE.Mesh; /** What is left of it, 1 to 0. */ whole: number; /** What share of the city it is. */ worth: number; char: { value: number }; when: { value: number } }
/** One block of houses. */
export interface Lot { x: number; z: number; ry: number; kind: number; h: number; burnt: number; mesh: THREE.InstancedMesh; i: number }
export interface Gasholder { at: V3; r: number; h: number; mesh: THREE.Object3D; gone: boolean; solid: Solid }
export interface Balloon { at: V3; foot: V3; gone: boolean; mesh: THREE.Mesh; seed: number; /** Where it floats. */ y: number }

/** What blocks are made of: how high, how they look from near and from far, and what of them is solid, as [x, z, half width, half depth, height]. */
export interface Kind { h: number; make(plain: boolean): THREE.BufferGeometry; walls: readonly (readonly [number, number, number, number, number])[]; /** Colours that they are washed in, one each. */ tints?: readonly number[]; vary?: readonly [number, number] }
/** How a city is laid out: one or more grids of blocks, each block of some kind. */
export interface Streets {
  lot: { w: number; d: number }; gap: readonly [number, number];
  /** How many blocks each grid goes out, both ways. */
  n: readonly [number, number];
  districts: readonly { x: number; z: number; ry: number }[];
  kinds: readonly Kind[];
  /** Which kind stands there, by a die from 0 to 1; less than 0 for none. */
  pick(x: number, z: number, die: number): number;
  /** Which kind fills the corners that are left. */
  filler?: number;
  within: readonly [number, number];
  /** How far from the water. */
  quay?: number;
}

const CELL = 90, SIZE = 1000;

export abstract class City {
  readonly root = new THREE.Group();
  readonly solids: Solid[] = [];
  readonly landmarks: Landmark[] = [];
  readonly lots: Lot[] = [];
  readonly holders: Gasholder[] = [];
  /** Where balloons hang on their cables. */
  readonly balloons: Balloon[] = [];
  readonly chimneys: V3[] = [];
  /** Where the searchlights stand. */
  readonly lamps: { at: V3; dir: V3; seed: number }[] = [];
  /** How far out from the middle one can fly. */
  readonly reach: { x: number; z: number; top: number } = { x: 1500, z: 1750, top: 760 };
  /** Nothing is higher than this. */
  readonly roof: number = 130;
  /** Where one comes in, and which way; and where the two friends are. */
  abstract readonly start: { at: V3; to: V3; mates?: readonly V3[] };
  private grid = new Map<number, Solid[]>();
  protected keep: { x: number; z: number; r: number }[] = [];
  private movers: { mesh: THREE.InstancedMesh; way: (i: number, s: number, t: THREE.Object3D) => void; at: { s: number; v: number }[]; long: number }[] = [];

  constructor(protected rnd: () => number) {}

  /** Metres from the nearest water; less than 0 is in it. */
  abstract shore(x: number, z: number): number;
  /** Whether there are hills, and how high the ground is. */
  get hilly(): boolean { return false; }
  ground(_x: number, _z: number): number { return 0; }
  wet(x: number, z: number): boolean { return this.shore(x, z) < 0; }
  /** The surface: of the water, or of the ground. */
  level(x: number, z: number): number { return this.wet(x, z) ? -2.6 : this.ground(x, z); }
  /** The water, drawn on the radar. */
  abstract chart(c: CanvasRenderingContext2D, at: (x: number, z: number) => [number, number], k: number): void;

  /** Once everything stands: nothing but what has to moves from now on. */
  protected seal(moving: readonly THREE.Object3D[] = []): void {
    this.root.traverse((o) => { o.matrixAutoUpdate = false; o.updateMatrix(); });
    for (const b of [...this.balloons.map((q) => q.mesh), ...moving]) b.matrixAutoUpdate = true;
  }

  // -------------------------------------------------------------- what one can run into

  private index(s: Solid): void {
    const r = s.c ? hypot(s.a, s.c) : s.a;
    for (let i = floor((s.x - r) / CELL); i <= floor((s.x + r) / CELL); i++) for (let j = floor((s.z - r) / CELL); j <= floor((s.z + r) / CELL); j++) { const k = i * 4096 + j, list = this.grid.get(k); if (list) list.push(s); else this.grid.set(k, [s]); }
  }
  protected wall(x: number, z: number, a: number, c: number, y0: number, y1: number, ry = 0): Solid { const s = { x, z, y0, y1, a, c, ry }; this.solids.push(s); this.index(s); return s; }
  private near(x: number, z: number): readonly Solid[] { return this.grid.get(floor(x / CELL) * 4096 + floor(z / CELL)) ?? []; }

  /** How deep a ball is in something, and the way out; nothing if it is in the clear. */
  hit(p: V3, r: number, out: V3): number {
    let deep = 0;
    const floor0 = this.wet(p.x, p.z) ? -2.4 : this.ground(p.x, p.z);
    if (p.y - r < floor0) { deep = floor0 - p.y + r; out.set(0, 1, 0); }
    if (p.y > this.roof) return deep;
    for (const s of this.near(p.x, p.z)) {
      if (s.off || p.y - r > s.y1 || p.y + r < s.y0) continue;
      const dx = p.x - s.x, dz = p.z - s.z, h = (s.y1 - s.y0) / 2, dy = p.y - s.y0 - h;
      let lx = dx, lz = dz, d: number, nx = 0, ny = 0, nz = 0;
      if (s.c) { const c = cos(s.ry), n = sin(s.ry); lx = dx * c - dz * n; lz = dx * n + dz * c; }
      const flat = hypot(dx, dz), qx = s.c ? abs(lx) - s.a : flat - s.a, qz = s.c ? abs(lz) - s.c : -1e9, qy = abs(dy) - h;
      if (qx > 0 || qy > 0 || qz > 0) {
        const ax = max(qx, 0), ay = max(qy, 0), az = max(qz, 0); d = hypot(ax, ay, az);
        nx = ax / d; ny = (ay / d) * Math.sign(dy || 1); nz = az / d;
      } else { d = max(qx, qy, qz); if (d === qy) ny = Math.sign(dy || 1); else if (d === qx) nx = 1; else nz = 1; }
      if (r - d <= deep) continue;
      deep = r - d;
      if (!s.c) out.set((dx / (flat || 1)) * nx, ny, (dz / (flat || 1)) * nx);
      else { const c = cos(s.ry), n = sin(s.ry), x = nx * Math.sign(lx || 1), z = nz * Math.sign(lz || 1); out.set(x * c + z * n, ny, -x * n + z * c); }
    }
    return deep;
  }

  /** How high whatever stands there is; for somebody at `under`, what is over their head does not count. */
  top(x: number, z: number, under = Infinity): number {
    let y = this.level(x, z);
    for (const s of this.near(x, z)) {
      if (s.off || s.y1 <= y || s.y0 > under) continue;
      const dx = x - s.x, dz = z - s.z;
      if (s.c ? abs(dx * cos(s.ry) - dz * sin(s.ry)) < s.a && abs(dx * sin(s.ry) + dz * cos(s.ry)) < s.c : hypot(dx, dz) < s.a) y = s.y1;
    }
    return y;
  }

  // -------------------------------------------------------------- the sights

  protected sight(id: string, name: string, m: Mason, at: V3, r: number, worth: number, clear = r + 22): Landmark {
    const char = { value: 0 }, when = { value: 0 }, mesh = new THREE.Mesh(m.geometry(), townMat({ uChar: char, uWhen: when }));
    mesh.castShadow = mesh.receiveShadow = true;
    const l = { id, name, at, r, mesh, whole: 1, worth, char, when };
    this.root.add(mesh);
    this.landmarks.push(l);
    if (clear) this.keep.push({ x: at.x, z: at.z, r: clear });
    return l;
  }
  /** Something that is not worth saving, but is there. */
  protected stand(m: Mason, shadow = true): THREE.Mesh { const q = new THREE.Mesh(m.geometry(), townMat()); q.castShadow = shadow; q.receiveShadow = true; this.root.add(q); return q; }
  /** A thin square turret with a spike on it. */
  protected pinnacle(m: Mason, x: number, y: number, z: number, w: number, h: number, spike: number, look: Wall, color: number): void {
    m.coat(look, color).box(x, y, z, w, h, w).coat('slate', 0x3c464a).box(x, y + h, z, w * 1.12, spike, w * 1.12, { top: 0.01, bare: true });
  }
  /** A tall building in steps: each storey block as [width, depth, height], one on top of the other. */
  protected tower(m: Mason, x: number, z: number, steps: readonly (readonly [number, number, number])[], look: Wall, color: number, trim = color, y = this.ground(x, z)): number {
    for (const [w, d, h] of steps) { m.coat(look, color).box(x, y, z, w, h, d); m.coat('plain', trim).box(x, y + h - 1.4, z, w + 0.8, 1.6, d + 0.8); this.wall(x, z, w / 2, d / 2, y, y + h + 1); y += h; }
    return y;
  }
  /** A row of columns. */
  protected columns(m: Mason, x0: number, z0: number, x1: number, z1: number, n: number, y: number, h: number, r: number): void { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0.5; m.cyl(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, r, h, 8, r * 0.86); } }

  /** A bridge that hangs from two towers. It runs along x, turned by `ry`; `deck` and `top` are heights. */
  protected suspension(m: Mason, o: { x: number; z: number; ry: number; main: number; side: number; deck: number; top: number; wide: number; iron: number; stone?: number; solid?: Solid[] }): void {
    const { x, z, ry, main, side, deck, top, wide } = o, co = cos(ry), si = sin(ry), h = main / 2, far = h + side, b = wide / 2;
    const wall = (u: number, v: number, a: number, c: number, y0: number, y1: number): void => { const s = this.wall(x + u * co + v * si, z - u * si + v * co, a, c, y0, y1, ry); o.solid?.push(s); };
    m.at(x, 0, z, ry);
    m.coat('iron', o.iron).box(0, deck - 3.4, 0, far * 2, 3.4, wide).coat('street', 0x4c4a46).box(0, deck, 0, far * 2, 0.4, wide - 3);
    for (const e of [-1, 1]) m.coat('iron', o.iron).box(0, deck + 0.4, e * (b - 0.6), far * 2, 1.3, 0.5);
    for (let u = -far; u < far; u += 9) for (const e of [-1, 1]) m.coat('iron', o.iron).bar([u, deck - 7, e * b], [u + 9, deck - 7, e * b], 0.4, 4).bar([u, deck - 7, e * b], [u + 4.5, deck - 3, e * b], 0.22, 3).bar([u + 4.5, deck - 3, e * b], [u + 9, deck - 7, e * b], 0.22, 3);
    wall(0, 0, far, b + 0.5, deck - 7.5, deck + 2);
    for (const e of [-1, 1]) {
      const u = e * h;
      if (o.stone) {
        // Two pointed arches in a wall of granite.
        m.coat('stone', o.stone).box(u, -6, 0, 14, 14, wide + 12).coat('plain', o.stone);
        for (const v of [-1, 0, 1]) m.box(u, 6, v * (b - 0.5), 9, top - 6, v ? 5.4 : 4.6);
        m.box(u, top - 11, 0, 9.4, 9, wide + 4).box(u, top - 2, 0, 11.4, 2.6, wide + 6);
        for (const v of [-1, 1]) for (const k of [-1, 1]) m.bar([u, top - 20, v * b * 0.5 + k * b * 0.42], [u, top - 9, v * b * 0.5], 2.1, 5);
        for (const v of [-1, 0, 1]) wall(u, v * (b - 0.5), 4.7, 2.9, 0, top);
        wall(u, 0, 5, b + 2, top - 12, top + 1); wall(u, 0, 7.5, b + 6, -6, 8);
      } else {
        m.coat('plain', 0x8a8478).box(u, -6, 0, 24, 12, wide + 16).coat('iron', o.iron);
        for (const v of [-1, 1]) { let w = 7.4; for (let k = 0; k < 4; k++) { const y0 = 6 + ((top - 6) * k) / 4; m.box(u, y0, v * b, w, (top - 6) / 4, w * 0.72); w *= 0.9; } wall(u, v * b, 3.8, 2.9, 0, top); }
        for (let k = 1; k <= 4; k++) { const y = deck + ((top - deck - 5) * k) / 4; m.box(u, y, 0, 3.4, 5, wide); wall(u, 0, 2, b, y, y + 5); }
        for (const k of [-1, 1]) m.bar([u, 8, -k * b], [u, deck - 8, k * b], 0.9, 5);
        m.coat('lamp', 0xff5a3a).ball(u, top + 1.4, -b, 0.9, 0.9, 6).ball(u, top + 1.4, b, 0.9, 0.9, 6);
        wall(u, 0, 12.5, b + 8, -6, 7);
      }
    }
    // The cables, and the ropes that hold the road.
    for (const v of [-1, 1]) {
      let was: P3 | null = null;
      const y = (u: number): number => { const t = abs(u) / h; return t <= 1 ? deck + 5 + (top - deck - 5) * t * t : top - (top - deck - 1) * sqrtish((abs(u) - h) / side); };
      const n = 44; for (let i = 0; i <= n; i++) { const u = -far + (i / n) * far * 2, p: P3 = [u, y(u), v * b]; if (was) m.coat('iron', o.stone ? 0x8d958f : o.iron).bar(was, p, 0.62, 5); if (i && i < n) m.coat('iron', o.stone ? 0x9aa39d : o.iron).bar([u, deck, v * b], p, 0.16, 3); was = p; }
      for (let u = -far + 12; u < far; u += 24) m.coat('iron', 0x2b3438).cyl(u, deck + 0.4, v * (b - 2), 0.16, 6, 4).coat('lamp', 0xffc46a).ball(u, deck + 6.8, v * (b - 2), 0.6, 0.7, 6);
    }
    m.at(0, 0, 0, 0);
  }

  /** A tank of gas that goes up and down in its frame. */
  protected gasholder(x: number, z: number, r: number, h: number): void {
    const m = new Mason(), n = 12, y = this.ground(x, z);
    m.coat('iron', 0x6b4a3c).cyl(0, 0, 0, r, h * 0.62, 28).coat('iron', 0x80604e).cyl(0, h * 0.62, 0, r * 0.97, h * 0.16, 28).coat('lead', 0x7a6355).dome(0, h * 0.78, 0, r * 0.97, 3.4, 28);
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, b = ((i + 1) / n) * PI * 2, q = r + 1.6; m.coat('iron', 0x3f5158).cyl(sin(a) * q, 0, cos(a) * q, 0.6, h, 6); for (const e of [0.5, 0.75, 1]) m.bar([sin(a) * q, h * e, cos(a) * q], [sin(b) * q, h * e, cos(b) * q], 0.35, 4); m.bar([sin(a) * q, h * 0.5, cos(a) * q], [sin(b) * q, h * 0.75, cos(b) * q], 0.16, 3); }
    const mesh = new THREE.Mesh(m.geometry(), townMat());
    mesh.castShadow = mesh.receiveShadow = true; mesh.position.set(x, y, z);
    this.root.add(mesh);
    this.holders.push({ at: V(x, y + h * 0.45, z), r, h, mesh, gone: false, solid: this.wall(x, z, r + 2, 0, y, y + h) });
    this.keep.push({ x, z, r: r + 24 });
  }

  protected chimney(m: Mason, x: number, z: number, h: number): void { const y = this.ground(x, z); m.coat('brick', 0x6a3f2e).cyl(x, y, z, 2.9, h, 10, 1.9).coat('plain', 0x4c3327).cyl(x, y + h - 2, z, 2.4, 2, 10); this.wall(x, z, 2.6, 0, y, y + h); this.chimneys.push(V(x, y + h + 1, z)); this.keep.push({ x, z, r: 8 }); }

  // -------------------------------------------------------------- what grows

  /** Patches of grass with trees on them, and trees wherever else. */
  protected parks(list: readonly (readonly [number, number, number])[], more: readonly (readonly [number, number, number])[] = [], look: { grass?: number; hue?: number; thick?: number; hole?: number } = {}): void {
    const m = new Mason(), leaf = new Mason().coat('leaf', 0xffffff).ball(0, 5, 0, 4.6, 5.4, 8).ball(2.4, 4, 1.6, 3, 3.6, 7).ball(-2, 3.8, -1.8, 3.2, 3.6, 7).coat('wood', 0x3a2c20).cyl(0, 0, 0, 0.55, 5, 5), spots: [number, number, number][] = [];
    for (const [x, z, r] of list) {
      m.coat('grass', look.grass ?? 0x33481f);
      const k = (t: number): number => r * (0.9 + 0.1 * sin(t * 3 + x)), lay = (a: number, q: number): P3 => { const px = x + sin(a) * k(a) * q, pz = z + cos(a) * k(a) * q; return [px, this.ground(px, pz) + 0.25, pz]; };
      const rings = this.hilly ? 5 : 1;
      for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2, b = ((i + 1) / 24) * PI * 2; for (let j = 0; j < rings; j++) { const q0 = j / rings, q1 = (j + 1) / rings; if (j) m.quad(lay(a, q0), lay(a, q1), lay(b, q1), lay(b, q0)); else m.quad(lay(a, 0), lay(a, q1), lay(b, q1), lay(b, q1)); } }
      this.keep.push({ x, z, r: r + 14 });
      for (let i = 0; i < r * (look.thick ?? 0.55); i++) { const a = this.rnd() * 7, q = r * ((look.hole ?? 0.3) + (0.92 - (look.hole ?? 0.3)) * sqrt(this.rnd())); spots.push([x + sin(a) * q, z + cos(a) * q, 0.8 + this.rnd() * 0.9]); }
    }
    for (const [x, z, s] of more) if (!this.keep.some((k) => hypot(k.x - x, k.z - z) < k.r)) spots.push([x, z, s]);
    if (m.count) { const grass = new THREE.Mesh(m.geometry(), townMat()); grass.receiveShadow = true; this.root.add(grass); }
    if (!spots.length) return;
    const trees = new THREE.InstancedMesh(leaf.geometry(), townMat(), spots.length), t = new THREE.Object3D(), lot = new Float32Array(spots.length * 3), c = new THREE.Color();
    spots.forEach(([x, z, s], i) => { t.position.set(x, this.ground(x, z), z); t.scale.set(s, s * (0.9 + this.rnd() * 0.4), s); t.rotation.y = this.rnd() * 7; t.updateMatrix(); trees.setMatrixAt(i, t.matrix); lot[i * 3] = 1; trees.setColorAt(i, c.setHSL((look.hue ?? 0.2) + this.rnd() * 0.07, 0.4, 0.13 + this.rnd() * 0.07)); });
    trees.geometry.setAttribute('aLot', new THREE.InstancedBufferAttribute(lot, 3));
    trees.castShadow = true; trees.frustumCulled = false;
    this.root.add(trees);
  }

  // -------------------------------------------------------------- streets

  protected houses(o: Streets): void {
    const { rnd } = this, { lot: LOT, districts, kinds } = o, px = LOT.w + o.gap[0], pz = LOT.d + o.gap[1], quay = o.quay ?? 20, hilly = this.hilly;
    const lists = new Map<string, { x: number; z: number; ry: number; kind: number }[]>(), key = (kind: number, far: number, x: number, z: number): string => `${kind}/${far}/${floor((x + 5000) / SIZE)}/${floor((z + 5000) / SIZE)}`;
    const add = (k: string, l: { x: number; z: number; ry: number; kind: number }): void => { const list = lists.get(k); if (list) list.push(l); else lists.set(k, [l]); };
    districts.forEach((d) => {
      const c = cos(d.ry), s = sin(d.ry);
      for (let i = -o.n[0]; i <= o.n[0]; i++) for (let j = -o.n[1]; j <= o.n[1]; j++) {
        const u = i * px, v = j * pz, x = d.x + u * c + v * s, z = d.z - u * s + v * c;
        if (abs(x) > o.within[0] || abs(z) > o.within[1]) continue;
        const mine = (qx: number, qz: number): boolean => { const e = hypot(qx - d.x, qz - d.z); return districts.every((q) => q === d || hypot(qx - q.x, qz - q.z) > e - 1); };
        let ok = true;
        for (const [a, b] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const qx = x + (a * LOT.w / 2) * c + (b * LOT.d / 2) * s, qz = z - (a * LOT.w / 2) * s + (b * LOT.d / 2) * c; if (this.shore(qx, qz) < quay || !mine(qx, qz) || this.keep.some((k) => hypot(k.x - qx, k.z - qz) < k.r)) { ok = false; break; } }
        if (!ok) continue;
        const kind = o.pick(x, z, rnd());
        if (kind < 0) continue;
        add(key(kind, max(abs(x), abs(z)) > 1750 ? 1 : 0, x, z), { x, z, ry: d.ry + (rnd() < 0.5 ? PI : 0), kind });
      }
    });
    // The corners that are left over between them.
    if (o.filler !== undefined) {
      const near = new Map<string, { x: number; z: number; r: number }[]>(), cell = (x: number, z: number): string => `${floor(x / 90)}/${floor(z / 90)}`, put = (x: number, z: number, r: number): void => { const k = cell(x, z), l = near.get(k); if (l) l.push({ x, z, r }); else near.set(k, [{ x, z, r }]); };
      const side = Math.round(LOT.w * 0.315), r0 = LOT.d * (31 / 46);
      for (const list of lists.values()) for (const l of list) for (const e of [-side, 0, side]) put(l.x + e * cos(l.ry), l.z - e * sin(l.ry), r0);
      for (let x0 = -1740; x0 < 1740; x0 += 26) for (let z0 = -1740; z0 < 1740; z0 += 26) {
        const x = x0 + rnd() * 10, z = z0 + rnd() * 10; let free = this.shore(x, z) > quay + 20 && !this.keep.some((k) => hypot(k.x - x, k.z - z) < k.r + 8) && o.pick(x, z, 0.5) >= 0;
        for (let i = -1; i <= 1 && free; i++) for (let j = -1; j <= 1 && free; j++) for (const q of near.get(cell(x + i * 90, z + j * 90)) ?? []) if (hypot(q.x - x, q.z - z) < q.r + 18) { free = false; break; }
        if (!free) continue;
        put(x, z, 21); add(key(o.filler, 0, x, z), { x, z, ry: rnd() * PI * 2, kind: o.filler });
      }
    }
    const made = new Map<string, THREE.BufferGeometry>(), mat = townMat(), t = new THREE.Object3D(), C = new THREE.Color(), T = new THREE.Color();
    for (const [k, list] of lists) {
      const [kind, far] = k.split('/').map(Number), id = `${kind}/${far}`, what = kinds[kind];
      let g = made.get(id); if (!g) made.set(id, (g = what.make(!!far)));
      const own = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color', 'aWall']) own.setAttribute(n, g.getAttribute(n));
      const mesh = new THREE.InstancedMesh(own, mat, list.length), lot = new Float32Array(list.length * 3), vary = what.vary ?? [0.85, 0.35];
      list.forEach((l, i) => {
        const h = vary[0] + rnd() * vary[1], y = hilly ? this.ground(l.x, l.z) - 1 : 0; t.position.set(l.x, y, l.z); t.rotation.y = l.ry; t.scale.set(1, h, 1); t.updateMatrix(); mesh.setMatrixAt(i, t.matrix);
        lot[i * 3] = 0.72 + rnd() * 0.5; lot[i * 3 + 2] = -1000;
        C.setRGB(0.92 + rnd() * 0.16, 0.94 + rnd() * 0.1, 0.92 + rnd() * 0.16); if (what.tints) C.multiply(T.setHex(what.tints[floor(rnd() * what.tints.length)]));
        mesh.setColorAt(i, C);
        if (far) return;
        this.lots.push({ x: l.x, z: l.z, ry: l.ry, kind, h: y + what.h * h, burnt: 0, mesh, i });
        const c = cos(l.ry), s = sin(l.ry);
        for (const [u, v, a, b, top] of what.walls) this.wall(l.x + u * c + v * s, l.z - u * s + v * c, a, b, y, y + top * h, l.ry);
      });
      own.setAttribute('aLot', new THREE.InstancedBufferAttribute(lot, 3));
      mesh.computeBoundingSphere();
      mesh.castShadow = !far; mesh.receiveShadow = true;
      this.root.add(mesh);
    }
  }

  /** Set a block alight, or knock it down. */
  burn(l: Lot, now: number, down = false): boolean {
    const v = down ? 2 : 1;
    if (l.burnt >= v) return false;
    const first = !l.burnt, a = l.mesh.geometry.getAttribute('aLot') as THREE.InstancedBufferAttribute;
    l.burnt = v;
    a.setY(l.i, v);
    if (first) a.setZ(l.i, now);
    a.needsUpdate = true;
    return first;
  }
  lotAt(x: number, z: number, r = 40): Lot | null { let best: Lot | null = null, d = r; for (const l of this.lots) { const e = hypot(l.x - x, l.z - z); if (e < d) { d = e; best = l; } } return best; }

  // -------------------------------------------------------------- what hangs over it and moves about in it

  /** Balloons in a row, with wires between them. */
  protected apron(list: readonly { x: number; y: number; z: number }[]): void {
    const m = new Mason().coat('lead', 0x8f8f78);
    m.turned(0, 0, 0, Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [4.6 * sin(PI * t ** 0.72) ** 0.8, t * 19 - 9.5] as const; }), 14);
    for (const a of [0, 2.1, 4.2]) m.turned(sin(a) * 4, 4.6, cos(a) * 4, Array.from({ length: 7 }, (_, i) => [1.9 * sin(PI * i / 6), i * 1.15] as const), 8);
    const g = m.geometry().rotateX(-PI / 2), mat = townMat();
    list.forEach(({ x, y, z }, i) => {
      const mesh = new THREE.Mesh(g, mat), at = V(x, y, z);
      mesh.castShadow = true; mesh.position.copy(at); mesh.rotation.y = 0.5;
      this.root.add(mesh); this.balloons.push({ at, foot: V(x, this.level(x, z), z), gone: false, mesh, seed: i, y });
    });
  }

  /** Things that go round and round: each has its way, `long` metres of it, and `way` says where on it that is. */
  protected fleet(m: Mason, n: number, long: number, speed: readonly [number, number], way: (i: number, s: number, t: THREE.Object3D) => void, tints: readonly number[] = [0xffffff]): void {
    const mesh = new THREE.InstancedMesh(m.geometry(), townMat(), n), lot = new Float32Array(n * 3), c = new THREE.Color();
    for (let i = 0; i < n; i++) { lot[i * 3] = 1; mesh.setColorAt(i, c.setHex(tints[i % tints.length])); }
    mesh.geometry.setAttribute('aLot', new THREE.InstancedBufferAttribute(lot, 3));
    mesh.frustumCulled = false; mesh.castShadow = true;
    this.root.add(mesh);
    this.movers.push({ mesh, way, long, at: Array.from({ length: n }, () => ({ s: this.rnd() * long, v: speed[0] + this.rnd() * speed[1] })) });
  }

  /** Everything that moves by itself. */
  update(dt: number, now: number): void {
    for (const { mesh, way, at, long } of this.movers) { at.forEach((b, i) => { b.s = (b.s + b.v * dt) % long; way(i, b.s, T3); T3.updateMatrix(); mesh.setMatrixAt(i, T3.matrix); }); mesh.instanceMatrix.needsUpdate = true; }
    for (const b of this.balloons) { if (b.gone) continue; b.at.y = b.y + 3 * sin(now * 0.4 + b.seed); b.mesh.position.copy(b.at); b.mesh.rotation.y = 0.5 + 0.2 * sin(now * 0.23 + b.seed); }
  }

  /** The cables of the balloons, and the wires between them with more wires hanging down. */
  wires(line: (a: V3, b: V3) => void): void {
    this.balloons.forEach((b, i) => {
      if (b.gone) return;
      const a = b.at.clone().add(V(0, -5, 0)); line(a, b.foot);
      const n = this.balloons[i + 1]; if (!n || n.gone) return;
      const e = n.at.clone().add(V(0, -5, 0)); let was = a;
      for (let k = 1; k <= 6; k++) { const q = a.clone().lerp(e, k / 6); q.y -= 14 * sin((k / 6) * PI); line(was, q); if (k < 6) line(q, V(q.x, q.y - 70, q.z)); was = q; }
    });
  }
}
const T3 = new THREE.Object3D();
const sqrtish = (t: number): number => 1 - (1 - t) ** 1.5;

/** A stretch of land between two coasts, left and right, at every z; or none there. */
export type Land = (z: number) => readonly [number, number] | null;
const FAR = 5200, STEP = 25, N = (FAR * 2) / STEP, HALF_GRID = 2600, GRID = 209;

/** A city whose land lies between coasts, with islands, and water everywhere else. */
export abstract class Coast extends City {
  private edges: { l: Float32Array; r: Float32Array; sl: Float32Array; sr: Float32Array; /** How far up or down to where it ends. */ end: Float32Array }[] = [];
  private high: Float32Array | null = null;
  protected isles: { x: number; z: number; r: number }[] = [];

  /** Say first where the land is: everything else asks. */
  protected coasts(lands: readonly Land[], isles: readonly { x: number; z: number; r: number }[] = []): void {
    this.isles = [...isles];
    this.edges = lands.map((f) => {
      const e = { l: new Float32Array(N + 1), r: new Float32Array(N + 1), sl: new Float32Array(N + 1), sr: new Float32Array(N + 1), end: new Float32Array(N + 1).fill(1e4) };
      for (let i = 0; i <= N; i++) { const q = f(-FAR + i * STEP); if (!q || q[1] <= q[0]) { e.end[i] = -1; continue; } e.l[i] = q[0]; e.r[i] = q[1]; }
      for (let i = 1; i <= N; i++) { if (e.end[i] >= 0) e.end[i] = min(e.end[i], e.end[i - 1] < 0 ? 0 : e.end[i - 1] + STEP); } for (let i = N - 1; i >= 0; i--) if (e.end[i] >= 0) e.end[i] = min(e.end[i], e.end[i + 1] < 0 ? 0 : e.end[i + 1] + STEP);
      for (let i = 0; i <= N; i++) { const a = i && e.end[i - 1] >= 0 ? i - 1 : i, b = i < N && e.end[i + 1] >= 0 ? i + 1 : i; if (a === b) { e.sl[i] = e.sr[i] = 1; continue; } const w = (b - a) * STEP; e.sl[i] = 1 / hypot(1, (e.l[b] - e.l[a]) / w); e.sr[i] = 1 / hypot(1, (e.r[b] - e.r[a]) / w); }
      return e;
    });
  }
  shore(x: number, z: number): number {
    const q = THREE.MathUtils.clamp((z + FAR) / STEP, 0, N - 0.001), i = floor(q), t = q - i; let d = -1e4;
    for (const e of this.edges) { if (e.end[i] < 0 || e.end[i + 1] < 0) continue; const l = e.l[i] + (e.l[i + 1] - e.l[i]) * t, r = e.r[i] + (e.r[i + 1] - e.r[i]) * t; d = max(d, min((x - l) * e.sl[i], (r - x) * e.sr[i], e.end[i] + (e.end[i + 1] - e.end[i]) * t)); }
    for (const s of this.isles) d = max(d, s.r - hypot(x - s.x, z - s.z));
    return d;
  }
  /** Hills: after the coasts, and before anything stands on them. They go down to nothing at the water. */
  protected hills(f: (x: number, z: number) => number, beach = 90): void {
    const h = new Float32Array(GRID * GRID); for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) { const x = j * 25 - HALF_GRID, z = i * 25 - HALF_GRID, d = this.shore(x, z); h[i * GRID + j] = d <= 0 ? 0 : f(x, z) * THREE.MathUtils.smoothstep(d, 0, beach); }
    this.high = h;
  }
  get hilly(): boolean { return !!this.high; }
  ground(x: number, z: number): number {
    const h = this.high; if (!h) return 0;
    const u = THREE.MathUtils.clamp((x + HALF_GRID) / 25, 0, GRID - 1.001), v = THREE.MathUtils.clamp((z + HALF_GRID) / 25, 0, GRID - 1.001), j = floor(u), i = floor(v), a = u - j, b = v - i, k = i * GRID + j;
    return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + GRID] * (1 - a) + h[k + GRID + 1] * a) * b;
  }
  /** What the ground is covered with, a patch at a time. */
  protected cover(_x: number, _z: number): readonly [Wall, number] { return ['street', 0x5d5c5a]; }

  /** The ground with its quays, and the water round it. */
  protected lay(water: { color: number; ice?: number }, quay = 0x6a6355): void {
    const g = new Mason(), hilly = !!this.high, flat = this.cover === Coast.prototype.cover && !hilly;
    const up = V(), lift = (x: number, z: number): P3 => [x, this.ground(x, z), z], slope = (x: number, z: number): P3 => { if (!hilly) return [0, 1, 0]; up.set(this.ground(x - 4, z) - this.ground(x + 4, z), 8, this.ground(x, z - 4) - this.ground(x, z + 4)).normalize(); return [up.x, up.y, up.z]; };
    // Where a row of it has its corners: the same for the strip before it and the strip after it, or there would be cracks between them.
    const across = (e: Coast['edges'][number], i: number): number[] => { const l = e.l[i], r = e.r[i], out = [l]; if (!flat && abs(-FAR + i * STEP) <= 2600) for (let x = Math.ceil((max(l, -2600) + 0.5) / 30) * 30; x < min(r, 2600) - 0.5; x += 30) out.push(x); out.push(r); return out; };
    for (const e of this.edges) for (let i = 0; i < N; i++) {
      const z = -FAR + i * STEP, z1 = z + STEP, l0 = e.l[i], l1 = e.l[i + 1], r0 = e.r[i], r1 = e.r[i + 1];
      if (e.end[i] < 0 || e.end[i + 1] < 0) continue;
      const near = abs(z) < 2600, A = across(e, i), B = across(e, i + 1);
      for (let a = 0, b = 0; a < A.length - 1 || b < B.length - 1;) {
        const far = b === B.length - 1 || (a < A.length - 1 && A[a + 1] <= B[b + 1]), q: [number, number][] = [[B[b], z1], far ? [A[a + 1], z] : [B[b + 1], z1], [A[a], z]];
        if (abs(q[0][0] - q[1][0]) + abs(q[1][0] - q[2][0]) > 0.01) { g.coat(...this.cover((q[0][0] + q[1][0] + q[2][0]) / 3, z + STEP / 2)); for (const [x, y] of q) g.put(lift(x, y), slope(x, y), x, y); }
        if (far) a++; else b++;
      }
      if (!near) continue;
      g.coat('stone', quay);
      if (!e.end[i]) g.quad([r0, -7, z], [l0, -7, z], [l0, 1.1, z], [r0, 1.1, z]); if (!e.end[i + 1]) g.quad([l1, -7, z1], [r1, -7, z1], [r1, 1.1, z1], [l1, 1.1, z1]);
      for (const [x0, x1, s] of [[l0, l1, 1], [r0, r1, -1]] as const) {
        if (abs(x0) > FAR - 300 && abs(x1) > FAR - 300) continue;
        const y0 = this.ground(x0, z) + 1.1, y1 = this.ground(x1, z1) + 1.1, f0: P3 = [x0, -7, z], f1: P3 = [x1, -7, z1], t0: P3 = [x0, y0, z], t1: P3 = [x1, y1, z1], g0: P3 = [x0 + s * 1.2, y0, z], g1: P3 = [x1 + s * 1.2, y1, z1];
        if (s > 0) g.quad(f0, f1, t1, t0).quad(t0, t1, g1, g0); else g.quad(f1, f0, t0, t1).quad(t1, t0, g0, g1);
      }
    }
    for (const s of this.isles) { const n = 30; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, b = ((i + 1) / n) * PI * 2, p = (t: number, q: number): [number, number] => [s.x + sin(t) * s.r * q, s.z + cos(t) * s.r * q]; for (let j = 0; j < 4; j++) { const c = [p(a, j / 4), p(a, (j + 1) / 4), p(b, (j + 1) / 4), p(b, j / 4)]; g.coat(...this.cover(c[1][0] * 0.9 + s.x * 0.1, c[1][1] * 0.9 + s.z * 0.1)); for (const k of j ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) g.put(lift(...c[k]), slope(...c[k]), c[k][0], c[k][1]); } g.coat('stone', quay).quad([...(p(a, 1).slice(0, 1) as [number]), -7, p(a, 1)[1]], [p(b, 1)[0], -7, p(b, 1)[1]], lift(...p(b, 1)), lift(...p(a, 1))); } }
    const mesh = new THREE.Mesh(g.geometry(), townMat()); mesh.receiveShadow = true;
    // The water is one sheet under all of it, and knows how far it is to the shore.
    const step = 40, n = floor(3200 / step), pos: number[] = [], shore: number[] = [], ix: number[] = [], lines = [-FAR, -4200, ...Array.from({ length: n * 2 + 1 }, (_, i) => -3200 + i * step), 4200, FAR], w = lines.length;
    for (const z of lines) for (const x of lines) { pos.push(x, -2.6, z); const d = this.shore(x, z); shore.push(THREE.MathUtils.clamp(1 + d / 90, 0, 2)); }
    for (let i = 0; i < w - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, all = [a, a + 1, a + w, a + w + 1]; if (all.every((q) => shore[q] > 1.9)) continue; ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    const sea = new THREE.BufferGeometry(); sea.setIndex(ix); sea.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sea.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); sea.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1));
    const wet = new THREE.Mesh(sea, waterMat(water.color, water.ice ?? 0)); wet.receiveShadow = true;
    mesh.frustumCulled = wet.frustumCulled = false;
    this.root.add(mesh, wet);
  }

  chart(c: CanvasRenderingContext2D, at: (x: number, z: number) => [number, number], k: number): void {
    c.fillStyle = '#3f6a88'; c.fillRect(-600, -600, 1200, 1200); c.fillStyle = '#131c26';
    // Only what can be on the map: a piece for every unbroken stretch.
    const mid = floor((FAR - at(0, 0)[1] / k) / STEP), from = max(0, mid - 36), to = min(N, mid + 36), land = (e: Coast['edges'][number]): void => { for (let i = from; i <= to; i++) { if (e.end[i] < 0) continue; let n = i; while (n < to && e.end[n + 1] >= 0) n++; c.beginPath(); for (let q = i; q <= n; q++) c.lineTo(...at(max(-5000, e.l[q]), -FAR + q * STEP)); for (let q = n; q >= i; q--) c.lineTo(...at(min(5000, e.r[q]), -FAR + q * STEP)); c.fill(); i = n; } };
    for (const e of this.edges) land(e);
    for (const s of this.isles) { c.beginPath(); c.arc(...at(s.x, s.z), s.r * k, 0, 7); c.fill(); }
  }
}
/** Where to cut a strip so that hills show on it: every 30 metres near the middle, and not at all far out. */
