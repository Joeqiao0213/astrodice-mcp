// Core AstroDice logic: deterministic (seeded) and random dice rolls, sun-sign
// lookup, combination interpretation, and daily reflection. Fully offline.

import {
  PLANETS,
  SIGNS,
  HOUSES,
  SUN_SIGNS,
  getPlanet,
  getSign,
  getHouse,
  type Planet,
  type Sign,
  type House,
} from './data.js';

export const SITE_LINK = 'https://astrodice.ai/?utm_source=astrodice-mcp&utm_medium=mcp';

const ORDINALS = [
  '1st', '2nd', '3rd', '4th', '5th', '6th',
  '7th', '8th', '9th', '10th', '11th', '12th',
];

// --- Deterministic PRNG (mulberry32) with string hashing (FNV-1a) ---

function fnv1a(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeRng(seed?: string | number): () => number {
  if (seed === undefined || seed === null || seed === '') return Math.random;
  const n = typeof seed === 'number' ? seed : fnv1a(String(seed));
  return mulberry32(n);
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function ordinal(n: number): string {
  return ORDINALS[Math.max(0, Math.min(11, n - 1))];
}

// --- Dice roll ---

export interface DiceRoll {
  planet: Planet;
  sign: Sign;
  house: House;
}

export function rollDice(seed?: string | number): DiceRoll {
  const rng = makeRng(seed);
  const planet = pick(PLANETS, rng);
  const sign = pick(SIGNS, rng);
  const house = pick(HOUSES, rng);
  return { planet, sign, house };
}

// --- Interpretation rendering ---

function describePlanetInSign(planet: Planet, sign: Sign, variant: number): string {
  const kw = sign.keywords[variant % sign.keywords.length];
  switch (variant % 3) {
    case 0:
      return `${planet.id} in ${sign.id} carries ${planet.core} through a ${kw}, ${sign.mode.toLowerCase()} temperament.`;
    case 1:
      return `With ${planet.id} moving through ${sign.id}, the focus of ${planet.keywords[0]} takes on a ${kw} flavor — ${sign.style}.`;
    default:
      return `${planet.id} in ${sign.id} blends the urge of ${planet.keywords[1]} with ${sign.id}'s ${kw} way of engaging the world.`;
  }
}

function describeHouse(house: House, variant: number): string {
  switch (variant % 3) {
    case 0:
      return `This lands in the ${ordinal(house.id)} house of ${house.domain}, turning attention to ${house.focus}.`;
    case 1:
      return `Placed in the ${ordinal(house.id)} house (${house.domain}), the energy shows up around ${house.focus}.`;
    default:
      return `The ${ordinal(house.id)} house — ${house.domain} — is the stage, so the theme becomes ${house.focus}.`;
  }
}

function reflectOnQuestion(question: string | undefined, planet: Planet, sign: Sign, house: House, variant: number): string {
  if (!question || !question.trim()) return '';
  const q = question.trim();
  switch (variant % 3) {
    case 0:
      return `Held against your question — "${q}" — this combination suggests the real work is less about the answer and more about ${house.focus}, met with ${sign.keywords[0]} honesty.`;
    case 1:
      return `For "${q}", ${planet.id} in ${sign.id} invites you to lean into ${planet.keywords[0]} while staying honest about the ${house.domain} dimension.`;
    default:
      return `Reading "${q}" through this throw, the through-line is ${planet.keywords[0]} expressed in a ${sign.keywords[1]} way — most visible in the area of ${house.domain}.`;
  }
}

export function renderRollInterpretation(roll: DiceRoll, question?: string, seed?: string | number): string {
  const rng = makeRng(seed === undefined ? undefined : `${seed ?? ''}:${roll.planet.id}:${roll.sign.id}:${roll.house.id}:${question ?? ''}`);
  const v1 = Math.floor(rng() * 3);
  const v2 = Math.floor(rng() * 3);
  const v3 = Math.floor(rng() * 3);
  const parts = [describePlanetInSign(roll.planet, roll.sign, v1), describeHouse(roll.house, v2)];
  const q = reflectOnQuestion(question, roll.planet, roll.sign, roll.house, v3);
  if (q) parts.push(q);
  return parts.join(' ');
}

// --- Sun-sign lookup ---

export interface SunSignResult {
  sign: Sign;
  start: string;
  end: string;
}

function daysInMonth(month: number, year = 2000): number {
  return new Date(year, month, 0).getDate();
}

export function isValidDate(month: number, day: number): boolean {
  if (!Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  return day <= daysInMonth(month);
}

export function lookupSunSign(month: number, day: number): SunSignResult {
  if (!isValidDate(month, day)) {
    throw new Error(`Invalid date: month=${month} day=${day}. Use a real calendar date (e.g. 2/30 is not valid).`);
  }
  for (const range of SUN_SIGNS) {
    const [sm, sd] = range.start;
    const [em, ed] = range.end;
    // Capricorn wraps across the year boundary.
    if (sm > em) {
      if ((month === sm && day >= sd) || (month === em && day <= ed)) {
        return { sign: getSign(range.sign)!, start: formatDate(sm, sd), end: formatDate(em, ed) };
      }
    } else if ((month === sm && day >= sd) || (month === em && day <= ed)) {
      return { sign: getSign(range.sign)!, start: formatDate(sm, sd), end: formatDate(em, ed) };
    }
  }
  // Unreachable given valid input, but keep a safe fallback.
  return { sign: getSign('Aries')!, start: 'Mar 21', end: 'Apr 19' };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function formatDate(month: number, day: number): string {
  return `${MONTHS[month - 1]} ${day}`;
}

// --- Combination explanation ---

export function renderComboExplanation(planet: Planet, sign: Sign, house: House, seed?: string | number): string {
  const rng = makeRng(seed === undefined ? undefined : `${seed}:${planet.id}:${sign.id}:${house.id}`);
  const v1 = Math.floor(rng() * 3);
  const v2 = Math.floor(rng() * 3);
  const v3 = Math.floor(rng() * 3);
  const sentences = [describePlanetInSign(planet, sign, v1), describeHouse(house, v2)];

  const elementNote = `As a ${sign.element.toLowerCase()} sign, ${sign.id} adds a ${sign.element === 'Fire' ? 'warm, catalytic' : sign.element === 'Earth' ? 'grounded, tangible' : sign.element === 'Air' ? 'light, conceptual' : 'fluid, receptive'} quality.`;
  const modeNote = `Because ${sign.id} is ${sign.mode.toLowerCase()}, the expression tends toward ${sign.mode === 'Cardinal' ? 'starting things' : sign.mode === 'Fixed' ? 'holding steady' : 'adapting as it goes'}.`;
  sentences.push(v3 % 2 === 0 ? elementNote : modeNote);
  sentences.push(
    `In practice this combination points toward ${planet.keywords[0]} applied to ${house.focus} — a theme worth returning to when ${house.domain} feels especially alive.`,
  );
  return sentences.join(' ');
}

// --- Daily reflection (deterministic by date) ---

export interface DailyReflection {
  date: string;
  planet: Planet;
  sign: Sign;
  house: House;
  prompt: string;
  question: string;
}

const REFLECTION_QUESTIONS = [
  'Where in your life is this energy already quietly at work, and what would change if you named it?',
  'What would it look like to spend today acting from this theme rather than reacting to circumstance?',
  'Which small, honest step could you take today to move this area a little closer to what you want?',
];

export function getDailyReflection(dateStr?: string): DailyReflection {
  const date = dateStr || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`Invalid date format: "${date}". Use YYYY-MM-DD.`);
  }
  const seed = fnv1a(`daily:${date}`);
  const rng = mulberry32(seed);
  const planet = pick(PLANETS, rng);
  const sign = pick(SIGNS, rng);
  const house = pick(HOUSES, rng);
  const question = REFLECTION_QUESTIONS[Math.floor(rng() * REFLECTION_QUESTIONS.length)];
  const prompt = `Today's focus is ${planet.id} in ${sign.id} across the ${ordinal(house.id)} house (${house.domain}). Sit with the idea of ${planet.keywords[0]} expressed with ${sign.keywords[0]} warmth, especially around ${house.focus}.`;
  return { date, planet, sign, house, prompt, question };
}
