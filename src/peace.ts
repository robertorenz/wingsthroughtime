import * as THREE from 'three';
import type { Mission } from './missions';
import type { Biome } from './terrain';
import * as P from './scenery/peace';

/** Blue Skies: the campaign without a single shot. Five sorts of flying, three flights of each, and a medal for how well it went. */

export type PeaceKind = 'drops' | 'rings' | 'poles' | 'fires' | 'slot';

export interface Peace {
  kind: PeaceKind;
  /** How many come past; for a formation, how many seconds it lasts. */
  total: number;
  /** Metres from one to the next. */
  gap: number;
  /** How much of the aircraft's agility it takes to get from one to the next, 0 to 1. */
  tight: number;
  biome: Biome;
  /** Where supplies are wanted. */
  where?: 'country' | 'city' | 'sea';
  /** How the rings are laid out, and how wide they are. */
  figure?: 'wave' | 'corkscrew' | 'wild';
  size?: number;
  /** Where the others fly, measured from the leader; the first place is the player's. */
  team?: [number, number, number][];
  smoke?: number[];
  ribbon?: boolean;
}
export type Medal = 0 | 1 | 2 | 3;
export const MEDALS = ['', '🥉', '🥈', '🥇'] as const;

/** How many it takes for bronze, silver and gold. */
export const marksOf = (p: Peace): [number, number, number] => (p.kind === 'slot' ? [0.45, 0.62, 0.8] : [0.6, 0.8, 0.95]).map((k) => Math.ceil(p.total * k)) as [number, number, number];

const THING: Record<PeaceKind, { icon: string; brief: (n: number, of: number) => string; many: string }> = {
  drops: { icon: '📦', brief: (n, of) => `DELIVER TO AT LEAST ${n} OF ${of} PLACES (X DROPS A CRATE)`, many: 'DELIVERED' },
  rings: { icon: '⭕', brief: (n, of) => `FLY THROUGH AT LEAST ${n} OF ${of} RINGS`, many: 'RINGS' },
  poles: { icon: '🚩', brief: (n, of) => `ROUND AT LEAST ${n} OF ${of} POLES: LEFT OF RED, RIGHT OF BLUE`, many: 'POLES' },
  fires: { icon: '🔥', brief: (n, of) => `PUT OUT AT LEAST ${n} OF ${of} FIRES (X DROPS WATER, SKIM A LAKE FOR MORE)`, many: 'FIRES OUT' },
  slot: { icon: '✈', brief: (n, of) => `HOLD YOUR PLACE FOR AT LEAST ${n} OF ${of} SECONDS`, many: 'SECONDS IN PLACE' },
};
export const peaceText = (p: Peace): string => THING[p.kind].brief(marksOf(p)[0], p.total);

const flight = (id: string, title: string, plane: Mission['plane'], year: number, brief: string, peace: Peace, sky: Mission['sky'] = {}): Mission =>
  ({ id, title, year, plane, brief, goals: [{ do: 'course', text: peaceText(peace) }], sky: { time: 0.1, ...sky, biome: peace.biome }, peace });

