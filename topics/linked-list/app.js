{
const $ = s => document.querySelector('#app ' + s);
// ---------- the tunnel game (stand k rooms from the end, without knowing the length) ----------
const ROOMS = 10, rand = n => Math.floor(Math.random() * n);
let game;
// dog and you are rooms counted from 0. The dog is out of the tunnel when dog === len, and then you must be in room len − k.
function newGame() { game = { k: 2 + rand(3), len: 7 + rand(4), dog: 0, you: 0, over: false }; }
function step(both) {
  const g = game; if (g.over) return;
  g.dog++; if (both) g.you++;
  if (g.dog === g.len) g.over = g.you === g.len - g.k ? 'win' : 'lost';
  drawGame();
}
function drawGame() {
  const { k, len, dog, you, over } = game, goal = len - k, off = goal - you, was = document.activeElement, rooms = n => `${n} room${n === 1 ? '' : 's'}`;
  $('.tunnel').innerHTML = Array.from({ length: ROOMS }, (_, i) => { const out = over && i >= len, seen = over ? !out : i <= dog;
    return `<div class="room ${out ? 'gone' : seen ? '' : 'dark'} ${over && i === goal ? 'gold' : ''}"><span>${i === dog && !over ? '🐕' : over && i === goal && i !== you ? '💎' : ''}</span><span>${i === you ? '🧑' : ''}</span><b>${over && !out ? len - i : ''}</b></div>`; }).join('');
  $('#say').innerHTML = over === 'win' ? `<b>Woof! The tunnel had ${len} rooms, and you’re on the diamond! 💎🎉</b> The dog went ${k} rooms ahead, and then you kept the distance. That works for any length.`
    : over ? `<b>Woof! The tunnel ends after ${len} rooms, and you’re ${rooms(Math.abs(off))} too ${off > 0 ? 'far back' : 'far ahead'}.</b> How far ahead should the dog be when it runs out at the end?`
    : dog ? `The dog is <b>${dog === you ? 'right next to you' : rooms(dog - you) + ' ahead'}</b>. It’s dark, and nobody knows how long the tunnel is.` : 'You’re both in the first room. Who walks?';
  $('#dog').disabled = $('#both').disabled = !!over; $('#again').classList.toggle('main', !!over);
  if (was?.disabled) $('#again').focus();
}

BOOK({
  slug: 'linked-list', key: 'll-tricks', of: 'the linked list', title: 'Don’t let go of the next one', farewell: 'I followed every arrow, and they all led to bed.',
  intro: `You and your dog are in a dark tunnel. A diamond lies in the <b id="goal"></b>. The dog barks when it runs out at the far end, and right then you must be standing on the diamond. <b>There’s no way back.</b>`,
  table: '<div class="table"><div class="tunnel"></div></div>',
  buttons: `<button id="dog" style="background:var(--hi)">Only the dog 🐕</button><button id="both" style="background:var(--lo)">Both walk 🧑🐕</button>`,
  warmup: 'Warm up with the eleven classics 🔥',
  recipe: [['What do you hold on to?', 'hold'], ['Which arrows change?', 'arrows'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Losing the rest', 'If you change `node.next` before saving the old one, everything behind it is gone. Save first, then turn.'],
    ['`None` has no `next`', 'Before you write `a.next.next`, check `a` **and** `a.next`. Then try a list with 0, 1 and 2 nodes.'],
    ['The accidental loop', 'After moving nodes around, the last one may still have its old arrow. Set it to `None`.'],
    ['Comparing values', 'Two nodes can both hold a 5. To ask if it’s the **same node**, write `a is b`.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.len) game = d; else newGame(); },
  play() {
    const draw = () => { $('#goal').textContent = `${['', '', 'second', 'third', 'fourth'][game.k]} room from the end`; drawGame(); };
    $('#dog').onclick = () => step(false); $('#both').onclick = () => step(true); $('#again').onclick = () => { newGame(); draw(); }; draw();
  },
});
}
