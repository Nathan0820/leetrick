# Leetrick 📜

385 LeetCode tricks, each explained first and then solved step by step, plus a page with an animation for every NeetCode 150 problem.

**Read it here: https://leetrick.vercel.app**

| Chapter | Tricks |
| --- | --- |
| 🗄️ Arrays & Hashing | 24 |
| 🐸 Two Pointers | 20 |
| 🥞 Stack | 21 |
| 🍣 Sliding Window | 20 |
| 🔍 Binary Search | 15 |
| 🔗 Linked List | 22 |
| 🌳 Trees | 23 |
| ⛰️ Heap | 22 |
| 🧭 Backtracking | 22 |
| 🔤 Tries | 20 |
| 🕸️ Graphs | 22 |
| 🪜 1-D DP | 22 |
| 📅 Intervals | 22 |
| 🍬 Greedy | 22 |
| 🧮 2-D DP | 22 |
| 🗺️ Advanced Graphs | 22 |
| 🔢 Bit Manipulation | 22 |
| 📐 Math & Geometry | 22 |

Every trick has a short explanation, a LeetCode problem you can step through next to its Python code, a quiz, and more problems to practice. Every NeetCode 150 problem is listed under the trick that’s closest to it, with the simple way first and what it costs, then the better idea, an animation and Python code. In the pictures made of blocks, one tap plays one move, and the site remembers your speed. The simple way of 142 problems has its own page 🐢 with real code and an animation, too. For the other 8, the simplest idea is already the right one. The [NeetCode 150](https://leetrick.vercel.app/neetcode/) page has the list of all 150. The chapters follow NeetCode’s public list, except for Generate Parentheses: there it’s under Stack, but it’s solved with backtracking, so that’s where it is here. You get 👀 for watching an animation to the end, and 💪 for recognizing the problem in practice. Each chapter also has a small game. Your progress is saved in your browser. There’s a light and a dark mode. The site follows your device, until you choose one with the button at the top.

On a large screen, drag the gap between two parts of a lesson to change their sizes. A double-click resets it. The ☰ button hides the list on the left, and shows it again.

## Four places

| Place | What it's for |
| --- | --- |
| 📖 Learn | The interview plan, the must-know path, the map of the chapters, and where you left off |
| 🎯 Practice | Today's practice, drills, code, mock interviews and “Am I ready?” |
| ✅ NeetCode 150 | The one list of all 150 problems. A button shows only the Blind 75, the well-known short list |
| 🧩 Patterns | Look it up: all patterns, the clue guide, and what the input size tells you |

## The basics 🌱

Each chapter begins with a page for beginners: what is it, what can you do with it and what does that cost, and when do you use it? Then you watch one small example, answer two questions, and get three NeetCode problems to start with.

## The must-know path ⭐

Not all of the tricks matter equally. [The path](https://leetrick.vercel.app/path/) has the 60 that help the most in interviews, in 8 stages, and says why each one is there. If you follow it, “Next” leads from stop to stop, across the chapters. The NeetCode page works the same way: open a problem there (`?nc` in the address, or `?blind` for the Blind 75), and “Next” goes on to the next problem of that list. “Next question” goes there at once, and if you didn’t finish the problem, the NeetCode page marks it with ⏭ and doesn’t suggest it first. Outside of the list, the button is there, too: from a NeetCode problem it goes down the chapter list to the next one, and then to the next chapter. From a trick, it goes to the next line. “Previous question” goes the same way back. “Back” is for the steps. All the other tricks are marked as good to know 👍 or rare 🦄. This is a judgment and not a statistic. The list is in `book/path.js`, and you can move anything there.

## The interview plan 📅

Enter the date of your interview and how much time you have per day. [The plan](https://leetrick.vercel.app/plan/) then says what to do on each day: must-know tricks, code, recognizing patterns, and explaining. The most common topics come first, the last days have whole mock interviews, and the day before is a light one. It ticks itself, and it’s made again every day from what’s still open, so you can miss a day. The minutes and the order of the topics are a judgment. You can change both at the top of `plan/plan.js`.

## Practice 🎯

Knowing a trick is one thing, and seeing that you need it is another. The practice page trains the second one:

- **Today's practice:** five mixed problems without titles, and two quick questions about speed. The NeetCode problems show how large the input can be, and the answer tells you what that limit means. The help fades for each pattern: first you get four choices, then you tap the words that give it away, and then there are no choices at all. Missed ones come back after 1, 3, 7 and 21 days.
- **Old tricks come back:** a trick that you've finished returns in today's practice after 3 days, and then after 7, 21 and 60 more, at most two a day. The question is either “What was the clue?” or “Which line does the trick?”.
- **What if?** 51 problems in which one small thing changes. Does the pattern survive?
- **Look-alikes:** 32 pairs of problems that look almost the same, but need different patterns.
- **Yes or no?** One pattern, and eight problems. Does it fit, or does it only look like it?
- **Speed round:** ten short clues, and the clock is running.
- **How slow may it be?** The drill for the speed questions. You see a limit like n ≤ 100,000, and decide which idea is fast enough. 33 problems with three ideas each, 20 pieces of code with hidden loops, and a table that shows how many steps each speed takes.
- **Fix the bug:** a solution to each of the 150 problems with one wrong line. First you look for an input that breaks it. Then you step through the code and watch the variables, tap the wrong line, and repair it with real Python. Every bug is one of ten kinds, and each kind has a question that finds it, like “Does it still work exactly at the border?”.
- **Say it like in an interview:** for each of the 47 patterns, you explain one problem out loud in about half a minute: the idea, why it works, and how fast it is. Then you compare it with a good answer, which the page can also read to you.
- **Code:** all of the NeetCode 150 in three levels. First you fill in the most important line, then you put the lines in order, and then you write the solution yourself. If you’re stuck, there are five hints, one by one: a question, the idea, the skeleton, the plan in words, and the most important line. Real Python runs your code in the browser and tells you what went wrong.
- **Mock interview:** all 150 problems in seven steps: ask a question, give the simple way and say how slow it is, name the better pattern, say how fast that is, write the code, find the input that shows a bug, and answer a follow-up. At the end, you get a scorecard for communication, problem solving, code and testing, and the one thing to train first.

**Mistake notebook 📓** Every wrong answer from the practice page lands there by itself, with what you said and what was right. If the same thing happens twice, it’s listed as a habit, like “You say Prefix sums, but it’s Sliding window”. You can try the open ones again, and a mistake is solved as soon as you get it right. Like everything else, it stays in your browser.

**Am I ready? 📊** For each topic, there are four small goals: know its must-know tricks, recognize five problems, write up to three solutions from memory, and do well in one mock interview. The page shows how far you are, and what to do next. The goals are in `practice/ready.js`.

## Patterns 🧩

- **All patterns:** 47 patterns with stars, when each one fits, when it breaks, its code skeleton, and which ones you take for each other.
- **Clue guide:** a few questions that lead you to a pattern to try.
- **Cheat sheets:** each chapter on one page: its clues, skeletons, must-know tricks, NeetCode problems, costs and bugs. You can print them, or hide the answers and test yourself. All the texts come from the chapters.
- **Python toolbox:** 14 tools like `Counter`, `heapq` and `deque`: what they do, what they cost, and the trap of each one. Every result on the page was checked by running the code.
- **Input size:** how slow you may be for each size of n, and which patterns are left.

Every animation also has a guess mode, with its button above the code: it stops and asks which line of code comes next.

## Run it

You need [Node.js](https://nodejs.org). There is nothing to install.

```bash
node build.js
```

After a change to a NeetCode solution, `code.txt` or `cases.json`, run `python3 practice/exercises.py` first. It runs every solution and every wrong line, and saves the results in `exercises.json`.

After a change to a trick, a NeetCode solution or the steps of an animation, run `python3 practice/steps.py` first. It really runs all 551 codes on the examples of their animations (`calls.txt` has the calls), writes down every line, and looks up which lines run in each step. The site lights up exactly these lines, and marks the lines that ran on the way there. The script stops if a code returns something else than its animation, if a step has no line that runs, if a named value in a picture isn’t the value of the variable, or if the text of a step doesn’t match what the variables, True and False, or the stack really say. `python3 practice/steps.py two-pointers/glue` shows one page, and `LATE=1` lists the steps whose picture shows a list as it was earlier or later. The results are `steps.json` and `shapes.json` (the changes and the data structures), and `build.js` stops if it’s old.

After a change to `tools.txt`, run `python3 practice/tools.py`. It runs all the code of the Python toolbox and checks every result.

After a change to a solution, `tests.txt` or `bugs.txt`, run `python3 practice/bugs.py` (after `tests.py`). It makes `bugs.json` for “Fix the bug”: each wrong line must fail, and the right one must pass all the tests. It also checks `hunt.py`, which knows the allowed inputs of each problem and records every step of the code.

After a change to a solution or to `tests.txt`, also run `python3 practice/tests.py`. It makes `tests.json` for the step “Test it” of the mock interview: one wrong line for each problem, one input that shows the bug, and two that don’t. All of it is checked by running the code.

Then run `python3 practice/examples.py`. It makes the box under each question: input, output and explanation. The input and the output come from really running the code. The explanations are written by hand in `examples.txt`, one line for each question (`in:` and `out:` below it replace a value that would be hard to read). `python3 practice/examples.py graphs/lc-200` shows one. The result is `examples.json`, and `build.js` stops if it’s old.

After a change to a `slow.txt`, run `python3 practice/slowways.py` first (or only for some chapters: `python3 practice/slowways.py heap trees`). It runs the slow code of each problem, tests it, and records the steps in `slow.json`. So the picture always shows what the code does. With `-v`, it prints the texts.

The race (`#lc-1/race`) shows how many steps the slow way and the better way need for the same input. After a change to a solution or to a `slow.txt`, run `python3 practice/races.py` (after `slowways.py`). It runs both codes on inputs in up to three sizes, checks that they give the same answer, counts the steps, and writes `races.json`. `build.js` stops if the numbers don't belong to the code. One line of code is one step, and a line that reads a whole list counts one step for each element. The 5 slow ways that are wrong, never stop, or only work for one size don't race.

The wrong way (`#lc-11/wrong`) shows a mistake that sounds right: the same code with one wrong line, the wrong answer, and the move that lost the right one. `topics/*/wrong.js` has the texts, and `stories.js` the pictures. `build.js` stops if any other line is different, or if a step has no text. After a change, run `python3 practice/wrongways.py`: it runs both codes, and checks the answers, the lines and the values of every step.

Build it (`#lc-167/build`) asks for the code line by line, and after every line the picture plays the move that it does. All five Two Pointers problems have it. `topics/*/build.js` has the questions, in the order of the story's moves, with a reason for every wrong line. `build.js` checks that they fit the code and the story, and `python3 practice/buildit.py` runs all the lines.

The explainer videos are in their own repository, [leetrick-videos](https://github.com/Nathan0820/leetrick-videos), because Vercel’s free plan takes up to 100 MB. GitHub Pages serves them, and the players here point to it. To add one:

1. Clone `leetrick-videos` next to this repository.
2. Put the MP4 in `videos/`, named by the number of its NeetCode problem, like `lc-36-valid-sudoku.mp4`. Git ignores it, so keep the original somewhere safe.
3. Write the second of its poster in `videos/posters.txt`.
4. Run `python3 practice/videos.py` (it needs ffmpeg). It makes the poster here, and the small copy in `leetrick-videos`.
5. Push `leetrick-videos` first, then run `node build.js` and push this repository.

`build.js` shows each video at the top of its lesson, and stops if a video has no lesson. `deploy.py` stops if a video isn’t online yet.

Then open `public/index.html` through any local web server, for example:

```bash
python3 -m http.server -d public
```

and go to http://localhost:8000.

## Where things are

| Folder | What's inside |
| --- | --- |
| `book/words.txt` | The cards behind the dotted words: the word and its other forms, what it means, and a tiny example. `@ graphs trees` after the word shows it only in these chapters. |
| `topics/` | One folder per chapter: `lessons.js` (text, code, steps, quizzes), `classics.js` (the NeetCode 150 pages), `basics.js` (the first page, for beginners; its long text is `# basics` in `explain.txt`), `cost.txt` (the “Big O” tab of every trick and every NeetCode 150 page: time, space, and why, line by line; the build stops if one is missing or a code line doesn’t exist), `explain.txt` (the long explanation before the animation: what makes it hard, `@try` by hand, `@why` it works, and `@other` for the same idea with another picture; `1. [2.1 3.2] text` links a line by hand to moves of the animation, as step.move, so a tap on it plays them; `build.js` stops if such a move doesn’t exist, if a page is missing or a sum in it is wrong), `notes.js` (the line to remember and other short notes), `heads.txt` (the short headline of every step; `build.js` stops if one is missing), `slow.txt` (the slow way of each NeetCode problem: code, texts and pictures) and `slow.json` (its recorded steps), `app.js` (the free round of the game), `game.js` (the guided round, and the idea in code) |
| `book/` | The shared look (`book.css`), the page engine (`book.js`), the must-know path (`path.js`), the animations (`motion.js`), the three rounds of a game (`rounds.js`) the drawing helpers for the NeetCode pages (`kit.js`), the engine for the pictures made of blocks (`blocks.js`; on a low screen, `snug()` makes them as large as the space between the question and the player allows; `beside()` in `book.js` puts the parts of an older, too tall picture next to each other), and the data structures with the marks for changes (`shapes.js`) |
| `practice/` | The pages of Practice and Patterns: `bank.txt` (questions, with the wrong answers), `patterns.js`, `pairs.js` (look-alikes), `twists.txt` (what if?), `clues.txt` (speed round), `say.txt` (the spoken answers), `slow.txt` (how slow may it be?), `limits.txt` (how large the input can be), `simple.txt` (the simple way of each NeetCode problem), `bugs.txt`, `bugs.js` and `hunt.py` (fix the bug), `mistakes.js` (the mistake notebook), `tools.txt` and `tools.js` (the Python toolbox), `hints.txt` (the hints of the code practice), `recall.js` (old tricks come back), `guide.js` (clue guide), `skeletons.txt` (the code of each pattern), `mock.txt` (interviews), `code.txt` (wrong lines), `cases.json` (test inputs), `calls.txt` (the examples of the animations), `steps.py` (which lines run in each step, in `steps.json`), `shapes.txt` (the data structures of the pages, recorded in `shapes.json`), `examples.txt` and `examples.py` (input, output and explanation of each question, in `examples.json`), `slowways.py` (records the slow ways) and `races.py` (counts the steps for the races, in `races.json`) |
| `videos/` | The posters of the explainer videos. `posters.txt` names the second that becomes the poster, and `videos.py` makes the rest. The videos themselves are in `leetrick-videos` |
| `home/` | The home page with the map. `story.js` is the small animation at the top, and `home.js` decides what the large card shows: today’s interview plan, the page where you stopped (`leetrick-last` in the browser), or what comes next |
| `path/` | The page of the must-know path |
| `plan/` | The interview plan: `plan.js` works it out, and `plan-page.js` shows it |
| `neetcode/` | The NeetCode 150 on the same map (`home/roadmap.js`). Each topic opens its problems in a sheet, with what you've watched, recognized and written |
| `public/` | The finished site, made by `build.js`. Don't edit it by hand |

Each step of a lesson is only a picture, written as HTML. `motion.js` compares it with the picture before, and glides everything that moved to its new place. So a new lesson is animated without any extra work.

A page can also have a picture made of blocks, which moves line by line: first the arrow turns, then the pointers step forward. The running line lights up with each move, and you can play every move again. `topics/*/stories.js` has the moves of these pages. All the problems from the NeetCode 150 have one.

Every step shows what changed. The variables come from the running code: `steps.py` writes down what each step did to them, and the line “What changed” in the step's text sums it up, like `best 3 → 5`. In the picture, `book/shapes.js` marks the same changes: ＋ for something new, a crossed-out one for something that left, and the old value next to the new one. It compares each picture with the one before, so a new lesson gets these marks without any extra work. A step ends together with its round of a loop, so the next `i` belongs to the next step. If that isn't enough, `calls.txt` can say where a step ends (`4 to 9 3`: after line 9 ran the third time) and which variables would only be noise (`hide place`).

The data structures of a page are drawn the way they work: a heap as a tree with its list, a stack as a tower, a queue or a deque as a line, a dictionary as a table, and a set as a group. `practice/shapes.txt` has the pages and the names of the variables, and `steps.py` looks up what's really inside after every step (`shapes.json`). A slow way names its structures in `slow.txt`, in a line that begins with `=`, and `slowways.py` records them. In “Fix the bug”, `hunt.py` finds out from the code which variables are a heap, a stack, a queue or a deque.

## Put it online

`public/` is committed, so Vercel can serve this repo without a build step. To upload by hand, set `VERCEL_TOKEN` in your shell and run `python3 deploy.py`.

## Thanks

Python in the browser is [Pyodide](https://pyodide.org) (MPL-2.0), in `practice/python-314/` without changes.
