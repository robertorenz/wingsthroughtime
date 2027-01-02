import * as THREE from 'three';
import { MEDALS } from './peace';
import { cave, type Gem } from './scenery/cavern';
import { pooled } from './scenery/kit';
import type { Building } from './scenery/rooms';
import type { Route, Step } from './scenery/route';
import { makeFinish } from './scenery/strange';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/**
 * Flying in three dimensions. Elsewhere the land comes towards an aircraft that only moves up, down and
 * sideways; here the land stays where it is, and the aircraft turns, climbs and dives through it with the
 * camera behind its tail. What it flies through is a `Route` and looks like a `Place`.
 */

const { clamp, damp } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

/** Metres a second: with the brake on, as it comes, and flat out. */
export const SPEED = { slow: 27, usual: 43, fast: 66 };
/** Half the wingspan that every aircraft is drawn at in there, and how far forward its nose is. */
export const HALF = 4.3;
const STEEPEST = 1.38, TURN = 1.35, TILT = 1.15;

export interface Stick { x: number; y: number; fast: boolean; slow: boolean }

/** The voices of animals. */
export type Voice = 'moo' | 'baa' | 'oink' | 'cluck' | 'honk' | 'neigh';
/** What clocks and fairs sound like; for `ding`, `box` and `organ` the streak is a note above middle C, for `bell`, `boom` and `crackle` it is how loud, and for `tick` how high. */
export type Tone = 'tick' | 'bell' | 'ding' | 'box' | 'whistle' | 'cuckoo' | 'stomp' | 'trumpet' | 'shriek' | 'boom' | 'organ' | 'pop' | 'rocket' | 'crackle' | 'clack' | 'whee' | 'ghost' | 'jackpot';

/** What such a level needs from the game; the tests have one of their own. */
export interface World {
  at: V3;
  now(): number;
  hurt(): boolean;
  say(text: string): void;
  sound(kind: 'good' | 'miss' | 'boost' | 'lift' | 'screech' | 'roar' | Voice | Tone, streak: number): void;
  puff(at: V3, color: number, size: number, life: number, vel?: V3): void;
  mend(): boolean;
  /** One of the things to collect has been taken. */
  gem(): void;
  through(): void;
}

/** All that is seen of it. */
export interface Place {
  readonly root: THREE.Group;
  readonly gems: Gem[];
  /** Build more of it: all that is needed as far as `q`, and after that as much as there is time for, in milliseconds. */
  carve(q: number, ms: number): void;
  /** Hide what cannot be seen from there. */
  cull(p: V3, open: number): void;
  /** What lights up a place, for the aircraft in it. */
  lit(p: V3, out: THREE.Color): THREE.Color;
  update(dt: number, p: V3, eye: V3): void;
}

/** The finish gate, built once for each width. */
export const finishGate = (wide: number): THREE.Group => pooled(`finish${wide}`, 1, () => makeFinish(wide));

const MAP = 168, SEEN = 300;
const C = new THREE.Color();

/** Where the aircraft is, what it touches, and how far it has come. */
export abstract class Inside<R extends Route = Route, P extends Place = Place> {
  yaw = 0; pitch = 0; roll = 0;
  speed = SPEED.usual;
  step: Step;
  done = false;
  private turn = 0; private tilt = 0;
  private slowed = 0;
  protected fwd = V(0, 0, -1);
  private look = { yaw: 0, pitch: 0, back: 1, roll: 0 };
  private told = new Set<string>();
  private lost = 0;
  private safeUntil = 0;
  /** How much of the sky is overhead, smoothed. */
  protected open = 1;
  protected glow = new THREE.Color();
  private map: HTMLCanvasElement | null = null;
  private nextMap = 0;
  /** How far one can see. */
  readonly sight: number = 900;
  /** In daylight: how far round about things cast shadows. */
  readonly shade: number = 0;
  /** Nobody gets higher than this. */
  protected lid = Infinity;
  /** What lies further up or down than this is not on the map. */
  protected readonly storey: number = Infinity;
  /** Where it is so bright that words need something dark behind them. */
  protected readonly bright: boolean = false;
  /** The sign of what there is to collect. */
  protected abstract readonly sign: string;
  /** The places where one hit is mended. */
  protected readonly mends: readonly string[] = [];

  constructor(readonly world: World, readonly rock: R, readonly scene: P) {
    this.step = rock.steps[2];
    this.told.add(this.step.zone);
    world.at.copy(this.step.safe);
    this.aim(rock.ahead(this.step, 4).safe);
    this.look.yaw = this.yaw;
  }

