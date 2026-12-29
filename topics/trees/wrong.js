// The wrong ways: a mistake that sounds right, and what it costs. stories.js has the pictures, with the id lc-…/wrong.
// at: the step of the better way where the question comes up, and `ask`: the question. bug: the lines with the mistake. moved: 1 if this line only stands in another place.
// test: the example, gives: what the wrong code returns, right: the right answer. easy: an example where nobody notices the mistake. practice/wrongways.py runs both codes.
// steps: [headline, text]. ran and said: the lines that ran and the values, like in heads.js. The last steps go back, so no code runs there.
const WRONG = {
98: { at: 4, ask: 'What if we only ask the parent?', small: 'Then this tree looks fine',
  code: `def isValidBST(root):
    def is_valid(node, low, high):
        if not node:
            return True
        if not low < node.val < high:
            return False
        return (is_valid(node.left, -inf, node.val)
                and is_valid(node.right, node.val, inf))
    return is_valid(root, -inf, inf)`, bug: [6, 7], test: 'isValidBST([5, 2, 8, null, null, 4, 9])', gives: 'True', right: 'False', easy: ['isValidBST([5, 1, 4, null, null, 3, 6])', 'False'],
  two: ['is_valid(node.left, -inf, node.val)\nis_valid(node.right, node.val, inf)', 'is_valid(node.left, low, node.val)\nis_valid(node.right, node.val, high)'],
  idea: ['Many people think: “Left is smaller, and right is larger. So I compare every node with its **parent**.”', 'This code does that. It passes only the parent’s value on, and **forgets the older limit**.'],
  head: 'Which nodes count?', better: 'It remembers both limits',
  tip: 'Does this rule only count for **neighbors**, or for everything below?',
  why: ['In a search tree, **everything** on the right side of the 5 must be larger than 5. Not only its child.', 'So a node must fit **all** the nodes above it, and not only its parent.', 'Two numbers are enough for that: `low` and `high`. Every step changes one of them and **keeps the other**.'],
  spot: 'Use a tree with **three rows**, and put the wrong number at the bottom. In a tree with two rows, every parent is the root, so nobody sees the mistake.',
  steps: [['The root may be anything', 'So far, everything is the same as in the better way.'], ['The first three fit', 'Here, the parent is enough. So the mistake does nothing.'], ['The 5 is forgotten', 'The 4 is smaller than its parent, the 8. The code doesn’t ask more.'], ['The 9 fits too', 'It’s larger than its parent, the 8.'], ['Wrong answer: True', 'Every node fits its **parent**. But it isn’t a search tree.'], ['The 4 stands on the wrong side', 'We went **right** at the 5. So the 4 should be larger than 5.'], ['Pass both limits on', 'Going left changes only the upper limit. The lower limit, the 5, **stays**.']],
  ran: ['8,1|', '2,4,6,7,1|', '6,1,2,4|', '7,1,2,4|', '6,7|', '|', '|'],
  said: [[['node', '', '5'], ['low', '', '−inf'], ['high', '', 'inf']], [['node', '5', '8'], ['low', '−inf', '5']], [['node', '8', '4'], ['low', '5', '−inf'], ['high', 'inf', '8']], [['node', '4', '9'], ['low', '−inf', '8'], ['high', '8', 'inf']], [['isValidBST', '↩', 'True']], [], []] },
};
