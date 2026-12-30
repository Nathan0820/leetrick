// The must-know path: the 60 tricks that help the most in interviews, in the order in which to learn them.
// This is a judgment, not a statistic. Move anything you like: build.js checks that every trick exists, and is only here once.
// Each stage: [emoji, name, what it's about, stops]. Each stop: 'chapter/trick: why it's on the path'.
const PATH = [
  ['🧰', 'Everyday tools', 'Arrays and two pointers. These moves come back in every other stage.', [
    'two-pointers/one-pardon: A friendly start: two pointers, and one mistake is allowed.',
    'two-pointers/fill-from-back: Work from the end, and nothing gets overwritten.',
    'two-pointers/read-and-write: One pointer reads, one writes. That’s how you change an array in place.',
    'two-pointers/two-calendars: Walk through two sorted lists at once. Merging works the same way.',
    'arrays-hashing/prefix-map: The key to most questions that count subarrays.',
    'arrays-hashing/difference: Change a whole range with only two writes.',
    'arrays-hashing/three-zones: Sort three kinds in one pass. Quicksort splits its array like this, too.',
    'arrays-hashing/next-order: Hard to invent under pressure, so learn it once.',
    'arrays-hashing/swap-delete: Two structures together can do what neither of them can alone.',
    'arrays-hashing/seats: The array itself is your notebook. A classic when no extra space is allowed.']],
  ['🪟', 'Windows and piles', 'Sliding windows and stacks: each item comes in once and leaves once.', [
    'sliding-window/two-baskets: The basic window with a rule. Most others are built like it.',
    'sliding-window/count-by-end: Now you count the windows, and don’t only look for the longest.',
    'sliding-window/exactly-k: “Exactly k” is hard, but “at most k” twice is easy.',
    'stack/store-positions: Keep positions on the stack, and not only brackets.',
    'stack/save-your-place: Things inside of things: put away what you were doing.',
    'stack/wait-with-the-plus: The usual way to evaluate a formula.',
    'stack/throw-out-the-bigger: When a stack may throw things out to get a better answer.',
    'stack/count-the-kingdom: How far does each item rule? This idea solves many Hard problems.']],
  ['✂️', 'Cut it in half', 'Binary search, also where nothing looks sorted.', [
    'binary-search/first-true: One template for every boundary. No more off-by-one errors.',
    'binary-search/slope: You don’t need a sorted array, only a reason to throw one half away.',
    'binary-search/prefix: Running totals are sorted, so you can search in them.',
    'binary-search/minimize-max: Guess the answer, and test it. One of the most useful ideas here.',
    'binary-search/patience: From n² down to n log n, with a list of best endings.']],
  ['🌿', 'Follow the arrows', 'Linked lists and trees: small moves, and answers that come from below.', [
    'linked-list/dummy-in-front: One extra node, and all the special cases are gone.',
    'linked-list/pull-to-the-front: Reversing a part is the hardest thing you do with arrows.',
    'linked-list/cut-and-merge: Find the middle, cut, merge: three small tools in one problem.',
    'linked-list/weave-the-copies: A clever way to remember which copy belongs to which node.',
    'trees/return-two-answers: A node may tell its parent more than one thing.',
    'trees/who-hears-both: A few lines that answer a lot of tree questions.',
    'trees/undo-on-the-way-out: Prefix sums on a path, and clean up when you leave.',
    'trees/walk-in-all-directions: Give a tree its way up, and it’s a graph.']],
  ['🎯', 'Search and choose', 'Backtracking, tries and heaps: try things in a clever order.', [
    'backtracking/leave-no-trace: Do it, go on, undo it. The heart of backtracking.',
    'backtracking/twins-stand-in-line: The rule against duplicates that everyone gets wrong at first.',
    'backtracking/remember-the-endings: Search with a memory, and return all the solutions.',
    'tries/keep-the-best-three: Suggestions while you type, built with a trie.',
    'tries/saw-off-the-branch: A trie and backtracking work together, and dead branches go.',
    'heap/ignore-the-ghosts: You can’t change a heap in the middle, so skip what’s old.',
    'heap/invite-the-neighbors: Best first, without looking at all the pairs.',
    'heap/free-and-busy: Two heaps that hand things to each other.',
    'heap/bench-the-last-one: Take the most frequent one, but never twice in a row.']],
  ['🕸️', 'Everything is connected', 'Graphs. The hard part is mostly to see what a node is.', [
    'graphs/the-opposite-side: Two teams, two colors. A quick check for many disguises.',
    'graphs/walk-the-arrows-backward: Start at the end, and the arrows show who’s safe.',
    'graphs/name-the-islands: Do the work once, write it down, and then just look it up.',
    'graphs/the-place-isnt-enough: A node can be a place plus what you still have. It opens lots of Hard problems.',
    'graphs/the-bus-is-a-node: Choose better nodes, and a slow search gets fast.',
    'graphs/carry-the-ratio: Edges can carry numbers, and you multiply them on the way.',
    'advanced-graphs/it-only-gets-worse: Understand why Dijkstra works, and you can bend it.']],
  ['📝', 'Write it down', 'Dynamic programming: small questions, each answered only once.', [
    'dp-1/days-not-tickets: Ask the right question: what does it cost up to today?',
    'dp-1/hold-or-not: Two states next to each other. All the stock problems work like this.',
    'dp-1/order-or-no-order: Which loop comes first? It decides what you count.',
    'binary-search/dp-lookup: DP and binary search together, for jobs that pay.',
    'dp-2/the-smallest-of-three: A cell asks three neighbors. The nicest first table.',
    'dp-2/the-star-stays: Two strings and a special sign, the big brother of edit distance.',
    'dp-2/short-pieces-first: Look at both ends of a piece, and fill in the short ones first.']],
  ['🏁', 'The last mile', 'One or two strong ideas from each of the topics that are left.', [
    'intervals/plus-one-minus-one: Come in is +1, go out is −1. It counts every kind of overlap.',
    'intervals/the-furthest-end: Sort, and remember only the furthest end.',
    'greedy/swap-two-neighbors: How to find the right order, and how to prove it.',
    'greedy/once-from-each-side: Two simple walks can replace one difficult one.',
    'bits/split-them-by-one-bit: XOR at its best: one bit splits the problem in two.',
    'math/cross-out-from-the-square: The sieve: quick to write, and it saves a lot of tests.']],
].map(([emoji, name, about, stops]) => ({ emoji, name, about, stops: stops.map(s => { const [, site, id, why] = s.match(/^(.+?)\/(.+?): (.+)$/); return { site, id, why }; }) }));
const STOPS = PATH.flatMap(s => s.stops);

