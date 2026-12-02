import { TEMPLATE_IDS } from '../fixtures/lessons';
import { proposeSuggestions, SUGGESTION_ORDER } from '../rules/tailoring';
import { createInitialState, PRIMARY_RECOMMENDATION_ID, reducer, type Action } from './reducer';
import { createMemoryStorage, serializeState } from './storage';

/** Replay the same decisions and assessment rules a visitor can try in the studio. */
export function createExampleStorage() {
  let state = createInitialState();
  let time = Date.parse('2026-11-25T10:00:00Z');
  const apply = (action: Action) => {
    state = reducer(state, action, new Date(time).toISOString());
    time += 60_000;
  };

  apply({
    type: 'decision/record',
    recommendationId: PRIMARY_RECOMMENDATION_ID,
    decision: 'adapt',
    choiceId: 'adapt-pilot-one-team',
    note: '',
  });
  const choices = [
    ['opening', 'o-observe'],
    ['firstQuestion', 'q-walkthrough'],
    ['followUp', 'f-evidence'],
    ['intervention', 'i-replace'],
    ['measurement', 'm-returned'],
  ] as const;
  for (const [stepId, optionId] of choices) apply({ type: 'rehearsal/choose', stepId, optionId });

  const revised = proposeSuggestions(state.program, SUGGESTION_ORDER, [], state.counter);
  if (revised.ok) apply({ type: 'program/applyProposal', proposal: revised.proposal });
  const practice = Object.values(state.program.lessons).find((lesson) => lesson.templateId === TEMPLATE_IDS.claims);
  if (practice) apply({ type: 'attempt/record', lessonId: practice.id, response: { claim: 'c2', evidence: 'e1' } });

  const storage = createMemoryStorage();
  storage.write(serializeState(state));
  return storage;
}