  get left(): number { return Math.max(0, this.rock.length - this.step.q); }
  get forward(): V3 { return this.fwd; }

  /** What a place is called, and what is said on coming into it if that is something else. */
  protected abstract title(zone: string): string;
  protected warn(_zone: string): string | undefined { return undefined; }
  /** What is said before the fork at the end of a way. */
  protected abstract fork(way: string): string;
  /** For the gauge at the top: a label, how full the bar is, and the figure beside it. */
  abstract gauge(): { label: string; share: number; value: string };
  abstract mood(): Mood;
  /** Water, and what it does. */
  protected abstract water(p: V3): void;
  /** Everything that moves by itself. */
  protected abstract stir(dt: number, p: V3): void;
  /** How much of the sky there is, and whatever else follows from where one is; sets `open`. */
  protected abstract air(dt: number, p: V3): void;

  protected aim(to: V3): void {
    const d = to.clone().sub(this.world.at).normalize();
    this.yaw = Math.atan2(-d.x, -d.z);
    this.pitch = clamp(Math.asin(d.y), -STEEPEST, STEEPEST);
    this.point();
  }
  protected point(): void {
    const c = Math.cos(this.pitch);
    this.fwd.set(-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c);
  }


  /** After the gate it flies itself, and wherever it has to be brought back: along the way, or straight to some place. */
  pilot(ahead = 4, place: V3 | null = null): Stick {
    const p = this.world.at, to = (place ?? this.rock.ahead(this.step, ahead, p.clone().addScaledVector(this.fwd, 60)).safe).clone().sub(p).normalize();
    const turn = Math.atan2(Math.sin(Math.atan2(-to.x, -to.z) - this.yaw), Math.cos(Math.atan2(-to.x, -to.z) - this.yaw)), tilt = Math.asin(to.y) - this.pitch;
    return { x: Math.abs(turn) < 0.05 ? 0 : clamp(-turn * 4, -1, 1), y: Math.abs(tilt) < 0.03 ? 0 : clamp(tilt * 4, -1, 1), fast: false, slow: false };
  }

  fly(dt: number, stick: Stick): void {
    const p = this.world.at, { rock } = this;
    if (this.done) stick = this.pilot(); else if (this.astray(p)) stick = this.pilot(4, this.home);
    this.slowed = Math.max(0, this.slowed - dt / 1.8);
    this.speed = damp(this.speed, (stick.fast ? SPEED.fast : stick.slow ? SPEED.slow : SPEED.usual) * (1 - this.slowed * 0.45), 1.7, dt);
    // Slower is tighter, but not by much: nobody should have to think about it.
    const grip = clamp(1.12 - (this.speed - SPEED.usual) * 0.006, 0.9, 1.25);
    this.turn = damp(this.turn, -stick.x * TURN * grip, 6, dt);
    this.tilt = damp(this.tilt, stick.y * TILT * grip, 7, dt);
    this.yaw += this.turn * dt;
    this.pitch = clamp(this.pitch + this.tilt * dt, -STEEPEST, STEEPEST);
    if (!stick.y) {
      // Left alone, the nose settles along the cave rather than on the horizon.
      const on = this.step.on, along = clamp(on.x * this.fwd.x + on.y * this.fwd.y + on.z * this.fwd.z, -1, 1);
      this.pitch = damp(this.pitch, Math.asin(clamp(on.y, -1, 1)) * along, 0.75, dt);
    }
    this.roll = damp(this.roll, this.turn * 0.72, 7, dt);
    this.point();
    p.addScaledVector(this.fwd, this.speed * dt);
    if (p.y > this.lid) { p.y = this.lid; this.pitch = Math.min(this.pitch, 0); }
    this.water(p);
    this.touch(p);
    this.step = rock.find(p, this.step);
    if (!this.done) this.report(dt);
    this.stir(dt, p);
    this.take(p);
    this.scene.carve(this.step.q + 430, 3.5);
    this.scene.cull(p, this.open);
    this.air(dt, p);
    this.glow.lerp(this.scene.lit(p, C), 1 - Math.exp(-4 * dt));
    cave.uHead.value.copy(p).addScaledVector(this.fwd, 3);
    cave.uHeadDir.value.copy(this.fwd);
    this.draw();
  }

