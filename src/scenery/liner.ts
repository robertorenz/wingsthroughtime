import * as THREE from 'three';
import { seeded } from '../peace';
import { Route, type Step, type Way } from './route';

/**
 * The shape of the Giant Titanic: ten times the real ship, which makes her 2.7 kilometres long. Everything
 * is given in the ship's own measure: x across (to the right when one looks aft), h up from the keel, and s
 * along her from the bow. The ship is then tilted as a whole, and the sea stays level.
 *
 * She is made of `ROOMS`, which are boxes of air, and of `Piece`s, which stand in them. What is drawn is made
 * from both, and so is what the aircraft runs into.
 */

const { clamp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

export type Zone = 'sea' | 'hold' | 'road' | 'stairs' | 'ball' | 'deck' | 'pool' | 'smoke' | 'shaft' | 'saloon' | 'galley' | 'steerage' | 'boilers' | 'engine' | 'funnel' | 'out';
export const NAMES: Record<Zone, string> = {
  sea: 'THE COLD SEA', hold: 'CARGO HOLD', road: 'SCOTLAND ROAD', stairs: 'GRAND STAIRCASE', ball: 'THE BALLROOM', deck: 'PROMENADE DECK', pool: 'SWIMMING BATH', smoke: 'SMOKING ROOM',
  shaft: 'THE LIFT SHAFT', saloon: 'DINING SALOON', galley: 'THE GALLEY', steerage: 'STEERAGE', boilers: 'BOILER ROOM', engine: 'ENGINE ROOM', funnel: 'FOURTH FUNNEL', out: 'OPEN AIR',
};

/** Length, half the width, and the height of each deck that one sees from outside. */
export const LONG = 2690, WIDE = 141, WELL = 195, FORE = 225, BOAT = 300;
/** Bow down, and over to the right as one flies aft. */
const PITCH = 0.105, LIST = -0.07, DRAUGHT = 180;
/** How much further she sinks while one is in there, and how fast: metres, and metres a second. */
export const SINKS = 28, RATE = 0.18;

/** In the order they are numbered in `WAYS`: points as x, h, s. */
const at = (list: [number, number, number, number, Zone?][]): Way<Zone>['stops'] => list.map(([x, h, s, r, z]) => [x, h, -s, r, 1, z]);
const WAYS: Way<Zone>[] = [
  { id: 'sea', open: true, next: [1], stops: at([[70, 300, -640, 24, 'sea'], [60, 292, -480, 24], [40, 280, -300, 24], [34, 268, -120, 20], [32, 262, 40, 20], [34, 256, 220, 20], [34, 250, 360, 20], [12, 232, 470, 19]]) },
  { id: 'below', next: [2, 3], stops: at([
    [12, 232, 470, 19, 'hold'], [0, 196, 545, 18], [0, 166, 625, 20], [-20, 160, 700, 22], [-62, 158, 775, 16], [-70, 159, 850, 15, 'road'], [-70, 159, 1000, 15], [-70, 159, 1150, 15], [-68, 161, 1225, 16],
    [-62, 163, 1265, 20, 'stairs'], [-38, 170, 1345, 20], [10, 180, 1385, 20], [48, 192, 1350, 20], [50, 206, 1295, 20], [10, 220, 1268, 20], [-38, 234, 1290, 20], [-50, 246, 1340, 20], [-34, 254, 1395, 18], [-20, 256, 1450, 15],
    [-16, 252, 1496, 20, 'ball'], [-36, 242, 1550, 22], [34, 238, 1636, 24], [0, 244, 1730, 24]]) },
  { id: 'deck', next: [4], stops: at([[0, 244, 1730, 24, 'ball'], [46, 246, 1758, 22], [95, 252, 1796, 17], [114, 258, 1838, 15], [115, 260, 1890, 15, 'deck'], [115, 262, 2000, 15], [115, 260, 2090, 15], [114, 259, 2144, 15], [94, 258, 2190, 18, 'smoke'], [46, 257, 2232, 22], [0, 256, 2266, 22]]) },
  { id: 'bath', next: [4], stops: at([[0, 244, 1730, 24, 'ball'], [-44, 246, 1758, 22], [-84, 250, 1796, 17], [-93, 252, 1838, 15], [-101, 250, 1900, 20, 'pool'], [-102, 246, 1990, 20], [-100, 250, 2070, 18], [-93, 254, 2112, 15], [-92, 255, 2150, 15], [-76, 256, 2192, 18, 'smoke'], [-38, 257, 2234, 22], [0, 256, 2266, 22]]) },
  { id: 'down', next: [5, 6], stops: at([
    [0, 256, 2266, 22, 'smoke'], [-22, 255, 2306, 18], [-36, 253, 2350, 15], [-41, 244, 2412, 16, 'shaft'], [-29, 236, 2441, 16], [0, 228, 2453, 16], [29, 220, 2441, 16], [41, 212, 2412, 16], [29, 204, 2383, 16], [0, 196, 2371, 16], [-29, 188, 2383, 16],
    [-41, 180, 2412, 16], [-29, 170, 2441, 16], [0, 158, 2453, 16], [29, 146, 2441, 16], [41, 134, 2412, 16], [39, 122, 2375, 16], [35, 112, 2340, 16], [30, 106, 2316, 18]]) },
  { id: 'saloon', next: [7], stops: at([[30, 106, 2316, 18, 'shaft'], [40, 102, 2272, 18], [44, 100, 2235, 17], [44, 98, 2160, 26, 'saloon'], [20, 98, 2110, 22], [-20, 100, 2066, 15], [-62, 104, 2038, 16], [-95, 107, 2014, 14], [-100, 110, 1960, 14]]) },
  { id: 'galley', next: [7], stops: at([[30, 106, 2316, 18, 'shaft'], [-4, 104, 2301, 18], [-52, 102, 2295, 18], [-89, 101, 2280, 16], [-101, 101, 2250, 15], [-101, 101, 2205, 15, 'galley'], [-101, 101, 2100, 15], [-101, 104, 2040, 15], [-100, 108, 2004, 14], [-100, 110, 1960, 14]]) },
  { id: 'aft', next: [8], stops: at([
    [-100, 110, 1960, 14, 'steerage'], [-100, 110, 1850, 14], [-100, 111, 1700, 14], [-100, 110, 1580, 15], [-96, 108, 1520, 20, 'boilers'], [-88, 106, 1420, 20], [-70, 105, 1330, 20], [-10, 106, 1278, 20], [60, 106, 1320, 20], [84, 105, 1400, 20], [86, 104, 1490, 18],
    [86, 104, 1545, 15], [80, 106, 1600, 20, 'engine'], [44, 108, 1680, 20], [40, 108, 1780, 18], [34, 106, 1835, 15], [14, 108, 1872, 18, 'funnel'], [2, 124, 1908, 16], [0, 160, 1938, 15], [0, 220, 1962, 15], [0, 300, 1992, 15], [0, 400, 2029, 15], [0, 490, 2063, 15], [0, 520, 2076, 18]]) },
  { id: 'out', open: true, next: [], stops: at([[0, 520, 2076, 20, 'out'], [0, 556, 2104, 20], [0, 566, 2150, 20], [-20, 530, 2230, 20], [-34, 450, 2340, 20], [-30, 380, 2420, 20], [-10, 310, 2500, 20], [0, 262, 2570, 20], [0, 248, 2620, 20], [0, 252, 2700, 20], [0, 280, 2820, 20], [0, 320, 3000, 20]]) },
];
/** Where the gate stands, over the stern. */
export const GATE = 2625;

/** How a surface looks: the shader knows these by number. */
export const LOOK = { plain: 0, steel: 1, oak: 2, gilt: 3, carpet: 4, check: 5, parquet: 6, coffer: 7, planks: 8, rust: 9, hull: 10, brass: 11, lamp: 12, night: 13, stained: 14, ice: 15, cloth: 16, tiles: 17, glass: 18 } as const;
export type Look = keyof typeof LOOK;
type Coat = [Look, number];

/** A box of air with its walls: from and to in x, h and s, and how the walls, floor and ceiling look. */
export interface Room { id: string; zone: Zone; x0: number; x1: number; y0: number; y1: number; s0: number; s1: number; wall: Coat; floor: Coat; roof: Coat; /** Water that has run together in there, as a depth over the middle of the floor. */ wet?: number }
const room = (id: string, zone: Zone, [x0, x1]: [number, number], [y0, y1]: [number, number], [s0, s1]: [number, number], wall: Coat, floor: Coat, roof: Coat, wet?: number): Room => ({ id, zone, x0, x1, y0, y1, s0, s1, wall, floor, roof, wet });

const IRON: Coat = ['rust', 0x6b625a], WHITE: Coat = ['steel', 0xd9d6cb], OAK: Coat = ['oak', 0x8a5a2e], MAHOGANY: Coat = ['oak', 0x6b3420], CREAM: Coat = ['gilt', 0xe9dfc8], COFFER: Coat = ['coffer', 0xe6dcc4];
export const ROOMS: Room[] = [
  room('hatch', 'hold', [-36, 36], [170, WELL + 32], [466, 612], WHITE, IRON, IRON),
  room('hold', 'hold', [-104, 104], [88, 188], [452, 800], IRON, IRON, ['rust', 0x57504a]),
  room('road', 'road', [-88, -52], [142, 176], [786, 1246], WHITE, ['check', 0xb9b2a2], WHITE),
  room('stairs', 'stairs', [-100, 100], [136, BOAT - 5], [1230, 1440], OAK, ['check', 0xe8e0cf], CREAM, 3),
  room('stairsout', 'stairs', [-38, -2], [241, 273], [1426, 1484], OAK, ['carpet', 0x8c2f2b], CREAM),
  room('ball', 'ball', [-130, 130], [212, 293], [1470, 1850], CREAM, ['parquet', 0xa9713c], COFFER),
  room('deck', 'deck', [96, 134], [242, 278], [1836, 2156], ['steel', 0xe8e4d8], ['planks', 0xb58a58], ['steel', 0xe8e4d8]),
  room('pool', 'pool', [-134, -70], [222, 284], [1862, 2122], ['tiles', 0x8fc4c2], ['tiles', 0x4f9fa6], ['steel', 0xe3e6df], 4),
  room('poolin', 'pool', [-110, -76], [236, 268], [1836, 1876], CREAM, ['carpet', 0x2f5d62], CREAM),
  room('poolout', 'pool', [-110, -76], [238, 270], [2108, 2156], CREAM, ['carpet', 0x2f5d62], CREAM),
  room('smoke', 'smoke', [-134, 134], [230, 290], [2140, 2340], MAHOGANY, ['carpet', 0x3e5a48], ['coffer', 0xcdb78c]),
  room('shaftin', 'shaft', [-54, -18], [236, 270], [2326, 2368], MAHOGANY, ['carpet', 0x3e5a48], CREAM),
  room('shaft', 'shaft', [-68, 68], [56, 290], [2346, 2478], ['steel', 0xcfcbbd], IRON, IRON, 14),
  room('shaftout', 'shaft', [18, 56], [100, 136], [2330, 2366], WHITE, ['check', 0xb9b2a2], WHITE),
  room('lobby', 'shaft', [-134, 72], [80, 136], [2246, 2344], WHITE, ['check', 0xb9b2a2], WHITE, 5),
  room('saloonin', 'saloon', [27, 61], [84, 118], [2222, 2262], CREAM, ['check', 0xe8e0cf], CREAM),
  room('saloon', 'saloon', [-56, 134], [70, 128], [2062, 2238], CREAM, ['check', 0xd9cdb6], COFFER, 8),
  room('saloonout', 'saloon', [-38, -4], [84, 117], [2040, 2078], CREAM, ['check', 0xe8e0cf], CREAM),
  room('galley', 'galley', [-134, -68], [78, 124], [2062, 2238], ['tiles', 0xe6e3d8], ['check', 0x9a958a], WHITE),
  room('galleyin', 'galley', [-118, -84], [84, 118], [2222, 2262], WHITE, ['check', 0x9a958a], WHITE),
  room('galleyout', 'galley', [-118, -84], [86, 120], [2040, 2078], WHITE, ['check', 0x9a958a], WHITE),
  room('pantry', 'steerage', [-134, 40], [82, 130], [1990, 2054], WHITE, ['check', 0xb9b2a2], WHITE, 4),
  room('steerage', 'steerage', [-118, -82], [93, 127], [1526, 2004], ['steel', 0xcfc8b4], ['planks', 0x8a6a48], ['steel', 0xd9d6cb]),
  room('boilers', 'boilers', [-134, 134], [26, 129], [1238, 1542], IRON, IRON, ['rust', 0x4f4842]),
  room('enginein', 'engine', [69, 103], [88, 122], [1528, 1590], IRON, IRON, IRON),
  room('engine', 'engine', [-68, 134], [14, 192], [1576, 1846], ['steel', 0xa9a79c], IRON, ['rust', 0x5c564e]),
  room('turbinein', 'funnel', [16, 50], [89, 123], [1832, 1864], IRON, IRON, IRON),
  room('turbine', 'funnel', [-58, 58], [66, 160], [1852, 1984], ['steel', 0x8f8d84], IRON, ['rust', 0x5c564e]),
];

/** The fourth funnel: a round shaft that leans aft, from the turbine room up into the open. */
export const SHAFT = { h0: 118, h1: 512, s: 1925, lean: 0.373, r: 36 };
/** The four funnels from outside: where they stand on the boat deck. */
export const FUNNELS = [830, 1210, 1590, SHAFT.s + (BOAT - SHAFT.h0) * SHAFT.lean], TOP = 490, RIMS = 3;

// ---------------------------------------------------------------- what stands in the rooms

/** Something solid, or only to be looked at: a box, an upright or lying cylinder (`r1` is the far end), or a ball. Half sizes. */
export interface Piece { t: 'box' | 'cyl' | 'ball'; x: number; y: number; z: number; a: number; b: number; c: number; r1?: number; axis?: 'x' | 'y' | 'z'; yaw?: number; /** Leaning over; only for what is not solid. */ tip?: number; look: Look; color: number; ghost?: boolean }

/** From a point to the side of it; below zero inside. */
export function gapTo(q: Piece, x: number, y: number, z: number): number {
  let u = x - q.x, v = y - q.y, w = z - q.z;
  if (q.yaw) { const c = Math.cos(q.yaw), s = Math.sin(q.yaw), k = u; u = k * c - w * s; w = k * s + w * c; }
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
  kind: 'swing' | 'slide' | 'pump' | 'door' | 'float' | 'lift'; room: string; x: number; y: number; z: number; pieces: Piece[];
  /** How far it goes, how fast, and where in its round it begins. */
  far: number; rate: number; phase: number;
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
/** A sheet of water running down a wall. */
export interface Sheet { x: number; y0: number; y1: number; s: number; wide: number; turn: number }
export const SHEETS: Sheet[] = [
  { x: -88, y0: 92, y1: 188, s: 600, wide: 20, turn: Math.PI / 2 }, { x: 84, y0: 136, y1: 232, s: 1360, wide: 22, turn: -Math.PI / 2 }, { x: -84, y0: 136, y1: 183, s: 1310, wide: 20, turn: Math.PI / 2 },
  { x: 120, y0: 26, y1: 128, s: 1390, wide: 24, turn: -Math.PI / 2 }, { x: -122, y0: 26, y1: 128, s: 1460, wide: 20, turn: Math.PI / 2 }, { x: 122, y0: 14, y1: 158, s: 1690, wide: 22, turn: -Math.PI / 2 }, { x: 58, y0: 56, y1: 290, s: 2380, wide: 16, turn: -Math.PI / 2 }, { x: -124, y0: 82, y1: 130, s: 2030, wide: 16, turn: Math.PI / 2 },
];

type Opt = Partial<Pick<Piece, 'yaw' | 'tip' | 'ghost' | 'axis' | 'r1'>>;
/** Puts things into rooms. Here `y` is where a thing stands, and `s` counts from the bow. */
class Fitter {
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
  move(kind: Mover['kind'], room: string, x: number, y: number, s: number, o: { far: number; rate?: number; phase?: number }, reach: Piece[], make: () => void): this {
    const pieces: Piece[] = (this.into = []);
    make();
    this.into = null;
    this.movers.push({ kind, room, x, y, z: -s, pieces, far: o.far, rate: o.rate ?? 1, phase: o.phase ?? 0, reach, t: 0, now: new THREE.Matrix4(), back: new THREE.Matrix4(), group: null });
    return this;
  }
}
const zoneBox = (x: number, y: number, s: number, w: number, h: number, d: number): Piece => ({ t: 'box', x, y: y + h / 2, z: -s, a: w / 2, b: h / 2, c: d / 2, look: 'plain', color: 0 });
const zoneCyl = (x: number, y: number, s: number, r: number, h: number): Piece => ({ t: 'cyl', x, y: y + h / 2, z: -s, a: r, b: h / 2, c: r, look: 'plain', color: 0 });

const GOLD = 0xd8a84a, WALNUT = 0x6a4226, LINEN = 0xf3efe4, GREEN = 0x3f7a46, BLACK = 0x24262a, BUFF = 0xc58a48;

/** Everything aboard. */
function fit(): Fitter {
  const f = new Fitter(), rnd = seeded('the giant titanic'), pick = <T>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)];
  // ---- furniture, ten times its size
  const chair = (x: number, y: number, s: number, yaw: number, cloth = 0x7a2f2b): void => {
    const c = Math.cos(yaw), n = Math.sin(yaw), to = (u: number, w: number): [number, number] => [x + u * c + w * n, s + u * n - w * c];
    f.box('plain', cloth, x, y + 4, s, 5, 1.2, 5, { yaw });
    const [bx, bs] = to(0, -2.3);
    f.box('plain', WALNUT, bx, y + 5, bs, 5, 5.5, 0.7, { yaw });
    for (const [u, w] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const [lx, ls] = to(u, w); f.box('plain', WALNUT, lx, y, ls, 0.6, 4, 0.6, { yaw, ghost: true }); }
  };
  const round = (x: number, y: number, s: number, r = 7.5, seats = 6): void => {
    f.cyl('cloth', LINEN, x, y + 0.6, s, r + 0.9, 7, { r1: r });
    f.cyl('brass', GOLD, x, y + 7.6, s, 0.5, 3, { ghost: true }).ball('lamp', 0xffd9a0, x, y + 11.2, s, 1.3);
    for (let i = 0; i < 5; i++) { const a = i * 1.257; f.cyl('plain', 0xf4f4f0, x + Math.cos(a) * r * 0.66, y + 7.6, s + Math.sin(a) * r * 0.66, 1.2, 0.2, { ghost: true }); }
    for (let i = 0; i < seats; i++) { const a = (i / seats) * 6.283 + 0.4; if (rnd() < 0.85) chair(x + Math.cos(a) * (r + 4.5), y, s + Math.sin(a) * (r + 4.5), Math.atan2(Math.cos(a), -Math.sin(a)) + (rnd() - 0.5) * 0.5); }
  };
  const armchair = (x: number, y: number, s: number, yaw: number, color: number, wide = 8): void => {
    const c = Math.cos(yaw), n = Math.sin(yaw), to = (u: number, w: number): [number, number] => [x + u * c + w * n, s + u * n - w * c];
    f.box('cloth', color, x, y + 0.8, s, wide, 4, 8, { yaw });
    const [bx, bs] = to(0, -3.6);
    f.box('cloth', color, bx, y + 1, bs, wide, 9, 1.8, { yaw });
    for (const q of [-1, 1]) { const [ax, as] = to(q * (wide / 2 + 0.6), 0); f.box('cloth', color, ax, y + 0.8, as, 1.6, 6, 8, { yaw }); }
  };
  const palm = (x: number, y: number, s: number, high = 22): void => {
    f.cyl('brass', 0xb07a3a, x, y, s, 2.6, 5, { r1: 3.6 }).cyl('plain', 0x6f5334, x, y + 5, s, 0.9, high - 8, { r1: 0.6 });
    for (let i = 0; i < 9; i++) { const a = i * 0.698; f.box('plain', i % 2 ? GREEN : 0x56894a, x + Math.sin(a) * 4.2, y + high - 3.4 - (i % 3) * 0.7, s - Math.cos(a) * 4.2, 1.8, 0.15, 9, { yaw: -a + Math.PI, tip: -0.42, ghost: true }); }
  };
  const column = (x: number, y0: number, y1: number, s: number, r: number, look: Look = 'gilt', color = 0xf0e6cf): void => {
    f.cyl(look, color, x, y0, s, r, y1 - y0).box('brass', GOLD, x, y0, s, r * 2.7, 3, r * 2.7).box('brass', GOLD, x, y1 - 4, s, r * 2.9, 4, r * 2.9);
  };
  /** A chandelier on a chain: three rings of lights, and a drop. It swings with the ship. */
  const chandelier = (room: string, x: number, roof: number, s: number, drop: number, r: number, sway = 0.1): void => {
    const swing = r + Math.sin(sway) * drop + 1;
    f.move('swing', room, x, roof, s, { far: sway, rate: 0.55, phase: rnd() * 6 }, [zoneCyl(x, roof - drop - r * 0.5, s, swing, drop + r * 0.5)], () => {
      f.cyl('brass', GOLD, 0, -drop, 0, 0.5, drop).cyl('brass', GOLD, 0, -drop - 1, 0, r, 1.4, { r1: r * 0.96 }).cyl('brass', GOLD, 0, -drop + r * 0.34, 0, r * 0.66, 1.2).cyl('brass', GOLD, 0, -drop + r * 0.68, 0, r * 0.34, 1);
      f.cyl('glass', 0xfff0cc, 0, -drop + 0.4, 0, r * 0.94, r * 0.32, { r1: r * 0.64, ghost: true }).cyl('glass', 0xfff0cc, 0, -drop + r * 0.36, 0, r * 0.62, r * 0.32, { r1: r * 0.32, ghost: true });
      f.cyl('glass', 0xfff0cc, 0, -drop - r * 0.5, 0, r * 0.1, r * 0.48, { r1: r * 0.9 }).ball('lamp', 0xffe2b0, 0, -drop - r * 0.52, 0, r * 0.13);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; f.cyl('cloth', 0xfff6e0, Math.cos(a) * r, -drop + 0.4, Math.sin(a) * r, 0.4, 2, { ghost: true }).ball('lamp', 0xffe2b0, Math.cos(a) * r, -drop + 3.2, Math.sin(a) * r, 0.9, 1.3, 0.9, { ghost: true }); }
    });
    f.lamp(room, x, roof - drop - 4, s, 125, 0xffc98a, 1.15);
  };
  const crate = (x: number, y: number, s: number, w: number, h: number, yaw = 0): void => {
    f.box('planks', pick([0x9a7648, 0x86643c, 0xa9824f]), x, y, s, w, h, w, { yaw });
    for (const q of [0.06, 0.94]) f.box('plain', 0x6b4f2e, x, y + h * q - 0.8, s, w + 1, 1.6, w + 1, { yaw, ghost: true });
  };
  const trunk = (x: number, y: number, s: number, w: number, h: number, d: number, yaw: number): void => {
    f.box('plain', pick([0x6b3f26, 0x4d5a3c, 0x7d5a35, 0x2f4454]), x, y, s, w, h, d, { yaw }).box('brass', GOLD, x, y + h * 0.62, s, w + 0.5, 0.7, d + 0.5, { yaw, ghost: true });
  };
  /** Lamps in the ceiling of a long room. */
  const row = (room: string, x: number, y: number, from: number, to: number, every: number, far: number, color = 0xffc27a, k = 1.3): void => {
    for (let s = from; s <= to; s += every) f.ball('lamp', 0xffdca4, x, y - 0.8, s, 2.4, 1.3, 2.4, { ghost: true }).cyl('brass', GOLD, x, y - 0.8, s, 2.9, 0.8, { ghost: true }).lamp(room, x, y - 5, s, far, color, k);
  };
  const pipe = (look: Look, color: number, x: number, y: number, s0: number, s1: number, r: number): void => { f.cyl(look, color, x, y, (s0 + s1) / 2, r, s1 - s0, { axis: 'z' }); };

  // ---- the hold, half full of water
  for (const [x, s] of [[-52, 520], [52, 520], [-52, 620], [52, 620], [34, 710], [-10, 752]]) f.box('rust', 0x5e554c, x, 88, s, 7, 100, 7).box('rust', 0x5e554c, x, 181, s, 14, 7, 14);
  for (const s of [500, 570, 640, 710, 780]) for (const q of [-1, 1]) f.box('rust', 0x4f4740, q * 71, 181, s, 66, 7, 4);
  for (const [x, s, n] of [[-88, 500, 4], [-84, 545, 3], [86, 560, 4], [88, 600, 4], [-86, 650, 4], [82, 690, 3], [84, 740, 4], [50, 772, 4], [-6, 784, 3]] as const) for (let i = 0; i < n; i++) crate(x + (rnd() - 0.5) * 5, 88 + i * 21, s + (rnd() - 0.5) * 5, 22, 20.5, rnd() * 0.3);
  for (let i = 0; i < 7; i++) {
    const x = [-28, 34, -44, 24, 62, -66, 6][i], s = [560, 590, 610, 660, 655, 700, 712][i], w = 9 + rnd() * 6;
    f.move('float', 'hold', x, 88, s, { far: 1.4, rate: 0.8 + rnd() * 0.5, phase: i }, [zoneBox(x, 88, s, w + 3, 62, w + 3)], () => { f.box(i % 3 ? 'planks' : 'plain', i % 3 ? 0x9a7648 : 0x6b3f26, 0, -w * 0.6, 0, w, w, w, { yaw: i }); });
  }
  // The motor car of a passenger in first class: there really was one aboard.
  f.move('swing', 'hold', 62, 188, 690, { far: 0.07, rate: 0.6, phase: 1 }, [zoneBox(62, 142, 690, 28, 46, 52)], () => {
    for (const [x, z] of [[-8, -15], [8, -15], [-8, 15], [8, 15]]) f.cyl('plain', 0xb09a6a, x * 0.5, -28, z * 0.5, 0.35, 28, { ghost: true });
    f.box('planks', 0x8a6a42, 0, -30, 0, 22, 1.6, 44).box('plain', 0x7c1f1c, 0, -24, 8, 15, 8, 19).box('plain', 0x7c1f1c, 0, -24, -11, 11, 6, 15).box('brass', GOLD, 0, -24, -19, 10, 7, 1.4).box('plain', BLACK, 0, -12, 10, 15, 1, 17).box('cloth', 0x2b1a14, 0, -17, 5, 12, 5, 2).box('cloth', 0x2b1a14, 0, -17, 14, 12, 5, 2);
    for (const q of [-1, 1]) for (const z of [-13, 12]) f.cyl('plain', BLACK, q * 8.5, -23.6, z, 4.6, 1.5, { axis: 'x' }).cyl('brass', GOLD, q * 9.4, -23.6, z, 1.4, 0.8, { axis: 'x', ghost: true });
    for (const q of [-1, 1]) f.ball('lamp', 0xffe2b0, q * 4.5, -18, -20.5, 1.5).box('plain', BLACK, q * 6.5, -16, 1, 0.5, 5, 0.5, { ghost: true }).box('plain', BLACK, q * 6.5, -16, 18, 0.5, 5, 0.5, { ghost: true });
  });
  for (const [x, s] of [[-96, 530], [96, 530], [-96, 640], [96, 650], [-96, 750], [20, 796], [90, 796]]) f.ball('lamp', 0xffdca4, x, 168, s, 2.4).lamp('hold', x * 0.92, 166, s, 105, 0xffb766, 1.25);
  f.lamp('hatch', 0, 192, 540, 90, 0x8fa8c8, 0.5);

  // ---- the corridor that the crew called Scotland Road
  for (const [x, y, r, c] of [[-84, 171, 2.2, 0xcfc9ba], [-79, 172.5, 1.5, 0xb03a2e], [-56, 171, 2.4, 0xcfc9ba], [-61, 173, 1.2, GOLD]]) pipe('steel', c, x, y, 790, 1242, r);
  for (let s = 815; s < 1230; s += 46) for (const q of [-1, 1]) {
    const x = -70 + q * 17.6;
    f.box('plain', 0x7a5232, x, 142, s, 1.4, 21, 10, { ghost: true }).box('brass', GOLD, x - q * 0.9, 152, s + 3.4, 0.6, 1.2, 1.2, { ghost: true }).box('plain', 0xf1eee4, x - q * 0.3, 165, s, 1.2, 2.6, 7, { ghost: true });
  }
  row('road', -70, 176, 812, 1236, 46, 74);
  for (const [x, s] of [[-82, 880], [-58, 930], [-81, 1012], [-83, 1019], [-58, 1098], [-82, 1160]]) { trunk(x, 142, s, 9, 8, 13, rnd() * 0.5 - 0.25); if (rnd() < 0.8) trunk(x, 150, s + 1, 7, 6, 10, rnd() - 0.5); }
  for (const s of [965, 1060, 1185]) f.move('door', 'road', -70, 176, s, { far: 13, rate: 0.5, phase: s }, [zoneBox(-70, 163, s, 36, 13, 5)], () => {
    f.box('rust', 0x8f3b2a, 0, 0, 0, 35.6, 34, 3.4).box('brass', 0xe0b040, 0, 0, 0, 35.7, 2.4, 3.8);
    for (const x of [-12, 0, 12]) f.box('rust', 0x6f2d20, x, 0, 0, 2, 34, 4.6);
  });
  for (const s of [965, 1060, 1185]) for (const q of [-1, 1]) f.box('rust', 0x7a6a58, -70 + q * 17, 142, s, 2, 34, 8);
  for (const [x, s, d] of [[-54, 905, -1], [-86, 1040, 1], [-54, 1130, -1]]) f.vent('road', x, 168, s, d * 9, -6, 2);

  // ---- the Grand Staircase, under its dome
  const ledge = (y: number, out = 16): void => {
    f.box('oak', 0x8a5a2e, -100 + out / 2, y, 1335, out, 4, 210).box('oak', 0x8a5a2e, 100 - out / 2, y, 1335, out, 4, 210).box('oak', 0x8a5a2e, 0, y, 1230 + out / 2, 200 - out * 2, 4, out).box('oak', 0x8a5a2e, 0, y, 1440 - out / 2, 200 - out * 2, 4, out);
    for (const q of [-1, 1]) f.box('brass', GOLD, q * (100 - out), y + 11, 1335, 1, 1, 210 - out * 2, { ghost: true }).box('brass', GOLD, 0, y + 11, q > 0 ? 1230 + out : 1440 - out, 200 - out * 2, 1, 1, { ghost: true });
    for (let i = 0; i < 15; i++) for (const q of [-1, 1]) f.box('brass', GOLD, q * (100 - out), y + 4, 1230 + out + i * 12.7, 0.6, 7, 0.6, { ghost: true }).box('brass', GOLD, -84 + i * 12, y + 4, q > 0 ? 1230 + out : 1440 - out, 0.6, 7, 0.6, { ghost: true });
  };
  ledge(183); ledge(232);
  for (const q of [-1, 1]) for (const s of [1246, 1424]) column(q * 84, 136, 295, s, 3.4, 'oak', 0x8a5a2e);
  // The great flight, with the clock over its landing.
  for (let i = 0; i < 9; i++) f.box('oak', 0x9a6836, 0, 136, 1366 + i * 5, 62 - i * 1.5, 3.4 * (i + 1), 5.2).box('carpet', 0x8c2f2b, 0, 136 + 3.4 * (i + 1), 1366 + i * 5, 30, 0.25, 5.2, { ghost: true });
  f.box('oak', 0x8a5a2e, 0, 136, 1422, 120, 32, 24);
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) f.box('oak', 0x9a6836, q * (44 + i * 9), 168, 1432, 9, 3.8 * (i + 1), 14);
  f.box('oak', 0x6f4522, 0, 168, 1437, 34, 15, 5).cyl('cloth', LINEN, 0, 175.5, 1433.8, 5, 1, { axis: 'z', ghost: true }).box('plain', BLACK, 0, 175.5, 1433, 0.5, 4, 0.4, { ghost: true }).box('plain', BLACK, 1.2, 175.2, 1433, 2.6, 0.5, 0.4, { ghost: true });
  for (const q of [-1, 1]) f.box('oak', 0x7a4c26, q * 30, 136, 1362, 5, 14, 5).ball('brass', GOLD, q * 30, 152, 1362, 2.6).cyl('brass', GOLD, q * 30, 154, 1362, 0.6, 7, { ghost: true }).ball('lamp', 0xffe2b0, q * 30, 163, 1362, 2);
  f.ball('glass', 0xffe9c4, 0, 294, 1335, 66, 12, 66, { ghost: true });
  for (let i = 0; i < 12; i++) f.box('brass', GOLD, 0, 284.5, 1335, 1.2, 1, 130, { yaw: (i / 12) * Math.PI, ghost: true });
  chandelier('stairs', 0, 284, 1328, 58, 13, 0.09);
  for (const q of [-1, 1]) for (const y of [166, 214, 262]) for (const s of [1275, 1335, 1395]) f.ball('lamp', 0xffe2b0, q * 97, y, s, 1.8).lamp('stairs', q * 90, y, s, 78, 0xffc27a, 0.85);
  f.lamp('stairs', 0, 276, 1335, 120, 0xffe0b4, 0.9).lamp('stairsout', -20, 268, 1455, 60);
  for (const [x, s] of [[-88, 1300], [88, 1290], [88, 1380]]) palm(x, 136, s, 26);

  // ---- the ballroom
  for (const q of [-1, 1]) for (let s = 1512; s <= 1740; s += 57) column(q * 72, 212, 293, s, 5);
  for (const [s, r] of [[1562, 15], [1638, 17], [1812, 14]]) chandelier('ball', 0, 290, s, 40, r, 0.13);
  for (const q of [-1, 1]) for (let s = 1500; s < 1850; s += 57) {
    f.box('night', 0x223048, q * 129.6, 224, s, 1, 44, 30, { ghost: true }).box('brass', GOLD, q * 130, 222, s, 1, 48, 34, { ghost: true });
    for (const d of [-20, 20]) f.ball('lamp', 0xffe2b0, q * 127, 244, s + d, 1.6, 2.2, 1.6);
    f.lamp('ball', q * 120, 244, s, 82, 0xffc27a, 0.9);
  }
  f.box('planks', 0x9c6a3a, 86, 212, 1620, 44, 6, 90).box('carpet', 0x7a2f2b, 86, 218, 1620, 40, 0.3, 86, { ghost: true });
  for (let i = 0; i < 7; i++) { const s = 1590 + i * 10; f.box('plain', BLACK, 92 + (i % 2) * 10, 218, s, 0.6, 9, 0.6, { ghost: true }).box('cloth', LINEN, 92 + (i % 2) * 10, 226, s, 5, 4, 0.4, { yaw: 1.4, ghost: true }); chair(98 + (i % 2) * 10, 218, s, -1.5); }
  f.ball('plain', 0xa5602c, 84, 226, 1652, 4, 6.5, 2.4).box('plain', WALNUT, 84, 232, 1652, 1, 9, 1); // a double bass
  f.move('slide', 'ball', -8, 212, 1676, { far: 34, rate: 0.28, phase: 2 }, [zoneBox(-8, 212, 1676, 96, 15, 24)], () => { // the grand piano, which has come loose
    f.box('plain', BLACK, 0, 7, 0, 15, 3.4, 20).box('plain', BLACK, -3, 7, 12, 9, 3.4, 6).box('cloth', LINEN, 0, 7.6, -11, 13, 1.2, 3).box('plain', BLACK, 4, 11, 2, 1, 11, 18, { tip: 0, ghost: true });
    for (const [x, z] of [[-6, -8], [6, -8], [0, 12]]) f.box('plain', BLACK, x, 0, z, 1.3, 7, 1.3).ball('brass', GOLD, x, 0.8, z, 0.8);
  });
  for (let i = 0; i < 16; i++) { const q = i % 2 ? 1 : -1, s = 1508 + Math.floor(i / 2) * 42; if (q > 0 && s > 1560 && s < 1690) continue; round(q * (98 + rnd() * 10), 212, s, 6, 5); }
  for (const [x, s] of [[-118, 1484], [118, 1484], [-60, 1482], [60, 1482], [-40, 1838], [40, 1838]]) palm(x, 212, s, 30);
  for (const [x, c] of [[-56, 0xb03a2e], [0, 0xf2ecdd], [56, 0x2f4f7a]]) f.box('cloth', c, x, 262, 1846, 30, 24, 1, { ghost: true });

  // ---- the promenade, with the night outside
  for (let s = 1850; s < 2140; s += 24) f.box('night', 0x223048, 133.7, 250, s, 1, 21, 19, { ghost: true }).box('steel', 0xf0ece0, 132.5, 242, s + 12, 3, 36, 3);
  for (let s = 1868; s < 2130; s += 33) { const x = 101, y = 242; f.box('planks', 0xb98d58, x, y + 3.5, s, 6, 1, 15).box('planks', 0xb98d58, x, y + 4, s + 8.5, 6, 8, 1).box('plain', 0x35524a, x, y + 4.6, s - 1, 5.4, 0.6, 12, { ghost: true }); }
  row('deck', 115, 278, 1856, 2140, 47, 70, 0xffcf94, 1.1);
  for (const [s, x] of [[1936, 124], [2052, 106]]) { f.cyl('steel', 0xe9e3d3, x, 242, s, 3.4, 36).cyl('brass', GOLD, x, 255, s, 3.8, 1.6); }
  for (let i = 0; i < 3; i++) f.move('slide', 'deck', 115, 242, 1905 + i * 78, { far: 9, rate: 0.4, phase: i * 2 }, [zoneBox(115, 242, 1905 + i * 78, 29, 10, 14)], () => { f.box('planks', 0xb98d58, 0, 3.5, 0, 6, 1, 14).box('planks', 0xb98d58, 0, 4, 7, 6, 8, 1); });

  // ---- the swimming bath
  for (let s = 1888; s < 2110; s += 36) for (const q of [-1, 1]) f.box('tiles', 0xe7efe9, -102 + q * 28, 222, s, 6, 62, 6).box('brass', GOLD, -102 + q * 24.6, 262, s, 1, 7, 2, { ghost: true }).ball('lamp', 0xd8fff2, -102 + q * 23.6, 262, s, 1.8).lamp('pool', -102 + q * 22, 260, s, 66, 0xa8ecd8, 0.85);
  for (const [x, s] of [[-102, 1932], [-114, 1990], [-90, 2044]]) f.move('float', 'pool', x, 222, s, { far: 1, rate: 1, phase: s }, [zoneBox(x, 222, s, 12, 18, 12)], () => { f.cyl('cloth', s === 1990 ? 0xb03a2e : LINEN, 0, -1.2, 0, 4.4, 2.4); });
  for (const [x, s] of [[-114, 1950], [-90, 2010], [-112, 2062]]) column(x, 222, 284, s, 4, 'tiles', 0xe7efe9);
  f.lamp('poolin', -93, 262, 1856, 60).lamp('poolout', -93, 264, 2132, 60);

  // ---- the smoking room
  for (const q of [-1, 1]) for (const s of [2178, 2236, 2300]) {
    f.box('stained', [0xd98a3a, 0x3f8f7a, 0xb0503a][(s / 2) % 3 | 0], q * 133.4, 246, s, 1.4, 34, 30, { ghost: true }).box('oak', 0x5a2c1a, q * 132.6, 242, s, 2, 4, 36, { ghost: true }).lamp('smoke', q * 122, 262, s, 74, 0xff9a54, 0.8);
  }
  for (const [x, s] of [[-84, 2184], [84, 2200], [-88, 2262], [88, 2274], [-58, 2316], [62, 2318]]) { round(x, 230, s, 6, 0); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5; armchair(x + Math.cos(a) * 15, 230, s + Math.sin(a) * 15, Math.atan2(Math.cos(a), -Math.sin(a)), pick([0x6f2f22, 0x345044, 0x7a4a24])); } }
  f.box('tiles', 0xd8d4cc, 62, 230, 2335, 40, 28, 10).box('lamp', 0xff7a2a, 62, 232, 2329.6, 18, 12, 1).box('oak', 0x5a2c1a, 62, 258, 2335, 46, 4, 12).box('brass', GOLD, 62, 264, 2338, 30, 20, 1).lamp('smoke', 62, 242, 2320, 70, 0xff7a34, 1.4);
  for (const [x, s] of [[-46, 2176], [48, 2172], [44, 2268]]) column(x, 230, 290, s, 4.2, 'oak', 0x6b3420);
  chandelier('smoke', -2, 288, 2212, 15, 9, 0.12); chandelier('smoke', 30, 288, 2300, 17, 9, 0.12); chandelier('smoke', -84, 288, 2230, 20, 10, 0.12); chandelier('smoke', 88, 288, 2236, 20, 10, 0.12);
  f.lamp('shaftin', -36, 264, 2346, 55);

  // ---- the lift shaft
  f.move('lift', 'shaft', 0, 92, 2412, { far: 74, rate: 0.16 }, [zoneBox(0, 56, 2412, 21, 234, 21)], () => {
    f.box('brass', GOLD, 0, -1, 0, 20, 2, 20).box('brass', GOLD, 0, 24, 0, 20, 2.4, 20).box('oak', 0x8a5a2e, 0, 1, 8.6, 18, 23, 1);
    for (const [x, z] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) f.box('brass', GOLD, x, 0, z, 1.4, 25, 1.4);
    for (let i = -3; i <= 3; i++) for (const q of [-1, 1]) f.box('brass', GOLD, q * 9, 0, i * 2.4, 0.4, 24, 0.4, { ghost: true });
    f.ball('lamp', 0xffe2b0, 0, 21, 0, 2.2);
  });
  for (const [x, z] of [[-10.5, -10.5], [10.5, -10.5], [-10.5, 10.5], [10.5, 10.5]]) f.box('rust', 0x4f4a44, x, 56, 2412 + z, 1.6, 234, 1.6);
  f.cyl('plain', BLACK, 0, 56, 2412, 0.6, 234);
  for (let y = 100; y < 285; y += 36) {
    for (const q of [-1, 1]) f.box('rust', 0x5c564e, q * 67, y, 2412, 2, 3, 130).box('rust', 0x5c564e, 0, y, q > 0 ? 2347 : 2477, 134, 3, 2).ball('lamp', 0xffdca4, q * 66, y + 14, 2412 + q * 30, 2).lamp('shaft', q * 54, y + 14, 2412 + q * 30, 82, 0xffb766, 1.05);
  }
  f.vent('shaft', -60, 200, 2380, 12, 2, 4).vent('shaft', 60, 150, 2440, -12, 2, -4);
  f.lamp('shaftout', 37, 130, 2348, 55);
  // The landing at the bottom, where the way divides.
  for (const [x, s] of [[0, 2262], [-34, 2256], [66, 2290]]) f.box('steel', 0xcfc8b4, x, 80, s, 7, 56, 7);
  for (const x of [-112, -60, -8, 44]) f.ball('lamp', 0xffdca4, x, 134.6, 2296, 2.6, 1.4, 2.6).lamp('lobby', x, 130, 2296, 78);
  for (const [x, c] of [[44, 0x2f5f8a], [-101, 0xb0702a]]) f.box('plain', c, x, 119, 2247.6, 30, 8, 1, { ghost: true }).box('cloth', LINEN, x, 122, 2248.4, 22, 2, 0.4, { ghost: true });
  for (const [x, s] of [[-20, 2334], [-62, 2330], [-96, 2334], [-120, 2310]]) { trunk(x, 80, s, 13, 9, 9, rnd() * 0.6); trunk(x + 2, 89, s, 10, 7, 7, rnd()); }

  // ---- the dining saloon
  for (const [x, s] of [[-30, 2200], [12, 2216], [84, 2206], [14, 2160], [78, 2140], [-26, 2130], [50, 2100], [104, 2090]]) column(x, 70, 128, s, 4.2);
  for (const x of [-36, 2, 64, 98, 120]) for (const s of [2090, 2124, 2176, 2212]) if (rnd() < 0.8) round(x + (rnd() - 0.5) * 8, 70, s + (rnd() - 0.5) * 8, 7, 5);
  for (const [x, s] of [[-20, 2168], [46, 2126], [104, 2168], [84, 2226]]) chandelier('saloon', x, 126, s, 12, 7, 0.14);
  for (const x of [-30, 20, 70, 120]) for (const s of [2085, 2150, 2215]) f.lamp('saloon', x, 118, s, 74, 0xffcb8e, 0.85);
  for (const q of [0, 1, 2, 3]) f.box('night', 0x223048, 133.4, 90, 2086 + q * 42, 1.2, 24, 20, { ghost: true }).box('brass', GOLD, 133.7, 88, 2086 + q * 42, 1, 28, 24, { ghost: true });
  f.lamp('saloonin', 44, 112, 2242, 55).lamp('saloonout', -21, 112, 2058, 55);

  // ---- the galley, with its fires still lit
  for (let s = 2092; s < 2220; s += 42) for (const q of [-1, 1]) {
    const x = -101 + q * 25;
    f.box('steel', 0x34383b, x, 78, s, 14, 11, 30).box('brass', 0xb8bcbc, x, 89, s, 15, 1, 31).box('lamp', 0xff6a24, x - q * 7.2, 80, s, 0.6, 5, 12, { ghost: true }).box('steel', 0x9a9d9b, x + q * 2, 106, s, 12, 8, 30).lamp('galley', x - q * 12, 84, s, 46, 0xff7a34, 1.1);
    for (let i = 0; i < 3; i++) f.cyl('brass', 0xc8703a, x, 90, s - 10 + i * 10, 3.4, 4 + i, { r1: 3.6 });
  }
  for (let i = 0; i < 12; i++) { const s = 2084 + i * 12, x = -101 + (i % 2 ? 12 : -12); f.move('swing', 'galley', x, 124, s, { far: 0.3, rate: 1.1, phase: i }, [zoneBox(x, 108, s, 12, 16, 9)], () => { f.cyl('plain', BLACK, 0, -7, 0, 0.2, 7, { ghost: true }).cyl('brass', 0xc8703a, 0, -12, 0, 3.2, 4.4, { r1: 3.6 }).box('plain', BLACK, 0, -8, 0, 0.5, 2, 0.5, { ghost: true }); }); }
  row('galley', -101, 124, 2076, 2230, 38, 60, 0xffd6a4, 0.9);
  for (const [x, s] of [[-91, 2146], [-112, 2178]]) f.box('planks', 0xb08a5a, x, 78, s, 9, 10, 22).box('plain', 0xd9c49a, x, 88, s, 5, 3, 9);
  f.vent('galley', -128, 92, 2130, 6, 9, 0).vent('galley', -76, 92, 2180, -6, 9, 0);
  f.lamp('galleyin', -101, 113, 2242, 55).lamp('galleyout', -101, 114, 2058, 55);

  // ---- down through steerage
  for (const x of [-112, -60, 10]) f.ball('lamp', 0xffdca4, x, 128.6, 2022, 2.6, 1.4, 2.6).lamp('pantry', x, 124, 2022, 74);
  for (const [x, s] of [[20, 2004], [-36, 1998], [-60, 2048]]) { crate(x, 82, s, 12, 11, rnd()); crate(x + 1, 93, s, 9, 8, rnd()); }
  for (let s = 1560; s < 1990; s += 43) for (const q of [-1, 1]) f.box('plain', 0x5d6a5a, -100 + q * 17.6, 93, s, 1.4, 20, 9.5, { ghost: true }).box('plain', 0xf1eee4, -100 + q * 17.2, 115, s, 1, 2.4, 6, { ghost: true });
  row('steerage', -100, 127, 1552, 1996, 52, 66, 0xffb25e, 1.05);
  for (const [x, y, r] of [[-114, 122.5, 2], [-87, 122, 2.6], [-92, 124.5, 1.2]]) pipe('steel', 0xc9c2b0, x, y, 1530, 2000, r);
  for (let s = 1620; s < 1970; s += 61) { const q = s % 2 ? 1 : -1; f.box('rust', 0x6f6558, -100 + q * 15, 93, s, 6, 34, 3); }
  for (const [x, s] of [[-111, 1900], [-90, 1838], [-110, 1776], [-89, 1716], [-111, 1655]]) { trunk(x, 93, s, 9, 8, 12, rnd() * 0.6 - 0.3); trunk(x, 101, s, 7, 5, 9, rnd()); }
  for (let i = 0; i < 3; i++) f.move('door', 'steerage', -100, 127, 1810 - i * 92, { far: 12, rate: 0.5, phase: i }, [zoneBox(-100, 115, 1810 - i * 92, 36, 12, 5)], () => { f.box('rust', 0x8f3b2a, 0, 0, 0, 35.6, 34, 3.4).box('brass', 0xe0b040, 0, 0, 0, 35.7, 2.4, 3.8); });
  for (const [x, s, d] of [[-84, 1880, -1], [-116, 1750, 1], [-84, 1600, -1]]) f.vent('steerage', x, 118, s, d * 9, -6, -2);

  // ---- the boilers
  for (const [i, x] of [-110, -55, 0, 55, 110].entries()) for (const s of [1294, 1410, 1492]) {
    if (s === 1294 && Math.abs(x) !== 55) continue;
    const r = 23, y = 52;
    f.cyl('rust', 0x3b3733, x, y, s, r, 62, { axis: 'z' });
    for (const d of [-24, 0, 24]) f.cyl('rust', 0x59524a, x, y, s + d, r + 0.9, 3, { axis: 'z' });
    for (const d of [-1, 1]) for (const u of [-11, 0, 11]) f.cyl('rust', 0x2a2724, x + u, y - 8 + (u ? 3 : 0), s + d * 31.6, 5, 1.6, { axis: 'z', ghost: true }).cyl('lamp', 0xff6a1e, x + u, y - 8 + (u ? 3 : 0), s + d * 32.3, 3.4, 0.8, { axis: 'z', ghost: true });
    for (const d of [-1, 1]) f.lamp('boilers', x, 46, s + d * 44, 62, 0xff6a24, 1.25);
    f.cyl('rust', 0x4a443e, x, 74, s, 8, 55, { r1: 7 }).vent('boilers', x + (i % 2 ? 9 : -9), 80, s + 14, i % 2 ? 5 : -5, 11, 0);
  }
  for (const s of [1270, 1352, 1450, 1525]) for (const q of [-1, 1]) f.box('rust', 0x57504a, q * 30, 26, s, 6, 103, 6);
  for (const q of [-1, 1]) for (const s of [1275, 1350, 1430, 1510]) f.ball('lamp', 0xffdca4, q * 131, 104, s, 2.4).lamp('boilers', q * 124, 102, s, 90, 0xffa552, 1.1);
  for (const [x, y] of [[-26, 120], [26, 117], [-122, 121], [122, 121]]) pipe('steel', 0x8a8378, x, y, 1240, 1540, 4);
  for (const s of [1330, 1446]) f.cyl('steel', 0x8a8378, 0, 123, s, 3.6, 266, { axis: 'x' });

  // ---- the engines, which are still turning
  for (const x of [-14, 104]) {
    const from = x < 0 ? 1612 : 1668, n = x < 0 ? 4 : 3;
    f.box('rust', 0x3f4a44, x, 14, from + n * 25 - 6, 50, 26, n * 52);
    for (let i = 0; i < n; i++) {
      const s = from + 16 + i * 51, r = [15, 18, 20, 20][i], ends = x < 0 ? 24 : 21;
      f.cyl('steel', 0x4d5f57, x, 112, s, Math.min(r, ends), 34).cyl('brass', 0xb58a3e, x, 144, s, Math.min(r, ends) + 1, 3).cyl('brass', 0xb58a3e, x, 112, s, Math.min(r, ends) + 1, 2.4);
      for (const q of [-1, 1]) for (const d of [-1, 1]) f.box('steel', 0x56685f, x + q * 16, 40, s + d * 15, 6, 72, 5);
      f.move('pump', 'engine', x, 84, s, { far: 15, rate: 1.5, phase: i * 1.57 + (x > 0 ? 1 : 0) }, [zoneBox(x, 40, s, 40, 74, 24)], () => { f.cyl('brass', 0xd5d8d8, 0, -6, 0, 3.4, 42).box('steel', 0x6f8078, 0, -10, 0, 27, 8, 12).box('brass', 0xd5d8d8, 0, -44, 0, 6, 36, 5, { ghost: true }); });
      f.move('pump', 'engine', x, 152, s, { far: 8, rate: 1.5, phase: i * 1.57 + (x > 0 ? 1 : 0) }, [zoneBox(x, 144, s, 12, 24, 12)], () => { f.cyl('brass', 0xd5d8d8, 0, -8, 0, 2.2, 22).ball('brass', GOLD, 0, 14, 0, 3.4); });
    }
    pipe('brass', 0xb0643a, x, 166, from - 10, from + n * 51, 5);
  }
  for (const [s, y] of [[1640, 138], [1716, 84], [1764, 136], [1806, 80]]) f.cyl('brass', 0xb0643a, 42, y, s, 4, 120, { axis: 'x' });
  for (const s of [1600, 1668, 1736, 1804]) for (const [x, q] of [[-64, 1], [130, -1]]) f.ball('lamp', 0xffdca4, x, 128, s, 2.6).lamp('engine', x + q * 8, 126, s, 100, 0xffc27a, 1.5);
  for (const s of [1630, 1710, 1790]) f.ball('lamp', 0xffdca4, 44, 188, s, 3).lamp('engine', 44, 182, s, 120, 0xffc27a, 1.45).lamp('engine', 44, 40, s, 80, 0xff8a3c, 0.7);
  for (const q of [-66, 132]) for (const y of [78, 128, 158]) f.box('rust', 0x6b6459, q, y, 1711, 10, 2, 264).box('brass', GOLD, q + (q < 0 ? 5 : -5), y + 11, 1711, 0.8, 0.8, 264, { ghost: true });
  f.vent('engine', -2, 148, 1680, 7, 9, 0).vent('engine', 88, 148, 1730, -7, 9, 0);
  f.lamp('enginein', 86, 118, 1556, 60).lamp('turbinein', 33, 118, 1848, 60);
  f.cyl('steel', 0x6f7c76, -28, 90, 1918, 22, 96, { axis: 'z', r1: 15 }).lamp('turbine', 30, 140, 1880, 90, 0xffb766, 1).lamp('turbine', -30, 130, 1950, 90, 0xff6a3c, 0.8).lamp('turbine', 30, 84, 1950, 80, 0xff6a3c, 0.7);
  f.vent('turbine', -50, 96, 1900, 6, 10, 2).vent('turbine', 44, 76, 1962, -6, 12, -2);

  // ---- and outside
  f.cyl('plain', BUFF, 0, FORE, 378, 5, 210, { r1: 2.4 }).cyl('steel', 0xe5e0d2, 0, 322, 372, 9, 11, { r1: 9 }).cyl('plain', BUFF, 0, FORE, 2392, 4.4, 240, { r1: 2 });
  for (const q of [-1, 1]) {
    f.cyl('steel', 0xd8d3c4, q * 22, FORE, 200, 7, 9).cyl('steel', BLACK, q * 46, FORE, 120, 6, 8);
    for (let i = 0; i < 5; i++) f.cyl('steel', 0xe3ddcc, q * (i % 2 ? 62 : 84), BOAT, 960 + i * 290, 5, 22).ball('steel', 0xe3ddcc, q * (i % 2 ? 62 : 84), BOAT + 23, 955 + i * 290, 7);
    for (let i = 0; i < 16; i++) { const s = i < 8 ? 790 + i * 62 : 1640 + (i - 8) * 62; for (const d of [-14, 14]) f.cyl('steel', 0xe3ddcc, q * 128, BOAT, s + d, 1.2, 24, { ghost: true }); } // the davits are empty
  }
  f.box('steel', 0xe9e5da, 0, BOAT, 726, 200, 26, 40).box('night', 0xffc27a, 0, BOAT + 11, 705.6, 190, 9, 1, { ghost: true }).box('planks', 0x8a5a2e, 0, BOAT, 1000, 90, 22, 90).ball('glass', 0xffe2b0, 0, BOAT, 1335, 56, 15, 56).box('planks', 0x8a5a2e, 0, BOAT, 1450, 90, 20, 70);
  for (const [x, d] of [[-38, 0], [38, 0], [0, -75], [0, 75]]) f.box('steel', 0x6f2f24, x, WELL, 539 + d, x ? 5 : 81, 7, x ? 155 : 5);
  f.box('steel', 0xe9e5da, 0, FORE, 2500, 120, 20, 20);
  for (const q of [-1, 1]) f.cyl('planks', 0x5a3a22, q * 24, FORE, GATE, 1.3, 62);
  for (const [x, h, s, a, b, c] of [[-150, 250, -330, 74, 120, 60], [-205, 240, -270, 60, 84, 70], [-120, 236, -260, 42, 62, 40], [330, 250, -60, 90, 105, 80]]) f.ball('ice', 0xcfe2ea, x, h, s, a, b, c);
  for (let s = 60; s < LONG; s += 130) for (const q of [-1, 1]) f.lamp('out', q * (beam(s) + 26), deckAt(s) + 26, s, 150, 0xffc98a, 0.5);
  for (const s of FUNNELS) f.lamp('out', 64, BOAT + 30, s - 70, 190, 0xffc98a, 0.7).lamp('out', -64, BOAT + 30, s - 70, 190, 0xffc98a, 0.7);
  f.lamp('out', 0, WELL + 60, 660, 130, 0xffc98a, 0.9).lamp('out', 0, FORE + 50, GATE - 50, 150, 0xffc98a, 1.3);
  return f;
}

