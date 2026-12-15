import type { HistoryRange } from '@svinooh/shared';
import { EMPTY_SERIES, periodStart, type Series } from './history';

export function earnedSeries(claimable: Series, claimed: Series, period: HistoryRange): Series {
  if (claimed.values.length !== claimable.values.length) return EMPTY_SERIES;
  const start = periodStart(claimable.times, period);
  const totals = claimable.values.map((usd, i) => usd + claimed.values[i]).slice(start);
  return { times: claimable.times.slice(start), values: totals.map((usd) => usd - totals[0]) };
}

export function claimTimes(claimed: Series): number[] {
  const settled = [...claimed.values];
  for (let i = settled.length - 2; i >= 0; i--) settled[i] = Math.min(settled[i], settled[i + 1]);
  return claimed.times.filter((_, i) => i > 0 && settled[i] > settled[i - 1]);
}
