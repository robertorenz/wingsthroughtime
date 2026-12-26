import type * as THREE from 'three';
import type { Airframe } from './aircraft/types';
import type { BossKind } from './boss';
import { boss, kill, type Goal, type Mission } from './missions';
import { makeBuilding, makeCar, makeChurch, makeControlTower, makeCottage, makeHangar, makeLocomotive, makeTrainCar } from './models';
import { isCivil, PLANE_MAP, planesOf, type Foe, type PlaneDef, type PlaneType } from './planes';
import * as S from './scenery/ages';
import type { Biome } from './terrain';

/** The campaign that starts with the pioneers and ends at the edge of space: one age after another. */

type Make = () => THREE.Group;
export type AgeId = 'pioneer' | 'ww1' | 'interwar' | 'ww2' | 'coldwar' | 'modern' | 'space';
/** How a target behaves; `make` is left out where the usual one will do. */
export interface Target { kind: 'building' | 'factory' | 'depot' | 'windmill' | 'aagun' | 'tank'; share: number; make?: Make }

export interface Age {
  id: AgeId;
  name: string;
  years: string;
  brief: string;
  goals: Goal[];
  /** One of these is drawn. */
  pool: PlaneType[];
  biomes: Biome[];
  /** Part of the day at take-off, and whether the weather holds. */
  time: number;
  calm?: boolean;

  /** What comes at the player. Left out, it is whatever that aircraft would meet on any other day. */
  rivals?: (own: PlaneDef) => { fighters: Airframe[]; heavy?: Airframe } | 'drones';
  /** How good they are. */
  rival?: { hp: number; score: number; speed: number };
  /** For an aircraft with no rival of its own. */
  foe?: Foe;
  aces?: string[];
  /** Balloons and small airships are about. */
  lighter: boolean;

  boss: { kind: BossKind; name: string; /** How much it takes, against 1 for the bosses of a free flight. */ tough: number; /** How long it waits between shots, likewise. */ wait: number; /** What a flying giant is built from. */ heavy?: (own: PlaneDef) => Airframe; /** A warship is an aircraft carrier. */ carrier?: boolean };

  targets: Target[];
  /** Streets of these, `gap` metres apart. */
  town: { houses: Make[]; gap: number };
  landmarks: Make[];
  /** Trenches across the fields. */
  works?: Make;
  cars: Make[];
  engine: Make;
  wagon: Make;
  hangar: Make;
  tower: Make;
  /** Runways are mown, not paved, and roads are tracks. */
  grass: boolean;
  dirt?: boolean;
}

/** Fighters and bombers of a section of the hangar; the ones that carry loads or shoot sideways have other work. */
const fighting = (list: PlaneDef[]): PlaneType[] => list.filter((p) => !isCivil(p) && !p.broadside && p.id !== 'u2').map((p) => p.id);
const CENTRAL = ['eindecker', 'albatros', 'dr1', 'd7', 'd8', 'gotha', 'junkersj1', 'staaken'];
const EAST = ['mig15', 'mig17', 'mig21', 'mig25', 'mig29', 'su25', 'su27', 'su57', 'tu95', 'tu160', 'j20'];
const others = (list: Airframe[], own: PlaneDef): Airframe[] => list.filter((id) => id !== own.id);

