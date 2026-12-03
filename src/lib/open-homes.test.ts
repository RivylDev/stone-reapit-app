import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  formatAuction, formatInspection, listingTimeZone, upcomingAuction, upcomingInspections,
} from './open-homes.ts';

const now = new Date('2026-11-26T00:00:00Z');

test('times show in the listing state, not UTC', () => {
  const inspection = { startsAt: '2026-11-28T00:00:00.000Z', endsAt: '2026-11-28T00:30:00.000Z' };
  assert.equal(formatInspection(inspection, listingTimeZone('NSW')), 'Saturday 28 November, 11:00am to 11:30am');
  // Queensland has no daylight saving: an hour behind Sydney in summer.
  assert.equal(formatInspection(inspection, listingTimeZone('QLD')), 'Saturday 28 November, 10:00am to 10:30am');
});

test('auction time, from the Agentbox fixture', () => {
  assert.equal(formatAuction('2026-10-16T06:30:00.000Z', listingTimeZone('NSW')), 'Friday 16 October, 5:30pm');
});

test('only open homes that have not finished, soonest first', () => {
  const list = [
    { startsAt: '2026-11-28T00:00:00.000Z', endsAt: '2026-11-28T00:30:00.000Z' },
    { startsAt: '2026-11-25T01:00:00.000Z', endsAt: '2026-11-25T01:30:00.000Z' },
    { startsAt: '2026-11-27T00:00:00.000Z', endsAt: null },
  ];
  assert.deepEqual(upcomingInspections(list, now).map((i) => i.startsAt),
    ['2026-11-27T00:00:00.000Z', '2026-11-28T00:00:00.000Z']);
});

test('past or missing auctions are not shown', () => {
  assert.equal(upcomingAuction(null, now), null);
  assert.equal(upcomingAuction('2026-11-01T00:00:00.000Z', now), null);
  assert.equal(upcomingAuction('2026-12-05T06:30:00.000Z', now), '2026-12-05T06:30:00.000Z');
});

test('unknown state falls back to Sydney', () => {
  assert.equal(listingTimeZone(null), 'Australia/Sydney');
});