export const BLUE_SKIES: { name: string; note: string; missions: Mission[] }[] = [
  { name: 'Supply Run', note: 'Crates by parachute, wherever they are needed', missions: [
    flight('country', 'The Country Round', 'an2', 1965, 'The floods have taken the bridges and the villages are waiting. Fly over each canvas cross and let a crate go with X. The cross turns green when it will land right.',
      { kind: 'drops', where: 'country', total: 9, gap: 430, tight: 0.3, biome: 'farmland' }),
    flight('city', 'Rooftop Delivery', 'twinotter', 1985, 'The streets are blocked and the hospitals need medicine now. They have laid their crosses on the roofs. Stay above the towers, or slip between them.',
      { kind: 'drops', where: 'city', total: 10, gap: 390, tight: 0.36, biome: 'meadow' }, { time: 0.28 }),
    flight('sea', 'Ships and Islands', 'catalina', 1950, 'A round of the outer islands and the ships between them. A deck is a small target, and there is nothing to be had from the water.',
      { kind: 'drops', where: 'sea', total: 11, gap: 360, tight: 0.42, biome: 'ocean' }, { time: 0.06 }),
  ] },
  { name: 'Sky Rings', note: 'Aerobatics through giant rings', missions: [
    flight('rings1', 'First Rings', 'tigermoth', 1938, 'A quiet morning, and a line of rings hung over the meadows. The next one is gold, and turns green when you are lined up. The mark on the ground shows how far away it is.',
      { kind: 'rings', figure: 'wave', total: 18, gap: 200, tight: 0.4, size: 10.5, biome: 'meadow' }),
    flight('rings2', 'The Corkscrew', 'pitts', 1977, 'The rings turn round and round like the thread of a screw. Find the rhythm, left, up, right and down, and stay with it.',
      { kind: 'rings', figure: 'corkscrew', total: 26, gap: 130, tight: 0.45, size: 9, biome: 'farmland' }, { time: 0.16 }),
    flight('rings3', 'Rings at Dusk', 'hawk', 1980, 'The sun is going down behind the mountains, the rings are lit, and no two of them are in line. Look at the one after next.',
      { kind: 'rings', figure: 'wild', total: 30, gap: 165, tight: 0.55, size: 8, biome: 'alpine' }, { time: 0.4 }),
  ] },
  { name: 'Red and Blue', note: 'The giant slalom', missions: [
    flight('poles1', 'Sunday Slalom', 'bonanza', 1960, 'Giant poles stand across the fields. Pass the red ones on the left and the blue ones on the right, inside the little flag. The arrows show the way.',
      { kind: 'poles', total: 18, gap: 200, tight: 0.42, biome: 'farmland' }),
    flight('poles2', 'The Sea Slalom', 'mc72', 1934, 'The same poles, floating in a row along the bay, and the fastest seaplane ever built to get round them.',
      { kind: 'poles', total: 22, gap: 180, tight: 0.55, biome: 'ocean' }, { time: 0.2 }),
    flight('poles3', 'Midnight Slalom', 'geebee', 1932, 'The poles are lit and everything else is dark. They stand closer together than you would like. So does everybody in a Gee Bee.',
      { kind: 'poles', total: 26, gap: 155, tight: 0.66, biome: 'steppe' }, { time: 0.62 }),
  ] },
  { name: 'Fire Watch', note: 'Scoop water, and put the forest out', missions: [
    flight('fire1', 'Smoke over the Pines', 'beaver', 1958, 'Lightning has started a few fires. You carry three loads of water. Drop one on each fire with X, and fly low over a lake to fill up again.',
      { kind: 'fires', total: 8, gap: 330, tight: 0.26, biome: 'forest' }),
    flight('fire2', 'The Dry Valley', 'catalina', 1970, 'It has not rained for two months. The old flying boat is slow to turn, so look well ahead, and do not pass a lake with empty tanks.',
      { kind: 'fires', total: 11, gap: 310, tight: 0.36, biome: 'steppe' }, { time: 0.24 }),
    flight('fire3', 'The Big One', 'cl415', 1998, 'The wind has got into it and the whole ridge is alight at dusk. This is what the aircraft was built for.',
      { kind: 'fires', total: 14, gap: 290, tight: 0.45, biome: 'forest' }, { time: 0.33 }),
  ] },
  { name: 'Display Team', note: 'Hold your place in the formation', missions: [
    flight('team1', 'The Barnstormers', 'stearman', 1946, 'Two friends, two more Stearmans and a crowd in a field. Stay inside the ring beside the leader. While you are in place it is green, and your smoke is on.',
      { kind: 'slot', total: 60, gap: 0, tight: 0.16, size: 7.5, biome: 'farmland', team: [[13, 0, 17], [-13, 0, 17]], smoke: [0xf3efe4, 0xf3efe4, 0xf3efe4] }),
    flight('team2', 'Tied Together', 'gladiator', 1937, 'Between the wars, RAF pilots flew whole displays with their fighters tied together. The ribbon is yours to keep in one piece.',
      { kind: 'slot', total: 65, gap: 0, tight: 0.24, size: 6.5, biome: 'meadow', team: [[-12.5, -1, 15], [12.5, -1, 15]], smoke: [0xf3efe4, 0xe2574a, 0x4f8fd0], ribbon: true }, { time: 0.18 }),
    flight('team3', 'The Red Nine', 'hawk', 1995, 'Nine red jets, one shape. The leader turns harder than the others did, and there are aircraft on both sides of you. Smoke on, go.',
      { kind: 'slot', total: 70, gap: 0, tight: 0.32, size: 6, biome: 'coast', team: [[12, -0.5, 17], [-12, -0.5, 17], [24, -1, 34], [-24, -1, 34], [36, -1.5, 51], [-36, -1.5, 51], [0, -3, 25], [0, -5, 46]], smoke: [0xe2574a, 0xf6f3ea, 0x4f8fd0] }),
  ] },
];
export const PEACE_FLIGHTS: Mission[] = BLUE_SKIES.flatMap((c) => c.missions);

