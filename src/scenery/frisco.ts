import * as THREE from 'three';
import { block, church, corner, rows, spire, works } from './blocks';
import { Coast } from './city';
import { FogBank } from './fog';
import { Mason, type Wall } from './mason';

/** San Francisco in December 1942. One comes in from the ocean: the Golden Gate is ahead, the city on the right, and the bay behind it. Inland, to the east, is -z. */

const { PI, cos, exp, hypot, sin } = Math;
const { smoothstep } = THREE.MathUtils;
const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
type P3 = [number, number, number];

/** The northern and eastern shore of the city, and the one across the strait. */
const city = (z: number): number => -70 + 26 * sin(z / 150) + 1150 * smoothstep(-z, 830, 1180) + 4300 * smoothstep(-z, 1150, 2500) + 900 * smoothstep(z, 1240, 1480) + 4500 * smoothstep(z, 1450, 2600);
const marin = (z: number): number => -905 - 560 * smoothstep(-z, -640, 260) - 480 * smoothstep(z, 960, 1700) + 22 * sin(z / 90);
export const GATE = { x: -500, z: 880, deck: 44, top: 168, main: 560 };
const HILLS: readonly (readonly [number, number, number, number])[] = [[30, -600, 46, 95], [250, -270, 62, 190], [430, -130, 40, 170], [980, 480, 175, 300], [700, 250, 85, 230], [150, 760, 44, 190], [640, 900, 60, 220], [1300, -300, 60, 260], [1500, 900, 110, 330], [-430, 130, 20, 52], [300, -1610, 52, 80], [-1180, 860, 190, 230], [-1420, 560, 210, 330], [-1250, 1250, 170, 280], [-1750, 100, 190, 380], [-2100, 900, 260, 500]];
const WHITE = 0xc9c2b2, ORANGE = 0xc04a2a;

export class Frisco extends Coast {
  readonly start = { at: V(-430, 128, 1690), to: V(-40, -10, -500) };
  readonly roof = 205;
  readonly fog: FogBank;

