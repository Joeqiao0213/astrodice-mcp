#!/usr/bin/env node
// AstroDice MCP server — free, local, offline astrology dice readings.
// Original English interpretations; no network requests at runtime.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  rollDice,
  renderRollInterpretation,
  renderComboExplanation,
  lookupSunSign,
  isValidDate,
  getDailyReflection,
  SITE_LINK,
} from './astrology.js';
import {
  PLANETS,
  SIGNS,
  PLANET_IDS,
  SIGN_IDS,
  getPlanet,
  getSign,
  getHouse,
  type Sign,
} from './data.js';

const DISCLAIMER = 'For entertainment and self-reflection only. Not medical, financial, or legal advice.';

function signOverview(sign: Sign): string {
  const first = sign.style.charAt(0).toUpperCase() + sign.style.slice(1);
  return `${sign.id} is a ${sign.element.toLowerCase()} ${sign.mode.toLowerCase()} sign. ${first}. Its core themes are ${sign.keywords[0]}, ${sign.keywords[1]}, and ${sign.keywords[2]}.`;
}

const ORDINAL_SUFFIX = ['th', 'st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th', 'th'];
function ordinalSuffix(n: number): string {
  const mod100 = n % 100;
  return ORDINAL_SUFFIX[mod100 >= 11 && mod100 <= 13 ? 0 : Math.min(n % 10, 4)] || 'th';
}

const server = new McpServer(
  { name: 'astrodice-mcp', version: '0.1.0' },
  { capabilities: { tools: {} } },
);

// 1. roll_astrology_dice
server.registerTool(
  'roll_astrology_dice',
  {
    title: 'Roll Astrology Dice',
    description:
      'Roll three astrology dice — a planet, a zodiac sign, and a house — and get an original English symbolic interpretation. Optionally provide a question for a more focused reading, and a seed for reproducible results.',
    inputSchema: {
      question: z.string().max(300).optional().describe('Optional question to shape the reading (max 300 characters).'),
      seed: z.union([z.string(), z.number()]).optional().describe('Optional seed for deterministic, reproducible rolls.'),
    },
  },
  async ({ question, seed }) => {
    const roll = rollDice(seed);
    const interpretation = renderRollInterpretation(roll, question, seed);
    const q = question && question.trim() ? `\n**Question:** ${question.trim()}\n` : '';
    const text = [
      '# AstroDice Reading',
      '',
      q,
      '## Your Throw',
      '',
      `- **Planet:** ${roll.planet.id} — ${roll.planet.keywords.join(', ')}`,
      `- **Zodiac Sign:** ${roll.sign.id} (${roll.sign.element}, ${roll.sign.mode}) — ${roll.sign.keywords.join(', ')}`,
      `- **House:** ${roll.house.id} (${roll.house.domain})`,
      '',
      '## Interpretation',
      '',
      interpretation,
      '',
      '---',
      '',
      `[Try the free interactive 3D dice reading at AstroDice](${SITE_LINK})`,
      '',
      `*${DISCLAIMER}*`,
    ].filter((line) => line !== '' || true).join('\n');
    return { content: [{ type: 'text', text }] };
  },
);

// 2. lookup_zodiac_sign
server.registerTool(
  'lookup_zodiac_sign',
  {
    title: 'Look Up Zodiac Sign',
    description:
      'Find the sun sign (tropical zodiac) for a given birth month and day, with date range, element, mode, keywords, and a short original description.',
    inputSchema: {
      month: z.number().int().min(1).max(12).describe('Birth month (1–12).'),
      day: z.number().int().min(1).max(31).describe('Birth day (1–31).'),
    },
  },
  async ({ month, day }) => {
    if (!isValidDate(month, day)) {
      return {
        content: [{ type: 'text', text: `Invalid date: month=${month} day=${day}. Please provide a real calendar date (for example, February 30 is not valid).` }],
        isError: true,
      };
    }
    const { sign, start, end } = lookupSunSign(month, day);
    const text = [
      '# Sun Sign',
      '',
      `## ${sign.id}`,
      '',
      `- **Date range:** ${start} – ${end}`,
      `- **Element:** ${sign.element} · **Mode:** ${sign.mode}`,
      `- **Keywords:** ${sign.keywords.join(', ')}`,
      '',
      signOverview(sign),
      '',
      '---',
      '',
      `[Roll your full planet + sign + house reading at AstroDice](${SITE_LINK})`,
      '',
      `*${DISCLAIMER}*`,
    ].join('\n');
    return { content: [{ type: 'text', text }] };
  },
);

