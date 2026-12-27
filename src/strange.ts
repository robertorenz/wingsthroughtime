import * as THREE from 'three';
import type { BossKind } from './boss';
import type { Mission } from './missions';
import { MEDALS, seeded, type Medal } from './peace';
import { FIRST_PASS, LENGTH, PASS, ROOM, ROOMS, WALL_X, heightAt, pathAt, widthAt, type Land } from './scenery/oddland';
import * as S from './scenery/strange';

/** Strange Skies: five flights through places where nobody flies, each with rules of its own. */

export interface Strange {
  land: Land;
  /** The guns work here. */
  armed?: boolean;
  /** Bronze, silver and gold. For the canyon seconds, for the volcano hits, and otherwise how many. */
  marks: [number, number, number];
  boss?: { kind: BossKind; name: string; tough: number; wait: number };
}

/** The medals in words. */
export function strangeTerms(s: Strange): [string, string, string] {
  const unit = { house: 'stars', canyon: '', storm: 'instruments', andes: 'fires', volcano: '' }[s.land];
  if (s.land === 'canyon') return s.marks.map((m) => `under ${clock(m)}`) as [string, string, string];
  if (s.land === 'volcano') return ['any win', `hit ${s.marks[1]} times at most`, 'hit once at most'];
  return s.marks.map((m) => `${m} ${unit}`) as [string, string, string];
}
export const clock = (t: number): string => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

const level = (id: string, title: string, year: number, plane: Mission['plane'], text: string, brief: string, sky: Mission['sky'], strange: Strange): Mission => ({
  id: `strange-${id}`, title, year, plane, brief, sky, strange,
  goals: [{ do: 'course', text }, ...(strange.boss ? [{ do: 'boss', boss: strange.boss.kind, need: 1, text: 'BRING DOWN WHAT LIVES IN THE LAVA' } as const] : [])],
});

export const STRANGE_SKIES: Mission[] = [
  level('house', 'The Giant’s House', 1977, 'pitts', 'COLLECT GOLD STARS, THEN LAND ON THE BOOKCASE',
    'You are the size of a toy, and somebody has left the doors open. Go under the tables, stay clear of the fans, and keep away from the cat. In the study a low bookcase with green lights is just long enough to land on: come in level with the top and let it settle.',
    { biome: 'meadow', time: 0.1 }, { land: 'house', marks: [13, 20, 27] }),
  level('canyon', 'Canyon Run', 1997, 'gripen', 'REACH THE FINISH AS FAST AS YOU CAN',
    'No enemies and no guns, only the clock. The canyon twists, narrows and gets faster all the way. The lower you fly, the faster you go, and the blue hoops throw you forward. Touch the rock and you lose a life and most of your speed.',
    { biome: 'steppe', time: 0.24 }, { land: 'canyon', marks: [96, 86, 79] }),
  level('storm', 'Hurricane Hunter', 1975, 'c130', 'DROP INSTRUMENTS IN THE EYE, THEN FLY OUT AGAIN',
    'Through the storm wall, past the waterspouts and into the calm of the eye. Ten buoys are waiting there. Let an instrument go over each with X: the ring turns green when it will fall right. Then comes the other wall, and it is worse. Aircrews really do this, several times a flight.',
    { biome: 'ocean', time: 0.12, weather: 1 }, { land: 'storm', marks: [5, 7, 9] }),
  level('andes', 'Andes Mail', 1930, 'breguet14', 'FOLLOW THE BONFIRES OVER THE PASSES',
    'In 1930 the pilots of the Aéropostale line carried letters from Argentina to Chile through mountains higher than they could climb. When Henri Guillaumet came down in the snow, Saint-Exupéry searched for him for days, and he walked out alive. Fly close over every bonfire, and mind the wind at the passes. They flew Potez 25s: the older Breguet, the night and the fires are ours.',
    { biome: 'alpine', time: 0.7 }, { land: 'andes', marks: [9, 13, 16] }),
  level('volcano', 'Inside the Volcano', 1991, 'a10', 'FLY DOWN INTO THE CRATER',
    'Over the rim and down, between rivers of lava. Hot air throws you upwards, rocks fall where the yellow rings are, and the vents go off without asking. You can shoot the rocks. Something very big is asleep at the far end, and you are about to wake it.',
    { biome: 'steppe', time: 0.1 }, { land: 'volcano', armed: true, marks: [99, 2, 1], boss: { kind: 'colossus', name: 'THE LORD OF THE MOUNTAIN', tough: 0.75, wait: 1.25 } }),
];

/** How a place looks, where that is not the weather's business. */
export interface Mood { top: number; mid: number; hor: number; near: number; far: number; sun: number; sunColor: number; hemi: number; above: number; below: number; night: number; rain: number; glow: number; clouds: boolean }

