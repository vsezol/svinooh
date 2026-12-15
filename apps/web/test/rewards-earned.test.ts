import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { claimTimes, rewardsEarned } from '../src/lib/rewards-earned';

const times = [1000, 2000, 3000, 4000, 5000];
const claimable = { times, values: [40, 70, 50, 80, 100] };
const claimed = { times, values: [0, 0, 20, 20, 20] };

test('a window counts what grew inside it, on both sides of a claim', () => {
  assert.equal(rewardsEarned(claimable, claimed, '30d', { from: 1000, to: 5000 }), 30 + 50);
});

test('neighbouring windows add up to the window that covers both', () => {
  const part = (from: number, to: number) => rewardsEarned(claimable, claimed, '30d', { from, to })!;
  assert.equal(part(1000, 3000) + part(3000, 5000), part(1000, 5000));
});

test('the whole history also counts what had accrued before the first reading', () => {
  assert.equal(rewardsEarned(claimable, claimed, 'all', { from: 1000, to: 5000 }), 70 + 50);
});

test('a falling price without claims is not negative earnings', () => {
  const falling = { times, values: [10, 9.9, 9.8, 9.7, 9.6] };
  const nothing = { times, values: [0, 0, 0, 0, 0] };
  assert.equal(rewardsEarned(falling, nothing, '7d', { from: 1000, to: 5000 }), 0);
});

test('an API that does not send claims yet gives no total', () => {
  assert.equal(rewardsEarned(claimable, { times: [], values: [] }, '7d', { from: 1000, to: 5000 }), null);
});

test('a claim is marked where the rewards dropped', () => {
  assert.deepEqual(claimTimes(claimed), [3000]);
});
