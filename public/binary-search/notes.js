// Handwritten notes. id: [code line to underline (from 0), figure caption, line to remember, emoji, the scribe's aside]
const NOTES = {
  'first-true': [13, 'The array, and the answers so far', 'low = mid needs the + 1, or it never ends', '🚪', 'Knocked on the middle door first. Saved half the corridor.'],
  'minimize-max': [14, 'The pieces, packed under the cap', 'guess the answer, then check it', '📦', 'The donkey asks: what is the smallest heaviest bag?'],
  'maximize-min': [13, 'The baskets, and the gaps between them', 'largest smallest = last true', '🧲', 'Keep the two cooks as far apart as possible. Trust me.'],
  'kth-count': [15, 'The staircase that counts', 'don’t list them, count how many fit under the limit', '🪜', 'Counted the stairs, not the stones.'],
  'slope': [4, 'The hills, and the way up', 'walk uphill and you can’t miss a peak', '⛰️', 'Lost in the fog? Go up. The monastery has a bell.'],
  'parity': [6, 'The pairs, and the one without a partner', 'pairs start even until the loner comes', '👯', 'One sandal is missing. After it, no pair matches.'],
  'duplicates': [9, 'The rotated array, with its twins', 'can’t tell? drop just one', '🌀', 'The twins at the gate look the same. I send one home.'],
  'window': [4, 'The block of k neighbors', 'search for the left edge, not the element', '🪟', 'I don’t need the closest friend. I need the closest k.'],
  'partition': [8, 'Two arrays and one cut', 'choose cut_a, and cut_b comes for free', '✂️', 'One cut through two loaves. Nobody got less.'],
  'prefix': [15, 'The planks, and the dart', 'running totals are a free sorted array', '🎯', 'Aimed at the small plank. Hit the big one, as predicted.'],
  'patience': [13, 'The smallest tails so far', 'a smaller tail is always better', '🃏', 'Patience, they said. I had only thirteen piles.'],
  'dp-lookup': [13, 'The jobs, sorted by when they end', 'skip it, or take it + the best before it', '🗓️', 'Two weddings and one bell. Binary search the calendar.'],
  'graph-check': [23, 'The pool at water level t', 'fix the worst step, and a hard path becomes a maze', '🌊', 'Waited for the water to rise. My feet found out first.'],
  'real-numbers': [17, 'The fractions below the guess', 'decimals: low = mid, never mid + 1', '📏', 'Half of a half of a half. The cheese is nearly gone.'],
  'guess-average': [4, 'The numbers, with the guess taken off each', 'subtract the guess and ask: is there a sum ≥ 0?', '⚖️', 'On average, I am a cheerful scribe.'],
};
if (typeof module !== 'undefined') module.exports = { NOTES };
