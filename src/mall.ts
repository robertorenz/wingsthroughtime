import * as THREE from 'three';
import { Inside, finishGate, floorPlan, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { GATE, GATE_X, Mall, type Zone } from './scenery/mall';
import type { Step } from './scenery/route';
import { Stores, title } from './scenery/stores';
import { indoor } from './scenery/surfaces';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** The Giant Mall: in at the front doors and out through the garage before everything is locked up. */

const { lerp, damp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
/** Seconds until the mall closes. Nobody is thrown out: only the lights go down. */
const CLOSES = 300;
/** How light it is where no lamp shines; elsewhere it is as in any shop. */
const DIM: Partial<Record<Zone, number>> = { arcade: 0.07, cinema: 0.06, garage: 0.12, dock: 0.13, volts: 0.13, books: 0.14 };

export class Shopping extends Inside<Mall, Stores> {
  protected readonly sign = '🛍️';
  protected readonly mends = ['food', 'play'];
  readonly sight = 3600;
  protected readonly storey = 40;
  private time = 0;
  private calls = 0;
  private nextJet = 0;
  private plain = 0.2;

  constructor(world: World, seed: string) {
    const rock = new Mall();
    super(world, rock, new Stores(rock, seeded(seed)));
    this.lid = 400;
    indoor.uPower.value = 1;
    indoor.uSky.value.setRGB(0.13, 0.17, 0.22);
    const gate = finishGate(24);
    gate.position.set(GATE_X, 0, -GATE);
    gate.updateMatrix();
    this.scene.root.add(gate);
    rock.stir(0, 0, world.at);
  }

  protected title(zone: string): string { return title(zone); }
  protected warn(zone: string): string | undefined { return { entry: '🛍️ THE GIANT MALL: WE CLOSE IN FIVE MINUTES', tower: '⚠ THE CLOCK TOWER: TWICE ROUND AND UP', garage: '⚠ THE GARAGE: MIND THE PILLARS' }[zone]; }
  protected fork(way: string): string { return way === 'main' ? 'FORK! LEFT: CHAPTER & VERSE, BOOKS · RIGHT: VOLT CITY, ELECTRONICS' : 'FORK! LEFT: PIXEL PALACE, MORE BAGS · RIGHT: THE ICE RINK'; }
  gauge(): { label: string; share: number; value: string } {
    const left = Math.max(0, Math.ceil(CLOSES - this.time));
    return { label: 'CLOSES', share: left / CLOSES, value: left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'CLOSED' };
  }

  /** In the open there is nothing to keep one near the mall; close to its front there is less room to miss the doors. */
  protected astray(p: V3): boolean {
    const zone = this.step.zone;
    return (zone === 'lot' || zone === 'out' || zone === 'entry') && this.bring(p, zone === 'out' ? 190 : Math.min(190, 60 + Math.max(0, p.z) * 0.6), zone === 'out' ? null : V(p.x * 0.5, 70, Math.max(300, p.z)), '⟲ THE MALL IS THE OTHER WAY');
  }

  protected water(): void { /* only in the fountain */ }

  protected stir(dt: number, p: V3): void {
    const { world: w } = this;
    this.time += dt;
    this.rock.stir(this.time, dt, p);
    const left = CLOSES - this.time, calls: [number, string][] = [[120, '🛍️ THE MALL CLOSES IN TWO MINUTES'], [60, '🛍️ ONE MINUTE, AND PLEASE TAKE YOUR BAGS'], [0, '🛍️ WE ARE CLOSED. THE WAY OUT IS STILL OPEN']];
    if (!this.done && this.calls < calls.length && left < calls[this.calls][0]) w.say(calls[this.calls++][1]);
    indoor.uPower.value = damp(indoor.uPower.value, left > 0 ? 1 : 0.5, 1.5, dt);
    // The fountain on Main Street.
    if (this.step.zone === 'main' && p.z > -320 && w.now() > this.nextJet) {
      this.nextJet = w.now() + 70;
      for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; w.puff(V(Math.cos(a) * 20, 18, -140 + Math.sin(a) * 20), 0xd9f2f4, 1.3, 0.9, V(-Math.cos(a) * 7, 4, -Math.sin(a) * 7)); }
    }
  }

  protected air(dt: number, p: V3): void {
    const out = this.rock.hull(p.x, p.y, p.z) > -2, near = this.step.zone === 'entry' ? 0.35 : 0;
    this.open = damp(this.open, out ? 1 : near, 3.5, dt);
    this.plain = damp(this.plain, DIM[this.step.zone as Zone] ?? 0.24, 2, dt);
    indoor.uOpen.value = this.open;
    indoor.uRoom.value.setRGB(this.plain, this.plain * 0.94, this.plain * 0.84);
    indoor.uAir.value.setHex(0x40382e).multiplyScalar(0.35 + this.plain * 2.7).lerp(C.setHex(0x52606a), this.open);
    indoor.uThick.value = lerp(0.00085, 0.00046, this.open);
  }

  mood(): Mood {
    const k = smoothstep(this.open, 0.05, 0.75), g = this.glow, a = this.plain, mix = (p: number, q: number, t: number): number => C.setHex(p).lerp(C2.setHex(q), t).getHex();
    return {
      top: 0x0d2138, mid: 0x2b566e, hor: 0xe0a266, haze: mix(0x40382e, 0x52606a, k), near: lerp(120, 300, k), far: lerp(1300, 2800, k),
      sun: 0.25 + 0.5 * k, sunColor: 0xffd2a0, hemi: 1.15, above: C.setRGB(0.3 + a + g.r * 0.5, 0.29 + a + g.g * 0.5, 0.27 + a * 0.9 + g.b * 0.5).getHex(), below: C.setRGB(0.14 + a * 0.7 + g.r * 0.3, 0.13 + a * 0.7 + g.g * 0.3, 0.12 + a * 0.6 + g.b * 0.3).getHex(),
      night: 0.35, rain: 0, glow: 0, clouds: false, clear: true,
    };
  }

  /** The floor plan: the rooms at this height, and the way through them. */
  protected plan(c: CanvasRenderingContext2D, k: number, near: (s: Step) => boolean): void { floorPlan(c, k, near, this.rock, this.world.at, this.step.q); }
}

const C = new THREE.Color(), C2 = new THREE.Color();

/** The level as one of the strange ones. */
export const mall = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'bags', (w) => new Shopping(w, 'the giant mall'));
