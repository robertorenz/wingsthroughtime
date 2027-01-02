import * as THREE from 'three';
import { CHUNK_D } from '../terrain';
import { DENSITY, Planter, type Plant } from './flora';
import { lavaMat, oddMat, waterMat } from './materials';
import { noise } from './textures';

/** The country of the strange levels. Every point of it follows from how far along the way it lies, so a level is the same each time. */

export type Land = 'house' | 'canyon' | 'storm' | 'volcano' | 'andes' | 'ice' | 'mars' | 'isles' | 'jungle' | 'savanna' | 'race' | 'side' | 'night' | 'pacific' | 'circus' | 'caves' | 'titanic' | 'mall' | 'farm' | 'sun' | 'river' | 'peak' | 'clock' | 'dinos' | 'fair' | 'london' | 'newyork' | 'frisco' | 'chicago' | 'washington' | 'mexico';
/** The ones that lie in ordinary country, or over the open sea; those in full 3D bring their own. */
export type Plain = 'storm' | 'race' | 'side' | 'night' | 'pacific' | 'circus' | 'caves' | 'titanic' | 'mall' | 'farm' | 'sun' | 'river' | 'peak' | 'clock' | 'dinos' | 'fair' | 'london' | 'newyork' | 'frisco' | 'chicago' | 'washington' | 'mexico';
const PLAIN: readonly Land[] = ['storm', 'race', 'side', 'night', 'pacific', 'circus', 'caves', 'titanic', 'mall', 'farm', 'sun', 'river', 'peak', 'clock', 'dinos', 'fair', 'london', 'newyork', 'frisco', 'chicago', 'washington', 'mexico'];
export const isPlain = (l: Land): l is Plain => PLAIN.includes(l);

const mix = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, smooth = (a: number, b: number, v: number): number => THREE.MathUtils.smoothstep(v, a, b);

/** How far it is through each level, in metres; for the volcano, as far as what lives in it. */
export const LENGTH = { house: 5700, canyon: 7600, storm: 5750, andes: 5750, volcano: 3700, ice: 5700, mars: 5600, isles: 3900, jungle: 3900, savanna: 4700, race: 7230, side: 4500, night: 5300, pacific: Infinity, circus: 5800, caves: Infinity, titanic: Infinity, mall: Infinity, farm: Infinity, sun: Infinity, river: Infinity, peak: Infinity, clock: Infinity, dinos: Infinity, fair: Infinity, london: Infinity, newyork: Infinity, frisco: Infinity, chicago: Infinity, washington: Infinity, mexico: Infinity } as const;

/** The rooms, one after another: walls, floor, and where the door out of each one is. */
export const ROOM = 1000, WALL_X = 100, CEILING = 96;
export const ROOMS: { wall: number; floor: number; kind: 2 | 3 | 4; door: number }[] = [
  { wall: 0xd9d3a8, floor: 0xe8e4d8, kind: 3, door: 32 }, // kitchen
  { wall: 0x9db3a0, floor: 0xa87446, kind: 2, door: -36 }, // dining room
  { wall: 0xc9a27c, floor: 0x7d3b33, kind: 4, door: 38 }, // living room
  { wall: 0x9fc0d6, floor: 0xc79a62, kind: 2, door: 0 }, // playroom
  { wall: 0x7d8f78, floor: 0x6f4a30, kind: 2, door: 0 }, // study
];
export const roomAt = (s: number): number => clamp(Math.floor(s / ROOM), 0, ROOMS.length - 1);

