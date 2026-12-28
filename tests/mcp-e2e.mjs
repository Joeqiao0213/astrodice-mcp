// MCP end-to-end smoke test: spawns the built server over stdio and drives it
// with the official SDK Client, exercising listTools + callTool for all 5 tools
// plus error-path cases.
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = path.resolve(__dirname, '..');

const client = new Client({ name: 'astrodice-mcp-e2e', version: '0.1.0' });
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [path.join(PROJECT_DIR, 'dist', 'index.js')],
  cwd: PROJECT_DIR,
});

let failures = 0;
function ok(label, cond, detail = '') {
  if (cond) console.log(`PASS ${label}`);
  else { failures += 1; console.log(`FAIL ${label} ${detail}`); }
}

function textOf(result) {
  return result.content
    .filter((c) => c.type === 'text')
    .map((c) => c.text)
    .join('\n');
}

try {
  await client.connect(transport);

  // 1. listTools
  const { tools } = await client.listTools();
  const names = tools.map((t) => t.name).sort();
  const expected = ['about_astrodice', 'explain_dice_combo', 'get_daily_reflection', 'lookup_zodiac_sign', 'roll_astrology_dice'];
  ok('listTools returns exactly 5 tools', names.length === 5 && expected.every((n) => names.includes(n)), `got ${names.join(',')}`);
  ok('every tool has a description', tools.every((t) => typeof t.description === 'string' && t.description.length > 10));
  ok('roll_astrology_dice has inputSchema', !!tools.find((t) => t.name === 'roll_astrology_dice')?.inputSchema);

  // 2. roll_astrology_dice with question + seed
  const roll1 = await client.callTool({ name: 'roll_astrology_dice', arguments: { question: 'Should I change careers?', seed: 'demo-seed' } });
  const rollText1 = textOf(roll1);
  ok('roll_astrology_dice succeeds', roll1.isError !== true && rollText1.length > 100);
  ok('roll includes planet/sign/house', /Planet:/.test(rollText1) && /Zodiac Sign:/.test(rollText1) && /House:/.test(rollText1));
  ok('roll includes question', /change careers/i.test(rollText1));
  ok('roll includes site link', rollText1.includes('https://astrodice.ai/?utm_source=astrodice-mcp&utm_medium=mcp'));
  ok('roll includes disclaimer', /entertainment/i.test(rollText1));

  // roll with seed is reproducible
  const roll2 = await client.callTool({ name: 'roll_astrology_dice', arguments: { seed: 'demo-seed' } });
  ok('roll is reproducible with same seed', textOf(roll2).includes(rollText1.split('\n').find((l) => l.includes('Planet:')) || ''));

  // 3. lookup_zodiac_sign
  const lookup = await client.callTool({ name: 'lookup_zodiac_sign', arguments: { month: 3, day: 21 } });
  const lookupText = textOf(lookup);
  ok('lookup_zodiac_sign succeeds', lookup.isError !== true && /Aries/.test(lookupText));
  ok('lookup includes date range and element', /Date range/.test(lookupText) && /Element/.test(lookupText));
  ok('lookup includes site link', lookupText.includes('astrodice.ai'));

  // 4. explain_dice_combo
  const combo = await client.callTool({ name: 'explain_dice_combo', arguments: { planet: 'Venus', sign: 'Libra', house: 7 } });
  const comboText = textOf(combo);
  ok('explain_dice_combo succeeds', combo.isError !== true && comboText.length > 80);
  ok('combo mentions planet/sign/house', /Venus/.test(comboText) && /Libra/.test(comboText) && /7th House/.test(comboText));
  ok('combo includes site link', comboText.includes('astrodice.ai'));

  // 5. get_daily_reflection
  const daily = await client.callTool({ name: 'get_daily_reflection', arguments: { date: '2026-06-15' } });
  const dailyText = textOf(daily);
  ok('get_daily_reflection succeeds', daily.isError !== true && /2026-06-15/.test(dailyText));
  ok('daily includes reflection question', /Reflection question/.test(dailyText));
  ok('daily includes site link', dailyText.includes('astrodice.ai'));

  // 6. about_astrodice
  const about = await client.callTool({ name: 'about_astrodice', arguments: {} });
  const aboutText = textOf(about);
  ok('about_astrodice succeeds', about.isError !== true && /About AstroDice/.test(aboutText));
  ok('about lists 5 tools', ['roll_astrology_dice', 'lookup_zodiac_sign', 'explain_dice_combo', 'get_daily_reflection', 'about_astrodice'].every((n) => aboutText.includes(n)));
  ok('about includes privacy + disclaimer', /Privacy/.test(aboutText) && /Disclaimer/.test(aboutText));

  // 7. error paths return clear errors (not crashes)
  const badDate = await client.callTool({ name: 'lookup_zodiac_sign', arguments: { month: 2, day: 30 } });
  ok('invalid date returns isError', badDate.isError === true, JSON.stringify(badDate));
  ok('invalid date message is clear', /Invalid date|not valid/i.test(textOf(badDate)));

  const badCombo = await client.callTool({ name: 'explain_dice_combo', arguments: { planet: 'NotAPlanet', sign: 'Libra', house: 7 } });
  ok('invalid planet is rejected (isError or validation error)', badCombo.isError === true || /error|invalid|Unknown/i.test(JSON.stringify(badCombo)));

  const badDaily = await client.callTool({ name: 'get_daily_reflection', arguments: { date: '06/15/2026' } });
  ok('invalid date format returns isError', badDaily.isError === true);

  // 8. long question (>300 chars) is rejected by schema
  const longQ = await client.callTool({ name: 'roll_astrology_dice', arguments: { question: 'x'.repeat(301) } });
  ok('overlong question is rejected', longQ.isError === true || /error/i.test(JSON.stringify(longQ)));

  console.log(failures ? `\nFAILED: ${failures}` : '\nALL PASSED');
  await client.close();
  process.exit(failures ? 1 : 0);
} catch (err) {
  console.error('E2E error:', err);
  try { await client.close(); } catch (_) {}
  process.exit(1);
}
