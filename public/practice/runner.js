// Runs your Python code away from the page, so a loop that never ends can't freeze it.
import { loadPyodide } from './python-314/pyodide.mjs';
let printed = [];
const ready = (async () => {
  const [py, judge] = await Promise.all([loadPyodide({ indexURL: new URL('./python-314/', import.meta.url).href }), fetch(new URL('./judge.py', import.meta.url)).then(r => { if (!r.ok) throw Error('judge.py'); return r.text(); })]);
  py.setStdout({ batched: s => { if (printed.length < 30) printed.push(s.slice(0, 300)); } });
  py.runPython(judge + '\ndef one_json(n, name, code, args, want):\n    import json\n    return json.dumps(one(n, name, code, args, json.loads(want)))\n');
  return py.globals.get('one_json');
})();
ready.then(() => postMessage({ ready: 1 }), e => postMessage({ broken: String(e.message || e) }));
onmessage = async e => {
  const { id, n, name, code, cases } = e.data, one = await ready;
  for (let i = 0; i < cases.length; i++) {
    postMessage({ id, start: i }); printed = [];
    let r; try { r = JSON.parse(one(n, name, code, cases[i][0], JSON.stringify(cases[i][1]))); } catch (err) { r = { ok: false, error: 'Crash', text: String(err.message || err).trim().split('\n').pop().slice(0, 200) }; }
    postMessage({ id, i, r, printed });
    if (r.error === 'SyntaxError' || r.error === 'IndentationError' || r.error === 'TabError') break; // it's the same for every test
  }
  postMessage({ id, end: 1 });
};
