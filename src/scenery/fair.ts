import * as THREE from 'three';
import { seeded } from '../peace';
import { Building, Fitter, room, zoneBox, zoneCyl, type Coat, type Mover, type Piece, type Room } from './rooms';
import type { Way } from './route';
import type { Look } from './surfaces';

/**
 * The shape of the Midnight Fair: rides as large as hills, which start by themselves once everybody has gone home.
 * x is across (to the right as one flies in), h is up from the grass and s is along, from the gates to the lake.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { PI, cos, sin, hypot, abs, max, min, floor, atan2, sqrt, ceil } = Math;

export type Zone = 'gates' | 'midway' | 'coaster' | 'wheel' | 'ghosts' | 'web' | 'axes' | 'love' | 'carousel' | 'circus' | 'pinball' | 'shore' | 'lake';
export const NAMES: Record<Zone, string> = {
  gates: 'THE GATES', midway: 'THE MIDWAY', coaster: 'THE ROLLER COASTER', wheel: 'THE BIG WHEEL', ghosts: 'THE GHOST TRAIN', web: 'THE SPIDERS', axes: 'THE HALL OF AXES', love: 'THE TUNNEL OF LOVE', carousel: 'THE CAROUSEL', circus: 'THE BIG TOP', pinball: 'THE PINBALL MACHINE', shore: 'THE PIRATE SHIP', lake: 'THE LAKE',
};
export const GATE = 7060, SHORE = 6330;
export const RED = 0xc8322b, CREAM = 0xf6e7c8, TEAL = 0x1f8a8c, GOLD = 0xe8a33d, NAVY = 0x23466e, GREEN = 0x3f8f4f, ORANGE = 0xe0702a, CORAL = 0xe8776a, SKY = 0x6fb4d8, BLACK = 0x23252b, STEEL = 0x93a0aa, WHITE = 0xfff3dc;
const GAY = [RED, GOLD, TEAL, CORAL, SKY, GREEN, ORANGE];
/** The corkscrew goes round the way; the wheel and the carousel stand on it. */
const SCREW = { y: 70, r: 43, from: 1290, turn: 110, turns: 3 };
export const WHEEL = { y: 172, s: 2120, r: 150 };
export const RING = { s: 4100, r: 205, top: 132 };

type Stop = [number, number, number, number, Zone?];
const at = (list: Stop[]): Way<Zone>['stops'] => list.map(([x, h, s, r, z]) => [x, h, -s, r, 1, z]);
const WAYS: Way<Zone>[] = [
  { id: 'grounds', open: true, next: [1, 2], stops: at([
    [0, 78, -640, 26, 'gates'], [0, 70, -420, 26], [0, 60, -200, 24], [0, 54, -60, 22], [0, 52, 40, 22], [0, 50, 150, 24, 'midway'], [-12, 47, 300, 24], [12, 49, 460, 24], [0, 54, 620, 24], [0, 60, 760, 24, 'coaster'], [0, 66, 920, 26], [0, 70, 1080, 24], [0, 70, 1200, 22], [0, 70, 1290, 20], [0, 70, 1400, 20], [0, 70, 1510, 20], [0, 70, 1620, 20], [0, 78, 1720, 24],
    [-26, 112, 1880, 26], [-70, 158, 2030, 24, 'wheel'], [-78, 167, 2120, 22], [-72, 158, 2205, 24], [-28, 112, 2320, 26], [0, 84, 2420, 26]]) },
  { id: 'ghosts', next: [3], stops: at([[0, 84, 2420, 26, 'wheel'], [-58, 76, 2485, 24], [-120, 67, 2555, 20], [-140, 64, 2612, 17], [-140, 64, 2652, 17, 'ghosts'], [-176, 70, 2730, 24], [-206, 76, 2800, 24], [-150, 74, 2890, 22], [-150, 70, 2960, 17], [-150, 70, 3000, 17, 'web'], [-186, 78, 3080, 22], [-140, 74, 3190, 22], [-130, 70, 3280, 17], [-130, 70, 3320, 17, 'axes'], [-160, 74, 3410, 22], [-150, 70, 3520, 22], [-140, 64, 3596, 17], [-140, 64, 3640, 18, 'carousel'], [-104, 64, 3710, 24], [-44, 64, 3770, 26], [0, 64, 3830, 26]]) },
  { id: 'love', next: [3], stops: at([[0, 84, 2420, 26, 'wheel'], [58, 76, 2485, 24], [120, 67, 2555, 20], [140, 64, 2612, 17], [140, 62, 2652, 17, 'love'], [176, 56, 2740, 24], [214, 54, 2840, 24], [162, 56, 2950, 24], [122, 58, 3060, 24], [172, 54, 3170, 24], [218, 56, 3280, 24], [170, 56, 3400, 24], [138, 60, 3510, 22], [140, 64, 3596, 17], [140, 64, 3640, 18, 'carousel'], [104, 64, 3710, 24], [44, 64, 3770, 26], [0, 64, 3830, 26]]) },
  { id: 'ring', open: true, next: [4, 5], stops: at([[0, 64, 3830, 26, 'carousel'], [-26, 64, 3890, 22], [-16, 66, 3945, 20], [28, 66, 3986, 20], [83, 66, 4017, 20], [118, 66, 4100, 20], [83, 66, 4183, 20], [28, 66, 4214, 20], [-16, 66, 4255, 20], [-26, 66, 4310, 22], [0, 66, 4380, 26], [0, 66, 4440, 26]]) },
  { id: 'circus', next: [6], stops: at([[0, 66, 4440, 26, 'carousel'], [-58, 66, 4505, 24], [-130, 66, 4575, 20], [-155, 66, 4632, 17], [-155, 66, 4672, 17, 'circus'], [-175, 76, 4750, 22], [-214, 92, 4840, 24], [-168, 86, 4930, 22], [-136, 96, 5030, 24], [-184, 88, 5130, 22], [-214, 84, 5230, 24], [-172, 76, 5330, 22], [-155, 66, 5430, 17], [-155, 66, 5476, 18, 'shore'], [-120, 64, 5545, 24], [-52, 60, 5625, 26], [0, 56, 5690, 26]]) },
  { id: 'pinball', next: [6], stops: at([[0, 66, 4440, 26, 'carousel'], [58, 66, 4505, 24], [130, 66, 4575, 20], [155, 66, 4632, 17], [155, 64, 4672, 17, 'pinball'], [155, 46, 4750, 22], [196, 38, 4840, 24], [232, 38, 4940, 24], [180, 38, 5050, 24], [122, 38, 5160, 24], [156, 42, 5270, 24], [176, 54, 5360, 22], [155, 66, 5430, 17], [155, 66, 5476, 18, 'shore'], [120, 64, 5545, 24], [52, 60, 5625, 26], [0, 56, 5690, 26]]) },
  { id: 'shore', open: true, next: [], stops: at([[0, 56, 5690, 26, 'shore'], [-14, 42, 5800, 24], [-20, 38, 5900, 22], [-10, 48, 6020, 24], [0, 64, 6140, 24], [0, 58, 6280, 26], [0, 50, 6410, 28, 'lake'], [-34, 58, 6560, 28], [34, 70, 6740, 28], [4, 52, 6900, 26], [0, 27, 7040, 22], [0, 27, 7090, 22], [0, 52, 7240, 26], [0, 96, 7440, 26]]) },
];

const door = (id: string, zone: Zone, x: number, y: number, s: [number, number], wall: Coat): Room => room(id, zone, [x - 23, x + 23], [y - 23, y + 23], s, wall, wall, wall);
const BLOOD: Coat = ['velvet', 0x5c1f1c], CRYPT: Coat = ['brick', 0x6c7a78], MUD: Coat = ['brick', 0x50584c], BOARDS: Coat = ['planks', 0x5b4a3c], ROSE: Coat = ['velvet', 0x9c3434], STARS: Coat = ['moon', 0x17365a], TENT: Coat = ['stripe', RED], SAND: Coat = ['plain', 0xb58a55], TABLE: Coat = ['mural', 0x17486a], RAIL: Coat = ['planks', 0x8a4f2a];
export const ROOMS: Room[] = [
  door('mouth', 'ghosts', -140, 64, [2606, 2646], BLOOD), room('crypt', 'ghosts', [-310, -30], [0, 166], [2632, 2976], CRYPT, MUD, BOARDS), door('crypt2', 'web', -150, 70, [2962, 3006], CRYPT),
  room('web', 'web', [-310, -30], [0, 166], [2992, 3296], BOARDS, BOARDS, BOARDS), door('web2', 'axes', -130, 70, [3282, 3326], BOARDS), room('axes', 'axes', [-310, -30], [0, 166], [3312, 3608], BLOOD, ['check', 0x8f8a80], ['oak', 0x4a3020]), door('ghostout', 'axes', -140, 64, [3594, 3634], BLOOD),
  door('lovein', 'love', 140, 64, [2606, 2646], ROSE), room('grotto', 'love', [30, 312], [0, 160], [2632, 3608], ROSE, ['lake', 0x0f3c4c], STARS), door('loveout', 'love', 140, 64, [3594, 3634], ROSE),
  door('tentin', 'circus', -155, 66, [4626, 4672], TENT), room('tent', 'circus', [-330, -24], [0, 250], [4658, 5444], TENT, SAND, TENT), door('tentout', 'circus', -155, 66, [5430, 5476], TENT),
  door('tablein', 'pinball', 155, 66, [4626, 4672], RAIL), room('table', 'pinball', [24, 330], [0, 136], [4658, 5444], RAIL, TABLE, STARS), door('tableout', 'pinball', 155, 66, [5430, 5476], RAIL),
];
/** What one sees of the buildings from outside. */
export const BLOCKS: { x0: number; x1: number; s0: number; s1: number; top: number; look: Look; color: number }[] = [
  { x0: -322, x1: -18, s0: 2620, s1: 3620, top: 182, look: 'planks', color: 0x4a5560 }, { x0: 18, x1: 324, s0: 2620, s1: 3620, top: 176, look: 'velvet', color: 0xa83a38 },
  { x0: -342, x1: -14, s0: 4640, s1: 5462, top: 262, look: 'stripe', color: RED }, { x0: 14, x1: 342, s0: 4640, s1: 5462, top: 150, look: 'stripe', color: TEAL },
];

// ---------------------------------------------------------------- the track of the roller coaster