  /** Too far from the way, where there are no walls to keep one on it: then it turns back by itself. */
  protected astray(_p: V3): boolean { return false; }
  private away = false;
  private home: V3 | null = null;
  /**
   * For the open parts of a level: whoever is further than `far` from the way is flown to `home`, which has to be
   * clear of any walls, and from there along the way until they are back on it. Without a `home` it is the way at once.
   */
  protected bring(p: V3, far: number, home: V3 | null, text: string): boolean {
    const d = this.step.at.distanceTo(p);
    if (!this.away) {
      if (d <= far) return false;
      this.away = true;
      this.home = home;
      this.world.say(text);
    }
    if (this.home && this.home.distanceTo(p) < 50) this.home = null;
    if (!this.home && d < 24 && this.fwd.dot(this.step.on) > 0.75) this.away = false;
    return this.away;
  }

  /** One point of the aircraft, `r` thick, against whatever is not part of the walls. */
  protected bump(_q: V3, _r: number, _hit: (deep: number, out: V3) => void): void { /* nothing else there */ }

  /** Both wingtips and the middle: how deep they are in something, and the way out of it. */
  contact(p: V3): { deep: number; out: V3; wall: boolean } | null {
    const side = V(Math.cos(this.yaw) * Math.cos(this.roll), Math.sin(this.roll), -Math.sin(this.yaw) * Math.cos(this.roll));
    let hit: { deep: number; out: V3; wall: boolean } | null = null;
    for (const [k, r] of [[0, 1.3], [-1, 0.5], [1, 0.5]]) {
      const q = p.clone().addScaledVector(side, k * (HALF - 0.5)), v = this.rock.at(q.x, q.y, q.z) + r;
      if (v > 0.35 && v > (hit?.deep ?? 0)) hit = { deep: v, out: this.rock.slope(q, V()).negate(), wall: true };
      this.bump(q, r, (deep, out) => { if (deep > 0 && deep > (hit?.deep ?? 0)) hit = { deep, out, wall: false }; });
    }
    return hit;
  }

  protected touch(p: V3): void {
    const hit = this.contact(p), w = this.world;
    if (!hit) return;
    if (!this.done && w.now() > this.safeUntil && w.hurt()) {
      this.safeUntil = w.now() + 1600;
      this.slowed = 1;
      w.sound('miss', 0);
    }
    // Thrown back into the open, along the rock and towards the way on.
    p.addScaledVector(hit.out, hit.deep + 0.6);
    const into = Math.min(0, this.fwd.dot(hit.out)), on = this.rock.ahead(this.rock.find(p, this.step), 4, p.clone().addScaledVector(this.fwd, 60)).safe.clone().sub(p).normalize();
    const go = this.fwd.clone().addScaledVector(hit.out, -into * 1.25).multiplyScalar(0.8).addScaledVector(hit.out, 0.3).addScaledVector(on, 0.5 - into * 0.8).normalize();
    this.yaw = Math.atan2(-go.x, -go.z);
    this.pitch = clamp(Math.asin(go.y), -STEEPEST, STEEPEST);
    this.point();
    if (this.rock.at(p.x, p.y, p.z) < 1.5) return;
    // Further in than that, and it starts again in the middle.
    const s = this.rock.find(p, this.step);
    p.copy(s.safe);
    this.aim(this.rock.ahead(s, 4).safe);
  }

  /** Where one is, and what to expect. */
  private report(dt: number): void {
    const w = this.world, s = this.step, once = (key: string, text: string): void => { if (!this.told.has(key)) { this.told.add(key); w.say(text); } };
    const way = this.rock.ways[s.way], ends = this.rock.steps[way.to].q - s.q, side = this.rock.ways.some((q) => q.next.length > 1 && q.next.includes(s.way));
    // Not before it is clear which side of a fork it is.
    if (!this.told.has(s.zone) && s.i - way.from > (side ? 5 : 0) && way.to - s.i > 4) {
      const mend = this.mends.includes(s.zone) && w.mend();
      once(s.zone, this.warn(s.zone) ?? `${this.title(s.zone)}${mend ? ' · 🔧 ONE HIT MENDED' : ''}`);
    }
    if (way.next.length > 1 && ends < 150) once(`fork${s.way}`, this.fork(way.id));
    this.lost = this.fwd.dot(s.on) < -0.35 ? this.lost + dt : 0;
    if (this.lost > 2.2) { this.lost = -4; w.say('⟲ YOU ARE GOING BACK THE WAY YOU CAME'); }
    if (way.next.length || s.q < this.rock.length) return;
    this.done = true;
    w.through();
  }

