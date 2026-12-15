import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { claimedSoFar } from '../src/portfolio/claimed-rewards';

const TEN_MINUTES = 10 * 60_000;

const claimedOver = (values: Array<number | null>): number[] =>
  claimedSoFar(values.map((claimable, i) => ({ t: i * TEN_MINUTES, claimable })));

test('a partial claim counts only what was taken out', () => {
  const values = [0, 30, 70, 50, 80, 100];
  const claimed = claimedOver(values);
  assert.deepEqual(claimed, [0, 0, 0, 20, 20, 20]);
  assert.equal(values.at(-1)! + claimed.at(-1)! - values[0], 70 + 50);
});

test('several claims add up', () => {
  assert.deepEqual(claimedOver([500, 0, 20, 40, 10, 30]), [0, 500, 500, 500, 530, 530]);
});

test('prices moving the value a little are not a claim', () => {
  assert.deepEqual(claimedOver([200, 198, 197, 196, 200]), [0, 0, 0, 0, 0]);
});

test('cents of dust are not a claim', () => {
  assert.deepEqual(claimedOver([0.05, 0.01, 0.02]), [0, 0, 0]);
});

test('a reading that vanishes and comes back at once is a failed scan, not a claim', () => {
  assert.deepEqual(claimedOver([300, 301, 90, 90, 302, 303]), [0, 0, 0, 0, 0, 0]);
});

test('a claim still counts when the rewards grow back by themselves', () => {
  assert.deepEqual(claimedOver([100, 96, 97, 98, 99, 100]), [0, 4, 4, 4, 4, 4]);
});

test('the first recorded reading is a starting level, not a claim', () => {
  assert.deepEqual(claimedOver([null, null, 40, 10]), [0, 0, 0, 30]);
});