export interface StrangeWorld<R> {
  now(): number;
  plane(): THREE.Vector3;
  alt(): number;
  setAlt(v: number): void;
  scroll(): number;
  agility(): { steer: number };
  add(o: THREE.Object3D): void;
  drop(o: THREE.Object3D): void;
  puff(at: THREE.Vector3, color: number, size: number, life: number, vel?: THREE.Vector3): void;
  burst(at: THREE.Vector3, color: number): void;
  sound(kind: 'good' | 'miss' | 'boost' | 'meow', streak: number): void;
  earn(points: number, text: string | null, tally: string): void;
  say(text: string): void;
  /** The player has run into something. False if that did not count, so soon after the last time. */
  hurt(): boolean;
  explode(at: THREE.Vector3, size: number): void;
  strike(): void;
  /** Something in the air that can be shot. */
  rock(group: THREE.Group, hp: number, r: number): R;
  gone(rock: R): void;
  over(medal: Medal): void;
  /** On to the next goal. */
  next(): void;
}

interface Thing {
  s: number; x: number;
  make: () => THREE.Group;
  y?: number;
  kind?: 'star' | 'boost' | 'spout' | 'buoy' | 'fire' | 'cat' | 'fan' | 'train' | 'shelf' | 'vent' | 'thermal';
  /** Its x is measured from where the player is when it comes into view. */
  near?: boolean;
  r?: number;
  group?: THREE.Group;
  solids?: S.Solid[];
  deep?: number;
  wide?: number;
  done?: boolean;
  struck?: boolean;
  t?: number;
  side?: number;
}
interface Rock<R> { part: R; group: THREE.Group; vel: THREE.Vector3; r: number; mark: THREE.Mesh | null; at: number; hot: number }

const SEEN = 600, G = 25;
const { clamp, smoothstep, lerp, damp } = THREE.MathUtils;
const C1 = new THREE.Color(), C2 = new THREE.Color();
const blend = (a: number, b: number, t: number): number => C1.setHex(a).lerp(C2.setHex(b), t).getHex();

export class Oddity<R> {
  strange: Strange | null = null;
  /** Metres flown. */
  gone = 0;
  /** How fast the ground goes by, 1 being normal. */
  pace = 1;
  /** Down on the bookcase, at this height. */
  landed: number | null = null;
  private things: Thing[] = [];
  private next = 0;
  private rocks: Rock<R>[] = [];
  private eye: THREE.Mesh | null = null;
  private squall: THREE.LineSegments | null = null;
  private have = 0;
  private total = 0;
  private streak = 0;
  private time = 0;
  private boost = 0;
  private slow = 0;
  private lift = 0;
  private tries = 0;
  private finished = false;
  private nextRockAt = 0;
  private nextStrikeAt = 0;
  private nextTrailAt = 0;
  private told = 0;

  constructor(private world: StrangeWorld<R>) {}

  reset(): void {
    for (const t of this.things) if (t.group) this.world.drop(t.group);
    for (const r of this.rocks) if (r.mark) this.world.drop(r.mark); // the rocks go with the other enemies
    for (const o of [this.eye, this.squall]) if (o) this.world.drop(o);
    this.things = [];
    this.rocks = [];
    this.eye = this.squall = this.strange = null;
    this.landed = null;
    this.pace = 1;
  }

  begin(strange: Strange, seed: string): void {
    this.reset();
    this.strange = strange;
    this.gone = this.next = this.have = this.streak = this.time = this.boost = this.slow = this.lift = this.tries = this.told = 0;
    this.finished = false;
    this.nextRockAt = this.nextStrikeAt = this.world.now() + 4000;
    this.things = LAYOUT[strange.land](seeded(seed)).sort((a, b) => a.s - b.s);
    const count = { house: 'star', canyon: 'boost', storm: 'buoy', andes: 'fire', volcano: '' }[strange.land];
    this.total = this.things.filter((t) => t.kind === count).length;
    if (strange.land !== 'storm') return;
    this.world.add((this.eye = S.makeEyewall()));
    this.world.add((this.squall = S.makeSquall()));
  }

  /** How far to each side one can go. */
  get reach(): number {
    return this.strange?.land === 'house' ? WALL_X - 8 : this.strange?.land === 'volcano' ? 165 : 200;
  }

  /** How well it is going, or went. */
  medal(hits: number): Medal {
    const s = this.strange;
    if (!s) return 0;
    const v = s.land === 'canyon' ? this.time : s.land === 'volcano' ? hits : this.have, less = s.land === 'canyon' || s.land === 'volcano';
    let n = 0;
    for (const m of s.marks) if (less ? v <= m : v >= m) n++;
    // A second or third go at the bookcase costs a medal each.
    return Math.max(0, s.land === 'house' ? Math.min(n, 3 - this.tries) : n) as Medal;
  }

  /** The figure to beat next time: seconds for the canyon, and otherwise how many. */
  get result(): number {
    return this.strange?.land === 'canyon' ? Math.round(this.time * 10) / 10 : this.have;
  }

