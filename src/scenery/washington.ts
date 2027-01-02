import * as THREE from 'three';
import { block, car, church, rows } from './blocks';
import { Coast } from './city';
import { Mason, type Wall } from './mason';

/** Washington in July 1952, on a clear day. North is -z; the Mall runs from the river on the left to the Capitol on the right. */

const { PI, abs, hypot, sin, cos } = Math;
const { smoothstep } = THREE.MathUtils;
const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** The bank of the Potomac on the side of the city, and the two of the Anacostia. */
const bank = (z: number): number => -700 + 640 * smoothstep(z, 120, 1120) - 330 * smoothstep(-z, 380, 1300) + 14 * sin(z / 120), far = (z: number): number => bank(z) - 205 - 60 * smoothstep(z, 600, 1200) + 60 * smoothstep(-z, 300, 900);
const south = (z: number): number => -60 + 30 * sin(z / 200) + 240 * smoothstep(z, 1180, 1700), ana = (z: number): number => 880 - 900 * smoothstep(z, 460, 1180);
/** The middle of the river. */
export const stream = (z: number): number => (bank(z) + far(z)) / 2;
export const MALL = { z: 0, left: -640, right: 470 };
const MARBLE = 0xbdb9ae, LIME = 0xa59d8c, BRICK = 0x7c4a38;

export class Washington extends Coast {
  readonly start = { at: V(-210, 120, 1680), to: V(-170, 10, -400) };
  readonly roof = 180;

  constructor(rnd: () => number) {
    super(rnd);
    this.coasts([(z) => [-5200, far(z)], (z) => (z < 1120 && ana(z) - 10 > bank(z) ? [bank(z), ana(z) - 10] : null), (z) => (z > 330 ? [Math.max(ana(z) + 120, z > 1000 ? south(z) + 120 : -9e3), 5200] : [ana(z) + 120, 5200])], [{ x: -470, z: 700, r: 74 }]);
    this.hills((x, z) => 26 * Math.exp(-(((x - 560) ** 2) / 90000 + (z ** 2) / 90000)) + 34 * smoothstep(-z, 700, 1500) + 46 * smoothstep(-x, 1050, 1700) + 30 * smoothstep(x, 1150, 1700), 110);
    this.lay({ color: 0x27454a }, 0x8b8576);
    this.monument(); this.capitol(); this.lincoln(); this.jefferson(); this.whiteHouse(); this.castle(); this.gallery(); this.library(); this.pentagon(); this.station(); this.cathedral(); this.spans(); this.airfield();
    // Elms along the Mall, and woods by the river.
    const elms: [number, number, number][] = []; for (let x = -560; x <= 400; x += 64) if (abs(x + 180) > 90) for (const e of [-1, 1]) elms.push([x, e * 62, 24]);
    this.parks([...elms, [-180, -215, 46], [-240, -430, 34], [-120, -430, 34], [-250, 250, 56], [-560, 90, 48], [-560, -95, 48], [-1060, 60, 110], [-1040, -190, 120], [-470, 700, 52], [690, 110, 44], [690, -110, 44], [-660, -900, 130], [-500, -830, 90]], [], { grass: 0x4e6a2e, thick: 0.75, hole: 0.18 });
    const T = [0xffffff, 0xf0dcc8, 0xe6e2d4, 0xffe8d8, 0xd8dcd6];
    this.houses({
      lot: { w: 84, d: 46 }, gap: [26, 17], n: [32, 46], within: [2700, 2900], quay: 22, filler: undefined, districts: [{ x: -180, z: 128, ry: 0 }, { x: -1100, z: 900, ry: 0.5 }, { x: 1150, z: 900, ry: -0.42 }],
      kinds: [
        rows(84, 46, 11, ['brick', BRICK], { stoop: 0xa59d8c, trim: 0xc2baa8, roof: 0x6a655c, tints: T }),
        rows(84, 46, 10, ['brick', 0x8a5a46], { gable: 4, bays: true, roof: 0x585a5c, tints: T }),
        block(84, 46, 24, ['stone', MARBLE], { trim: 0xd2cec2, tiles: 0x9a5a42, open: true }),
        block(84, 46, 30, ['stone', LIME], { trim: 0xc8c2b4, roof: 0x8a867a, shops: 0xffd9a0 }),
        block(84, 46, 20, ['brick', 0x8c5f4a], { trim: 0xc2baa8, roof: 0x77726a, open: true, tints: T }),
        church(84, 46, 0xa79c88, 0x5c7a74),
      ],
      pick: (x, z, r) => {
        if (x > -700 && x < 760 && abs(z) < 92) return -1; if (hypot(x + 180, z + 330) < 130) return -1; if (r < 0.025) return 5;
        const d = Math.min(hypot((x + 60) * 0.5, z - 130), hypot((x - 60) * 0.55, z + 190)); if (x < far(z)) return r < 0.55 ? -1 : r < 0.8 ? 1 : 4;
        if (x > ana(z) + 60) return r < 0.3 ? -1 : r < 0.7 ? 1 : 0;
        if (d < 150) return r < 0.66 ? 2 : 3; if (d < 320) return r < 0.3 ? 3 : r < 0.6 ? 4 : 0; return r < 0.5 ? 0 : r < 0.8 ? 1 : 4;
      },
    });
    this.fleet(car(0xffffff, 0xd8d2c0), 76, 1180, [9, 6], (i, s, t) => { const e = i % 2 ? 1 : -1, side = i % 4 < 2 ? 1 : -1, x = e > 0 ? -640 + s : 540 - s; t.position.set(x, this.ground(x, side * 88) + 0.3, side * 88 + e * 2.6); t.rotation.set(0, -e * PI / 2, 0); t.scale.setScalar(1.1); }, [0x2f5a78, 0x8a2f26, 0xd8d0b8, 0x2c3034, 0x3f6a52, 0xe0a838]);
    this.seal();
    for (const [x, z] of [[-180, 120], [560, 200], [-620, -160], [-180, -420]]) this.lamps.push({ at: V(x, this.ground(x, z) + 3, z), dir: V(0, 1, 0), seed: rnd() * 9 });
  }
  protected cover(x: number, z: number): readonly [Wall, number] { return abs(z) < 84 && x > bank(z) && x < 760 ? [abs(z) < 30 || abs(z) > 40 ? 'grass' : 'street', abs(z) < 30 || abs(z) > 40 ? 0x5f7d38 : 0xb5a888] : x < far(z) || x > ana(z) + 120 || z < -1100 ? ['grass', 0x5a7238] : ['street', 0x7d7a72]; }

