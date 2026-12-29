// The wrong ways: a mistake that sounds right, and what it costs. stories.js has the pictures, with the id lc-…/wrong.
// at: the step of the better way where the question comes up, and `ask`: the question. bug: the lines with the mistake. moved: 1 if this line only stands in another place.
// test: the example, gives: what the wrong code returns, right: the right answer. easy: an example where nobody notices the mistake. practice/wrongways.py runs both codes.
// steps: [headline, text]. ran and said: the lines that ran and the values, like in heads.js. The last steps go back, so no code runs there.
const WRONG = {
1: { at: 1, ask: 'What if we store the number first?', small: 'Then a number can find itself',
  code: `def twoSum(nums, target):
    index_of = {}
    for i, num in enumerate(nums):
        index_of[num] = i
        needed = target - num
        if needed in index_of:
            return [index_of[needed], i]`, bug: 3, moved: 1, test: 'twoSum([3, 2, 4], 6)', gives: '[0, 0]', right: '[1, 2]', easy: ['twoSum([2, 7, 11, 15], 9)', '[0, 1]'],
  eg: [[['nums', '[3, 2, 4]'], ['target', '6']], '[1, 2]', '2 + 4 = 6. The 2 is at position 1, and the 4 at position 2.'],
  two: ['index_of[num] = i\nif needed in index_of: …', 'if needed in index_of: …\nindex_of[num] = i'],
  idea: ['Many people think: “Every number has to go into the memory anyway. So let’s store it **right away**, and then look for the partner.”', 'In the code, no line is new. Only **one line moved up**.'],
  head: 'When may a number go into the memory?', better: 'It looks first, and stores later',
  tip: 'Is the thing I’m looking at **already inside**?',
  why: ['We ask: did we pass the partner **before**? So the memory may only have **older** numbers.', 'If the number is already inside when we look, it can find itself. That happens when it’s exactly **half of the target**.', '**Look first, then store.** Then everything in the memory stands at another place in the list.'],
  spot: 'Try a number that is half of the target, like the 3 for the target 6. And try it twice: `[3, 3]` with the target 6 has to give `[0, 1]`.',
  steps: [['The memory is empty', 'So far, everything is the same as in the better way.'], ['The 3 finds itself', 'The 3 needs another 3. But the only 3 in the memory is **itself**.'], ['Wrong answer: [0, 0]', 'This says: take the 3 at place 0 two times. But we may use every number only **once**.'], ['Look first, then store', 'If we look first, the 3 can’t find itself.'], ['Now it finds the real pair', 'When the 4 comes, the 2 is already in the memory. They stand at two different places.']],
  ran: ['1|', '2,3,4,5|', '6|5', '|', '|'],
  said: [[], [['i', '', '0'], ['num', '', '3'], ['needed', '', '3']], [['twoSum', '↩', '[0, 0]']], [], []] },
};
