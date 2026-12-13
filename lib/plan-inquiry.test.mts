import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPlanInquiry,
  formatSelectedResidences,
  planInquiry,
  requestedUnits,
  resolveSelectedUnits,
} from './plan-inquiry.ts';

const catalog = [
  { number: '101', beds: 1, duplex: true, visible: true },
  { number: '102', beds: 2, duplex: false, visible: true },
  { number: '201', beds: 1, duplex: false, visible: true },
  { number: '204', beds: 2, duplex: false, visible: true },
  { number: '214', beds: 0, duplex: false, visible: true },
  { number: '301', beds: 1, duplex: false, visible: true },
  { number: '999', beds: 1, duplex: false, visible: false },
];

test('URL units param overrides localStorage with or without #contact hash', () => {
  const withHash = new URL('https://birkenlofts.com/?units=101,102,204#contact');
  assert.deepEqual(requestedUnits(withHash, () => '["301"]'), ['101', '102', '204']);

  const withoutHash = new URL('https://birkenlofts.com/?units=101%2C201');
  assert.deepEqual(requestedUnits(withoutHash, () => '["301"]'), ['101', '201']);

  assert.deepEqual(
    requestedUnits(withHash, () => {
      throw new Error('Storage blocked');
    }),
    ['101', '102', '204'],
  );
});

test('falls back to localStorage when ?units param is absent and tolerates corrupt/blocked storage', () => {
  const url = new URL('https://birkenlofts.com/#contact');
  assert.deepEqual(requestedUnits(url, () => '["201", null, 42, " 102 "]'), ['201', '102']);
  assert.deepEqual(requestedUnits(url, () => null), []);
  assert.deepEqual(requestedUnits(url, () => '{not json'), []);
  assert.deepEqual(requestedUnits(url, () => '{"units": ["101"]}'), []);
  assert.deepEqual(
    requestedUnits(url, () => {
      throw new Error('Storage disabled');
    }),
    [],
  );
});

test('validates against catalog, removes duplicates/hidden/invalid, and sorts numerically', () => {
  const resolved = resolveSelectedUnits(
    ['204', '101', '101', '999', '<script>', 'invalid', '102'],
    catalog,
  );
  assert.deepEqual(
    resolved.map((u) => u.number),
    ['101', '102', '204'],
  );
  assert.equal(planInquiry(['999', 'invalid', '<img onerror=1>'], catalog), null);
});

test('generates exact single-unit and multi-unit messages and Selected Residences formatting', () => {
  const single = planInquiry(['101'], catalog);
  assert.equal(
    single?.message,
    'I\u2019m interested in Unit 101 at Birken Lofts. Could you please provide more information about pricing, availability and scheduling a tour?',
  );
  assert.equal(single?.selectedResidences, 'Unit 101');

  const pair = planInquiry(['101', '102'], catalog);
  assert.equal(
    pair?.message,
    'I\u2019m interested in Units 101 and 102 at Birken Lofts. Could you please provide more information about pricing, availability and scheduling a tour?',
  );

  const triple = planInquiry(['204', '101', '102'], catalog);
  assert.equal(
    triple?.message,
    'I\u2019m interested in Units 101, 102 and 204 at Birken Lofts. Could you please provide more information about pricing, availability and scheduling a tour?',
  );
  assert.equal(triple?.selectedResidences, 'Unit 101, Unit 102, Unit 204');
  assert.equal(formatSelectedResidences(['101', '102', '204']), 'Unit 101, Unit 102, Unit 204');
});

test('selects matching residence type, prioritizes duplex over beds, and uses Not sure yet for mixed types', () => {
  assert.equal(planInquiry(['214'], catalog)?.interest, 'Studio');
  assert.equal(planInquiry(['201', '301'], catalog)?.interest, 'One bedroom');
  assert.equal(planInquiry(['101'], catalog)?.interest, 'Duplex');
  assert.equal(planInquiry(['102', '204'], catalog)?.interest, 'Two bedroom');
  assert.equal(planInquiry(['101', '102', '204'], catalog)?.interest, 'Not sure yet');
  assert.equal(planInquiry(['214', '201'], catalog)?.interest, 'Not sure yet');
  assert.equal(buildPlanInquiry([]), null);
});
