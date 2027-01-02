import * as THREE from 'three';
import type { Place } from '../inside';
import { blowDust, cave, makeDust, makeHalo, type Gem, type Job } from './cavern';
import type { Building, Lamp, Mover, Piece, Room } from './rooms';
import { Skin, haloMat, indoor, marks } from './surfaces';

/** A `Building` as one sees it: its walls, all that stands and moves in it, its lamps, and what there is to collect. */

const { clamp } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const T = V();

export class Built<B extends Building = Building> implements Place {
  /** The world's own measure: the ground, and what is to be collected. */
  readonly root = new THREE.Group();
  readonly gems: Gem[] = [];
  /** The building, tilted as it is. */
  protected hull = new THREE.Group();
  private jobs: Job[] = [];
  protected blocks: { mesh: THREE.Object3D; at: V3; r: number; outside: boolean }[] = [];
  private looked = 0;
  private spin: THREE.Object3D[] = [];
  private dust: THREE.Points | null = null;
  private shine = new Map<string, Lamp[]>();
  /** What glass is made of, where one can see through it; else it is like everything else. */
  protected glass: THREE.Material | null = null;
  /** How far off a part is still shown. */
  protected range = 560;
  /** The same for what is out of doors; 0 if that shows from wherever there is sky. */
  protected far = 0;

  constructor(readonly rock: B, protected readonly mat: THREE.Material) {
    this.hull.matrixAutoUpdate = false;
    this.hull.matrix.copy(rock.tilt);
    for (const l of rock.lamps) this.shine.set(l.room, [...(this.shine.get(l.room) ?? []), l]);
    this.root.add(this.hull);
  }

  /** What the things in a room are made of; `out` is under the sky. */
  protected paint(_room: string): THREE.Material { return this.mat; }
  /** A last touch to every mesh. */
  protected dress(_mesh: THREE.Object3D): void { /* as it is */ }
  protected light(l: Lamp): void { const list = this.shine.get(l.room); if (list) list.push(l); else this.shine.set(l.room, [l]); }
  protected addDust(rnd: () => number): void { this.root.add((this.dust = makeDust(rnd))); }
  protected lights(room: string): Lamp[] { return this.shine.get(room) ?? []; }

  /** What lights up a place, for the aircraft in it. */
  lit(p: V3, out: THREE.Color): THREE.Color {
    out.setRGB(0, 0, 0);
    const q = this.rock.local(p, T), room = this.rock.within(q.x, q.y, q.z)?.id ?? 'out';
    for (const l of this.lights(room)) {
      const d = Math.hypot(l.x - q.x, l.y - q.y, l.z - q.z);
      if (d < l.far) { const e = (1 - d / l.far) ** 2 * indoor.uPower.value; out.r += l.r * e; out.g += l.g * e; out.b += l.b * e; }
    }
    return out;
  }

  carve(q: number, ms: number): void {
    const end = performance.now() + ms;
    while (this.jobs.length && (this.jobs[0].q < q || performance.now() < end)) this.jobs.shift()!.run();
  }
  get left(): number { return this.jobs.length; }

  cull(p: V3, open: number): void {
    const n = Math.ceil(this.blocks.length / 10);
    for (let i = 0; i < n; i++) {
      const b = this.blocks[(this.looked = (this.looked + 1) % this.blocks.length)];
      b.mesh.visible = b.outside && !this.far ? open > 0.02 : b.at.distanceTo(p) < (b.outside ? this.far : this.range) + b.r;
    }
  }
  protected block(mesh: THREE.Mesh | null, outside = false): void {
    if (!mesh) return;
    const b = mesh.geometry.boundingSphere!;
    mesh.matrixAutoUpdate = false;
    this.dress(mesh);
    this.blocks.push({ mesh, at: b.center.clone().applyMatrix4(this.rock.tilt), r: b.radius, outside });
    this.hull.add(mesh);
  }

  // -------------------------------------------------------------- what is built, and when

