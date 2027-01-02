import * as THREE from 'three';
import { Country, GRID, NX, NZ, X0, Z0, type Course, type Part } from './country';
import { lumps } from './hollow';

/** Country with caves under it: wherever two bends in a row have a roof, the line goes on below the ground. */

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const { abs, exp, floor, hypot, max, min, sqrt } = Math;

/** A hole in the roof of a cave, and where its light falls. */
export interface Shaft { x: number; z: number; r: number; y0: number; y1: number; q: number }

export abstract class Caves<Z extends string = string> extends Country<Z> {
  readonly shafts: Shaft[] = [];
  private caveX = new Float32Array(NX * NZ).fill(NaN); private caveY = new Float32Array(NX * NZ); private caveR = new Float32Array(NX * NZ);
  private tx = 0; private ty = 0; private tr = 0;
  private hollows: { way: number; i: number }[][] = [];
  /** Where one comes in or out. */
  private mouths: { x: number; z: number }[] = [];

  constructor(course: Course<Z>[], parts: Record<Z, Part>, gate: number) {
    super(course, parts, gate);
    for (const [way, river] of this.rivers.entries()) river.forEach((r, i) => {
      if (r.roof) { const j = floor(-r.z / 60); (this.hollows[j] ??= []).push({ way, i }); }
      if (i && !r.roof !== !river[i - 1].roof) this.mouths.push({ x: r.x, z: r.z });
    });
  }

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
  protected tunnel(x: number, z: number): boolean {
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
  /** How deep under the ground a place is, from 0 in the open to 1. */
  under(x: number, y: number, z: number): number { return this.tunnel(x, z) && this.tx < this.tr * 1.15 + 9 && y < this.ty + this.tr * 1.45 + 9 ? smoothstep(this.ground(x, z) - y, 6, 26) : 0; }
  /** How much daylight gets to a place in a cave. */
  day(x: number, y: number, z: number): number {
    let d = 0;
    for (const s of this.shafts) d += exp(-hypot(x - s.x, (y - s.y0) * 0.6, z - s.z) / 27) * 1.3;
    for (const m of this.mouths) d += exp(-hypot(x - m.x, z - m.z) / 46) * 1.1;
    return min(1, d);
  }
  /** How low and high there is a cave round there. */
  deep(x: number, z: number): [number, number] | null { return this.tunnel(x, z) && this.tx < this.tr * 1.15 + 12 ? [this.ty - 6, this.ty + this.tr * 1.45 + 8] : null; }
  /** The height of the roof over a point of a way, so far to the side. */
  protected roof(way: number, k: number, side: number): number { const r = this.reach(way, k); return r.level + r.roof * 0.6 + r.roof * 0.85 * sqrt(max(0.02, 1 - (side / (r.roof * 1.15)) ** 2)); }
  /** The height of whatever one would land on. */
  floor(x: number, y: number, z: number): number { const g = this.ground(x, z); return y < g - 4 && this.tunnel(x, z) ? this.ty : g; }
}
