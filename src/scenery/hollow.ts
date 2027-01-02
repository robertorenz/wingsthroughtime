import * as THREE from 'three';

/**
 * The shape of the Hollow Mountain: canyons and caves as one field of numbers, below zero in the air and
 * above it in the rock, in metres or nearly so. The rock that is drawn is made from it, and so is what the
 * aircraft runs into, so the two always agree.
 */

const { clamp, lerp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x: number, y: number, z: number): V3 => new THREE.Vector3(x, y, z);

/** The height of the country that the canyons are cut into, and of the water in the deep caves and in the gorge. */
export const RIM = 70, LAKE = -290, STREAM = -63;

export type Zone = 'canyon' | 'teeth' | 'narrows' | 'gallery' | 'crystal' | 'plunge' | 'lake' | 'chimney' | 'flood' | 'rise' | 'gorge' | 'loose' | 'cathedral' | 'out';
export const ZONES: Record<Zone, { name: string; rock: [number, number]; /** How thick the stalactites stand. */ teeth: number }> = {
  canyon: { name: 'THE CANYON', rock: [0xb5653a, 0xdba569], teeth: 0 },
  teeth: { name: 'HALL OF TEETH', rock: [0xa88c69, 0xd2bb95], teeth: 0.8 },
  narrows: { name: 'THE NARROWS', rock: [0x8f6a4a, 0xb99468], teeth: 0.55 },
  gallery: { name: 'THE LONG GALLERY', rock: [0x9c8468, 0xc9b28e], teeth: 0.75 },
  crystal: { name: 'CRYSTAL CAVERN', rock: [0x4f6d74, 0x86a5a6], teeth: 0.55 },
  plunge: { name: 'THE PLUNGE', rock: [0x55666a, 0x84938f], teeth: 0 },
  lake: { name: 'THE BLACK LAKE', rock: [0x566a5c, 0x93a187], teeth: 0.7 },
  chimney: { name: 'THE CHIMNEY', rock: [0x8a7458, 0xb59d76], teeth: 0.4 },
  flood: { name: 'THE FLOODED PASSAGE', rock: [0x53705f, 0x8ba188], teeth: 0.7 },
  rise: { name: 'THE WAY UP', rock: [0x8f7454, 0xbf9f74], teeth: 0.5 },
  gorge: { name: 'THE GORGE', rock: [0xa44f33, 0xd68f5c], teeth: 0 },
  loose: { name: 'THE LOOSE ROOF', rock: [0x94734e, 0xc79f6a], teeth: 0.85 },
  cathedral: { name: 'THE CATHEDRAL', rock: [0xb08d5f, 0xe0c290], teeth: 0.75 },
  out: { name: 'DAYLIGHT', rock: [0xb5653a, 0xdba569], teeth: 0 },
};

/** A point of a way through: where, how wide, how flat (1 is round) and what the place is called from here on. */
type Stop = [x: number, y: number, z: number, r: number, flat?: number, zone?: Zone];
interface Way { id: string; stops: Stop[]; /** In the open: the canyon is dug separately. */ open?: boolean; next: number[] }