  protected take(p: V3): void {
    if (this.done) return;
    for (const g of this.scene.gems) {
      if (g.taken || g.at.distanceToSquared(p) > 46) continue;
      g.taken = true;
      g.mesh.visible = false;
      for (let i = 0; i < 7; i++) this.world.puff(g.at.clone(), 0xffc65c, 0.9, 0.45, V(Math.cos(i * 0.9) * 13, Math.sin(i * 0.9) * 13, 0).addScaledVector(this.fwd, this.speed * 0.8));
      this.world.gem();
    }
  }

  /** Put the camera behind the tail, and never inside the walls. */
  watch(cam: THREE.PerspectiveCamera, dt: number): void {
    const l = this.look, p = this.world.at;
    // The short way round.
    l.yaw = this.yaw + Math.atan2(Math.sin(l.yaw - this.yaw), Math.cos(l.yaw - this.yaw)) * Math.exp(-5 * dt);
    l.pitch = damp(l.pitch, this.pitch, 5, dt);
    l.roll = damp(l.roll, this.roll * 0.3, 4, dt);
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), off = clamp((HALF * 1.45) / (tan * cam.aspect), 17, 27) + (this.speed - SPEED.usual) * 0.1;
    const c = Math.cos(l.pitch), on = V(-Math.sin(l.yaw) * c, Math.sin(l.pitch), -Math.cos(l.yaw) * c), up = V(Math.sin(l.yaw) * Math.sin(l.pitch), c, Math.cos(l.yaw) * Math.sin(l.pitch));
    const to = on.clone().multiplyScalar(-off).addScaledVector(up, off * 0.3);
    let free = 1;
    for (let k = 0.25; k <= 1.001; k += 0.125) if (this.rock.view(p.x + to.x * k, p.y + to.y * k, p.z + to.z * k) > -1.7) { free = Math.max(0.3, k - 0.125); break; }
    l.back = damp(l.back, free, free < l.back ? 16 : 2.5, dt);
    cam.position.copy(p).addScaledVector(to, l.back);
    cam.up.copy(up).applyAxisAngle(on, -l.roll);
    cam.lookAt(p.x + on.x * 24 + up.x * 1.5, p.y + on.y * 24 + up.y * 1.5, p.z + on.z * 24 + up.z * 1.5);
    this.scene.update(dt, p, cam.position);
  }

  /** The ground plan: the ways, as wide as they are. The pen stands where the aircraft is, `k` is its scale. */
  protected plan(c: CanvasRenderingContext2D, k: number, near: (s: Step) => boolean): void {
    const p = this.world.at, { rock } = this, now = this.step.q;
    for (const edge of [6, 0]) for (const w of rock.ways) for (let i = w.from + 1; i <= w.to; i++) {
      const a = rock.steps[i - 1], b = rock.steps[i];
      if (!near(b)) continue;
      c.strokeStyle = edge ? '#39516a' : b.q < now - 4 ? '#2c3f51' : Math.abs(b.at.y - p.y) > 60 ? '#4a667d' : '#7fa8c9';
      c.lineWidth = (a.r + b.r) * 0.8 * k + edge;
      c.beginPath();
      c.moveTo((a.at.x - p.x) * k, (a.at.z - p.z) * k);
      c.lineTo((b.at.x - p.x) * k, (b.at.z - p.z) * k);
      c.stroke();
    }
  }

  /** A small map of what lies round about, with the nose always up. */
  private draw(): void {
    if (this.world.now() < this.nextMap || typeof document === 'undefined') return;
    this.nextMap = this.world.now() + 50;
    if (!this.map) {
      this.map = Object.assign(document.createElement('canvas'), { id: 'cavemap', width: MAP * 2, height: MAP * 2 });
      this.map.classList.toggle('bright', this.bright);
      this.map.setAttribute('role', 'img');
      this.map.setAttribute('aria-label', 'Map of what is near, with the way you are facing at the top');
      document.getElementById('app')?.append(this.map);
    }
    const c = this.map.getContext('2d')!, p = this.world.at, k = MAP / SEEN, { rock } = this;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, MAP * 2, MAP * 2);
    c.save();
    c.beginPath();
    c.arc(MAP, MAP, MAP - 3, 0, 7);
    c.fillStyle = 'rgba(19, 28, 38, 0.78)';
    c.fill();
    c.clip();
    c.translate(MAP, MAP * 1.28);
    c.rotate(this.yaw);
    c.lineCap = 'round';
    const near = (s: Step): boolean => Math.hypot(s.at.x - p.x, s.at.z - p.z) < SEEN * 1.5;
    this.plan(c, k, near);
    c.fillStyle = '#e8a33d';
    for (const g of this.scene.gems) if (!g.taken && near(g.step) && Math.abs(g.at.y - p.y) < this.storey) {
      c.beginPath();
      c.arc((g.at.x - p.x) * k, (g.at.z - p.z) * k, 4, 0, 7);
      c.fill();
    }
    c.restore();
    c.fillStyle = '#f4f8fb';
    c.beginPath();
    for (const [x, y] of [[0, -15], [11, 12], [0, 5], [-11, 12]]) c.lineTo(MAP + x, MAP * 1.28 + y);
    c.fill();
    c.strokeStyle = '#39516a';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(MAP, MAP, MAP - 3, 0, 7);
    c.stroke();
    // On a map one cannot see that the way goes up or down.
    const s = rock.ahead(this.step, 9, p.clone().addScaledVector(this.fwd, 60)), rise = (s.at.y - p.y) / Math.max(30, s.at.distanceTo(p));
    if (Math.abs(rise) < 0.3) return;
    c.fillStyle = '#e8a33d';
    c.font = '800 30px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(rise > 0 ? '▲ UP' : '▼ DOWN', MAP, MAP * 1.72);
  }

  /** Take the map off the screen. */
  close(): void {
    this.map?.remove();
    this.map = null;
  }

  text(have: number, marks: readonly number[]): string {
    const won = marks[2] <= have ? 3 : marks[1] <= have ? 2 : 1;
    return `${this.sign} ${have} · ${this.title(this.step.zone)} · ${this.done ? 'THROUGH!' : `${Math.round(this.left / 10) * 10} m TO GO`} · ${won === 3 ? '🥇 GOLD!' : `${MEDALS[won + 1]} AT ${marks[won]}`}`;
  }
}

