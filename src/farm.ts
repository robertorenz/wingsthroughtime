import * as THREE from 'three';
import { Inside, finishGate, floorPlan, freeFlight, type Voice, type World } from './inside';
import { seeded } from './peace';
import { Acres, title } from './scenery/acres';
import { Farm, GATE, type Zone } from './scenery/farm';
import type { Step } from './scenery/route';
import { indoor } from './scenery/surfaces';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** The Giant's Farm: from the lane to the last field before the giant has had his sleep. */

const { damp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
/** Seconds until the giant wakes, and how much sooner he does for every bump. He is a friendly giant: he only waves. */
const WAKES = 300, BUMP = 15;
/** How light it is indoors where no lamp shines. */
const DIM: Partial<Record<Zone, number>> = { cows: 0.2, hens: 0.24, pigs: 0.24, stable: 0.17, loft: 0.2 };
const VOICE: Record<string, Voice> = { cow: 'moo', red: 'moo', horned: 'moo', bull: 'moo', pig: 'oink', piglet: 'oink', sheep: 'baa', ram: 'baa', jumper: 'baa', goat: 'baa', hen: 'cluck', cock: 'cluck', goose: 'honk', duck: 'honk', horse: 'neigh', donkey: 'neigh' };

export class Farming extends Inside<Farm, Acres> {
  protected readonly sign = '🥚';
  protected readonly mends = ['yard', 'air'];
  readonly sight = 4600;
  readonly shade = 520;
  private time = 0;
  private bumps = 0;
  private calls = 0;
  private next = 6;
  private plain = 0.2;

  constructor(world: World, seed: string) {
    const rock = new Farm(), hurt = world.hurt;
    super(world, rock, new Acres(rock, seeded(seed)));
    world.hurt = () => { const hit = hurt(); if (hit) this.bumps++; return hit; };
    this.lid = 430;
    indoor.uPower.value = 1;
    indoor.uSky.value.setRGB(0.36, 0.46, 0.56);
    indoor.uThick.value = 0.0006;
    const gate = finishGate(30);
    gate.position.set(0, 0, -GATE);
    gate.updateMatrix();
    this.scene.root.add(gate);
    rock.stir(0, 0, world.at);
  }

  protected title(zone: string): string { return title(zone); }
  protected warn(zone: string): string | undefined { return { lane: '🥚 THE GIANT’S FARM: SHH! THE FARMER IS ASLEEP', pasture: '⚠ COW PASTURE: STRAIGHT ON, UNDER THE COW', cows: '⚠ THE COWSHED: MIND THE TAILS', fold: '🐑 THE SHEEP JUMP THE HURDLES. COUNT THEM, AND STAY AWAKE' }[zone]; }
  protected fork(way: string): string { return way === 'field' ? 'FORK! LEFT: THE HEN HOUSE, MORE EGGS · RIGHT: THE PIGSTY' : 'FORK! LEFT: THE CORNFIELD, MORE EGGS · RIGHT: THE DUCK POND'; }
  private get rest(): number { return Math.max(0, WAKES - this.time - this.bumps * BUMP); }
  gauge(): { label: string; share: number; value: string } {
    const left = Math.ceil(this.rest);
    return { label: 'WAKES', share: left / WAKES, value: left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'AWAKE' };
  }

  /** Every barn has to be flown through: whoever goes over it or round it is brought back to its door. */
  protected astray(p: V3): boolean {
    const { rock } = this;
    if (rock.hull(p.x, p.y, p.z) < 2) return false;
    const s = this.step, way = rock.ways[s.way];
    let i = s.i;
    while (i > way.from && s.i - i < 28 && rock.hull(rock.steps[i - 1].at.x, rock.steps[i - 1].at.y, rock.steps[i - 1].at.z) > 10) i--;
    // Beside a barn first back past its corner; elsewhere high up over the way, clear of gates and fences.
    const h = rock.steps[i].at, tight = rock.hull(p.x, p.y, p.z) < 130;
    return this.bring(p, 200, V(h.x + (p.x - h.x) * (tight ? 0.8 : 0.1), tight ? Math.min(400, Math.max(h.y, p.y) + 30) : Math.max(h.y, 190), h.z), '⟲ THE WAY GOES THROUGH, NOT ROUND');
  }

  protected water(): void { /* the pond is as hard as the ground */ }

  protected stir(dt: number, p: V3): void {
    const { world: w, rock } = this;
    this.time += dt;
    rock.stir(this.time, dt, p);
    const left = this.rest, calls: [number, string][] = [[120, '💤 THE GIANT STIRS: TWO MINUTES'], [45, '💤 HE IS SCRATCHING HIS NOSE…'], [0, '🧑‍🌾 THE GIANT IS AWAKE. HE ONLY WANTS TO WAVE']];
    while (!this.done && this.calls < calls.length && left <= calls[this.calls][0]) { if (!this.calls || left > calls[this.calls + 1]?.[0] || this.calls === calls.length - 1) w.say(calls[this.calls][1]); this.calls++; }
    for (const b of rock.beasts) if (b.is.kind === 'sleeper') b.is.away = left <= 0; else if (b.is.kind === 'giant') b.is.away = left > 0;
    // Whoever is nearest has something to say.
    if (this.done || this.time < this.next) return;
    this.next = this.time + 1;
    let near = 130, voice: Voice | null = null;
    for (const b of rock.beasts) { const d = b.at.distanceTo(p) - b.r * 0.5; if (d < near && VOICE[b.is.kind]) { near = d; voice = VOICE[b.is.kind]; } }
    if (voice) { w.sound(voice, 0); this.next = this.time + 5 + Math.random() * 4; }
  }

  protected air(dt: number, p: V3): void {
    this.open = damp(this.open, this.rock.hull(p.x, p.y, p.z) > -3 ? 1 : 0, 3.5, dt);
    this.plain = damp(this.plain, DIM[this.step.zone as Zone] ?? 0.22, 2, dt);
    indoor.uOpen.value = this.open;
    indoor.uRoom.value.setRGB(this.plain * 1.05, this.plain * 0.94, this.plain * 0.78);
    indoor.uAir.value.setHex(0x8a6c48).multiplyScalar(0.25 + this.plain * 1.6);
  }

  mood(): Mood {
    const k = smoothstep(this.open, 0.05, 0.9), g = this.glow, a = this.plain;
    return {
      top: 0x2f78b8, mid: 0x86b8d4, hor: 0xe6e2cc, haze: C.setHex(0x6a5238).lerp(C2.setHex(0xa9c4cc), k).getHex(), near: 300, far: 4200,
      sun: 0.25 + 1.6 * k, sunColor: 0xffe6b8, hemi: 1.15, above: C.setRGB(0.3 + a + g.r * 0.5, 0.29 + a + g.g * 0.5, 0.26 + a + g.b * 0.5).lerp(C2.setHex(0xbfd6e8), k).getHex(), below: C.setRGB(0.16 + a * 0.7 + g.r * 0.3, 0.14 + a * 0.7 + g.g * 0.3, 0.12 + a * 0.6 + g.b * 0.3).lerp(C2.setHex(0x5a6a3a), k).getHex(),
      night: 0, rain: 0, glow: 0.7, clouds: false,
    };
  }

  /** Indoors the floor plan, outside the way. */
  protected plan(c: CanvasRenderingContext2D, k: number, near: (s: Step) => boolean): void { floorPlan(c, k, near, this.rock, this.world.at, this.step.q); }
}

const C = new THREE.Color(), C2 = new THREE.Color();

/** The level as one of the strange ones. */
export const farm = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'eggs', (w) => new Farming(w, 'the giant farm'));
