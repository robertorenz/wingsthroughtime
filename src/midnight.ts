import * as THREE from 'three';
import { HALF, Inside, SPEED, finishGate, floorPlan, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { Fair, GATE, type Zone } from './scenery/fair';
import { Fairground, title } from './scenery/fairground';
import { indoor } from './scenery/surfaces';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** The Midnight Fair: everybody has gone home, and the rides start by themselves. Ten tickets win a prize. */

const { lerp, damp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const PRIZE = 10;
const DIM: Partial<Record<Zone, number>> = { ghosts: 0.1, web: 0.11, axes: 0.1, love: 0.17, circus: 0.2, pinball: 0.16 };
const PAPER = [0xc8322b, 0xf0b040, 0x1f8a8c, 0xf6e7c8, 0x6fb4d8];
type Tune = { voice: 'organ' | 'box'; beat: number; notes: [number, number][] };
/** Joplin's Entertainer for the midway and the carousel, Für Elise in the tunnel, and a run down the scale for the clowns; notes above middle C, and how many beats each. */
const RAG: Tune = { voice: 'organ', beat: 0.15, notes: [[2, 1], [3, 1], [4, 1], [12, 2], [4, 1], [12, 2], [4, 1], [12, 5], [12, 1], [14, 1], [15, 1], [16, 1], [12, 1], [14, 1], [16, 2], [11, 1], [14, 2], [12, 6]] };
const ELISE: Tune = { voice: 'box', beat: 0.2, notes: [[16, 1], [15, 1], [16, 1], [15, 1], [16, 1], [11, 1], [14, 1], [12, 1], [9, 3], [0, 1], [4, 1], [9, 1], [11, 3], [4, 1], [8, 1], [11, 1], [12, 3], [4, 1], [16, 1], [15, 1], [16, 1], [15, 1], [16, 1], [11, 1], [14, 1], [12, 1], [9, 3], [0, 1], [4, 1], [9, 1], [11, 3], [4, 1], [12, 1], [11, 1], [9, 5]] };
const CLOWNS: Tune = { voice: 'organ', beat: 0.11, notes: [[19, 2], [18, 1], [17, 1], [16, 2], [15, 1], [14, 1], [12, 2], [16, 2], [19, 4], [17, 2], [16, 1], [15, 1], [14, 2], [13, 1], [12, 1], [11, 2], [14, 2], [12, 4]] };
const TUNES: Partial<Record<Zone, Tune>> = { midway: RAG, carousel: RAG, love: ELISE, circus: CLOWNS };

export class Midnight extends Inside<Fair, Fairground> {
  protected readonly sign = '🎟️';
  protected readonly mends = ['carousel', 'shore'];
  readonly sight = 9000;
  private time = 0;
  private plain = 0.2;
  private have = 0; private popped = 0;
  private note = 0; private nextNote = 0; private tune: Tune | null = null;
  private nextShell = 2.5; private nextScare = 0; private nextClack = 0; private nextKick = 0; private nextWhee = 0;
  private finale = 0;
  /** What a bumper or a fountain does to one. */
  private shove = V();

  constructor(world: World, seed: string) {
    const rock = new Fair();
    super(world, rock, new Fairground(rock, seeded(seed)));
    this.lid = 420;
    indoor.uPower.value = 1;
    const gate = finishGate(36);
    gate.position.set(0, 0, -GATE);
    gate.updateMatrix();
    this.scene.root.add(gate);
    this.scene.heard = (far) => { if (this.open > 0.5 && far < 2200) world.sound('crackle', Math.max(0.15, 1 - far / 2200)); };
    rock.stir(0, 0, world.at);
  }

  protected title(zone: string): string { return title(zone); }
  protected warn(zone: string): string | undefined {
    return { gates: '🎪 THE MIDNIGHT FAIR: 10 TICKETS WIN A PRIZE', midway: '🎈 THE MIDWAY: POP THE BALLOONS', coaster: '🎢 THE COMET: THROUGH THE CORKSCREW', wheel: '🎡 THE BIG WHEEL: BETWEEN THE SPOKES', ghosts: '👻 THE GHOST TRAIN', web: '🕷️ MIND THE SPIDERS', axes: '⚠ THE HALL OF AXES: PICK YOUR MOMENT', love: '💘 THE TUNNEL OF LOVE: THROUGH THE HEARTS', circus: '🔥 THE BIG TOP: THROUGH THE HOOPS OF FIRE', pinball: '🪩 PINBALL: BUMPERS KICK, BALLS HURT', shore: '🏴‍☠️ UNDER THE SHIP', lake: '🎆 THE LAKE: THE GREAT FINALE' }[zone];
  }
  protected fork(way: string): string { return way === 'grounds' ? 'FORK! LEFT: THE GHOST TRAIN · RIGHT: THE TUNNEL OF LOVE, MORE TICKETS' : 'FORK! LEFT: THE BIG TOP, MORE TICKETS · RIGHT: PINBALL'; }
  gauge(): { label: string; share: number; value: string } { const n = this.have % PRIZE; return { label: 'PRIZE', share: n / PRIZE, value: `${n}/${PRIZE}` }; }

  /** Out of doors one may look round, but not go home. */
  protected astray(p: V3): boolean { return this.rock.hull(p.x, p.y, p.z) > 0 && this.bring(p, 170, null, '⟲ THE FAIR IS THIS WAY'); }

  private nudge(p: V3, x: number, y: number, z: number): void { if (this.rock.at(p.x + x, p.y + y, p.z + z) < -5.5) p.set(p.x + x, p.y + y, p.z + z); }
  private paper(at: V3, n: number, wide = 14): void { for (let i = 0; i < n; i++) this.world.puff(at.clone(), PAPER[i % PAPER.length], 1.1, 0.9, V((Math.random() - 0.5) * 2 * wide, (Math.random() - 0.2) * wide, (Math.random() - 0.5) * 2 * wide).addScaledVector(this.fwd, this.speed * 0.7)); }

  /** There is no water to fall into in there; but before anything else is touched, the bumpers are. */
  protected water(p: V3): void {
    if (this.step.zone !== 'pinball') return;
    for (const b of this.rock.bumpers) {
      const dx = p.x - b.x, dz = p.z + b.s, d = Math.hypot(dx, dz) || 1;
      if (d > b.r + HALF + 0.6 || p.y > b.h + 2) continue;
      const nx = dx / d, nz = dz / d, into = Math.min(0, this.fwd.x * nx + this.fwd.z * nz);
      p.x = b.x + nx * (b.r + HALF + 0.8); p.z = -b.s + nz * (b.r + HALF + 0.8);
      const go = this.fwd.clone().add(V(nx, 0, nz).multiplyScalar(-into * 1.3 + 0.25)).add(V(0, 0, -0.55)).normalize();
      this.yaw = Math.atan2(-go.x, -go.z);
      this.point();
      this.shove.set(nx, 0, nz).multiplyScalar(34);
      this.speed = SPEED.fast;
      if (this.time < this.nextKick) continue;
      this.nextKick = this.time + 0.25;
      this.world.sound('ding', [12, 16, 19, 24][Math.floor(Math.random() * 4)]);
      this.paper(V(b.x + nx * b.r, p.y, -b.s + nz * b.r), 10, 20);
    }
  }

  protected stir(dt: number, p: V3): void {
    const { world: w, rock } = this, zone = this.step.zone as Zone;
    this.time += dt;
    rock.clock = this.time;
    rock.stir(this.time, dt, p);
    this.shove.multiplyScalar(Math.exp(-4 * dt));
    if (this.shove.lengthSq() > 0.1) this.nudge(p, this.shove.x * dt, this.shove.y * dt, this.shove.z * dt);
    for (const j of rock.jets) { const far = Math.hypot(j.at.x - p.x, j.at.z - p.z), h = rock.leap(j, this.time); if (far < 15 && p.y < h) { this.nudge(p, 0, dt * 30 * (1 - far / 20), 0); if (Math.random() < dt * 30) w.puff(p.clone(), 0xcfe6ee, 1.2, 0.5, V((Math.random() - 0.5) * 20, 14, (Math.random() - 0.5) * 20).addScaledVector(this.fwd, this.speed * 0.6)); } }
    this.burst(p);
    this.show(p, zone);
    if (this.done) return;
    this.win(p);
    this.play(zone);
    // Somebody is always screaming on a roller coaster.
    if (zone === 'coaster' && this.time > this.nextClack) { this.nextClack = this.time + 0.16; w.sound('clack', 0); }
    if (this.time > this.nextWhee) for (const m of rock.movers) if (m.pose && m.size > 700 && M.setFromMatrixPosition(m.now).distanceToSquared(p) < 75 * 75) { this.nextWhee = this.time + 5; w.sound('whee', 0); break; }
    if ((zone === 'ghosts' || zone === 'web') && this.time > this.nextScare) { this.nextScare = this.time + 3.6 + Math.random() * 2; w.sound('ghost', Math.floor(Math.random() * 5)); }
  }

  /** Balloons do not hurt. */
  private burst(p: V3): void {
    for (const b of this.rock.balloons) {
      if (b.popped || b.at.distanceToSquared(p) > (b.r + HALF + 0.5) ** 2) continue;
      b.popped = true;
      this.world.sound('pop', this.popped % 6);
      for (let i = 0; i < 8; i++) this.world.puff(b.at.clone(), b.color, 1.4, 0.5, V(Math.cos(i * 0.8) * 20, Math.sin(i * 0.8) * 20, 0).addScaledVector(this.fwd, this.speed * 0.6));
      if (++this.popped % 10 === 0) this.world.say(`🎈 ${this.popped} BALLOONS`);
    }
  }
  /** Ten tickets, one prize. */
  private win(p: V3): void {
    const have = this.scene.gems.reduce((n, g) => n + (g.taken ? 1 : 0), 0);
    if (have === this.have) return;
    const won = Math.floor(have / PRIZE) > Math.floor(this.have / PRIZE);
    this.have = have;
    if (!won) return;
    this.world.say(`🧸 ${have} TICKETS: A PRIZE!${this.world.mend() ? ' 🔧 ONE HIT MENDED' : ''}`);
    this.world.sound('jackpot', 0);
    this.paper(p, 26, 24);
  }
  private play(zone: Zone): void {
    const tune = TUNES[zone] ?? null;
    if (tune !== this.tune) { this.tune = tune; this.note = 0; this.nextNote = this.time + 0.6; }
    if (!tune || this.time < this.nextNote) return;
    const [n, beats] = tune.notes[this.note++ % tune.notes.length];
    this.nextNote = Math.max(this.nextNote, this.time - 0.1) + beats * tune.beat;
    this.world.sound(tune.voice, n);
  }
  /** Rockets: now and then over the roofs ahead, and all of them at once over the lake. */
  private show(p: V3, zone: Zone): void {
    if (this.time < this.nextShell || this.open < 0.5) return;
    const lake = zone === 'lake', r = Math.random, near = lake ? 330 : 620;
    this.nextShell = this.time + (this.done ? 0.34 : lake ? 0.75 : zone === 'shore' ? 1.8 : 4.2) * (0.7 + 0.6 * r());
    const side = (r() - 0.5) * (lake ? 2 : 1.6), ahead = near + r() * (lake ? 380 : 560);
    this.scene.launch(V(p.x + this.fwd.x * ahead + side * ahead * 0.62, (lake ? 135 : 190) + r() * (lake ? 120 : 190), p.z + this.fwd.z * ahead), this.done && this.finale < 2 ? 3 : undefined, undefined, lake ? 85 + r() * 65 : 110 + r() * 80);
    if (this.done) this.finale++;
    if (lake) this.world.sound('rocket', Math.floor(r() * 5));
  }

  protected air(dt: number, p: V3): void {
    const out = this.rock.hull(p.x, p.y, p.z) > -2, f = this.scene.flash;
    this.open = damp(this.open, out ? 1 : 0, 3.5, dt);
    this.plain = damp(this.plain, DIM[this.step.zone as Zone] ?? 0.18, 2, dt);
    indoor.uOpen.value = this.open;
    indoor.uRoom.value.setRGB(this.plain, this.plain * 0.92, this.plain * 0.82);
    indoor.uSky.value.setRGB(0.1 + f.r, 0.15 + f.g, 0.22 + f.b - Math.min(0.14, Math.max(0, f.r - f.b) * 0.5)); // red light on blue water would be mauve
    indoor.uAir.value.setHex(this.step.zone === 'love' ? 0x3a1a18 : 0x1c2226).multiplyScalar(0.4 + this.plain * 2).lerp(C.setHex(0x14283a), this.open);
    indoor.uThick.value = lerp(0.00125, 0.00034, this.open);
  }

  mood(): Mood {
    const k = smoothstep(this.open, 0.05, 0.75), g = this.glow, a = this.plain, f = this.scene.flash;
    return {
      top: 0x040a16, mid: 0x0f2440, hor: 0x3d5466, haze: C.setHex(0x1a1c1e).lerp(C2.setHex(0x14283a), k).getHex(), near: lerp(120, 500, k), far: lerp(1300, 6000, k),
      sun: 0.3 + 0.5 * k, sunColor: 0xd8e2f2, hemi: 1.2, above: C.setRGB(0.34 + a + g.r * 0.5 + f.r * k, 0.34 + a + g.g * 0.5 + f.g * k, 0.34 + a * 0.8 + g.b * 0.5 + f.b * k).getHex(), below: C.setRGB(0.16 + a * 0.7 + g.r * 0.4, 0.14 + a * 0.6 + g.g * 0.4, 0.12 + a * 0.5 + g.b * 0.4).getHex(),
      night: 0.75, rain: 0, glow: 0, clouds: false, clear: true,
    };
  }

  /** In the open the ways are on the map, and indoors the rooms. */
  protected plan(c: CanvasRenderingContext2D, k: number, near: (s: Inside['step']) => boolean): void { if (this.open > 0.5) super.plan(c, k, near); else floorPlan(c, k, near, this.rock, this.world.at, this.step.q); }
}
const C = new THREE.Color(), C2 = new THREE.Color(), M = V();

/** The level as one of the strange ones. */
export const fair = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'tickets', (w) => new Midnight(w, 'the midnight fair'));
