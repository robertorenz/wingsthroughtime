import * as THREE from 'three';

/**
 * A way through a level that is flown in three dimensions: a chain of steps with forks in it, through a field
 * of numbers that is below zero in the air and above it in whatever one can run into, in metres or nearly so.
 */

const { lerp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x: number, y: number, z: number): V3 => new THREE.Vector3(x, y, z);

/** A point of a way through: where, how wide, how flat (1 is round) and what the place is called from here on. */
export type Stop<Z extends string> = [x: number, y: number, z: number, r: number, flat?: number, zone?: Z];
export interface Way<Z extends string> { id: string; stops: Stop<Z>[]; /** In the open. */ open?: boolean; next: number[] }

/** One step along a way. */
export interface Step<Z extends string = string> {
  i: number; way: number; at: V3; r: number; flat: number; zone: Z;
  /** Metres from the start; the two sides of a fork run from the same figure to the same figure. */
  q: number;
  /** Straight on from here. */
  on: V3;
  /** A line that swings from side to side, and stays clear of everything: whoever keeps to it gets through. */
  safe: V3;
}
const STEP = 9;

export abstract class Route<Z extends string = string> {
  readonly steps: Step<Z>[] = [];
  /** First and last step of each way. */
  readonly ways: { id: string; from: number; to: number; next: number[]; open: boolean }[] = [];
  /** How far it is to the gate. */
  length = 0;

  /** Below zero in the air, above it in what is solid. */
  abstract at(x: number, y: number, z: number): number;
  /** The same for the camera, which may ignore small things. */
  view(x: number, y: number, z: number): number { return this.at(x, y, z); }

  /** Turn the points into steps. `gate` is where the gate stands on the last way, as a share of its length. */
  protected lay(ways: Way<Z>[], gate: number, place: (v: V3) => V3 = (v) => v): void {
    const curves = ways.map((w) => {
      const c = new THREE.CatmullRomCurve3(w.stops.map(([x, y, z]) => place(V(x, y, z))), false, 'centripetal');
      c.arcLengthDivisions = 400;
      return c;
    });
    const start: number[] = [0], span = curves.map((c) => c.getLength());
    // Both sides of a fork count as the same distance.
    const fork = new Map<number, number>();
    for (const w of ways) if (w.next.length > 1) for (const n of w.next) fork.set(n, w.next.reduce((s, k) => s + span[k], 0) / w.next.length);
    ways.forEach((w, i) => { for (const n of w.next) start[n] = start[i] + (fork.get(i) ?? span[i]); });
    this.length = start[ways.length - 1] + span[ways.length - 1] * gate;
    ways.forEach((w, way) => {
      const curve = curves[way], n = Math.ceil(span[way] / STEP), from = this.steps.length, last = w.stops.length - 1;
      for (let i = 0; i <= n; i++) {
        const t = curve.getUtoTmapping(i / n, 0) * last, k = Math.min(last - 1, Math.floor(t)), u = t - k, e = smoothstep(u, 0, 1);
        const a = w.stops[k], b = w.stops[k + 1];
        let zone = w.stops[0][5]!;
        for (let j = 0; j <= k; j++) zone = w.stops[j][5] ?? zone;
        const at = curve.getPointAt(i / n);
        this.steps.push({ i: this.steps.length, way, at, r: lerp(a[3], b[3], e), flat: lerp(a[4] ?? 1, b[4] ?? 1, e), zone, q: start[way] + (i / n) * (fork.get(way) ?? span[way]), on: curve.getTangentAt(i / n), safe: at.clone() });
      }
      this.ways.push({ id: w.id, from, to: this.steps.length - 1, next: w.next, open: !!w.open });
    });
  }

  /** A slalom down the middle of every way, wider where there is more room. */
  protected swing(): void {
    for (const w of this.ways) for (let i = w.from; i <= w.to; i++) {
      const s = this.steps[i], k = (i - w.from) / (w.to - w.from), ends = smoothstep(Math.min(k, 1 - k), 0, 0.12);
      const room = Math.max(0, Math.min(s.r - 13, 26)), side = V(-s.on.z, 0, s.on.x).normalize();
      s.safe.addScaledVector(side, Math.sin(s.q / 46) * room * 0.6 * ends).add(V(0, Math.sin(s.q / 61 + 1) * Math.max(0, s.r * s.flat - 14) * 0.4 * ends, 0));
    }
  }

  /** Bend the slalom clear of the walls and of everything that stands in the way, and keep it smooth. */
  protected clear(): void {
    const g = V(0, 0, 0);
    for (let n = 0; n < 60; n++) for (const w of this.ways) {
      for (let i = w.from + 1; i < w.to; i++) {
        const p = this.steps[i].safe, v = this.at(p.x, p.y, p.z);
        if (v > -10.5) p.addScaledVector(this.slope(p, g), -Math.min(2.5, (v + 10.5) * 0.4));
      }
      const was = this.steps.slice(w.from, w.to + 1).map((s) => s.safe.clone());
      for (let i = 1; i < was.length - 1; i++) this.steps[w.from + i].safe.lerp(g.copy(was[i - 1]).add(was[i + 1]).multiplyScalar(0.5), 0.5);
    }
  }

  /** The way into what is solid. */
  slope(p: V3, out: V3, e = 1.6): V3 {
    return out.set(this.at(p.x + e, p.y, p.z) - this.at(p.x - e, p.y, p.z), this.at(p.x, p.y + e, p.z) - this.at(p.x, p.y - e, p.z), this.at(p.x, p.y, p.z + e) - this.at(p.x, p.y, p.z - e)).normalize();
  }

  /** How far one can go that way, or `far` if nothing is in the way. */
  cast(from: V3, dir: V3, far: number): number {
    let d = 0;
    while (d < far) {
      const v = this.at(from.x + dir.x * d, from.y + dir.y * d, from.z + dir.z * d);
      if (v > -0.05) return d;
      d += Math.max(0.35, -v * 0.55);
    }
    return far;
  }

  /** The step that a place belongs to: the one it lies deepest inside. `_last` is where one was a moment ago. */
  find(p: V3, _last?: Step<Z>): Step<Z> {
    let best = this.steps[0], d = Infinity;
    for (const s of this.steps) {
      const e = s.at.distanceToSquared(p) / (s.r * s.r);
      if (e < d) { d = e; best = s; }
    }
    return best;
  }

  /** So many steps further on, over the joins; at a fork along the way that lies nearer `p`. */
  ahead(s: Step<Z>, n: number, p: V3 = s.at): Step<Z> {
    for (; n > 0; n--) {
      const w = this.ways[s.way];
      if (s.i < w.to) { s = this.steps[s.i + 1]; continue; }
      if (!w.next.length) return s;
      const ways = w.next.map((k) => this.steps[this.ways[k].from + 1]), probe = (q: Step<Z>): number => this.steps[q.i + 8].at.distanceToSquared(p);
      s = ways.reduce((a, b) => (probe(b) < probe(a) ? b : a));
    }
    return s;
  }
}

