import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NODE_KINDS, nodeStates } from '../src/loop.ts';
import { findBanned, readableText } from './check-claims.mjs';
import * as en from '../src/copy.ts';
import es from '../src/locales/es.ts';
import ur from '../src/locales/ur.ts';

test('every visible string is translated into Spanish and Urdu', () => {
  const strings = new Set();
  const walk = (value) => {
    if (typeof value === 'string') strings.add(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  walk({ ...en });
  // Addresses, dates and internal ids are not text. These names stay as they are.
  const fixed = ['Cyvorel', 'English', 'Español', 'اردو', 'TODO(owner):', 'request-access', 'sign-up'];
  const text = [...strings].filter(
    (s) => !/^[\/#]|^\d{4}-\d\d-\d\d$|^[a-z]+([A-Z][a-z]*)*$/.test(s) && !fixed.includes(s),
  );
  for (const dictionary of [es, ur]) {
    assert.deepEqual(text.filter((s) => !dictionary[s]), []);
    // The highlighted end of the headline must still be the end of the headline.
    assert.ok(dictionary[en.hero.title].endsWith(dictionary[en.hero.titleAccent]));
  }
});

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
