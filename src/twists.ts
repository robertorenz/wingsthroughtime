import * as THREE from 'three';
import { caves } from './cavern';
import { clock } from './clockwork';
import { dinos } from './dinosaurs';
import { martians as london } from './martians';
import { newyork } from './newyork';
import { frisco } from './frisco';
import { chicago } from './chicago';
import { washington } from './washington';
import { mexico } from './mexico';
import { fair } from './midnight';
import { farm } from './farm';
import { mall } from './mall';
import { peak } from './peak';
import { river } from './river';
import { sun } from './sun';
import { titanic } from './titanic';
import type { PlaneType } from './planes';
import type { Mood, Oddity, Thing } from './strange';
import { LENGTH, heightAt, pathAt, widthAt, type Land } from './scenery/oddland';
import * as S from './scenery/strange';
import * as W from './scenery/wonders';

/** The second set of strange levels: what stands where in each, and the rules that are its own. */

export type Late = Exclude<Land, 'house' | 'canyon' | 'storm' | 'volcano' | 'andes'>;

/** What a level does differently. All of it is optional; what is missing goes the usual way. */
export interface Twist<R> {
  begin?(): void;
  update?(dt: number, at: THREE.Vector3): void;
  /** The aircraft and one of the things; `dz` is below zero while it lies ahead. True if there is nothing more to be done about it. */
  meet?(t: Thing, g: THREE.Group, dx: number, dz: number, alt: number, dt: number): boolean;
  /** What stands in the line at the top, or only the middle of it. */
  text?(): string;
  stage?(): string;
  mood?(): Mood;
  gust?(): { x: number; y: number };
  /** How much of its usual turning, climbing and diving the aircraft has. */
  hand?(): [number, number, number];
  pace?(): number;
  /** X has been pressed. What it returns falls to the ground. */
  press?(): THREE.Group | null;
  dropped?(at: THREE.Vector3): boolean;
  shot?(part: R, damage: number, at: THREE.Vector3): boolean;
  /** Something has been shot down or sunk. */
  killed?(key: string): void;
  /** Down on a carrier. */
  aboard?(): void;
  /** What is thrown in this place, where that is not lava. */
  rock?(size: number): THREE.Group;
  reset?(): void;
}

const { clamp, smoothstep, lerp, damp } = THREE.MathUtils;
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const A = new THREE.Color(), B = new THREE.Color();
const blend = (a: number, b: number, t: number): number => A.setHex(a).lerp(B.setHex(b), t).getHex();
const bar = (v: number): string => '▰'.repeat(Math.round(clamp(v, 0, 1) * 6)).padEnd(6, '▱');
const DAY: Mood = { top: 0x3f86c8, mid: 0x8fc3e6, hor: 0xdcecf2, near: 140, far: 660, sun: 1.7, sunColor: 0xfff2dd, hemi: 1, above: 0xcfe4f4, below: 0x5a5a40, night: 0, rain: 0, glow: 0.4, clouds: true };

type Make = <R>(o: Oddity<R>) => Twist<R>;

// ---------------------------------------------------------------- Antarctica

const ice: Make = (o) => {
  let aurora: THREE.Mesh | null = null, told = 0;
  /** 1 in the middle of the whiteout. */
  const white = (): number => smoothstep(o.gone, 1350, 1700) * (1 - smoothstep(o.gone, 4080, 4380));
  return {
    begin: () => o.world.add((aurora = W.makeAurora())),
    reset: () => { if (aurora) o.world.drop(aurora); },
    update: (dt, at) => {
      const k = white();
      aurora!.position.set(at.x * 0.7, 118, at.z - 600);
      (aurora!.userData.show as (dt: number, a: number) => void)(dt, 1 - k);
      if (told === 0 && k > 0.2) { told = 1; o.world.say('⚠ WHITEOUT. TRUST THE FLARES'); }
      if (told === 1 && o.gone > 4250) { told = 2; o.world.say('THE CAMP! LAND BETWEEN THE GREEN LIGHTS'); }
    },
    gust: () => { const k = white(), t = o.world.now() * 0.001; return { x: k * (Math.sin(t * 0.7) * 7 + Math.sin(t * 1.9) * 4), y: k * Math.sin(t * 1.2) * 2 }; },
    stage: () => (o.gone < 1400 ? 'OVER THE ICE' : o.gone < 4200 ? 'WHITEOUT: FOLLOW THE FLARES' : 'LAND AT THE CAMP'),
    mood: () => {
      const k = white();
      return { ...DAY, top: blend(0x10243f, 0xb4c0c8, k), mid: blend(0x2f5a80, 0xc6d0d6, k), hor: blend(0x9fb9d0, 0xd3dbdf, k), near: lerp(150, 12, k), far: lerp(660, 165, k), sun: lerp(1.05, 0.5, k), sunColor: 0xffd9b8, hemi: lerp(0.95, 1.35, k), above: 0xb6d3ee, below: 0x7f97ab, night: 0.55, clouds: false };
    },
  };
};

// ---------------------------------------------------------------- Mars

const mars: Make = (o) => {
  let vx = 0, wind = 1, stalled = false;
  const dust = (): number => smoothstep(o.gone, 2900, 3250) * (1 - smoothstep(o.gone, 4050, 4400));
  return {
    update: (dt) => {
      const w = o.world, side = w.held('ArrowRight') ? 1 : w.held('ArrowLeft') ? -1 : 0, up = w.held('ArrowUp'), down = w.held('ArrowDown');
      vx = damp(vx, side * 40, side ? 1.25 : 0.85, dt);
      wind = clamp(wind + (down ? 0.5 : up ? -0.36 : 0.13) * dt, 0, 1);
      if (!stalled && wind <= 0.02) { stalled = true; w.say('⚠ STALL! NOSE DOWN FOR SPEED'); w.sound('miss', 0); }
      if (stalled && wind > 0.4) stalled = false;
    },
    hand: () => [0, stalled ? 0 : 0.75, 0.9],
    gust: () => { const k = dust(), t = o.world.now() * 0.001; return { x: vx + k * Math.sin(t * 1.1) * 7, y: (stalled ? -13 : 0) + k * Math.sin(t * 1.7) * 2.4 }; },
    pace: () => 0.92 + wind * 0.18,
    stage: () => `SPEED ${bar(wind)}${stalled ? ' STALL!' : ''} · ${Math.max(0, Math.round((LENGTH.mars - o.gone) / 10) * 10)} m TO THE BASE`,
    mood: () => { const k = dust(); return { ...DAY, top: blend(0x8f6f58, 0x8a5a3a, k), mid: blend(0xc99a72, 0xa86c44, k), hor: blend(0xe3bd94, 0xb5764a, k), near: lerp(130, 40, k), far: lerp(650, 250, k), sun: lerp(1.6, 0.8, k), sunColor: 0xffe3c4, hemi: 0.95, above: 0xf0cda8, below: 0x7a4026, night: k * 0.4, clouds: false }; },
  };
};

// ---------------------------------------------------------------- above the clouds

