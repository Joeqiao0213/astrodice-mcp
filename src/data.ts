// Original English astrology reference tables for AstroDice MCP.
// All interpretations are written fresh for this project; nothing is copied
// from the AstroDice website or any published book.

export interface Planet {
  id: string;
  keywords: string[];
  core: string;
}

export const PLANETS: Planet[] = [
  { id: 'Sun',     keywords: ['vitality', 'identity', 'will', 'purpose'], core: 'your core self, life force, and the will to shine' },
  { id: 'Moon',    keywords: ['emotion', 'intuition', 'nurture', 'memory'], core: 'your feelings, instincts, and what makes you feel safe' },
  { id: 'Mercury', keywords: ['communication', 'curiosity', 'thought', 'exchange'], core: 'how you think, speak, learn, and connect ideas' },
  { id: 'Venus',   keywords: ['love', 'beauty', 'harmony', 'pleasure'], core: 'what you value, attract, and find beautiful' },
  { id: 'Mars',    keywords: ['drive', 'courage', 'desire', 'action'], core: 'your energy, assertiveness, and how you pursue what you want' },
  { id: 'Jupiter', keywords: ['expansion', 'wisdom', 'luck', 'growth'], core: 'where you grow, take chances, and find meaning' },
  { id: 'Saturn',  keywords: ['structure', 'discipline', 'limits', 'responsibility'], core: 'boundaries, patience, and the work that builds lasting things' },
  { id: 'Uranus',  keywords: ['innovation', 'freedom', 'breakthrough', 'change'], core: 'sudden insight, originality, and the urge to break free' },
  { id: 'Neptune', keywords: ['dream', 'imagination', 'intuition', 'transcendence'], core: 'vision, compassion, and the porous border between real and imagined' },
  { id: 'Pluto',   keywords: ['transformation', 'power', 'depth', 'rebirth'], core: 'deep change, hidden forces, and the power of letting go' },
];

export interface Sign {
  id: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  mode: 'Cardinal' | 'Fixed' | 'Mutable';
  keywords: string[];
  style: string;
}

export const SIGNS: Sign[] = [
  { id: 'Aries',       element: 'Fire',  mode: 'Cardinal', keywords: ['bold', 'direct', 'pioneering'],       style: 'expresses energy with bold, immediate, first-move courage' },
  { id: 'Taurus',      element: 'Earth', mode: 'Fixed',    keywords: ['steady', 'sensual', 'grounded'],       style: 'expresses energy with calm, patient, pleasure-seeking steadiness' },
  { id: 'Gemini',      element: 'Air',   mode: 'Mutable',  keywords: ['curious', 'quick', 'versatile'],       style: 'expresses energy through words, questions, and fast-moving curiosity' },
  { id: 'Cancer',      element: 'Water', mode: 'Cardinal', keywords: ['nurturing', 'intuitive', 'protective'], style: 'expresses energy with emotional warmth and protective instinct' },
  { id: 'Leo',         element: 'Fire',  mode: 'Fixed',    keywords: ['confident', 'warm', 'expressive'],     style: 'expresses energy with generosity, flair, and a need to be seen' },
  { id: 'Virgo',       element: 'Earth', mode: 'Mutable',  keywords: ['precise', 'analytical', 'helpful'],    style: 'expresses energy through careful detail, service, and refinement' },
  { id: 'Libra',       element: 'Air',   mode: 'Cardinal', keywords: ['balanced', 'gracious', 'social'],      style: 'expresses energy through fairness, charm, and the search for harmony' },
  { id: 'Scorpio',     element: 'Water', mode: 'Fixed',    keywords: ['intense', 'deep', 'private'],          style: 'expresses energy with depth, intensity, and quiet emotional power' },
  { id: 'Sagittarius', element: 'Fire',  mode: 'Mutable',  keywords: ['adventurous', 'optimistic', 'philosophical'], style: 'expresses energy as restless exploration and big-picture optimism' },
  { id: 'Capricorn',   element: 'Earth', mode: 'Cardinal', keywords: ['ambitious', 'disciplined', 'practical'], style: 'expresses energy through structure, ambition, and long-term planning' },
  { id: 'Aquarius',    element: 'Air',   mode: 'Fixed',    keywords: ['original', 'independent', 'humanitarian'], style: 'expresses energy with detachment, invention, and a love of ideas' },
  { id: 'Pisces',      element: 'Water', mode: 'Mutable',  keywords: ['dreamy', 'compassionate', 'intuitive'], style: 'expresses energy through empathy, imagination, and dissolving boundaries' },
];

