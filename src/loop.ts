// The rules of the six-step loop, kept free of Three.js so they can be tested.

export type NodeKind = 'person' | 'agent';
export type NodeState = 'pending' | 'agent' | 'solid';

/** Which kind of work opens each step. Order matches `how.steps` in copy.ts. */
export const NODE_KINDS: readonly NodeKind[] = [
  'person',
  'agent',
  'person',
  'person',
  'agent',
  'person',
];

/**
 * State of each node when the marker is at `position` (0 is step one, 5 is step six).
 * A person node turns solid when reached. An agent node stays outlined until a
 * person node after it is approved, and only if a person node before it is solid.
 */
export function nodeStates(position: number): NodeState[] {
  const reached = (i: number) => position >= i - 0.2;
  const states: NodeState[] = [];
  NODE_KINDS.forEach((kind, i) => {
    if (!reached(i)) {
      states.push('pending');
    } else if (kind === 'person') {
      states.push('solid');
    } else {
      const personBefore = states.some((s, j) => s === 'solid' && NODE_KINDS[j] === 'person');
      const approvedAfter = NODE_KINDS.some((k, j) => j > i && k === 'person' && reached(j));
      states.push(personBefore && approvedAfter ? 'solid' : 'agent');
    }
  });
  return states;
}