// ---------------------------------------------------------------- the whole of it

const CELL = 32;
interface Near { rooms: Room[]; solids: Piece[]; big: Piece[] }
const M = V(), N = V();

export class Liner extends Route<Zone> {
  readonly rooms = ROOMS;
  readonly pieces: Piece[]; readonly movers: Mover[]; readonly lamps: Lamp[]; readonly vents: Vent[];
  /** From the ship's measure to the world's, and back. */
  readonly tilt = new THREE.Matrix4();
  private level = new THREE.Matrix4();
  /** How high the sea stands by now. */
  sea = 0;
  private near = new Map<number, Near>();
  /** The movers close by, or what they need, as long as the way is being laid. */
  private live: Mover[] = [];
  private laying = true;
  private solid: Piece[];

  constructor() {
    super();
    this.tilt.makeRotationFromEuler(new THREE.Euler(PITCH, 0, LIST)).setPosition(0, 0, 0);
    const sunk = V(0, DRAUGHT, 0).applyMatrix4(this.tilt);
    this.tilt.setPosition(0, -sunk.y, -sunk.z);
    this.level.copy(this.tilt).invert();
    const f = fit();
    this.pieces = f.pieces; this.movers = f.movers; this.lamps = f.lamps; this.vents = f.vents;
    this.solid = [...f.pieces.filter((p) => !p.ghost), ...f.movers.flatMap((m) => m.reach)];
    this.lay(WAYS, 1, (v) => v.applyMatrix4(this.tilt));
    const out = this.ways[this.ways.length - 1];
    for (let i = out.from, d = Infinity; i <= out.to; i++) { const s = this.steps[i], e = Math.abs(-this.local(s.at, M).z - GATE); if (e < d && s.at.z < this.steps[out.from].at.z) { d = e; this.length = s.q; } }
    this.swing();
    this.clear();
    this.laying = false;
    this.solid = f.pieces.filter((p) => !p.ghost);
    this.near.clear();
  }

