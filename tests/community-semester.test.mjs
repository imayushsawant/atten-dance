import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classKey, isPossibleLegacyMatch, nextCommunityPrompt, readClassDetails } from '../server/lib/community-semester.ts';

const details = { college: 'North Campus', department: 'Computer Engineering', year: '2029', semesterNumber: 5 };
const initial = new Date('2026-10-01T11:00:00Z');
const weekLater = new Date('2026-10-08T11:00:00Z');

test('class identity ignores personal fields and distinguishes official semesters', () => {
  const fromAnotherStudent = readClassDetails({
    ...details, college: '  north   campus  ', department: 'COMPUTER ENGINEERING',
    name: 'My term', subjects: [{ name: 'Custom subject' }],
  });
  assert.equal(classKey(fromAnotherStudent), classKey(details));
  assert.notEqual(classKey({ ...details, semesterNumber: 6 }), classKey(details));
  assert.notEqual(classKey({ ...details, year: '2030' }), classKey(details));
  assert.equal(readClassDetails({ ...details, semesterNumber: 0 }), null);
  assert.equal(readClassDetails({ ...details, year: 'Third Year' }), null);
});

test('legacy listings with incomplete years are possible matches, not confirmed identities', () => {
  assert.equal(isPossibleLegacyMatch(details, { ...details, year: 'Third Year' }), true);
  assert.equal(isPossibleLegacyMatch(details, { ...details, year: '2028' }), false);
  assert.equal(isPossibleLegacyMatch(details, { ...details, college: 'South Campus' }), false);
});

test('an unknown semester gets one pop-up and no later toast', () => {
  assert.deepEqual(nextCommunityPrompt('unknown', undefined, false, initial), { kind: 'initial', stage: 2 });
  assert.equal(nextCommunityPrompt('unlisted', { promptedAt: initial, stage: 2 }, true, weekLater), null);
});

test('a confirmed unlisted semester gets one toast at a qualifying attendance save', () => {
  const history = { promptedAt: initial, stage: 1 };
  assert.deepEqual(nextCommunityPrompt('unlisted', undefined, false, initial), { kind: 'initial', stage: 1 });
  assert.equal(nextCommunityPrompt('unlisted', history, false, weekLater), null);
  assert.equal(nextCommunityPrompt('unlisted', history, true, new Date(weekLater.getTime() - 1)), null);
  assert.deepEqual(nextCommunityPrompt('unlisted', history, true, weekLater), { kind: 'reminder', stage: 2 });
});

test('an existing listing blocks both kinds of invitation', () => {
  assert.equal(nextCommunityPrompt('listed', undefined, false, initial), null);
  assert.equal(nextCommunityPrompt('listed', { promptedAt: initial, stage: 1 }, true, weekLater), null);
});
