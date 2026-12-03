import { test } from 'node:test';
import assert from 'node:assert/strict';

import { isArchivedOfficeName } from './directory-policy.ts';

test('every archived spelling seen on staging is caught', () => {
  for (const name of [
    'Z- Archived -  Albury Wodonga', 'Z - Archived -  Double Bay', 'Z-Archived Stone Real Estate Erina',
    'z_archived_Stone Real Estate Carrara', 'ZArchived_Stone Engadine', 'Z- Archived  - Castlecrag',
  ]) assert.equal(isArchivedOfficeName(name), true, name);
});

test('live offices are not', () => {
  for (const name of ['Stone Real Estate Parramatta', 'Stone New Projects', 'Stone Real Estate Lake Macquarie', null]) {
    assert.equal(isArchivedOfficeName(name), false, String(name));
  }
});