/** Where the middle of the way through lies. */
export function pathAt(land: Land, s: number): number {
  if (land === 'canyon') {
    const k = smooth(150, 1500, s) * mix(0.6, 1, smooth(1500, 5200, s));
    return k * (44 * Math.sin(s / 187) + 21 * Math.sin(s / 84 + 1.3));
  }
  if (land === 'andes') return smooth(100, 900, s) * (62 * Math.sin(s / 330) + 24 * Math.sin(s / 142 + 2));
  if (land === 'ice') return smooth(300, 1500, s) * (1 - smooth(4000, 4500, s)) * (46 * Math.sin(s / 300) + 20 * Math.sin(s / 130 + 1));
  if (land === 'mars') return smooth(150, 900, s) * (58 * Math.sin(s / 290) + 26 * Math.sin(s / 121 + 0.6));
  if (land === 'jungle') return smooth(200, 900, s) * (1 - smooth(3500, 3900, s)) * (40 * Math.sin(s / 260 + 1) + 16 * Math.sin(s / 110));
  return 0;
}
/** How far it is from there to the foot of the walls. */
export function widthAt(land: Land, s: number): number {
  if (land === 'canyon') return mix(34, 21, smooth(300, 5600, s)) + 4.5 * Math.sin(s / 131 + 0.7) + 2 * Math.sin(s / 47);
  if (land === 'andes') return 52 + 9 * Math.sin(s / 210 + 1);
  if (land === 'ice') return mix(74, 50, smooth(900, 1700, s)) + smooth(4100, 4600, s) * 60 + 6 * Math.sin(s / 90);
  if (land === 'mars') return 50 + 10 * Math.sin(s / 170);
  if (land === 'jungle') return 58 + 7 * Math.sin(s / 140) + smooth(3500, 3900, s) * 80;
  return land === 'volcano' ? 172 : land === 'savanna' ? 205 : 400;
}

/** The passes: a ridge across the valley every so often, and how high its lowest point is. */
export const PASS = 560, FIRST_PASS = 760;
export const passHeight = (i: number): number => (i < 0 ? 0 : [12, 16, 20, 15, 23, 19, 25, 21, 26][Math.min(8, i)]);

/** Walls as [metres beyond the foot, height]. */
type Walled = Exclude<Land, Plain | 'house' | 'isles'>;
const WALLS: Record<Walled, [number, number][]> = {
  ice: [[0, 0], [3, 20], [6, 38], [16, 44], [60, 50], [160, 66], [360, 84], [700, 104]],
  mars: [[0, 0], [9, 7], [15, 24], [25, 29], [32, 52], [66, 58], [90, 78], [220, 88], [460, 104], [700, 96]],
  jungle: [[0, 0], [8, 6], [20, 26], [27, 56], [52, 64], [120, 88], [300, 112], [700, 100]],
  savanna: [[0, 0], [60, 2], [160, 12], [300, 34], [460, 52], [700, 40]],
  canyon: [[0, 0], [1.6, 8], [4.5, 11], [6, 25], [10.5, 29], [12.5, 47], [21, 52], [24, 74], [52, 79], [130, 88], [330, 104], [700, 96]],
  andes: [[0, 0], [16, 8], [38, 26], [66, 52], [104, 84], [150, 116], [215, 92], [300, 138], [430, 112], [680, 160]],
  volcano: [[0, 0], [9, 10], [20, 34], [38, 58], [60, 92], [96, 126], [170, 142], [420, 120]],
};
function wall(land: Walled, t: number): number {
  const w = WALLS[land];
  if (t <= 0) return 0;
  for (let i = 1; i < w.length; i++) if (t < w[i][0]) return mix(w[i - 1][1], w[i][1], (t - w[i - 1][0]) / (w[i][0] - w[i - 1][0]));
  return w[w.length - 1][1];
}