  /** Line up all that is to be built, in the order in which one comes by; `more` is what a building has besides rooms. */
  protected plan(more: (first: Map<string, number>) => Job[] = () => []): void {
    const { rock } = this, all = rock.steps.map((s) => ({ q: s.q, at: rock.local(s.at, V()) }));
    /** When one first comes by. */
    const when = (x: number, y: number, z: number, r: number): number => { let q = Infinity; for (const s of all) if (s.q < q && Math.hypot(s.at.x - x, s.at.y - y, s.at.z - z) < r) q = s.q; return q === Infinity ? 3000 : q; };
    const first = new Map<string, number>();
    for (const r of rock.rooms) { let q = Infinity; for (const s of all) if (s.q < q && s.at.x > r.x0 && s.at.x < r.x1 && s.at.y > r.y0 && s.at.y < r.y1 && -s.at.z > r.s0 && -s.at.z < r.s1) q = s.q; first.set(r.id, q === Infinity ? 1100 : q); }
    for (const r of rock.rooms) for (let face = 0; face < 6; face++) this.jobs.push({ q: first.get(r.id)! - 160, run: () => this.wall(r, face) });
    const lots = new Map<string, { q: number; room: string; list: Piece[] }>();
    for (const p of rock.pieces) {
      const room = rock.within(p.x, p.y, p.z)?.id ?? 'out', key = `${room}/${Math.floor(p.z / (room === 'out' ? 700 : 110))}`, lot = lots.get(key) ?? { q: room === 'out' ? -1 : first.get(room)! - 160, room, list: [] };
      lot.list.push(p);
      lots.set(key, lot);
    }
    for (const lot of lots.values()) this.jobs.push({ q: lot.q, run: () => { const z = lot.list.map((p) => p.z), lo = Math.min(...z) - 200, hi = Math.max(...z) + 200, lamps = this.lights(lot.room).filter((l) => l.z > lo - l.far && l.z < hi + l.far); for (const m of this.skins(lot.list, lamps, lot.room)) this.block(m, lot.room === 'out'); this.halos(lot.list.filter((p) => p.look === 'lamp' && p.t === 'ball')); } });
    for (const m of rock.movers) this.jobs.push({ q: Math.min(first.get(m.room) ?? Infinity, when(m.x, m.y, m.z, 60)) - 160, run: () => this.mover(m) });
    this.jobs.push(...more(first));
    this.jobs.sort((a, b) => a.q - b.q);
  }

  /** These pieces as meshes: one for what is solid to look at, and one for glass. */
  private skins(list: readonly Piece[], lamps: readonly Lamp[], room: string, x = 0, y = 0, z = 0): THREE.Mesh[] {
    const made: THREE.Mesh[] = [];
    for (const clear of this.glass ? [false, true] : [false]) {
      const skin = new Skin();
      skin.lamps = lamps; skin.ox = x; skin.oy = y; skin.oz = z;
      for (const p of list) if (!this.glass || (p.look === 'glass') === clear) skin.piece(p);
      const mesh = skin.mesh(clear ? this.glass! : this.paint(room));
      if (mesh) made.push(mesh);
    }
    return made;
  }

  /** A soft glow round each of these lamps, all in one go. */
  protected halos(lamps: Piece[]): void {
    if (!lamps.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(lamps.flatMap((p) => [p.x, p.y, p.z]), 3));
    g.computeBoundingSphere();
    const points = new THREE.Points(g, haloMat()), b = g.boundingSphere!;
    points.matrixAutoUpdate = false;
    this.blocks.push({ mesh: points, at: b.center.clone().applyMatrix4(this.rock.tilt), r: b.radius, outside: false });
    this.hull.add(points);
  }

  private mover(m: Mover): void {
    m.now.makeTranslation(m.x, m.y, m.z);
    for (const mesh of this.skins(m.pieces, this.lights(m.room), m.room, m.x, m.y, m.z)) {
      mesh.matrixAutoUpdate = false;
      mesh.matrix = m.now; // the building keeps it where it is now
      mesh.frustumCulled = !m.path && !m.pose;
      this.dress(mesh);
      this.blocks.push({ mesh, at: V(m.x, m.y, m.z).applyMatrix4(this.rock.tilt), r: mesh.geometry.boundingSphere!.radius + 20 + m.size, outside: false });
      this.hull.add(mesh);
    }
  }

  /** Where else a wall has to have a seam, besides at the doors: along x, h or z (`k` is 0, 1 or 2). */
  protected seams(_r: Room, _k: number): number[] { return []; }

