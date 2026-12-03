import { test } from 'node:test';
import assert from 'node:assert/strict';

import { publicFeatures } from './feature-policy.ts';

test('drops Stone internal tags, keeps real features', () => {
  assert.deepEqual(
    publicFeatures(['Pool', 'Stone Website', 'Tennis Court', ' stone  hub ', 'Study']),
    ['Pool', 'Tennis Court', 'Study'],
  );
});