/** The plan of a building on the map: the rooms at the height of `p`, and the way through them from `now` on. */
export function floorPlan(c: CanvasRenderingContext2D, k: number, near: (s: Step) => boolean, rock: Building, p: V3, now: number): void {
  const q = rock.local(p, V()), t = V();
  const path = (corners: [number, number, number][]): void => { c.beginPath(); for (const [x, h, s] of corners) { rock.world(x, h, s, t); c.lineTo((t.x - p.x) * k, (t.z - p.z) * k); } c.closePath(); };
  const here = rock.rooms.filter((r) => r.y0 - 14 < q.y && r.y1 + 14 > q.y && Math.abs((r.s0 + r.s1) / 2 + q.z) < 520);
  for (const edge of [true, false]) for (const r of here) {
    const h = (r.y0 + r.y1) / 2;
    path([[r.x0, h, r.s0], [r.x1, h, r.s0], [r.x1, h, r.s1], [r.x0, h, r.s1]]);
    if (edge) { c.strokeStyle = '#7fa8c9'; c.lineWidth = 7; c.stroke(); } else { c.fillStyle = '#2c3f51'; c.fill(); }
  }
  c.lineWidth = 6;
  for (const w of rock.ways) for (let i = w.from + 1; i <= w.to; i++) {
    const a = rock.steps[i - 1], b = rock.steps[i];
    if (!near(b) || b.q < now - 20 || b.q > now + 420) continue;
    c.strokeStyle = Math.abs(b.at.y - p.y) > 60 ? '#4a667d' : '#a9c6dd';
    c.beginPath();
    c.moveTo((a.safe.x - p.x) * k, (a.safe.z - p.z) * k);
    c.lineTo((b.safe.x - p.x) * k, (b.safe.z - p.z) * k);
    c.stroke();
  }
}

/** Such a flight as one of the strange levels. `item` is the heading that what was collected is counted under. */
export function freeFlight<R>(o: Oddity<R>, item: string, make: (w: World) => Inside): Twist<R> {
  let c: Inside | null = null;
  return {
    begin: () => {
      const w = o.world;
      c = o.cave = make({
        at: w.plane(), now: () => w.now(), hurt: () => w.hurt(), say: (t) => w.say(t), sound: (k, n) => w.sound(k, n), mend: () => w.mend(),
        puff: (at, color, size, life, vel = V()) => w.puff(at, color, size, life, vel),
        gem: () => o.good(150, null, item),
        through: () => o.end(o.medal(w.hits())),
      });
      o.total = c.scene.gems.length;
      c.scene.carve(430, 0);
      w.add(c.scene.root);
    },
    reset: () => {
      if (!c) return;
      c.close();
      c.scene.root.traverse((g) => { if (g instanceof THREE.Points) g.geometry.dispose(); });
      o.world.drop(c.scene.root);
      c = o.cave = null;
    },
    mood: () => c!.mood(),
    text: () => c!.text(o.have, o.strange!.marks),
  };
}
