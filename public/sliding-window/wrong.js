// The wrong ways: a mistake that sounds right, and what it costs. stories.js has the pictures, with the id lc-…/wrong.
// at: the step of the better way where the question comes up, and `ask`: the question. bug: the lines with the mistake. moved: 1 if this line only stands in another place.
// test: the example, gives: what the wrong code returns, right: the right answer. easy: an example where nobody notices the mistake. practice/wrongways.py runs both codes.
// steps: [headline, text]. ran and said: the lines that ran and the values, like in heads.js. The last steps go back, so no code runs there.
const WRONG = {
3: { at: 4, ask: 'What if only one letter goes out?', small: 'Sometimes that’s not enough',
  code: `def lengthOfLongestSubstring(s):
    inside, left, best = set(), 0, 0
    for right, letter in enumerate(s):
        if letter in inside:
            inside.remove(s[left])
            left += 1
        inside.add(letter)
        best = max(best, right - left + 1)
    return best`, bug: 3, test: 'lengthOfLongestSubstring("abcbd")', gives: '4', right: '3', easy: ['lengthOfLongestSubstring("abcabcbb")', '3'],
  eg: [[['s', '"abcbd"']], '3', 'The longest pieces are “abc” and “cbd”. The piece “bcbd” has the b twice.'],
  idea: ['Many people think: “One letter is there twice. So **one letter** has to go out.”', 'In the code, only **one word** is different: `if` instead of `while`.'],
  head: 'How many letters have to go?', better: 'It asks again, until the place is free',
  tip: 'Is doing it **once** always enough?',
  why: ['Before the new letter goes in, its place must be **free**.', 'The other copy can stand anywhere in the window. **Every letter up to it** has to go, and that can be more than one.', '`if` asks once. `while` asks **again**, until the place is really free.'],
  spot: 'Try a repeat in the **middle** of the window. In `abca`, the other a is the first letter, so one is enough. In `abcb`, it isn’t.',
  steps: [['The window is empty', 'So far, everything is the same as in the better way.'], ['Three new letters', 'There’s no repeat yet, so the mistake does nothing.'], ['Only the a goes out', 'The b is the problem, but the **a** goes out. Then the second b comes in anyway.'], ['A “best” that isn’t allowed', 'The window has 4 letters, but in the set only 3 places are taken. The b is there **twice**.'], ['Wrong answer: 4', 'The code counted a piece with two b’s. The longest real piece has **3** letters.'], ['One wasn’t enough', 'The other b stands behind the a. So **two** letters have to go.'], ['Now every letter is there once', 'The window is “cbd”. It has 3 letters, and 3 places are taken.']],
  ran: ['1|', '2,3,6,7|', '2,3,4,5,6,7|', '2,3,6,7|', '8|2', '|', '|'],
  said: [[['left', '', '0'], ['best', '', '0']], [['right', '', '2'], ['letter', '', 'c'], ['best', '0', '3']], [['left', '0', '1'], ['right', '2', '3'], ['letter', 'c', 'b']], [['right', '3', '4'], ['letter', 'b', 'd'], ['best', '3', '4']], [['lengthOfLongestSubstring', '↩', '4']], [], []] },
};