export interface Craft { group: THREE.Group; animate(dt: number): void; gone(): void }

export interface CourseWorld {
  now(): number;
  plane(): THREE.Vector3;
  scroll(): number;
  /** Metres a second to the side and upwards. */
  agility(): { steer: number; climb: number };
  /** Stand something in the landscape, and clear what is in its way. */
  put(group: THREE.Group, x: number, z: number, clear: number): void;
  /** A lake wide enough to fill up on; gives its radius. */
  lake(x: number, z: number): number;
  craft(): Craft;
  add(o: THREE.Object3D): void;
  drop(o: THREE.Object3D): void;
  puff(at: THREE.Vector3, color: number, size: number, life?: number): void;
  smoke(at: THREE.Vector3, color: number): void;
  burst(at: THREE.Vector3, color: number): void;
  sound(kind: 'good' | 'miss' | 'water', streak: number): void;
  earn(points: number, text: string | null, tally: string): void;
  say(text: string): void;
  over(medal: Medal): void;
}

interface Stop { at: number; x: number; y: number; what: 'ring' | 'pole' | 'drop' | 'fire' | 'lake'; side: -1 | 1; r: number; group?: THREE.Group; state: 'ahead' | 'done' | 'missed'; fallen?: number }

const SEEN = 545;      // metres ahead at which something appears
const G = 25, LOW = 12, HIGH = 31;
const LOADS = 3;