/** Where the track goes; the last three are which way is up, if that is not straight up. */
type Bend = [number, number, number, number?, number?, number?];
const screw = (): Bend[] => Array.from({ length: SCREW.turns * 8 + 1 }, (_, i) => { const a = -PI / 2 + (i / 8) * 2 * PI; return [cos(a) * SCREW.r, SCREW.y + sin(a) * SCREW.r, SCREW.from + (i / 8) * SCREW.turn, -cos(a), -sin(a), 0]; });
const TRACK: Bend[] = [
  [-130, 24, 800], [-130, 24, 860], [-130, 32, 905], [-130, 92, 1000], [-130, 148, 1090], [-130, 158, 1126], [-124, 146, 1160], [-104, 86, 1202], [-76, 38, 1240], [-38, 25, 1268], ...screw(),
  [40, 32, 1648], [88, 70, 1706], [122, 118, 1770], [138, 138, 1826], [152, 124, 1880, 0.4, 1, 0], [178, 104, 1918, 0.2, 1, -0.6], [206, 104, 1912, -0.5, 1, -0.4], [218, 118, 1866, -0.3, 1, 0], [218, 112, 1810], [216, 50, 1738], [215, 38, 1700], [213, 88, 1618], [211, 100, 1580], [208, 52, 1496], [206, 34, 1450], [202, 76, 1368], [200, 86, 1332], [194, 42, 1250], [190, 30, 1206], [184, 64, 1120], [180, 72, 1086],
  [170, 42, 1010], [160, 36, 950], [146, 70, 860], [120, 104, 786, -0.2, 1, 0.1], [66, 122, 718, -0.3, 1, 0.5], [0, 126, 694, 0, 1, 0.6], [-70, 108, 702, 0.3, 1, 0.5], [-118, 66, 734, 0.5, 1, 0.2], [-130, 32, 768],
];
export interface Frame { at: V3; on: V3; up: V3; side: V3 }
/** A track that runs in a ring, and when whoever rides it is where. */
export class Track {
  readonly frames: Frame[] = [];
  /** How long one round takes, in seconds. */
  readonly lap: number;
  private when: number[] = [0];
  private cells = new Map<number, number[]>();
  constructor(list: Bend[], readonly step = 5) {
    const way = new THREE.CatmullRomCurve3(list.map(([x, h, s]) => V(x, h, -s)), true, 'centripetal'), ups = new THREE.CatmullRomCurve3(list.map(([, , , x = 0, y = 1, s = 0]) => V(x, y, -s)), true, 'catmullrom');
    way.arcLengthDivisions = 3000;
    const n = ceil(way.getLength() / step);
    for (let i = 0; i < n; i++) {
      const t = way.getUtoTmapping(i / n, 0), p = way.getPoint(t), on = way.getTangent(t).normalize(), side = V().crossVectors(on, ups.getPoint(t)).normalize();
      this.frames.push({ at: p, on, side, up: V().crossVectors(side, on).normalize() });
    }
    const top = max(...this.frames.map((f) => f.at.y));
    // Slowly up on the chain, and after that as fast as the height it has lost makes it.
    for (let i = 0; i < n; i++) { const p = this.frames[i].at, lift = p.x < -100 && p.z > -1130 && p.z < -790; this.when.push(this.when[i] + step / (lift ? 17 : sqrt(17 ** 2 + 2 * 9.8 * 0.62 * max(0, top - p.y)))); }
    this.lap = this.when[n];
    const e = 26;
    for (const [i, { at: p }] of this.frames.entries()) for (let a = floor((p.x - e) / 24); a <= floor((p.x + e) / 24); a++) for (let b = floor((p.y - e) / 24); b <= floor((p.y + e) / 24); b++) for (let c = floor((p.z - e) / 24); c <= floor((p.z + e) / 24); c++) { const k = this.key(a, b, c), l = this.cells.get(k); if (l) l.push(i); else this.cells.set(k, [i]); }
  }
  private key(a: number, b: number, c: number): number { return ((a + 64) * 256 + b + 64) * 1024 + c + 512; }
  /** How far it is to the track; `room` is how much more there has to be over the rails. */
  gap(x: number, y: number, z: number, room = 0): number {
    const near = this.cells.get(this.key(floor(x / 24), floor(y / 24), floor(z / 24)));
    if (!near) return 24;
    let d = 24;
    for (const i of near) { const { at: p, up: u } = this.frames[i], r = room / 2; d = min(d, hypot(p.x + u.x * r - x, p.y + u.y * r - y, p.z + u.z * r - z) - 2.9 - r); }
    return d;
  }
  /** How far round it is after so many seconds, `back` metres behind the first car. */
  private where(time: number, back: number): number {
    const t = ((time % this.lap) + this.lap) % this.lap;
    let a = 0, b = this.when.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (this.when[m] <= t) a = m; else b = m; }
    return a + (t - this.when[a]) / (this.when[b] - this.when[a]) - back / this.step;
  }
  pose(time: number, back: number, out: THREE.Matrix4): void {
    const n = this.frames.length, u = (this.where(time, back) + n) % n, i = floor(u), a = this.frames[i], b = this.frames[(i + 1) % n], k = u - i;
    ON.copy(a.on).lerp(b.on, k).normalize(); UP.copy(a.up).lerp(b.up, k); SIDE.crossVectors(ON, UP).normalize(); UP.crossVectors(SIDE, ON);
    out.makeBasis(SIDE, UP, ON.clone().negate()).setPosition(AT.copy(a.at).lerp(b.at, k));
  }
}
const ON = V(), UP = V(), SIDE = V(), AT = V();

// ---------------------------------------------------------------- what stands and moves there

/** A small light; `beat` is where it is in the round that the lights run, -1 if it just burns and -2 if it flickers. */
export interface Bulb { x: number; y: number; z: number; color: number; size: number; beat: number; of: Mover | null }
/** Words in lights. */
export interface Sign { text: string; x: number; y: number; s: number; w: number; h: number; yaw: number; color: string; back: string }
export interface Balloon { at: V3; color: number; r: number; popped: boolean }
/** Water that leaps up: what it reaches when it is highest, and its colour. */
export interface Jet { at: V3; h: number; color: number; phase: number }

class Showman extends Fitter {
  bulbs: Bulb[] = []; signs: Sign[] = [];
  /** They kick back. */
  bumpers: { x: number; s: number; r: number; h: number }[] = [];
  bulb(color: number, x: number, y: number, s: number, beat = -1, size = 5): this { this.bulbs.push({ x, y, z: -s, color, size, beat, of: null }); return this; }
  move(...a: Parameters<Fitter['move']>): this {
    const n = this.bulbs.length;
    super.move(...a);
    for (let i = n; i < this.bulbs.length; i++) this.bulbs[i].of = this.movers[this.movers.length - 1];
    return this;
  }
  /** Lights in a row, which run from one end to the other. */
  row(colors: number[], a: [number, number, number], b: [number, number, number], every = 6, size = 5, sag = 0): this {
    const n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / every));
    for (let i = 0; i <= n; i++) { const t = i / n; this.bulb(colors[i % colors.length], a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t, i / 5, size); }
    return this;
  }
  sign(text: string, x: number, y: number, s: number, w: number, h: number, yaw = 0, color = '#ffd98a', back = '#7c1d1a'): this { this.signs.push({ text, x, y, s, w, h, yaw, color, back }); return this; }
  /** A straight piece of something from one point to another, in one upright plane. */
  beam(look: Look, color: number, a: [number, number, number], b: [number, number, number], thick: number, o: Parameters<Fitter['box']>[8] = {}): this {
    const dx = b[0] - a[0], dy = b[1] - a[1], ds = b[2] - a[2], flat = hypot(dx, ds);
    return this.box(look, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - thick / 2, (a[2] + b[2]) / 2, hypot(flat, dy), thick, thick, { yaw: atan2(ds, dx), roll: atan2(dy, flat), ...o });
  }
  /** A bear, sitting: `k` is its size, and `yaw` which way it looks, 0 towards whoever flies in. */
  bear(color: number, x: number, y: number, s: number, k: number, yaw = 0, ghost = true): this {
    const c = cos(yaw), n = sin(yaw), put = (look: Look, col: number, u: number, v: number, w: number, a: number, b = a, d = a): void => { this.ball(look, col, x + (u * c - w * n) * k, y + v * k, s - (w * c + u * n) * k, a * k, b * k, d * k, { yaw, ghost }); };
    put('cloth', color, 0, 3.4, 0, 3, 3.5, 2.8); put('cloth', color, 0, 8.6, 0.3, 2.7, 2.5, 2.5); put('cloth', CREAM, 0, 8, 2.5, 1.3, 1, 1); put('paint', BLACK, 0, 8.4, 3.4, 0.5, 0.4, 0.4); put('cloth', CREAM, 0, 3.3, 1.5, 1.9, 2.3, 1.7);
    for (const e of [-1, 1]) { put('cloth', color, e * 2.1, 10.8, 0, 1, 1, 0.6); put('paint', BLACK, e * 1, 9.3, 2.5, 0.38); put('cloth', color, e * 3.2, 4.6, 1, 1, 2, 1.1); put('cloth', color, e * 1.9, 1.1, 2.9, 1.2, 1.2, 2.2); }
    return this;
  }
  /** A horse for a carousel, with its nose along s and its middle at 0. */
  horse(color: number, saddle: number): this {
    this.ball('paint', color, 0, 0, 0, 4.2, 4.8, 10.5).box('paint', color, 0, 4, 8, 3.6, 11, 5, { tip: -0.5, ghost: true }).ball('paint', color, 0, 14.5, 13, 2.4, 2.6, 5.2).box('paint', GOLD, 0, 6, 5.6, 1.4, 13, 3, { tip: -0.5, ghost: true });
    this.box('cloth', saddle, 0, 2.4, -0.6, 9, 3.4, 8, { ghost: true }).box('gear', GOLD, 0, 5.2, -0.6, 5, 1.6, 6, { ghost: true }).ball('paint', GOLD, 0, -1, -12.5, 1.5, 5, 2, { ghost: true });
    for (const e of [-1, 1]) { this.box('paint', color, e * 2.4, -12, 7.6, 1.8, 10, 2, { tip: -0.7, ghost: true }).box('paint', color, e * 2.4, -12, -6.6, 1.8, 10, 2, { tip: 0.6, ghost: true }).box('paint', color, e * 1.4, 16.4, 10, 1, 3, 1, { ghost: true }).ball('paint', BLACK, e * 2.1, 15.2, 13.6, 0.6, 0.7, 0.7, { ghost: true }); }
    for (let i = 0; i < 6; i++) this.bulb(i % 2 ? GOLD : WHITE, i < 3 ? -4.9 : 4.9, 1.5, -5 + (i % 3) * 5, i / 5, 3);
    return this;
  }
}

/** A heart, as x and y of a point on it; `t` runs from 0 to 1 and it is about 1 to each side. */
export const heart = (t: number): [number, number] => { const a = t * 2 * PI; return [sin(a) ** 3, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16]; };

