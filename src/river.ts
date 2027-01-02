import * as THREE from 'three';
import { Inside, finishGate, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { Valley, ZONES, type Zone } from './scenery/valley';
import { Wilds } from './scenery/wilds';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** The Great River: from a lake in the mountains down to the sea, and over every fall on the way. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
/** Higher than this over the water the gauge is full. */
const HIGH = 120;

export class Running extends Inside<Valley, Wilds> {
  protected readonly sign = '🍁';
  protected readonly mends = ['canyon', 'woods'];
  protected readonly bright = true;
  readonly sight = 5600;
  readonly shade = 300;
  private nextSpray = 0;
  private level = 420;

  constructor(world: World, seed: string) {
    const land = new Valley();
    super(world, land, new Wilds(land, seeded(seed)));
    const gate = finishGate(30), at = this.scene.gate;
    gate.position.set(at.x, at.level - 9, at.z);
    gate.updateMatrix();
    this.scene.root.add(gate);
  }

  protected title(zone: string): string { return ZONES[zone as Zone].name; }
  protected warn(zone: string): string | undefined { return { lake: '🍁 THE GREAT RIVER: FOLLOW IT DOWN TO THE SEA', forest: '🌲 THE PINE FOREST: WATCH FOR FALLING TREES', falls: '⚠ THE GREAT FALLS: NOSE DOWN AT THE EDGE', canyon: '⚠ THE RED CANYON: ROCKS COME DOWN · 🔧', horse: '⚠ THE HORSESHOE: OVER THE EDGE' }[zone]; }
  protected fork(way: string): string { return way === 'upper' ? 'FORK! LEFT: THE RAPIDS, MORE LEAVES · RIGHT: THE BRUSH' : 'FORK! LEFT: THE SLOT, MORE LEAVES · RIGHT: THE STAIRS'; }
  gauge(): { label: string; share: number; value: string } {
    const h = Math.max(0, this.world.at.y - this.level);
    return { label: 'HEIGHT', share: Math.min(1, h / HIGH), value: `${Math.round(h)}\u00a0m` };
  }

  /** One may cut a corner, but not leave the river. */
  protected astray(p: V3): boolean {
    const { rock } = this, s = this.step, way = rock.ways[s.way], on = rock.steps[Math.min(way.to, s.i + 5)], c = rock.spot(on.at.x, on.at.z), rim = Math.max(c.rim, rock.ground(p.x, p.z));
    return this.bring(p, 165, p.y > rim - 10 ? V(on.at.x, Math.max(rim + 52, Math.min(p.y, rim + 90)), on.at.z) : null, '⟲ STAY WITH THE RIVER');
  }

  /** On floats it can skim the water; through a fall it comes out wet. */
  protected water(p: V3): void {
    const w = this.world, level = this.rock.water(p.x, p.z);
    this.level = level ?? this.rock.rivers[this.step.way][0].level;
    if (level === null) { const s = this.rock.spot(p.x, p.z); this.level = s.level; }
    else if (p.y < level + 2.3 && p.y > level - 12) {
      p.y = level + 2.3;
      this.pitch = Math.max(this.pitch, 0.02);
      if (w.now() > this.nextSpray) {
        this.nextSpray = w.now() + 40;
        for (const q of [-1, 1]) w.puff(p.clone().addScaledVector(this.fwd, -3).add(V(Math.cos(this.yaw) * q * 1.6, 0, -Math.sin(this.yaw) * q * 1.6)).setY(level + 0.4), 0xe4f0f0, 1.7, 0.6, V(Math.cos(this.yaw) * q * 5, 6, -Math.sin(this.yaw) * q * 5));
      }
    }
    for (const f of this.scene.falls) {
      const dx = p.x - f.at.x, dz = p.z - f.at.z, across = dz * f.on.x - dx * f.on.z, along = dx * f.on.x + dz * f.on.z - f.horn * Math.min(1.5, (across / f.half) ** 2) - Math.sqrt(Math.max(0, f.top - p.y)) * f.arc;
      if (Math.abs(along) > 4 || Math.abs(across) > f.half || p.y > f.top || p.y < f.low) { if (Math.abs(along) > 25) f.wet = false; continue; }
      if (f.wet) continue;
      f.wet = true;
      w.sound('lift', 0);
      for (let i = 0; i < 18; i++) w.puff(p.clone().addScaledVector(this.fwd, 4 + Math.random() * 14).add(V((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 12)), 0xe0eeee, 2.4, 0.7, this.fwd.clone().multiplyScalar(this.speed * 0.5).setY(-12));
    }
  }

  protected stir(dt: number, p: V3): void {
    const w = this.world, burst = (at: V3, n: number, color: number, size: number, wide: number, up: number): void => { for (let i = 0; i < n; i++) w.puff(at.clone().add(V((Math.random() - 0.5) * wide, Math.random() * 3, (Math.random() - 0.5) * wide)), color, size, 1.3, V((Math.random() - 0.5) * 14, up * (0.5 + Math.random()), (Math.random() - 0.5) * 14)); };
    this.rock.stir(dt, p, this.fwd, this.speed, (what, at) => {
      if (this.done) return;
      if (what === 'creak') { w.say('🌲 TIMBER!'); w.sound('screech', 0); burst(at, 8, 0x8a7a58, 2.4, 6, 5); }
      else if (what === 'loose') { w.sound('screech', 0); burst(at, 10, 0xb8815a, 3.4, 9, 3); }
      else { w.sound('miss', 0); burst(at, 16, 0xe4f0f0, 3.4, 9, 17); }
    });
  }

  protected air(): void { this.open = 1; }

  mood(): Mood {
    return { top: 0x2f74b6, mid: 0x86b6d6, hor: 0xe8e2cc, haze: 0xb4c8cf, near: 320, far: 4300, sun: 2.3, sunColor: 0xffe2b0, hemi: 1.15, above: 0xbcd6ea, below: 0x6a5c3c, night: 0, rain: 0, glow: 0.7, clouds: false };
  }
}

/** The level as one of the strange ones. */
export const river = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'leaves', (w) => new Running(w, 'the great river'));
