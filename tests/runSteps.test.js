const test = require('node:test');
const assert = require('node:assert');

const load = () => import('../packages/studio/src/cascade/runSteps.mjs');

function recorder() {
  let steps = [];
  return { set: (next) => { steps = typeof next === 'function' ? next(steps) : next; }, statuses: () => steps.map((s) => s.status) };
}

test('runSteps marks every step done when all succeed', async () => {
  const { runSteps } = await load();
  const rec = recorder();
  await runSteps([{ label: 'a', work: async () => {} }, { label: 'b', work: async () => {} }], rec.set);
  assert.deepStrictEqual(rec.statuses(), ['done', 'done']);
});

test('runSteps surfaces a failure and stops', async () => {
  const { runSteps } = await load();
  const rec = recorder();
  let ranAfter = false;
  await assert.rejects(
    runSteps([{ label: 'a', work: async () => { throw new Error('boom'); } }, { label: 'b', work: async () => { ranAfter = true; } }], rec.set),
    /boom/,
  );
  assert.deepStrictEqual(rec.statuses(), ['error', 'idle']);
  assert.strictEqual(ranAfter, false);
});