function fit(track: Track): { f: Showman; balloons: Balloon[]; jets: Jet[] } {
  const f = new Showman(), rnd = seeded('after closing time'), pick = <T,>(l: readonly T[]): T => l[floor(rnd() * l.length)], balloons: Balloon[] = [], jets: Jet[] = [];
  const lamp = (r: string, x: number, y: number, s: number, far = 170, color = 0xffc27a, k = 1.4): void => { f.lamp(r, x, y, s, far, color, k).ball('lamp', 0xffe2b0, x, y, s, 2.2, 2.2, 2.2, { ghost: true }); };
  const balloon = (x: number, y: number, s: number): void => { balloons.push({ at: V(x, y, -s), color: pick(GAY), r: 4.6 + rnd() * 1.4, popped: false }); };
  const bunch = (x: number, y: number, s: number, n: number, wide = 9): void => { for (let i = 0; i < n; i++) balloon(x + (rnd() - 0.5) * 2 * wide, y + (rnd() - 0.5) * 2 * wide, s + (rnd() - 0.5) * 2 * wide); };
  /** A ring of straight pieces, across the way. */
  const hoop = (look: Look, color: number, x: number, y: number, s: number, r: number, thick: number, n = 28, o: { ghost?: boolean } = {}): void => { for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 2 * PI; f.box(look, color, x + cos(a) * r, y + sin(a) * r - thick / 2, s, (2 * PI * r) / n + 0.5, thick, thick, { roll: a + PI / 2, ...o }); } };
  const flag = (x: number, y: number, s: number, color: number, h = 16): void => { f.cyl('steel', STEEL, x, y, s, 0.5, h, { ghost: true }).box('cloth', color, x + 5.5, y + h - 7, s, 10, 6, 0.4, { ghost: true }).ball('gear', GOLD, x, y + h, s, 1.1, 1.1, 1.1, { ghost: true }); };

  // The gates: two towers with an arch of lights, and the road up to them.
  for (const k of [-1, 1]) {
    f.box('stripe', RED, k * 66, 0, 0, 44, 104, 40).box('gear', GOLD, k * 66, 104, 0, 50, 5, 46).cyl('awning', RED, k * 66, 109, 0, 27, 34, { r1: 1 }).box('gear', GOLD, k * 66, 50, 0, 47, 3, 43);
    flag(k * 66, 142, 0, GOLD); f.row([GOLD, WHITE], [k * 44, 2, -21], [k * 44, 104, -21], 7, 6).row([GOLD, WHITE], [k * 88, 2, -21], [k * 88, 104, -21], 7, 6);
    f.lamp('out', k * 40, 60, -50, 170, 0xffb868, 1.5);
    for (let s = -600; s < -40; s += 80) { f.cyl('steel', BLACK, k * 46, 0, s, 0.9, 30, { r1: 0.6 }); lamp('out', k * 46, 32, s, 120, 0xffb868, 1.4); f.row(GAY, [k * 46, 31, s], [k * 46, 31, s + 80], 10, 4, 7); }
  }
  f.box('gear', NAVY, 0, 100, 0, 92, 30, 10).sign('MIDNIGHT FAIR', 0, 116, -5.4, 86, 24); f.row([RED, GOLD, WHITE], [-44, 99, -7], [44, 99, -7], 5, 6).row([RED, GOLD, WHITE], [-44, 132, -7], [44, 132, -7], 5, 6); f.lamp('out', 0, 108, -40, 200, 0xffc27a, 1.5);
  for (let i = 0; i <= 20; i++) { const a = (i / 20) * PI; f.bulb(i % 2 ? GOLD : CORAL, cos(a) * 43, 132 + sin(a) * 26, -5, i / 5, 7); }
  f.ball('gear', GOLD, 0, 158, 0, 6).lamp('out', 0, 150, -20, 90, 0xffd890, 1.2);

  // The midway: stalls on both sides with prizes in them.
  const WARES = ['RING TOSS', 'POPCORN', 'DUCKS', 'DARTS', 'COCONUTS', 'CANDY', 'LUCKY DIP', 'PRIZES', 'LEMONADE', 'TIN CANS', 'FORTUNES', 'ICE CREAM'];
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1, s = 84 + floor(i / 2) * 92 + (side > 0 ? 12 : 0), x = side * 96, c1 = GAY[(i * 3) % GAY.length], turn = side > 0 ? PI / 2 : -PI / 2;
    f.box('planks', 0x7a4f2b, x + side * 16, 0, s, 26, 42, 62).box('planks', 0x9a6a3c, x - side * 12, 0, s, 7, 13, 62).box('cloth', c1, x - side * 8.4, 1, s, 0.6, 10, 60, { ghost: true });
    f.box('stripe', c1, x - side * 2, 43, s, 44, 2, 68, { roll: side * 0.24 }); for (const k of [-31, 31]) f.cyl('steel', CREAM, x - side * 16, 0, s + k, 1, 40);
    f.sign(WARES[i], x - side * 23.2, 47, s, 56, 11, turn, '#fff1cf', ['#1c5c5e', '#7c1d1a', '#1d3f66', '#8a5a14'][i % 4]); f.box('planks', BLACK, x - side * 22.3, 41, s, 1, 12, 58, { ghost: true });
    f.row([GOLD, WHITE, c1], [x - side * 24, 53.6, s - 29], [x - side * 24, 53.6, s + 29], 5, 4.5).row([WHITE], [x - side * 24, 40.4, s - 29], [x - side * 24, 40.4, s + 29], 5, 4);
    f.lamp('out', x - side * 8, 34, s, 110, [0xffc27a, 0xffd9a0, 0xff9f68][i % 3], 1.9);
    for (let k = 0; k < 6; k++) { const q = s - 24 + k * 9.6; if (i % 4 === 1) f.ball('glass', SKY, x + side * 1, 21, q, 4, 5, 4, { ghost: true }).ball('paint', pick(GAY), x + side * 1, 20, q, 2.4, 3, 2.4, { ghost: true }); else f.bear(pick([0xa8703c, 0xd8a868, CREAM, 0x7a4f2b, CORAL]), x + side * 2, k % 2 ? 24 : 13, q, 0.95, turn); }
  }
  for (let s = 60; s <= 620; s += 80) { for (const k of [-1, 1]) f.cyl('steel', BLACK, k * 62, 0, s - 2, 1.1, 92, { r1: 0.7 }); f.row(GAY, [-62, 92, s - 2], [62, 92, s - 2], 6.5, 6, 13); }
  for (const k of [-1, 1]) for (let s = 60; s < 620; s += 80) f.row([GOLD, WHITE], [k * 62, 92, s - 2], [k * 62, 92, s + 78], 8, 5, 9);
  // The high striker, the slide, and the cups.
  f.box('paint', RED, 50, 0, 586, 9, 96, 4).cyl('gear', GOLD, 50, 96, 586, 8, 5).ball('gear', GOLD, 50, 103, 586, 6).row([RED, GOLD], [44, 2, 583], [44, 94, 583], 6, 5).row([RED, GOLD], [56, 2, 583], [56, 94, 583], 6, 5);
  f.move('lift', 'out', 50, 6, 583, { far: 42, rate: 0.9, size: 90 }, [], () => { f.box('lamp', 0xffd060, 0, 0, 0, 7, 4, 3, { ghost: true }); });
  f.cyl('awning', TEAL, -196, 0, 560, 42, 150, { r1: 20 }).cyl('awning', RED, -196, 150, 560, 28, 30, { r1: 1 }); flag(-196, 178, 560, GOLD);
  for (let i = 0; i < 52; i++) { const a = i * 0.42, h = 138 - i * 2.6, r = 24 + i * 0.42; f.box('gear', GOLD, -196 + cos(a) * (r + 6), h, 560 + sin(a) * (r + 6), 16, 2, 14, { yaw: a, ghost: true }); if (i % 2) f.bulb(i % 4 === 1 ? GOLD : WHITE, -196 + cos(a) * (r + 15), h + 5, 560 + sin(a) * (r + 15), i / 10, 5); } f.lamp('out', -150, 60, 540, 150, 0xffb868, 1.6);
  f.cyl('paint', NAVY, 204, 0, 560, 66, 6).lamp('out', 204, 60, 560, 150, 0xffc890, 1.8);
  f.move('spin', 'out', 204, 6, 560, { far: 0, rate: 0.55, size: 70 }, [], () => { f.cyl('gear', GOLD, 0, 0, 0, 60, 2).cyl('paint', CREAM, 0, 2, 0, 9, 16, { r1: 12 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI, x = cos(a) * 40, s = sin(a) * 40, c1 = GAY[i]; f.cyl('paint', CREAM, x, 2, s, 16, 2).cyl('paint', c1, x, 4, s, 8, 15, { r1: 14 }).cyl('gear', GOLD, x, 18, s, 14.6, 1.4).bear(pick([0xa8703c, CREAM, 0xd8a868]), x, 11, s, 1.1, -a); for (let k = 0; k < 8; k++) f.bulb(k % 2 ? GOLD : WHITE, x + cos(k * 0.785) * 15, 20, s + sin(k * 0.785) * 15, k / 5, 4); } });
  bunch(-26, 60, 190, 7); bunch(30, 52, 340, 7); bunch(-30, 60, 500, 7); bunch(0, 74, 640, 6);

  // The roller coaster: its timber, its frames round the corkscrew, and four trains full of bears.
  const line = new THREE.CatmullRomCurve3(WAYS[0].stops.map(([x, y, z]) => V(x, y, z))).getPoints(300), close = (x: number, z: number): boolean => line.some((p) => hypot(p.x - x, p.z - z) < 30);
  let last: { x: number; h: number; s: number } | null = null;
  for (let i = 0; i < track.frames.length; i += 5) {
    const { at: p, up, side } = track.frames[i], s = -p.z;
    if (up.y < 0.72 || (s > SCREW.from - 24 && s < SCREW.from + SCREW.turn * SCREW.turns + 20 && abs(p.x) < 60) || close(p.x, p.z)) { last = null; continue; }
    for (const k of [-5, 5]) { const x = p.x + side.x * k, q = s - side.z * k; f.cyl('planks', CREAM, x, 0, q, 1.3, p.y - 2.5, { r1: 0.9 }); }
    for (let h = 22; h < p.y - 8; h += 24) f.beam('planks', CREAM, [p.x - side.x * 5, h, s + side.z * 5], [p.x + side.x * 5, h, s - side.z * 5], 1.3, { ghost: true });
    f.beam('planks', CREAM, [p.x - side.x * 6, p.y - 3, s + side.z * 6], [p.x + side.x * 6, p.y - 3, s - side.z * 6], 1.6, { ghost: true });
    if (last && hypot(last.x - p.x, last.s - s) < 40) { const lo = min(last.h, p.y) - 4; for (let h = 0; h < lo; h += 24) { const e = min(h + 24, lo); f.beam('planks', CREAM, [last.x, h, last.s], [p.x, e, s], 1, { ghost: true }).beam('planks', CREAM, [last.x, e, last.s], [p.x, h, s], 1, { ghost: true }); } }
    last = { x: p.x, h: p.y, s };
  }
  for (let i = 0; i < track.frames.length; i += 2) { const { at: p, side, up } = track.frames[i]; for (const k of [-3.4, 3.4]) f.bulb([RED, GOLD, WHITE][(i / 2) % 3], p.x + side.x * k + up.x, p.y + side.y * k + up.y, -(p.z + side.z * k + up.z), i / 10, 5); }
  for (let i = 0; i <= SCREW.turns * 2; i++) {
    const s = SCREW.from + i * 55, high = i % 2;
    for (const k of [-1, 1]) f.cyl('steel', TEAL, k * 62, 0, s, 2.4, 128).box('steel', BLACK, k * 62, 0, s, 9, 5, 9);
    f.box('steel', TEAL, 0, 126, s, 130, 5, 5).row([TEAL, WHITE], [-62, 130, s], [62, 130, s], 8, 5); if (high) f.cyl('steel', TEAL, 0, 114, s, 1.6, 12); else f.cyl('steel', TEAL, 0, 0, s, 2, 25);
    for (const k of [-1, 1]) f.lamp('out', k * 55, 96, s, 130, i % 2 ? 0xffb868 : 0x8fd0e0, 1.5);
  }
  for (const [x, s] of [[-130, 830], [-130, 1000], [-130, 1120], [-90, 1220], [110, 1750], [150, 1860], [216, 1830], [214, 1690], [208, 1560], [204, 1420], [196, 1290], [184, 1130], [166, 980], [140, 850], [60, 740], [-80, 720]]) f.lamp('out', x + 14, 70, s, 170, 0xffc27a, 1.6);
  f.box('planks', 0x7a4f2b, -152, 0, 830, 26, 20, 90).box('stripe', RED, -148, 52, 830, 50, 2, 96).row([RED, GOLD], [-122, 52, 784], [-122, 52, 876], 6, 5); for (const k of [-40, 0, 40]) f.cyl('steel', CREAM, -160, 20, 830 + k, 1.2, 33);
  f.sign('THE COMET', -128, 74, 781, 62, 18, 0, '#ffe2a0', '#1c5c5e'); f.box('planks', BLACK, -128, 64, 783, 66, 21, 2, { ghost: true }); f.row([GOLD, WHITE], [-160, 86, 780], [-96, 86, 780], 5, 5);
  for (let t = 0; t < 4; t++) for (let c = 0; c < 5; c++) {
    const paint = [RED, TEAL, GOLD, NAVY][t], back = c * 11.5;
    f.move('track', 'out', 30, 80, 1300, { far: 0, phase: (t / 4) * track.lap, size: 760, pose: (time, now) => track.pose(time, back, now) }, [], () => {
      f.box('paint', paint, 0, 1.4, 0, 7.4, 4.6, 9.6).box('gear', GOLD, 0, 5.6, 0, 7.8, 0.8, 10, { ghost: true }).box('steel', BLACK, 0, 0.2, 0, 5, 1.4, 8.4, { ghost: true });
      if (!c) f.ball('paint', paint, 0, 3.8, 5, 3.7, 2.4, 4.4).ball('lamp', 0xffe2b0, 0, 4.4, 9, 1.2, 1.2, 1.2, { ghost: true }).bulb(WHITE, 0, 4.4, 9.6, -1, 14);
      for (const k of [-1, 1]) { f.bear([0xa8703c, 0xd8a868, CREAM][(c + t + (k > 0 ? 1 : 0)) % 3], k * 1.8, 4.2, -0.5, 0.62, PI, true).bulb(GOLD, k * 4.1, 3.4, -3, 0, 4).bulb(WHITE, k * 4.1, 3.4, 3, 0.4, 4); f.cyl('cloth', 0xa8703c, k * 3, 9, 0.6, 0.55, 4.4, { ghost: true }); }
    });
  }

  // The big wheel, with lights along its spokes; the way goes through between them.
  const W = WHEEL, rim: Piece[] = [{ t: 'cyl', x: 0, y: W.y, z: -W.s, a: 17, b: 26, c: 17, axis: 'z', look: 'plain', color: 0 }];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI; rim.push({ t: 'box', x: cos(a) * (W.r - 4), y: W.y + sin(a) * (W.r - 4), z: -W.s, a: 22, b: 22, c: 15, roll: a + PI / 2, look: 'plain', color: 0 }); }
  f.move('wheel', 'out', 0, W.y, W.s, { far: 0, rate: 0.1, size: W.r + 20 }, rim, () => {
    for (const d of [-9, 9]) {
      hoop('steel', CREAM, 0, 0, d, W.r, 3.4, 48); hoop('steel', TEAL, 0, 0, d, W.r - 16, 2, 40);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; f.beam('steel', CREAM, [cos(a) * 12, sin(a) * 12, d], [cos(a) * (W.r - 2), sin(a) * (W.r - 2), d], 3); for (let r = 22; r < W.r; r += 7) f.bulb([RED, GOLD, WHITE, TEAL][i % 4], cos(a) * r, sin(a) * r, d * 1.3, r / 35, 7); }
      for (let i = 0; i < 90; i++) { const a = (i / 90) * 2 * PI; f.bulb(i % 2 ? GOLD : WHITE, cos(a) * (W.r + 2), sin(a) * (W.r + 2), d * 1.2, i / 5, 7); if (i % 2) f.bulb(RED, cos(a) * (W.r - 16), sin(a) * (W.r - 16), d * 1.2, -i / 10, 6); }
    }
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI; f.cyl('steel', GOLD, cos(a) * W.r, sin(a) * W.r, 0, 1.4, 20, { axis: 'z' }); }
    f.cyl('gear', GOLD, 0, 0, 0, 15, 30, { axis: 'z' }).cyl('paint', RED, 0, 0, 0, 9, 36, { axis: 'z', ghost: true });
  });
  for (let i = 0; i < 18; i++) {
    const a0 = (i / 18) * 2 * PI, c1 = GAY[i % GAY.length];
    f.move('ride', 'out', 0, W.y, W.s, { far: 0, rate: 0.1, phase: a0, size: W.r + 20, path: (a, p) => { p.set(cos(a) * W.r, W.y + sin(a) * W.r, -W.s); return 0; } }, [], () => { f.cyl('paint', c1, 0, -17, 0, 6, 7, { r1: 7.6 }).cyl('awning', c1, 0, -4.4, 0, 8.6, 5, { r1: 0.8 }).cyl('steel', CREAM, 0, -12, 0, 0.6, 12, { ghost: true }).bear(pick([0xa8703c, CREAM, 0xd8a868]), 0, -13.6, 0, 0.8); for (let k = 0; k < 6; k++) f.bulb(WHITE, cos(k * 1.047) * 7.6, -9.6, sin(k * 1.047) * 7.6, k / 5, 4); });
  }
  for (const d of [-28, 28]) for (const k of [-1, 1]) f.beam('steel', TEAL, [k * 3, W.y, W.s + d], [k * 88, 0, W.s + d], 7).row([WHITE, TEAL], [k * 3, W.y, W.s + d * 1.15], [k * 88, 2, W.s + d * 1.15], 9, 5);
  for (const k of [-1, 1]) f.cyl('steel', STEEL, 0, W.y, W.s + k * 24, 5, 14, { axis: 'z' }).lamp('out', k * 90, 60, W.s - 60, 230, 0xffc890, 1.3).lamp('out', k * 90, 210, W.s - 60, 230, 0xffc890, 1.2);
  f.box('stripe', TEAL, 46, 0, W.s - 62, 40, 24, 24).box('gear', GOLD, 46, 24, W.s - 62, 44, 3, 28).sign('BIG WHEEL', 46, 33, W.s - 75, 42, 12).box('planks', BLACK, 46, 26, W.s - 74, 44, 14, 1, { ghost: true }); bunch(-50, 140, 1980, 8, 12); bunch(-40, 124, 2290, 7, 12);

  // The ghost train. One flies in through a mouth.
  const B = 2620;
  f.ball('paint', 0xd9d3bd, -140, 138, B - 4, 66, 56, 26, { ghost: true }); for (const k of [-1, 1]) f.ball('plain', 0x120c0a, -140 + k * 26, 138, B - 26, 17, 19, 8, { ghost: true }).ball('neon', 0xff4a24, -140 + k * 26, 136, B - 33, 6, 6, 3, { ghost: true }).box('paint', 0xd9d3bd, -140 + k * 31, 34, B - 8, 14, 66, 16, { ghost: true }).lamp('out', -140 + k * 30, 130, B - 60, 110, 0xff5a2c, 1.6).bulb(0xff5a2c, -140 + k * 26, 136, B - 38, -2, 34);
  f.box('plain', 0x120c0a, -140, 104, B - 29, 9, 16, 5, { ghost: true }).box('paint', 0xc9c2aa, -140, 26, B - 8, 74, 15, 16, { ghost: true }); for (let i = 0; i < 6; i++) f.box('paint', 0xf0ead2, -140 - 20 + i * 8, 79, B - 16, 6.6, 11, 5, { ghost: true }).box('paint', 0xf0ead2, -140 - 20 + i * 8, 39, B - 16, 6.6, 8, 5, { ghost: true });
  f.sign('GHOST TRAIN', -240, 132, B - 2, 120, 26, 0, '#b8f0c0', '#12201c').row([GREEN, WHITE], [-302, 148, B - 3], [-180, 148, B - 3], 6, 6).row([GREEN, WHITE], [-302, 117, B - 3], [-180, 117, B - 3], 6, 6).lamp('out', -240, 130, B - 50, 120, 0x9fe0a8, 1.3).lamp('out', -140, 70, B - 50, 130, 0xff9a50, 1.3);
  const pumpkin = (r: string, x: number, y: number, s: number, k: number): void => { for (let i = 0; i < 5; i++) f.ball('paint', ORANGE, x + cos(i * 1.257) * k * 0.3, y + k * 0.8, s + sin(i * 1.257) * k * 0.3, k * 0.8, k * 0.8, k * 0.8, { ghost: i > 0 }); f.cyl('bark', 0x3f6a34, x, y + k * 1.5, s, k * 0.14, k * 0.4, { ghost: true }); for (const e of [-1, 1]) f.box('neon', 0xffb02e, x + e * k * 0.36, y + k * 0.95, s - k * 1.02, k * 0.24, k * 0.24, k * 0.2, { roll: PI / 4, ghost: true }); f.box('neon', 0xffb02e, x, y + k * 0.45, s - k * 1.04, k * 0.8, k * 0.16, k * 0.2, { ghost: true }).lamp(r, x, y + k, s - k * 2, 90, 0xff8a30, 1.7).bulb(0xff8a30, x, y + k * 0.8, s - k * 1.2, -2, k * 3); };
  const ghoul = (k: number, color = 0xcfeee4): void => { f.ball('glass', color, 0, 6 * k, 0, 7 * k, 7 * k, 6 * k).cyl('glass', color, 0, -14 * k, 0, 10 * k, 20 * k, { r1: 7 * k }); for (const e of [-1, 1]) f.ball('plain', 0x0a0f10, e * 2.6 * k, 7 * k, -5.4 * k, 1.5 * k, 2.2 * k, k, { ghost: true }).ball('glass', color, e * 10 * k, -1 * k, -3 * k, 2.4 * k, 2.4 * k, 6 * k, { ghost: true }); f.ball('plain', 0x0a0f10, 0, 2.4 * k, -5.8 * k, 1.6 * k, 2.4 * k, k, { ghost: true }).bulb(0x9fe8d0, 0, 2 * k, 0, -2, 42 * k); };
  for (let i = 0; i < 26; i++) { const x = -296 + rnd() * 252, s = 2660 + rnd() * 300; if (abs(x + 150) < 40 && (s < 2690 || s > 2930)) continue; const h = 14 + rnd() * 14; f.box('brick', 0x7d8886, x, 0, s, 13, h, 4, { yaw: (rnd() - 0.5) * 0.5 }).cyl('brick', 0x7d8886, x, h, s, 6.5, 4, { axis: 'z' }); }
  for (const [x, s, far, k] of [[-176, 2716, 26, 1.1], [-236, 2760, 30, 1.3], [-170, 2810, 28, 1.2], [-262, 2850, 24, 1.1], [-116, 2850, 30, 1.2], [-196, 2900, 26, 1.1], [-90, 2740, 22, 1]]) f.move('pump', 'crypt', x, 52, s, { far, rate: 0.5 + rnd() * 0.25, phase: rnd() * 6, size: 50 }, [zoneBox(x, 10, s, 22 * k, 92, 16)], () => ghoul(k));
  for (const [x, s] of [[-280, 2700], [-60, 2800], [-290, 2920], [-54, 2940]]) pumpkin('crypt', x, 0, s, 12); for (const x of [-250, -90]) for (const s of [2680, 2780, 2880]) f.cyl('brick', 0x6c7a78, x - (x < -200 ? 46 : -46), 0, s, 7, 166).cyl('brick', 0x7d8886, x - (x < -200 ? 46 : -46), 150, s, 7, 16, { r1: 14 });
  for (const s of [2690, 2790, 2890]) { f.lamp('crypt', -150, 140, s, 200, 0x7fc8b0, 0.9); f.lamp('crypt', -240, 20, s + 40, 150, 0x8fd0a0, 0.8); }
  for (let i = 0; i < 8; i++) { const s = 2700 + i * 34, r = 24 + rnd() * 30, x = -150 - rnd() * 40, y = 108 + rnd() * 30; f.move('ride', 'crypt', x, y, s, { far: 0, rate: 1.1 + rnd() * 0.5, phase: rnd() * 6, size: 60, path: (a, p) => { p.set(x + cos(a) * r, y + sin(a * 2.3) * 7, -(s + sin(a) * r)); return a; } }, [], () => { f.ball('plain', 0x1c1a1e, 0, 0, 0, 1.4, 1.4, 2.2, { ghost: true }); for (const e of [-1, 1]) f.box('plain', 0x1c1a1e, e * 4, -0.2, 0, 7, 0.3, 3.4, { roll: e * 0.35, ghost: true }).ball('neon', 0xff4a24, e * 0.5, 0.5, 1.9, 0.3, 0.3, 0.3, { ghost: true }); }); }
  // Spiders on their threads.
  for (const [x, s, far] of [[-190, 3050, 40], [-120, 3092, 44], [-176, 3138, 42], [-120, 3196, 40], [-236, 3100, 36], [-70, 3150, 38], [-160, 3244, 30]]) f.move('pump', 'web', x, 98, s, { far, rate: 0.42 + rnd() * 0.25, phase: rnd() * 6, size: 90 }, [zoneBox(x, 50, s, 24, 116, 20)], () => {
    f.cyl('cloth', 0xd8dcd8, 0, 6, 0, 0.5, 110, { ghost: true }).ball('wool', 0x3a2a26, 0, 0, 1, 9, 8, 10).ball('wool', 0x4a342c, 0, -3, -9, 5.4, 5, 5.4); for (const e of [-1, 1]) { for (let i = 0; i < 4; i++) f.box('wool', 0x2c201e, e * 11, 1, -6 + i * 4, 13, 1.4, 1.4, { roll: e * 0.7, yaw: e * (i - 1.5) * 0.22, ghost: true }).box('wool', 0x2c201e, e * 18, -3, -9 + i * 6, 11, 1.1, 1.1, { roll: e * -1.15, yaw: e * (i - 1.5) * 0.22, ghost: true }); f.ball('neon', 0xff4a24, e * 1.8, -1, -14, 1.1, 1.1, 0.7, { ghost: true }).ball('neon', 0xff4a24, e * 3.5, 0.6, -13, 0.7, 0.7, 0.6, { ghost: true }); }
  });
  for (const [x, y, s, r] of [[-250, 110, 2994, 60], [-60, 110, 2994, 46], [-220, 100, 3294, 70], [-60, 110, 3294, 44]]) for (let k = 0; k < 10; k++) { const a = (k / 10) * 2 * PI; f.beam('cloth', 0xc8ccc8, [x, y, s], [x + cos(a) * r, y + sin(a) * r, s], 0.5, { ghost: true }); for (let q = 0.25; q <= 1; q += 0.25) f.beam('cloth', 0xc8ccc8, [x + cos(a) * r * q, y + sin(a) * r * q, s], [x + cos(a + 0.628) * r * q, y + sin(a + 0.628) * r * q, s], 0.4, { ghost: true }); }
  for (const s of [3040, 3130, 3220]) { f.lamp('web', -150, 30, s, 190, 0xffa04c, 1.1).lamp('web', -230, 130, s + 30, 180, 0x8fb8c8, 0.9); pumpkin('web', s % 20 ? -286 : -54, 0, s + 20, 11); for (const x of [-300, -40]) f.box('planks', 0x3f3128, x, 0, s, 14, 166, 12); f.box('planks', 0x3f3128, -170, 154, s, 280, 12, 12); }
  for (let i = 0; i < 14; i++) f.box('planks', pick([0x6b4a2a, 0x54402e]), i % 2 ? -290 + rnd() * 50 : -90 + rnd() * 50, 0, 3012 + i * 19, 20, 14 + rnd() * 26, 18, { yaw: rnd() });
  // Axes that swing across, with knights to watch.
  for (const [i, s] of [3356, 3402, 3448, 3494, 3540].entries()) { const x = -150 + (i % 2 ? 8 : -8); f.move('swing', 'axes', x, 160, s, { far: 0.66, rate: 0.72, phase: i * 1.35, size: 130 }, [], () => { f.cyl('steel', STEEL, 0, -92, 0, 1.5, 92).box('planks', 0x5a3418, 0, -104, 0, 4, 22, 4); for (const e of [-1, 1]) for (let q = -2; q <= 2; q++) { const b = e > 0 ? q * 0.3 : PI - q * 0.3, c = cos(b), n = sin(b); f.beam('steel', 0x66737d, [c * 3, -96 + n * 3, 0], [c * 19, -96 + n * 19, 0], 6.4 - abs(q) * 0.5).box('gear', 0xe2eaee, c * 20, -96 + n * 20 - 3.6, 0, 2.6, 7.2, 1.4, { roll: b }); } f.cyl('gear', GOLD, 0, -99, 0, 5, 3.4, { axis: 'z', ghost: true }); }); f.box('steel', BLACK, x, 158, s, 24, 8, 12); }
  const i_ = (s: number): number => GAY[floor(s / 52) % GAY.length];
  for (let s = 3336; s < 3600; s += 52) for (const x of [-290, -50]) { f.box('brick', 0x6c7a78, x, 0, s, 20, 12, 20).cyl('steel', 0x5d6a74, x, 12, s - 3.4, 2.6, 17, { r1: 3 }).cyl('steel', 0x5d6a74, x, 12, s + 3.4, 2.6, 17, { r1: 3 }).cyl('gear', 0x8795a0, x, 27, s, 4.8, 15, { r1: 7.4 }).cyl('steel', 0x5d6a74, x, 26, s, 6.4, 4, { r1: 5, ghost: true }).ball('steel', 0x6d7a84, x, 46.5, s, 4.4, 5.6, 4.4).box('plain', BLACK, x + (x < -200 ? 3.9 : -3.9), 46.4, s, 1.4, 1.5, 6, { ghost: true }).box('cloth', RED, x, 51, s, 2, 7, 8, { ghost: true }).cyl('paint', i_(s), x + (x < -200 ? 7 : -7), 31, s - 6, 5.6, 1.4, { axis: 'x', ghost: true }).cyl('gear', GOLD, x + (x < -200 ? 7.6 : -7.6), 31, s - 6, 1.8, 1.8, { axis: 'x', ghost: true }).cyl('gear', STEEL, x + (x < -200 ? 9 : -9), 12, s, 0.8, 56, { ghost: true }).ball('flame', 0xffa040, x, 74, s + 26, 2.6, 5, 2.6, { ghost: true }).lamp('axes', x + (x < -200 ? 8 : -8), 76, s + 26, 130, 0xff9440, 1.5).bulb(0xff9440, x, 76, s + 26, -2, 22).cyl('steel', BLACK, x, 62, s + 26, 1, 9, { r1: 2.4, ghost: true }); }
  for (const s of [3340, 3440, 3540]) f.lamp('axes', -150, 20, s, 170, 0xff7a38, 0.9);

  // The tunnel of love: hearts to fly through, swans, arrows, and fountains.
  for (let i = 0; i < 40; i++) { const [a, b] = heart(i / 40), [c, d] = heart((i + 1) / 40); f.beam('neon', 0xff6a5a, [140 + a * 50, 92 + b * 50, B - 6], [140 + c * 50, 92 + d * 50, B - 6], 3, { ghost: true }).bulb(i % 2 ? WHITE : CORAL, 140 + a * 57, 92 + b * 57, B - 8, i / 5, 7); }
  f.sign('TUNNEL OF LOVE', 248, 130, B - 2, 120, 26, 0, '#ffd8cc', '#8a2420').row([CORAL, WHITE], [186, 146, B - 3], [308, 146, B - 3], 6, 6).row([CORAL, WHITE], [186, 115, B - 3], [308, 115, B - 3], 6, 6).lamp('out', 140, 90, B - 50, 170, 0xff8a70, 1.7).lamp('out', 250, 120, B - 60, 120, 0xffc0a0, 1.3);
  for (const [i, [x, y, s]] of [[176, 62, 2740], [214, 60, 2840], [122, 64, 3060], [218, 62, 3280], [168, 62, 3400]].entries()) {
    const c1 = [0xff6a5a, 0xffb060, 0xff5040, 0xff8a70, 0xffc070][i];
    for (let k = 0; k < 34; k++) { const [a, b] = heart(k / 34), [c, d] = heart((k + 1) / 34); f.beam('neon', c1, [x + a * 47, y + b * 47 + 7, s], [x + c * 47, y + d * 47 + 7, s], 2.4); f.bulb(k % 2 ? WHITE : c1, x + a * 51, y + b * 51 + 7, s - 2, k / 5, 6); }
    f.lamp('grotto', x - 40, y + 20, s - 10, 130, 0xff9070, 1.3).lamp('grotto', x + 40, y + 20, s - 10, 130, 0xff9070, 1.3);
  }
  for (let i = 0; i < 7; i++) {
    const s0 = 2710 + i * 125, x0 = i % 2 ? 96 : 250, r = 30 + (i % 3) * 8;
    f.move('ride', 'grotto', x0, 0, s0, { far: 0, rate: i % 2 ? 0.26 : -0.26, phase: i, size: 60, path: (a, p) => { p.set(x0 + cos(a) * r * 0.8, sin(a * 5) * 0.6, -(s0 + sin(a) * r * 1.5)); return i % 2 ? a : a + PI; } }, [zoneCyl(x0, 0, s0, r + 12, 34)], () => {
      f.ball('paint', WHITE, 0, 5, 0, 8.5, 7, 14).ball('paint', WHITE, 0, 9, -13, 4, 5, 6, { ghost: true }).cyl('paint', WHITE, 0, 7, 12, 2.6, 20, { r1: 1.9 }).ball('paint', WHITE, 0, 28, 14, 3, 3, 4.6).ball('paint', ORANGE, 0, 27.4, 19, 1.4, 1, 2.6, { ghost: true }); for (const e of [-1, 1]) f.ball('paint', CREAM, e * 7.4, 9, -2, 2, 5.4, 10, { ghost: true }).ball('paint', BLACK, e * 2, 28.6, 16.2, 0.6, 0.6, 0.6, { ghost: true }).bear(e > 0 ? 0xa8703c : CREAM, e * 2.6, 10, -2, 0.7, PI);
      for (let k = 0; k < 8; k++) f.bulb(k % 2 ? CORAL : WHITE, cos(k * 0.785) * 9, 3, sin(k * 0.785) * 14, k / 5, 4);
    });
  }
  for (const [i, s] of [2900, 3120, 3340, 3470].entries()) f.move('slide', 'grotto', 170, 58, s, { far: 104, rate: 0.48, phase: i * 1.7, size: 130 }, [], () => { f.cyl('gear', GOLD, 0, 0, 0, 1.2, 38, { axis: 'x' }).cyl('neon', 0xff5040, 22, 0, 0, 5, 9, { axis: 'x', r1: 0.4 }).cyl('neon', 0xff5040, -22, 0, 0, 0.4, 9, { axis: 'x', r1: 5 }); for (const k of [-2, 0, 2]) f.box('cloth', CREAM, -14 + k * 2, -3, 0, 1, 7, 0.6, { roll: 0.5, ghost: true }); });
  for (const [x, s] of [[140, 2790], [150, 3000], [230, 3170], [120, 3230], [220, 3440]]) jets.push({ at: V(x, 0, -s), h: 62, color: 0xffc8b0, phase: s * 0.37 });
  for (let s = 2670; s < 3600; s += 78) for (const x of [36, 306]) { f.box('oak', 0x7a2c28, x, 0, s, 12, 160, 14).box('gear', GOLD, x, 118, s, 16, 5, 18, { ghost: true }); lamp('grotto', x + (x < 100 ? 10 : -10), 106, s, 150, 0xffb080, 1.1); } for (const s of [2680, 2860, 3040, 3220, 3400, 3560]) f.lamp('grotto', 170, 140, s, 190, 0xffa890, 0.9);

  // The carousel: two rows of horses, and the way between them under the roof.
  const R = RING;
  f.cyl('paint', RED, 0, 0, R.s, R.r + 6, 7).cyl('gear', GOLD, 0, 7, R.s, R.r, 4, { r1: R.r - 2 }).cyl('planks', 0xa8703c, 0, 11, R.s, R.r - 4, 1);
  f.cyl('awning', RED, 0, R.top + 16, R.s, R.r + 8, 62, { r1: 14 }).cyl('paint', CREAM, 0, R.top, R.s, R.r + 2, 17).cyl('gear', GOLD, 0, R.top + 78, R.s, 16, 10, { r1: 5 }); flag(0, R.top + 88, R.s, RED, 24);
  f.cyl('paint', NAVY, 0, 11, R.s, 34, R.top - 11).cyl('gear', GOLD, 0, 11, R.s, 38, 8).cyl('gear', GOLD, 0, R.top - 12, R.s, 38, 12);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; f.box('glass', SKY, cos(a) * 34.6, 32, R.s + sin(a) * 34.6, 1, 66, 13, { yaw: -a + 0, ghost: true }).box('gear', GOLD, cos(a + 0.26) * 35, 19, R.s + sin(a + 0.26) * 35, 2, 101, 2, { ghost: true }); for (let h = 26; h < R.top - 14; h += 7) f.bulb(i % 2 ? GOLD : WHITE, cos(a + 0.26) * 37, h, R.s + sin(a + 0.26) * 37, h / 35, 5); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI; f.cyl('paint', i % 2 ? CREAM : GOLD, cos(a) * (R.r + 2), R.top + 2, R.s + sin(a) * (R.r + 2), 11, 3, { axis: 'z', ghost: true }); for (let r = 46; r < R.r; r += 13) f.bulb(i % 3 ? WHITE : GOLD, cos(a) * r, R.top - 2, R.s + sin(a) * r, r / 65, 6); }
  for (let i = 0; i < 150; i++) { const a = (i / 150) * 2 * PI; f.bulb([RED, GOLD, WHITE][i % 3], cos(a) * (R.r + 8), R.top + 17, R.s + sin(a) * (R.r + 8), i / 5, 7).bulb(i % 2 ? GOLD : WHITE, cos(a) * (R.r + 4), R.top - 1, R.s + sin(a) * (R.r + 4), -i / 5, 5); if (i % 2) f.bulb(GOLD, cos(a) * (R.r + 5), 9, R.s + sin(a) * (R.r + 5), i / 10, 5); }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; for (const r of [70, 150]) f.lamp('out', cos(a) * r, R.top - 18, R.s + sin(a) * r, 120, i % 2 ? 0xffc27a : 0xffdca8, 1.35); } for (const k of [-1, 1]) f.lamp('out', k * 120, 60, R.s - 260, 200, 0xffc27a, 1.4);
  for (const [n, r, turn] of [[9, 160, 0.105], [7, 74, 0.13]]) for (let i = 0; i < n; i++) {
    const phase = (i / n) * 2 * PI, c1 = pick([CREAM, WHITE, 0xb8865a, 0x6f5a4c, 0xd8cdb8]), c2 = GAY[i % GAY.length];
    f.move('ride', 'out', 0, 66, R.s, { far: 0, rate: turn, phase, size: r + 30, path: (a, p) => { p.set(cos(a) * r, 64 + sin(a * 9 + i * 2) * 13, -(R.s + sin(a) * r)); return a; } }, [], () => { f.horse(c1, c2).cyl('gear', GOLD, 0, -70, 0, 1.1, 142); });
  }
  const tube: Piece[] = []; for (let i = 0; i < 32; i++) { const a = (i / 32) * 2 * PI; for (const r of [160, 74]) if (r < 100 || abs(atan2(sin(a), cos(a)) + PI / 2) > 0.34 && abs(atan2(sin(a), cos(a)) - PI / 2) > 0.34) tube.push({ ...zoneBox(cos(a) * r, 11, R.s + sin(a) * r, 14, 110, 30), yaw: a }); } f.move('pump', 'out', 0, -900, R.s, { far: 0 }, tube, () => { f.ball('plain', BLACK, 0, 0, 0, 0.1, 0.1, 0.1, { ghost: true }); });
  f.sign('CAROUSEL', 0, R.top + 34, R.s - R.r - 12, 110, 24, 0, '#ffe6b0', '#1d3f66').box('gear', GOLD, 0, R.top + 20, R.s - R.r - 10, 116, 28, 2, { ghost: true }); bunch(-40, 74, 3800, 8, 12); bunch(-30, 78, 4330, 8, 12); bunch(40, 70, 4420, 6, 10);

  // The big top.
  const D = 4640, tx = -177;
  f.cyl('awning', RED, tx, 262, D + 210, 205, 130, { r1: 2, ghost: true }).cyl('awning', RED, tx, 262, D + 610, 205, 130, { r1: 2, ghost: true }); for (const s of [D + 210, D + 610]) { flag(tx, 390, s, GOLD, 30); for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * PI; f.bulb(i % 2 ? GOLD : WHITE, tx + cos(a) * 206, 262, s + sin(a) * 206, i / 5, 8); } for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; f.row([WHITE, GOLD], [tx + cos(a) * 200, 268, s + sin(a) * 200], [tx, 392, s], 13, 7); } }
  f.sign('BIG TOP', tx + 22, 128, D - 2, 150, 38, 0, '#ffe08a', '#1d3f66').row([RED, GOLD, WHITE], [tx - 54, 150, D - 4], [tx + 98, 150, D - 4], 6, 7).row([RED, GOLD, WHITE], [tx - 54, 106, D - 4], [tx + 98, 106, D - 4], 6, 7); hoop('gear', GOLD, -155, 66, D - 6, 34, 4, 24, { ghost: true }); for (let i = 0; i < 24; i++) f.bulb(GOLD, -155 + cos(i * 0.262) * 38, 66 + sin(i * 0.262) * 38, D - 8, i / 5, 6);
  for (const k of [-110, 0, 110]) f.lamp('out', tx + k, 110, D - 70, 190, 0xffc27a, 1.5);
  for (const [x, y, s] of [[-175, 76, 4750], [-168, 86, 4930], [-184, 88, 5130], [-172, 76, 5330]]) {
    hoop('steel', BLACK, x, y, s, 27, 2, 26); hoop('flame', 0xff9a3a, x, y, s, 29.5, 4.4, 26, { ghost: true }); f.cyl('steel', BLACK, x, 0, s, 1.6, y - 29).cyl('steel', BLACK, x, 0, s, 12, 3).lamp('tent', x, y, s, 190, 0xff8a30, 1.5);
    for (let k = 0; k < 30; k++) { const a = (k / 30) * 2 * PI; f.bulb(k % 2 ? 0xff7a20 : 0xffb040, x + cos(a) * 30, y + sin(a) * 30 + 2, s, -2, 17); }
  }
  for (const [i, [x, s]] of [[-214, 4840], [-140, 5030], [-214, 5230], [-120, 4870], [-250, 5060]].entries()) f.move('swing', 'tent', x, 244, s, { far: 0.52, rate: 0.5 + i * 0.03, phase: i * 1.7, size: 170 }, [], () => {
    for (const k of [-7, 7]) f.cyl('cloth', CREAM, k, -138, 0, 0.5, 138); f.cyl('gear', GOLD, 0, -138, 0, 1, 18, { axis: 'x' });
    const c1 = [TEAL, RED, NAVY, GREEN, ORANGE][i]; f.bear(0xa8703c, 0, -137, 0, 1.5, 0, true).ball('plain', 0xffffff, 0, -130, 0, 5, 9, 5, { ghost: true }).cyl('cloth', c1, 0, -133.4, 0, 4.9, 2.4, { r1: 4.9, ghost: true }); for (const k of [-7, 7]) for (let h = 10; h < 130; h += 15) f.bulb(k > 0 ? GOLD : WHITE, k, -h, 0, h / 75, 4);
  });
  for (const s of [4850, 5050, 5250]) { for (let i = 0; i < 28; i++) { const a = (i / 28) * 2 * PI; f.box('paint', i % 2 ? RED : CREAM, tx + cos(a) * 74, 0, s + sin(a) * 74, 5, 7, 17, { yaw: a }); } f.lamp('tent', tx, 210, s, 250, 0xffe0b0, 1.3); }
  // Elephants on their tubs, and a cannon that goes off.
  for (const [x, s, c1] of [[-252, 4806, RED], [-96, 4960, TEAL], [-262, 5170, GOLD], [-96, 5270, NAVY]] as const) { const e = x < tx ? -1 : 1, y = 16; f.cyl('awning', c1, x, 0, s, 20, y, { r1: 17 }).cyl('gear', GOLD, x, y - 1, s, 18.4, 2, { ghost: true }).ball('wool', 0x8b9299, x, y + 24, s, 14, 13, 17).ball('wool', 0x8b9299, x - e * 2, y + 36, s - 18, 9, 9.6, 9).cyl('gear', GOLD, x - e * 2, y + 44, s - 19, 7.4, 3, { r1: 5 }).ball('cloth', c1, x, y + 33, s + 1, 11, 6, 11, { ghost: true }); for (const k of [-1, 1]) { f.ball('wool', 0x9aa1a8, x - e * 2 + k * 11, y + 36, s - 14, 8, 9, 1.8, { yaw: k * 0.4, ghost: true }).ball('paint', CREAM, x - e * 2 + k * 4.6, y + 29, s - 27, 1.1, 1.3, 5, { ghost: true }).ball('paint', BLACK, x - e * 2 + k * 5, y + 39.4, s - 25, 1, 1.2, 1, { ghost: true }); for (const q of [-10, 10]) f.cyl('wool', 0x7f868d, x + k * 7.4, y, s + q, 4.6, 18); } for (let k = 0; k < 6; k++) f.ball('wool', 0x8b9299, x - e * 2, y + 32 - k * 3.2 + (k > 3 ? (k - 3) * 6 : 0), s - 27 - min(k, 4) * 2.4 - (k > 3 ? (k - 3) * 2 : 0), 3.6 - k * 0.3, 3.6 - k * 0.3, 3.6 - k * 0.3, { ghost: true }); }
  f.cyl('paint', RED, -60, 20, 5060, 11, 46, { roll: 0.9 }).cyl('gear', GOLD, -42, 14, 5050, 14, 5, { axis: 'z' }).cyl('gear', GOLD, -42, 14, 5072, 14, 5, { axis: 'z' });
  f.move('ride', 'tent', -170, 90, 5060, { far: 0, rate: 0.3, size: 190, path: (t, p) => { const u = ((t % 1) + 1) % 1, k = min(1, u * 1.9); p.set(-84 - k * 200, k < 1 ? 54 + 240 * k - 262 * k * k : -60, -5060); return 0; } }, [], () => { f.bear(CREAM, 0, -6, 0, 1.3, PI / 2, true).ball('plain', RED, 0, 0, 0, 5, 7, 5); });
  for (const e of [-1, 1]) for (let k = 0; k < 3; k++) { const x = tx + e * (112 + k * 15); f.box('planks', [0x8a4f2a, 0x7a4526, 0x6a3c20][k], x, 0, 5051, 15, 12 + k * 13, 740); for (let s = 4700 + k * 9; s < 5420; s += 33) if (rnd() < 0.85) f.bear(pick([0xa8703c, 0xd8a868, CREAM, 0x7a4f2b, 0x8b9299, CORAL]), x, 12 + k * 13, s, 1.15, e * -PI / 2 * -1); }
  for (let s = 4690; s < 5440; s += 90) { for (const x of [-322, -32]) { f.cyl('steel', CREAM, x, 0, s, 2, 250); lamp('tent', x + (x < tx ? 8 : -8), 96, s, 170, 0xffc27a, 1.2); } f.row(GAY, [-322, 236, s], [-32, 236, s], 11, 6, 22); }

  // The pinball machine. Its bumpers kick, and its balls do not look where they roll.
  f.sign('PINBALL', 178, 112, D - 2, 150, 38, 0, '#bff0f4', '#7c1d1a').row([TEAL, WHITE, GOLD], [102, 134, D - 4], [254, 134, D - 4], 6, 7).row([TEAL, WHITE, GOLD], [102, 90, D - 4], [254, 90, D - 4], 6, 7); for (const k of [-100, 0, 100]) f.lamp('out', 178 + k, 100, D - 70, 180, 0x9fdce8, 1.4); hoop('gear', STEEL, 155, 66, D - 6, 34, 4, 24, { ghost: true }); for (let i = 0; i < 24; i++) f.bulb(SKY, 155 + cos(i * 0.262) * 38, 66 + sin(i * 0.262) * 38, D - 8, i / 5, 6);
  for (const [i, [x, s, r]] of [[104, 4824, 17], [150, 4880, 15], [268, 4870, 16], [176, 4960, 18], [290, 4980, 14], [84, 4950, 15], [244, 5036, 16], [116, 5056, 17], [176, 5140, 15], [66, 5130, 14], [290, 5090, 15], [226, 5180, 18], [96, 5250, 17], [210, 5290, 16], [286, 5270, 15]].entries()) {
    const c1 = [RED, GOLD, TEAL, ORANGE, SKY][i % 5], h = 62;
    f.bumpers.push({ x, s, r: r + 3, h: h + 14 });
    f.move('pump', 'table', x, 0, s, { far: 0, size: 30 }, [zoneCyl(x, 0, s, r + 4, h + 16)], () => { f.cyl('paint', CREAM, 0, 0, 0, r * 0.72, h, { ghost: true }).cyl('gear', STEEL, 0, 4, 0, r + 1, 4, { ghost: true }).cyl('paint', c1, 0, h, 0, r + 3, 6, { r1: r, ghost: true }).cyl('neon', c1, 0, h + 6, 0, r * 0.8, 3, { r1: r * 0.5, ghost: true }); for (const y of [16, 30, 44]) f.cyl('neon', c1, 0, y, 0, r * 0.8, 4, { ghost: true }); for (let k = 0; k < 14; k++) f.bulb(k % 2 ? WHITE : c1, cos(k * 0.449) * (r + 3.4), h + 2, sin(k * 0.449) * (r + 3.4), k / 5, 6); });
    f.lamp('table', x, h + 24, s, 100, c1, 1.5);
  }
  for (let i = 0; i < 3; i++) f.move('ride', 'table', 176, 20, 5050, { far: 0, rate: 0.055, phase: i / 3, size: 420, path: (t, p) => { const u = ((t % 1) + 1) % 1; p.set(177 + sin(u * 11 + i * 2.1) * 116, 21 + abs(sin(u * 40)) * 2, -(5418 - u * 740)); return 0; } }, [], () => { f.ball('gear', 0xd8e2e8, 0, 0, 0, 21); });
  for (const e of [-1, 1]) f.move('track', 'table', 155 + e * 74, 14, 4742, { far: 0, size: 60, pose: (t, now) => { const k = max(0, sin(t * 2.6 + (e > 0 ? 1.2 : 0))) ** 3; now.makeRotationY(-e * (0.5 - k * 0.95)).setPosition(155 + e * 74, 14, -4742); } }, [zoneBox(155 + e * 44, 0, 4742, 66, 26, 60)], () => { f.box('paint', WHITE, -e * 27, -7, 0, 54, 14, 12).box('neon', RED, -e * 27, 7, 0, 54, 2, 6, { ghost: true }).cyl('paint', RED, 0, -8, 0, 11, 18).cyl('gear', GOLD, 0, 10, 0, 6, 3, { ghost: true }); });
  for (const e of [-1, 1]) for (const [s, long, r] of [[4800, 76, 0.5], [5010, 60, -0.4], [5200, 64, 0.45], [5340, 70, -0.5]]) { const x = 177 + e * 128; f.box('neon', e > 0 ? TEAL : ORANGE, x, 18, s, 3, 4, long, { yaw: e * r, ghost: true }).box('paint', CREAM, x + e * 4, 0, s, 7, 30, long, { yaw: e * r }); }
  for (let i = 0; i < 9; i++) f.box('paint', GAY[i % GAY.length], 56 + i * 30, 0, 5424, 20, 30, 5).bulb(WHITE, 56 + i * 30, 34, 5422, i / 5, 9); for (let k = 0; k < 60; k++) { const a = k / 60; f.bulb([RED, GOLD, SKY][k % 3], 34, 60, 4670 + a * 760, k / 5, 6).bulb([RED, GOLD, SKY][k % 3], 320, 60, 4670 + a * 760, k / 5, 6); }
  f.sign('JACKPOT 999 990', 236, 104, 5441, 120, 30, 0, '#ffd060', '#12283c'); for (let s = 4700; s < 5440; s += 90) { lamp('table', 40, 118, s, 160, 0xffd8a0, 1); lamp('table', 314, 118, s + 30, 160, 0xffd8a0, 1); }

  // To the lake: chairs that fly, towers that drop, and a ship that swings across.
  f.cyl('awning', TEAL, 66, 0, 5900, 9, 176, { r1: 6 }).cyl('paint', CREAM, 66, 0, 5900, 24, 6).lamp('out', 66, 60, 5900, 170, 0xffc890, 1.6).lamp('out', -40, 90, 5860, 150, 0xffc890, 1.2);
  f.move('spin', 'out', 66, 168, 5900, { far: 0, rate: 0.62, size: 130 }, [zoneCyl(66, 72, 5900, 116, 130)], () => { f.cyl('awning', RED, 0, 8, 0, 66, 22, { r1: 8 }).cyl('gear', GOLD, 0, 0, 0, 66, 8).ball('gear', GOLD, 0, 33, 0, 6); for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI, c = cos(a), n = sin(a); f.beam('steel', STEEL, [c * 62, 2, n * 62], [c * 100, -76, n * 100], 0.6, { ghost: true }).box('paint', GAY[i % 7], c * 101, -82, n * 101, 7, 2, 7, { yaw: a }).box('paint', GAY[i % 7], c * 104, -82, n * 104, 1.6, 10, 7, { yaw: a, ghost: true }).bear(pick([0xa8703c, CREAM, 0xd8a868]), c * 100, -80, n * 100, 0.75, -a); for (let k = 0; k < 4; k++) f.bulb(k % 2 ? GOLD : WHITE, cos(a + k * 0.087) * 67.5, 4, sin(a + k * 0.087) * 67.5, (i * 4 + k) / 5, 6); } });
  for (const k of [-1, 1]) {
    const x = k * 150 - (k > 0 ? -60 : 0), s = 5790; f.box('steel', CREAM, x, 0, s, 12, 230, 12).cyl('gear', GOLD, x, 230, s, 12, 8).row([RED, WHITE], [x - 8, 4, s - 8], [x - 8, 228, s - 8], 8, 6).row([RED, WHITE], [x + 8, 4, s - 8], [x + 8, 228, s - 8], 8, 6).lamp('out', x, 110, s - 50, 200, 0xffc27a, 1.2); flag(x, 238, s, RED, 20);
    f.move('track', 'out', x, 100, s, { far: 0, phase: k * 3, size: 120, pose: (t, now) => { const u = ((t % 11) + 11) % 11, h = u < 6 ? 12 + (u / 6) ** 1.2 * 196 : u < 7.4 ? 208 : max(12, 208 - 60 * (u - 7.4) ** 2); now.makeTranslation(x, h, -s); } }, [], () => { f.cyl('paint', k > 0 ? TEAL : RED, 0, 0, 0, 19, 5).cyl('gear', GOLD, 0, 5, 0, 15, 2); for (let i = 0; i < 8; i++) { const a = i * PI / 4; f.bear(pick([0xa8703c, CREAM, 0xd8a868]), cos(a) * 15, 5, sin(a) * 15, 0.8, -a - PI / 2).bulb(WHITE, cos(a) * 19.5, 3, sin(a) * 19.5, i / 5, 6); } });
  }
  f.move('swing', 'out', 0, 206, 6140, { far: 0.86, rate: 0.52, size: 190 }, [], () => {
    for (const k of [-34, 34]) for (const q of [-9, 9]) f.beam('steel', GOLD, [0, 0, q], [k, -118, q], 2); f.cyl('gear', GOLD, 0, 0, 0, 7, 26, { axis: 'z' });
    f.box('planks', 0x7a3c1e, 0, -140, 0, 76, 16, 20).box('planks', 0x8a4a26, 0, -146, 0, 58, 8, 15); for (const k of [-1, 1]) f.box('planks', 0x7a3c1e, k * 44, -134, 0, 26, 14, 16, { roll: k * 0.55 }).box('gear', GOLD, k * 53, -118, 0, 5, 16, 17, { roll: k * 0.2 }).box('gear', GOLD, 0, -125, k * 10.4, 80, 2.4, 1.4, { ghost: true }); for (let i = 0; i < 6; i++) f.bear(pick([0xa8703c, CREAM, 0xd8a868, CORAL]), -30 + i * 12, -124, i % 2 ? 4 : -4, 0.95, i < 3 ? -PI / 2 : PI / 2).cyl('gear', BLACK, -30 + i * 12, -133, -10.6, 1.8, 2, { axis: 'z', ghost: true }); for (let i = 0; i < 14; i++) for (const q of [-11, 11]) f.bulb(i % 2 ? GOLD : RED, -42 + i * 6.5, -121.4, q, i / 5, 6);
  });
  for (const q of [-24, 24]) for (const k of [-1, 1]) f.beam('steel', NAVY, [k * 2, 206, 6140 + q], [k * 104, 0, 6140 + q], 7).row([WHITE, GOLD], [k * 2, 208, 6140 + q * 1.2], [k * 104, 2, 6140 + q * 1.2], 9, 6); f.lamp('out', -70, 90, 6090, 190, 0xffc27a, 1.5).lamp('out', 70, 90, 6090, 190, 0xffc27a, 1.5); f.sign('THE KRAKEN', 92, 26, 6060, 60, 16, 0, '#ffe08a', '#1c5c5e').box('planks', BLACK, 92, 17, 6062, 64, 19, 1.5, { ghost: true }); bunch(-44, 56, 5960, 7, 11); bunch(20, 66, 6260, 8, 12);

  // The pier, the lake with its fountains, and barges full of rockets.
  for (const k of [-1, 1]) { for (let s = 6330; s <= 6420; s += 30) f.box('planks', 0x6a4a30, k * 92, 0, s, 34, 9, 30).cyl('steel', BLACK, k * 78, 9, s, 0.8, 22).lamp('out', k * 78, 32, s, 110, 0xffb868, 1.4).ball('lamp', 0xffe2b0, k * 78, 32, s, 2.2, 2.2, 2.2, { ghost: true }); f.box('stripe', k > 0 ? TEAL : RED, k * 92, 9, 6420, 30, 30, 30).cyl('awning', k > 0 ? TEAL : RED, k * 92, 39, 6420, 22, 18, { r1: 1 }).row([GOLD, WHITE], [k * 76, 39, 6404], [k * 108, 39, 6404], 5, 6); flag(k * 92, 56, 6420, GOLD); }
  for (const [x, s] of [[-64, 6500], [30, 6560], [-90, 6620], [84, 6650], [-16, 6690], [-70, 6790], [90, 6800], [-10, 6850], [60, 6920], [-60, 6960]]) jets.push({ at: V(x, 0, -s), h: 92, color: pick([0xbfe4f0, 0xffd8a0, 0xffb0a0, 0xb8f0d0]), phase: s * 0.41 });
  for (const [i, [x, h, s]] of [[-190, 150, 6560], [200, 190, 6700], [-150, 210, 6880], [170, 130, 6950], [-260, 240, 7200], [270, 230, 7240]].entries()) { const c1 = GAY[i], o = { ghost: false }; f.ball('awning', c1, x, h, s, 30, 33, 30, o).cyl('awning', c1, x, h - 42, s, 7, 17, { r1: 20, ghost: true }).box('planks', 0x8a5f38, x, h - 62, s, 11, 9, 11).ball('flame', 0xffa040, x, h - 44, s, 2.4, 6, 2.4, { ghost: true }).bulb(0xff9a40, x, h - 42, s, -2, 40).lamp('out', x, h - 46, s, 90, 0xffa050, 2).cyl('cloth', CREAM, x, 0, s, 0.5, h - 60, { ghost: true }); for (const k of [-1, 1]) for (const q of [-1, 1]) f.cyl('cloth', BLACK, x + k * 5, h - 54, s + q * 5, 0.3, 14, { ghost: true }); for (let k = 0; k < 16; k++) f.bulb(k % 2 ? WHITE : GOLD, x + cos(k * 0.393) * 30.6, h, s + sin(k * 0.393) * 30.6, k / 5, 6); }
  for (const [x, s] of [[-210, 6780], [230, 6860], [-230, 7100], [220, 7140], [0, 7420]]) { f.box('planks', 0x54402e, x, 0, s, 60, 7, 26); for (let k = 0; k < 6; k++) f.cyl('paint', GAY[k], x - 22 + k * 9, 7, s, 2.4, 13, { r1: 2.8 }); f.lamp('out', x, 24, s, 80, 0xffb868, 1.4).bulb(0xffb868, x, 20, s, -2, 16); }
  for (const k of [-1, 1]) f.cyl('awning', RED, k * 44, 0, GATE, 8, 108, { r1: 6 }).cyl('gear', GOLD, k * 44, 108, GATE, 9, 4).ball('lamp', 0xffe2b0, k * 44, 117, GATE, 6).cyl('paint', RED, k * 44, 121, GATE, 8, 8, { r1: 1 }).bulb(0xffe2b0, k * 44, 117, GATE, -1, 60).lamp('out', k * 44, 90, GATE - 40, 150, 0xffd8a0, 1.6).row([GOLD, WHITE], [k * 44 - k * 9, 4, GATE - 9], [k * 44 - k * 7, 106, GATE - 7], 8, 6); bunch(-30, 60, 6480, 6, 10); bunch(36, 78, 6770, 7, 12); bunch(0, 76, 6980, 8, 14);

  // Round about: wagons that people live in, trees, and hills.
  for (let s = 40; s < 6300; s += 74) for (const k of [-1, 1]) {
    if ((s > 740 && s < 1960 && k > 0) || (k < 0 && s > 740 && s < 1180)) continue;
    const x = k * ((s > 2560 && s < 3680) || (s > 4580 && s < 5520) ? 390 : s > 3800 && s < 4400 ? 300 : s < 640 ? 300 : 250) + k * rnd() * 30, c1 = pick(GAY);
    f.box('paint', c1, x, 6, s, 26, 22, 52, { ghost: true }).cyl('tin', CREAM, x, 27, s, 13, 54, { axis: 'z', ghost: true }).cyl('steel', BLACK, x, 6, s - 16, 6, 29, { axis: 'x', ghost: true }).cyl('steel', BLACK, x, 6, s + 16, 6, 29, { axis: 'x', ghost: true }); for (const q of [-13, 0, 13]) f.box('night', 0xffb45a, x - k * 13.2, 14, s + q, 0.6, 9, 7, { ghost: true }); if (!(floor(s / 74) % 2)) f.lamp('out', x - k * 24, 24, s, 90, 0xffb060, 1.2).row([GOLD, CORAL], [x - k * 14, 36, s - 26], [x - k * 14, 36, s + 48], 9, 4, 5);
  }
  for (let i = 0; i < 520; i++) { const s = -600 + rnd() * 6900, x = (rnd() < 0.5 ? -1 : 1) * (460 + rnd() * 420), r = 20 + rnd() * 24; f.ball('leafy', pick([0x1f3a2a, 0x24422c, 0x1a3226]), x, r * 1.3, s, r, r * 1.25, r, { ghost: true }); }
  for (let i = 0; i < 34; i++) { const a = (i / 34) * 2 * PI; f.ball('leafy', 0x14261f, cos(a) * 3100, -90, 3300 + sin(a) * 5600, 520, 200 + rnd() * 130, 520, { ghost: true }); }
  return { f, balloons, jets };
}