  get text(): string | null {
    const s = this.strange;
    if (!s) return null;
    const left = Math.max(0, Math.round((LENGTH[s.land] - this.gone) / 10) * 10);
    if (s.land === 'canyon') {
      const at = s.marks[2] >= this.time ? 2 : s.marks[1] >= this.time ? 1 : 0;
      return `⏱ ${clock(this.time)} · ${this.finished ? 'FINISHED' : `${left} m TO GO`} · ${this.time > s.marks[0] ? 'TOO LATE FOR A MEDAL' : `${MEDALS[at + 1]} UNDER ${clock(s.marks[at])}`}`;
    }
    if (s.land === 'volcano') return `🌋 INTO THE CRATER · ${left} m`;
    const won = s.marks.filter((m) => this.have >= m).length, goal = won === 3 ? '🥇 GOLD!' : `${MEDALS[won]}${won ? ' ' : ''}${MEDALS[won + 1]} AT ${s.marks[won]}`;
    const stage = s.land === 'house' ? (this.gone < ROOM ? 'KITCHEN' : this.gone < 2 * ROOM ? 'DINING ROOM' : this.gone < 3 * ROOM ? 'LIVING ROOM' : this.gone < 4 * ROOM ? 'PLAYROOM' : 'STUDY: LAND ON THE BOOKCASE')
      : s.land === 'storm' ? (this.gone < 1900 ? `THE EYE: ${Math.max(0, Math.round((1900 - this.gone) / 10) * 10)} m` : this.gone < 4150 ? 'IN THE EYE' : `OUT OF IT: ${left} m`) : `${left} m TO CHILE`;
    return `${{ house: '⭐', storm: '📡', andes: '🔥' }[s.land]} ${this.have} of ${this.total} · ${stage} · ${goal}`;
  }

  /** What the air does to the aircraft, in metres a second. */
  gust(): { x: number; y: number } {
    const s = this.strange, t = this.world.now() * 0.001;
    if (!s) return { x: 0, y: 0 };
    if (s.land === 'storm') {
      const k = 1 - this.calm, out = this.gone > 3000 ? 1.25 : 1;
      return { x: k * out * (Math.sin(t * 0.9) * 11 + Math.sin(t * 2.3) * 7), y: k * out * (Math.sin(t * 1.4) * 3.6 + Math.sin(t * 3.1) * 2.4) };
    }
    if (s.land === 'andes') {
      // Worst where the wind comes over the passes.
      const d = Math.abs(((this.gone - FIRST_PASS + PASS / 2) % PASS) - PASS / 2) / 130, k = 0.3 + Math.max(0, 1 - d) * 0.7;
      return { x: k * (Math.sin(t * 0.8) * 9 + Math.sin(t * 2.1) * 5), y: k * (Math.sin(t * 1.3) * 3.4 + Math.sin(t * 2.9) * 1.8) };
    }
    return { x: 0, y: this.lift };
  }

  /** 1 in the middle of the eye, 0 in the storm. */
  private get calm(): number {
    return smoothstep(this.gone, 1800, 2050) * (1 - smoothstep(this.gone, 4100, 4300));
  }

  mood(): Mood | null {
    const s = this.strange;
    if (s?.land === 'house') return { top: 0xe9ddc4, mid: 0xe9ddc4, hor: 0xe9ddc4, near: 220, far: 1000, sun: 1.5, sunColor: 0xffe6bd, hemi: 1.15, above: 0xfff1da, below: 0x8a6f55, night: 0.55, rain: 0, glow: 0, clouds: false };
    if (s?.land === 'volcano') {
      const flick = Math.sin(this.world.now() * 0.004) * 0.05, deep = smoothstep(this.gone, 150, 650);
      return { top: blend(0x4a4a52, 0x120c0e, deep), mid: blend(0x7a6a62, 0x34191a, deep), hor: blend(0xb08a6c, 0x7a2c14, deep), near: 90, far: lerp(620, 520, deep), sun: lerp(1.3, 0.75, deep), sunColor: 0xffb98a, hemi: lerp(0.9, 1.15, deep) + flick, above: blend(0xc9b3a6, 0x7d5a55, deep), below: blend(0x6a4a3a, 0xff5a1e, deep), night: 0.8, rain: 0, glow: 0.2, clouds: false };
    }
    if (s?.land !== 'storm') return null;
    // Three skies: under the storm, blind inside the wall, and blue in the eye.
    const k = this.calm, inside = Math.max(0, 1 - Math.abs(this.gone - 1870) / 130, 1 - Math.abs(this.gone - 4210) / 130);
    return {
      top: blend(0x20272d, 0x2f6fb0, k), mid: blend(0x39444b, 0x7fb2dc, k), hor: blend(blend(0x4d5a60, 0xc9dbe4, k), 0x59666d, inside), near: lerp(lerp(110, 220, k), 30, inside), far: lerp(lerp(470, 660, k), 210, inside),
      sun: lerp(0.95, 1.9, k), sunColor: blend(0xb8c8d0, 0xfff2dd, k), hemi: lerp(1.25, 1.05, k), above: blend(0x9fb0ba, 0xcfe4f4, k), below: blend(0x2f3d44, 0x3f6f86, k), night: 0.5 * (1 - k), rain: 1 - k, glow: k, clouds: false,
    };
  }

