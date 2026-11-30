import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NODE_KINDS, nodeStates } from '../src/loop.ts';
import { findBanned, readableText } from './check-claims.mjs';

test('banned words are found in text and attributes', () => {
  assert.deepEqual(findBanned('Our live cockpit'), ['cockpit', 'live']);
  assert.ok(findBanned(readableText('<img alt="Audit-ready">')).includes('audit-ready'));
  assert.deepEqual(findBanned('Delivery and certification by a certified public accountant.'), []);
  assert.deepEqual(findBanned('Example data · built 1 Jan'), []);
});

test('an agent node is solid only with a solid person node before it and a later approval', () => {
  for (let position = -1; position <= 5; position += 0.05) {
    const states = nodeStates(position);
    const solidPerson = (state, i) => state === 'solid' && NODE_KINDS[i] === 'person';
    states.forEach((state, i) => {
      if (NODE_KINDS[i] !== 'agent' || state !== 'solid') return;
      assert.ok(states.some((s, j) => j < i && solidPerson(s, j)));
      assert.ok(states.some((s, j) => j > i && solidPerson(s, j)));
    });
  }
  assert.equal(nodeStates(1)[1], 'agent');
  assert.equal(nodeStates(2)[1], 'solid');
  assert.deepEqual(nodeStates(5), Array(6).fill('solid'));
});
