// Unit tests for AstroDice MCP core logic (runs against the compiled dist/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  rollDice,
  renderRollInterpretation,
  renderComboExplanation,
  lookupSunSign,
  isValidDate,
  getDailyReflection,
} from '../dist/astrology.js';
import { PLANETS, SIGNS, HOUSES } from '../dist/data.js';

test('rollDice: same seed is reproducible', () => {
  const a = rollDice('hello');
  const b = rollDice('hello');
  assert.deepEqual(a, b);
  assert.ok(PLANETS.some((p) => p.id === a.planet.id));
  assert.ok(SIGNS.some((s) => s.id === a.sign.id));
  assert.ok(HOUSES.some((h) => h.id === a.house.id));
});

test('rollDice: different seeds give different results (statistically)', () => {
  const a = rollDice(1);
  const b = rollDice(2);
  // Three independent picks; it is overwhelmingly likely at least one differs.
  const differs = a.planet.id !== b.planet.id || a.sign.id !== b.sign.id || a.house.id !== b.house.id;
  assert.equal(differs, true);
});

test('rollDice: no seed uses true randomness and stays valid', () => {
  const a = rollDice();
  const b = rollDice();
  assert.ok(a.planet && a.sign && a.house);
  // Extremely unlikely to be identical, but not asserted — just that both are valid.
  assert.ok(b.planet && b.sign && b.house);
});

test('renderRollInterpretation: non-empty, includes question keyword', () => {
  const roll = rollDice('seed-123');
  const text = renderRollInterpretation(roll, 'Should I change jobs?', 'seed-123');
  assert.ok(text.length > 40);
  assert.match(text, /jobs/i);
});

test('lookupSunSign: all 12 sign boundary dates', () => {
  const cases = [
    [3, 21, 'Aries'], [4, 19, 'Aries'], [4, 20, 'Taurus'], [5, 20, 'Taurus'],
    [5, 21, 'Gemini'], [6, 20, 'Gemini'], [6, 21, 'Cancer'], [7, 22, 'Cancer'],
    [7, 23, 'Leo'], [8, 22, 'Leo'], [8, 23, 'Virgo'], [9, 22, 'Virgo'],
    [9, 23, 'Libra'], [10, 22, 'Libra'], [10, 23, 'Scorpio'], [11, 21, 'Scorpio'],
    [11, 22, 'Sagittarius'], [12, 21, 'Sagittarius'], [12, 22, 'Capricorn'], [1, 19, 'Capricorn'],
    [1, 20, 'Aquarius'], [2, 18, 'Aquarius'], [2, 19, 'Pisces'], [3, 20, 'Pisces'],
  ];
  for (const [m, d, expected] of cases) {
    assert.equal(lookupSunSign(m, d).sign.id, expected, `${m}/${d} should be ${expected}`);
  }
});

test('isValidDate: valid and invalid dates', () => {
  assert.equal(isValidDate(1, 1), true);
  assert.equal(isValidDate(2, 29), true); // 2000 is a leap year
  assert.equal(isValidDate(12, 31), true);
  assert.equal(isValidDate(2, 30), false);
  assert.equal(isValidDate(4, 31), false);
  assert.equal(isValidDate(13, 1), false);
  assert.equal(isValidDate(0, 1), false);
  assert.equal(isValidDate(1, 32), false);
});

test('lookupSunSign: invalid date throws a clear error', () => {
  assert.throws(() => lookupSunSign(2, 30), /Invalid date/);
  assert.throws(() => lookupSunSign(13, 1), /Invalid date/);
});

test('renderComboExplanation: every combination is non-empty and does not throw', () => {
  for (const p of PLANETS) {
    for (const s of SIGNS) {
      for (const h of HOUSES) {
        const text = renderComboExplanation(p, s, h, `${p.id}-${s.id}-${h.id}`);
        assert.ok(text.length > 60, `${p.id}/${s.id}/${h.id} too short`);
        assert.match(text, new RegExp(p.id));
        assert.match(text, new RegExp(s.id));
      }
    }
  }
});

test('getDailyReflection: same date is stable, different dates differ, invalid throws', () => {
  const a = getDailyReflection('2026-03-21');
  const b = getDailyReflection('2026-03-21');
  assert.deepEqual(a, b);
  const c = getDailyReflection('2026-03-22');
  assert.notDeepEqual(a, c);
  assert.throws(() => getDailyReflection('2026/03/21'), /Invalid date format/);
  assert.throws(() => getDailyReflection('not-a-date'), /Invalid date format/);
});
