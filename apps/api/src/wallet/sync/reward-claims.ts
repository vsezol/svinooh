const CLAIM_DROP_SHARE = 0.03;
const CLAIM_MIN_USD = 0.1;
const RETURN_LEVEL_TOLERANCE = 0.03;
const RETURN_STEP_SHARE = 0.9;

export const RETURN_WINDOW_MS = 90 * 60_000;

export function isRewardClaim(beforeUsd: number, afterUsd: number): boolean {
  const drop = beforeUsd - afterUsd;
  return drop >= CLAIM_MIN_USD && drop >= beforeUsd * CLAIM_DROP_SHARE;
}

export function rewardsCameBack(
  claim: { amountUsd: number; claimableBeforeUsd: number },
  beforeUsd: number,
  afterUsd: number,
): boolean {
  const isAtOldLevel =
    Math.abs(afterUsd - claim.claimableBeforeUsd) <= claim.claimableBeforeUsd * RETURN_LEVEL_TOLERANCE;
  const isInOneStep = afterUsd - beforeUsd >= claim.amountUsd * RETURN_STEP_SHARE;
  return isAtOldLevel && isInOneStep;
}
