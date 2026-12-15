import type { HistoryRange } from '@svinooh/shared';
import { nearestIndex } from '@svinooh/ui/chartSync';
import type { Series } from './history';

export interface TimeWindow {
  from: number;
  to: number;
}

export function claimTimes(claimed: Series): number[] {
  return claimed.times.filter((_, i) => i > 0 && claimed.values[i] > claimed.values[i - 1]);
}

export function rewardsEarned(
  claimable: Series,
  claimed: Series,
  period: HistoryRange,
  window: TimeWindow,
): number | null {
  if (claimable.values.length < 2 || claimed.values.length !== claimable.values.length) return null;
  const { times } = claimable;
  const last = times.length - 1;
  const from = nearestIndex(times, Math.max(window.from, times[0])) ?? 0;
  const to = nearestIndex(times, Math.min(window.to, times[last])) ?? last;
  const accruedBy = (index: number) => claimable.values[index] + claimed.values[index];
  const isWholeHistory = period === 'all' && from === 0;
  const before = isWholeHistory ? 0 : accruedBy(from);
  return Math.max(0, accruedBy(to) - before);
}
