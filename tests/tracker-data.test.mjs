import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadTrackerData, validate } from '../scripts/tracker-data.mjs';

const group = { id: 'g', name: 'G', kind: 'Independent group', country: 'UK' };
const event = {
  id: '2027-01-01-london',
  title: 'T',
  type: 'Protest',
  date: '2027-01-01',
  city: 'London',
  country: 'UK',
  group: 'g',
  url: 'https://example.org/e',
};

test('the stored data is valid', async () => {
  const { events, groups } = await loadTrackerData();
  assert.deepEqual(validate(events, groups), []);
});

test('rejects unknown groups, bad dates and non-https links', () => {
  const problems = validate(
    [
      { ...event, group: 'missing' },
      { ...event, id: 'b', date: '2027-02-30' },
      { ...event, id: 'c', url: 'http://example.org' },
      { ...event, id: 'd', end: '2026-12-31' },
    ],
    [group],
  );
  assert.equal(problems.length, 4);
  assert.match(problems.join('\n'), /not in groups\.json/);
  assert.match(problems.join('\n'), /valid YYYY-MM-DD/);
  assert.match(problems.join('\n'), /https URL/);
  assert.match(problems.join('\n'), /end is before date/);
});

test('rejects duplicate ids', () => {
  assert.match(validate([event, event], [group]).join(), /duplicate id/);
  assert.match(validate([], [group, group]).join(), /duplicate id/);
});
