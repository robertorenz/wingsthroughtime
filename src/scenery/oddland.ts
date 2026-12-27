import * as THREE from 'three';
import { CHUNK_D } from '../terrain';
import { lavaMat, oddMat, waterMat } from './materials';
import { noise } from './textures';

/** The country of the strange levels. Every point of it follows from how far along the way it lies, so a level is the same each time. */

export type Land = 'house' | 'canyon' | 'storm' | 'volcano' | 'andes';

const mix = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, smooth = (a: number, b: number, v: number): number => THREE.MathUtils.smoothstep(v, a, b);

/** How far it is through each level, in metres; for the volcano, as far as what lives in it. */
export const LENGTH = { house: 5700, canyon: 7600, storm: 5750, andes: 5750, volcano: 3700 } as const;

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
  return 0;
}
/** How far it is from there to the foot of the walls. */
export function widthAt(land: Land, s: number): number {
  if (land === 'canyon') return mix(34, 21, smooth(300, 5600, s)) + 4.5 * Math.sin(s / 131 + 0.7) + 2 * Math.sin(s / 47);
  if (land === 'andes') return 52 + 9 * Math.sin(s / 210 + 1);
  return land === 'volcano' ? 172 : 400;
}

/** The passes: a ridge across the valley every so often, and how high its lowest point is. */
export const PASS = 560, FIRST_PASS = 760;
export const passHeight = (i: number): number => (i < 0 ? 0 : [12, 16, 20, 15, 23, 19, 25, 21, 26][Math.min(8, i)]);

/** Walls as [metres beyond the foot, height]. */
const WALLS: Record<'canyon' | 'andes' | 'volcano', [number, number][]> = {
  canyon: [[0, 0], [1.6, 8], [4.5, 11], [6, 25], [10.5, 29], [12.5, 47], [21, 52], [24, 74], [52, 79], [130, 88], [330, 104], [700, 96]],
  andes: [[0, 0], [16, 8], [38, 26], [66, 52], [104, 84], [150, 116], [215, 92], [300, 138], [430, 112], [680, 160]],
  volcano: [[0, 0], [9, 10], [20, 34], [38, 58], [60, 92], [96, 126], [170, 142], [420, 120]],
};
function wall(land: 'canyon' | 'andes' | 'volcano', t: number): number {
  const w = WALLS[land];
  if (t <= 0) return 0;
  for (let i = 1; i < w.length; i++) if (t < w[i][0]) return mix(w[i - 1][1], w[i][1], (t - w[i - 1][0]) / (w[i][0] - w[i - 1][0]));
  return w[w.length - 1][1];
}

/** Height of the ground, as it is drawn and as it is flown into. */
export function heightAt(land: Land, x: number, s: number): number {
  if (land === 'house' || land === 'storm') return 0;
  const u = x - pathAt(land, s), t = Math.abs(u) - widthAt(land, s), side = u < 0 ? 11 : 47;
  let h = wall(land, t);
  if (land === 'canyon') return h + (t > 24 ? (noise(s * 0.02, t * 0.03, side) - 0.5) * 22 : 0);
  if (land === 'volcano') return h * (0.8 + noise(s * 0.012, 1.5, side) * 0.45) + 25 * (1 - smooth(230, 520, s)) * (0.92 + noise(x * 0.03, s * 0.03, 8) * 0.16); // over the rim, and down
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

const C = new THREE.Color();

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
export function makeOddChunk(land: Exclude<Land, 'storm'>, s0: number): THREE.Group {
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
        put(x, h, z, [-gx * l, l, -gz * l], C, sand ? 1 : land === 'canyon' ? 0 : land === 'andes' ? 6 : 7);
        if (j < rows && i < cols.length - 1) {
          const a = j * cols.length + i, b = a + cols.length;
          quad(a, a + 1, b + 1, b);
        }
      });
    }
    if (land === 'canyon') group.add(ribbon(s0, (s) => [pathAt('canyon', s) + 5 * Math.sin(s / 40), 6 + 1.4 * Math.sin(s / 29)], 0.14, waterMat()));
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