// Nice to have seen, but seldom asked. Everything that’s neither here nor on the path is good to know.
const RARE = {
  'arrays-hashing': 'same-key rearrange loop shares both-ends',
  'two-pointers': 'horse-race grow-outward skip-blanks run-by-run glue',
  stack: 'widest-pair jump-to-the-smaller leave-a-note',
  'sliding-window': 'around-the-corner rolling-code light-switches',
  'binary-search': 'real-numbers guess-average',
  'linked-list': 'count-then-flip peek-ahead count-the-endings list-without-nodes express-lanes',
  trees: 'three-regions jump-in-powers a-subtree-is-a-range',
  heap: 'move-the-border sweep-from-both-sides add-or-swap one-way-only play-it-backward',
  backtracking: 'a-list-per-floor fill-the-first-hole first-hit-wins two-decide-everything same-leftovers',
  tries: 'write-it-backward glue-end-to-front two-letters-in-one write-down-the-shape newest-letter-first answer-in-another-order take-the-whole-side come-in-go-out the-trie-of-all-numbers',
  graphs: 'zoom-in sort-the-boxes-too what-lies-on-top leave-a-timestamp the-round-table rewind-time count-the-rings two-suspects',
  'dp-1': 'swapped-or-not lowest-first subtract-the-last-time the-ragged-edge what-does-the-new-one-add jump-in-powers-of-two digit-by-digit',
  intervals: 'two-nails grow-until-it-closes three-are-enough start-at-an-edge ask-each-target around-the-corner only-when-you-need-it jump-over-the-paint look-from-one-side sweep-the-plane corners-cancel',
  greedy: 'only-the-cuts-count try-every-border as-long-as-it-helps only-the-climbs only-the-largest-matters what-must-pass-through collect-them-all the-middle-wins go-backward as-equal-as-possible the-first-one-decides close-the-first-gap fill-it-up one-big-beats-all-small remove-as-little-as-possible',
  'dp-2': 'at-least-one-pair count-the-columns-first lose-one-per-step share-the-first-stroke wait-for-your-friends expect-the-worst make-a-price-list-first enough-is-enough only-the-difference a-window-in-the-row-above only-the-rank-counts which-ones-and-whos-last a-column-is-one-state',
  'advanced-graphs': 'let-the-second-one-in step-back-and-forth how-far-from-each-side is-this-road-on-the-way they-meet-somewhere what-does-a-new-road-change with-you-and-without-you shared-roads-first sort-the-questions-too the-largest-comes-last primes-are-meeting-places two-are-always-enough the-overlap-is-the-node only-the-odd-ones-matter begin-in-the-middle',
  bits: 'take-it-out-of-the-brackets keep-only-whats-new when-was-it-last-here dare-the-highest-bit-first pour-it-into-the-gaps jump-over-the-ones guess-how-many-steps change-from-the-smallest-coin the-columns-have-a-rhythm all-numbers-in-a-line pass-it-on-bit-by-bit let-the-hats-choose turn-the-meaning-around what-and-and-or-share',
  math: 'walk-to-the-nearest-point always-turn-left the-diagonals-know turn-the-map unfold-the-mirrors ask-the-multiples only-the-gcd-with-k what-the-gcd-can-build count-the-fives there-is-only-one-way-back skip-whole-blocks divide-by-multiplying bars-between-the-balls only-five-candidates how-many-stories-can-they-tell too-far-then-turn',
};
// Which stop of the path is it? -1 if it isn't one.
const stopOf = (site, id) => STOPS.findIndex(s => s.id === id && s.site === site);
const isRare = (site, id) => RARE[site].split(' ').includes(id);

