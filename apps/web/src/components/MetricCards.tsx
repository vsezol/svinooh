import { useMemo, useState, type ReactNode } from 'react';
import type { HistoryRange } from '@svinooh/shared';
import type { DebtTotals, RewardsTotals } from '../lib/blocks';
import { fmtUsd } from '../lib/format';
import type { Series } from '../lib/history';
import { claimTimes, earnedSeries } from '../lib/rewards-earned';
import { Segmented, type Segment } from '../ui';
import { AreaChart } from './AreaChart';

type RewardsTab = 'claimable' | 'earned';

const REWARDS_TABS: ReadonlyArray<Segment<RewardsTab>> = [
  { key: 'claimable', label: 'CLAIMABLE' },
  { key: 'earned', label: 'EARNED' },
];

/**
 * Two readings the headline total can't give you: what you could collect right
 * now, and what you owe. Each card is the same chart as the one above, drawn
 * edge to edge behind the figure: the period buttons up there drive all three,
 * and the gestures are the same — drag to scroll, shift-drag or two fingers to
 * measure, hover to read a value. The text floats above the chart and lets
 * every pointer through, so the whole card is chart.
 *
 * A line only appears once there is one. Both have only been recorded since the
 * release that started recording them, so a portfolio scanned before that has
 * the figure and no line until its next few syncs land.
 */
export function MetricCards({
  rewards,
  debt,
  claimableSeries,
  claimedSeries,
  debtSeries,
  period,
  cumulativeRewards,
}: {
  rewards: RewardsTotals;
  debt: DebtTotals;
  claimableSeries: Series;
  claimedSeries: Series;
  debtSeries: Series;
  period: HistoryRange;
  cumulativeRewards: boolean;
}) {
  const [tab, setTab] = useState<RewardsTab>('claimable');
  const claims = useMemo(() => claimTimes(claimedSeries), [claimedSeries]);
  const earned = useMemo(
    () => earnedSeries(claimableSeries, claimedSeries, period),
    [claimableSeries, claimedSeries, period],
  );
  const hasTabs = cumulativeRewards && earned.values.length > 0;
  const showsEarned = hasTabs && tab === 'earned';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 12, marginTop: 20 }}>
      <Card
        label={
          hasTabs ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '1lh',
                marginLeft: 'calc(-1 * var(--sp-5))',
              }}
            >
              <div style={{ pointerEvents: 'auto' }}>
                <Segmented label="Rewards chart" items={REWARDS_TABS} value={tab} onChange={setTab} />
              </div>
            </div>
          ) : (
            'CLAIMABLE'
          )
        }
        series={showsEarned ? earned : claimableSeries}
        period={period}
        tone="accent"
        marks={hasTabs && !showsEarned ? claims : undefined}
        hasMarkLane={hasTabs}
      >
        {showsEarned ? (
          <>
            <Figure value={fmtUsd(earned.values[earned.values.length - 1])} accent />
            <Caption>&nbsp;</Caption>
          </>
        ) : (
          <>
            <Figure value={fmtUsd(rewards.total)} accent />
            <Caption>
              {rewards.pools > 0 || rewards.other > 0
                ? [
                    rewards.pools > 0 ? `Pool fees ${fmtUsd(rewards.pools)}` : null,
                    rewards.other > 0 ? `Rewards ${fmtUsd(rewards.other)}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : 'Nothing accrued yet'}
            </Caption>
          </>
        )}
      </Card>

      <Card label="TOTAL DEBT" series={debtSeries} period={period} tone="muted">
        <Figure value={debt.total > 0 ? fmtUsd(debt.total) : '—'} />
      </Card>

    </div>
  );
}

function Card({
  label,
  series,
  period,
  tone,
  marks,
  hasMarkLane = false,
  children,
}: {
  label: ReactNode;
  series: Series;
  period: HistoryRange;
  tone: 'accent' | 'muted';
  marks?: number[];
  hasMarkLane?: boolean;
  children: ReactNode;
}) {
  // Zero all the way across is not a line, it is an axis: a wallet that has
  // never owed anything would get a flat rule drawn under a figure already
  // reading "—". A card earns its chart once there is something in it to see.
  const hasLine = series.values.length >= 2 && series.values.some((v) => v !== 0);
  return (
    <div
      style={{
        position: 'relative',
        border: '1px solid var(--line)',
        borderRadius: 'var(--r-lg)',
        background: 'var(--surf)',
        overflow: 'hidden',
      }}
    >
      {hasLine ? (
        <div style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
          <AreaChart
            values={series.values}
            times={series.times}
            period={period}
            height="100%"
            bare
            tone={tone}
            marks={marks}
            markLabel="w"
          />
        </div>
      ) : null}
      {/* Above the chart but transparent to it: the text is read, never hit.
          The bottom padding is the lane the line usually runs in — the text
          stays out of it, and a card without a line yet doesn't reserve one.
          ph-mask: the figures are money — session replay stores asterisks */}
      <div className="ph-mask" style={{ position: 'relative', padding: hasLine ? `18px 20px ${hasMarkLane ? 84 : 64}px` : '18px 20px', pointerEvents: 'none' }}>
        <div className="mono" style={{ fontSize: 'var(--fs-tag)', letterSpacing: '0.16em', color: 'var(--mut)' }}>
          {label}
        </div>
        {children}
      </div>
    </div>
  );
}

function Figure({ value, accent }: { value: string; accent?: boolean }) {
  return (
    <div
      className="mono"
      style={{
        fontWeight: 'var(--fw-bold)',
        fontSize: 'var(--fs-hero)',
        letterSpacing: '-0.01em',
        marginTop: 10,
        color: accent ? 'var(--acc-text)' : 'var(--text)',
      }}
    >
      {value}
    </div>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return <div style={{ fontSize: 'var(--fs-body)', fontWeight: 'var(--fw-medium)', color: 'var(--mut)', marginTop: 7 }}>{children}</div>;
}