const isles: Make = (o) => {
  let speed = 0.62, next = 0;
  return {
    hand: () => [0.95, 0.12, 0.8],
    pace: () => speed,
    gust: () => ({ x: Math.sin(o.world.now() * 0.0009) * 2, y: o.lift ? 13 : o.world.held('ArrowUp') ? -1.5 : -2.7 }),
    update: (dt, at) => {
      const w = o.world;
      // Nose down is the only throttle that it has.
      speed = damp(speed, w.held('ArrowDown') ? 0.86 : w.held('ArrowUp') ? 0.5 : 0.62, 1.6, dt);
      if (w.alt() < 1.6 && o.landed === null) {
        for (let i = 0; i < 8; i++) w.puff(at.clone(), 0xffffff, 4, 1, V((Math.random() - 0.5) * 26, 9, (Math.random() - 0.5) * 20));
        o.hit(null);
        w.setAlt(17);
        w.say('INTO THE CLOUDS! FIND WARM AIR');
      }
      if (o.lift && w.now() > next) { next = w.now() + 700; w.sound('lift', 0); }
    },
    stage: () => (o.lift ? 'WARM AIR: UP YOU GO' : o.gone > 2950 ? 'LAND ON THE AIRSHIP' : `NO ENGINE · ${Math.max(0, Math.round((3150 - o.gone) / 10) * 10)} m TO THE HARBOUR`),
    mood: () => ({ ...DAY, top: 0x2f6fae, mid: 0x9cc6e4, hor: 0xf6dcc0, near: 170, far: 680, sun: 1.75, sunColor: 0xffe2b8, hemi: 1.05, above: 0xd6e8f6, below: 0xb9a9a4, glow: 0.7 }),
  };
};

// ---------------------------------------------------------------- the lost world