  /** One side of a room, left open wherever another room begins. Faces 0 to 5: x, y and z, low and high. */
  private wall(r: Room, face: number): void {
    const { rock } = this, axis = face >> 1, high = face & 1, lo = [r.x0, r.y0, -r.s1], hi = [r.x1, r.y1, -r.s0], i = (axis + 1) % 3, j = (axis + 2) % 3, level = high ? hi[axis] : lo[axis], n = [0, 0, 0];
    n[axis] = high ? -1 : 1;
    const others = rock.rooms.filter((o) => o !== r).map((o) => ({ lo: [o.x0, o.y0, -o.s1], hi: [o.x1, o.y1, -o.s0] })).filter((o) => o.lo[axis] < level && o.hi[axis] > level);
    const cuts = (k: number): number[] => [...others.flatMap((o) => [o.lo[k], o.hi[k]]), ...this.seams(r, k)];
    const us = marks(lo[i], hi[i], cuts(i), 9), vs = marks(lo[j], hi[j], cuts(j), 9), skin = new Skin(), coat = axis === 1 ? (high ? r.roof : r.floor) : r.wall;
    skin.lamps = this.lights(r.id);
    skin.coat(coat[0], coat[1]);
    const at = new Int32Array(us.length * vs.length).fill(-1), corner = (a: number, b: number): number => {
      const o = a * vs.length + b;
      if (at[o] < 0) { const p = [0, 0, 0]; p[axis] = level; p[i] = us[a]; p[j] = vs[b]; at[o] = skin.put(p[0], p[1], p[2], n[0], n[1], n[2], clamp(-rock.shell(p[0] + n[0] * 7, p[1] + n[1] * 7, p[2] + n[2] * 7) / 6, 0.25, 1)); }
      return at[o];
    };
    for (let a = 1; a < us.length; a++) for (let b = 1; b < vs.length; b++) {
      const u = (us[a] + us[a - 1]) / 2, v = (vs[b] + vs[b - 1]) / 2, p = [0, 0, 0];
      p[axis] = level; p[i] = u; p[j] = v;
      if (others.some((o) => u > o.lo[i] && u < o.hi[i] && v > o.lo[j] && v < o.hi[j]) || rock.hull(p[0], p[1], p[2]) > 0) continue;
      skin.quad(corner(a - 1, b - 1), corner(a - 1, b), corner(a, b - 1), corner(a, b));
    }
    this.block(skin.mesh(this.paint(r.id)));
  }

  /** Put things down for the taking: most of them on the way, some of them off it; `every` so many steps. */
  protected strew(rnd: () => number, every: (way: string) => number, make: () => THREE.Object3D): void {
    const { rock } = this, p = V();
    for (const w of rock.ways) {
      for (let i = w.from + 7; i < w.to - 2; i += every(w.id)) {
        const s = rock.steps[i];
        if (!w.next.length && s.q > rock.length - 40) continue;
        for (let n = 0; n < 24; n++) {
          const wide = rnd() < 0.65 ? 2.5 : Math.min(s.r * 0.7, 18) * (1 - n / 30);
          p.copy(s.safe).add(V((rnd() - 0.5) * 2 * wide, (rnd() - 0.5) * 1.3 * wide, (rnd() - 0.5) * wide));
          const q = rock.local(p, T);
          if (rock.at(p.x, p.y, p.z) > -5 || rock.movers.some((m) => m.reach.some((r) => Math.hypot(Math.max(0, Math.abs(q.x - r.x) - r.a), Math.max(0, Math.abs(q.y - r.y) - r.b), Math.max(0, Math.abs(q.z - r.z) - r.c)) < 4))) continue;
          const mesh = new THREE.Group(), thing = make();
          mesh.add(thing, makeHalo(0xffc98a, 13, 0.2));
          mesh.position.copy(p);
          this.spin.push(thing);
          this.root.add(mesh);
          this.gems.push({ at: p.clone(), mesh, taken: false, step: s });
          break;
        }
      }
    }
  }

  update(dt: number, p: V3, eye: V3): void {
    cave.uTime.value += dt;
    haloMat().opacity = 0.6 * indoor.uPower.value;
    for (const s of this.spin) s.rotation.y += dt * 1.8;
    for (const g of this.gems) g.mesh.visible = !g.taken && g.at.distanceToSquared(p) < 360 * 360;
    if (this.dust) blowDust(this.dust, eye);
  }
}