/** The same course every time for the same seed. */
export function seeded(text: string): () => number {
  let s = 2166136261;
  for (const c of text) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lay out a whole flight. `speed` is that of the ground going by. */
export function layOut(p: Peace, seed: string, reach: { steer: number; climb: number }, speed = 65): Omit<Stop, 'state'>[] {
  const rnd = seeded(seed), list: Omit<Stop, 'state'>[] = [], secs = p.gap / speed;
  const across = reach.steer * secs * p.tight, up = Math.min(HIGH - LOW, reach.climb * secs * p.tight), r = p.size ?? 0;
  let x = 0, y = 17, turn: -1 | 1 = rnd() < 0.5 ? -1 : 1, at = 420, wander = 0;
  const step = (n: number): number => {
    if (Math.abs(x + turn * n) > 125) turn = -turn as -1 | 1;
    return THREE.MathUtils.clamp(x + turn * n, -130, 130);
  };
  for (let i = 0; i < p.total; i++) {
    if (p.kind === 'rings') {
      if (p.figure === 'corkscrew') {
        // Once round in eight rings, as wide and as high as the aircraft can follow.
        const a = i * (Math.PI / 4), w = across / 0.77, h = Math.min(9, up / 0.77);
        x = Math.sin(a) * w + Math.sin(i * 0.11) * 30;
        y = 21.5 - Math.cos(a) * h;
      } else if (p.figure === 'wave') {
        x = step(across * (0.35 + rnd() * 0.65));
        if (rnd() < 0.45) turn = -turn as -1 | 1;
        y = 19 + Math.sin(i * 0.75) * Math.min(8, up);
      } else {
        x = step(across * (0.6 + rnd() * 0.4));
        if (rnd() < 0.62) turn = -turn as -1 | 1;
        const dy = up * (0.5 + rnd() * 0.5);
        y = y + dy > HIGH || (y - dy > LOW && rnd() < 0.5) ? y - dy : y + dy;
      }
      list.push({ at, x, y: THREE.MathUtils.clamp(y, LOW, HIGH), what: 'ring', side: 1, r });
    } else if (p.kind === 'poles') {
      // Turn and turn about, now and then two of a colour; the pole stands just inside the line to fly.
      if (i && !(p.tight > 0.5 && rnd() < 0.14)) turn = -turn as -1 | 1;
      wander = THREE.MathUtils.clamp(wander + (rnd() - 0.5) * 26, -60, 60);
      list.push({ at, x: wander + turn * (across / 2 - 11), y: 0, what: 'pole', side: turn, r: 0 });
    } else {
      if (p.kind === 'fires' && i && i % LOADS === 0) {
        // Never out of reach: a lake after every third fire.
        x = step(across * (0.3 + rnd() * 0.4));
        list.push({ at, x, y: 0, what: 'lake', side: 1, r: 0 });
        at += p.gap;
      }
      x = step(across * (0.45 + rnd() * 0.55));
      if (rnd() < 0.5) turn = -turn as -1 | 1;
      if (p.where === 'city') x = Math.round(x / P.BLOCK) * P.BLOCK; // in line with the streets
      list.push({ at, x, y: 0, what: p.kind === 'fires' ? 'fire' : 'drop', side: 1, r: 0 });
    }
    at += p.gap;
  }
  return list;
}

/** Runs one peaceful flight from the first ring to the medal. */
export class Course {
  peace: Peace | null = null;
  private stops: Stop[] = [];
  private gone = 0;
  private next = 0;
  private have = 0;
  private missed = 0;
  private streak = 0;
  private finished = false;
  private nextPuffAt = 0;
  /** Loads of water on board. */
  tank = LOADS;
  private skimmed = -1e9;
  // A formation: the leader, the others with their places, and the player's own.
  private t = 0;
  private lead = new THREE.Vector3();
  private crafts: { craft: Craft; slot: THREE.Vector3; color: number }[] = [];
  private slot: THREE.Group | null = null;
  private ribbons: THREE.Mesh[] = [];
  private inPlace = false;

  constructor(private world: CourseWorld) {}

  /** Clear away what the last flight left behind. */
  reset(): void {
    for (const c of this.crafts) c.craft.gone();
    for (const o of [this.slot, ...this.ribbons]) if (o) this.world.drop(o);
    this.crafts = [];
    this.ribbons = [];
    this.slot = this.peace = null;
    this.stops = [];
  }

  begin(peace: Peace, seed: string): void {
    this.reset();
    const w = this.world;
    this.peace = peace;
    this.gone = this.next = this.have = this.missed = this.streak = this.t = this.nextPuffAt = 0;
    this.tank = LOADS;
    this.skimmed = -1e9;
    this.finished = this.inPlace = false;
    if (peace.kind !== 'slot') {
      this.stops = layOut(peace, seed, w.agility()).map((s) => ({ ...s, state: 'ahead' }));
      return;
    }
    const at = w.plane(), mine = new THREE.Vector3(...peace.team![0]), dye = peace.smoke!;
    this.lead.set(at.x - mine.x, at.y - mine.y, at.z - mine.z);
    [[0, 0, 0] as [number, number, number], ...peace.team!.slice(1)].forEach((s, i) => {
      const craft = w.craft(), slot = new THREE.Vector3(...s);
      craft.group.position.copy(this.lead).add(slot);
      this.crafts.push({ craft, slot, color: dye[i % dye.length] });
    });
    this.slot = P.makeSlot(peace.size!);
    w.add(this.slot);
    if (peace.ribbon) for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 6), new THREE.MeshBasicMaterial({ color: P.GOLD }));
      this.ribbons.push(m);
      w.add(m);
    }
  }

  /** What it says at the top of the screen. */
  get text(): string | null {
    const p = this.peace;
    if (!p) return null;
    const marks = marksOf(p), n = Math.floor(this.have), won = marks.filter((m) => n >= m).length as Medal, { icon, many } = THING[p.kind];
    const goal = won === 3 ? '🥇 GOLD!' : `${MEDALS[won]}${won ? ' ' : ''}${MEDALS[won + 1]} AT ${marks[won]}`;
    const left = p.kind === 'slot' ? Math.max(0, Math.ceil(p.total - this.t)) : p.total - this.missed - n;
    return `${icon} ${n} ${many} · ${left} ${p.kind === 'slot' ? 'SECONDS LEFT' : 'TO COME'} · ${goal}`;
  }

  /** Share of the water tank that is full. */
  get water(): number {
    return THREE.MathUtils.clamp(this.tank / LOADS, 0, 1);
  }

  /** Low over a lake: the aircraft skims it instead of touching down. Also for a moment afterwards, to pull up. */
  get skims(): boolean {
    return this.world.now() - this.skimmed < 650;
  }

  /** Height of whatever a crate would come down on here. */
  floor(at: THREE.Vector3): number {
    const s = this.stops.find((q) => q.what === 'drop' && q.group && Math.hypot(q.group.position.x - at.x, q.group.position.z - at.z) < 9.5);
    return s ? (s.group!.userData.top as number) : 0;
  }

  /** A crate or a load of water has come down. True when it did some good. */
  landed(at: THREE.Vector3): boolean {
    const fire = this.peace?.kind === 'fires', reach = fire ? 14.5 : this.peace?.where === 'country' ? 19 : 13;
    const dist = (s: Stop): number => Math.hypot(s.group!.position.x - at.x, s.group!.position.z - at.z);
    const s = this.stops.filter((q) => q.group && q.state !== 'done' && (q.what === 'drop' || q.what === 'fire') && dist(q) < reach).sort((a, b) => dist(a) - dist(b))[0];
    if (!s || this.finished) return false;
    if (s.state === 'missed') this.missed--; // it had been given up too soon
    s.state = 'done';
    this.tint(s, P.GREEN);
    const bull = dist(s) < (fire ? 6 : 5);
    if (fire) {
      for (const f of s.group!.userData.flames as THREE.Mesh[]) f.visible = false;
      for (let i = 0; i < 16; i++) this.world.puff(s.group!.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 16, 1 + Math.random() * 3, (Math.random() - 0.5) * 16)), 0xe8eef2, 4, 2.2);
    }
    this.good(bull, fire ? (bull ? '💧 RIGHT ON IT!' : '💧 FIRE OUT!') : bull ? '📦 BULLSEYE!' : '📦 DELIVERED!', s.group!.position);
    return true;
  }

  update(dt: number): void {
    const p = this.peace, w = this.world;
    if (!p) return;
    if (p.kind === 'slot') {
      this.fly(dt, p);
      return;
    }
    this.gone += w.scroll() * dt;
    const at = w.plane(), now = w.now(), puff = now > this.nextPuffAt;
    if (puff) this.nextPuffAt = now + 170;
    for (; this.next < this.stops.length && this.stops[this.next].at - this.gone < SEEN; this.next++) this.raise(this.stops[this.next], at.z);
    const due = this.stops.find((s) => s.state === 'ahead' && s.what !== 'lake');
    for (const s of this.stops) {
      if (!s.group) continue;
      if (s.group.position.z > 130) {
        s.group = undefined; // the landscape has cleared it away
        continue;
      }
      if (s.what === 'lake') this.scoop(s, at, dt);
      else if (s.what === 'fire') this.burn(s, puff);
      if (s.fallen !== undefined && s.fallen < 1.35) (s.group.userData.mast as THREE.Object3D).rotation.x = -(s.fallen = Math.min(1.35, s.fallen + dt * (0.4 + s.fallen * 3)));
      if (s.state === 'ahead' && s.what !== 'lake') this.judge(s, at, s === due);
    }
    const last = this.stops[this.stops.length - 1];
    if (!this.finished && this.gone > last.at + 70) this.end(p);
  }

  private raise(s: Stop, z: number): void {
    const w = this.world, where = this.peace!.where, dz = z - (s.at - this.gone);
    if (s.what === 'lake') {
      s.group = new THREE.Group();
      s.r = w.lake(s.x, dz);
      w.put(s.group, s.x, dz, 0);
      return;
    }
    s.group = s.what === 'ring' ? P.makeSkyRing(s.r, s.y) : s.what === 'pole' ? P.makePole(s.side) : s.what === 'fire' ? P.makeBlaze()
      : where === 'city' ? P.makeRoof() : where === 'sea' ? (this.stops.indexOf(s) % 2 ? P.makeIsland() : P.makeCoaster()) : P.makeField();
    w.put(s.group, s.x, dz, s.what === 'ring' ? 0 : s.what === 'pole' ? 9 : 23);
  }

  private tint(s: Stop, color: number): void {
    for (const m of s.group?.userData.paint as THREE.MeshBasicMaterial[] ?? []) m.color.setHex(color);
  }

  /** See how something is being approached, and whether it has just gone by. */
  private judge(s: Stop, at: THREE.Vector3, due: boolean): void {
    const g = s.group!.position, dx = at.x - g.x;
    if (s.what === 'drop' || s.what === 'fire') {
      const top = s.group!.userData.top as number, fall = Math.sqrt((2 * Math.max(0.5, at.y - 1.4 - top)) / G);
      const off = Math.hypot(dx, g.z + this.world.scroll() * fall - (at.z + 7 * fall * fall));
      this.tint(s, off < (s.what === 'fire' ? 12 : this.peace!.where === 'country' ? 11 : 9) ? P.GREEN : P.CANVAS);
      if (g.z > at.z + 34) this.miss(s, s.what === 'fire' ? 'IT BURNS ON' : 'NO DELIVERY');
      return;
    }
    if (s.what === 'ring') {
      const off = Math.hypot(dx, at.y + 1 - s.y);
      this.tint(s, off < s.r ? P.GREEN : due ? P.GOLD : P.STEEL);
      if (g.z < at.z) return;
      if (off >= s.r + 0.4) {
        this.miss(s, 'MISSED');
        return;
      }
      s.state = 'done';
      s.group!.visible = false;
      // No words here: they would hang just where the next ring is.
      this.world.burst(new THREE.Vector3(g.x, s.y, g.z), off < s.r * 0.35 ? 0xffffff : P.GOLD);
      this.good(off < s.r * 0.35, null, at);
      return;
    }
    const out = dx * s.side;
    this.tint(s, out > 2.6 && out < P.GATE ? P.GREEN : s.side < 0 ? P.RED : P.BLUE);
    if (g.z < at.z) return;
    if (Math.abs(dx) <= 2.6) {
      s.fallen = 0.02;
      this.miss(s, 'YOU HIT THE POLE');
    } else if (out > 0 && out < P.GATE) {
      s.state = 'done';
      this.good(out < 10, null, at);
    } else this.miss(s, out > 0 ? 'TOO WIDE' : s.side < 0 ? 'RED: PASS ON THE LEFT' : 'BLUE: PASS ON THE RIGHT');
  }

  private good(fine: boolean, text: string | null, at: THREE.Vector3): void {
    const w = this.world, p = this.peace!, before = marksOf(p).filter((m) => this.have >= m).length;
    this.have++;
    this.streak++;
    w.sound(p.kind === 'fires' ? 'water' : 'good', this.streak + (fine ? 5 : 0));
    const points = p.kind === 'drops' || p.kind === 'fires' ? (fine ? 500 : 300) : fine ? 200 : 100;
    if (p.kind === 'poles') w.burst(at.clone().add(new THREE.Vector3(0, 1, -6)), P.GREEN);
    w.earn(points, text && `${text}  +${points}`, p.kind);
    if (fine) w.earn(0, null, 'fine');
    if (this.streak % 5 === 0) w.earn(this.streak * 50, `${this.streak} IN A ROW!  +${this.streak * 50}`, '');
    const after = marksOf(p).filter((m) => this.have >= m).length;
    if (after > before) w.say(`${MEDALS[after]} ${['', 'BRONZE', 'SILVER', 'GOLD'][after]}!`);
  }

  private miss(s: Stop, text: string): void {
    s.state = 'missed';
    this.tint(s, 0x5a3a36);
    this.missed++;
    this.streak = 0;
    this.world.sound('miss', 0);
    this.world.say(text);
  }

  /** Fill up while low over a lake. */
  private scoop(s: Stop, at: THREE.Vector3, dt: number): void {
    const g = s.group!.position, over = Math.hypot(at.x - g.x, at.z - g.z) < s.r - 1;
    if (!over || at.y > 4.2) return;
    this.skimmed = this.world.now();
    for (const x of [-1.6, 1.6]) this.world.puff(new THREE.Vector3(at.x + x, 0.6, at.z + 5), 0xe4f1f7, 1.9, 0.7);
    if (this.tank >= LOADS) return;
    this.tank = Math.min(LOADS, this.tank + LOADS * dt * 1.25);
    if (this.tank >= LOADS) {
      this.world.say('💧 TANKS FULL');
      this.world.sound('water', 3);
    }
  }

  /** One load goes; false when the tank is empty. */
  pour(): boolean {
    if (this.tank < 1) {
      this.world.say('💧 EMPTY: SKIM A LAKE');
      return false;
    }
    this.tank--;
    return true;
  }

  private burn(s: Stop, puff: boolean): void {
    if (s.state === 'done') return;
    const now = this.world.now() * 0.012;
    (s.group!.userData.flames as THREE.Mesh[]).forEach((f, i) => f.scale.set(0.85 + Math.sin(now + i * 1.7) * 0.18, 0.95 + Math.sin(now * 1.4 + i * 2.3) * 0.32, 0.85 + Math.cos(now + i) * 0.18));
    if (!puff) return;
    const at = s.group!.position;
    this.world.puff(at.clone().add(new THREE.Vector3((Math.random() - 0.5) * 9, 9, (Math.random() - 0.5) * 9)), Math.random() < 0.5 ? 0x4a4642 : 0x6b655e, 5.5, 3);
  }

  /** The leader wanders about the sky, the others keep their places, and so should the player. */
  private fly(dt: number, p: Peace): void {
    const w = this.world, a = w.agility(), now = w.now(), puff = now > this.nextPuffAt;
    if (!this.finished) this.t += dt;
    const t = this.t, ease = Math.min(1, t / 6), vx = a.steer * p.tight * ease, vy = a.climb * p.tight * 0.8 * ease;
    const dx = Math.cos(t * 0.31) * 0.75 + Math.cos(t * 0.83 + 1) * 0.45, dy = Math.cos(t * 0.47 + 0.5) * 0.8 + Math.cos(t * 1.1) * 0.3;
    this.lead.x = THREE.MathUtils.clamp(this.lead.x + dx * vx * dt, -110, 110);
    this.lead.y = THREE.MathUtils.clamp(this.lead.y + dy * vy * dt, 13, 30);
    if (puff) this.nextPuffAt = now + 55;
    const at = w.plane(), bank = -dx * ease * (0.12 + p.tight * 0.8);
    this.crafts.forEach(({ craft, slot, color }, i) => {
      const g = craft.group, to = this.lead.clone().add(slot);
      g.position.lerp(to.add(new THREE.Vector3(0, Math.sin(t * 1.7 + i * 2) * 0.25, 0)), Math.min(1, 7 * dt));
      g.rotation.z = THREE.MathUtils.damp(g.rotation.z, bank, 3, dt);
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, dy * ease * 0.12, 3, dt);
      craft.animate(dt);
      if (puff && this.inPlace) w.smoke(g.position.clone().add(new THREE.Vector3(0, 0.4, 6)), color);
    });
    const mine = this.lead.clone().add(new THREE.Vector3(...p.team![0])), slot = this.slot!;
    slot.position.set(mine.x, mine.y + 1, at.z);
    slot.rotation.z += dt * 0.5;
    const off = Math.hypot(at.x - mine.x, at.y - mine.y), was = this.inPlace;
    this.inPlace = off < p.size!;
    (slot.userData.paint as THREE.MeshBasicMaterial[])[0].color.setHex(this.inPlace ? P.GREEN : P.GOLD);
    slot.visible = !this.finished;
    this.ribbons.forEach((m, i) => {
      const from = this.crafts[0].craft.group.position, to = i ? this.crafts[1].craft.group.position : at, d = to.clone().sub(from), snapped = !i && off > p.size! * 2;
      m.visible = !snapped;
      m.position.copy(from).addScaledVector(d, 0.5).add(new THREE.Vector3(0, 1, 0));
      m.scale.y = d.length();
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    });
    if (this.finished) return;
    if (this.inPlace) {
      if (!was) w.sound('good', 2);
      const before = Math.floor(this.have), stood = marksOf(p).filter((m) => before >= m).length;
      this.have = Math.min(p.total, this.have + dt);
      if (puff) w.smoke(at.clone().add(new THREE.Vector3(0, 0.4, 6)), p.smoke![this.crafts.length % p.smoke!.length]);
      if (Math.floor(this.have) > before) {
        w.earn(off < p.size! * 0.45 ? 50 : 25, null, 'slot');
        const now2 = marksOf(p).filter((m) => Math.floor(this.have) >= m).length;
        if (now2 > stood) w.say(`${MEDALS[now2]} ${['', 'BRONZE', 'SILVER', 'GOLD'][now2]}!`);
      }
    }
    if (t >= p.total) this.end(p);
  }

  private end(p: Peace): void {
    this.finished = true;
    this.world.over(marksOf(p).filter((m) => Math.floor(this.have) >= m).length as Medal);
  }
}
