import * as THREE from 'three';
import { Inside, SPEED, finishGate, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { Blaze } from './scenery/blaze';
import { Furnace, GATE_Z, MID, NAMES, R, type Zone } from './scenery/furnace';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** Through the Sun: over it, down a sunspot, round the core and out at the back, before the aircraft melts. */

const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
/** Per cent of heat a second in each place at the usual speed (slower is cooler, but takes longer), and how much an ice crystal takes away. */
const HEAT: Record<Zone, number> = { space: 0.3, corona: 1.6, arches: 1.9, storm: 1.9, spot: -2.5, foam: 1.7, glow: 2, core: 2.4, comb: 2.2, river: 2.1, crust: 1.2, loops: 0.4, rocks: -3, out: -4 }, ICE = 4;

export class Burning extends Inside<Furnace, Blaze> {
  protected readonly sign = '❄️';
  protected readonly mends = ['spot', 'crust'];
  readonly sight = 12500;
  protected readonly bright = true;
  private time = 0;
  /** From 0 to 100: then something melts. */
  private heat = 12;
  private warned = false;

  constructor(world: World, seed: string) {
    const sun = new Furnace(), gem = world.gem;
    super(world, sun, new Blaze(sun, seeded(seed)));
    world.gem = () => { this.heat = Math.max(0, this.heat - ICE); gem(); };
    const gate = finishGate(26), way = sun.ahead(sun.steps[sun.ways[6].from], 1), at = sun.steps.slice(way.i).reduce((a, b) => (Math.abs(b.q - sun.length) < Math.abs(a.q - sun.length) ? b : a)).at;
    gate.position.set(at.x, at.y - 22, GATE_Z);
    gate.updateMatrix();
    this.scene.root.add(gate);
    sun.stir(0, world.at);
  }

  protected title(zone: string): string { return NAMES[zone as Zone]; }
  protected warn(zone: string): string | undefined { return { space: '☀️ THROUGH THE SUN: ICE KEEPS YOU COOL', corona: '⚠ THE CORONA: FLY UNDER THE ARCHES', storm: '⚠ THE FLARE STORM: A GLOW MEANS FIRE', spot: '⚠ THE SUNSPOT: STRAIGHT DOWN INTO IT', core: '⚠ THE CORE: FIFTEEN MILLION DEGREES', rocks: '⚠ ROCKS AHEAD' }[zone]; }
  protected fork(way: string): string { return way === 'approach' ? 'FORK! LEFT: THE FIRE ARCHES, MORE ICE · RIGHT: THE FLARE STORM' : 'ROUND THE CORE! LEFT: THE PILLARS, MORE ICE · RIGHT: THE BURSTS'; }
  gauge(): { label: string; share: number; value: string } { return { label: 'HEAT', share: this.heat / 100, value: `${Math.round(this.heat)}%` }; }

  /** In the open one can lose the way, and over the surface one can miss the spot. */
  protected astray(p: V3): boolean {
    const up = p.clone().sub(MID), h = up.length() - R;
    if (h < 5) return false;
    const { rock } = this, way = rock.ways[this.step.way], back = rock.steps[Math.max(way.from, this.step.i - 14)].at;
    return this.bring(p, this.step.zone === 'space' || this.step.zone === 'rocks' || this.step.zone === 'out' ? 230 : 190, h < 320 ? back.clone().addScaledVector(up.normalize(), 130) : null, '⟲ THE WAY IS BEHIND YOU');
  }

  protected water(): void { /* not here */ }

  protected stir(dt: number, p: V3): void {
    const { world: w } = this;
    this.time += dt;
    this.rock.stir(this.time, p);
    if (this.done) return;
    this.heat = clamp(this.heat + HEAT[this.step.zone as Zone] * (0.45 + (0.55 * this.speed) / SPEED.usual) * dt, 0, 100);
    if (this.heat > 78 && !this.warned) { this.warned = true; w.say('🔥 TOO HOT! FIND SOME ICE'); w.sound('screech', 0); }
    if (this.heat < 60) this.warned = false;
    if (this.heat >= 100 && w.hurt()) { this.heat = 55; w.say('🔥 SOMETHING HAS MELTED'); w.sound('miss', 0); }
  }

  protected air(dt: number, p: V3): void { this.open = damp(this.open, smoothstep(this.rock.alt(p), -40, 20), 3, dt); }

  mood(): Mood {
    const g = this.glow, near = clamp(g.r, 0, 1), k = this.open, c = C.setRGB(g.r, g.g, g.b).multiplyScalar(0.9);
    return {
      top: 0x010204, mid: 0x010204, hor: 0x010204, haze: C2.setRGB(0.75, 0.3, 0.08).multiplyScalar(1 - k * 0.8).getHex(), near: 300, far: 5000,
      sun: 0.5 * k, sunColor: 0xffd9b0, hemi: lerp(1.5, 2.3, near), below: c.getHex(), above: c.lerp(C2.setRGB(0.2, 0.25, 0.34), k * 0.85).getHex(),
      night: 0, rain: 0, glow: 0, clouds: false, clear: true,
    };
  }
}

const C = new THREE.Color(), C2 = new THREE.Color();

/** The level as one of the strange ones. */
export const sun = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'ice', (w) => new Burning(w, 'through the sun'));