const WAYS: Way[] = [
  { id: 'canyon', open: true, next: [1], stops: [[0, 27, 20, 20, 1, 'canyon'], [6, 27, -60, 20], [34, 28, -170, 20], [-22, 27, -310, 20], [18, 24, -440, 20], [2, 21, -545, 19]] },
  { id: 'mouth', next: [2, 3], stops: [[2, 21, -545, 20, 1, 'teeth'], [14, 15, -650, 19], [60, 3, -745, 19], [120, -9, -830, 23, 0.9], [166, -14, -885, 46, 0.68], [226, -19, -955, 60, 0.6], [290, -25, -1030, 46, 0.68], [346, -35, -1112, 22], [392, -42, -1195, 27, 0.85]] },
  { id: 'narrows', next: [4], stops: [[392, -42, -1195, 27, 0.85, 'narrows'], [356, -43, -1285, 16], [330, -57, -1390, 14.5], [376, -69, -1505, 15], [428, -80, -1625, 27, 0.9]] },
  { id: 'gallery', next: [4], stops: [[392, -42, -1195, 27, 0.85, 'gallery'], [480, -37, -1262, 23], [560, -44, -1355, 29, 0.85], [572, -64, -1475, 27, 0.85], [512, -76, -1572, 23], [428, -80, -1625, 27, 0.9]] },
  { id: 'deep', next: [5, 6], stops: [[428, -80, -1625, 27, 0.9, 'crystal'], [412, -91, -1735, 56, 0.66], [374, -96, -1840, 58, 0.66], [326, -98, -1930, 32, 0.9], [292, -110, -2000, 23, 1, 'plunge'], [268, -152, -2058, 23], [256, -212, -2092, 24], [232, -252, -2150, 27, 1, 'lake'], [186, -259, -2232, 46, 0.72], [122, -259, -2335, 70, 0.56], [44, -259, -2440, 66, 0.56], [-22, -256, -2532, 42, 0.72], [-62, -250, -2612, 30, 0.95]] },
  { id: 'chimney', next: [7], stops: [[-62, -250, -2612, 30, 0.95, 'chimney'], [-52, -217, -2702, 19], [-74, -168, -2802, 17], [-124, -148, -2922, 18], [-190, -160, -3055, 27]] },
  { id: 'flood', next: [7], stops: [[-62, -250, -2612, 30, 0.95, 'flood'], [-132, -269, -2692, 24], [-226, -274, -2782, 23], [-284, -250, -2892, 21], [-258, -196, -2985, 21], [-190, -160, -3055, 27]] },
  { id: 'rise', next: [8], stops: [[-190, -160, -3055, 27, 1, 'rise'], [-178, -128, -3158, 23], [-166, -76, -3262, 22], [-152, -32, -3350, 22]] },
  { id: 'gorge', open: true, next: [9], stops: [[-152, -32, -3350, 18, 1, 'gorge'], [-112, -22, -3452, 18], [-158, -22, -3580, 18], [-112, -28, -3700, 18], [-62, -38, -3806, 18]] },
  { id: 'last', next: [10], stops: [[-62, -38, -3806, 22, 1, 'loose'], [-28, -49, -3896, 22], [54, -57, -3982, 29, 0.9], [156, -56, -4062, 31, 0.9], [254, -46, -4126, 29, 0.9], [322, -40, -4186, 46, 0.72, 'cathedral'], [386, -34, -4262, 66, 0.62], [430, -28, -4352, 60, 0.66], [452, -12, -4442, 30], [454, 8, -4520, 22], [450, 22, -4590, 21]] },
  { id: 'out', open: true, next: [], stops: [[450, 22, -4590, 20, 1, 'out'], [440, 28, -4700, 20], [474, 30, -4840, 20], [452, 32, -4980, 20], [490, 34, -5140, 20]] },
];
/** The way that one sets out on. */
export const FIRST = 0;
/** Where the gate stands on the last one, as a share of its length. */
export const GATE = 0.36;

/** A slot dug from the surface: its line on the map, its floor, and half its width down there. */
const CANYONS: { floor: number; half: number; line: [number, number][] }[] = [
  { floor: 0, half: 25, line: [[0, 110], [0, 0], [34, -170], [-22, -310], [18, -440], [4, -560]] },
  { floor: -72, half: 20, line: [[-154, -3330], [-112, -3452], [-158, -3580], [-112, -3700], [-64, -3800]] },
  { floor: 0, half: 25, line: [[450, -4575], [440, -4700], [474, -4840], [452, -4980], [500, -5180], [470, -5300]] },
];
/** A hole in the roof of the first hall, up to the sky. */
export const SKYLIGHT = { x: 246, z: -968, r: 13, top: RIM + 12, bottom: -14 };

/** Rock left standing in the open: arches from wall to wall and needles from the floor. Radius at both ends. */
type Bar = [ax: number, ay: number, az: number, ra: number, bx: number, by: number, bz: number, rb: number];
const BARS: Bar[] = [
  [-34, 52, -128, 10, 78, 44, -150, 7], [30, -4, -232, 8, 27, 46, -236, 3.2], [-72, 15, -352, 9, 52, 22, -342, 6.5], [-22, -4, -408, 7.5, -19, 42, -410, 3], [46, 52, -470, 9, -32, 44, -482, 7],
  [-168, 12, -3420, 9, -66, 2, -3440, 7], [-136, -76, -3505, 7, -133, -14, -3508, 3], [-206, -44, -3560, 8, -106, -36, -3574, 6], [-176, 14, -3640, 8, -78, 20, -3652, 7], [-128, -76, -3728, 7, -125, -8, -3730, 3],
  [390, 56, -4752, 9, 520, 48, -4772, 7], [470, -4, -4900, 8, 466, 44, -4903, 3.2],
];

