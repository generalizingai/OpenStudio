// Runs labelled steps in order, reporting each step's status.
// A step that throws is marked 'error', later steps stay idle, and the error
// is re-thrown so the caller can tell the user.
export async function runSteps(list, setSteps) {
  setSteps(list.map(s => ({ label: s.label, status: 'idle' })));
  const mark = (i, patch) => setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, ...patch } : s));
  for (let i = 0; i < list.length; i++) {
    mark(i, { status: 'active' });
    try {
      await list[i].work();
    } catch (error) {
      mark(i, { status: 'error' });
      throw error;
    }
    mark(i, { status: 'done' });
  }
}
