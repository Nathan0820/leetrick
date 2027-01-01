// The small story at the top of the home page: the longest piece of “abcbade” without a repeated letter. It's told like the ones in topics/*/stories.js.
const STORIES = (() => {
  const b = t => `<b>${t}</b>`, T = [...'abcbade'], ids = T.map((_, i) => `h${i}`);
  return { home: { cam: [-.55, 6.55], high: 1.6, tilt: .05, slim: 1, snug: 1, pad: 70, pins: { left: ['up', 'lo'], right: ['up', 'hi'] },
    set(S) { S.shelf('s', -.55, 6.6); S.row(ids, 0, 0, { link: 0, labels: T }); S.put('win', 0, -.12, { h: .68, o: 0, w: .86, d: .8, c: 'window' }); S.tray(`<span>window ${b(0)}</span> <span>best ${b(0)}</span>`); },
    run(S) {
      let l = 0, best = 0;
      const look = (r, bad = []) => { ids.forEach((id, i) => S.color(bad.includes(i) ? 'bad' : i < l ? 'dim' : i === r ? 'now' : i < r ? 'a' : '', id)); S.pin({ left: `h${l}`, right: `h${r}` }); S.show('win'); S.now.block.win.x = (l + r) / 2; S.now.block.win.w = r - l + .86; S.tray(`<span>window ${b(r - l + 1)}</span> <span>best ${b(best)}</span>`); };
      T.forEach((x, r) => {
        const old = T.slice(l, r).indexOf(x); S.step();
        if (old >= 0) { S.beat(0, 'Again', `Another ${b(x)}! The window may only have one.`, () => look(r, [l + old, r])); S.beat(0, 'Shrink', `So the left side moves until the ${old ? 'first' : 'old'} ${x} is out.`, () => { l += old + 1; look(r); }); return; }
        const more = r - l + 1 > best; S.beat(0, 'Grow', `${b(x)} is new, so the window grows.${more && r ? ' That’s a new best!' : ''}`, () => { best = Math.max(best, r - l + 1); look(r); });
      });
      S.step(); S.beat(0, 'Done', `The longest piece without a repeat has ${b(`${best} letters`)}. 🎉`, () => { S.hide(); ids.slice(l).forEach(id => S.color('done', id)); });
    } } };
})();