// 3. explain_dice_combo
server.registerTool(
  'explain_dice_combo',
  {
    title: 'Explain Dice Combination',
    description:
      'Explain a specific planet-in-sign-in-house combination with 2–4 sentences of original English symbolic interpretation.',
    inputSchema: {
      planet: z.enum(PLANET_IDS as [string, ...string[]]).describe('One of the 10 planets.'),
      sign: z.enum(SIGN_IDS as [string, ...string[]]).describe('One of the 12 zodiac signs.'),
      house: z.number().int().min(1).max(12).describe('House number (1–12).'),
    },
  },
  async ({ planet, sign, house }) => {
    const p = getPlanet(planet);
    const s = getSign(sign);
    const h = getHouse(house);
    if (!p || !s || !h) {
      return {
        content: [{ type: 'text', text: `Invalid combination: planet=${planet} sign=${sign} house=${house}.` }],
        isError: true,
      };
    }
    const explanation = renderComboExplanation(p, s, h);
    const text = [
      `# ${p.id} in ${s.id} in the ${house}${ordinalSuffix(house)} House`,
      '',
      explanation,
      '',
      '---',
      '',
      `[Try the free interactive 3D dice reading at AstroDice](${SITE_LINK})`,
      '',
      `*${DISCLAIMER}*`,
    ].join('\n');
    return { content: [{ type: 'text', text }] };
  },
);

// 4. get_daily_reflection
server.registerTool(
  'get_daily_reflection',
  {
    title: 'Get Daily Reflection',
    description:
      'Generate a deterministic astrology reflection prompt for a given date (defaults to today, UTC), with a focus planet/sign/house and a reflection question.',
    inputSchema: {
      date: z.string().optional().describe('Date in YYYY-MM-DD format. Defaults to today (UTC).'),
    },
  },
  async ({ date }) => {
    let reflection;
    try {
      reflection = getDailyReflection(date);
    } catch (e) {
      return { content: [{ type: 'text', text: (e as Error).message }], isError: true };
    }
    const text = [
      `# Daily Reflection — ${reflection.date}`,
      '',
      `## Today's Focus: ${reflection.planet.id} in ${reflection.sign.id} · House ${reflection.house.id} (${reflection.house.domain})`,
      '',
      reflection.prompt,
      '',
      `**Reflection question:** ${reflection.question}`,
      '',
      '---',
      '',
      `[Try the free interactive 3D dice reading at AstroDice](${SITE_LINK})`,
      '',
      `*${DISCLAIMER}*`,
    ].join('\n');
    return { content: [{ type: 'text', text }] };
  },
);

// 5. about_astrodice
server.registerTool(
  'about_astrodice',
  {
    title: 'About AstroDice',
    description: 'Learn what AstroDice is, how to use its five tools, privacy notes, and the entertainment-only disclaimer.',
    inputSchema: {},
  },
  async () => {
    const text = [
      '# About AstroDice MCP',
      '',
      'AstroDice is a free online astrology dice tool: roll a planet, a zodiac sign, and a house to get a playful symbolic reading. This MCP server brings the core rules and original short interpretations to your AI assistant — completely offline, with no data collection and no API key.',
      '',
      '## Tools',
      '',
      '- `roll_astrology_dice` — roll the three dice (planet, sign, house) with an optional question and seed.',
      '- `lookup_zodiac_sign` — find the sun sign for a month/day, with date range and keywords.',
      '- `explain_dice_combo` — explain a specific planet-in-sign-in-house combination.',
      '- `get_daily_reflection` — a deterministic daily reflection prompt for any date.',
      '- `about_astrodice` — this overview.',
      '',
      '## Example Prompts',
      '',
      '- "Roll the astrology dice for my question about whether to change jobs."',
      '- "What is my sun sign if I was born on March 21?"',
      '- "Explain Venus in Libra in the 7th house."',
      '- "Give me today\'s astrology reflection."',
      '',
      '## Privacy',
      '',
      'Runs entirely on your machine. No input is stored, transmitted, or logged; no network requests are made at runtime.',
      '',
      '## Disclaimer',
      '',
      'Astrology content is for entertainment and self-reflection only. It is not medical, financial, psychological, or legal advice, and it does not predict specific events.',
      '',
      '---',
      '',
      `[Visit AstroDice for the full interactive 3D experience](${SITE_LINK})`,
    ].join('\n');
    return { content: [{ type: 'text', text }] };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('Failed to start astrodice-mcp:', err);
  process.exit(1);
});
