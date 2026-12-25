# Leetrick 📜

385 LeetCode tricks, each explained first and then solved step by step, plus a page with an animation for every NeetCode 150 problem. It looks like a monk's handwritten book.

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

Every trick has a short explanation, a LeetCode problem you can step through next to its Python code, a quiz, and more problems to practice. Every NeetCode 150 problem is listed under the trick that’s closest to it, with a short idea, an animation and Python code. The home page has a checklist of all 150. Each chapter opens with a small game. Your progress is saved in your browser.

## Run it

You need [Node.js](https://nodejs.org). There is nothing to install.

```bash
node build.js
```

Then open `public/index.html` through any local web server, for example:

```bash
python3 -m http.server -d public
```

and go to http://localhost:8000.

## Where things are

| Folder | What's inside |
| --- | --- |
| `topics/` | One folder per chapter: `lessons.js` (text, code, steps, quizzes), `classics.js` (the NeetCode 150 pages), `notes.js` (handwritten notes), `app.js` (the game) |
| `book/` | The shared look (`book.src.css`), the page engine (`book.js`) and the drawing helpers for the NeetCode pages (`kit.js`) |
| `home/` | The home page with the map and search |
| `public/` | The finished site, made by `build.js`. Don't edit it by hand |

`book/make-art.js` redraws the paper and the borders. Only that script needs Playwright and Pillow.

## Put it online

`public/` is committed, so Vercel can serve this repo without a build step. To upload by hand, set `VERCEL_TOKEN` in your shell and run `python3 deploy.py`.
