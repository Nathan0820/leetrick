// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// said: “What changed” for steps with more than one round of a loop. The recorded one stops after the first round.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, down = v => ['down', v], up = v => ['up', v], put = s => `put ${s}`;
  return {
  // ---------- The basics ----------
  'basics': { cam: [-.45, 5.7], high: 1.95, tilt: .08, slim: 1, pad: 66, head: 18, room: 255, below: .4, pins: { node: down('mid') },
    set(S) { S.shelf('list', -.52, 5.52); S.row(['D', 'n0', 'n1', 'n2', 'n3'], 0, 0, { labels: ['0', '6', '1', '6', '2'] }); S.none('N', 5); S.to.n3 = 'N'; S.to.D = null; S.show('D', 0); },
    run(S) {
      const V = { D: 'dummy', n0: 6, n1: 1, n2: 6, n3: 2 };
      S.step(); S.beat(1, 'A dummy', `The first node might have to go. So put a ${b('dummy')} in front of it. Now every node has one before it.`, () => { S.show('D'); S.to.D = 'n0'; S.color('dummy', 'D'); }); S.beat(2, 'Start', `${c('node')} begins at the dummy. It always looks at the ${b('next')} one.`, () => S.pin({ node: 'D' }));
      const skip = (at, id, to) => { S.step(); S.beat([3, 4], 'A 6?', `Behind ${at === 'D' ? 'the dummy' : `the ${V[at]}`} is a ${b(6)}. It has to go.`, S.sum([[id, 'now', 6], '==', 6], { quick: 1, then: () => S.color('bad', id) }));
        S.beat(5, 'Go past it', `One arrow changes: it goes ${b('past the 6')}, to the ${V[to]}. Nobody points to the 6 anymore, so it’s gone.`, [() => { S.to[at] = to; }, () => { S.show(id, 0); S.lift(id, .5); S.to[id] = null; }]); };
      const walk = (at, id) => { S.step(); S.beat([3, 4], 'A 6?', `The next value is ${b(V[id])}. That’s not a 6, so ${b('it stays')}.`, S.sum([[id, 'now', V[id]], '≠', 6], { quick: 1, then: () => { S.forget(); S.color('now', id); } })); S.beat([6, 7], 'Walk on', `${c('node')} moves on to the ${b(V[id])}.`, () => { S.color('done', id); S.pin({ node: id }); }); };
      skip('D', 'n0', 'n1'); walk('D', 'n1'); skip('n1', 'n2', 'n3'); walk('n1', 'n3');
      S.step(); S.beat([3, 8], 'Return', `Nothing is behind the 2, so we’re done. The real list begins ${b('behind the dummy')}. 🎉`, () => { S.hide(); S.forget(); S.to.D = null; S.color('dim', 'D'); S.move('n1', 1); S.move('n3', 2); S.move('N', 3); S.flag('n1', 'the answer'); });
    } },

  // ---------- A dummy in front ----------
  'dummy-in-front': { cam: [-.4, 7.4], high: 1.95, tilt: .09, pad: 66, head: 18, room: 265, slim: 1, below: .4, pins: { head: up('mid'), last_kept: down('lo') },
    set(S) { S.shelf('list', -.52, 7.52); S.row(['D', 'n1', 'm1', 'n2', 'n3', 'm3', 'n4'], 0); S.none('N', 7); S.to.n4 = 'N'; S.color('dummy', 'D'); },
    run(S) {
      const next = { n1: 'n2', n3: 'n4' }, v = id => id === 'D' ? 'dummy' : id.slice(1);
      S.step(); S.beat(1, 'A dummy', `${b('D')} is the dummy, in front of the list. ${c('last_kept')} is the last node that ${b('surely stays')}. So it begins there.`, () => { S.pin({ last_kept: 'D', head: 'n1' }); S.color('now', 'n1'); });
      const twins = (x, kept) => { const p = `n${x}`, q = `m${x}`, to = next[p];
        S.step(); S.beat([2, 3], 'A twin?', `The node behind it is ${b(`also a ${x}`)}. So none of them may stay.`, S.sum([[p, 'now', x], '==', [q, 'now', x]], { quick: 1, then: () => S.color('bad', p, q) })); S.beat([4, 5], 'Go to the end', `${c('head')} walks to the ${b('last')} ${x}.`, () => S.pin({ head: q }));
        S.step(); S.beat(6, 'Jump over them', `The arrow of the ${b(v(kept))} jumps over the whole group. It points to the ${b(v(to))} now.`, () => S.to[kept] = to, 1.4); S.beat(9, 'Next node', `No arrow leads to them, so they’re gone. ${c('head')} steps to the ${b(v(to))}.`, [() => { S.show(p, 0); S.lift(p, .5); S.show(q, 0); S.lift(q, .5); S.to[q] = null; S.to[p] = null; }, () => { S.forget(); S.pin({ head: to }); S.color('now', to); }]); };
      const alone = (x, last) => { const p = `n${x}`; S.step(); S.beat([2, 3], 'A twin?', last ? `Nobody stands behind the ${b(x)}. So it’s alone.` : `Behind the ${b(x)} is a 3. So the ${x} is ${b('alone')}.`, last ? null : S.sum([[p, 'now', 2], '≠', ['n3', 'a', 3]], { quick: 1 }), .8);
        S.beat([7, 8], 'It stays', `It’s safe, so ${c('last_kept')} moves to the ${b(x)}.`, () => { S.pin({ last_kept: p }); S.color('done', p); }); S.beat(9, 'Next node', last ? `${c('head')} is ${b('None')} now, so the loop ends.` : `${c('head')} steps to the ${b(3)}.`, () => { S.pin({ head: last ? 'N' : 'n3' }); if (!last) S.color('now', 'n3'); }); };
      twins(1, 'D'); alone(2); twins(3, 'n2'); alone(4, 1);
      S.step(); S.beat([2, 10], 'Return', `The answer begins behind the dummy: ${b('2 → 4')}. The old first node is gone, but we needed no special case. 🎉`, () => { S.hide(); S.move('n2', 1); S.move('n4', 2); S.move('N', 3); S.flag('n2', 'the answer'); });
    } },

  // ---------- Pull to the front ----------
  'pull-to-the-front': { cam: [-.4, 6.4], high: 2.65, tilt: .11, pad: 66, head: 20, room: 275, slim: 1, below: .4, pins: { moved: up('mid'), before: down('lo'), tail: down('hi') },
    set(S) { S.shelf('list', -.52, 6.52); S.row(['D', 'n1', 'n2', 'n3', 'n4', 'n5'], 0); S.none('N', 6); S.to.n5 = 'N'; S.color('dummy', 'D'); S.color('a', 'n2', 'n3', 'n4'); },
    run(S) {
      S.step(); S.beat(1, 'A dummy', `The blue part, 2 to 4, has to be turned around. A dummy goes in front, in case the part begins at the first node.`, () => S.pin({ before: 'D' }));
      S.step(); S.beat([2, 3], 'Walk', `${c('before')} walks to the node in front of the blue part. It ${b('stays here')} the whole time.`, () => S.pin({ before: 'n1' })); S.beat(4, 'Set tail', `${c('tail')} is the ${b(2)}, the first node of the part. In the end, it will be the last one.`, () => S.pin({ tail: 'n2' }));
      [[3, 2, 4], [4, 3, 5]].forEach(([x, front, behind], k) => { const p = `n${x}`;
        S.step(); S.beat([5, 6], 'Take it', `Behind ${c('tail')} is the ${b(x)}. We pull this one out.`, () => { S.pin({ moved: p }); S.color('now', p); S.lift(p, 1.2); });
        S.step(); S.beat(7, 'Around it', `First, the ${b(2)} points ${b('past it')}, to the ${b(behind)}. We’re holding the ${x}, so nothing gets lost.`, () => S.to.n2 = `n${behind}`, 1.4);
        S.step(); S.beat(8, 'Point to the front', `Now the ${b(x)} points to the ${b(front)}, the front of the part.`, () => S.to[p] = `n${front}`, 1.3); S.beat(9, 'Hang it in', `And the ${b(1)} points to the ${b(x)}. So the list is ${b('whole')} again.`, () => { S.to.n1 = p; }, 1.3); S.beat(9, 'Close up', `It’s the same list, only drawn in order. The ${b(x)} is now ${b('in front')}.`, () => { S.forget(); S.hide('moved'); S.move(p, 2, 0, 0); S.color('a', p); if (k) S.move('n3', 3); S.move('n2', k ? 4 : 3); });
      });
      S.step(); S.beat([5, 10], 'Return', `Two pulls were enough: ${b('1 → 4 → 3 → 2 → 5')}. 🎉`, () => { S.hide(); S.color('done', 'n2', 'n3', 'n4'); S.flag('n1', 'the answer'); });
    } },

  // ---------- Reverse Linked List ----------
  'lc-206': { cam: [-1.35, 4.4], pad: 60, pins: { rest: up('vi'), head: down('hi'), prev: down('lo') },
    set(S) { S.shelf('list', -1.52, 4.52); S.none('L', -1); S.row(['n1', 'n2', 'n3', 'n4'], 0); S.none('R', 4); S.to.n4 = 'R'; S.pin({ head: 'n1' }); S.color('now', 'n1'); S.lift('n1'); S.cam(-1.45, 3.3); },
    run(S) {
      const n = i => ['L', 'n1', 'n2', 'n3', 'n4', 'R'][i], name = i => i < 1 || i > 4 ? b('None') : `the ${b(i)}`;
      S.step(); S.beat(1, 'Set prev', `${c('prev')} begins at ${b('None')}, because there’s nothing behind the 1.`, () => S.pin({ prev: 'L' }));
      for (let i = 1; i < 5; i++) {
        S.step();
        S.beat(3, 'Save', i < 4 ? `${c('rest')} remembers ${name(i + 1)}. Now we can’t lose it.` : `Behind the 4, there’s nothing. So ${c('rest')} is ${b('None')}.`, () => { S.pin({ rest: n(i + 1) }); if (i > 2) S.cam(-.25, 4.55); });
        S.beat(4, 'Turn', `The arrow of the ${b(i)} swings around. It points to ${name(i - 1)} now.`, () => S.to[n(i)] = n(i - 1), 1.35);
        S.beat(5, 'Move prev', `${c('prev')} steps onto the ${b(i)}. This part is done.`, () => { S.pin({ prev: n(i) }); S.color('done', n(i)); });
        S.beat(6, 'Move head', i < 4 ? `${c('head')} steps to ${name(i + 1)}, the one we saved.` : `${c('head')} is ${b('None')} now, so the loop ends.`, () => { S.pin({ head: n(i + 1) }); S.lift(n(i), 0); if (i < 4) { S.color('now', n(i + 1)); S.lift(n(i + 1)); } });
      }
      S.step(); S.beat(7, 'Return prev', `${c('prev')} stands on the ${b(4)}. That’s where the list begins now.`, () => { S.cam(-1.35, 4.4); S.hide('rest', 'head'); S.flag('n4', 'the new head'); S.lift('n4'); });
    } },

  // ---------- Merge Two Sorted Lists ----------
  'lc-21': { cam: [-.35, 7.55], tilt: .11, slim: 1, pad: 62, pins: { list1: down('lo'), list2: down('hi'), tail: down('vi') },
    set(S) { S.shelf('lists', -.5, 7.75, 1.75); S.shelf('result', -.5, 7.75); S.row(['a1', 'a4', 'a6'], 0, 1.75); S.none('Na', 3, 1.75); S.row(['b2', 'b3', 'b7'], 4.2, 1.75); S.none('Nb', 7.2, 1.75); S.to.a6 = 'Na'; S.to.b7 = 'Nb'; S.row(['D'], .3, 0, { c: 'dummy' }); S.pin({ list1: 'a1', list2: 'b2' }); },
    run(S) {
      let at = 1.3, tail = 'D'; const v = id => id.slice(1), lists = { a: ['a1', 'a4', 'a6', 'Na'], b: ['b2', 'b3', 'b7', 'Nb'] };
      S.step(); S.beat(1, 'Set tail', `${c('tail')} begins at the dummy ${b('D')}. New nodes always go behind ${c('tail')}.`, () => S.pin({ tail: 'D' }));
      for (const l of ['a', 'b', 'b', 'a', 'a']) {
        const A = lists.a[0], B = lists.b[0], id = lists[l][0], name = l === 'a' ? 'list1' : 'list2', next = lists[l][1], end = next[0] === 'N', from = tail, x = at++;
        S.step(); S.beat(3, 'Compare', `Which one is smaller, the ${v(A)} or the ${v(B)}? It’s the ${b(v(id))}.`, S.sum([[A, id === A ? 'now' : ''], +v(A) < +v(B) ? '<' : '>', [B, id === B ? 'now' : '']], { first: () => S.uncolor(...lists.a.concat(lists.b)), then: () => { S.color('now', id); S.lift(id); } }));
        S.beat(l === 'a' ? 4 : 7, 'Hang it on', `The arrow of ${from === 'D' ? 'the dummy' : `the ${v(from)}`} points to the ${b(v(id))} now. So it belongs to the result.`, [() => S.to[from] = id, () => { S.move(id, x, 0, 0); S.forget(); }]);
        S.beat(l === 'a' ? 5 : 8, `Move ${name}`, end ? `${c(name)} is ${b('None')} now. This list is empty.` : `${c(name)} steps to the ${b(v(next))}.`, () => S.pin({ [name]: next }));
        S.beat(9, 'Move tail', `${c('tail')} steps to the ${b(v(id))}, the new end of the result.`, () => { S.pin({ tail: id }); S.color('done', id); });
        lists[l].shift(); tail = id;
      }
      S.step(); S.beat(10, 'Hang on the rest', `${c('list1')} is None, so ${c('or')} takes ${c('list2')}. The whole rest comes along with ${b('one arrow')}.`, [() => { S.color('now', 'b7'); S.to.a6 = 'b7'; }, () => { S.move('b7', at, 0, 0); S.to.b7 = null; S.color('done', 'b7'); S.forget(); }]);
      S.step(); S.beat(11, 'Return', `${c('dummy.next')} is the ${b(1)}. The answer begins there.`, () => { S.hide(); S.show('Na', 0); S.show('Nb', 0); S.flag('a1', 'the answer'); });
    } },

  // ---------- Reorder List ----------
  'lc-143': { said: { 4: [['4.next', '5', 'None'], ['5.next', 'None', '4'], ['prev', '', '5'], ['node', '4', 'None']], 5: [['1.next', '2', '5'], ['5.next', '4', '2'], ['head', '1', '2'], ['prev', '5', '4']] },
    cam: [-.35, 4.35], tilt: .13, slim: 1, pad: 66, head: 12, pins: { slow: down('lo'), fast: down('hi'), head: up('lo'), rest: up('vi'), prev: down('mid'), node: down('hi') },
    set(S) { S.shelf('list', -.5, 4.6, 1.95); S.shelf('back', -.5, 4.6, 0, 0); S.row(['n1', 'n2', 'n3', 'n4', 'n5'], 0, 1.95); },
    run(S) {
      S.step(); S.beat(1, 'Start', `${c('slow')} and ${c('fast')} both begin at the ${b(1)}.`, () => S.pin({ slow: 'n1', fast: 'n1' }));
      S.step(); S.beat(3, 'Walk', `${c('slow')} takes ${b('one')} step, and ${c('fast')} takes ${b('two')}.`, [() => S.pin({ slow: 'n2', fast: 'n2' }), () => S.pin({ fast: 'n3' })]);
      S.step(); S.beat(3, 'Walk', `Once more. ${c('fast')} is at the end, so ${c('slow')} stands in the ${b('middle')}.`, [() => S.pin({ slow: 'n3', fast: 'n4' }), () => { S.pin({ fast: 'n5' }); S.color('now', 'n3'); }]);
      S.step(); S.beat(4, 'Save', `${c('node')} remembers the ${b(4)}, where the second half begins.`, () => { S.hide('fast'); S.pin({ node: 'n4' }); S.color('b', 'n4', 'n5'); S.color('a', 'n1', 'n2', 'n3'); });
      S.beat(5, 'Cut', `Cut behind the ${b(3)}. Now there are two short lists.`, [() => S.to.n3 = null, () => { S.forget(); S.now.shelf.back.o = 1; S.move('n4', 1.5, 0); S.move('n5', 2.5, 0); }]);
      S.step(); S.beat([8, 9], 'Turn the 4', `${c('rest')} saves the 5. Then the arrow of the ${b(4)} points to ${c('prev')}, and that’s None.`, [() => { S.hide('slow'); S.pin({ rest: 'n5' }); }, () => S.to.n4 = null]);
      S.beat([10, 11], 'Step', `${c('prev')} and ${c('node')} step forward.`, () => S.pin({ prev: 'n4', node: 'n5' }));
      S.beat([8, 9], 'Turn the 5', `The arrow of the ${b(5)} points back to the ${b(4)}.`, [() => S.hide('rest'), () => S.to.n5 = 'n4']);
      S.beat([10, 11], 'Step', `${c('prev')} is at the ${b(5)}, and ${c('node')} is None. The back half is turned around.`, () => { S.pin({ prev: 'n5' }); S.hide('node'); });
      S.step(); S.beat(13, 'Front: 1 → 5', `The ${b(1)} points to the ${b(5)}. ${c('head')} steps to the 2.`, [() => S.pin({ head: 'n1' }), () => S.to.n1 = 'n5', () => S.pin({ head: 'n2' })]);
      S.beat(14, 'Back: 5 → 2', `The ${b(5)} points to the ${b(2)}. ${c('prev')} steps to the 4. The 5 is in the zipper now.`, [() => S.to.n5 = 'n2', () => S.pin({ prev: 'n4' }), () => { S.forget(); S.move('n5', 1, 1.95); S.move('n2', 2); S.move('n3', 3); }]);
      S.step(); S.beat(13, 'Front: 2 → 4', `The ${b(2)} points to the ${b(4)}. ${c('head')} steps to the 3.`, [() => S.to.n2 = 'n4', () => S.pin({ head: 'n3' })]);
      S.beat(14, 'Back: 4 → 3', `The ${b(4)} points to the ${b(3)}. ${c('prev')} is None, so we’re done.`, [() => S.to.n4 = 'n3', () => S.hide('prev'), () => { S.forget(); S.move('n4', 3, 1.95); S.move('n3', 4); S.now.shelf.back.o = 0; }]);
    } },

  // ---------- Remove Nth Node From End of List ----------
  'lc-19': { cam: [-.35, 6.35], tilt: .16, pins: { back: down('lo'), front: down('hi') },
    set(S) { S.shelf('list', -.52, 6.52); S.row(['D', 'n1', 'n2', 'n3', 'n4', 'n5'], 0); S.none('N', 6); S.to.n5 = 'N'; S.color('dummy', 'D'); },
    run(S) {
      const n = i => ['D', 'n1', 'n2', 'n3', 'n4', 'n5', 'N'][i], between = i => { S.uncolor('n1', 'n2', 'n3', 'n4', 'n5'); S.color('a', n(i + 1), n(i + 2)); };
      S.step(); S.beat(1, 'Set back', `${c('back')} begins at the dummy ${b('D')}, in front of the list.`, () => S.pin({ back: 'D' }));
      S.beat(2, 'Set front', `${c('front')} begins at the ${b(1)}.`, () => S.pin({ front: 'n1' }));
      S.step(); S.beat(4, 'Front +1', `${c('front')} walks ahead. There’s ${b('1 node')} between the two pointers.`, () => { S.pin({ front: 'n2' }); S.color('a', 'n1'); });
      S.step(); S.beat(4, 'Front +1', `Now there are ${b('2 nodes')} between them, and it stays that way.`, () => { S.pin({ front: 'n3' }); S.color('a', 'n2'); });
      for (let i = 1; i < 4; i++) { S.step(); S.beat(6, 'Both +1', i < 3 ? `Both take a step. There are still ${b('2 nodes')} between them.` : `${c('front')} is ${b('None')}. The last 2 nodes are between them, so the ${b(4)} has to go.`, () => { S.pin({ back: n(i), front: n(i + 3) }); between(i); if (i === 3) S.color('bad', 'n4'); }); }
      S.step(); S.beat(7, 'Jump over it', `The arrow of the ${b(3)} jumps over the 4 and points to the ${b(5)}.`, () => S.to.n3 = 'n5', 1.4);
      S.beat(8, 'Return', `No arrow leads to the 4, so it’s gone. The answer begins behind the dummy, at the ${b(1)}.`, [() => { S.hide('front'); S.forget(); S.move('n4', 4, 0, -.5); S.show('n4', 0); }, () => { S.hide(); S.move('n5', 4); S.move('N', 5); S.uncolor('n5'); S.flag('n1', 'the answer'); }]);
    } },

  // ---------- Copy List with Random Pointer ----------
  'lc-138': { cam: [-.6, 3.6], tilt: .11, slim: 1, lows: 1, below: .3, pad: 56, head: 32, pins: { node: up('mid') }, ties: { c7: ['n7', 'm7'], c3: ['n3', 'm3'], c9: ['n9', 'm9'] },
    set(S) { S.shelf('list', -.75, 3.8, 1.95); S.shelf('copy', -.75, 3.8); S.row(['n7', 'n3', 'n9'], 0, 1.95); S.none('N', 3, 1.95); S.to.n9 = 'N'; Object.assign(S.low, { n7: 'n9', n3: 'n7', n9: 'n9' }); S.row(['m7', 'm3', 'm9'], 0, 0, { link: 0, o: 0, labels: ['7′', '3′', '9′'] }); S.none('M', 3); },
    run(S) {
      const next = { 7: '3', 3: '9', 9: '' }, extra = { 7: 9, 3: 7, 9: 9 };
      S.step(); S.beat(1, 'A dictionary', `${c('copy')} will know the copy of every node. The ${b('red')} arrows are the extra ones.`);
      [7, 3, 9].forEach((v, i) => {
        S.step(); S.beat(i ? 5 : 2, i ? 'Next node' : 'Start', `${c('node')} ${i ? 'steps to' : 'begins at'} the ${b(v)}.`, () => { S.uncolor(); S.pin({ node: `n${v}` }); S.color('now', `n${v}`); });
        S.beat(4, 'Copy it', `Make the copy ${b(`${v}′`)}. The dotted line is the dictionary: it leads from the ${v} to its copy.`, () => { S.show(`m${v}`); S.color('done', `m${v}`); S.tie[`c${v}`] = 1; });
      });
      [7, 3, 9].forEach((v, i) => {
        S.step(); S.beat(i ? 10 : 6, i ? 'Next node' : 'Start again', i ? `${c('node')} steps to the ${b(v)}.` : `Every copy exists now. So ${b('round 2')} can set the arrows, and it begins at the ${b(7)}.`, () => { S.uncolor(); S.pin({ node: `n${v}` }); S.color('now', `n${v}`); S.color('done', `m${v}`); });
        S.beat(8, 'Set next', next[v] ? `The ${v} points to the ${next[v]}. Go down its dotted line: so ${b(`${v}′`)} points to ${b(`${next[v]}′`)}.` : `Behind the 9, there’s ${b('None')}. So there’s none behind ${b('9′')}, either.`, () => S.to[`m${v}`] = next[v] ? `m${next[v]}` : 'M');
        S.beat(9, 'Set random', `The extra arrow of the ${v} leads to ${extra[v] === v ? 'itself' : `the ${extra[v]}`}. So ${b(`${v}′`)} points to ${b(extra[v] === v ? 'itself' : `${extra[v]}′`)}.`, () => S.low[`m${v}`] = `m${extra[v]}`);
      });
      S.step(); S.beat(10, 'The end', `${c('node')} is ${b('None')}. Every copy has its two arrows.`, () => { S.uncolor(); S.pin({ node: 'N' }); });
      S.beat(11, 'Return', `The copy begins at ${b('7′')}. None of its arrows leads back to the original.`, () => { S.hide(); S.now.tie = {}; S.color('done', 'm7', 'm3', 'm9'); S.color('dim', 'n7', 'n3', 'n9'); });
    } },

  // ---------- Add Two Numbers ----------
  'lc-2': { cam: [-.35, 8.85], phone: { cam: [-1.35, 3.35] }, tilt: .07, slim: 1, pad: 46, pins: { l1: down('lo'), l2: down('hi'), tail: down('vi') },
    set(S) {
      // On a phone, the sum stands below the two lists. On a large screen, it stands next to them.
      const l = S.narrow ? -1.5 : -.5, x = S.narrow ? 0 : 5.6, up = S.narrow ? 1.7 : 0, sum = S.narrow ? 0 : .3;
      S.shelf('one', l, 3.55, 1.7 + up); S.shelf('two', l, 3.55, up); S.shelf('sum', x - (S.narrow ? 1.5 : 1.4), x + 3.5, sum); S.row(['a2', 'a4', 'a7'], 0, 1.7 + up); S.none('Na', 3, 1.7 + up); S.row(['b5', 'b6', 'b4'], 0, up); S.none('Nb', 3, up); S.to.a7 = 'Na'; S.to.b4 = 'Nb';
      S.row(['D'], x - 1, sum, { c: 'dummy' }); S.row(['s7', 's0', 's2', 's1'], x, sum, { link: 0, o: 0 }); S.pin({ l1: 'a2', l2: 'b5' }); S.tray('742 + 465');
    },
    run(S) {
      const A = ['a2', 'a4', 'a7', 'Na'], B = ['b5', 'b6', 'b4', 'Nb'], R = ['s7', 's0', 's2', 's1'], v = id => +id.slice(1); let carry = 0, tail = 'D';
      const tray = (total, k = carry) => S.tray(`${total === null ? '' : `${c('total')} ${b(total)} `}${c('carry')} ${b(k)}`);
      S.step(); S.beat(1, 'Set tail', `${c('tail')} begins at the dummy ${b('D')}. The last digits stand in front, and that’s where we begin.`, () => S.pin({ tail: 'D' })); S.beat(2, 'Carry 0', `There’s nothing to carry yet.`, () => tray(null));
      for (let i = 0; i < 4; i++) {
        let total = carry; const old = carry, id = R[i], from = tail; S.step(); S.beat(4, 'Carry', `${c('total')} begins with the carry: ${b(old)}.`, () => { S.uncolor(...A, ...B); tray(old); });
        if (i < 3) for (const [n, L, lines] of [['l1', A, [6, 7]], ['l2', B, [9, 10]]]) { const was = total; total += v(L[i]); const t = total; S.beat(lines, `Add ${n}`, `${was} + ${b(v(L[i]))} = ${t}. ${c(n)} steps to ${L[i + 1][0] === 'N' ? 'None' : `the ${v(L[i + 1])}`}.`, [...S.sum([[null, 'a', was], '+', [L[i], 'now'], '=', t], { first: () => S.color('now', L[i]), then: () => tray(t) }), () => S.pin({ [n]: L[i + 1] })]); }
        else S.beat([5, 8], 'No digits', `Both lists are empty, so there’s nothing to add.`);
        carry = Math.floor(total / 10); const digit = total % 10, k = carry, t = total;
        S.beat(11, 'Split', k ? `${t} is ${b(k)} to carry, and the digit ${b(digit)}.` : `${t} is just the digit ${b(digit)}, so there’s nothing to carry.`, S.sum(k ? [[null, 'now', t], '−', 10, '=', digit] : [[null, 'now', t], '<', 10], { then: () => tray(t, k) }));
        S.beat([12, 13], 'Write', `A new node with the ${b(digit)} goes behind ${c('tail')}.`, [S.land(id, () => { S.show(id); S.color('done', id); S.to[from] = id; }, k ? undefined : 0), () => S.pin({ tail: id })]); tail = id;
      }
      S.step(); S.beat(14, 'Return', `The answer begins behind the dummy. Read it backward: ${b('1207')}.`, () => { S.uncolor(...A, ...B); S.color('done', ...R); S.hide(); S.tray('742 + 465 = <b>1207</b>'); });
    } },

  // ---------- Linked List Cycle ----------
  'lc-141': { cam: [-.35, 4.35], air: .45, pad: 74, pins: { slow: down('lo'), fast: down('hi') },
    set(S) { S.shelf('list', -.52, 4.52); S.row(['n1', 'n2', 'n3', 'n4', 'n5'], 0); S.to.n5 = 'n2'; },
    run(S) {
      const next = i => i === 5 ? 2 : i + 1, n = i => `n${i}`; let s = 1, f = 1;
      S.step(); S.beat(1, 'Start', `Both begin at the ${b(1)}. Look at the 5: its arrow leads ${b('back to the 2')}.`, () => S.pin({ slow: 'n1', fast: 'n1' }));
      for (let i = 0; i < 4; i++) {
        s = next(s); const mid = next(f), end = f = next(mid), at = s;
        S.step(); S.beat(3, 'Slow +1', `${c('slow')} takes ${b('one')} step, to the ${at}.`, () => S.pin({ slow: n(at) }));
        S.beat(4, 'Fast +2', `${c('fast')} takes ${b('two')} steps: to the ${mid}, and then to the ${end}.`, [() => S.pin({ fast: n(mid) }), () => S.pin({ fast: n(end) })]);
        S.beat(5, 'Same node?', at === end ? `Yes! Both stand on the ${b(at)}.` : `No, ${at} and ${end} are different. So go on.`, S.sum([[n(at), 'a'], at === end ? '==' : '≠', [n(end), 'b']], { then: () => { if (at === end) { S.color('done', n(at)); S.lift(n(at)); } } }), .7);
      }
      S.beat(6, 'Return True', `They can only meet because the list goes ${b('around in a loop')}.`, () => S.color('done', 'n2', 'n3', 'n4', 'n5'));
    } },

  // ---------- Find the Duplicate Number ----------
  'lc-287': { cam: [-.35, 5.35], tilt: .16, air: .5, pad: 74, pins: { slow: down('lo'), fast: down('hi') },
    set(S) { S.shelf('list', -.52, 5.52); S.row(['p0', 'p1', 'p2', 'p3', 'p4', 'p5'], 0, 0, { link: 0 }); Object.assign(S.to, { p0: 'p1', p1: 'p3', p2: 'p4', p3: 'p2', p4: 'p5', p5: 'p3' }); S.tray(['1', '3', '4', '2', '5', '3'].map((v, i) => `<span>${i} → ${b(v)}</span>`).join(' ')); },
    run(S) {
      const nums = [1, 3, 4, 2, 5, 3], p = i => `p${i}`; let s = 0, f = 0;
      S.step(); S.beat(1, 'Read the arrows', `Every block is a ${b('position')}. Its arrow goes to the number that’s written there, like 0 → 1.`, () => S.pin({ slow: 'p0', fast: 'p0' }));
      S.beat(1, 'Line them up', `Put the blocks in the order of their arrows. Two arrows lead to the ${b(3)}, so there’s a ${b('loop')}.`, () => { [0, 1, 3, 2, 4, 5].forEach((v, x) => S.move(p(v), x)); S.color('a', 'p3', 'p2', 'p4', 'p5'); }, 2);
      for (let i = 0; i < 4; i++) {
        s = nums[s]; const mid = nums[f], end = f = nums[mid], at = s;
        S.step(); S.beat(3, 'Slow +1', `${c('slow')} takes ${b('one')} step, to the ${at}.`, () => S.pin({ slow: p(at) }));
        S.beat(4, 'Fast +2', `${c('fast')} takes ${b('two')} steps: to the ${mid}, and then to the ${end}.`, [() => S.pin({ fast: p(mid) }), () => S.pin({ fast: p(end) })]);
        S.beat(at === end ? [5, 6] : 5, 'Same place?', at === end ? `Yes, both are at the ${b(at)}. They always meet somewhere ${b('inside of the loop')}.` : `No, ${at} and ${end} are different. So go on.`, S.sum([[p(at), 'a'], at === end ? '==' : '≠', [p(end), 'b']], { then: () => { if (at === end) S.lift(p(at)); } }), .7);
      }
      S.step(); S.beat(7, 'Slow goes back', `${c('slow')} jumps back to the start, and ${c('fast')} stays. From now on, both take ${b('single')} steps.`, () => { S.lift('p4', 0); S.pin({ slow: 'p0' }); }, 1.4);
      S.step(); S.beat(9, 'Both +1', `${c('slow')} goes to the 1, and ${c('fast')} goes to the 5.`, () => S.pin({ slow: 'p1', fast: 'p5' }));
      S.step(); S.beat(9, 'Both +1', `Both go to the ${b(3)}. One comes from the outside, and the other one from the end of the loop.`, () => { S.pin({ slow: 'p3', fast: 'p3' }); S.color('done', 'p3'); S.lift('p3'); });
      S.beat(10, 'Return 3', `Two arrows lead here, so the number ${b(3)} is there ${b('twice')}: it’s the duplicate.`);
    } },

  // ---------- Let the list set the pace ----------
  'list-sets-the-pace': { cam: [-.5, 5.6], high: 4.1, tilt: .045, slim: 1, pad: 34, head: 14, room: 330, pins: { head: up('hi'), node: up('mid') },
    set(S) {
      const V = this.V = [1, 2, 4, 6, 7, 9], s = 3.1; S.shelf('list', -.5, 5.6, s); S.row(V.map((_, i) => `h${i}`), 0, s, { labels: V }); S.row(['k'], 0, s, { link: 0, o: 0, labels: [''] });
      // Every place of the tree is exactly below its node of the list: left, root, right is the order of the list.
      V.forEach((_, i) => { S.row([`t${i}`], i, 0, { link: 0, o: 0, w: S.narrow ? 1.3 : .98, c: 'glass', labels: [''] }); S.now.block[`t${i}`].air = 1; S.now.up[`t${i}`] = null; });
    },
    run(S) {
      const { V } = this, n = V.length, row = d => 1.9 - d * .95; let h = 0; const list = () => { for (let i = 0; i < n; i++) S.color(i < h ? 'dim' : i === h ? 'b' : '', `h${i}`); S.pin({ head: h < n ? `h${h}` : null }); }, nodes = k => `${b(k)} ${k > 1 ? 'nodes' : 'node'}`;
      S.step(); S.beat([1, 2, 3, 4], 'Count', `Walk through the list once, and count: ${b(6)} nodes. That’s all we need to know about it.`, V.map((_, i) => () => { S.pin({ node: `h${i}` }); if (i) S.uncolor(`h${i - 1}`); S.color('now', `h${i}`); }), .5); S.beat(1, 'Head waits', `${c('head')} still stands at the first node. It will move only when we ${b('take')} a node.`, () => { S.hide('node'); S.uncolor(); V.forEach((_, i) => S.color('glass', `t${i}`)); list(); });
      const build = (size, x, d, from, line, side) => {
        const half = size >> 1, me = x + half, rest = size - half - 1; S.step();
        S.beat([line, 7], side ? `${side} part` : 'Whole tree', `${side ? `The ${side.toLowerCase()} part gets` : 'Build a tree with'} ${nodes(size)}. ${size > 1 ? `We don’t know its root yet, so keep ${b('a place')} for it.` : 'So it’s only a root.'}`, () => { S.show(`t${me}`); S.move(`t${me}`, me, row(d)); S.now.block[`t${me}`].air = 1; S.label(`t${me}`, `size ${size}`); S.now.up[`t${me}`] = from; });
        S.beat(half ? 9 : [9, 7, 8], half ? 'Left first' : 'Nothing left', half ? `Half of them go to the left: ${size} // 2 = ${b(half)}. That part has to be ${b('finished first')}.` : `${size} // 2 = 0, so there’s ${b('nothing')} on its left side.`, S.sum([size, '//', 2, '=', half]));
        if (half) build(half, x, d + 1, `t${me}`, 9, 'Left'); S.step(); const at = h;
        S.beat(10, 'Take the root', `${half ? 'The left part is finished' : 'Nothing is on its left'}. So the root is the ${b('next node')} of the list, and that’s where ${c('head')} stands: the ${b(V[me])}.`, [() => S.copy('k', `h${at}`, me, row(d), { c: 'now' }), () => { S.show('k', 0); S.label(`t${me}`, V[me]); S.color('done', `t${me}`); S.size(`t${me}`, .62, .56); }]);
        S.beat(11, 'Move head', at < n - 1 ? `That node is used. So ${c('head')} goes on to the ${b(V[at + 1])}.` : `That was the last node. The list is ${b('used up')}.`, () => { h++; list(); });
        if (rest) build(rest, me + 1, d + 1, `t${me}`, 12, 'Right'); else S.beat([12, 7, 8, 13], 'Nothing right', `${size} − ${half} − 1 = 0, so its right side stays empty. This part is ${b('finished')}.`, S.sum([size, '−', half, '−', 1, '=', 0]));
      };
      build(6, 0, 0, null, 14, ''); S.step(); S.beat([13, 14], 'Return', `Each node was taken ${b('once, in order')}. And both sides are about equally deep. 🎉`, () => { S.hide(); S.color('done', ...V.map((_, i) => `t${i}`)); });
    } },

  // ---------- Cut in half, merge back ----------
  'cut-and-merge': { cam: [-.45, 6], high: 3.95, tilt: .035, slim: 1, pad: 46, head: 12, room: 325, pins: { slow: up('lo'), fast: up('hi') },
    set(S) { S.row([4, 2, 6, 1, 5, 3].map(v => `n${v}`), 0, 2.85); for (const [i, v] of [4, 2, 6, 1, 5, 3].entries()) S.move(`n${v}`, this.x(i), 2.85, 0); for (const f of [0, 1, 2, 3]) S.shelf(`f${f}`, -.5, 6, f * .95); },
    // A piece that gets cut goes one floor down, and a merged one goes one floor up. Between the two halves of the list, there's a bit more room.
    x: i => i + (i > 2 ? .5 : 0),
    run(S) {
      const { x } = this, id = v => `n${v}`, list = l => b(l.join(' → ')), chain = l => { l.forEach((v, i) => { S.to[id(v)] = i + 1 < l.length ? id(l[i + 1]) : null; }); }, calm = () => { S.hide(); S.uncolor(); };
      // Two lists of the same floor. Each move takes the smaller front node, and it goes up.
      const merge = (A, B, at, floor) => {
        S.step(); const L = [...A], R = [...B], out = []; const take = (v, more = []) => { S.forget(); if (out.length) S.to[id(out.at(-1))] = id(v); out.push(v, ...more); [v, ...more].forEach((u, i) => { S.move(id(u), x(at + out.length - 1 - more.length + i), floor * .95, 0); S.color('done', id(u)); }); if (!more.length) S.to[id(v)] = null; };
        while (L.length && R.length) {
          const p = L[0], q = R[0], first = p <= q, v = first ? p : q, start = !out.length; (first ? L : R).shift();
          S.beat([...(start ? [9] : []), 10, 11, ...(first ? [12, 13] : [14, 15, 16]), 17], A.length + B.length > 5 ? `${v}` : `Take ${v}`, `${start ? 'Compare the two front nodes' : 'Again'}: ${b(p)} or ${b(q)}? The ${b(v)} is smaller, so it goes ${start ? 'first' : `behind the ${out.at(-1)}`}.`, [...S.sum([[id(p), 'a'], first ? '<' : '>', [id(q), 'b']], { bad: first ? 1 : 0, first: () => { S.hide(); if (start) { S.uncolor(); S.color('a', ...A.map(id)); S.color('b', ...B.map(id)); } } }), () => take(v)]);
        }
        const rest = [...L, ...R]; S.beat(18, 'Rest', `One list is empty. So the ${rest.length > 1 ? 'rest' : b(rest[0])} just goes behind it, ${b('without comparing')}.`, () => take(rest[0], rest.slice(1))); return out;
      };
      const cut = (l, at, floor) => {
        const half = (l.length + 1) >> 1, A = l.slice(0, half), B = l.slice(half), walk = []; for (let i = 0, j = 1; j + 1 < l.length; ) { i++; j += 2; const [p, q] = [i, j]; walk.push(() => S.pin({ slow: id(l[p]), fast: q < l.length ? id(l[q]) : null })); }
        S.step(); S.beat([3, 4, ...(walk.length ? [5] : [])], 'Find middle', l.length === 2 ? `Two nodes: ${c('fast')} can’t jump. So ${c('slow')} stays at the ${b(l[0])}.` : `${c('fast')} makes two steps, and ${c('slow')} only one. In the end, ${c('slow')} stands at the ${b(A.at(-1))}, right before the cut.`, [() => { S.uncolor(); S.color('now', ...l.map(id)); S.pin({ slow: id(l[0]), fast: id(l[1]) }); }, ...walk]);
        S.beat([6, 7, 8], 'Cut', `Cut the arrow behind the ${b(A.at(-1))}: now it’s ${list(A)} and ${list(B)}. ${B.length === 1 && A.length === 1 ? 'A single node is already sorted.' : 'Both have to be sorted, the left one first.'}`, [() => { S.forget(); S.hide(); S.to[id(A.at(-1))] = null; S.uncolor(); S.color('a', ...A.map(id)); S.color('b', ...B.map(id)); }, () => l.forEach((v, i) => S.move(id(v), x(at + i), (floor - 1) * .95, 0))]);
        const sort = (p, k) => p.length > 1 ? cut(p, k, floor - 1) : p; return merge(sort(A, at), sort(B, at + half), at, floor);
      };
      S.step(); S.beat([0, 1], 'One long list', `Sorting six nodes is hard. But merging two ${b('sorted')} lists is easy. So we’ll cut, until every piece is sorted.`, null, .5);
      cut([4, 2, 6, 1, 5, 3], 0, 3); S.step(); S.beat(19, 'Return', `All six nodes are back on the top floor, and they’re ${b('sorted')}. 🎉`, () => { calm(); S.color('done', ...[1, 2, 3, 4, 5, 6].map(id)); });
    } },

  // ---------- Weave in the copies ----------
  'weave-the-copies': { cam: [-.45, 5.6], high: 2.75, tilt: .05, slim: 1, lows: 1, below: .75, pad: 50, head: 14, room: 290, pins: { node: up('mid'), head: up('mid') },
    set(S) {
      // Between two nodes, there's a gap. That's where the copy goes. In the end, all copies go down to their own shelf.
      S.shelf('list', -.5, 5.65, 1.75); S.row(['n7', 'n3', 'n9'], 0, 1.75, { gap: 2 }); S.row(['m7', 'm3', 'm9'], 1, 1.75, { gap: 2, link: 0, o: 0, labels: ['7′', '3′', '9′'] }); S.shelf('copy', -.5, 5.65); S.mark('copy', 'copies', 4.9);
    },
    run(S) {
      const V = [7, 3, 9], extra = { 7: 9, 3: 7, 9: 3 }, n = v => `n${v}`, m = v => `m${v}`, only = v => { for (const u of V) S.low[n(u)] = u === v ? n(extra[u]) : null; }, stand = (v, name = 'node') => { S.uncolor(); S.hide(); S.pin({ [name]: v ? n(v) : null }); if (v) S.color('now', n(v)); };
      S.step(); S.beat([0, 1], 'Red arrows', `Every node also has a ${b('random')} arrow: the red ones below. A copy must point to a ${b('copy')}, but how do we find it?`, () => { for (const v of V) S.low[n(v)] = n(extra[v]); stand(7); });
      V.forEach((v, i) => {
        const next = V[i + 1]; S.step(); S.beat([2, 3], 'Copy it', `${i ? 'Do the same here: put' : 'Here’s the trick: put'} the copy ${b(`${v}′`)} ${b('right behind')} the ${v}${next ? `, before the ${next}` : ''}. So we always know where it is.`, [() => { S.forget(); only(); stand(v); S.show(m(v)); S.color('done', m(v)); S.lift(m(v), .5); }, () => { S.forget(); S.lift(m(v), 0); S.to[n(v)] = m(v); S.to[m(v)] = next ? n(next) : null; }]);
        S.beat(4, 'Next node', next ? `${c('node')} jumps over the copy, to the ${b(next)}.` : `${c('node')} jumps over the copy. That’s the end, so every node has its copy.`, () => stand(next));
      });
      V.forEach((v, i) => {
        const to = extra[v], next = V[i + 1]; S.step(); S.beat(i ? [6, 7] : [5, 6, 7], 'Follow it', `${i ? '' : 'Now the random arrows. '}Follow the red arrow of the ${b(v)}: it leads to the ${b(to)}.`, () => { stand(v); only(v); S.color('a', n(to)); });
        S.beat(8, 'One further', `And where’s the copy of the ${to}? ${b('Right behind it')}! So the red arrow of ${v}′ goes to ${b(`${to}′`)}.`, [() => S.color('done', m(to)), () => { S.color('done', m(v)); S.low[m(v)] = m(to); }]);
        S.beat(9, 'Next node', next ? `${c('node')} jumps to the ${b(next)}.` : `${c('node')} is at the end again. Now every copy has its red arrow.`, () => { only(); stand(next); });
      });
      S.step(); S.beat(10, 'Keep the start', `${c('copy')} remembers ${b('7′')}. That’s where the new list begins. The red arrows are hidden for a moment.`, () => { for (const v of V) S.low[m(v)] = null; stand(7, 'head'); S.color('done', 'm7'); });
      V.forEach((v, i) => { const next = V[i + 1]; S.beat([11, 12, 13, 14, 15], `Split ${v}`, next ? `The ${b(v)} points to the ${b(next)} again. And ${b(`${v}′`)} points to ${b(`${next}′`)}, one further.` : `Behind the 9 and ${b('9′')}, there’s ${b('nothing')} left. So both lists end here.`, [() => { S.forget(); stand(v, 'head'); S.to[n(v)] = next ? n(next) : null; S.color('done', m(v)); }, () => { S.forget(); S.move(m(v), i * 2, 0, 0); S.to[m(v)] = next ? m(next) : null; }]); });
      S.step(); S.beat(16, 'Return', `Two separate lists, with the same red arrows. And we didn’t need a ${b('hash map')}. 🎉`, () => { stand(); only(); for (const v of V) { S.low[n(v)] = n(extra[v]); S.low[m(v)] = m(extra[v]); S.color('done', m(v)); } });
    } },

  // ---------- LRU Cache ----------
  'lc-146': { cam: [-.35, 4.35], tilt: .14, lows: 1, below: .4, air: .5, pad: 40, head: 20, pins: { lru: up('f') },
    set(S) { S.shelf('list', -.55, 4.55); S.row(['left'], 0, 0, { c: 'dummy', o: 0, w: .7 }); S.row(['k1', 'k2', 'k3'], 1, 0, { link: 0, o: 0, labels: ['1 A', '2 B', '3 C'] }); S.row(['right'], 1, 0, { c: 'dummy', o: 0, w: .7 }); S.tray(`${c('cache')} ${b('empty')}`); },
    run(S) {
      let keys = [], out = []; const order = [], tray = () => S.tray(`${c('cache')} ${keys.length ? keys.map(b).join(' ') : b('empty')}${out.length ? ` · answers ${out.map(b).join(' ')}` : ''}`), ab = { k1: 'A', k2: 'B', k3: 'C' };
      // Puts every block at its place. up: this one still floats above its place.
      const tidy = up => ['left', ...order, 'right'].forEach((id, x) => S.move(id, x, 0, id === up ? .95 : 0)), name = id => ab[id] ? `the ${ab[id]}` : c(id);
      const remove = id => { const i = order.indexOf(id), x = order[i - 1] || 'left', y = order[i + 1] || 'right'; S.to[x] = y; S.low[y] = x; order.splice(i, 1); S.lift(id, .95); };
      const insert = (call, id) => { const last = order.at(-1) || 'left';
        S.beat([call, 17, 18], 'Arrows', `It’s the newest one, so it goes between ${name(last)} and ${c('right')}. First, its ${b('own two arrows')}.`, [() => { order.push(id); tidy(id); }, () => { S.to[id] = 'right'; S.low[id] = last; S.forget(); }]);
        S.beat(19, 'Tie in', `Now ${name(last)} and ${c('right')} point ${b('to it')}. The list is closed again.`, () => { S.to[last] = id; S.low.right = id; tidy(); S.forget(); }); };
      S.step(); S.beat([8, 9, 10], 'Two ends', `The dictionary ${c('cache')} is empty. The list has two dummies: ${c('left')} for the oldest side, and ${c('right')} for the newest.`, () => { S.show('left'); S.show('right'); });
      S.beat([11, 12], 'Tie them', `Every node has ${b('two arrows')}: ${c('next')} above, and ${c('prev')} below in red.`, () => { S.to.left = 'right'; S.low.right = 'left'; });
      const putting = (id, n) => { S.step(); S.beat([28, 30], 'New node', `${b(put(n))}: make a node for ${ab[id]}, and write it into the dictionary.`, () => { S.uncolor('k1', 'k2', 'k3'); S.move('right', order.length + 2); S.move(id, order.length + 1, 0, .95); S.show(id); S.color('now', id); keys.push(n); tray(); }); insert(31, id); };
      const getting = (id, n, bye = '') => { S.step(); S.beat([21, 23], 'Look up', `${b(`get ${n}`)}: the dictionary leads straight to ${b(ab[id])}. No searching!`, () => { S.uncolor('k1', 'k2', 'k3'); S.color('done', id); S.lift(id); });
        S.beat([24, 14, 15], 'Remove', `Its two neighbors now point ${b('to each other')}. The list closes behind it.`, () => remove(id), 1.2); insert(25, id);
        S.beat(26, 'Return', `The answer is ${b(ab[id])}. And because it was just used, it’s the ${b('newest')} one now.${bye}`, () => { out.push(ab[id]); tray(); }); };
      putting('k1', 1); putting('k2', 2); getting('k1', 1); putting('k3', 3);
      S.step(); S.beat(32, 'Too many?', `There are 3 entries, but only room for ${b(2)}.`, S.sum([[null, 'now', 3], '>', 2], { bad: 0 }), .7); S.beat(33, 'Find the oldest', `The oldest one always stands right behind ${c('left')}. So it’s entry ${b(2)}.`, () => { S.uncolor('k3'); S.pin({ lru: 'k2' }); S.color('bad', 'k2'); });
      S.step(); S.beat([34, 14, 15], 'Remove', `Its two neighbors point ${b('to each other')}.`, () => remove('k2'), 1.2); S.beat(35, 'Forget it', `The node knows its ${b('key')}, so we can delete it from the dictionary, too. Now there are 2 entries again.`, () => { S.hide(); S.show('k2', 0); keys = [1, 3]; tray(); tidy(); S.forget(); });
      S.step(); S.beat(21, 'Look up', `${b('get 2')}: the dictionary doesn’t know it anymore.`); S.beat(22, 'Return −1', `So the answer is ${b('−1')}.`, () => { out.push('−1'); tray(); });
      getting('k3', 3, ' 🎉');
    } },

  // ---------- Merge k Sorted Lists ----------
  'lc-23': { cam: [-.45, 7.65], high: 3.4, tilt: .07, slim: 1, pad: 50, head: 12, room: 275, subs: 1, pins: { cur: up('lo') }, trees: { heap: { x: .95, s: 0, n: 3, a: .74, b: 0, v: 1.1, w: 1.18, h: .8 } },
    set(S) {
      S.shelf('l0', -.5, 1.55, 2.75); S.shelf('l1', 2.45, 4.5, 2.75); S.shelf('l2', 5.4, 6.45, 2.75); S.shelf('new', 2.75, 7.85); S.row(['a0', 'a1'], 0, 2.75, { labels: [1, 4] }); S.row(['b0', 'b1'], 2.95, 2.75, { labels: [1, 3] }); S.row(['c0'], 5.9, 2.75, { labels: [2] }); S.row(['D'], 3.1, 0, { c: 'dummy', o: 0 });
      for (const [x, k, v] of [['a0', 0, 1], ['a1', 0, 4], ['b0', 1, 1], ['b1', 1, 3], ['c0', 2, 2]]) { S.row([`h${x}`], 0, 0, { o: 0, h: .8, w: 1.14 }); S.label(`h${x}`, v, `list ${k}`); }
      [.5, 3.45, 5.9].forEach((x, k) => S.mark(`l${k}`, `list ${k}`, x, 2.75)); S.mark('heap', 'heap', .95); S.mark('new', 'the new list', 5.3);
    },
    run(S) {
      const L = { a: ['a0', 'a1'], b: ['b0', 'b1'], c: ['c0'] }, V = { a0: 1, a1: 4, b0: 1, b1: 3, c0: 2 }, K = { a: 0, b: 1, c: 2 }, list = x => K[x[0]], H = S.heap('heap', id => V[id.slice(1)] * 10 + K[id[1]]); let end = 'D', at = 3.95;
      // The front of a list flies into the heap, as a copy.
      const push = x => { const r = H.push(`h${x}`), a = S.now.block[x]; return [() => { S.move(`h${x}`, a.x, a.s, 0); S.show(`h${x}`); S.color('now', `h${x}`); }, ...r.moves, () => S.color('a', `h${x}`)]; };
      S.step(); S.beat([1, 3], 'Empty heap', `The smallest number of all is at the ${b('front')} of one of these lists. The ${c('heap')} will hold the fronts.`); S.beat(4, 'Dummy', `The new list begins with a dummy ${b('D')}. ${c('cur')} always stands at its end.`, () => { S.show('D'); S.pin({ cur: 'D' }); });
      S.step(); for (const l of 'abc') { const x = L[l][0]; S.beat([5, 6, 7], `List ${K[l]}`, l === 'b' ? `Its front is a 1, too. With equal values, the ${b('number of the list')} decides, so list 0 stays on top.` : `Its front is the ${b(V[x])}. It goes into the heap, together with the number of its list.`, [() => S.color('a', x), ...push(x)]); }
      while (H.all.length) {
        const r = H.pop(), top = r.top, x = top.slice(1), l = x[0], k = K[l], before = end, X = at; at += .86; end = top; S.step();
        S.beat(9, 'Pop', `The smallest one is on top: the ${b(V[x])} from ${b(`list ${k}`)}.`, [() => { S.label(top, V[x]); S.size(top, .62, .56); S.move(top, X, 0, .75); S.color('now', top); }, ...r.moves]);
        S.beat([10, 11], 'New node', `Hang a new node with ${b(V[x])} on the end. Then ${c('cur')} steps onto it.`, [() => S.move(top, X, 0, 0), () => S.to[before] = top, () => { S.pin({ cur: top }); S.color('done', top); }]);
        L[l].shift(); const y = L[l][0]; S.beat(12, 'Move on', y ? `List ${k} moves on. Its front is the ${b(V[y])} now.` : `List ${k} moves on, and now it’s ${b('empty')}.`, () => { S.color('dim', x); if (y) S.color('a', y); });
        if (y) S.beat([13, 14], 'Push', `So the ${b(V[y])} takes its place in the heap.`, push(y)); else S.beat(13, 'Anything left?', `No, so nothing new goes into the heap.`, null, .5);
      }
      S.step(); S.beat([8, 15], 'Return', `The heap is empty, so we’re done. The answer begins behind the dummy, at the first ${b(1)}. 🎉`, () => { S.hide(); S.flag('ha0', 'the answer'); });
    } },

  // ---------- Reverse Nodes in k-Group ----------
  'lc-25': { said: { 0: [['cur', '', '3'], ['grp', '', '2']], 1: [['head', '1', '3']], 2: [['cur', '', '5'], ['grp', '', '2']], 3: [['head', '3', '5']] }, cam: [-2.75, 4.85], high: 1.9, tilt: .1, pad: 74, head: 6, room: 285, air: .1, pins: { temp: up('vi'), head: down('hi'), cur: down('lo') },
    set(S) { S.shelf('wait', -2.45, -1.05); S.shelf('list', -.52, 4.7); S.row(['n1', 'n2', 'n3', 'n4', 'n5'], 0, 0, { gap: .95 }); S.row(['w1', 'w3'], -1.75, 0, { link: 0, o: 0, w: 1.02, h: .5, c: 'b', labels: ['1, 2', '3, 4'] }); S.mark('wait', 'waiting', -1.75); S.tray(`${c('k')} ${b(2)}`); },
    run(S) {
      const n = v => `n${v}`, X = i => i * .95, pile = [], tray = g => S.tray(`${c('grp')} ${b(g)} <span>${c('k')} ${b(2)}</span>`);
      const count = (x, y, z) => {
        S.step(); S.beat([1, 2], 'Start', `${c('head')} is the ${b(x)}. ${c('cur')} begins there, too, and nobody is counted yet.`, () => { S.pin({ head: n(x), cur: n(x) }); tray(0); });
        S.beat([3, 4, 5], 'Count', z ? `${c('cur')} takes two steps, so it has counted the ${b(x)} and the ${b(y)}.` : `${c('cur')} takes one step. Then it’s ${b('None')}, because the list is over.`, z ? [() => { S.pin({ cur: n(y) }); S.color('a', n(x)); tray(1); }, () => { S.pin({ cur: n(z) }); S.color('a', n(y)); tray(2); }] : [() => { S.hide('cur'); S.color('a', n(x)); tray(1); }]);
        S.step(); if (!z) { S.beat(6, 'Full group?', `${b('No')}, 1 isn’t 2.`, S.sum([[null, 'now', 1], '<', 2], { bad: 0 }), .7); S.beat(15, 'Return', `So the ${b(x)} stays as it is. This call gives it back.`, () => { S.color('done', n(x)); }); return; }
        S.beat(6, 'Full group?', `${b('Yes')}, there are 2 nodes.`, S.sum([[null, 'now', 2], '==', 2]), .7);
        S.beat(7, 'The rest first', `This group ${b('waits')}. The function calls itself for the rest, from the ${b(z)} on.`, () => { const w = `w${x}`; S.pile(w, -1.75, pile.length); S.show(w); pile.push(w); S.hide(); S.color('b', n(x), n(y)); });
      };
      const turn = (x, cur, next, first) => {
        S.step(); if (first) S.beat(7, 'Back again', `The rest is finished, and ${c('cur')} is its front: the ${b(cur)}. Now it’s the turn of the group ${b(`${x}, ${next}`)}.`, () => { S.hide(); S.show(pile.at(-1), 0); S.lift(pile.pop(), .6); S.pin({ head: n(x), cur: n(cur) }); S.color('now', n(x), n(next)); tray(2); });
        S.beat([8, 9], 'Save', `${c('temp')} remembers the ${b(next)}, so we can’t lose it.`, () => S.pin({ temp: n(next) }));
        S.beat(10, `Turn the ${x}`, first ? `The ${b(x)} points to the ${b(cur)}. So it’s already tied to the finished rest.` : `The ${b(x)} points back to the ${b(cur)}.`, () => S.to[n(x)] = n(cur), 1.2);
        S.beat([11, 12, 13], 'Step', `${c('cur')} steps to the ${b(x)}, and ${c('head')} to the ${b(next)}. ${first ? 'One node is left in this group.' : 'The group is done.'}`, () => { S.hide('temp'); S.pin({ cur: n(x), head: n(next) }); tray(first ? 1 : 0); });
      };
      const back = (x, y, i, all) => {
        S.step(); S.beat(14, 'Set head', `${c('cur')} stands on the ${b(y)}, the new front of this group. So ${c('head')} goes there, too.`, () => S.pin({ head: n(y) }));
        S.beat(15, 'Return', all ? `Put the blocks in the order of the arrows: ${b('2, 1, 4, 3, 5')}. 🎉` : `Put the blocks in the order of the arrows. This call gives the ${b(y)} back.`, () => { S.hide(); S.forget(); S.hop(n(x)); S.move(n(y), X(i)); S.move(n(x), X(i + 1)); S.color('done', n(x), n(y)); if (all) { S.tray(''); S.flag(n(y), 'the answer'); } }, 1.2);
      };
      count(1, 2, 3); count(3, 4, 5); count(5); turn(3, 5, 4, 1); turn(4, 3, 5); back(3, 4, 2); turn(1, 4, 2, 1); turn(2, 1, 3); back(1, 2, 0, 1);
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