/** One step along a way. */
export interface Step {
  i: number; way: number; at: V3; r: number; flat: number; zone: Zone;
  /** Metres from the start; the two sides of a fork run from the same figure to the same figure. */
  q: number;
  /** Straight on from here. */
  on: V3;
  /** A line that swings from side to side, and stays clear of everything: whoever keeps to it gets through. */
  safe: V3;
}
const STEP = 9;

interface Part { a: V3; d: V3; len2: number; r0: number; r1: number; f0: number; f1: number; lo: V3; hi: V3 }

const hash = (x: number, y: number, z: number): number => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
};
/** Smooth noise from -1 to 1. */
export function lumps(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k;
  u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w);
  const row = (b: number, c: number): number => { const p = hash(i, b, c); return p + (hash(i + 1, b, c) - p) * u; };
  const a = row(j, k), b = row(j, k + 1);
  const front = a + (row(j + 1, k) - a) * v, back = b + (row(j + 1, k + 1) - b) * v;
  return front + (back - front) * w;
}
const smin = (a: number, b: number, k: number): number => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a: number, b: number, k: number): number => -smin(-a, -b, k);

/** Everything near one place, so that the rest need not be looked at. */
interface Near { parts: Part[]; bars: Part[]; open: boolean }
const CELL = 40;

export class Hollow {
  readonly steps: Step[] = [];
  /** First and last step of each way. */
  readonly ways: { id: string; from: number; to: number; next: number[]; open: boolean }[] = [];
  readonly length: number;
  private parts: Part[] = [];
  private bars: Part[] = [];
  private near = new Map<number, Near>();
  private cuts: { floor: number; half: number; line: THREE.Vector2[] }[];

  constructor() {
    this.cuts = CANYONS.map((c) => ({ ...c, line: new THREE.CatmullRomCurve3(c.line.map(([x, z]) => V(x, 0, z))).getSpacedPoints(c.line.length * 8).map((p) => new THREE.Vector2(p.x, p.z)) }));
    const start: number[] = [], span = WAYS.map((w) => this.curve(w).getLength());
    // Both sides of a fork count as the same distance.
    const fork = new Map<number, number>();
    for (const w of WAYS) if (w.next.length > 1) for (const n of w.next) fork.set(n, w.next.reduce((s, k) => s + span[k], 0) / w.next.length);
    start[FIRST] = 0;
    WAYS.forEach((w, i) => { for (const n of w.next) start[n] = start[i] + (fork.get(i) ?? span[i]); });
    this.length = start[WAYS.length - 1] + span[WAYS.length - 1] * GATE;
    WAYS.forEach((w, way) => {
      const curve = this.curve(w), n = Math.ceil(span[way] / STEP), from = this.steps.length, last = w.stops.length - 1;
      for (let i = 0; i <= n; i++) {
        const t = curve.getUtoTmapping(i / n, 0) * last, k = Math.min(last - 1, Math.floor(t)), u = t - k, e = smoothstep(u, 0, 1);
        const a = w.stops[k], b = w.stops[k + 1];
        let zone: Zone = 'canyon';
        for (let j = 0; j <= k; j++) zone = w.stops[j][5] ?? zone;
        const at = curve.getPointAt(i / n);
        this.steps.push({ i: this.steps.length, way, at, r: lerp(a[3], b[3], e), flat: lerp(a[4] ?? 1, b[4] ?? 1, e), zone, q: start[way] + (i / n) * (fork.get(way) ?? span[way]), on: curve.getTangentAt(i / n), safe: at.clone() });
      }
      this.ways.push({ id: w.id, from, to: this.steps.length - 1, next: w.next, open: !!w.open });
      if (!w.open) for (let i = from; i < this.steps.length - 1; i++) this.parts.push(part(this.steps[i].at, this.steps[i + 1].at, this.steps[i].r, this.steps[i + 1].r, this.steps[i].flat, this.steps[i + 1].flat));
    });
    const h = SKYLIGHT;
    this.parts.push(part(V(h.x, h.bottom, h.z), V(h.x + 4, h.top, h.z), h.r + 3, h.r, 1, 1));
    for (const [ax, ay, az, ra, bx, by, bz, rb] of BARS) this.bars.push(part(V(ax, ay, az), V(bx, by, bz), ra, rb, 1, 1));
    this.swing();
    this.pillars();
    this.near.clear();
    this.clear();
  }

  private curve(w: Way): THREE.CatmullRomCurve3 {
    const c = new THREE.CatmullRomCurve3(w.stops.map(([x, y, z]) => V(x, y, z)), false, 'centripetal');
    c.arcLengthDivisions = 400;
    return c;
  }