/** Height of the ground, as it is drawn and as it is flown into. */
export function heightAt(land: Land, x: number, s: number): number {
  if (land === 'house' || land === 'isles' || isPlain(land)) return 0;
  const u = x - pathAt(land, s), t = Math.abs(u) - widthAt(land, s), side = u < 0 ? 11 : 47;
  let h = wall(land, t);
  if (land === 'canyon') return h + (t > 24 ? (noise(s * 0.02, t * 0.03, side) - 0.5) * 22 : 0);
  if (land === 'volcano') return h * (0.8 + noise(s * 0.012, 1.5, side) * 0.45) + 25 * (1 - smooth(230, 520, s)) * (0.92 + noise(x * 0.03, s * 0.03, 8) * 0.16); // over the rim, and down
  if (land !== 'andes') return h * (0.78 + noise(s * 0.013, t * 0.01 + 2, side) * 0.46) + (t > 0 ? Math.min(1, t / 20) * (noise(s * 0.04, t * 0.05, side) - 0.5) * (land === 'savanna' ? 5 : 12) : 0);
  h *= 0.72 + noise(s * 0.011, t * 0.01 + 3, side) * 0.62;
  if (t > 0) h += Math.min(1, t / 40) * (noise(s * 0.035, t * 0.04, side + 5) - 0.5) * 22;
  // The ridge that joins the two sides, lowest near the middle of the way.
  const i = Math.round((s - FIRST_PASS) / PASS);
  if (i < 0) return Math.max(0, h);
  const d = (s - FIRST_PASS - i * PASS) / 92;
  if (Math.abs(d) >= 1) return Math.max(0, h);
  const b = (1 - d * d) ** 2, q = clamp(Math.abs(u) / 52, 0, 1.6);
  return Math.max(0, h) + passHeight(i) * b * (1 + q * q * 0.55) * (0.93 + noise(x * 0.06, s * 0.05, 3) * 0.14);
}

/** The two streams of lava across the crater: where each runs, and half its width. */
export const lavaAt = (i: 0 | 1, s: number): [number, number] => (i
  ? [78 + 46 * Math.sin(s / 240 + 2) + 18 * Math.sin(s / 95), 8 + 2.5 * Math.sin(s / 60)]
  : [-52 + 58 * Math.sin(s / 205) + 20 * Math.sin(s / 88 + 1), 11 + 3.5 * Math.sin(s / 71)]);

const C = new THREE.Color(), D = new THREE.Color();

/** What grows there. */
function grow(land: 'jungle' | 'savanna', s0: number, group: THREE.Group): void {
  const p = new Planter(), wet = land === 'jungle', kinds: Plant[] = wet ? ['palm', 'oakB', 'palm', 'sequoia', 'bush', 'oakA'] : ['scrub', 'scrub', 'bush', 'scrub', 'reed'];
  for (let i = 0; i < (wet ? 420 : 520) * DENSITY; i++) {
    const s = s0 + Math.random() * CHUNK_D, q = Math.random() < 0.5 ? -1 : 1, c = pathAt(land, s), w = widthAt(land, s), kind = kinds[i % kinds.length];
    // In the valley itself only what is low; the big trees stand along its edges and up the slopes.
    const x = wet ? c + q * (kind === 'bush' ? 22 + Math.random() * w : w - 6 + Math.random() ** 1.6 * 150) : (Math.random() - 0.5) * 900, h = heightAt(land, x, s);
    p.put(kind, x, CHUNK_D / 2 - (s - s0), h - 0.3, wet ? 1.3 + Math.random() * 1.1 : 0.9 + Math.random());
  }
  p.plant(group);
}