// Blind 75: the well-known short list of interview questions. All of them are in the NeetCode 150, too. These are the LeetCode numbers.
const BLIND = new Set([1, 3, 5, 11, 15, 19, 20, 21, 23, 33, 39, 48, 49, 53, 54, 55, 56, 57, 62, 70, 73, 76, 79, 91, 98, 100, 102, 104, 105, 121, 124, 125, 128, 133, 139, 141, 143, 152, 153, 190, 191, 198, 200, 206, 207, 208, 211, 212, 213, 217, 226, 230, 235, 238, 242, 252, 253, 261, 268, 269, 271, 295, 297, 300, 322, 323, 338, 347, 371, 417, 424, 435, 572, 647, 1143]);
// Added by build.js.
const STOP_NAMES = ["🩹 Forgive one mistake","🧳 Fill from the back","✍️ One reads, one writes","📅 Walk two lists together","🥾 Prefix sums meet a hash map","✈️ Mark only the changes","🚩 Three zones, one pass","🔄 Find, swap, reverse","🎲 Array + map, all O(1)","💺 Every number has a seat","🧺 At most k kinds","🧮 Count by the right end","➖ Exactly = at most − at most","📍 Store positions, not letters","🔖 Save your place, start fresh","➕ Wait with the plus","🗑️ Throw out the bigger one","🏰 How far does each one rule?","🚪 First true, last true","⛰️ Follow the slope","🎯 Search prefix sums","📦 Minimize the maximum","🃏 Patience sorting","🎭 Put a dummy in front","🪝 Pull it to the front","🧵 Cut in half, merge back","👯 Weave in the copies","⚖️ Return two answers","📣 Who hears both names?","🧭 Undo it on the way out","💧 Forget about the root","👣 Leave no trace","👯 Twins stand in line","📖 Remember the endings","🔎 Keep the best three","🪚 Saw off the empty branch","👻 Ignore the ghosts","👋 Only invite the neighbors","🛎️ Free and busy","🛋️ Send the last one to rest","⚔️ The opposite side","🔄 Walk the arrows backward","🏷️ Give every island a name","🔨 The place isn’t enough","🚌 The bus is a node, too","⚖️ Carry the ratio","📉 It only ever gets worse","📅 Days, not tickets","🤲 Hold it or not","🪙 Does the order count?","🗓️ Speed up a DP lookup","🟩 The smallest of three","⭐ The star stays","🪞 Short pieces first","🚪 In at the front, out at the back","🕳️ Look at the holes","🔁 Swap two neighbors","🍭 Once from each side","✂️ Split them by one bit","🕳️ Cross out from the square"];
const PROBLEMS = [["arrays-hashing","lc-217","Contains Duplicate",217],["arrays-hashing","lc-242","Valid Anagram",242],["arrays-hashing","lc-1","Two Sum",1],["arrays-hashing","lc-49","Group Anagrams",49],["arrays-hashing","lc-347","Top K Frequent Elements",347],["arrays-hashing","lc-271","Encode and Decode Strings",271],["arrays-hashing","lc-238","Product of Array Except Self",238],["arrays-hashing","lc-36","Valid Sudoku",36],["arrays-hashing","lc-128","Longest Consecutive Sequence",128],["two-pointers","lc-125","Valid Palindrome",125],["two-pointers","lc-167","Two Sum II - Input Array Is Sorted",167],["two-pointers","lc-15","3Sum",15],["two-pointers","lc-11","Container With Most Water",11],["two-pointers","lc-42","Trapping Rain Water",42],["stack","lc-20","Valid Parentheses",20],["stack","lc-155","Min Stack",155],["stack","lc-150","Evaluate Reverse Polish Notation",150],["stack","lc-739","Daily Temperatures",739],["stack","lc-853","Car Fleet",853],["stack","lc-84","Largest Rectangle in Histogram",84],["sliding-window","lc-121","Best Time to Buy and Sell Stock",121],["sliding-window","lc-3","Longest Substring Without Repeating Characters",3],["sliding-window","lc-424","Longest Repeating Character Replacement",424],["sliding-window","lc-567","Permutation in String",567],["sliding-window","lc-76","Minimum Window Substring",76],["sliding-window","lc-239","Sliding Window Maximum",239],["binary-search","lc-704","Binary Search",704],["binary-search","lc-74","Search a 2D Matrix",74],["binary-search","lc-875","Koko Eating Bananas",875],["binary-search","lc-153","Find Minimum in Rotated Sorted Array",153],["binary-search","lc-33","Search in Rotated Sorted Array",33],["binary-search","lc-981","Time Based Key-Value Store",981],["binary-search","partition","Median of Two Sorted Arrays",4],["linked-list","lc-206","Reverse Linked List",206],["linked-list","lc-21","Merge Two Sorted Lists",21],["linked-list","lc-143","Reorder List",143],["linked-list","lc-19","Remove Nth Node From End of List",19],["linked-list","lc-138","Copy List with Random Pointer",138],["linked-list","lc-2","Add Two Numbers",2],["linked-list","lc-141","Linked List Cycle",141],["linked-list","lc-287","Find the Duplicate Number",287],["linked-list","lc-146","LRU Cache",146],["linked-list","lc-23","Merge k Sorted Lists",23],["linked-list","lc-25","Reverse Nodes in k-Group",25],["trees","lc-226","Invert Binary Tree",226],["trees","lc-104","Maximum Depth of Binary Tree",104],["trees","lc-543","Diameter of Binary Tree",543],["trees","lc-110","Balanced Binary Tree",110],["trees","lc-100","Same Tree",100],["trees","lc-572","Subtree of Another Tree",572],["trees","lc-235","Lowest Common Ancestor of a Binary Search Tree",235],["trees","lc-102","Binary Tree Level Order Traversal",102],["trees","lc-199","Binary Tree Right Side View",199],["trees","lc-1448","Count Good Nodes in Binary Tree",1448],["trees","lc-98","Validate Binary Search Tree",98],["trees","lc-230","Kth Smallest Element in a BST",230],["trees","lc-105","Construct Binary Tree from Preorder and Inorder Traversal",105],["trees","lc-124","Binary Tree Maximum Path Sum",124],["trees","lc-297","Serialize and Deserialize Binary Tree",297],["heap","lc-703","Kth Largest Element in a Stream",703],["heap","lc-1046","Last Stone Weight",1046],["heap","lc-973","K Closest Points to Origin",973],["heap","lc-215","Kth Largest Element in an Array",215],["heap","lc-621","Task Scheduler",621],["heap","lc-355","Design Twitter",355],["heap","lc-295","Find Median from Data Stream",295],["backtracking","lc-78","Subsets",78],["backtracking","lc-39","Combination Sum",39],["backtracking","lc-40","Combination Sum II",40],["backtracking","lc-46","Permutations",46],["backtracking","lc-90","Subsets II",90],["backtracking","lc-22","Generate Parentheses",22],["backtracking","lc-79","Word Search",79],["backtracking","lc-131","Palindrome Partitioning",131],["backtracking","lc-17","Letter Combinations of a Phone Number",17],["backtracking","lc-51","N-Queens",51],["tries","lc-208","Implement Trie (Prefix Tree)",208],["tries","lc-211","Design Add and Search Words Data Structure",211],["tries","saw-off-the-branch","Word Search II",212],["graphs","lc-200","Number of Islands",200],["graphs","lc-695","Max Area of Island",695],["graphs","lc-133","Clone Graph",133],["graphs","lc-286","Walls and Gates",286],["graphs","lc-994","Rotting Oranges",994],["graphs","lc-417","Pacific Atlantic Water Flow",417],["graphs","lc-130","Surrounded Regions",130],["graphs","lc-207","Course Schedule",207],["graphs","lc-210","Course Schedule II",210],["graphs","lc-261","Graph Valid Tree",261],["graphs","lc-323","Number of Connected Components in an Undirected Graph",323],["graphs","lc-684","Redundant Connection",684],["graphs","lc-127","Word Ladder",127],["dp-1","lc-70","Climbing Stairs",70],["dp-1","lc-746","Min Cost Climbing Stairs",746],["dp-1","lc-198","House Robber",198],["dp-1","lc-213","House Robber II",213],["dp-1","lc-5","Longest Palindromic Substring",5],["dp-1","lc-647","Palindromic Substrings",647],["dp-1","lc-91","Decode Ways",91],["dp-1","lc-322","Coin Change",322],["dp-1","lc-152","Maximum Product Subarray",152],["dp-1","lc-139","Word Break",139],["dp-1","lc-300","Longest Increasing Subsequence",300],["dp-1","lc-416","Partition Equal Subset Sum",416],["intervals","lc-57","Insert Interval",57],["intervals","lc-56","Merge Intervals",56],["intervals","lc-435","Non-overlapping Intervals",435],["intervals","lc-252","Meeting Rooms",252],["intervals","lc-253","Meeting Rooms II",253],["intervals","lc-1851","Minimum Interval to Include Each Query",1851],["greedy","lc-53","Maximum Subarray",53],["greedy","lc-55","Jump Game",55],["greedy","lc-45","Jump Game II",45],["greedy","lc-134","Gas Station",134],["greedy","lc-846","Hand of Straights",846],["greedy","lc-1899","Merge Triplets to Form Target Triplet",1899],["greedy","lc-763","Partition Labels",763],["greedy","lc-678","Valid Parenthesis String",678],["dp-2","lc-62","Unique Paths",62],["dp-2","lc-1143","Longest Common Subsequence",1143],["dp-2","lc-309","Best Time to Buy and Sell Stock with Cooldown",309],["dp-2","lc-518","Coin Change II",518],["dp-2","lc-494","Target Sum",494],["dp-2","lc-97","Interleaving String",97],["dp-2","lc-329","Longest Increasing Path in a Matrix",329],["dp-2","lc-115","Distinct Subsequences",115],["dp-2","lc-72","Edit Distance",72],["dp-2","lc-312","Burst Balloons",312],["dp-2","lc-10","Regular Expression Matching",10],["advanced-graphs","lc-743","Network Delay Time",743],["advanced-graphs","lc-332","Reconstruct Itinerary",332],["advanced-graphs","lc-1584","Min Cost to Connect All Points",1584],["advanced-graphs","lc-778","Swim in Rising Water",778],["advanced-graphs","lc-269","Alien Dictionary",269],["advanced-graphs","lc-787","Cheapest Flights Within K Stops",787],["bits","lc-136","Single Number",136],["bits","lc-191","Number of 1 Bits",191],["bits","lc-338","Counting Bits",338],["bits","lc-190","Reverse Bits",190],["bits","lc-268","Missing Number",268],["bits","lc-371","Sum of Two Integers",371],["bits","lc-7","Reverse Integer",7],["math","lc-48","Rotate Image",48],["math","lc-54","Spiral Matrix",54],["math","lc-73","Set Matrix Zeroes",73],["math","lc-202","Happy Number",202],["math","lc-66","Plus One",66],["math","lc-50","Pow(x, n)",50],["math","lc-43","Multiply Strings",43],["math","lc-2013","Detect Squares",2013]];
