// Runs your Python code away from the page, so a loop that never ends can't freeze it.
import { loadPyodide } from './python-314/pyodide.mjs';
let printed = [], hunt;
const ready = (async () => {
  const load = f => fetch(new URL(f, import.meta.url)).then(r => { if (!r.ok) throw Error(f); return r.text(); }), [py, judge, more] = await Promise.all([loadPyodide({ indexURL: new URL('./python-314/', import.meta.url).href }), load('./judge.py'), load('./hunt.py')]);
  py.setStdout({ batched: s => { if (printed.length < 30) printed.push(s.slice(0, 300)); } });
  py.runPython(judge + '\n' + more + '\ndef one_json(n, name, code, args, want):\n    import json\n    return json.dumps(one(n, name, code, args, json.loads(want)))\n');
  hunt = py.globals.get('hunt_json'); return py.globals.get('one_json');
})();
ready.then(() => postMessage({ ready: 1 }), e => postMessage({ broken: String(e.message || e) }));
onmessage = async e => {
  const { id, n, name, code, cases } = e.data, one = await ready;
  if (e.data.job) { let out; try { out = JSON.parse(hunt(e.data.job, e.data.data)); } catch (err) { out = { crash: String(err.message || err).trim().split('\n').pop() }; } return postMessage({ id, out }); } // for “Fix the bug”
  for (let i = 0; i < cases.length; i++) {
    postMessage({ id, start: i }); printed = [];
    let r; try { r = JSON.parse(one(n, name, code, cases[i][0], JSON.stringify(cases[i][1]))); } catch (err) { r = { ok: false, error: 'Crash', text: String(err.message || err).trim().split('\n').pop().slice(0, 200) }; }
    postMessage({ id, i, r, printed });
    if (r.error === 'SyntaxError' || r.error === 'IndentationError' || r.error === 'TabError') break; // it's the same for every test
  }
  postMessage({ id, end: 1 });
};
