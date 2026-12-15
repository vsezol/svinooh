import type { Series } from './history';

export function earnedSeries(claimable: Series, claimed: Series): Series {
  if (claimed.values.length !== claimable.values.length) return { values: [], times: [] };
  return {
    times: claimable.times,
    values: claimable.values.map((usd, i) => usd + claimed.values[i]),
  };
}

export function claimTimes(claimed: Series): number[] {
  const settled = [...claimed.values];
  for (let i = settled.length - 2; i >= 0; i--) settled[i] = Math.min(settled[i], settled[i + 1]);
  return claimed.times.filter((_, i) => i > 0 && settled[i] > settled[i - 1]);
}
