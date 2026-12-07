import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import type { AlertEvent, AlertItem } from '@svinooh/shared';
import { formatAlert } from '../src/format';

const WEB = 'https://svinooh.com';

const band = {
  pair: 'SOL/USDC',
  feePct: 0.05,
  chainLabel: 'Solana',
  lower: 75.05,
  upper: 110.42,
  current: 117.25,
  priceLabel: 'USDC per SOL',
};

const out: AlertItem = {
  kind: 'range',
  direction: 'entered',
  platform: 'Meteora',
  position: 'SOL/USDC',
  value: null,
  threshold: null,
  band,
  loan: null,
};

const event = (...items: AlertItem[]): AlertEvent => ({
  telegramId: '1',
  portfolioSlug: 'vivid-cozy-stork',
  walletLabel: null,
  walletAddress: 'HAa5iXk3SpygjwNeUm3vSoxd5oupHqMGg1f9ooVdr5TV',
  chain: 'SOL',
  items,
});

const keyboard = (made: { markup: unknown }) =>
  (made.markup as { inline_keyboard: Array<Array<{ text: string; url: string }>> }).inline_keyboard;

describe('APositionThatLeftItsRange', () => {
  test('comes with one button, and it opens the portfolio', () => {
    assert.deepEqual(keyboard(formatAlert(event(out), WEB)), [
      [{ text: 'Open portfolio →', url: 'https://svinooh.com/p/vivid-cozy-stork' }],
    ]);
  });
});

describe('WhereThePriceStandsInItsBand', () => {
  const at = (current: number, direction: AlertItem['direction']) =>
    formatAlert(event({ ...out, direction, band: { ...band, lower: 113.53, upper: 122.1, current } }), WEB).text;

  test('at the very top of its band it is in the band, not above it', () => {
    const text = at(122.1, 'recovered');
    assert.match(text, /IN RANGE 1\.00 /);
    assert.doesNotMatch(text, /\+1\.00/);
  });

  test('over the top it says how far, with the sign', () => {
    assert.match(at(122.2, 'entered'), /OUT OF RANGE \+1\.01 /);
  });

  test('inside it says where', () => {
    assert.match(at(120.3, 'recovered'), /IN RANGE 0\.79 /);
  });
});