  update(dt: number): void {
    const s = this.strange, w = this.world;
    if (!s) return;
    const step = w.scroll() * dt, at = w.plane();
    this.gone += step;
    if (!this.finished) this.time += dt;
    for (; this.next < this.things.length && this.things[this.next].s - this.gone < SEEN; this.next++) this.raise(this.things[this.next], at);
    this.lift = 0;
    for (const t of this.things) {
      const g = t.group;
      if (!g) continue;
      g.position.z = at.z - (t.s - this.gone);
      if (g.position.z > 110) {
        w.drop(g);
        t.group = undefined;
        t.s = -Infinity;
        continue;
      }
      (g.userData.tick as ((dt: number) => void) | undefined)?.(dt);
      if (g.userData.tall && !g.userData.seen && g.position.z + (t.deep ?? 0) > at.z - 5) {
        g.userData.seen = true;
        S.ghost(g);
      }
      this.meet(t, g, at, dt);
    }
    this.weather(at, dt);
    this.move(s, at, dt);
    if (!this.finished && this.landed === null) this.ground(s.land, at);
    if (this.finished) return;
    if (s.land === 'volcano') {
      if (this.gone > LENGTH.volcano) {
        this.finished = true;
        w.earn(1000, 'SOMETHING IS MOVING IN THE LAVA', '');
        w.next();
      }
    } else if (this.gone > LENGTH[s.land]) this.end(s.land === 'house' ? 0 : this.medal(0));
  }

  private raise(t: Thing, at: THREE.Vector3): void {
    const g = (t.group = t.make());
    if (t.near) t.x = clamp(at.x + t.x, -this.reach + 20, this.reach - 20);
    g.position.set(t.x, t.y ?? 0, at.z - (t.s - this.gone));
    t.solids = g.userData.solids as S.Solid[] | undefined;
    t.deep = Math.max(0, ...(t.solids ?? []).map((q) => q[5] + q[2]));
    t.t = 0;
    this.world.add(g);
  }

