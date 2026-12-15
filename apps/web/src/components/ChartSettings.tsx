import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnchoredMenu, IconButton, Switch, Tag } from '../ui';

/**
 * Two rows and a knob on each — the shape everything else in the interface
 * uses for "options", rather than a gear that turns to mud at 15 pixels.
 */
const SLIDERS = (
  <svg viewBox="0 0 16 16" width={15} height={15} fill="none" stroke="currentColor" strokeWidth={1.4}>
    <path d="M2 5.2h9M13.2 5.2H14M2 10.8h3.2M7.4 10.8H14" strokeLinecap="round" />
    <circle cx="12.1" cy="5.2" r="1.6" />
    <circle cx="6.3" cy="10.8" r="1.6" />
  </svg>
);

const WIDTH = 284; // enough for the switch's name on one line

/**
 * A choice about how the charts are read, remembered per browser.
 *
 * Storage rather than the account: it is how somebody reads a chart, not
 * something about their portfolio, and the page is open to people who have no
 * account at all. Read on the client, because storage does not exist while the
 * page is being prepared — until then it is `initial`, which is what a first
 * visit should get.
 */
export function useChartSetting(name: string, initial: boolean): [boolean, (on: boolean) => void] {
  const key = `sv.chart.${name}`;
  const [on, setOn] = useState(initial);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) setOn(stored === '1');
    } catch {
      // A browser that refuses storage still gets the charts, just a forgetful page
    }
  }, [key]);

  return [
    on,
    (next: boolean) => {
      setOn(next);
      try {
        localStorage.setItem(key, next ? '1' : '0');
      } catch {
        // as above
      }
    },
  ];
}

/**
 * How the charts behave, beside the periods that decide what they show.
 *
 * It is behind a button rather than on the page because the
 * row it sits in is the one that answers "what am I looking at" — a period and
 * a scope — and a preference about reading is not that question.
 */
export function ChartSettings({
  syncCursor,
  onSyncCursor,
  cumulativeRewards,
  onCumulativeRewards,
}: {
  syncCursor: boolean;
  onSyncCursor: (on: boolean) => void;
  cumulativeRewards: boolean;
  onCumulativeRewards: (on: boolean) => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <div style={{ flexShrink: 0 }}>
      <IconButton
        ref={button}
        variant="outline"
        size="sm"
        label="Chart settings"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {SLIDERS}
      </IconButton>

      <AnchoredMenu
        open={open}
        onClose={() => setOpen(false)}
        anchor={button}
        width={WIDTH}
        label="Chart settings"
      >
        <Setting
          name="Sync cursor across charts"
          note="Point at a moment on one chart and read it on all of them"
          on={syncCursor}
          onChange={onSyncCursor}
        />
        <Setting
          name="Cumulative rewards"
          badge={<Tag size="xs">BETA</Tag>}
          note="Adds a chart of everything earned over the period, claimed or not. An estimate: a sharp drop in rewards is read as a claim"
          on={cumulativeRewards}
          onChange={onCumulativeRewards}
        />
      </AnchoredMenu>
    </div>
  );
}

function Setting({
  name,
  badge,
  note,
  on,
  onChange,
}: {
  name: string;
  badge?: ReactNode;
  note: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px' }}>
      <div style={{ flex: 1 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--sp-3)',
            fontSize: 'var(--fs-body)',
            fontWeight: 'var(--fw-medium)',
          }}
        >
          {name}
          {badge}
        </div>
        <div style={{ fontSize: 'var(--fs-micro)', color: 'var(--mut)', marginTop: 3, lineHeight: 1.5 }}>{note}</div>
      </div>
      <Switch on={on} onChange={onChange} label={name} />
    </div>
  );
}