  /** From the world into the ship. */
  local(p: V3, out: V3): V3 { return out.copy(p).applyMatrix4(this.level); }
  /** Out of the ship into the world: x, height over the keel, metres from the bow. */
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

  /** The bare ship without what stands in her, in her own measure: below zero in the air. */
  shell(x: number, y: number, z: number, rooms: readonly Room[] = this.rooms): number {
    let v = 40;
    for (const r of rooms) v = Math.min(v, Math.max(r.x0 - x, x - r.x1, r.y0 - y, y - r.y1, -r.s1 - z, z + r.s0));
    v = Math.min(v, this.flue(x, y, z));
    return Math.min(v, -this.hull(x, y, z));
  }
  /** The fourth funnel from inside. */
  flue(x: number, y: number, z: number): number {
    const { h0, h1, s, lean, r } = SHAFT;
    return Math.max((Math.hypot(x, -z - s - (y - h0) * lean) - r) * 0.94, h0 - y, y - h1);
  }
  /** From outside to her sides, decks and funnels; below zero inside. */
  hull(x: number, y: number, z: number): number {
    const s = -z, side = Math.max(Math.abs(x) - beam(s), -s, s - LONG, -y);
    let v = Math.max(side, y - deckAt(s));
    // The sides of what stands higher than its neighbours.
    v = Math.min(v, Math.max(side, y - FORE, s - 400), Math.max(side, y - FORE, 2490 - s), Math.max(side, y - BOAT, 700 - s, s - 2490));
    if (y > BOAT - 20) for (const q of FUNNELS) v = Math.min(v, Math.max((Math.hypot(x, s - q - (y - BOAT) * SHAFT.lean) - SHAFT.r - RIMS) * 0.94, y - TOP));
    return v;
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

  /** The room that a place of the ship lies in. */
  within(x: number, y: number, z: number): Room | null {
    let best: Room | null = null, d = 0.5;
    for (const r of this.rooms) { const v = Math.max(r.x0 - x, x - r.x1, r.y0 - y, y - r.y1, -r.s1 - z, z + r.s0); if (v < d) { d = v; best = r; } }
    return best;
  }

  /** How high the water stands there, in the world. */
  waterAt(p: V3): number {
    const q = this.local(p, M), r = this.within(q.x, q.y, q.z);
    return r?.wet ? Math.max(this.sea, this.pool(r)) : this.sea;
  }
  pool(r: Room): number { return this.world((r.x0 + r.x1) / 2, r.y0 + r.wet! * (1 + (this.sea / SINKS) * 0.5), (r.s0 + r.s1) / 2, N).y; }

  /** Put everything where it is at this moment; `p` is where the aircraft is. */
  stir(time: number, dt: number, p: V3): void {
    this.sea = Math.min(SINKS, time * RATE);
    this.live.length = 0;
    const q = this.local(p, M).clone();
    for (const m of this.movers) {
      const d = Math.hypot(m.x - q.x, m.y - q.y, m.z - q.z);
      if (d > 420) continue;
      const w = Math.sin(time * m.rate * 2 + m.phase);
      E.set(0, 0, 0);
      M.set(m.x, m.y, m.z);
      if (m.kind === 'swing') E.set(w * m.far * 0.4, 0, Math.cos(time * m.rate * 2 + m.phase) * m.far - LIST * 0.5);
      else if (m.kind === 'slide') M.x += w * m.far;
      else if (m.kind === 'pump') M.y += w * m.far;
      else if (m.kind === 'lift') M.y += (1 - Math.cos(time * m.rate * 2)) * m.far;
      else if (m.kind === 'door') {
        if (d < 190) m.t = Math.min(1, m.t + dt * m.rate);
        M.y -= m.far * smoothstep(m.t, 0, 1) - 0.5;
      } else {
        // Afloat: up to the water that is there, and level with it rather than with the ship.
        const h = this.sea, r = this.rooms.find((k) => k.id === m.room)!, top = r.wet ? this.pool(r) : h, here = V(m.x, m.y, m.z).applyMatrix4(this.tilt);
        M.y = m.y + (top - here.y) / Math.cos(PITCH) + w * m.far * 0.5;
        E.set(-PITCH + w * 0.06, m.phase + time * 0.05, -LIST + w * 0.05);
      }
      m.now.makeRotationFromEuler(E).setPosition(M);
      m.back.copy(m.now).invert();
      if (d < 130) this.live.push(m);
    }
  }

  /** Near where one was: through a wall there may be another room, much further on. */
  find(p: V3, last?: Step<Zone>): Step<Zone> {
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

/** Half her width at so many metres from the bow. */
export const beam = (s: number): number => (s < 520 ? WIDE * (1 - Math.max(0, 1 - Math.max(0, s) / 520) ** 2.2) : s > 2250 ? WIDE - 75 * ((Math.min(s, LONG) - 2250) / 440) ** 2 : WIDE);
/** The uppermost deck there. */
export const deckAt = (s: number): number => (s < 400 || s > 2490 ? FORE : s < 700 ? WELL : BOAT);