  /** The aircraft and one of the things. */
  private meet(t: Thing, g: THREE.Group, at: THREE.Vector3, dt: number): void {
    const w = this.world, alt = w.alt(), dx = at.x - g.position.x, dz = at.z - g.position.z;
    if (t.kind === 'star' || t.kind === 'boost') {
      if (t.done || dz > 4) return;
      if (dz < -7) {
        t.done = true;
        this.streak = 0;
        return;
      }
      const wide = t.kind === 'star' ? 7 : 8.2;
      if (Math.hypot(dx, (alt + 0.5 - t.r!) * (t.kind === 'star' ? 1.2 : 1)) > wide) return;
      t.done = true;
      g.visible = false;
      w.burst(new THREE.Vector3(at.x, t.r!, at.z - 4), t.kind === 'star' ? 0xf2b544 : 0x6fd6ff);
      if (t.kind === 'boost') {
        this.boost = 2.1;
        this.have++;
        w.sound('boost', 0);
        w.earn(150, null, 'boosts');
      } else this.good(150, null, 'stars');
      return;
    }
    if (t.kind === 'buoy') {
      if (t.done || dz < -40) return;
      const fall = Math.sqrt((2 * Math.max(0.5, alt - 1.4)) / G), off = Math.hypot(dx, g.position.z + w.scroll() * fall - (at.z + 7 * fall * fall));
      (g.userData.paint as THREE.MeshBasicMaterial[])[0].color.setHex(off < 9 ? 0x5fe05a : 0xff7a1a);
      if (Math.random() < dt * 5) w.puff(g.position.clone().setY(8), 0xff8a3c, 2.4, 1.8);
      return;
    }
    if (t.kind === 'fire') {
      if (Math.random() < dt * 5) w.puff(g.position.clone().add(new THREE.Vector3(0, 7, 0)), 0x4b4644, 2.6, 1.8);
      if (t.done || dz > 1) return;
      t.done = true;
      const near = Math.abs(dx) < 21 && alt < g.position.y + 18;
      if (near) this.good(250, null, 'bonfires');
      else {
        this.streak = 0;
        w.sound('miss', 0);
        w.say(Math.abs(dx) < 21 ? 'TOO HIGH OVER THE FIRE' : 'TOO FAR FROM THE FIRE');
      }
      return;
    }
    if (t.kind === 'thermal') {
      if (Math.hypot(dx, dz) < t.r!) this.lift = 30;
      return;
    }
    if (t.kind === 'spout') {
      t.t! += dt;
      g.position.x = t.x + Math.sin(t.t! * 0.7 + t.s) * 14;
      const mid = g.position.x + (g.userData.lean as (y: number) => number)(alt), wide = (g.userData.wide as (y: number) => number)(alt);
      if (!t.struck && Math.abs(dz) < wide + 1 && Math.abs(at.x - mid) < wide + 2) this.hit(t);
      return;
    }
    if (t.kind === 'vent') {
      // Two seconds of nothing, a cough, and then up it goes.
      t.t! += dt;
      const c = (t.t! + t.s * 0.01) % 3.4, jet = g.userData.jet as THREE.Mesh, on = c > 1.9;
      jet.visible = on;
      jet.scale.y = clamp((c - 1.9) * 5, 0.05, 1) * (c > 3.1 ? (3.4 - c) / 0.3 : 1);
      jet.position.y = 20 * jet.scale.y;
      if (c > 1.3 && Math.random() < dt * 24) w.puff(g.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 5, on ? 36 : 4, (Math.random() - 0.5) * 5)), Math.random() < 0.5 ? 0xff8a2a : 0x4a3a36, on ? 4 : 2, 0.9, new THREE.Vector3((Math.random() - 0.5) * 16, on ? 4 : 12, 0));
      if (on && !t.struck && Math.hypot(dx, dz) < 6.6 && alt < 40 * jet.scale.y) this.hit(t);
    }
    if (t.kind === 'train') {
      t.t! += dt;
      g.position.x = t.x + Math.max(0, SEEN - (t.s - this.gone)) * 0.19;
    }
    if (t.kind === 'cat') this.cat(t, g, at, alt, dt);
    if (t.kind === 'fan' && !t.struck && Math.abs(alt - 31) < 2.4) {
      const d = Math.hypot(dx, dz);
      const turn = ((Math.atan2(-dz, dx) - (g.userData.fan as THREE.Group).rotation.y) % (Math.PI / 2) + Math.PI / 2) % (Math.PI / 2);
      if (d < 41 && Math.min(turn, Math.PI / 2 - turn) * d < 6.5) this.hit(t);
    }
    if (t.kind === 'shelf') this.shelf(t, dx, dz, alt);
    if (t.struck || this.landed !== null) return;
    const px = at.x - g.position.x, y0 = g.position.y;
    for (const [x, y, z, a, h, d] of t.solids ?? []) {
      if (Math.abs(px - x) < a + 2.4 && Math.abs(dz - z) < d + 1.6 && alt + 1.3 > y0 + y - h && alt - 0.5 < y0 + y + h) return this.hit(t);
    }
  }

  private hit(t: Thing | null): void {
    if (t) t.struck = true;
    if (!this.world.hurt()) return;
    this.streak = 0;
    this.slow = 1;
    this.boost = 0;
  }

  private good(points: number, text: string | null, tally: string): void {
    const w = this.world, marks = this.strange!.marks, before = marks.filter((m) => this.have >= m).length;
    this.have++;
    this.streak++;
    w.sound('good', this.streak);
    w.earn(points, text, tally);
    if (this.streak % 5 === 0) w.earn(this.streak * 50, `${this.streak} IN A ROW!  +${this.streak * 50}`, '');
    const after = marks.filter((m) => this.have >= m).length;
    if (after > before) w.say(`${MEDALS[after]} ${['', 'BRONZE', 'SILVER', 'GOLD'][after]}!`);
  }

  /** It follows with its eyes, crouches, and strikes at whatever comes within reach. */
  private cat(t: Thing, g: THREE.Group, at: THREE.Vector3, alt: number, dt: number): void {
    const w = this.world, { head, tail, paw } = g.userData as Record<'head' | 'tail' | 'paw', THREE.Group>, dx = at.x - g.position.x, dz = at.z - g.position.z;
    tail.rotation.y = Math.sin(w.now() * 0.004) * 0.6;
    head.rotation.y = damp(head.rotation.y, clamp(Math.atan2(dx, Math.max(20, dz)), -0.9, 0.9), 6, dt);
    head.rotation.x = damp(head.rotation.x, clamp((39 - alt) / 90, -0.2, 0.5), 6, dt);
    if (!t.done && dz < 105) {
      t.done = true;
      t.t = 0;
      t.side = dx < 4 ? -1 : 1;
      w.sound('meow', 0);
      w.say('MIND THE CAT!');
    }
    if (!t.done) return;
    t.t! += dt;
    // The paw goes up first, which is the warning, and then across.
    const a = t.t! < 0.95 ? smoothstep(t.t!, 0, 0.5) * -0.5 : t.t! < 2.1 ? lerp(-0.5, 1.75, smoothstep(t.t!, 0.95, 1.25)) : 1.75 * (1 - smoothstep(t.t!, 2.1, 2.8));
    paw.rotation.z = a * t.side!;
    if (t.struck || t.t! < 1.05 || t.t! > 2.3 || Math.abs(dz - 8) > 9) return;
    for (let i = 1; i <= 4; i++) {
      const l = i * 6.5;
      if (Math.hypot(dx - (4.6 + Math.sin(a * t.side!) * l), alt - (24 - Math.cos(a) * l)) < 6) {
        this.hit(t);
        w.say('THE CAT GOT YOU!');
        return;
      }
    }
  }

  /** Coming in over the bookcase: low and level enough, and the wheels touch. */
  private shelf(t: Thing, dx: number, dz: number, alt: number): void {
    const { h, w: wide, d } = S.SHELF, w = this.world;
    if (this.landed !== null || this.finished) return;
    if (Math.abs(dx) < wide - 1 && Math.abs(dz) < d - 6 && alt <= h + 1.3 && alt > h - 1.6 && !t.struck) {
      this.landed = h + 0.5;
      (t.group!.userData.arrow as THREE.Object3D).visible = false;
      w.earn(1000, 'DOWN ON THE BOOKCASE!  +1000', '');
      this.finished = true;
      this.told = w.now() + 1300;
      return;
    }
    if (!t.done && dz < -d - 10) {
      t.done = true;
      this.tries++;
      if (this.tries < 3) w.say(this.tries === 1 ? 'MISSED IT. THERE IS ANOTHER ONE AHEAD' : 'ONE MORE BOOKCASE LEFT');
    }
  }

  /** Speed, and the marks it leaves. */
  private move(s: Strange, at: THREE.Vector3, dt: number): void {
    const w = this.world;
    this.boost = Math.max(0, this.boost - dt);
    this.slow = Math.max(0, this.slow - dt / 2.4);
    if (s.land === 'canyon') {
      const low = 1 - clamp((w.alt() - 3) / 33, 0, 1);
      this.pace = (lerp(1.05, 1.5, smoothstep(this.gone, 200, 6200)) * lerp(0.84, 1.16, low) + Math.min(1, this.boost) * 0.42) * (1 - this.slow * 0.6);
      if (this.finished) this.pace = 1;
      if (w.now() > this.nextTrailAt && (low > 0.72 || this.boost)) {
        this.nextTrailAt = w.now() + 55;
        w.puff(new THREE.Vector3(at.x + (Math.random() - 0.5) * 7, heightAt('canyon', at.x, this.gone) + 0.8, at.z + 7), this.boost ? 0xbfeaff : 0xd9b184, 2.2, 0.8);
      }
    } else if (this.landed !== null) {
      this.pace = 0;
      if (this.told && w.now() > this.told) {
        this.told = 0;
        w.over(this.medal(0));
      }
    } else this.pace = 1;
  }

  /** The ground itself. */
  private ground(land: Land, at: THREE.Vector3): void {
    if (land === 'house' || land === 'storm') return;
    const w = this.world, alt = w.alt(), h = heightAt(land, at.x, this.gone);
    if (alt > h + 0.7) return;
    this.hit(null);
    // Back into the open: towards the middle of the way if a wall was in it, and over whatever is left.
    const mid = pathAt(land, this.gone), in_ = widthAt(land, this.gone) - 4, u = at.x - mid;
    if (Math.abs(u) > in_) at.x = mid + Math.sign(u) * in_;
    w.setAlt(Math.max(alt, heightAt(land, at.x, this.gone) + 4));
  }

  private weather(at: THREE.Vector3, dt: number): void {
    const w = this.world, now = w.now(), land = this.strange!.land;
    if (this.eye) {
      this.eye.position.x = at.x * 0.6;
      this.eye.position.z = at.z + 30;
      const k = this.calm;
      (this.eye.userData.show as (a: number, l: number, haze: number) => void)(1, k, this.mood()!.hor);
      this.squall!.position.set(at.x, 0, at.z);
      (this.squall!.userData.blow as (dt: number, much: number) => void)(dt, 1 - k);
      if (k < 0.3 && now > this.nextStrikeAt) {
        this.nextStrikeAt = now + 1500 + Math.random() * 3600;
        w.strike();
      }
      if (this.told === 0 && this.gone > 1980) {
        this.told = 1;
        w.say('THE EYE. DROP YOUR INSTRUMENTS WITH X');
      } else if (this.told === 1 && this.gone > 4020) {
        this.told = 2;
        w.say('⚠ HERE COMES THE OTHER WALL');
      }
    }
    if (land !== 'volcano') return;
    if (now > this.nextRockAt && this.gone > 420) {
      this.nextRockAt = now + (this.finished ? 2900 : lerp(1500, 820, smoothstep(this.gone, 500, 3400))) * (0.7 + Math.random() * 0.6);
      this.throwRock(at);
    }
    for (let i = this.rocks.length - 1; i >= 0; i--) {
      const r = this.rocks[i], p = r.group.position;
      r.vel.y -= 11 * dt;
      p.addScaledVector(r.vel, dt);
      r.group.rotation.x += 3 * dt;
      r.group.rotation.z += 2 * dt;
      if (now > r.hot) {
        r.hot = now + 60;
        w.puff(p, Math.random() < 0.6 ? 0xff7a22 : 0x4a3834, r.r * 1.1, 0.55, new THREE.Vector3(0, 2, 0));
      }
      if (r.mark) r.mark.scale.setScalar(1 + Math.max(0, r.at - now) / 1100);
      if (r.mark && now > r.at) {
        w.drop(r.mark);
        r.mark = null;
      }
      const near = p.distanceTo(at) < r.r + 2.2;
      if (near) this.hit(null);
      if (!near && p.y > 0.5 && p.z < 60) continue;
      if (!near && p.y <= 0.5) w.explode(p.clone().setY(1), 5);
      this.lose(i);
    }
  }

  private lose(i: number): void {
    const [r] = this.rocks.splice(i, 1);
    if (r.mark) this.world.drop(r.mark);
    this.world.gone(r.part);
  }

  /** Aimed at where the aircraft is, or near it; the ring shows where, at the height it is flying. */
  private throwRock(at: THREE.Vector3): void {
    const w = this.world, T = 2.5, r = 2.2 + Math.random() * 1.4, group = S.makeLavaBomb(r), to = new THREE.Vector3(clamp(at.x + (Math.random() - 0.5) * 44, -150, 150), Math.max(4, at.y), at.z);
    const from = new THREE.Vector3(to.x + (Math.random() - 0.5) * 90, 78, -340);
    group.position.copy(from);
    const vel = to.clone().sub(from).divideScalar(T);
    vel.y += (11 * T) / 2;
    const mark = S.makeWarning(4.4);
    mark.position.copy(to);
    w.add(mark);
    this.rocks.push({ part: w.rock(group, 2, r + 1.6), group, vel, r, mark, at: w.now() + T * 1000, hot: 0 });
  }

  /** One of the rocks has been hit. False if it was not one of them. */
  shot(part: R, damage: number): boolean {
    const i = this.rocks.findIndex((r) => r.part === part);
    if (i < 0) return false;
    const r = this.rocks[i];
    if ((r.group.userData.took = (r.group.userData.took ?? 0) + damage) < 2) return true;
    this.world.explode(r.group.position.clone(), 6);
    this.world.earn(75, null, 'rocks');
    this.lose(i);
    return true;
  }

  /** An instrument has reached the water. */
  dropped(at: THREE.Vector3): boolean {
    const d = (t: Thing): number => Math.hypot(t.group!.position.x - at.x, t.group!.position.z - at.z);
    const t = this.things.filter((q) => q.kind === 'buoy' && q.group && !q.done && d(q) < 13).sort((a, b) => d(a) - d(b))[0];
    if (!t || this.finished) return false;
    t.done = true;
    (t.group!.userData.paint as THREE.MeshBasicMaterial[])[0].color.setHex(0x5fe05a);
    const fine = d(t) < 5;
    this.good(fine ? 500 : 300, fine ? '📡 RIGHT ON THE BUOY!  +500' : '📡 IT IS SENDING  +300', 'sondes');
    if (fine) this.world.earn(0, null, 'fine');
    return true;
  }

  private end(medal: Medal): void {
    this.finished = true;
    this.world.over(medal);
  }
}