  /** A slalom down the middle of every way, wider where there is more room. */
  private swing(): void {
    for (const w of this.ways) for (let i = w.from; i <= w.to; i++) {
      const s = this.steps[i], k = (i - w.from) / (w.to - w.from), ends = smoothstep(Math.min(k, 1 - k), 0, 0.12);
      const room = Math.max(0, Math.min(s.r - 13, 26)), side = V(-s.on.z, 0, s.on.x).normalize();
      s.safe.addScaledVector(side, Math.sin(s.q / 46) * room * 0.6 * ends).add(V(0, Math.sin(s.q / 61 + 1) * Math.max(0, s.r * s.flat - 14) * 0.4 * ends, 0));
    }
  }

  /** Columns from floor to roof in the halls, each on the other side of the slalom. */
  private pillars(): void {
    for (const w of this.ways) for (let i = w.from + 4, last = -99; i < w.to - 4; i++) {
      const s = this.steps[i];
      if (w.open || s.r < 40 || i - last < 6) continue;
      const side = V(-s.on.z, 0, s.on.x).normalize(), off = s.safe.clone().sub(s.at).dot(side);
      if (Math.abs(off) < 11) continue;
      last = i;
      const c = s.at.clone().addScaledVector(side, -Math.sign(off) * s.r * (0.2 + 0.16 * (lumps(i, 3.3, 7.7) + 1))), high = s.r * s.flat + 6, lean = lumps(i * 1.7, 9, 2) * 6;
      const mid = V(c.x + lean, c.y + lean * 0.5, c.z);
      this.bars.push(part(c.clone().setY(c.y - high), mid, 12, 4.6, 1, 1), part(mid, V(c.x + lean * 1.6, c.y + high, c.z), 4.6, 13, 1, 1));
    }
  }

  /** Bend the slalom clear of the walls and of everything that stands in the way, and keep it smooth. */
  private clear(): void {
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

  private around(x: number, y: number, z: number): Near {
    const i = Math.floor(x / CELL), j = Math.floor(y / CELL), k = Math.floor(z / CELL), key = ((i + 64) * 256 + (j + 64)) * 1024 + (k + 512);
    let n = this.near.get(key);
    if (!n) {
      const lo = V(i, j, k).multiplyScalar(CELL).subScalar(18), hi = V(i + 1, j + 1, k + 1).multiplyScalar(CELL).addScalar(18);
      const hit = (p: Part): boolean => p.lo.x < hi.x && p.hi.x > lo.x && p.lo.y < hi.y && p.hi.y > lo.y && p.lo.z < hi.z && p.hi.z > lo.z;
      n = { parts: this.parts.filter(hit), bars: this.bars.filter(hit), open: this.cuts.some((c) => c.line.some((q) => q.x > lo.x - 90 && q.x < hi.x + 90 && q.y > lo.z - 90 && q.y < hi.z + 90)) };
      this.near.set(key, n);
    }
    return n;
  }

  /** Without the lumps: quick, and good enough for light and shade. */
  rough(x: number, y: number, z: number, near = this.around(x, y, z)): number {
    let v = 60;
    for (const p of near.parts) {
      const ox = x - p.a.x, oy = y - p.a.y, oz = z - p.a.z, t = clamp((ox * p.d.x + oy * p.d.y + oz * p.d.z) / p.len2, 0, 1);
      const f = p.f0 + (p.f1 - p.f0) * t, dx = ox - p.d.x * t, dy = (oy - p.d.y * t) / f, dz = oz - p.d.z * t;
      v = smin(v, Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.r0 + (p.r1 - p.r0) * t), 9);
    }
    if (near.open) {
      v = smin(v, RIM - y, 7);
      for (const c of this.cuts) {
        const far = this.beside(c.line, x, z), up = Math.max(0, y - c.floor);
        // Ledges, one above the other.
        const ledge = up / 17, wide = c.half + up * 0.1 + (Math.floor(ledge) + smoothstep(ledge % 1, 0.62, 1)) * 2.6;
        v = smin(v, smax(far - wide, c.floor - y, 16), 6);
      }
    }
    for (const p of near.bars) {
      const ox = x - p.a.x, oy = y - p.a.y, oz = z - p.a.z, t = clamp((ox * p.d.x + oy * p.d.y + oz * p.d.z) / p.len2, 0, 1);
      v = smax(v, p.r0 + (p.r1 - p.r0) * t - Math.hypot(ox - p.d.x * t, oy - p.d.y * t, oz - p.d.z * t), 7);
    }
    return v;
  }

