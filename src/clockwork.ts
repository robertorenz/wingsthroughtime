import * as THREE from 'three';
import { Inside, finishGate, floorPlan, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { BELL, Clock, GATE, GATE_X, ROOF, TWELVE, type Zone } from './scenery/clock';
import type { Step } from './scenery/route';
import { indoor } from './scenery/surfaces';
import { Works, title } from './scenery/works';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** The Great Clock: in through the winding hole, and out at the top, if one can before it strikes twelve. */

const { lerp, damp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
/** How light it is where no lamp shines. */
const DIM: Partial<Record<Zone, number>> = { spring: 0.1, eye: 0.14, train: 0.13, escape: 0.13, engine: 0.11, shaft: 0.11, carillon: 0.12, belfry: 0.12 };
const TICKS: readonly string[] = ['dial', 'train', 'escape', 'pendulum', 'landing', 'loft'];
/** Frère Jacques, from the bells and from the music box: notes above middle C, and how many beats each. */
const TUNE: [number, number][] = [[0, 2], [2, 2], [4, 2], [0, 2], [0, 2], [2, 2], [4, 2], [0, 2], [4, 2], [5, 2], [7, 4], [4, 2], [5, 2], [7, 4], [7, 1], [9, 1], [7, 1], [5, 1], [4, 2], [0, 2], [7, 1], [9, 1], [7, 1], [5, 1], [4, 2], [0, 2], [0, 2], [-5, 2], [0, 4], [0, 2], [-5, 2], [0, 4]];

export class Ticking extends Inside<Clock, Works> {
  protected readonly sign = '🗝️';
  protected readonly mends = ['landing', 'loft'];
  readonly sight = 4200;
  protected readonly storey = 46;
  private time = 0;
  private plain = 0.2;
  private nextTick = 1; private odd = false;
  private strokes = 0; private warned = false;
  private note = 0; private nextNote = 0; private nextCall = 0;
  private puffed = 0; private blew = new Set<number>();
  /** What the bell does to whoever is near it. */
  private shove = V();

  constructor(world: World, seed: string) {
    const rock = new Clock();
    super(world, rock, new Works(rock, seeded(seed)));
    this.lid = 800;
    indoor.uPower.value = 1;
    indoor.uSky.value.setRGB(0.07, 0.1, 0.15);
    const gate = finishGate(26);
    gate.position.set(GATE_X, ROOF, -GATE);
    gate.updateMatrix();
    this.scene.root.add(gate);
    rock.stir(0, 0, world.at);
  }

  protected title(zone: string): string { return title(zone); }
  protected warn(zone: string): string | undefined { return { square: '🕛 THE GREAT CLOCK: IN BY THE WINDING HOLE', train: '⚙️ THE GOING TRAIN: THROUGH THE WHEELS', pendulum: '⚠ THE PENDULUMS: PICK YOUR MOMENT', spring: '🌀 THE MAINSPRING: ROUND AND ROUND', engine: '♨️ THE WINDING ENGINE: MIND THE STEAM', shaft: '⚠ THE WEIGHTS: TWICE ROUND AND UP', belfry: '🔔 THE GREAT BELL' }[zone]; }
  protected fork(way: string): string { return way === 'going' ? 'FORK! LEFT: THE CARILLON, MORE KEYS · RIGHT: THE MUSIC BOX' : 'FORK! LEFT: THE CUCKOOS, MORE KEYS · RIGHT: THE PARADE'; }
  gauge(): { label: string; share: number; value: string } {
    const left = Math.max(0, Math.ceil(TWELVE - this.time));
    return { label: 'TWELVE', share: left / TWELVE, value: left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '12:00' };
  }

  /** Outside one may look round, but not fly off; near the dial there is less room to miss the hole. */
  protected astray(p: V3): boolean {
    const zone = this.step.zone;
    return (zone === 'square' || zone === 'out') && this.bring(p, zone === 'out' ? 200 : Math.min(190, 60 + Math.max(0, p.z) * 0.6), zone === 'out' ? null : V(p.x * 0.4, 130, Math.max(300, p.z)), '⟲ THE CLOCK IS THE OTHER WAY');
  }
  protected water(): void { /* they keep it dry */ }

  /** Move it, if there is room. */
  private nudge(p: V3, x: number, y: number, z: number): void { if (this.rock.at(p.x + x, p.y + y, p.z + z) < -6.5) p.set(p.x + x, p.y + y, p.z + z); }

  protected stir(dt: number, p: V3): void {
    const { world: w, rock } = this, zone = this.step.zone, left = TWELVE - this.time;
    this.time += dt;
    rock.stir(this.time, dt, p);
    if (this.done) return;
    if (this.time > this.nextTick) { this.nextTick += 1; this.odd = !this.odd; if (TICKS.includes(zone)) w.sound('tick', this.odd ? 3 : 0); }
    if (!this.warned && left < 60) { this.warned = true; w.say('🕛 ONE MINUTE TO TWELVE'); }
    // Twelve strokes. They go right through one up there, and through the floor further down.
    if (left < 0 && this.strokes < 12 && -left > this.strokes * 2.7) {
      if (!this.strokes++) w.say('🔔 TWELVE O’CLOCK!');
      w.sound('bell', zone === 'belfry' || zone === 'out' ? 9 : 3);
      this.scene.strike();
      const d = p.clone().sub(V(BELL.x, BELL.mouth, -BELL.s)), far = d.length();
      if (far < 320) this.shove.copy(d.multiplyScalar(1 / far)).multiplyScalar(26 * (1 - far / 320));
    }
    this.shove.multiplyScalar(Math.exp(-2.4 * dt));
    if (this.shove.lengthSq() > 0.1) this.nudge(p, this.shove.x * dt, this.shove.y * dt, this.shove.z * dt);
    // The bells play, and so does the box.
    if ((zone === 'carillon' || zone === 'music') && this.time > this.nextNote) { const [n, beats] = TUNE[this.note++ % TUNE.length]; this.nextNote = Math.max(this.nextNote, this.time - 0.1) + beats * (zone === 'music' ? 0.17 : 0.24); w.sound(zone === 'music' ? 'box' : 'ding', n + 12); }
    if (zone === 'cuckoo' && this.time > this.nextCall) { this.nextCall = this.time + 1.9; w.sound('cuckoo', 0); }
    this.steam(dt, p);
  }

  /** Each whistle blows for a while and then rests; its steam lifts whoever is over it. */
  private steam(dt: number, p: V3): void {
    const { world: w, rock } = this, beat = Math.floor(this.time * 22);
    for (const [i, v] of rock.vents.entries()) {
      const far = Math.hypot(v.at.x - p.x, v.at.z - p.z);
      if (far > 260) continue;
      const u = (this.time + i * 1.9) % 5.4, on = u < 2.3;
      if (!on) { this.blew.delete(i); continue; }
      if (!this.blew.has(i)) { this.blew.add(i); w.sound('whistle', i * 2); }
      if (beat !== this.puffed) w.puff(v.at.clone(), 0xe9e4da, 5, 1.5, V((Math.random() - 0.5) * 7, 52, (Math.random() - 0.5) * 7));
      if (far < 15 && p.y > v.at.y && p.y < v.at.y + 120) this.nudge(p, 0, dt * 20 * (1 - far / 22), 0);
    }
    this.puffed = beat;
  }

  protected air(dt: number, p: V3): void {
    const out = this.rock.hull(p.x, p.y, p.z) > -2;
    this.open = damp(this.open, out ? 1 : 0, 3.5, dt);
    this.plain = damp(this.plain, DIM[this.step.zone as Zone] ?? 0.18, 2, dt);
    indoor.uOpen.value = this.open;
    indoor.uRoom.value.setRGB(this.plain, this.plain * 0.9, this.plain * 0.76);
    indoor.uAir.value.setHex(0x3a2a1a).multiplyScalar(0.35 + this.plain * 2.4).lerp(C.setHex(0x1a2c40), this.open);
    indoor.uThick.value = lerp(0.0011, 0.00042, this.open);
  }

  mood(): Mood {
    const k = smoothstep(this.open, 0.05, 0.75), g = this.glow, a = this.plain;
    return {
      top: 0x050b18, mid: 0x12263f, hor: 0x4a5560, haze: C.setHex(0x2e2216).lerp(C2.setHex(0x1a2c40), k).getHex(), near: lerp(120, 300, k), far: lerp(1300, 3600, k),
      sun: 0.25 + 0.55 * k, sunColor: 0xd8e2f2, hemi: 1.15, above: C.setRGB(0.3 + a + g.r * 0.5, 0.28 + a + g.g * 0.5, 0.25 + a * 0.8 + g.b * 0.5).getHex(), below: C.setRGB(0.14 + a * 0.7 + g.r * 0.3, 0.12 + a * 0.6 + g.g * 0.3, 0.1 + a * 0.5 + g.b * 0.3).getHex(),
      night: 0.6, rain: 0, glow: 0, clouds: false, clear: true,
    };
  }

  protected plan(c: CanvasRenderingContext2D, k: number, near: (s: Step) => boolean): void { floorPlan(c, k, near, this.rock, this.world.at, this.step.q); }
}
const C = new THREE.Color(), C2 = new THREE.Color();

/** The level as one of the strange ones. */
export const clock = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'keys', (w) => new Ticking(w, 'the great clock'));
