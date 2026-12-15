export interface ClaimableReading {
  t: number;
  claimable: number | null;
}

const CLAIM_DROP_SHARE = 0.03;
const CLAIM_MIN_USD = 0.1;
const GLITCH_LEVEL_TOLERANCE = 0.03;
const GLITCH_STEP_SHARE = 0.9;
const GLITCH_WINDOW_MS = 90 * 60_000;

export function claimedSoFar(readings: ClaimableReading[]): number[] {
  let claimed = 0;
  let level: number | null = null;
  return readings.map(({ claimable }, index) => {
    if (claimable === null) return claimed;
    const drop = level === null ? 0 : level - claimable;
    const isSharp = level !== null && drop >= CLAIM_MIN_USD && drop >= level * CLAIM_DROP_SHARE;
    if (isSharp && jumpsBack(readings, index, level!, drop)) return claimed;
    if (isSharp) claimed += drop;
    level = claimable;
    return claimed;
  });
}

function jumpsBack(readings: ClaimableReading[], dropIndex: number, level: number, drop: number): boolean {
  const deadline = readings[dropIndex].t + GLITCH_WINDOW_MS;
  let previous = readings[dropIndex].claimable!;
  for (let i = dropIndex + 1; i < readings.length && readings[i].t <= deadline; i++) {
    const { claimable } = readings[i];
    if (claimable === null) continue;
    const atOldLevel = Math.abs(claimable - level) <= level * GLITCH_LEVEL_TOLERANCE;
    const inOneStep = claimable - previous >= drop * GLITCH_STEP_SHARE;
    if (atOldLevel && inOneStep) return true;
    previous = claimable;
  }
  return false;
}