  private monument(): void {
    const x = -180, z = 0, y = this.ground(x, z), m = new Mason(); m.coat('grass', 0x5f7d38).turned(x, y - 1, z, [[88, 0], [60, 4], [20, 7], [0, 7.2]], 30).coat('plain', 0xcac6bb).cyl(x, y + 5.6, z, 17, 1, 24);
    m.coat('plaster', 0xcac6bb).coat('plain', 0xcfcbc0).box(x, y + 6, z, 13.6, 52, 13.6, { top: 0.9 }).coat('plain', 0xc2bdb0).box(x, y + 58, z, 12.24, 88, 12.24, { top: 0.84 }).box(x, y + 146, z, 10.3, 14, 10.3, { top: 0.03 }).coat('lamp', 0xc23a28).box(x, y + 149, z, 1.2, 1.2, 8.6);
    for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2, px = x + sin(a) * 22, pz = z + cos(a) * 22; m.coat('metal', 0xc8ccd0).cyl(px, y + 5, pz, 0.14, 9, 4).coat('plain', 0xb8362c).box(px + 1.2, y + 12, pz, 2.2, 0.7, 0.12).box(px + 1.2, y + 13.3, pz, 2.2, 0.5, 0.12).coat('plain', 0xe8e6e0).box(px + 1.2, y + 12.7, pz, 2.2, 0.6, 0.12).coat('plain', 0x24406e).box(px + 0.5, y + 13, pz, 0.9, 0.8, 0.16); }
    this.wall(x, z, 7, 7, y, y + 60); this.wall(x, z, 6.2, 6.2, y + 60, y + 150); this.wall(x, z, 3, 3, y + 150, y + 160); this.wall(x, z, 30, 0, y - 2, y + 6);
    this.sight('monument', 'WASHINGTON MONUMENT', m, V(x, y + 84, z), 46, 14, 92);
  }

  private capitol(): void {
    const x = 560, z = 0, y = this.ground(x, z) - 1, m = new Mason(), W = 0xcac6ba, D = 0xd6d3c8;
    m.coat('stone', 0xaaa594).box(x, y - 10, z, 74, 13, 226).coat('plain', 0xbab5a6).box(x - 46, y - 10, z, 22, 8, 120, { top: 0.8 }); y;
    m.coat('stone', W).box(x, y + 3, z, 46, 22, 104, { bare: true }); for (const e of [-1, 1]) { m.coat('stone', W).box(x, y + 3, z + e * 84, 60, 23, 46, { bare: true }).box(x, y + 3, z + e * 58, 34, 20, 14, { bare: true }); m.coat('plain', D).box(x, y + 25.6, z + e * 84, 62, 1.6, 48); for (const s of [-1, 1]) { this.columns(m, x + s * 32.6, z + e * 84 - 19, x + s * 32.6, z + e * 84 + 19, 9, y + 9, 16, 1); m.coat('plain', D).box(x + s * 32, y + 3, z + e * 84, 6, 6, 42); } }
    m.coat('plain', D).box(x, y + 24.6, z, 48, 1.6, 106); for (const s of [-1, 1]) { this.columns(m, x + s * 26, z - 22, x + s * 26, z + 22, 10, y + 9, 16, 1.1); m.coat('plain', D).box(x + s * 26, y + 3, z, 7, 6, 50).box(x + s * 26, y + 25, z, 7, 2, 50); m.coat('plain', D).gable(x + s * 20, y + 27, z, 34, 5, 20, ['plain', D], PI / 2); }
    // The dome, in cast iron, painted white.
    m.coat('plain', D).cyl(x, y + 26, z, 21, 7, 32).cyl(x, y + 33, z, 15.4, 17, 32); for (let i = 0; i < 28; i++) { const a = (i / 28) * PI * 2; m.cyl(x + sin(a) * 18, y + 33, z + cos(a) * 18, 0.85, 13, 7); } m.turned(x, y + 45.6, z, [[19.6, 0], [20, 1.4], [16.6, 2], [16.4, 8], [17.2, 9], [16, 10]], 32);
    m.turned(x, y + 55, z, Array.from({ length: 10 }, (_, i) => [15.8 * cos((i / 9) * 1.32), 21 * sin((i / 9) * 1.32) / sin(1.32)] as [number, number]), 32); for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; let was: [number, number, number] | null = null; for (let j = 0; j <= 7; j++) { const t = (j / 7) * 1.32, p: [number, number, number] = [x + sin(a) * 16 * cos(t), y + 55.2 + 21.6 * sin(t), z + cos(a) * 16 * cos(t)]; if (was) m.bar(was, p, 0.4, 4); was = p; } }
    m.cyl(x, y + 75, z, 4.4, 2, 14); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; m.cyl(x + sin(a) * 3.6, y + 77, z + cos(a) * 3.6, 0.4, 6, 5); } m.coat('lamp', 0xffe8b8).cyl(x, y + 77, z, 2, 6, 8).coat('plain', D).dome(x, y + 83, z, 4, 3, 12).coat('lead', 0x4d6d60).cyl(x, y + 86, z, 0.9, 5, 7, 0.6).ball(x, y + 91.4, z, 0.8, 0.9, 6);
    this.wall(x, z, 37, 113, y - 12, y + 3); this.wall(x, z, 24, 53, y, y + 30); for (const e of [-1, 1]) this.wall(x, z + e * 84, 34, 24, y, y + 28); this.wall(x, z, 19.4, 0, y + 26, y + 56); this.wall(x, z, 14, 0, y + 56, y + 70); this.wall(x, z, 5, 0, y + 70, y + 92);
    this.sight('capitol', 'THE CAPITOL', m, V(x, y + 38, z), 92, 20, 134);
  }

  private lincoln(): void {
    const x = -610, z = 0, y = this.ground(x, z), m = new Mason(), W = 0xcfcbc0; for (let i = 0; i < 4; i++) m.coat('plain', i % 2 ? 0xb7b2a4 : 0xc2beb1).box(x, y + i * 1.5, z, 62 - i * 6, 1.6, 82 - i * 6); m.coat('plain', 0xb8b3a5).box(x, y + 6, z, 24, 13, 42); for (const e of [-1, 1]) { this.columns(m, x + e * 16, z - 26, x + e * 16, z + 26, 12, y + 6, 13, 1.25); this.columns(m, x - 10, z + e * 26, x + 10, z + e * 26, 5, y + 6, 13, 1.25); }
    m.coat('plain', W).box(x, y + 19, z, 36, 3.4, 56).box(x, y + 22.4, z, 26, 5, 46).coat('lamp', 0xffdf9c).box(x + 12.4, y + 7, z, 0.5, 10, 8).coat('plain', 0xe2dfd6).box(x + 13, y + 7, z, 3, 3, 4).box(x + 13, y + 10, z, 2, 4, 2.4).ball(x + 13.2, y + 15, z, 1, 1.2, 7);
    m.coat('stone', 0x9c978a).box(x + 180, y - 0.6, z, 250, 1.3, 34).coat('metal', 0x5f8fa8).box(x + 180, y + 0.3, z, 244, 0.5, 28);
    this.wall(x, z, 18, 28, y, y + 27); this.wall(x, z, 30, 40, y, y + 6); this.sight('lincoln', 'LINCOLN MEMORIAL', m, V(x, y + 15, z), 46, 11, 62);
  }

  private jefferson(): void {
    const x = -262, z = 430, y = this.ground(x, z), m = new Mason(), W = 0xd0ccc1; m.coat('stone', 0x9c978a).cyl(x - 4, y - 0.4, z - 96, 64, 1, 40).coat('metal', 0x5f8fa8).cyl(x - 4, y + 0.4, z - 96, 61, 0.4, 40); for (let i = 0; i < 4; i++) m.coat('plain', i % 2 ? 0xb7b2a4 : 0xc2beb1).cyl(x, y + i * 1.4, z, 34 - i * 2.4, 1.5, 36);
    m.coat('plain', 0xaaa595).cyl(x, y + 5.6, z, 13, 13, 24); for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; m.coat('plain', W).cyl(x + sin(a) * 22, y + 5.6, z + cos(a) * 22, 1.15, 13, 9); } m.cyl(x, y + 18.6, z, 24, 3, 36).cyl(x, y + 21.6, z, 18, 4, 32).dome(x, y + 25.6, z, 16.6, 10.5, 30); m.box(x, y + 18.6, z - 24, 30, 3, 12).gable(x, y + 21.6, z - 24, 30, 5, 12, ['plain', W]); this.columns(m, x - 12, z - 28, x + 12, z - 28, 6, y + 5.6, 13, 1.15);
    this.keep.push({ x: x - 4, z: z - 96, r: 84 }); this.wall(x, z, 24, 0, y, y + 24); this.wall(x, z, 15, 0, y + 24, y + 34); this.sight('jefferson', 'JEFFERSON MEMORIAL', m, V(x, y + 16, z), 36, 10, 56);
  }

  private whiteHouse(): void {
    const x = -180, z = -330, y = this.ground(x, z), m = new Mason(), W = 0xdedbd2; m.coat('grass', 0x5f7d38).box(x, y - 0.5, z + 8, 190, 0.9, 170).coat('stone', W).box(x, y, z, 54, 19, 27, { bare: true }).coat('plain', W).box(x, y + 18.4, z, 56, 1.6, 29).coat('slate', 0x8a8a84).box(x, y + 20, z, 48, 2.6, 21, { top: 0.84 });
    // The round front to the south with its columns, and the porch to the north.
    m.coat('stone', W).cyl(x, y, z + 13.5, 9, 19, 20).coat('plain', W); for (let i = -3; i <= 3; i++) { const a = (i / 3) * 1.25; m.cyl(x + sin(a) * 11, y + 4, z + 13.5 + cos(a) * 11, 0.8, 14, 8); } m.cyl(x, y + 18, z + 13.5, 12, 1.8, 20).box(x, y + 17.6, z - 19, 24, 2, 12).gable(x, y + 19.6, z - 19, 24, 4, 12, ['plain', W]); this.columns(m, x - 10, z - 24, x + 10, z - 24, 5, y, 17.6, 0.95);
    for (const e of [-1, 1]) m.coat('plain', W).box(x + e * 48, y, z + 2, 42, 6, 9).box(x + e * 78, y, z + 6, 26, 8, 24); m.coat('metal', 0xc8ccd0).cyl(x, y + 22, z, 0.16, 9, 4).coat('plain', 0xb8362c).box(x + 1.7, y + 28.4, z, 3.2, 1, 0.14).coat('plain', 0xe8e6e0).box(x + 1.7, y + 29.4, z, 3.2, 0.9, 0.14).coat('plain', 0x24406e).box(x + 0.9, y + 29.6, z, 1.4, 1.1, 0.2);
    m.coat('stone', 0xa59d8c).cyl(x, y + 0.4, z + 58, 11, 0.7, 20).coat('metal', 0x8fc0d2).cyl(x, y + 1, z + 58, 10, 0.3, 20).coat('plain', 0xe8f0f2).cyl(x, y + 1, z + 58, 0.5, 7, 6, 0.1);
    this.wall(x, z, 27.5, 14, y, y + 23); this.wall(x, z + 13.5, 11.6, 0, y, y + 20); this.wall(x, z - 19, 12, 6, y, y + 23); for (const e of [-1, 1]) this.wall(x + e * 62, z + 4, 30, 9, y, y + 8);
    this.sight('house', 'THE WHITE HOUSE', m, V(x, y + 12, z), 50, 18, 110);
  }

  private castle(): void {
    const x = 70, z = 112, y = this.ground(x, z), m = new Mason(), R = 0x8a4636; m.coat('gothic', R).box(x, y, z, 74, 15, 19, { bare: true }).coat('slate', 0x4a4644).gable(x, y + 15, z, 74, 7, 19, ['gothic', R]).coat('gothic', R); for (const e of [-1, 1]) m.box(x + e * 46, y, z, 22, 12, 26); for (const [a, b, w, h] of [[-9, -11, 6.6, 34], [8, -12, 5.6, 27], [-4, 11, 7.4, 29], [40, 9, 4.6, 24], [-38, 9, 4.6, 22], [-54, -10, 4.4, 20], [54, 10, 4.4, 20]] as const) { m.coat('gothic', R).box(x + a, y, z + b, w, h, w).coat('slate', 0x4a4644).cyl(x + a, y + h, z + b, w * 0.72, w * 1.3, 8, 0.05); this.wall(x + a, z + b, w / 2, w / 2, y, y + h + w); }
    this.wall(x, z, 37, 10, y, y + 21); for (const e of [-1, 1]) this.wall(x + e * 46, z, 11, 13, y, y + 12); this.sight('castle', 'THE SMITHSONIAN', m, V(x, y + 14, z), 46, 8, 62);
  }

  private domed(x: number, z: number, w: number, d: number, h: number, dome: number, wall: number, top: number): Mason {
    const y = this.ground(x, z) - 0.6, m = new Mason(); m.coat('plain', 0xa9a392).box(x, y - 6, z, w + 12, 9, d + 12).coat('stone', wall).box(x, y + 3, z, w, h, d, { bare: true }).coat('plain', 0xcfcbc0).box(x, y + 2 + h, z, w + 2, 1.8, d + 2); for (const e of [-1, 1]) { this.columns(m, x - 15, z + e * (d / 2 + 5), x + 15, z + e * (d / 2 + 5), 8, y + 3, h - 1, 1.2); m.coat('plain', 0xcfcbc0).box(x, y + 1 + h, z + e * (d / 2 + 2), 36, 2.6, 9).gable(x, y + 3.6 + h, z + e * (d / 2 - 2), 36, 5, 16, ['plain', 0xcfcbc0]); }
    m.coat('plain', 0xbfbaac).cyl(x, y + h + 3, z, dome + 1.4, 6, 26).coat('lead', top).dome(x, y + h + 9, z, dome, dome * 0.72, 26); this.wall(x, z, w / 2, d / 2 + 3, y - 6, y + h + 4); this.wall(x, z, dome, 0, y + h, y + h + 9 + dome * 0.66); return m;
  }
  private gallery(): void { this.sight('gallery', 'THE NATIONAL GALLERY', this.domed(210, -116, 150, 40, 16, 14, 0xbfa99a, 0x9aa49c), V(210, 18, -116), 78, 8, 90); }
  private library(): void { const x = 742, z = 66; this.sight('library', 'LIBRARY OF CONGRESS', this.domed(x, z, 92, 78, 20, 15, 0xb5b0a2, 0x5f8f7c), V(x, this.ground(x, z) + 22, z), 58, 8, 80); }

  private pentagon(): void {
    const x = -830, z = 560, y = this.ground(x, z), m = new Mason(), W = 0xaea897, at = (i: number, r: number): [number, number] => [x + sin((i / 5) * PI * 2) * r, z + cos((i / 5) * PI * 2) * r]; m.coat('street', 0x8a867a).cyl(x, y + 0.1, z, 160, 0.5, 40).coat('grass', 0x5f7d38).cyl(x, y + 0.4, z, 48, 0.5, 5);
    for (const [r, h] of [[112, 20], [84, 20], [56, 20]] as const) for (let i = 0; i < 5; i++) { const [ax, az] = at(i, r), [bx, bz] = at(i + 1, r), cx = (ax + bx) / 2, cz = (az + bz) / 2, long = hypot(bx - ax, bz - az), ry = Math.atan2(-(bz - az), bx - ax); m.at(cx, 0, cz, ry).coat('stone', W).box(0, y, 0, long, h, 13, { bare: true }).coat('slate', 0x77756c).gable(0, y + h, 0, long, 3, 13, ['stone', W]).at(0, 0, 0, 0); this.wall(cx, cz, long / 2, 7, y, y + h + 2, ry); }
    for (let i = 0; i < 5; i++) { const [ax, az] = at(i, 50), [bx, bz] = at(i, 106), ry = Math.atan2(-(bz - az), bx - ax); m.at((ax + bx) / 2, 0, (az + bz) / 2, ry).coat('stone', W).box(0, y, 0, 56, 19, 12, { bare: true }).at(0, 0, 0, 0); } this.sight('pentagon', 'THE PENTAGON', m, V(x, y + 12, z), 110, 14, 148);
  }

  private station(): void {
    const x = 500, z = -330, y = this.ground(x, z), m = new Mason(), W = 0xc2bdae; m.coat('stone', W).box(x, y, z, 130, 17, 42, { bare: true }).coat('plain', W).box(x, y + 16, z, 132, 1.8, 44).box(x, y, z + 20, 56, 26, 14).coat('lead', 0x8d9690).gable(x, y + 18, z - 4, 74, 13, 34, ['plain', W]); for (const k of [-1, 0, 1]) m.coat('lamp', 0x8a7a58).box(x + k * 17, y + 1, z + 27.2, 9, 17, 0.4); for (const k of [-26, -8.6, 8.6, 26]) m.coat('plain', 0xd6d3c8).cyl(x + k, y, z + 28, 1.6, 20, 9).box(x + k, y + 20, z + 28, 4, 2, 3); m.coat('plain', W).box(x, y + 26, z + 20, 58, 1.6, 16);
    for (let i = -3; i <= 3; i++) m.coat('slate', 0x6a6c68).box(x + i * 16, y + 5, z - 74, 7, 0.8, 90).coat('iron', 0x4f5556).cyl(x + i * 16, y, z - 50, 0.3, 5, 4).cyl(x + i * 16, y, z - 100, 0.3, 5, 4); this.wall(x, z, 65, 21, y, y + 24); this.wall(x, z + 20, 28, 8, y, y + 28); this.keep.push({ x, z: z - 74, r: 62 }); this.sight('station', 'UNION STATION', m, V(x, y + 15, z), 70, 9, 88);
  }

  private cathedral(): void {
    const x = -560, z = -1090, y = this.ground(x, z) - 1, m = new Mason(), W = 0xada590; m.coat('gothic', W).box(x, y - 4, z, 26, 32, 110).coat('lead', 0x7d8a84).gable(x, y + 28, z, 110, 11, 26, ['gothic', W], PI / 2).coat('gothic', W).box(x, y - 4, z + 6, 70, 30, 22).coat('lead', 0x7d8a84).gable(x, y + 26, z + 6, 70, 10, 22, ['gothic', W]).coat('gothic', W).box(x, y, z + 6, 20, 76, 20); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.pinnacle(m, x + a * 9.4, y + 54, z + 6 + b * 9.4, 4, 24, 9, 'stone', W); for (const e of [-1, 1]) for (let i = 0; i < 6; i++) m.coat('stone', W).box(x + e * 18, y - 4, z - 46 + i * 16, 4, 20, 2.6).bar([x + e * 18, y + 15, z - 46 + i * 16], [x + e * 12.6, y + 25, z - 46 + i * 16], 0.8, 4);
    this.wall(x, z, 14, 55, y - 4, y + 38); this.wall(x, z + 6, 35, 11, y - 4, y + 34); this.wall(x, z + 6, 11, 11, y, y + 82); this.sight('cathedral', 'NATIONAL CATHEDRAL', m, V(x, y + 34, z), 60, 7, 82);
  }

  /** The bridges: low, with many arches. */
  private spans(): void {
    const m = new Mason(), one = (z: number, w: number, skew: number): void => { const x0 = far(z + skew) - 8, x1 = bank(z) + 8, cx = (x0 + x1) / 2, cz = z + skew / 2, long = hypot(x1 - x0, skew), ry = Math.atan2(skew, x1 - x0), n = Math.round(long / 30); m.at(cx, 0, cz, ry).coat('plain', 0xbdb8aa).box(0, 9, 0, long, 1.8, w).box(0, 10.8, -w / 2 + 0.5, long, 1.2, 0.8).box(0, 10.8, w / 2 - 0.5, long, 1.2, 0.8).coat('street', 0x77746c).box(0, 10.8, 0, long, 0.1, w - 2); for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * long; m.coat('stone', 0xb0ab9c).box(u, -5, 0, 4.4, 14, w - 1); for (const e of [-1, 1]) if (i < n) { let was: [number, number, number] | null = null; for (let j = 0; j <= 8; j++) { const t = j / 8, p: [number, number, number] = [u + 2 + t * (long / n - 4), 2 + 7 * sin(t * PI) ** 0.6, e * (w / 2 - 1)]; if (was) m.coat('plain', 0xbdb8aa).bar(was, p, 0.9, 4); was = p; } } } m.at(0, 0, 0, 0); this.wall(cx, cz, long / 2, w / 2, 8, 12, ry); for (let i = 1; i < n; i++) { const u = (i / n - 0.5) * long; this.wall(cx + u * cos(ry), cz - u * sin(ry), 2.4, w / 2, -5, 9, ry); } this.keep.push({ x: x0 - 20, z: z + skew, r: 34 }, { x: x1 + 20, z, r: 34 }); };
    one(96, 22, 60); one(-430, 18, 0); one(640, 20, 60); this.stand(m);
  }

  /** National Airport, across the river. */
  private airfield(): void {
    const x = far(1130) - 190, z = 1130, y = this.ground(x, z) + 0.2, m = new Mason(); m.coat('grass', 0x6a8040).box(x, y, z, 300, 0.3, 420).coat('street', 0x6c6b66).box(x + 50, y + 0.3, z, 34, 0.2, 410).at(x + 20, 0, z, 0.7).box(0, y + 0.3, 0, 26, 0.2, 330).at(0, 0, 0, 0).coat('plain', 0xe0ddd2); for (let i = -9; i <= 9; i++) m.box(x + 50, y + 0.55, z + i * 20, 0.8, 0.05, 9);
    m.coat('stone', 0xbab5a6).box(x - 100, y, z, 26, 13, 130, { bare: true }).coat('plain', 0xd2cec2).box(x - 100, y + 13, z, 27, 1, 131).coat('plain', 0xbab5a6).box(x - 100, y + 14, z, 12, 9, 12).coat('glow', 0x4f8f86).box(x - 100, y + 23, z, 11, 3.4, 11, { top: 1.12 }).coat('plain', 0xd2cec2).box(x - 100, y + 26.4, z, 14, 1, 14); this.wall(x - 100, z, 13, 65, y, y + 14); this.wall(x - 100, z, 7, 7, y, y + 28);
    m.coat('iron', 0x9a8a5a).cyl(x - 100, y + 27, z + 30, 0.4, 5, 5).box(x - 100, y + 32, z + 30, 10, 3, 1);
    for (let i = 0; i < 4; i++) { const px = x - 66, pz = z - 50 + i * 34; m.coat('metal', 0xd2d6d8).bar([px + 11, y + 3, pz], [px - 11, y + 3, pz], 1.5, 9, 0.7).box(px + 1, y + 2, pz, 4, 0.4, 30).box(px - 10, y + 3, pz, 2, 5, 0.4).box(px - 10, y + 3.6, pz, 2, 0.3, 11); for (const e of [-1, 1]) m.bar([px + 4, y + 2.6, pz + e * 5], [px, y + 2.6, pz + e * 5], 0.8, 7, 0.5); }
    this.keep.push({ x, z: z - 110, r: 180 }, { x, z: z + 110, r: 180 }); this.stand(m);
  }
}