export interface House {
  id: number;
  domain: string;
  focus: string;
}

export const HOUSES: House[] = [
  { id: 1,  domain: 'identity and first impressions', focus: 'how you show up and start things' },
  { id: 2,  domain: 'money, values, and possessions', focus: 'what you own and what you are worth to yourself' },
  { id: 3,  domain: 'communication, siblings, and learning', focus: 'the everyday exchange of words and ideas' },
  { id: 4,  domain: 'home, family, and roots', focus: 'your private foundation and where you belong' },
  { id: 5,  domain: 'creativity, romance, and play', focus: 'joy, self-expression, and what you make for love of it' },
  { id: 6,  domain: 'work, health, and daily routines', focus: 'habits, service, and the care of body and craft' },
  { id: 7,  domain: 'partnerships and one-to-one bonds', focus: 'the mirror of close relationships and commitments' },
  { id: 8,  domain: 'shared resources, intimacy, and transformation', focus: 'merging, trust, and what changes you deeply' },
  { id: 9,  domain: 'travel, higher learning, and philosophy', focus: 'expanding horizons through belief and exploration' },
  { id: 10, domain: 'career, public image, and ambition', focus: 'your calling and how the world receives you' },
  { id: 11, domain: 'friendships, community, and hopes', focus: 'the groups you join and the future you dream of' },
  { id: 12, domain: 'subconscious, solitude, and endings', focus: 'the hidden, the spiritual, and the quiet behind the scenes' },
];

// Tropical sun-sign date ranges. Each entry: [startMonth, startDay, endMonth, endDay].
export interface SunSignRange {
  sign: string;
  start: [number, number];
  end: [number, number];
}

export const SUN_SIGNS: SunSignRange[] = [
  { sign: 'Capricorn',   start: [12, 22], end: [1, 19] },
  { sign: 'Aquarius',    start: [1, 20],  end: [2, 18] },
  { sign: 'Pisces',      start: [2, 19],  end: [3, 20] },
  { sign: 'Aries',       start: [3, 21],  end: [4, 19] },
  { sign: 'Taurus',      start: [4, 20],  end: [5, 20] },
  { sign: 'Gemini',      start: [5, 21],  end: [6, 20] },
  { sign: 'Cancer',      start: [6, 21],  end: [7, 22] },
  { sign: 'Leo',         start: [7, 23],  end: [8, 22] },
  { sign: 'Virgo',       start: [8, 23],  end: [9, 22] },
  { sign: 'Libra',       start: [9, 23],  end: [10, 22] },
  { sign: 'Scorpio',     start: [10, 23], end: [11, 21] },
  { sign: 'Sagittarius', start: [11, 22], end: [12, 21] },
];

export const PLANET_IDS = PLANETS.map((p) => p.id);
export const SIGN_IDS = SIGNS.map((s) => s.id);

export function getPlanet(id: string): Planet | undefined {
  return PLANETS.find((p) => p.id.toLowerCase() === id.toLowerCase());
}

export function getSign(id: string): Sign | undefined {
  return SIGNS.find((s) => s.id.toLowerCase() === id.toLowerCase());
}

export function getHouse(id: number): House | undefined {
  return HOUSES.find((h) => h.id === id);
}
