# Improvement round, January 2027: progress

Branch `improve/2027-01`, started from `e61f52a`. Nothing here is published, and nothing was run on the live database.
Each item has its own id in the commit message. "Before" means the untouched `e61f52a`.

## Baseline (untouched `e61f52a`)

| What | Before |
|---|---|
| Browser tests, 4 at a time | 31 suites, 2,818 passed, 9 failed. 6 failed because `tests/small.png` was never in the project; 3 because the test did not wait long enough |
| pH question (`Che~ph5`) | 2,509 of 3,000 keys name a wrong letter (the letters in the key were not those printed) |
| 32 share links made with this code (`tests/links_old.json`) | 32 open and are the same |

## Done

| Item | What changed | Proof |
|---|---|---|
| T-01 | The tests draw their own pictures, wait for the page instead of a fixed time, and run on each push to GitHub (read-only, no secrets) | see "Test runs" below. The GitHub run itself has not been seen yet, because nothing was pushed |
| C-01 | The pH question: the letters in the answer are now those in the question | `s19_keys`: 0 wrong in 2,000. Before: most were wrong |
| C-02 | Old links open and are known to be unchanged, but show the corrected answer. Past papers get the corrected key too. A paper begun before still opens with its answers | `s20_links`: 32 of 32 links, 2 half-finished papers and 1 running exam, all saved by the old code |
| C-03 | Two-digit numbers in chemical formulae sit below the line (C₁₂H₂₂O₁₁) | `s20_links`: 6 formulae, and 200 Organic Chemistry papers with none wrong |
| C-04 | A new Maths mock says 3 hours, and a section 1 hour 30 minutes | `s20_links`, `t2` |
| C-05 | "The charge carried by alpha particles": both right choices score, and the key names both. All six wordings of the question were listed; no other has two right choices | `s19_keys`, `s20_links` |
| C-06 | A paper that is shorter than asked says so above the paper | `s20_links` |
| Q-01 | Every answer is worked out again from the question's own text | `s19_keys`: 424 of 425 makers have a solver, 300 questions each. Without one: `Mat~co4` (a construction with steps to draw) |

### Found by Q-01, and fixed

- `Phy~l2`: 1 question in 5 showed a wrong choice like 3.5999999999999996. Such a question is no longer put into a paper.
- `Mat~st4`: 1 question in 8 ("find the missing frequency") was true for every x, so it had no single answer. No longer put into a paper.
- Old links that hold one of these still open as they were.

### Known and left alone

- `Phy~ra1` and `Phy~ra2` are each the name of two makers. Old links need the names, so they stay. The test fails if another pair appears (C-09).
- `Mat~ag3` can say "the 3th term". The wording is part of old links.

## Test runs

(filled in at the end of each phase)
