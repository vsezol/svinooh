import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { claimedTotalAt, claimsWithinReach } from '../src/portfolio/claimed-total';
import { isRewardClaim, rewardsCameBack } from '../src/wallet/sync/reward-claims';

test('a sharp drop is a claim, whole or partial', () => {
  assert.equal(isRewardClaim(500, 0), true);
  assert.equal(isRewardClaim(70, 50), true);
});

test('prices moving the value a little, or cents of dust, are not a claim', () => {
  assert.equal(isRewardClaim(200, 197), false);
  assert.equal(isRewardClaim(0.05, 0.01), false);
  assert.equal(isRewardClaim(50, 60), false);
});

const claim = { amountUsd: 210, claimableBeforeUsd: 300 };

test('a reading that jumps back to the old level was a failed scan', () => {
  assert.equal(rewardsCameBack(claim, 90, 302), true);
});

test('rewards that grow back by themselves, or past the old level, are still claimed', () => {
  assert.equal(rewardsCameBack(claim, 290, 300), false);
  assert.equal(rewardsCameBack(claim, 90, 400), false);
});

const at = (t: number, amountUsd: number, returned?: number) => ({
  amountUsd,
  createdAt: new Date(t),
  returnedAt: returned === undefined ? null : new Date(returned),
});

test('what is left plus what was claimed keeps growing across claims', () => {
  const claimable = [40, 70, 50, 100, 0];
  const claimed = claimedTotalAt([0, 1, 2, 3, 4], [at(4, 100), at(2, 20)]);
  assert.deepEqual(claimed, [0, 0, 20, 20, 120]);
  assert.deepEqual(
    claimable.map((usd, i) => usd + claimed[i]),
    [40, 70, 70, 120, 120],
  );
});

test('claims from before the window are already in its first reading', () => {
  assert.deepEqual(claimedTotalAt([10, 11], [at(2, 20), at(5, 30)]), [50, 50]);
});

test('a failed scan counts only while it lasts, so the total stays level', () => {
  const claimable = [300, 90, 90, 301];
  const claimed = claimedTotalAt([0, 1, 2, 3], [at(1, 210, 3)]);
  assert.deepEqual(
    claimable.map((usd, i) => usd + claimed[i]),
    [300, 300, 300, 301],
  );
});

test('the free plan does not count claims from before its history starts', () => {
  const claims = [at(2, 20), at(10, 30), at(12, 40)];
  assert.deepEqual(claimedTotalAt([10, 12], claimsWithinReach(claims, new Date(10))), [30, 70]);
  assert.deepEqual(claimedTotalAt([10, 12], claimsWithinReach(claims, null)), [50, 90]);
});

test('a failed scan across the start of the free history still keeps the total level', () => {
  const claimable = [90, 301];
  const claimed = claimedTotalAt([10, 11], claimsWithinReach([at(9, 210, 11)], new Date(10)));
  assert.deepEqual(
    claimable.map((usd, i) => usd + claimed[i]),
    [300, 301],
  );
});
