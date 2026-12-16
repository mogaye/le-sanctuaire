import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterItemsBySelectedIds,
  loadHubStagingState,
  pruneSelectedIds,
  saveHubStagingState,
  toggleSelectedId,
  createEmptyHubStagingState,
} from './studioProjectSelection';

function installMemoryStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
    configurable: true,
    writable: true,
  });
}

test('filterItemsBySelectedIds restricts items strictly when selectionActive is true', () => {
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  // When selectionActive is false, show everything
  assert.deepEqual(
    filterItemsBySelectedIds(items, [], false).map((i) => i.id),
    ['a', 'b', 'c']
  );

  // When selectionActive is true with specific IDs, show ONLY those IDs
  assert.deepEqual(
    filterItemsBySelectedIds(items, ['b', 'c'], true).map((i) => i.id),
    ['b', 'c']
  );

  // When selectionActive is true with no IDs, show empty list (don't dump all library items!)
  assert.deepEqual(filterItemsBySelectedIds(items, [], true), []);
});

test('toggleSelectedId and pruneSelectedIds keep selection clean', () => {
  let ids: string[] = [];
  ids = toggleSelectedId(ids, 'm1');
  ids = toggleSelectedId(ids, 'm2');
  assert.deepEqual(ids, ['m1', 'm2']);

  ids = toggleSelectedId(ids, 'm1');
  assert.deepEqual(ids, ['m2']);

  assert.deepEqual(pruneSelectedIds(['m2', 'deleted_id'], new Set(['m2', 'm3'])), ['m2']);
});

test('Hub staging state persists and restores selected media, audio, surah, and quiz', () => {
  installMemoryStorage();
  const state = createEmptyHubStagingState();
  state.selectedMediaIds = ['img_1', 'vid_2'];
  state.selectedAudioIds = ['aud_1'];
  state.preferredMode = 'quiz';
  state.quranSelection = {
    surahNumber: 18,
    startAyah: 1,
    endAyah: 10,
    reciterId: 'husary',
  };
  state.quizDraft = {
    title: 'Quiz Ramadan',
    questions: [
      {
        id: 'q1',
        category: 'coran',
        question: 'Combien de sourates ?',
        options: ['110', '112', '114', '116'],
        correctIndex: 2,
      },
    ],
  };

  saveHubStagingState(state);
  const restored = loadHubStagingState();
  assert.deepEqual(restored.selectedMediaIds, ['img_1', 'vid_2']);
  assert.deepEqual(restored.selectedAudioIds, ['aud_1']);
  assert.equal(restored.preferredMode, 'quiz');
  assert.equal(restored.quranSelection.surahNumber, 18);
  assert.equal(restored.quizDraft.title, 'Quiz Ramadan');
  assert.equal(restored.quizDraft.questions.length, 1);
});