  /** Below zero in the air, above it in the rock. */
  at(x: number, y: number, z: number): number {
    const v = this.rough(x, y, z);
    return v > 12 || v < -12 ? v : v + lumps(x / 24, y / 19, z / 24) * 3.6 + lumps(x / 8.5 + 40, y / 7, z / 8.5) * 1.3;
  }

  /** The way into the rock. */
  slope(p: V3, out: V3, e = 1.6): V3 {
    return out.set(this.at(p.x + e, p.y, p.z) - this.at(p.x - e, p.y, p.z), this.at(p.x, p.y + e, p.z) - this.at(p.x, p.y - e, p.z), this.at(p.x, p.y, p.z + e) - this.at(p.x, p.y, p.z - e)).normalize();
  }

  /** How far it is to the rock that way, or `far` if there is none. */
  cast(from: V3, dir: V3, far: number): number {
    let d = 0;
    while (d < far) {
      const v = this.at(from.x + dir.x * d, from.y + dir.y * d, from.z + dir.z * d);
      if (v > -0.05) return d;
      d += Math.max(0.35, -v * 0.55);
    }
    return far;
  }

  private beside(line: THREE.Vector2[], x: number, z: number): number {
    let best = Infinity;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], ux = b.x - a.x, uz = b.y - a.y, t = clamp(((x - a.x) * ux + (z - a.y) * uz) / (ux * ux + uz * uz), 0, 1), dx = x - a.x - ux * t, dz = z - a.y - uz * t;
      best = Math.min(best, dx * dx + dz * dz);
    }
    return Math.sqrt(best);
  }

  /** How much of the sky lights this place: 1 in the open, 0 deep inside. */
  sky(x: number, y: number, z: number): number {
    let k = 0;
    for (const c of this.cuts) k = Math.max(k, (1 - smoothstep(this.beside(c.line, x, z) - c.half - Math.max(0, y - c.floor) * 0.2, 0, 85)) * (1 - smoothstep(c.floor - y, 8, 60)));
    if (y > RIM - 9) return 1;
    const h = SKYLIGHT, d = Math.hypot(x - h.x, z - h.z) - h.r;
    return y > h.bottom - 60 ? Math.max(k, d < 0 ? 1 : (1 - smoothstep(d, 0, 46)) * 0.42) : k;
  }

  /** Metres to the nearest opening, for the sky seen from inside. */
  outside(x: number, y: number, z: number): number {
    let d = Infinity;
    for (const c of this.cuts) d = Math.min(d, Math.max(0, this.beside(c.line, x, z) - c.half - 10) + Math.max(0, c.floor - 20 - y));
    return d;
  }

  /** Whether the sun gets there. */
  sunny(x: number, y: number, z: number, sun: V3): number {
    let soft = 1;
    for (let t = 3; t < 190; t += 7) {
      const h = y + sun.y * t;
      if (h > RIM + 2) break;
      const v = this.rough(x + sun.x * t, h, z + sun.z * t);
      if (v > -0.4) return 0;
      soft = Math.min(soft, (-v / t) * 7);
    }
    return soft;
  }

  /** The step that a place belongs to: the one it lies deepest inside. */
  find(p: V3): Step {
    let best = this.steps[0], d = Infinity;
    for (const s of this.steps) {
      const e = s.at.distanceToSquared(p) / (s.r * s.r);
      if (e < d) { d = e; best = s; }
    }
    return best;
  }

  /** So many steps further on, over the joins; at a fork along the way that lies nearer `p`. */
  ahead(s: Step, n: number, p: V3 = s.at): Step {
    for (; n > 0; n--) {
      const w = this.ways[s.way];
      if (s.i < w.to) { s = this.steps[s.i + 1]; continue; }
      if (!w.next.length) return s;
      const ways = w.next.map((k) => this.steps[this.ways[k].from + 1]), probe = (q: Step): number => this.steps[q.i + 8].at.distanceToSquared(p);
      s = ways.reduce((a, b) => (probe(b) < probe(a) ? b : a));
    }
    return s;
  }
}

function part(a: V3, b: V3, r0: number, r1: number, f0: number, f1: number): Part {
  const d = b.clone().sub(a), r = Math.max(r0, r1);
  return { a, d, len2: d.lengthSq(), r0, r1, f0, f1, lo: a.clone().min(b).subScalar(r), hi: a.clone().max(b).addScalar(r) };
}