  constructor(rnd: () => number) {
    super(rnd);
    this.coasts([(z) => (city(z) < 5100 ? [city(z), 5200] : null), (z) => [-5200, marin(z)], (z) => (z < -2450 ? [-5200, 5200] : null)], [{ x: -430, z: 130, r: 68 }, { x: 300, z: -1610, r: 118 }, { x: 120, z: -1800, r: 130 }]);
    this.hills((x, z) => HILLS.reduce((n, [a, b, h, r]) => n + h * exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * (r * 0.62) ** 2)), z < -2600 ? 0 : 0), 70);
    this.lay({ color: 0x223a40 }, 0x6f6a5e);
    this.gate(); this.bayBridge(); this.ferry(); this.coit(); this.fineArts(); this.cityHall(); this.alcatraz(); this.wharves();
    this.parks([[780, 900, 120], [1010, 900, 120], [560, 905, 90], [150, 800, 130], [330, -60, 44], [980, 470, 190]], [], { grass: 0x4c5c30, thick: 0.6 });
    const down = (x: number, z: number): number => hypot(x - 270, (z + 620) * 0.9), T = [0xffffff, 0xffe2c4, 0xd6ecf2, 0xfff4cc, 0xe0f0d4, 0xffd2bc, 0xf6f0e4, 0xffffff];
    this.houses({
      lot: { w: 58, d: 36 }, gap: [14, 12], n: [70, 74], within: [2600, 2900], quay: 16, filler: 7, districts: [{ x: 80, z: -80, ry: 0 }, { x: 860, z: -560, ry: 0.72 }],
      kinds: [
        rows(58, 36, 10.5, ['plaster', 0xa89f92], { gable: 4.4, bays: true, deep: 12, tints: T, roof: 0x77706a }),
        rows(58, 36, 9, ['plaster', 0xb5ab9c], { bays: true, deep: 12, tints: T, trim: 0xd8d0c0, roof: 0x8a8378, stoop: 0x9a9284 }),
        block(58, 36, 19, ['plaster', 0xa9a093], { deep: 12, trim: WHITE, roof: 0x827b70, tints: T, open: true, shops: 0xffd9a0 }),
        block(58, 36, 32, ['stone', 0xa69c88], { deep: 10, trim: WHITE, roof: 0x827b70, tanks: 1, shops: 0xffd9a0 }),
        spire(58, 36, 26, [[40, 30, 42], [28, 22, 16]], ['deco', 0xb3a78f], { trim: WHITE }),
        spire(58, 36, 20, [[34, 28, 74], [24, 20, 14]], ['deco', 0xa89a84], { trim: WHITE, cap: 'lamp' }),
        works(58, 36, 11, ['plaster', 0x8d8574]),
        corner([0xb8ada0, 0xa39888, 0xc2b6a0, 0x9fa79e], 'plaster', 12),
        church(58, 36, 0xb9ae9c, 0x566a66, 12),
      ],
      pick: (x, z, r) => {
        const d = down(x, z), g = this.ground(x, z), shore = this.shore(x, z); if (x < -600 || z < -2400) return r < 0.03 && g < 20 ? 0 : -1;
        if (g > 74) return -1; if (r < 0.02) return 8;
        if (d < 190) return r < 0.36 ? 4 : r < 0.66 ? 5 : 3; if (d < 300) return r < 0.14 ? 4 : r < 0.5 ? 3 : 2;
        if (shore < 110 && z < 300) return r < 0.7 ? 6 : 2;
        return r < 0.52 ? 0 : r < 0.88 ? 1 : 2;
      },
    });
    // Cable cars, straight over the hill.
    this.fleet(new Mason().coat('plain', 0x7a2f26).box(0, 0.7, 0, 2.3, 1.1, 7).coat('lamp', 0xffd9a0).box(0, 1.8, 0, 2, 1, 5.6).coat('plain', 0xd8c8a0).box(0, 2.8, 0, 2.6, 0.35, 7.4), 14, 1240, [4.5, 0.5], (_i, s, t) => { const k = s < 620 ? s : 1240 - s, x = 60 + k, g = this.ground(x, -245), e = s < 620 ? 1 : -1; t.position.set(x, g + 0.2, -245 + e * 2); t.rotation.set(Math.atan2(this.ground(x + 3 * e, -245) - this.ground(x - 3 * e, -245), 6), -e * PI / 2, 0, 'YXZ'); });
    this.apron([[-260, 300], [-330, 60], [-250, -160], [-210, -380], [-160, -600], [-60, -860]].map(([x, z], i) => ({ x, z, y: 205 + 22 * sin(i * 2.1) })));
    this.fog = new FogBank((x, z) => this.shore(x, z), (x, z) => this.ground(x, z), 46); this.root.add(this.fog.root);
    this.seal();
    for (const [x, z] of [[40, 900], [120, 250], [60, -700], [520, -300], [-900, 980]]) this.lamps.push({ at: V(x, this.ground(x, z) + 3, z), dir: V(0, 1, 0), seed: rnd() * 9 });
  }
  /** Green hills across the strait, and streets in the city. */
  protected cover(x: number, z: number): readonly [Wall, number] { const g = this.ground(x, z); return x < -600 || z < -2400 ? ['grass', g > 120 ? 0x6b6238 : 0x5d6436] : g > 74 || (x < -360 && x > -500) ? ['grass', 0x5a6234] : z < -1400 ? ['grass', 0x55603a] : z > 1180 ? ['grass', 0xa89668] : ['street', 0x6d6a64]; }

  private gate(): void {
    const m = new Mason(), { x, z, deck, top, main } = GATE;
    this.suspension(m, { x, z, ry: 0, main, side: 130, deck, top, wide: 21, iron: ORANGE });
    // The old brick fort under the southern end.
    m.coat('brick', 0x8a5a44).box(-118, 0, z + 8, 34, 16, 46).coat('plain', 0x9c6a50).box(-118, 16, z + 8, 36, 1.4, 48); this.wall(-118, z + 8, 17, 23, 0, 17);
    for (const e of [-1, 1]) this.keep.push({ x: x + e * 430, z, r: 56 });
    this.sight('gate', 'THE GOLDEN GATE', m, V(x, 70, z), 210, 24, 0);
  }

  private bayBridge(): void {
    const m = new Mason(), x = 300, z = -1190; this.suspension(m, { x, z, ry: PI / 2, main: 400, side: 110, deck: 40, top: 112, wide: 20, iron: 0x8b979c });
    this.keep.push({ x, z: -850, r: 50 });
    this.sight('bay', 'THE BAY BRIDGE', m, V(x, 50, z), 150, 12, 0);
  }

  private ferry(): void {
    const z = -800, x = city(z) + 44, m = new Mason(), W = 0xbab09c;
    m.coat('stone', W).box(x, 0, z, 30, 17, 150, { bare: true }).coat('slate', 0x77503c).gable(x, 17, z, 150, 5, 30, ['stone', W], PI / 2).coat('plain', W).box(x, 16, z, 31.4, 1.3, 151.4);
    m.coat('stone', W).box(x + 2, 17, z, 12, 32, 12); for (let i = 0; i < 4; i++) { const t = i * PI / 2, nx = sin(t), nz = cos(t), p = (u: number, y: number): P3 => [x + 2 + nx * 6.1 + nz * u * 4.4, 41 + y * 4.4, z + nz * 6.1 - nx * u * 4.4]; m.coat('dial', 0xffffff).quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), [[-1.1, -1.1], [1.1, -1.1], [1.1, 1.1], [-1.1, 1.1]]); }
    m.coat('plain', W).box(x + 2, 49, z, 14, 1.4, 14).box(x + 2, 50, z, 9, 9, 9).box(x + 2, 59, z, 10, 1, 10).cyl(x + 2, 60, z, 3.4, 7, 10).coat('lead', 0x7d8f8c).dome(x + 2, 67, z, 3.4, 4, 10).coat('wood', 0x8a6b45).cyl(x + 2, 71, z, 0.25, 9, 5);
    this.wall(x, z, 15, 75, 0, 21); this.wall(x + 2, z, 6.5, 6.5, 0, 72);
    this.sight('ferry', 'FERRY BUILDING', m, V(x, 24, z), 60, 12, 84);
  }

  private coit(): void {
    const x = 30, z = -600, y = this.ground(x, z) - 0.5, m = new Mason(), W = 0xcfc7b4;
    m.coat('street', 0x8a8474).cyl(x, y, z, 26, 1.4, 24).coat('plain', W).cyl(x, y, z, 9, 9, 20).cyl(x, y + 9, z, 6.4, 46, 20, 6); for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2; m.cyl(x + sin(a) * 6.2, y + 9, z + cos(a) * 6.2, 0.6, 46, 5); }
    m.cyl(x, y + 55, z, 6.8, 9, 20).coat('lamp', 0xffdba0); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; m.box(x + sin(a) * 6.7, y + 57, z + cos(a) * 6.7, 1.5, 5, 0.6, { ry: a }); } m.coat('plain', W).cyl(x, y + 64, z, 5.4, 3, 20);
    this.wall(x, z, 7, 0, y, y + 67); this.wall(x, z, 9.4, 0, y, y + 9);
    this.sight('coit', 'COIT TOWER', m, V(x, y + 34, z), 30, 10, 46);
  }

  private fineArts(): void {
    const x = 78, z = 430, m = new Mason(), W = 0xb78e62, y = this.ground(x, z);
    m.coat('metal', 0x46606a).cyl(x - 46, y + 0.2, z, 42, 0.3, 30).coat('street', 0x8f846c).cyl(x + 14, y, z, 34, 0.8, 26);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + PI / 8, px = x + 10 + sin(a) * 17, pz = z + cos(a) * 17; m.coat('plain', W).box(px, y, pz, 6.4, 27, 6.4, { ry: a }); for (const e of [-1, 1]) m.cyl(px + cos(a) * e * 4.6 + sin(a) * 3, y, pz - sin(a) * e * 4.6 + cos(a) * 3, 1.1, 23, 9); this.wall(px, pz, 4.4, 0, y, y + 30); }
    m.turned(x + 10, y + 26, z, [[21, 0], [23, 1], [23, 4], [20, 5], [20, 10], [17, 11]], 8).coat('lead', 0xc98a52).dome(x + 10, y + 36, z, 18, 15, 24);
    this.wall(x + 10, z, 21, 0, y + 26, y + 46);
    for (let i = 0; i <= 14; i++) { const a = PI * 0.12 + (i / 14) * PI * 0.76, q = 58, px = x + 2 + sin(a) * q, pz = z - cos(a) * q; m.coat('plain', W).cyl(px, y, pz, 1.3, 16, 9).box(px, y + 16, pz, 9.4, 3, 4.4, { ry: -a + PI / 2 }); if (i % 2) this.wall(px, pz, 2.6, 0, y, y + 19); }
    this.sight('arts', 'PALACE OF FINE ARTS', m, V(x, y + 22, z), 62, 12, 88);
  }

  private cityHall(): void {
    const x = 470, z = 30, y = this.ground(x, z) - 1, m = new Mason(), W = 0xb9b2a2;
    m.coat('stone', 0x6d6659).box(x, y - 12, z, 70, 12.5, 116).coat('stone', W).box(x, y, z, 66, 22, 112, { bare: true }).coat('plain', W).box(x, y + 21, z, 68, 1.6, 114).coat('slate', 0x55595c).box(x, y + 22.6, z, 60, 3, 106, { top: 0.9 });
    for (const e of [-1, 1]) this.columns(m, x + e * 34.4, z - 30, x + e * 34.4, z + 30, 12, y + 5, 15, 1.1);
    m.coat('plain', W).box(x, y + 24, z, 34, 8, 34).cyl(x, y + 32, z, 14, 16, 28); this.columns(m, x, z, x, z, 1, y, 1, 0.1); for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2; m.cyl(x + sin(a) * 15.4, y + 32, z + cos(a) * 15.4, 0.8, 13, 7); }
    m.turned(x, y + 45, z, [[17, 0], [17, 1.4], [14, 1.6], [14, 5]], 28).coat('lead', 0x4f6a72).dome(x, y + 50, z, 14, 20, 28).coat('plain', 0xe0b048); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; let was: P3 | null = null; for (let j = 0; j <= 6; j++) { const t = (j / 6) * PI / 2, p: P3 = [x + sin(a) * 14.2 * cos(t), y + 50 + 20.2 * sin(t), z + cos(a) * 14.2 * cos(t)]; if (was) m.bar(was, p, 0.35, 4); was = p; } } m.cyl(x, y + 70, z, 2.8, 8, 12).cyl(x, y + 78, z, 2.6, 9, 10, 0.1);
    this.wall(x, z, 33, 56, y - 12, y + 25); this.wall(x, z, 17, 17, y, y + 34); this.wall(x, z, 16, 0, y + 30, y + 58); this.wall(x, z, 8, 0, y + 58, y + 86);
    this.sight('hall', 'CITY HALL', m, V(x, y + 34, z), 70, 12, 84);
  }

  private alcatraz(): void {
    const x = -430, z = 130, y = this.ground(x, z) - 1, m = new Mason();
    m.coat('plaster', 0xa59c88).box(x, y - 8, z, 26, 20, 70).coat('plain', 0xb0a792).box(x, y + 12, z, 27, 1, 71).coat('plaster', 0x9a917e).box(x + 4, 4, z + 50, 34, 12, 14).coat('plain', 0xc4bca8).cyl(x + 2, y - 6, z - 46, 2.6, 27, 10, 2).coat('lamp', 0xffe7b0).cyl(x + 2, y + 21, z - 46, 1.8, 2.6, 10).coat('plain', 0x3a4144).cyl(x + 2, y + 23.6, z - 46, 2.2, 1.6, 10, 0.2).coat('iron', 0x8d8678);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.bar([x + 26 + a * 2, 2, z + 30 + b * 2], [x + 26 + a * 1.4, 24, z + 30 + b * 1.4], 0.4, 4); m.coat('iron', 0xa59c88).cyl(x + 26, 24, z + 30, 4.4, 6, 12).coat('slate', 0x55595c).cyl(x + 26, 30, z + 30, 4.8, 2, 12, 0.2);
    this.wall(x, z, 13, 35, 0, y + 13); this.wall(x + 2, z - 46, 2.8, 0, 0, y + 25); this.wall(x + 26, z + 30, 5, 0, 0, 32); this.wall(x + 4, z + 50, 17, 7, 0, 16);
    this.sight('rock', 'ALCATRAZ', m, V(x, y + 6, z), 50, 8, 70);
  }

  private wharves(): void {
    const m = new Mason(); for (let z = -120; z > -760; z -= 58) { const x = city(z) - 40; m.coat('wood', 0x54463a).box(x, -4, z, 84, 5, 20).coat('plaster', 0xb0a794).box(x, 1, z, 76, 8, 16).coat('slate', 0x5a564e).gable(x, 9, z, 76, 3.4, 16, ['plaster', 0xb0a794]); this.wall(x, z, 42, 10, -4, 12); }
    for (const [x, z, h] of [[700, -980, 52], [730, -1000, 58], [120, 180, 40]] as const) this.chimney(m, x, z, h); this.stand(m);
    for (const [x, z, r, h] of [[200, 170, 20, 34], [250, 190, 18, 30], [820, -900, 24, 42], [880, -930, 22, 38], [560, -760, 18, 32]] as const) this.gasholder(x, z, r, h);
  }
}