// ---------------------------------------------------------------- where everything stands

const LAYOUT: Record<Land, (rnd: () => number) => Thing[]> = {
  house: () => {
    const list: Thing[] = [], put = (s: number, x: number, make: () => THREE.Group, kind?: Thing['kind']): unknown => list.push({ s, x, make, kind });
    ROOMS.slice(0, -1).forEach((r, i) => put((i + 1) * ROOM, 0, () => S.makeDoorway(r.door, ROOMS[i].wall)));
    // Kitchen
    put(330, 0, () => S.makeCounter(1)); put(420, 0, () => S.makeFridge(-1)); put(690, 0, () => S.makeCounter(-1));
    put(540, -18, () => S.makeTable('kitchen')); put(540, 50, () => S.makeChair(0xd0a066, 3)); put(612, -30, () => S.makeChair(0xd0a066, 2));
    put(760, 16, () => S.makeHanging('pans')); put(910, -48, () => S.makePlant());
    // Dining room
    put(1270, 0, () => S.makeTable('dining'));
    for (const [s, x, t] of [[1230, -56, 1], [1310, -56, 1], [1230, 56, 3], [1310, 56, 3]]) put(s, x, () => S.makeChair(0x6b4329, t));
    put(1560, -14, () => S.makeFan(), 'fan'); put(1770, 26, () => S.makeFan(), 'fan'); put(1880, 78, () => S.makePlant());
    // Living room
    put(2230, 0, () => S.makeSofa(1)); put(2260, 6, () => S.makeTable('coffee')); put(2330, -52, () => S.makeFloorLamp()); put(2430, 0, () => S.makeTelly(-1));
    put(2560, -10, () => S.makeCat(), 'cat'); put(2770, 22, () => S.makeHanging('lamp')); put(2760, 0, () => S.makeSofa(-1, 0xb5653a));
    // Playroom
    put(3190, 22, () => S.makeBlockGate(0)); put(3330, -26, () => S.makeBlockGate(1)); put(3470, 12, () => S.makeBlockGate(2));
    put(3600, 0, () => { const g = S.makeToyTrack(); return g; }); put(3600, -112, () => S.makeToyTrain(), 'train');
    put(3570, -34, () => S.makeHanging('plane')); put(3720, 46, () => S.makeTeddy()); put(3790, -24, () => S.makeHanging('plane')); put(3880, -30, () => S.makeCat(), 'cat');
    // Study
    put(4230, -28, () => S.makeTable('desk')); put(4230, 52, () => S.makeGlobe()); put(4370, 44, () => S.makeBooks(6, 2)); put(4420, -42, () => S.makeBooks(4, 5)); put(4430, 0, () => S.makeSofa(1, 0x7a3b30));
    put(4720, 24, () => S.makeBookshelf(), 'shelf'); put(4960, 66, () => S.makeGlobe()); put(5120, -30, () => S.makeBookshelf(), 'shelf'); put(5340, 60, () => S.makeBooks(5, 1)); put(5520, 14, () => S.makeBookshelf(), 'shelf');
    for (const [s, x, y] of [
      [300, 0, 16], [410, -8, 11], [540, -18, 10], [650, 4, 18], [760, 16, 12], [880, 28, 22], [1000, 32, 14],
      [1120, 14, 10], [1240, 0, 10], [1310, 0, 10], [1430, -24, 22], [1560, -14, 18], [1670, 12, 26], [1770, 26, 17], [1890, -10, 26], [2000, -36, 15],
      [2130, -14, 12], [2260, 6, 5.5], [2400, 14, 18], [2560, 34, 33], [2670, 30, 22], [2770, 22, 15], [2890, 32, 24], [3000, 38, 15],
      [3190, 22, 12], [3330, -26, 12], [3470, 12, 12], [3610, 16, 25], [3720, 8, 18], [3880, 24, 33], [4000, 0, 18],
      [4110, -12, 14], [4230, -28, 10], [4370, -10, 20],
    ]) list.push({ s, x, r: y, kind: 'star', make: () => S.makeStar(y) });
    return list;
  },

  canyon: (rnd) => {
    const list: Thing[] = [], mid = (s: number): number => pathAt('canyon', s), half = (s: number): number => widthAt('canyon', s);
    for (const [s, under] of [[900, 20], [1900, 17], [2900, 16], [4300, 15], [5600, 14], [6750, 13]]) list.push({ s, x: mid(s), make: () => S.makeRockArch(half(s), under) });
    for (const [s, y] of [[1400, 19], [3400, 15], [4960, 21], [6180, 14]]) list.push({ s, x: mid(s), make: () => S.makeRopeBridge(half(s), y) });
    [1150, 2300, 2600, 3780, 4640, 5290, 6440, 7060].forEach((s, i) => list.push({ s, x: mid(s) + [9, -10, 10, 0, -8, 8, 0, -7][i], make: () => S.makeSpire(46, i < 4 ? 6.5 : 5, i) }));
    const busy = [900, 1900, 2900, 4300, 5600, 6750, 1400, 3400, 4960, 6180, 1150, 2300, 2600, 3780, 4640, 5290, 6440, 7060];
    for (let s = 420; s < 7400; s += 330 + rnd() * 120) {
      const at = busy.find((b) => Math.abs(b - s) < 90) ? s + 150 : s, y = 7 + rnd() * 17, x = mid(at) + (rnd() - 0.5) * (half(at) - 9) * 1.3;
      if (busy.some((b) => Math.abs(b - at) < 60)) continue;
      list.push({ s: at, x, y: 0, r: y, kind: 'boost', make: () => S.makeBoost(y) });
    }
    for (let s = 200, i = 0; s < 7500; s += 70 + rnd() * 90, i++) {
      const side = rnd() < 0.5 ? -1 : 1, seed = i;
      list.push({ s, x: mid(s) + side * (half(s) - 2.5), make: () => S.makeCactus(seed) });
    }
    list.push({ s: LENGTH.canyon - 10, x: mid(LENGTH.canyon), make: () => S.makeFinish(half(LENGTH.canyon) - 2) });
    return list;
  },

  storm: (rnd) => {
    const list: Thing[] = [];
    [[720, 30], [930, -22], [1120, 6], [1300, 34], [1460, -14], [1610, 12], [4480, 0], [4610, -30], [4740, 24], [4860, -8], [4980, 32], [5100, -26], [5220, 4], [5340, 28], [5460, -20]]
      .forEach(([s, x]) => list.push({ s, x, near: true, kind: 'spout', make: () => S.makeWaterspout() }));
    let x = 0, turn = 1;
    for (let i = 0; i < 10; i++) {
      x = clamp(x + turn * (18 + rnd() * 34), -110, 110);
      if (rnd() < 0.55) turn = -turn;
      list.push({ s: 2260 + i * 188, x, kind: 'buoy', make: () => S.makeBuoy() });
    }
    return list;
  },

  andes: (rnd) => {
    const list: Thing[] = [];
    for (let i = 0; i < 9; i++) {
      const s = FIRST_PASS + i * PASS, x = pathAt('andes', s);
      list.push({ s, x, y: heightAt('andes', x, s) - 0.3, kind: 'fire', make: () => S.makeBonfire() });
      const v = s - PASS / 2, u = pathAt('andes', v) + (rnd() - 0.5) * 60;
      list.push({ s: v, x: u, y: heightAt('andes', u, v) - 0.2, kind: 'fire', make: () => S.makeBonfire() });
      if (i % 2 === 0) {
        const h = v + 90, q = pathAt('andes', h) + (i % 4 ? 28 : -28);
        list.push({ s: h, x: q, y: heightAt('andes', q, h) - 0.4, make: () => S.makeHuts(i) });
      }
    }
    list.push({ s: LENGTH.andes - 40, x: pathAt('andes', LENGTH.andes - 40), y: 0.2, make: () => S.makeFlarepath() });
    return list;
  },

  volcano: (rnd) => {
    const list: Thing[] = [];
    let last = 0;
    for (let s = 700, i = 0; s < 3650; s += 105 + rnd() * 45, i++) {
      const x = (last = -Math.sign(last || 1) * rnd() * 34), what = [0, 1, 2, 0, 3, 1, 0, 2][i % 8], seed = i;
      if (what === 0) list.push({ s, x, near: true, kind: 'vent', make: () => S.makeVent() });
      else if (what === 1) list.push({ s, x, near: true, make: () => S.makeSpire(34 + rnd() * 14, 6, seed, true) });
      else if (what === 2) {
        // Hot air, and something overhead to be thrown against.
        list.push({ s, x: x * 0.5, near: true, r: 17, kind: 'thermal', make: () => S.makeThermal(17) });
      } else list.push({ s: s + 20, x: x * 0.4, near: true, make: () => S.makeRockArch(34, 17, true) });
    }
    return list;
  },
};