const jungle: Make = <R>(o: Oddity<R>): Twist<R> => {
  let rex: THREE.Group | null = null, head: R | null = null, hp = 0, t = 0, x = 0, z = -240, aim = 0, act: 'walk' | 'roar' | 'kick' | 'charge' = 'walk', since = 0, step = 0, asleep = 0, bitten = false;
  const FULL = 120, flock: { part: R; group: THREE.Group; v: THREE.Vector3; hp: number }[] = [];
  const spot = new THREE.Group(), doing = (a: typeof act): void => { act = a; since = 0; bitten = false; };
  const lose = (i: number): void => { const [f] = flock.splice(i, 1); o.world.gone(f.part); };
  let nextFlock = 900;
  return {
    reset: () => { if (rex) o.world.drop(rex); o.world.bar(null, 0); o.steady = false; },
    rock: (size) => { const k = new S.Things(); S.boulder(k, 0, 0, 0, size, size, size, 0x7d7060, size * 9); return new THREE.Group().add(k.build()); },
    meet: (th, g, dx, dz, alt, dt) => {
      if (th.kind !== 'rex') return false;
      // One that stands beside the river and snaps at whatever comes past below its chin.
      const { head: h, jaw, tail } = g.userData as Record<'head' | 'jaw' | 'tail', THREE.Group>;
      th.t! += dt;
      g.rotation.y = damp(g.rotation.y, Math.atan2(dx, Math.max(12, -dz)), 3, dt);
      tail.rotation.y = Math.sin(th.t! * 2) * 0.3;
      if (!th.done && dz > -125) { th.done = true; th.t = 0; o.world.sound('roar', 0); o.world.say('⚠ TOO LOW AND HE HAS YOU'); }
      const near = th.done && dz > -46 && dz < 6 && Math.abs(dx) < 26;
      h.rotation.x = damp(h.rotation.x, near ? 0.62 : -0.1, 7, dt);
      jaw.rotation.x = damp(jaw.rotation.x, near ? 0.25 + Math.abs(Math.sin(th.t! * 9)) * 0.6 : 0.12, 14, dt);
      if (!th.struck && near && Math.abs(dx) < 15 && dz > -24 && alt < 26) { o.hit(th); o.world.say('SNAP!'); }
      return true;
    },
    update: (dt, at) => {
      const w = o.world;
      if (!rex && o.gone > nextFlock && o.gone < 3300) {
        nextFlock += 520;
        const side = Math.random() < 0.5 ? -1 : 1, y = clamp(w.alt() + (Math.random() - 0.5) * 8, 12, 33);
        w.sound('screech', 0);
        for (let i = 0; i < 4; i++) {
          const g = W.makePtero(1.15);
          g.position.set(at.x - side * (150 + i * 15), y + i * 1.6, at.z - 210 - i * 14);
          g.rotation.y = side * 0.95;
          flock.push({ part: w.rock(g, 2, 4.4), group: g, v: V(side * 52, 0, 72), hp: 2 });
        }
      }
      for (let i = flock.length - 1; i >= 0; i--) {
        const f = flock[i], p = f.group.position;
        (f.group.userData.tick as (dt: number) => void)(f.hp > 0 ? dt : dt * 0.12);
        if (f.hp <= 0) f.v.y -= 14 * dt; // asleep on the wing, and gliding down
        p.addScaledVector(f.v, dt);
        const near = f.hp > 0 && p.distanceTo(at) < 5.4;
        if (near) o.hit(null);
        if (near || p.z > 60 || p.y < 1) lose(i);
      }
      if (o.gone < LENGTH.jungle - 260) return;
      if (!rex) {
        rex = W.makeRex();
        w.add(rex);
        head = w.rock(spot, 999, 9);
        hp = FULL;
        x = at.x;
        o.steady = true;
        w.say('⚠ THE KING OF THE VALLEY');
        w.sound('roar', 0);
        doing('walk');
      }
      t += dt;
      since += dt;
      const u = rex.userData as Record<'body' | 'head' | 'jaw' | 'tail' | 'mouth', THREE.Group> & { legs: THREE.Group[]; arms: THREE.Group[] };
      if (asleep) {
        asleep += dt;
        const k = smoothstep(asleep, 0, 2);
        u.body.rotation.z = k * 1.35;
        u.body.position.y = lerp(24, 7, k);
        u.jaw.rotation.x = 0.1 + Math.sin(t * 2) * 0.07;
        z += w.scroll() * dt * smoothstep(asleep, 1.6, 3);
        rex.position.set(x, 0, at.z + z);
        if (asleep > 1.8 && !o.finished) o.end(o.medal(w.hits()));
        return;
      }
      // Driven back up the valley, roaring, throwing what lies about, and now and then having enough of it.
      const goal = act === 'charge' && since > 0.9 && since < 1.9 ? -14 : -128;
      z = damp(z, goal, act === 'charge' ? (goal > -50 ? 3.4 : 1.7) : 1.3, dt);
      if (act !== 'charge') x = damp(x, clamp(at.x, -80, 80) * 0.7 + Math.sin(t * 0.5) * 22, 1.1, dt);
      else x = damp(x, aim, 3, dt);
      const stride = t * (act === 'charge' ? 11 : 5.4);
      u.legs.forEach((l, i) => { l.rotation.x = Math.sin(stride + i * Math.PI) * 0.55; });
      u.arms.forEach((l, i) => { l.rotation.x = Math.sin(t * 7 + i) * 0.3; });
      u.body.position.y = 24 + Math.abs(Math.sin(stride)) * 1.6;
      u.body.rotation.x = damp(u.body.rotation.x, act === 'charge' && since > 0.9 ? 0.3 : act === 'roar' && since > 0.35 ? 0.3 : 0, 5, dt);
      u.tail.rotation.y = Math.sin(t * 2.3) * 0.35;
      const open = act === 'roar' && since > 0.35;
      u.jaw.rotation.x = damp(u.jaw.rotation.x, open ? 0.85 : act === 'charge' ? 0.3 + Math.abs(Math.sin(t * 12)) * 0.5 : 0.12, 12, dt);
      ((u.mouth as unknown as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = damp(((u.mouth as unknown as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity, open ? 0.95 : 0, 8, dt);
      rex.position.set(x, 0, at.z + z);
      rex.rotation.y = clamp((at.x - x) / 130, -0.4, 0.4);
      rex.updateMatrixWorld(true);
      u.head.localToWorld(spot.position.set(0, -0.6, 8));
      if (!bitten && act === 'charge' && z > -34 && Math.abs(at.x - x) < 15 && at.y < 44) { bitten = true; o.hit(null); w.say('HE GOT YOU!'); }
      if (act === 'kick' && since > 0.5 && !bitten) {
        bitten = true;
        for (const d of [-20, 0, 20]) o.throwRock(at, V(x, 6, at.z + z), d);
      }
      if (since > { walk: 1.6, roar: 3.1, kick: 2.6, charge: 3.4 }[act]) {
        const to = (['roar', 'kick', 'roar', 'charge'] as const)[step % 4];
        if (act === 'walk') step++;
        doing(act === 'walk' ? to : 'walk');
        if ((act as string) === 'roar') w.sound('roar', 0);
        if ((act as string) === 'charge') { aim = at.x; w.say('⚠ HE IS CHARGING! GET ASIDE'); w.sound('miss', 0); }
      }
      w.bar(`THE KING OF THE VALLEY · ${open ? 'NOW! HIS MOUTH IS OPEN' : 'WAIT FOR THE ROAR'}`, hp / FULL);
    },
    shot: (p, damage, at) => {
      if (p === head) {
        if (asleep) return true;
        const open = act === 'roar' && since > 0.35;
        hp -= open ? damage : damage * 0.18;
        o.world.puff(at, open ? 0xfff0b0 : 0x9a9a80, open ? 1.6 : 0.8, 0.35);
        if (hp > 0) return true;
        asleep = 0.001;
        o.world.bar(null, 0);
        o.world.earn(2500, '💤 SLEEP WELL, YOUR MAJESTY  +2500', 'king');
        return true;
      }
      const f = flock.find((q) => q.part === p);
      if (!f) return false;
      if ((f.hp -= damage) <= 0 && f.v.y === 0) { f.v.y = -0.1; o.world.earn(100, null, 'naps'); o.world.sound('good', 1); }
      return true;
    },
    text: () => (asleep ? '💤 FAST ASLEEP' : rex ? '🦖 PUT HIM TO SLEEP: AIM FOR THE OPEN MOUTH' : `🌴 UP THE RIVER · ${Math.max(0, Math.round((LENGTH.jungle - 260 - o.gone) / 10) * 10)} m`),
    mood: () => ({ ...DAY, top: 0x5f8f96, mid: 0xa9c4a8, hor: 0xd5dcb8, near: 95, far: 520, sun: 1.65, sunColor: 0xffedc0, hemi: 0.95, above: 0xd2e2c0, below: 0x3c4f2a, glow: 0.6, clouds: false }),
  };
};

// ---------------------------------------------------------------- the air race

const LAPS = 3, TURN = 280, FIRST = 480;
const pylonAt = (i: number): number => 40 * Math.sin(i * 0.9) + 22 * Math.sin(i * 2.1 + 1) - 6;
interface Racer { s: number; v: number; x: number; y: number; off: number; g: THREE.Group; done: boolean }
const race: Make = (o) => {
  const field: Racer[] = [];
  let tow = 0, clean = 0, cut = 0, nextPuff = 0, nextBump = 0;
  const who: [PlaneType, number, number][] = [['p51', 1.47, 190], ['bearcat', 1.45, 165], ['p51', 1.41, 140], ['corsair', 1.38, 110], ['p51', 1.35, 85], ['bearcat', 1.31, 60], ['p51', 1.27, 35]];
  return {
    begin: () => {
      who.forEach(([p, v, s], i) => { const g = o.world.craft(p, i); g.position.set(0, 12, -900); o.world.add(g); field.push({ s, v, x: (i % 2 ? 1 : -1) * (8 + i * 2), y: 11 + (i * 5) % 14, off: 7 + (i * 7) % 17, g, done: false }); });
      o.place = 8;
    },
    reset: () => { for (const r of field) o.world.drop(r.g); },
    meet: (t, _g, dx, dz) => {
      if (t.kind !== 'pylon') return false;
      if (t.done || dz > 6) return false;
      if (dz < -1) return false;
      t.done = true;
      if (dx < -1) { cut = 1; o.streak = 0; o.world.sound('miss', 0); o.world.say('CUT THE PYLON! STAY RIGHT OF IT'); }
      else if (dx < 15) { clean = 1.5; o.streak++; o.world.sound('boost', 0); o.world.earn(100 + o.streak * 20, o.streak % 5 === 0 ? `${o.streak} TIGHT TURNS IN A ROW!` : null, 'pylons'); }
      else o.streak = 0;
      if ((t.r! + 1) % 8 === 0 && t.r! < 23) o.world.say(`LAP ${(t.r! + 1) / 8 + 1} OF ${LAPS}${t.r === 15 ? ': THE LAST ONE' : ''}`);
      return false;
    },
    update: (dt, at) => {
      const w = o.world;
      let drag = false;
      for (const [i, r] of field.entries()) {
        const gap = o.gone - r.s, n = Math.max(0, Math.ceil((r.s - FIRST) / TURN)), line = pylonAt(n) + r.off;
        // The ones far ahead ease off a little and the ones far behind try harder, so that it stays a race.
        const v = Math.min(1, o.time / 2.5 + 0.55) * (r.v + clamp(gap / 420, -0.12, 0.12) + Math.sin(o.time * 0.4 + i * 2) * 0.03);
        r.s += v * 65 * dt;
        const was = r.x;
        r.x = damp(r.x, line, 0.85, dt);
        for (const q of field) if (q !== r && Math.abs(q.s - r.s) < 14 && Math.abs(q.x - r.x) < 11) r.x += Math.sign(r.x - q.x || i - 3) * 10 * dt;
        const y = r.y + Math.sin(o.time * 0.8 + i) * 2;
        r.g.position.set(r.x, y, at.z - (r.s - o.gone));
        r.g.visible = Math.abs(r.s - o.gone) < 640 && r.g.position.z < 40;
        r.g.rotation.z = damp(r.g.rotation.z, clamp((was - r.x) / Math.max(dt, 0.004) / 26, -0.8, 0.8), 6, dt);
        (r.g.userData.spin as ((dt: number) => void) | undefined)?.(dt);
        const ahead = r.s - o.gone, dx = at.x - r.x, dy = at.y - y;
        if (ahead > 8 && ahead < 95 && Math.abs(dx) < 9 && Math.abs(dy) < 8) drag = true;
        if (Math.abs(ahead) < 6 && Math.abs(dx) < 7 && Math.abs(dy) < 3.4 && w.now() > nextBump) { nextBump = w.now() + 900; r.x += Math.sign(-dx || 1) * 9; o.slow = 0.8; o.streak = 0; w.sound('miss', 0); w.say('TOO CLOSE! YOU LOSE SPEED'); }
        if (r.s > LENGTH.race) r.done = true;
      }
      tow = clamp(tow + (drag ? 0.9 : -0.55) * dt, 0, 1);
      clean = Math.max(0, clean - dt);
      cut = Math.max(0, cut - dt / 2.6);
      if (!o.finished) o.place = 1 + field.filter((r) => r.s > o.gone).length;
      if (tow > 0.4 && w.now() > nextPuff) { nextPuff = w.now() + 60; w.puff(at.clone().add(V((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 3, 3)), 0xcfeaf6, 1, 0.4, V(0, 0, 60)); }
    },
    pace: () => (1.34 + tow * 0.24 + Math.min(1, clean) * 0.15 + (1 - clamp((o.world.alt() - 4) / 30, 0, 1)) * 0.06) * (1 - cut * 0.4) * (1 - o.slow * 0.5),
    text: () => `🏁 LAP ${clamp(Math.floor((o.gone - FIRST + 40) / (TURN * 8)) + 1, 1, LAPS)} of ${LAPS} · ${o.place}${['th', 'st', 'nd', 'rd'][o.place] ?? 'th'} of 8${tow > 0.4 ? ' · SLIPSTREAM!' : cut > 0.2 ? ' · PYLON CUT' : ''} · ${Math.max(0, Math.round((LENGTH.race - o.gone) / 10) * 10)} m`,
  };
};

// ---------------------------------------------------------------- the side view

/** Metres flown, what comes, and how. */
const WAVES: [number, 'weave' | 'vee' | 'dive' | 'climb' | 'line' | 'heavy', number][] = [[150, 'line', 4], [460, 'weave', 5], [800, 'vee', 5], [1120, 'dive', 5], [1420, 'heavy', 1], [1700, 'climb', 5], [2010, 'weave', 6], [2330, 'vee', 7], [2660, 'heavy', 2], [2980, 'dive', 6], [3300, 'climb', 6], [3620, 'weave', 7], [3950, 'heavy', 2], [4080, 'line', 5]];
interface Foe<R> { part: R; g: THREE.Group; how: typeof WAVES[number][1]; t: number; y: number; hp: number; fire: number; wave: number; heavy: boolean; x: number }
const side: Make = <R>(o: Oddity<R>): Twist<R> => {
  const foes: Foe<R>[] = [], left = new Map<number, number>(), gifts: THREE.Group[] = [], EDGE = -92;
  let next = 0, boss: THREE.Group | null = null, guns: { part: R; at: THREE.Vector3; hp: number; g: THREE.Group }[] = [], heart: { part: R; hp: number; g: THREE.Group } | null = null, t = 0, z = -190, volley = 0, dying = 0, full = 1;
  const kill = (f: Foe<R>): void => {
    const w = o.world;
    w.explode(f.g.position.clone(), f.heavy ? 9 : 6);
    w.gone(f.part);
    foes.splice(foes.indexOf(f), 1);
    o.good(f.heavy ? 400 : 120, null, f.heavy ? 'bomber' : 'plane', true);
    const n = left.get(f.wave)! - 1;
    left.set(f.wave, n);
    if (n) return;
    w.earn(300, 'WHOLE WAVE DOWN!  +300', '');
    const g = W.makeBonus();
    g.position.copy(f.g.position).setX(0);
    w.add(g);
    gifts.push(g);
  };
  return {
    begin: () => { o.view = 'side'; o.steady = true; for (const [i, w] of WAVES.entries()) { left.set(i, w[2]); o.total += w[2]; } },
    reset: () => { for (const g of [...gifts, boss]) if (g) o.world.drop(g); o.world.bar(null, 0); o.view = null; o.steady = false; o.spread = 0; },
    update: (dt, at) => {
      const w = o.world, base = w.home();
      for (; next < WAVES.length && WAVES[next][0] < o.gone; next++) {
        const [, how, n] = WAVES[next], heavy = how === 'heavy';
        for (let i = 0; i < n; i++) {
          const g = w.foe(heavy);
          g.rotation.y = Math.PI;
          const y = how === 'dive' ? 36 : how === 'climb' ? 7 : heavy ? 13 + i * 13 : how === 'vee' ? 20 + (i - (n - 1) / 2) * 4.6 : how === 'line' ? 11 + (next % 3) * 7 : 20;
          const back = how === 'vee' ? Math.abs(i - (n - 1) / 2) * 7 : i * (heavy ? 26 : 13);
          g.position.set(0, y, base + EDGE - back);
          foes.push({ part: w.rock(g, 99, heavy ? 8 : 4.4), g, how, t: -back / 40, y, hp: heavy ? 16 : 2, fire: 1.2 + Math.random() * 2.2, wave: next, heavy, x: 0 });
        }
      }
      for (let i = foes.length - 1; i >= 0; i--) {
        const f = foes[i], p = f.g.position, was = p.y;
        f.t += dt;
        p.z += (f.heavy ? 15 : f.how === 'line' ? 40 : 34) * dt;
        const u = Math.max(0, f.t);
        if (f.how === 'weave') p.y = 20 + Math.sin(u * 2.2) * 12;
        else if (f.how === 'dive') p.y = lerp(36, 8, smoothstep(u, 0.4, 2.6));
        else if (f.how === 'climb') p.y = lerp(7, 34, smoothstep(u, 0.4, 2.6));
        else if (f.heavy) p.y = f.y + Math.sin(u * 0.8) * 2;
        f.g.rotation.x = clamp(-(p.y - was) / Math.max(dt, 0.004) / 34, -0.6, 0.6);
        (f.g.userData.spin as ((dt: number) => void) | undefined)?.(dt);
        if ((f.fire -= dt) < 0 && p.z < at.z - 14 && p.z > base + EDGE) {
          f.fire = f.heavy ? 1.5 : 2.6 + Math.random() * 2;
          for (const a of f.heavy ? [-0.24, 0, 0.24] : [0]) { const d = at.clone().sub(p).setX(0).normalize().applyAxisAngle(V(1, 0, 0), a); w.fire(p.clone().addScaledVector(d, f.heavy ? 8 : 4), d.multiplyScalar(40)); }
        }
        if (p.distanceTo(at) < (f.heavy ? 8.5 : 5)) { o.hit(null); if (!f.heavy) { kill(f); continue; } }
        if (p.z > base + 64) { w.gone(f.part); foes.splice(i, 1); }
      }
      for (let i = gifts.length - 1; i >= 0; i--) {
        const g = gifts[i], p = g.position;
        p.z += 12 * dt;
        p.y = clamp(p.y + Math.sin(o.time * 3) * 3 * dt, 6, 34);
        (g.userData.tick as (dt: number) => void)(dt);
        const got = p.distanceTo(at) < 6.5;
        if (got) { const full = o.spread === 3; o.spread = Math.min(3, o.spread + 1); w.earn(200, full ? (w.mend() ? 'ONE HIT MENDED!' : 'WELL FLOWN!') : o.spread < 3 ? 'MORE GUNS!' : 'ALL GUNS!', ''); w.sound('good', o.spread * 2); }
        if (got || p.z > base + 64) { w.drop(g); gifts.splice(i, 1); }
      }
      if (o.gone < LENGTH.side || foes.length && !boss) return;
      if (!boss) {
        boss = W.makeRaider();
        w.add(boss);
        const spots: [number, number][] = [[7.4, 13], [7.2, -9], [-7.4, 12], [-7.4, -12], [-9, 2]];
        guns = spots.map(([y, q]) => { const g = W.makeTurret(); return { g, part: w.rock(g, 999, 3.4), at: V(0, y, q), hp: 15 }; });
        const g = new THREE.Group();
        heart = { g, part: w.rock(g, 999, 8), hp: 50 };
        full = 125;
        w.say('⚠ THE GREAT AIRSHIP');
        w.sound('roar', 0);
        volley = 2.6;
      }
      t += dt;
      if (dying) {
        dying += dt;
        boss.position.y -= (3 + dying * 5) * dt;
        boss.rotation.x += 0.12 * dt;
        if (Math.random() < dt * 9) w.explode(boss.position.clone().add(V(0, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 50)), 8);
        if (dying > 3 && !o.finished) o.end(o.medal(w.hits()));
        return;
      }
      z = damp(z, -47 + Math.sin(t * 0.5) * 7, 1.1, dt);
      boss.position.set(0, 21 + Math.sin(t * 0.7) * 8, base + z);
      boss.updateMatrixWorld(true);
      for (const g of guns) boss.localToWorld(g.g.position.copy(g.at));
      heart!.g.position.copy(boss.position);
      if ((volley -= dt) < 0) {
        const wide = Math.floor(t / 2) % 5 === 4 || !guns.length;
        volley = guns.length ? 1.7 : 1.35;
        if (wide) for (let i = -3; i <= 3; i++) w.fire(boss.position.clone().add(V(0, -1, 26)), V(0, Math.sin(i * 0.3) * 34, Math.cos(i * 0.3) * 34));
        else { const g = guns[Math.floor(Math.random() * guns.length)].g.position, d = at.clone().sub(g).setX(0).normalize(); for (const a of [-0.12, 0.12]) w.fire(g.clone().addScaledVector(d, 4), d.clone().applyAxisAngle(V(1, 0, 0), a).multiplyScalar(33)); }
      }
      if (Math.abs(at.y - boss.position.y) < 6 && Math.abs(at.z - boss.position.z) < 27) o.hit(null);
      w.bar(`THE GREAT AIRSHIP · ${guns.length ? `${guns.length} GUNS LEFT` : 'NOW THE SHIP ITSELF'}`, (guns.reduce((n, g) => n + g.hp, 0) + heart!.hp) / full);
    },
    shot: (p, damage, at) => {
      const w = o.world, f = foes.find((q) => q.part === p);
      if (f) { if ((f.hp -= damage) <= 0) kill(f); else w.puff(at, 0xffd27a, 1, 0.25); return true; }
      const g = guns.find((q) => q.part === p);
      if (g) {
        w.puff(at, 0xffd27a, 1.2, 0.3);
        if ((g.hp -= damage) > 0) return true;
        w.explode(g.g.position.clone(), 10);
        w.gone(g.part);
        guns.splice(guns.indexOf(g), 1);
        w.earn(500, guns.length ? null : 'ALL GUNS OUT! FINISH IT', 'turrets');
        return true;
      }
      if (!heart || p !== heart.part) return false;
      w.puff(at, guns.length ? 0x9aa3a8 : 0xffa24a, 1, 0.3);
      if (guns.length || dying) return true;
      if ((heart.hp -= damage) <= 0) { dying = 0.001; w.gone(heart.part); w.bar(null, 0); w.earn(2500, 'DOWN SHE GOES!  +2500', 'boss'); }
      return true;
    },
    text: () => {
      const m = o.strange!.marks, won = m.filter((n) => o.have >= n).length;
      return boss ? '🎯 SHOOT OUT HER GUNS, THEN THE SHIP' : `🛩 ${o.have} of ${o.total} · GUNS ${'★'.repeat(o.spread + 1)} · ${won === 3 ? '🥇 GOLD!' : `${['🥉', '🥈', '🥇'][won]} AT ${m[won]}`}`;
    },
    mood: () => ({ ...DAY, near: 260, far: 860, glow: 0.3 }),
  };
};

// ---------------------------------------------------------------- not to be seen

const night: Make = (o) => {
  let seen = 0, nextBeep = 0, hot = false;
  const reach = (r: number): number => r * lerp(0.26, 1.12, clamp((o.world.alt() - 4) / 27, 0, 1));
  return {
    meet: (t, g, dx, dz, alt, dt) => {
      if (t.kind === 'radar') {
        const r = reach(t.r!), in_ = Math.hypot(dx, dz) < r;
        (g.userData.see as (r: number, s: boolean) => void)(r, in_);
        if (in_) { hot = true; seen += 0.52 * dt; }
      }
      if (t.kind === 'beam') {
        t.t! += dt;
        const a = Math.sin(t.t! * 0.75 + t.s) * 0.62, b = Math.sin(t.t! * 0.5 + t.s * 2) * 0.3, beam = g.userData.beam as THREE.Group;
        beam.rotation.set(b, 0, a);
        // Where the beam is at the height of the aircraft.
        const h = alt - 3, x = -Math.tan(a) * h, z = Math.tan(b) * h;
        if (Math.hypot(dx - x, -dz - z) < 5 + h * 0.04) { hot = true; seen += 1.3 * dt; }
      }
      return false;
    },
    update: (dt, at) => {
      const w = o.world;
      if (o.finished) return;
      if (!hot) seen = Math.max(0, seen - 0.14 * dt);
      else if (w.now() > nextBeep) { nextBeep = w.now() + lerp(420, 110, seen); w.sound('beep', Math.round(seen * 10)); }
      hot = false;
      if (seen < 1) return;
      o.finished = true;
      for (let i = 0; i < 3; i++) w.explode(at.clone().add(V((i - 1) * 16, 6, -14)), 7);
      w.fail('YOU WERE SEEN');
    },
    press: () => W.makeBombShape(),
    dropped: (at) => o.strike(at, 12, 5, (fine) => { o.world.explode(at.clone().setY(2), 16); o.good(fine ? 600 : 400, fine ? 'RIGHT ON TOP OF IT!  +600' : 'TARGET HIT  +400', 'marks'); }),
    stage: () => `SEEN ${bar(seen)}`,
    mood: () => ({ ...DAY, top: 0x060b14, mid: 0x0d1a2a, hor: 0x24405a, near: 110, far: 600, sun: 1.05, sunColor: 0xb9d0f0, hemi: 0.95, above: 0x7fa0c8, below: 0x2a3644, night: 1, glow: 0, clouds: false }),
  };
};

// ---------------------------------------------------------------- from Pearl Harbor to Tokyo Bay

interface Leg { year: string; where: string; plane: PlaneType; planes: number; ships: number; say: string }
const LEGS: Leg[] = [
  { year: '1941', where: 'PEARL HARBOR', plane: 'p40', planes: 4, ships: 0, say: '7 DECEMBER 1941. GET UP THERE!' },
  { year: '1942', where: 'MIDWAY', plane: 'wildcat', planes: 4, ships: 0, say: '1942: A WILDCAT, OFF MIDWAY' },
  { year: '1943', where: 'THE SOLOMONS', plane: 'tbf', planes: 1, ships: 2, say: '1943: AN AVENGER. SINK THE WARSHIPS' },
  { year: '1944', where: 'THE PHILIPPINE SEA', plane: 'hellcat', planes: 6, ships: 0, say: '1944: A HELLCAT, AND THE SKY IS FULL' },
  { year: '1945', where: 'TOKYO BAY', plane: 'corsair', planes: 0, ships: 0, say: '2 SEPTEMBER 1945. IT IS OVER' },
];
const pacific: Make = (o) => {
  let at_ = 0, planes = 0, ships = 0, next = 0, nextShip = 0, nextDeck = 0, swapAt = 0, from = 0, told = false, fuji: THREE.Group | null = null;
  const crowd: { g: THREE.Group; x: number; y: number; z: number }[] = [], leg = (): Leg => LEGS[at_], clear = (): boolean => planes >= leg().planes && ships >= leg().ships;
  const open = (): void => { const w = o.world; planes = ships = 0; next = w.now() + 3500; nextShip = w.now() + 2500; w.say(LEGS[at_].say); };
  return {
    begin: () => { open(); },
    reset: () => { for (const c of crowd) o.world.drop(c.g); if (fuji) o.world.drop(fuji); },
    update: (dt, at) => {
      const w = o.world, now = w.now(), l = leg();
      if (swapAt) {
        if (now < swapAt) return;
        swapAt = 0;
        o.busy = false;
        at_++;
        w.swap(LEGS[at_].plane);
        open();
        if (at_ < LEGS.length - 1) return;
        from = o.gone;
        const add = (s: number, x: number, make: () => THREE.Group): void => o.put({ s: from + s, x, make });
        w.add((fuji = W.makeFuji()));
        for (const [s, x, k] of [[700, -46, 0], [860, 60, 1], [1010, -64, 1], [1120, 44, 0], [1420, -58, 1], [1560, 62, 0]]) add(s, x, () => w.ship(k ? 'cruiser' : 'carrier'));
        o.put({ s: from + 1260, x: 0, kind: 'missouri', make: () => w.ship('battleship') });
        for (let i = 0; i < 14; i++) {
          const g = w.craft(i % 3 ? 'corsair' : 'hellcat', 0), row = Math.ceil((Math.sqrt(9 + 8 * i) - 3) / 2);
          w.add(g);
          crowd.push({ g, x: (i % 7 - 3) * 26 + (i > 6 ? 13 : 0), y: 38 + (i % 3) * 4 + (i > 6 ? 5 : 0), z: 90 + (i > 6 ? 40 : 0) + (i % 2) * 14 + row });
        }
        return;
      }
      if (at_ === LEGS.length - 1) {
        // Nobody left to fight. The fleet lies at anchor, and everybody who can fly comes over.
        const run = o.gone - from;
        fuji!.position.set(at.x * 0.85 + 150, -20, at.z - 640);
        ((fuji!.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.9 * smoothstep(run, 60, 420);
        for (const c of crowd) { c.z -= 15 * dt; c.g.position.set(c.x, c.y, at.z + c.z); (c.g.userData.spin as ((dt: number) => void) | undefined)?.(dt); }
        if (!told && run > 640) { told = true; w.say('FLY OVER THE MISSOURI'); }
        if (run > 1700 && !o.finished) o.end(o.medal(w.hits()));
        return;
      }
      if (!clear()) {
        if (planes < l.planes && now > next && w.alt() > 9) { next = now + (at_ === 3 ? 2100 : 2900); w.fighter(); }
        if (ships < l.ships && now > nextShip) { nextShip = now + 6000; w.warship(); }
        return;
      }
      if (now < nextDeck) return;
      nextDeck = now + 2000;
      if (w.carrier()) { nextDeck = now + 13500; w.say(`⚓ LAND ON THE CARRIER FOR ${LEGS[at_ + 1].year}`); }
    },
    meet: (t, _g, dx, dz) => {
      if (t.kind !== 'missouri') return false;
      if (!t.done && dz > -4) { t.done = true; if (Math.abs(dx) < 40) o.world.earn(2000, 'OVER THE MISSOURI  +2000', ''); }
      return true;
    },
    killed: (key) => { if (key === 'plane') planes++; else if (key === 'warship') ships++; },
    aboard: () => { if (!clear() || at_ >= LEGS.length - 1) return; o.busy = true; swapAt = o.world.now() + 1700; o.world.say(`${LEGS[at_ + 1].year}: YOUR NEXT AIRCRAFT IS READY`); },
    text: () => {
      const l = leg(), job = at_ === LEGS.length - 1 ? '🕊 FLY OVER THE FLEET' : swapAt ? '🔧 CHANGING AIRCRAFT' : clear() ? '⚓ LAND ON THE CARRIER' : `${l.planes ? `✈ ${Math.min(planes, l.planes)}/${l.planes}` : ''}${l.ships ? `${l.planes ? ' · ' : ''}🚢 ${Math.min(ships, l.ships)}/${l.ships}` : ''}`;
      return `${l.year} · ${l.where} · ${job}`;
    },
  };
};

// ---------------------------------------------------------------- the photo safari

const savanna: Make = (o) => {
  const beasts = (): Thing[] => o.things.filter((t) => t.kind === 'herd' && t.group);
  /** How good a picture would be from here: 3, 2 or 1 stars, or none. */
  const worth = (t: Thing): number => {
    const at = o.world.plane(), p = t.group!.position, dz = p.z - at.z, d = Math.hypot(p.x - at.x, o.world.alt() * 0.9);
    if (t.done || dz > 14 || dz < -78 || Math.abs(p.x - at.x) > 58) return 0;
    const n = d < 21 ? 3 : d < 30 ? 2 : d < 48 ? 1 : 0;
    return t.struck ? Math.min(n, 1) : n;
  };
  return {
    pace: () => 0.74,
    meet: (t, g, dx, dz, alt, dt) => {
      if (t.kind !== 'herd') return false;
      const n = worth(t), paint = (g.userData.paint as THREE.MeshBasicMaterial[])[0];
      paint.color.setHex(t.done ? 0x9aa3a0 : n === 3 ? 0x5fe05a : n === 2 ? 0xf2d16b : n ? 0xf29a4a : 0xffffff);
      paint.opacity = t.done ? 0.15 : n ? 0.95 : 0.4;
      // Straight at them and low down, and they are off.
      if (!t.struck && Math.abs(dx) < t.r! && dz > -46 && dz < 20 && alt < t.r! * 0.62) {
        t.struck = true;
        o.world.sound('miss', 0);
        if (!t.done) o.world.say('YOU SCARED THEM!');
      }
      if (t.struck) (g.userData.run as (dt: number) => void)(dt);
      if (!t.done && dz > 16) { t.done = true; o.streak = 0; o.world.say('MISSED THAT ONE'); }
      return true;
    },
    press: () => {
      const w = o.world, best = beasts().map((t) => [t, worth(t)] as const).filter(([, n]) => n).sort((a, b) => b[1] - a[1])[0];
      w.flash();
      if (!best) { w.say('NOTHING IN THE PICTURE'); return null; }
      const [t, n] = best;
      t.done = true;
      o.good(n * 150, `📸 ${t.name}  ${'⭐'.repeat(n)}`, 'photos', false, n);
      if (n === 3) w.earn(0, null, 'fine');
      return null;
    },
    stage: () => {
      const b = beasts().filter((t) => !t.done).sort((a, c) => a.s - c.s)[0], n = b ? worth(b) : 0;
      return n ? `📷 ${b.name} ${'⭐'.repeat(n)}` : b ? `AHEAD: ${b.name}` : 'LOOK AROUND';
    },
    mood: () => ({ ...DAY, top: 0x4f86b4, mid: 0xb9cdd0, hor: 0xf4d9a6, near: 150, far: 680, sun: 1.75, sunColor: 0xffdca6, hemi: 0.95, above: 0xdce4e4, below: 0x8a6a34, glow: 0.7 }),
  };
};

// ---------------------------------------------------------------- the barnstormers

const circus: Make = (o) => ({
  pace: () => 0.88,
  meet: (t, g, dx, dz, alt) => {
    const w = o.world;
    if (t.kind === 'balloon') {
      if (!t.done && Math.abs(dz) < 4 && Math.hypot(dx, alt - t.r! - 1) < 8) { t.done = true; g.children.slice(0, 3).forEach((b) => { b.visible = false; w.burst(b.getWorldPosition(V(0, 0, 0)), 0xf2b544); }); o.good(150, null, 'balloons_'); }
      return true;
    }
    if (t.kind === 'flag' && !t.done && dz > -1.5) {
      t.done = true;
      const near = Math.abs(dx) > 2.6 && Math.abs(dx) < 11 && Math.abs(alt + 0.6 - t.r!) < 4.6;
      if (near) { (g.userData.flag as THREE.Object3D).visible = false; o.good(250, null, 'flags'); w.burst(V(w.plane().x, t.r!, w.plane().z), 0xffffff); }
      else { o.streak = 0; w.sound('miss', 0); }
    }
    if (t.kind === 'barn' && !t.done && dz > 6) {
      t.done = true;
      if (Math.abs(dx) < W.BARN.w && alt < W.BARN.h && !t.struck) o.good(500, 'THROUGH THE BARN!  +500', 'barns');
      else { o.streak = 0; w.sound('miss', 0); }
    }
    return false;
  },
  stage: () => (o.gone < 4100 ? 'BARNS, FLAGS AND BALLOONS' : 'LAND ON THE TRAIN'),
  mood: () => ({ ...DAY, top: 0x3f7fc0, hor: 0xf0e3c4, sunColor: 0xffe6b4, glow: 0.6 }),
});

export const TWISTS: Record<Late, Make> = { ice, mars, isles, jungle, race, side, night, pacific, savanna, circus, caves, titanic, mall, farm, sun, river, peak, clock, dinos, fair, london, newyork, frisco, chicago, washington, mexico };

// ---------------------------------------------------------------- where everything stands

export const PLACES: Record<Late, (rnd: () => number) => Thing[]> = {
  ice: (rnd) => {
    const list: Thing[] = [], mid = (s: number): number => pathAt('ice', s);
    for (let i = 0; i < 18; i++) { const s = 420 + i * 215, x = mid(s) + (rnd() - 0.5) * 46; list.push({ s, x, kind: 'fire', make: () => W.makeFlare() }); }
    [[380, -18], [620, 22], [860, -8], [1080, 16]].forEach(([s, x], i) => list.push({ s, x: mid(s) + x, kind: 'whale', make: () => W.makeWhale(i * 1.3) }));
    for (let s = 1560, i = 0; s < 4200; s += 215, i++) { const q = i % 2 ? 1 : -1; list.push({ s, x: mid(s) + q * (8 + rnd() * 28), make: () => S.makeSpire(26 + rnd() * 16, 6, i, W.ICE) }); }
    for (const s of [2310, 3385]) list.push({ s, x: mid(s), make: () => S.makeRockArch(widthAt('ice', s), 21, W.ICE) });
    for (const [s, x] of [[4640, -14], [5020, 26], [5400, -20]]) list.push({ s, x, kind: 'shelf', make: () => W.makePad('snow') });
    return list;
  },
  mars: (rnd) => {
    const list: Thing[] = [], mid = (s: number): number => pathAt('mars', s);
    for (let i = 0; i < 13; i++) { const s = 520 + i * 385, x = mid(s) + (rnd() - 0.5) * 52; list.push({ s, x, kind: 'fire', make: () => W.makeProbe(i) }); }
    for (let s = 720, i = 0; s < 5300; s += 330, i++) {
      const x = mid(s) + (rnd() - 0.5) * 60;
      if (i % 3 === 2) list.push({ s, x: mid(s), make: () => S.makeRockArch(widthAt('mars', s), 19, W.RUST) });
      else if (i % 3) list.push({ s, x, make: () => S.makeSpire(44, 6, i, W.RUST) });
      else list.push({ s, x, kind: 'spout', make: () => S.makeWaterspout(0xc98a60, 0x5a2f1a) });
    }
    list.push({ s: LENGTH.mars - 20, x: mid(LENGTH.mars - 20), make: W.makeBase });
    return list;
  },
  isles: (rnd) => {
    const list: Thing[] = [];
    let x = 0;
    // Warm air first, then what it lifts one up to.
    for (let i = 0; i < 15; i++) {
      const s = 230 + i * 190, turn = (rnd() - 0.5) * 84;
      x = clamp(x + turn, -72, 72);
      const u = x;
      list.push({ s, x: u, r: 19, kind: 'thermal', make: () => S.makeThermal(19, 0xfff0c0) });
      list.push({ s: s + 50, x: u + 5, r: 26, kind: 'star', make: () => W.makeLantern(26) }, { s: s + 118, x: u + (rnd() - 0.5) * 30, r: 19, kind: 'star', make: () => W.makeLantern(19) });
      const q = i % 2 ? 1 : -1, y = 14 + rnd() * 13, r = 15 + rnd() * 10;
      list.push({ s: s + 95, x: u + q * (r + 32), make: () => W.makeIsle(y, r, i) });
      if (i % 3 === 1) list.push({ s: s + 150, x: u - q * (74 + rnd() * 30), make: () => W.makeIsle(30, 26, i + 4) });
    }
    for (const [s, v] of [[3230, 8], [3500, -20], [3760, 14]]) list.push({ s, x: v, kind: 'shelf', make: () => W.makePad('airship') });
    list.push({ s: 3130, x: 5, r: 24, kind: 'thermal', make: () => S.makeThermal(24, 0xfff0c0) }, { s: 3390, x: -8, r: 22, kind: 'thermal', make: () => S.makeThermal(22, 0xfff0c0) }, { s: 3650, x: 0, r: 22, kind: 'thermal', make: () => S.makeThermal(22, 0xfff0c0) });
    return list;
  },
  jungle: (rnd) => {
    const list: Thing[] = [], mid = (s: number): number => pathAt('jungle', s);
    for (const [s, x] of [[760, 26], [1780, -30], [2700, 22]]) list.push({ s, x: mid(s) + x, kind: 'rex', make: () => { const g = W.makeRex(); g.userData.tall = true; return g; } });
    [[480, -40, 1], [1160, 38, -1], [1460, -36, 1], [2240, 40, -1], [3060, -34, 1]].forEach(([s, x, q]) => list.push({ s, x: mid(s) + x, make: () => W.makeLongneck(q as 1 | -1) }));
    for (const [s, y] of [[1320, 17], [2060, 15], [2520, 18], [3240, 15]]) list.push({ s, x: mid(s), make: () => W.makeTrunk(widthAt('jungle', s) + 8, y + 5) });
    for (let i = 0; i < 9; i++) { const s = 300 + i * 400, q = i % 2 ? 1 : -1; list.push({ s, x: mid(s) + q * (widthAt('jungle', s) + 4), make: () => W.makeFalls(46 + rnd() * 10, 13, q) }); }
    return list;
  },
  race: () => {
    const list: Thing[] = [{ s: 90, x: 0, make: () => S.makeFinish(60, 'gate') }, { s: LENGTH.race - 10, x: 0, make: () => S.makeFinish(80) }];
    for (let i = 0; i < 24; i++) list.push({ s: FIRST + i * TURN, x: pylonAt(i), r: i, kind: 'pylon', make: () => W.makePylon(i) });
    for (const s of [60, 170, FIRST + 7.4 * TURN, FIRST + 15.4 * TURN, LENGTH.race - 90, LENGTH.race + 10]) for (const x of [92, 124]) list.push({ s, x, make: W.makeStand });
    return list;
  },
  side: () => [],
  night: (rnd) => {
    const list: Thing[] = [];
    for (let i = 0; i < 9; i++) {
      const s = 620 + i * 540, x = (rnd() - 0.5) * 110;
      list.push({ s, x, kind: 'buoy', make: () => W.makeMark(i) });
      list.push({ s: s + 40 + rnd() * 90, x: x + (i % 2 ? 1 : -1) * (48 + rnd() * 26), r: 62 + rnd() * 18, kind: 'radar', make: W.makeRadar });
      if (i) list.push({ s: s - 250, x: (rnd() - 0.5) * 60, r: 58, kind: 'radar', make: W.makeRadar });
      if (i > 0) for (const q of i > 4 ? [-1, 1] : [i % 2 ? 1 : -1]) list.push({ s: s - 120 + q * 26, x: x * 0.5 + q * 34, kind: 'beam', make: W.makeLamp });
      if (i % 3 === 1) list.push({ s: s + 190, x: 0, make: () => W.makeWires(13) });
      else for (const q of [-1, 1]) list.push({ s: s + 170 + q * 20, x: x + q * (20 + rnd() * 34), make: () => W.makeMast(20 + rnd() * 8) });
    }
    return list;
  },
  pacific: () => [],
  caves: () => [],
  titanic: () => [],
  mall: () => [],
  farm: () => [],
  sun: () => [],
  river: () => [],
  peak: () => [],
  clock: () => [],
  dinos: () => [],
  fair: () => [],
  london: () => [], newyork: () => [], frisco: () => [], chicago: () => [], washington: () => [], mexico: () => [],
  savanna: (rnd) => {
    const list: Thing[] = [], what: [W.Beast, string, number][] = [['zebra', 'ZEBRA', 27], ['elephant', 'ELEPHANTS', 22], ['giraffe', 'GIRAFFES', 24], ['flamingo', 'FLAMINGOS', 30], ['lion', 'LIONS', 20], ['rhino', 'RHINOS', 19]];
    for (let i = 0; i < 18; i++) {
      const [b, name, r] = what[[0, 1, 2, 3, 4, 5, 1, 0, 3, 2, 5, 4, 0, 1, 3, 2, 4, 1][i]], s = 320 + i * 240, x = (i % 2 ? 1 : -1) * (8 + rnd() * 62);
      list.push({ s, x, r, name, kind: 'herd', make: () => W.makeHerd(b, i) });
    }
    for (let s = 150; s < 4900; s += 46) { const x = (rnd() < 0.5 ? -1 : 1) * (55 + rnd() * 240); list.push({ s, x, y: heightAt('savanna', x, s), make: () => new THREE.Group().add(W.makeAcacia(0, s)) }); }
    return list;
  },
  circus: (rnd) => {
    const list: Thing[] = [], colors = [0xa83a2c, 0x3f6b8d, 0x8c4a34, 0x4f7a5a, 0xa83a2c, 0xb5803a];
    [640, 1280, 1960, 2640, 3300, 3880].forEach((s, i) => list.push({ s, x: [-6, 34, -30, 12, -44, 20][i], kind: 'barn', make: () => W.makeBarn(colors[i]) }));
    let x = 0;
    for (let i = 0, s = 260; s < 4080; s += 125 + rnd() * 40, i++) {
      const barn = [640, 1280, 1960, 2640, 3300, 3880].some((b) => Math.abs(b - s) < 85);
      if (barn) continue;
      x = clamp(x + (rnd() - 0.5) * 80, -80, 80);
      const y = 8 + rnd() * 12, u = x;
      list.push(i % 2 ? { s, x: u, r: y, kind: 'flag', make: () => W.makeFlag(y, [0xc0392b, 0xf2b544, 0x3f8f86][i % 3]) } : { s, x: u, r: y + 4, kind: 'balloon', make: () => W.makeBalloons(y + 4, i) });
    }
    for (const s of [120, 180, 1240, 1320, 2600, 2680]) list.push({ s, x: 110, make: W.makeStand });
    for (let s = 3700; s < 7200; s += 240) list.push({ s, x: 34, make: () => W.makeTrack() });
    // Three trains, one after another, all going the same way and slower.
    for (const s of [3950, 4400, 4850]) list.push({ s, x: 34, v: 17, kind: 'shelf', make: () => W.makePad('train') });
    return list;
  },
};
