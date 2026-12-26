// Handwritten notes. id: [code line to underline (from 0), figure caption, line to remember, emoji, the scribe's aside, and maybe a figure to circle: { at: step, in: selector, on: which of them, say }]
const NOTES = {
  'count-at-every-door': [6, 'One path for each word, and a number at every door', 'count while you walk in', '🚪', 'I counted the monks at the door today. One came in twice, for the soup.'],
  'stop-at-the-first-flag': [14, 'The short words, with a ring where each one ends', 'the first flag is the shortest', '🚩', 'I put a flag into my cheese. Now everybody finds it first.'],
  'send-the-difference': [5, 'Two words, and the sum at every node', 'don’t count again, send the change', '💰', 'The abbot owes me 3. Now he says it’s 1. I’ve sent him the difference.'],
  'keep-the-best-three': [7, 'Five products, and the way to them', 'sort first, then the first three stay', '🔎', 'My three favorite words: bread, bed, and bell. In that order.'],
  'write-it-backward': [4, 'The words, from the last letter to the first', 'endings? Turn the word around', '🔙', 'Wrote a whole page backward. Brother Otto says it’s better that way.'],
  'glue-end-to-front': [5, 'One line for every ending', 'ending, hash, whole word', '🪄', 'The glue is made of flour and water. The mice have read this page, too.'],
  'two-letters-in-one': [4, 'Every circle is a pair: front and back', 'any condition can be a letter', '👫', 'Brother Hugo reads from the left, I from the right. We bump heads in the middle.'],
  'a-name-is-a-letter': [4, 'The folders, as they are on a computer', 'cut at the slash, not at the letter', '📁', 'What’s a computer? I’ve only drawn what I was told.'],
  'write-down-the-shape': [12, 'The folders, with a fingerprint below each one', 'same text, same content', '🧬', 'The fingerprint in the corner is mine. It’s from the jam.'],
  'carry-your-mistakes': [16, 'Three words, and how many mistakes are left', 'go everywhere, but pay for it', '🎭', 'I’m allowed one mistake per page. This is my secomd.'],
  'the-rest-is-a-mirror': [7, 'The words backward, each with its name', 'match the outside, mirror the inside', '🪞', 'Brother Otto is the same from both sides. As a word, I mean.'],
  'newest-letter-first': [12, 'The stream, and the words from back to front', 'start from now, and look back', '📡', 'Letters arrive here once a month. By donkey. I have time to check them.'],
  'one-walk-all-words': [18, 'The string, and all the words', 'one finger, one walk, all words', '🧵', 'I cut a page into words once. The abbot wanted it back in one piece.'],
  'saw-off-the-branch': [22, 'The grid, and the words we still look for', 'found it? Cut it off', '🪚', 'Sawed off the branch I was sitting on. So now I check that twice.'],
  'opposites-attract': [11, 'Four numbers, written with 0 and 1', 'always try the other way', '🧲', 'I get up early, and Brother Anselm goes to bed late. We share one bed.'],
  'answer-in-another-order': [19, 'The questions, and the numbers that may come in', 'sort the questions, then only add', '⏳', 'I answer the easy letters first. The one from the bishop is from 1204.'],
  'take-the-whole-side': [9, 'The numbers, and how many are on each side', 'surely smaller? Take them all', '🧮', '“Take the whole side,” I said, and I meant the bacon.'],
  'come-in-go-out': [29, 'The family above, and its trie below', 'whoever leaves takes the number along', '👪', 'Our door has a sign: come in, go out, and please close it.'],
  'a-set-is-a-flat-trie': [3, 'The two arrays, and what we look for', 'only “does it exist?” A set will do', '🧺', 'All my words are in one basket. The cat sleeps on top of them.'],
  'the-trie-of-all-numbers': [4, 'Nine branches, and how many numbers each one has', 'count the branch, then jump or go in', '🔢', 'I wanted to draw all the numbers. The abbot counted our parchment and said no.'],
};
if (typeof module !== 'undefined') module.exports = { NOTES };
