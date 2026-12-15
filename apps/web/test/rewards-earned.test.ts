import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { periodChange } from '../src/lib/history';
import { claimTimes, earnedSeries } from '../src/lib/rewards-earned';

const HOUR = 3600e3;
const times = [0, 1, 2, 3, 4].map((hour) => hour * HOUR);
const claimable = { times, values: [40, 70, 50, 80, 100] };
const claimed = { times, values: [0, 0, 20, 20, 20] };

test('rewards earned keep growing through a claim', () => {
  assert.deepEqual(earnedSeries(claimable, claimed).values, [40, 70, 70, 100, 120]);
});

test('the change over a period starts at the first reading inside it', () => {
  const earned = earnedSeries(claimable, claimed);
  assert.equal(periodChange(earned, 'all')?.chg, 80);
  assert.equal(periodChange(earned, '1h')?.chg, 20);
});

test('an API that does not send claims yet gives no line', () => {
  assert.deepEqual(earnedSeries(claimable, { times: [], values: [] }).values, []);
});

test('a claim is marked where the rewards dropped', () => {
  assert.deepEqual(claimTimes(claimed), [2 * HOUR]);
});

test('a failed scan that came back is not marked', () => {
  assert.deepEqual(claimTimes({ times, values: [0, 210, 210, 0, 50] }), [4 * HOUR]);
});
