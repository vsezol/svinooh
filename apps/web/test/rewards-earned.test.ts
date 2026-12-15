import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { claimTimes, earnedSeries } from '../src/lib/rewards-earned';

const HOUR = 3600e3;
const times = [0, 1, 2, 3, 4].map((hour) => hour * HOUR);
const claimable = { times, values: [40, 70, 50, 80, 100] };
const claimed = { times, values: [0, 0, 20, 20, 20] };

test('rewards earned start from zero and keep growing through a claim', () => {
  assert.deepEqual(earnedSeries(claimable, claimed, 'all'), { times, values: [0, 30, 30, 60, 80] });
});

test('the count starts where the period does', () => {
  assert.deepEqual(earnedSeries(claimable, claimed, '1h'), { times: times.slice(3), values: [0, 20] });
});

test('an API that does not send claims yet gives no line', () => {
  assert.deepEqual(earnedSeries(claimable, { times: [], values: [] }, 'all').values, []);
});

test('a claim is marked where the rewards dropped', () => {
  assert.deepEqual(claimTimes(claimed), [2 * HOUR]);
});

test('a failed scan that came back is not marked', () => {
  assert.deepEqual(claimTimes({ times, values: [0, 210, 210, 0, 50] }), [4 * HOUR]);
});