/** A ribbon along the ground: lava, or the river at the bottom of the canyon. */
function ribbon(s0: number, at: (s: number) => [number, number], y: number, mat: THREE.Material): THREE.Mesh {
  const pos: number[] = [], nor: number[] = [], shore: number[] = [], idx: number[] = [], rows = 48, cols = [-1, -0.72, -0.3, 0.3, 0.72, 1];
  for (let j = 0; j <= rows; j++) {
    const z = CHUNK_D * (0.5 - j / rows), [x, w] = at(s0 + CHUNK_D * (j / rows));
    cols.forEach((c, i) => {
      pos.push(x + c * w, y, z);
      nor.push(0, 1, 0);
      shore.push(Math.abs(c));
      if (j < rows && i < cols.length - 1) {
        const a = j * cols.length + i, b = a + cols.length;
        idx.push(a, a + 1, b + 1, a, b + 1, b);
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true;
  return m;
}

/** One stretch of it, starting `s0` metres along the way at the edge nearer the camera. */
export function makeOddChunk(land: Exclude<Land, Plain>, s0: number): THREE.Group {
  const group = new THREE.Group();
  group.userData.shore = () => -920;
  group.userData.s0 = s0;
  const pos: number[] = [], nor: number[] = [], col: number[] = [], kind: number[] = [], idx: number[] = [];
  const put = (x: number, y: number, z: number, n: [number, number, number], c: THREE.Color, k: number): void => {
    pos.push(x, y, z); nor.push(...n); col.push(c.r, c.g, c.b); kind.push(k);
  };
  const quad = (a: number, b: number, c: number, d: number): unknown => idx.push(a, b, c, a, c, d);

  if (land === 'house') {
    // Floor, both walls with their skirting, and the ceiling, changing where one room ends and the next begins.
    const cuts = [s0, ...Array.from({ length: ROOMS.length }, (_, i) => (i + 1) * ROOM).filter((c) => c > s0 && c < s0 + CHUNK_D), s0 + CHUNK_D];
    for (let i = 1; i < cuts.length; i++) {
      const a = cuts[i - 1], b = cuts[i], room = ROOMS[roomAt((a + b) / 2)], za = CHUNK_D / 2 - (a - s0), zb = CHUNK_D / 2 - (b - s0);
      const face = (p: [number, number, number][], n: [number, number, number], c: number, k: number): void => {
        const f = pos.length / 3;
        for (const [x, y, z] of p) put(x, y, z, n, C.setHex(c), k);
        quad(f, f + 1, f + 2, f + 3);
      };
      face([[-WALL_X, 0, za], [WALL_X, 0, za], [WALL_X, 0, zb], [-WALL_X, 0, zb]], [0, 1, 0], room.floor, room.kind);
      face([[-WALL_X, CEILING, za], [-WALL_X, CEILING, zb], [WALL_X, CEILING, zb], [WALL_X, CEILING, za]], [0, 1, 0], 0xf1ece0, 9);
      for (const q of [-1, 1]) {
        face([[q * WALL_X, 0, za], [q * WALL_X, CEILING, za], [q * WALL_X, CEILING, zb], [q * WALL_X, 0, zb]], [-q * 0.75, 0.66, 0], room.wall, 5);
        face([[q * (WALL_X - 0.8), 0, za], [q * (WALL_X - 0.8), 5, za], [q * (WALL_X - 0.8), 5, zb], [q * (WALL_X - 0.8), 0, zb]], [-q * 0.6, 0.8, 0], 0xf3efe4, 9);
      }
    }
  } else if (land === 'isles') {
    // Nothing but cloud, in heaps.
    const rows = 24, n = 60, at = (x: number, s: number): number => (noise(x * 0.018, s * 0.018, 5) + noise(x * 0.05, s * 0.05, 9) * 0.45 - 0.95) * 17;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1, x = u * Math.abs(u) * 640 + u * 60, s = s0 + CHUNK_D * (j / rows), e = 3, gx = (at(x + e, s) - at(x - e, s)) / (2 * e), gz = -(at(x, s + e) - at(x, s - e)) / (2 * e), l = 1 / Math.hypot(gx, 1, gz), y = at(x, s);
      put(x, y, CHUNK_D * (0.5 - j / rows), [-gx * l, l, -gz * l], C.setHex(0xbccbe2).lerp(new THREE.Color(0xffffff), smooth(-9, 2, y)), 9);
      if (j < rows && i < n) { const a = j * (n + 1) + i, b = a + n + 1; quad(a, a + 1, b + 1, b); }
    }
  } else {
    const rows = land === 'canyon' ? 48 : 32, floor = land === 'canyon' ? [0, 0.35, 0.6, 0.85] : land === 'andes' ? [0, 0.2, 0.4, 0.6, 0.8] : Array.from({ length: 13 }, (_, i) => i / 13);
    const wide = [...floor.map((f) => [f, 0]), ...WALLS[land].map(([t]) => [1, t])], fine: number[][] = [];
    // The gentler mountains need points between the corners as well.
    wide.forEach((w, i) => { fine.push(w); const n = wide[i + 1]; if (land !== 'canyon' && n && w[1] < n[1] && n[1] < 400) fine.push([1, (w[1] + n[1]) / 2]); });
    const cols = [...fine.slice(1).reverse().map(([f, t]) => [-f, -t]), ...fine];
    for (let j = 0; j <= rows; j++) {
      const s = s0 + CHUNK_D * (j / rows), z = CHUNK_D * (0.5 - j / rows), c = pathAt(land, s), w = widthAt(land, s);
      cols.forEach(([f, t], i) => {
        const x = c + f * w + t, h = heightAt(land, x, s), e = 1.2;
        const gx = (heightAt(land, x + e, s) - heightAt(land, x - e, s)) / (2 * e), gz = -(heightAt(land, x, s + e) - heightAt(land, x, s - e)) / (2 * e), l = 1 / Math.hypot(gx, 1, gz);
        // Sand at the bottom of the canyon; darker in the depths of it.
        const sand = land === 'canyon' && Math.abs(t) < 0.1;
        C.setHex(sand ? 0xc99a63 : 0xffffff);
        if (land === 'canyon') C.multiplyScalar(0.72 + 0.4 * smooth(-4, 60, h));
        let k = sand ? 1 : land === 'canyon' ? 0 : land === 'andes' ? 6 : 7;
        const steep = 1 - smooth(0.45, 0.85, l);
        if (land === 'ice') { C.setHex(0xf2f7fb).lerp(D.setHex(0x6fb2d6), steep * 0.85); k = 8; }
        else if (land === 'mars') { k = Math.abs(t) < 0.1 ? 1 : 0; C.setHex(k ? 0xb5623a : 0xffb39a); }
        else if (land === 'savanna') { C.setHex(0xc9a455).lerp(D.setHex(0x9a9a4c), noise(x * 0.012, s * 0.012, 4)); k = 1; }
        else if (land === 'jungle') { C.setHex(0x4f7a36).lerp(D.setHex(0x3c5e2a), noise(x * 0.03, s * 0.03, 4)).lerp(D.setHex(0x7a6650), steep); k = 1; }
        put(x, h, z, [-gx * l, l, -gz * l], C, k);
        if (j < rows && i < cols.length - 1) {
          const a = j * cols.length + i, b = a + cols.length;
          quad(a, a + 1, b + 1, b);
        }
      });
    }
    if (land === 'canyon') group.add(ribbon(s0, (s) => [pathAt('canyon', s) + 5 * Math.sin(s / 40), 6 + 1.4 * Math.sin(s / 29)], 0.14, waterMat()));
    if (land === 'jungle') group.add(ribbon(s0, (s) => [pathAt('jungle', s) + 18 * Math.sin(s / 95), 11 + 4 * Math.sin(s / 47)], 0.2, waterMat()));
    if (land === 'ice' && s0 < 1500) group.add(ribbon(s0, (s) => [pathAt('ice', s), 44 * (1 - smooth(1100, 1550, s)) + 0.5], 0.2, waterMat()));
    if (land === 'jungle' || land === 'savanna') grow(land, s0, group);
    if (land === 'volcano') for (const i of [0, 1] as const) group.add(ribbon(s0, (s) => lavaAt(i, s), 0.3, lavaMat()));
  }
  const geo = new THREE.BufferGeometry();
  for (const [name, a, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['aKind', kind, 1]] as const) geo.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, oddMat());
  mesh.receiveShadow = true;
  group.add(mesh);
  return group;
}
