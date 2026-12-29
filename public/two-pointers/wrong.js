// The wrong ways: a mistake that sounds right, and what it costs. The picture is a story like in stories.js, with the id lc-…/wrong.
// at: the step of the better way where the question comes up, and `ask`: the question. bug: the line with the mistake.
// steps: [headline, text]. ran and said: the lines that ran and the values, like in heads.js. The last steps go back, so no code runs there.
const WRONG = {
11: { at: 1, ask: 'What if the taller wall moves?', small: 'It sounds fine, but it loses the answer',
  code: `def maxArea(height):
    left, right = 0, len(height) - 1
    best = 0
    while left < right:
        water_level = min(height[left], height[right])
        width = right - left
        best = max(best, water_level * width)
        if height[left] > height[right]:
            left += 1  # the taller one is done?
        else:
            right -= 1
    return best`, bug: 7,
  idea: ['Many people try this first: “The taller wall is wasted here. So let’s move the **taller** one, and look for a better pair.”', 'In the code, only **one character** is different: `>` instead of `<`.', 'The best pair holds **24**. Will this code find it?'],
  tip: 'Before you move a pointer, ask: **which pairs do I give up**?',
  why: ['When a wall goes, all its other pairs go too. So only a wall that can’t win anymore may go.', 'The **shorter** wall can’t win anymore. The water never gets higher than this wall, and every other pair with it is narrower.', 'The **taller** wall still can. With a taller partner, the water gets higher.'],
  spot: 'This works for every two-pointer problem. Point at the thing you throw away, and say why it can’t be part of the answer. If you can’t say why, it’s a guess.',
  steps: [['Start with the outer walls', 'So far, everything is the same as in the better way.'], ['The taller wall moves', 'The 7 is taller than the 1, so this code moves `right`. **Remember the 7.**'], ['The water stays low', 'The pair got narrower, but the water didn’t get any higher.'], ['The same three more times', 'The 1 is always the shorter wall. So it never moves, and the water is never higher than 1.'], ['Wrong answer: 5', 'The code found 5, but the best pair holds **24**. Where did we lose it?'], ['Here we lost the 24', 'The very first move threw away the 7. The best pair needs it.'], ['Why the shorter wall may go', 'The 1 already had its best pair. When it goes, we lose nothing.']],
  ran: ['1,2|', '4,5,6,7,10|3', '4,5,6,7,10|3', '4,5,6,7,10|3', '11|3', '|', '|'],
  said: [[['left', '', '0'], ['right', '', '5'], ['best', '', '0']], [['right', '5', '4'], ['best', '0', '5'], ['water_level', '', '1'], ['width', '', '5']], [['right', '4', '3'], ['width', '5', '4']], [['right', '3', '0'], ['width', '4', '1']], [['maxArea', '↩', '5']], [], []],
  story: { cam: [-.45, 5.6], high: 2.55, tilt: .05, slim: 1, pad: 86, head: 14, room: 270, pins: { left: ['down', 'lo'], right: ['down', 'hi'] },
    set(S) { const H = this.H = [1, 6, 2, 5, 4, 7]; S.shelf('height', -.5, 5.6); H.forEach((h, i) => S.row([`h${i}`], i, 0, { link: 0, w: .4, h: h * .3, labels: [h] })); S.row(['water'], 2.5, 0, { link: 0, o: 0, w: 4.6, h: .3, c: 'water', labels: [''] }); S.now.block.h5.over = 1; S.tray('<code>best</code> <b>0</b>'); },
    run(S) {
      const { H } = this, c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`; let l = 0, r = 5, best = 0, gone = [];
      const look = (o = {}) => { H.forEach((_, i) => { S.color(gone.includes(i) ? 'dim' : i === l ? 'a' : i === r ? 'b' : '', `h${i}`); }); for (const k in o) S.color(k, ...o[k].map(i => `h${i}`)); S.pin({ left: `h${l}`, right: `h${r}` }); };
      const low = () => Math.min(H[l], H[r]), area = () => low() * (r - l), tray = more => S.tray(`${more ? `<span>${low()} × ${r - l} = ${b(area())}</span> ` : ''}<span>${c('best')} ${b(best)}</span>`);
      // The water goes from wall to wall, as high as the lower one. The right wall stands in front of it.
      const fill = () => { H.forEach((_, i) => { delete S.now.block[`h${i}`].over; }); S.now.block[`h${r}`].over = 1; S.move('water', (l + r) / 2, 0); S.size('water', r - l - .4, low() * .3); S.show('water'); }, dry = () => S.show('water', 0);
      const times = (j, o) => S.sum([['h0', 'a'], '×', j, '=', j], o), drop = () => { dry(); gone.push(r--); look(); tray(); };
      S.step(); S.beat([1, 2], 'Start', `We begin with the two ${b('outer walls')}, just like in the better way.`, () => look());
      S.step(); S.beat([3, 4, 5], 'Fill it', `The water gets as high as the ${b('lower wall')}: 1. The walls are 5 apart, so that’s 1 × 5 = ${b(5)}.`, [() => { fill(); tray(1); }, ...times(5)]);
      S.beat(6, 'Best?', `That’s ${b('more')} than 0, so it’s the new best.`, S.sum([[null, 'now', 5], '>', 0], { bad: 1, then: () => { best = 5; tray(1); } }), .7);
      S.beat([7, 10], 'Move right', `Here’s the mistake: the 7 is ${b('taller')}, so this code moves ${c('right')}. The 7 is gone now.`, [...S.sum([['h0', 'a'], '<', ['h5', 'b']], { bad: 1 }), () => S.color('bad', 'h5'), drop]);
      S.step(); S.beat([3, 4, 5, 6], 'Fill it', `The 1 is still there, so the water is still ${b('only 1 high')}. That’s 1 × 4 = ${b(4)}, and the best stays 5.`, [() => { fill(); tray(1); }, ...times(4)]);
      S.beat([7, 10], 'Move right', `The 4 is taller than the 1, so ${c('right')} moves ${b('again')}.`, [...S.sum([['h0', 'a'], '<', ['h4', 'b']], { bad: 1 }), drop]);
      S.step(); for (const say of [`1 × 3 = ${b(3)}. The 5 is taller than the 1, so it has to go.`, `1 × 2 = ${b(2)}. The 2 is taller than the 1, so it has to go too.`, `1 × 1 = ${b(1)}. And even the ${b('6')} has to go. Now the pointers meet.`]) S.beat([3, 4, 5, 6, 7, 10], `Water ${r}`, say, [() => { fill(); tray(1); }, ...times(r, { quick: 1 }), drop]);
      S.step(); S.beat(11, 'Return', `The code returns ${b(5)}. But the best pair holds ${b(24)}. There was ${b('no error')}, just a wrong number. 💥`, S.sum([[null, 'bad', 5], '≠', [null, 'done', 24]], { first: () => { S.hide(); H.forEach((_, i) => S.color('dim', `h${i}`)); S.tray(`<span>returned ${b(5)}</span> <span>right answer ${b(24)}</span>`); } }));
      S.step(); S.beat([], 'Rewind', `Let’s go back to the ${b('first move')}. We had the 1 and the 7, and the code threw away the 7.`, () => { l = 0; r = 5; gone = []; look(); fill(); });
      S.beat([], 'Its best pair', `But the 7 also has other partners. With the ${b('6')}, it holds 6 × 4 = ${b(24)}. That’s the answer!`, [() => { l = 1; dry(); look({ a: [1] }); }, () => { look({ done: [1, 5] }); fill(); }, ...S.sum([['h1', 'done'], '×', 4, '=', [null, 'done', 24]])]);
      S.beat([], 'Lost', `When the 7 goes, this pair goes with it. So ${b('one move')} was enough to lose the answer.`, [() => S.color('bad', 'h5'), () => { dry(); l = 0; r = 4; gone = [5]; look(); }]);
      S.step(); S.beat([], 'The 1 and the 7', `What if the ${b(1)} goes? It holds 5 now. That’s its ${b('widest')} pair.`, [() => { l = 0; r = 5; gone = []; look(); fill(); S.tray(`the best pair of the 1: ${b(5)}`); }, ...times(5)]);
      S.beat([], 'All its pairs', `We’ve just seen its other pairs: they hold 4, 3, 2 and 1. ${b('None')} of them is better than 5.`, [4, 3, 2, 1].flatMap(k => [() => { r = k; look(); fill(); }, ...times(k, { quick: 1 })]));
      S.beat([], 'Safe', `So the 1 can go, and we lose ${b('nothing')}. Now look at the next pair: the 6 and the 7. There’s the ${b(24)}! 🎉`, [() => { dry(); l = 0; r = 5; look(); }, () => { gone = [0]; l = 1; look(); }, () => { look({ done: [1, 5] }); fill(); }]);
    } } },
};
for (const n in WRONG) { STORIES[`lc-${n}/wrong`] = WRONG[n].story; }
