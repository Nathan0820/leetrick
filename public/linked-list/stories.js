// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js.
// said: “What changed” for steps with more than one round of a loop. The recorded one stops after the first round.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, down = v => ['down', v], up = v => ['up', v], put = s => `put ${s}`;
  return {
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
  'lc-2': { cam: [-.35, 8.6], phone: { cam: [-1.35, 3.35] }, tilt: .07, slim: 1, pad: 46, pins: { l1: down('lo'), l2: down('hi'), tail: down('vi') },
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

  // ---------- LRU Cache ----------
  'lc-146': { cam: [-.35, 4.35], tilt: .14, lows: 1, below: .4, air: .5, pad: 40, head: 20, pins: { oldest: up('f') },
    set(S) { S.shelf('list', -.55, 4.55); S.row(['old'], 0, 0, { c: 'dummy', o: 0 }); S.row(['k1', 'k2', 'k3'], 1, 0, { link: 0, o: 0, labels: ['1 A', '2 B', '3 C'] }); S.row(['new'], 1, 0, { c: 'dummy', o: 0 }); S.tray(`${c('nodes')} ${b('empty')}`); },
    run(S) {
      let keys = [], out = []; const order = [], tray = () => S.tray(`${c('nodes')} ${keys.length ? keys.map(b).join(' ') : b('empty')}${out.length ? ` · answers ${out.map(b).join(' ')}` : ''}`), ab = { k1: 'A', k2: 'B', k3: 'C' };
      // Puts every block at its place, and sets the arrows of the ones named.
      const tidy = () => ['old', ...order, 'new'].forEach((id, x) => S.move(id, x, 0, 0)), tie = (x, y) => { S.to[x] = y; S.low[y] = x; }, last = () => order.at(-1) || 'old';
      const add = id => { tie(last(), id); tie(id, 'new'); order.push(id); tidy(); S.forget(); }, remove = id => { const i = order.indexOf(id), x = order[i - 1] || 'old', y = order[i + 1] || 'new'; tie(x, y); order.splice(i, 1); S.lift(id, .95); };
      S.step(); S.beat([2, 3], 'Two ends', `The dictionary ${c('nodes')} is empty. The list has two dummies: ${b('old')} on the left, and ${b('new')} on the right.`, () => { S.show('old'); S.show('new'); });
      S.beat([4, 5], 'Tie them', `Every node has ${b('two arrows')}: ${c('next')} above, and ${c('prev')} below in red.`, () => tie('old', 'new'));
      const putting = (id, n) => { S.step(); S.beat(24, 'Make a node', `${b(put(n))}: make a node for ${ab[id]}, and write it into the dictionary.`, () => { S.uncolor('k1', 'k2', 'k3'); S.move('new', order.length + 2); S.move(id, order.length + 1, 0, .95); S.show(id); S.color('now', id); keys.push(n); tray(); });
        S.beat(25, 'Add it', `It’s the newest one, so it goes ${b('just before “new”')}. Four arrows change.`, () => add(id), 1.2); };
      const getting = (id, n, bye = '') => { S.step(); S.beat(17, 'Look it up', `${b(`get ${n}`)}: the dictionary leads straight to ${b(ab[id])}. No searching!`, () => { S.uncolor('k1', 'k2', 'k3'); S.color('done', id); S.lift(id); });
        S.beat([7, 8], 'Take it out', `Its two neighbors now point ${b('to each other')}. The list closes behind it.`, () => remove(id), 1.2);
        S.beat([10, 11, 12, 13], 'Add it again', `It was just used, so it’s the ${b('newest')} one now. The answer is ${b(ab[id])}.${bye}`, () => { add(id); out.push(ab[id]); tray(); }, 1.3); };
      putting('k1', 1); putting('k2', 2); getting('k1', 1); putting('k3', 3);
      S.step(); S.beat(26, 'Too many?', `There are 3 entries, but only room for ${b(2)}.`, S.sum([[null, 'now', 3], '>', 2], { bad: 0 }), .7); S.beat(27, 'Find the oldest', `The oldest one always stands right behind ${b('old')}. So it’s entry ${b(2)}.`, () => { S.uncolor('k3'); S.pin({ oldest: 'k2' }); S.color('bad', 'k2'); });
      S.step(); S.beat(28, 'Take it out', `Its two neighbors point ${b('to each other')}.`, () => { S.hide(); remove('k2'); }, 1.2); S.beat(29, 'Forget it', `Delete it from the dictionary, too. Now there are 2 entries again.`, () => { S.hide(); S.show('k2', 0); keys = [1, 3]; tray(); tidy(); S.forget(); });
      S.step(); S.beat(15, 'Look it up', `${b('get 2')}: the dictionary doesn’t know it anymore.`); S.beat(16, 'Return −1', `So the answer is ${b('−1')}.`, () => { out.push('−1'); tray(); });
      getting('k3', 3, ' 🎉');
    } },

  // ---------- Merge k Sorted Lists ----------
  'lc-23': { phone: { head: 24, pins: { first: down('lo'), second: up('hi'), tail: down('vi') } }, cam: [-.35, 8.55], tilt: .08, slim: 1, pad: 84, head: 16, pins: { first: down('lo'), second: down('hi'), tail: down('vi') },
    set(S) { S.shelf('up', -.5, 8.75, 1.9); S.shelf('low', -.5, 8.75); [['n1', 'n5'], ['n2', 'n6'], ['n3', 'n4'], ['n0', 'n7']].forEach((l, i) => S.row(l, [0, 2.3, 4.9, 7.2][i], 1.9)); },
    run(S) {
      const n = v => `n${v}`; let at = .15, tail = null;
      S.step(); S.beat(11, 'Four lists', `Four short lists, and each one is sorted.`); S.beat([14, 15], 'Make pairs', `Merge them in pairs: the two ${b('blue')} ones first, and then the two ${b('pink')} ones.`, () => { S.color('a', 'n1', 'n5', 'n2', 'n6'); S.color('b', 'n3', 'n4', 'n0', 'n7'); });
      // Hangs a block on the end, and moves it to the other shelf.
      const take = (v, s = 0) => { const from = tail, x = at++; tail = v; return [() => { if (from !== null) S.to[n(from)] = n(v); }, () => { S.move(n(v), x, s, 0); S.pin({ tail: n(v) }); S.color('done', n(v)); S.forget(); }]; }, vs = (x, y, o) => S.sum([[n(x), x < y ? 'now' : ''], x < y ? '<' : '>', [n(y), x < y ? '' : 'now']], o);
      S.step(); S.beat(1, 'Start', `${c('first')} and ${c('second')} stand on the first nodes of the two lists.`, () => { S.cam(-.35, 4.15); for (const x of ['n3', 'n4', 'n0', 'n7']) S.show(x, .25); S.pin({ first: 'n1', second: 'n2' }); });
      S.beat(4, 'Compare', `Is the 1 greater than the 2? No. So ${c('first')} is already the smaller one.`, vs(1, 2), .7); S.beat([6, 7], 'Take the 1', `The ${b(1)} is the beginning of the merged list. ${c('tail')} stands on it.`, take(1)); S.beat(8, 'Move first', `${c('first')} steps to the ${b(5)}.`, () => S.pin({ first: 'n5' }));
      S.step(); S.beat([4, 5], 'Swap', `The 5 is greater than the 2. So the two names ${b('swap')}, and ${c('first')} is the smaller one again.`, vs(5, 2, { then: () => S.pin({ first: 'n2', second: 'n5' }) })); S.beat([6, 7], 'Take the 2', `The 1 points to the ${b(2)}, and ${c('tail')} steps onto it.`, take(2)); S.beat(8, 'Move first', `${c('first')} steps to the ${b(6)}.`, () => S.pin({ first: 'n6' }));
      S.step(); S.beat([4, 5], 'Swap', `The 6 is greater than the 5, so they swap again.`, vs(6, 5, { then: () => S.pin({ first: 'n5', second: 'n6' }) })); S.beat([6, 7], 'Take the 5', `The 2 points to the ${b(5)}.`, take(5)); S.beat(8, 'Move first', `Behind the 5, there’s nothing. ${c('first')} is ${b('None')}, and the loop ends.`, () => S.hide('first'));
      S.step(); S.beat(9, 'Hang on the rest', `Only ${c('second')} is left. The 5 points to the ${b(6)}, and that’s the whole rest.`, [() => S.to.n5 = 'n6', () => { S.move('n6', at++, 0, 0); S.color('done', 'n6'); S.forget(); }]); S.beat(10, 'Return', `The first pair is merged: ${b('1, 2, 5, 6')}.`, () => { S.hide(); S.cam(-.35, 8.55); for (const x of ['n3', 'n4', 'n0', 'n7']) S.show(x); });
      at = 5; tail = null; S.step(); S.beat([6, 7], 'Take 0', `Now the second pair, in the same way. The ${b(0)} is the smallest one.`, [...vs(3, 0), ...take(0)]); S.beat([6, 7], 'Take 3', `3 or 7? The ${b(3)}.`, [...vs(3, 7), ...take(3)]); S.beat([6, 7], 'Take 4', `4 or 7? The ${b(4)}.`, [...vs(4, 7), ...take(4)]); S.beat(9, 'Hang on 7', `The list of the 4 is empty. So hang on the rest, the ${b(7)}.`, take(7));
      S.step(); S.beat(11, 'Two lists left', `Round 1 is over. ${b('Four')} lists have become ${b('two')}.`, () => { S.hide(); S.color('a', 'n1', 'n2', 'n5', 'n6'); S.color('b', 'n0', 'n3', 'n4', 'n7'); }); S.beat([14, 15], 'One pair', `So round 2 has only one pair.`, null, .5);
      at = .6; tail = null; S.step(); const both = (x, y) => [...take(x, 1.9), ...take(y, 1.9)], lines = [4, 5, 6, 7, 8];
      S.beat(lines, '0, 1', `Always take the smaller front: first the ${b(0)}, and then the ${b(1)}.`, both(0, 1), .8); S.beat(lines, '2, 3', `The ${b(2)} and the ${b(3)} come from different lists.`, both(2, 3), .8); S.beat(lines, '4, 5', `The ${b(4)} and the ${b(5)}.`, both(4, 5), .8); S.beat([...lines, 9], '6, 7', `The ${b(6)}, and then the rest: the ${b(7)}.`, both(6, 7), .8);
      S.step(); S.beat(16, 'Return', `One sorted list. Two rounds were enough for four lists.`, () => { S.hide(); S.flag('n0', 'the answer'); });
    } },

  // ---------- Reverse Nodes in k-Group ----------
  'lc-25': { phone: { pad: 100, head: 34 }, said: { 2: [['1.next', '2', '3'], ['2.next', '3', '1'], ['first', '', '1'], ['prev', '', '2'], ['node', '', '3']], 3: [['0.next', '1', '2'], ['before', '0', '1']], 5: [['3.next', '4', '5'], ['4.next', '5', '3'], ['first', '1', '3'], ['prev', '2', '4'], ['node', '3', '5']], 6: [['1.next', '3', '4'], ['before', '1', '3']] },
    cam: [-.35, 5.35], tilt: .16, pad: 62, rise: 26, air: .2, pins: { before: down('lo'), last: up('vi'), first: up('t'), prev: down('mid'), node: down('hi') },
    set(S) { S.shelf('list', -.52, 5.52); S.row(['D', 'n1', 'n2', 'n3', 'n4', 'n5'], 0); S.color('dummy', 'D'); },
    run(S) {
      const n = v => v ? `n${v}` : 'D';
      S.step(); S.beat(1, 'Set before', `${c('before')} always stands in front of the next group. It begins at the dummy ${b('D')}.`, () => S.pin({ before: 'D' }));
      const group = (x, y, z, B, a) => {
        S.step(); S.beat([4, 5], 'Count 2', `${c('last')} walks 2 steps from ${c('before')}. It stands on the ${b(y)}, so the group is ${b('full')}.`, [() => S.pin({ last: B }), () => S.pin({ last: n(x) }), () => { S.pin({ last: n(y) }); S.uncolor('n1', 'n2', 'n3', 'n4', 'n5'); S.color('a', n(x), n(y)); }]);
        S.step(); S.beat(8, 'Set up', `${c('first')} is the ${b(x)}. ${c('prev')} is already the ${b(z)}, the one ${b('behind')} the group.`, () => { S.pin({ first: n(x), prev: n(z), node: n(x) }); S.color('now', n(x), n(y)); });
        S.beat(12, `Turn the ${x}`, `The ${b(x)} points to ${c('prev')}. So its end is already tied to the ${b(z)}.`, () => S.to[n(x)] = n(z), 1.2); S.beat([13, 14], 'Step', `${c('prev')} and ${c('node')} step forward.`, () => S.pin({ prev: n(x), node: n(y) }));
        S.beat(12, `Turn the ${y}`, `The ${b(y)} points back to the ${b(x)}.`, () => S.to[n(y)] = n(x), 1.2); S.beat([13, 14], 'Step', `Both nodes of the group are done.`, () => S.pin({ prev: n(y), node: n(z) }));
        S.step(); S.beat(15, 'Tie the front', `${B === 'D' ? 'The dummy' : `The ${B.slice(1)}`} points to the ${b(y)}, the new front. Now put the blocks in the order of the arrows.`, [() => { S.hide('prev', 'node'); S.to[B] = n(y); }, () => { S.forget(); S.hop(n(x)); S.move(n(y), a); S.move(n(x), a + 1); S.color('done', n(x), n(y)); }], 1.2);
        S.beat(16, 'Move before', `The ${b(x)} is at the end of its group now. So ${c('before')} steps onto it.`, () => { S.hide('last', 'first'); S.pin({ before: n(x) }); });
      };
      group(1, 2, 3, 'D', 1); group(3, 4, 5, 'n1', 3);
      S.step(); S.beat([4, 5], 'Count 2', `${c('last')} takes one step to the ${b(5)}. Then the list is over.`, [() => S.pin({ last: 'n3' }), () => S.pin({ last: 'n5' }), () => S.hide('last')]);
      S.beat([6, 7], 'Return', `That isn’t a full group, so the 5 stays as it is. The answer begins behind the dummy, at the ${b(2)}.`, () => { S.hide(); S.flag('n2', 'the answer'); });
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