export class Fair extends Building<Zone> {
  readonly track: Track; readonly bulbs: Bulb[]; readonly signs: Sign[]; readonly bumpers: Showman['bumpers']; readonly balloons: Balloon[]; readonly jets: Jet[];
  /** Seconds since it all began. */
  clock = 0;
  constructor() {
    const track = new Track(TRACK), { f, balloons, jets } = fit(track);
    super(ROOMS, f);
    this.track = track; this.bulbs = f.bulbs; this.signs = f.signs; this.bumpers = f.bumpers; this.balloons = balloons; this.jets = jets;
    this.open(WAYS, GATE);
  }
  at(x: number, y: number, z: number): number { const v = super.at(x, y, z); return this.track ? max(v, -this.track.gap(x, y, z, this.laying ? 13 : 0)) : v; }
  hull(x: number, y: number, z: number): number {
    let v = Infinity;
    for (const b of BLOCKS) v = min(v, max(b.x0 - x, x - b.x1, b.s0 + z, -z - b.s1, y - b.top));
    return v;
  }
  protected beyond(x: number, y: number, z: number): number { return max(-this.hull(x, y, z), -y); }
  /** How high the water of a fountain stands at this moment. */
  leap(j: Jet, time: number): number { return j.h * max(0, sin(time * 0.9 + j.phase)) ** 0.6; }
}
