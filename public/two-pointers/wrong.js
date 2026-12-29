// The wrong ways: a mistake that sounds right, and what it costs. stories.js has the pictures, with the id lc-…/wrong.
// at: the step of the better way where the question comes up, and `ask`: the question. bug: the lines with the mistake. moved: 1 if this line only stands in another place.
// test: the example, gives: what the wrong code returns, right: the right answer. easy: an example where nobody notices the mistake. practice/wrongways.py runs both codes.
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
    return best`, bug: 7, test: 'maxArea([1, 6, 2, 5, 4, 7])', gives: '5', right: '24', head: 'Which wall may go?', better: 'The same walls, but the shorter one moves',
  idea: ['Many people try this first: “The taller wall is wasted here. So let’s move the **taller** one, and look for a better pair.”', 'In the code, only **one character** is different: `>` instead of `<`.', 'The best pair holds **24**. Will this code find it?'],
  tip: 'Before you move a pointer, ask: **which pairs do I give up**?',
  why: ['When a wall goes, all its other pairs go too. So only a wall that can’t win anymore may go.', 'The **shorter** wall can’t win anymore. The water never gets higher than this wall, and every other pair with it is narrower.', 'The **taller** wall still can. With a taller partner, the water gets higher.'],
  spot: 'This works for every two-pointer problem. Point at the thing you throw away, and say why it can’t be part of the answer. If you can’t say why, it’s a guess.',
  steps: [['Start with the outer walls', 'So far, everything is the same as in the better way.'], ['The taller wall moves', 'The 7 is taller than the 1, so this code moves `right`. **Remember the 7.**'], ['The water stays low', 'The pair got narrower, but the water didn’t get any higher.'], ['The same three more times', 'The 1 is always the shorter wall. So it never moves, and the water is never higher than 1.'], ['Wrong answer: 5', 'The code found 5, but the best pair holds **24**. Where did we lose it?'], ['Here we lost the 24', 'The very first move threw away the 7. The best pair needs it.'], ['Why the shorter wall may go', 'The 1 already had its best pair. When it goes, we lose nothing.']],
  ran: ['1,2|', '4,5,6,7,10|3', '4,5,6,7,10|3', '4,5,6,7,10|3', '11|3', '|', '|'],
  said: [[['left', '', '0'], ['right', '', '5'], ['best', '', '0']], [['right', '5', '4'], ['best', '0', '5'], ['water_level', '', '1'], ['width', '', '5']], [['right', '4', '3'], ['width', '5', '4']], [['right', '3', '0'], ['width', '4', '1']], [['maxArea', '↩', '5']], [], []] },
};