export const AGES: Age[] = [
  {
    id: 'pioneer', name: 'The Pioneers', years: '1894–1914',
    brief: 'It begins in a field, with wood, wire and a great deal of nerve. Outfly the others at the air meeting, then see off the enormous airship that has come to spoil it.',
    goals: [kill('plane', 3, ['A RIVAL', 'RIVALS']), boss('skywhale')],
    pool: planesOf('pioneer').map((p) => p.id), biomes: ['meadow', 'farmland'], time: 0.06, calm: true,
    rivals: (own) => ({ fighters: others(['bleriot', 'taube', 'deperdussin', 'demoiselle', 'antoinette', 'farman3', 'curtissd', 'moraneh', 'bis14', 'roe1'], own) }),
    rival: { hp: 1, score: 100, speed: 24 }, aces: ['THE COUNT', 'MADEMOISELLE', 'THE PROFESSOR'], lighter: true,
    boss: { kind: 'skywhale', name: 'THE CLOTH WHALE', tough: 0.42, wait: 1.7 },
    targets: [{ kind: 'building', share: 3, make: S.makeFlyingShed }, { kind: 'building', share: 2, make: makeCottage }, { kind: 'windmill', share: 3 }, { kind: 'aagun', share: 1 }, { kind: 'building', share: 1, make: S.makeCircus }],
    town: { houses: [makeCottage, makeCottage, makeCottage, makeChurch], gap: 12 },
    landmarks: [S.makeGrandstand, S.makeAirshipShed, S.makeCircus],
    cars: [S.makeCart, S.makeVeteranCar], engine: makeLocomotive, wagon: makeTrainCar, hangar: S.makeFlyingShed, tower: S.makeFlyingShed, grass: true, dirt: true,
  },
  {
    id: 'ww1', name: 'The Great War', years: '1914–1918',
    brief: 'Four years later the same fields are mud. Hold the air over the trenches, silence the guns that are shelling them, and bring down the raider that comes at dusk.',
    goals: [kill('plane', 4), kill('aagun', 3), boss('airship')],
    pool: fighting(planesOf('ww1')), biomes: ['front', 'front', 'front', 'farmland'], time: 0.22,
    rivals: (own) => (CENTRAL.includes(own.id)
      ? { fighters: ['camel', 'spad', 'se5a', 'nieuport17', 'soptri'], heavy: 'hp400' }
      : { fighters: ['albatros', 'dr1', 'd7', 'eindecker', 'd8'], heavy: 'gotha' }),
    rival: { hp: 2, score: 120, speed: 38 }, lighter: true,
    boss: { kind: 'airship', name: 'THE GREY LEVIATHAN', tough: 0.55, wait: 1.45 },
    targets: [{ kind: 'aagun', share: 5 }, { kind: 'tank', share: 4, make: S.makeLightTank }, { kind: 'building', share: 4, make: S.makeRuin }, { kind: 'building', share: 3, make: S.makeCamp }, { kind: 'depot', share: 2 }],
    town: { houses: [S.makeRuin], gap: 13 },
    landmarks: [S.makeAirshipShed], works: S.makeTrench,
    cars: [makeCar, S.makeCart], engine: makeLocomotive, wagon: makeTrainCar, hangar: S.makeFlyingShed, tower: S.makeCamp, grass: true, dirt: true,
  },
  {
    id: 'interwar', name: 'Between the Wars', years: '1919–1938',
    brief: 'Cities climb, oil flows and records fall, but someone is building in secret. Win the sky above the new towers, stop the tanks on the road, and meet a giant that has seven engines.',
    goals: [kill('plane', 4), kill('tank', 3), boss('fortress')],
    pool: fighting(planesOf('interwar')), biomes: ['farmland', 'steppe', 'coast', 'meadow'], time: 0.1,
    rivals: (own) => ({ fighters: others(['p26', 'fury', 'i16', 'gladiator'], own), heavy: 'ju52' }),
    rival: { hp: 2, score: 130, speed: 43 }, aces: ['THE BARNSTORMER', 'EL HALCÓN', 'SILVER DOLLAR', 'THE MARQUIS'], lighter: true,
    boss: { kind: 'fortress', name: 'THE IRON CONDOR', tough: 0.62, wait: 1.3, heavy: () => 'k7' },
    targets: [{ kind: 'building', share: 5, make: S.makeDecoTower }, { kind: 'factory', share: 2 }, { kind: 'depot', share: 3, make: S.makeDerrick }, { kind: 'building', share: 2, make: S.makeWaterTower }, { kind: 'building', share: 2, make: S.makeFillingStation }, { kind: 'aagun', share: 3 }, { kind: 'tank', share: 3, make: S.makeLightTank }],
    town: { houses: [S.makeDecoTower, S.makeDecoTower, makeBuilding], gap: 13 },
    landmarks: [S.makeTerminal],
    cars: [S.makeSaloon, S.makeSaloon, makeCar], engine: makeLocomotive, wagon: makeTrainCar, hangar: makeHangar, tower: makeControlTower, grass: true,
  },
  {
    id: 'ww2', name: 'World War II', years: '1939–1945',
    brief: 'Bunkers on the beaches, radar on the hills, and bombers over both. Break up a raid, clear its fighters, then follow the coast out to sea, where a battleship is waiting.',
    goals: [kill('bomber', 1), kill('plane', 5), boss('battleship')],
    pool: fighting(planesOf('ww2')), biomes: ['farmland', 'coast', 'forest', 'farmland'], time: 0.12, foe: 'bf109', lighter: true,
    boss: { kind: 'battleship', name: 'THE BLACK ADMIRAL', tough: 0.7, wait: 1.2 },
    targets: [{ kind: 'building', share: 4, make: S.makeBunker }, { kind: 'building', share: 3, make: S.makeNissen }, { kind: 'factory', share: 2, make: S.makeRadarMasts }, { kind: 'aagun', share: 4 }, { kind: 'tank', share: 4 }, { kind: 'factory', share: 2 }, { kind: 'depot', share: 2 }],
    town: { houses: [makeCottage, makeCottage, makeBuilding, S.makeRuin, makeChurch], gap: 12 },
    landmarks: [S.makeFlakTower],
    cars: [makeCar], engine: makeLocomotive, wagon: makeTrainCar, hangar: makeHangar, tower: makeControlTower, grass: false,
  },
  {
    id: 'coldwar', name: 'The Cold War', years: '1947–1973',
    brief: 'White domes listen all night and missiles stand ready in the woods. Knock out their launchers, fight your way through the jets, and stop the bomber that must never arrive.',
    goals: [kill('aagun', 3, ['A MISSILE SITE', 'MISSILE SITES']), kill('plane', 5), boss('fortress')],
    pool: fighting(planesOf('coldwar')), biomes: ['forest', 'alpine', 'farmland', 'meadow'], time: 0.16, foe: 'mig21', aces: undefined, lighter: false,
    boss: { kind: 'fortress', name: 'THE DOOMSDAY BIRD', tough: 0.78, wait: 1.15, heavy: (own) => (EAST.includes(own.id) ? 'b36' : 'tu95') },
    targets: [{ kind: 'building', share: 4, make: S.makeFlats }, { kind: 'factory', share: 3, make: S.makeRadomes }, { kind: 'aagun', share: 5, make: S.makeSam }, { kind: 'tank', share: 4, make: S.makeBattleTank }, { kind: 'depot', share: 2 }, { kind: 'factory', share: 1 }, { kind: 'building', share: 1, make: S.makeWaterTower }],
    town: { houses: [S.makeFlats], gap: 19 },
    landmarks: [S.makePowerStation],
    cars: [S.makeFinCar, S.makeFinCar, makeCar], engine: S.makeDiesel, wagon: S.makeCoach, hangar: makeHangar, tower: makeControlTower, grass: false,
  },
  {
    id: 'modern', name: 'Modern Times', years: '1974 on',
    brief: 'Glass towers, wind farms and radar that sees everything. Take on the best fighters flying and the ace who leads them. Then something very large, very dark and very quiet comes out of the dusk.',
    goals: [kill('plane', 5), kill('ace', 1), boss('fortress')],
    pool: fighting(planesOf('modern')), biomes: ['meadow', 'coast', 'farmland', 'steppe'], time: 0.3, foe: 'su27', lighter: false,
    boss: { kind: 'fortress', name: 'NIGHTFALL', tough: 0.88, wait: 1.05, heavy: (own) => (EAST.includes(own.id) ? 'b2' : 'tu160') },
    targets: [{ kind: 'building', share: 5, make: S.makeGlassTower }, { kind: 'windmill', share: 4, make: S.makeTurbine }, { kind: 'depot', share: 3, make: S.makeContainers }, { kind: 'depot', share: 2, make: S.makeSolar }, { kind: 'aagun', share: 4, make: S.makeSamModern }, { kind: 'tank', share: 3, make: S.makeBattleTank }, { kind: 'factory', share: 1 }],
    town: { houses: [S.makeGlassTower], gap: 15 },
    landmarks: [S.makeStadium],
    cars: [S.makeModernCar], engine: S.makeExpress, wagon: S.makeExpressCoach, hangar: makeHangar, tower: makeControlTower, grass: false,
  },
  {
    id: 'space', name: 'The Space Age', years: 'To the edge of space',
    brief: 'The sky turns black and the stars come out at noon. Robot fighters guard the launch pads, and behind them waits the mothership. Break its ring of guns, then the guns on its hull, and only then its heart. Everything since 1903 has led to this.',
    goals: [kill('plane', 5, ['A DRONE', 'DRONES']), kill('ace', 1, ['THE LEAD DRONE', 'LEAD DRONES']), boss('mothership')],
    pool: ['x15', 'ss1', 'shuttle', 'hl10', 'xb70', 'sr71', 'x1', 'skyrocket'], biomes: ['steppe'], time: 0.03, calm: true,
    rivals: () => 'drones', rival: { hp: 2, score: 220, speed: 58 }, aces: ['UNIT ONE', 'VECTOR', 'NULL', 'SENTINEL'], lighter: false,
    boss: { kind: 'mothership', name: 'THE MOTHERSHIP', tough: 1, wait: 0.9 },
    targets: [{ kind: 'factory', share: 3, make: S.makeLaunchPad }, { kind: 'building', share: 4, make: S.makeDomes }, { kind: 'depot', share: 3, make: S.makeSpheres }, { kind: 'factory', share: 2, make: S.makeGreatDish }, { kind: 'aagun', share: 4, make: S.makeLaser }, { kind: 'tank', share: 3, make: S.makeRover }, { kind: 'factory', share: 1, make: S.makeRadomes }],
    town: { houses: [S.makeDomes, S.makeDomes, S.makeSpheres], gap: 17 },
    landmarks: [S.makeAssemblyHall, S.makeLaunchPad],
    cars: [S.makeModernCar, S.makeRover], engine: S.makeExpress, wagon: S.makeExpressCoach, hangar: makeHangar, tower: makeControlTower, grass: false,
  },
];

export const pickOne = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

/** One target, as often as its share says. */
export function pickTarget(age: Age, kind?: Target['kind']): Target {
  const list = kind ? age.targets.filter((t) => t.kind === kind) : age.targets;
  let r = Math.random() * list.reduce((n, t) => n + t.share, 0);
  return list.find((t) => (r -= t.share) <= 0) ?? list[0] ?? { kind: kind ?? 'building', share: 1 };
}

/** An aircraft of the age, at random; a different one from last time. */
export function drawPlane(age: Age, not?: PlaneType): PlaneType {
  return pickOne(age.pool.filter((id) => id !== not));
}

export const stageOf = (age: Age, plane: PlaneType): Mission => ({
  id: `time-${age.id}`, title: age.name, year: PLANE_MAP[plane].year, plane, brief: age.brief, goals: age.goals, age,
  sky: { biome: age.biomes[0], time: age.time },
});
