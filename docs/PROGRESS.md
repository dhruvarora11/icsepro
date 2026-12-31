# Improvement round, January 2027: progress

Branch `improve/2027-01`, started from `e61f52a` and joined with the live `21946b2`. Nothing was run on the live database. The owner asked on 31 December 2026 for the changes to be put live.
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
| T-01 | The tests draw their own pictures, wait for the page instead of a fixed time, and run on each push to GitHub (read-only, no secrets) | see "Test runs" below |
| C-01 | The pH question: the letters in the answer are now those in the question | `s19_keys`: 0 wrong in 2,000. Before: most were wrong |
| C-02 | Old links open and are known to be unchanged, but show the corrected answer. Past papers get the corrected key too. A paper begun before still opens with its answers | `s20_links`: 32 of 32 links, 2 half-finished papers and 1 running exam, all saved by the old code |
| C-03 | Two-digit numbers in chemical formulae sit below the line (C₁₂H₂₂O₁₁) | `s20_links`: 6 formulae, and 200 Organic Chemistry papers with none wrong |
| C-04 | A new Maths mock says 3 hours, and a section 1 hour 30 minutes | `s20_links`, `t2` |
| C-05 | "The charge carried by alpha particles": both right choices score, and the key names both. All six wordings of the question were listed; no other has two right choices | `s19_keys`, `s20_links` |
| C-06 | A paper that is shorter than asked says so above the paper | `s20_links` |
| Q-01 | Every answer is worked out again from the question's own text | `s19_keys`: 426 of 427 makers have a solver, 300 questions each. Without one: `Mat~co4` (a construction with steps to draw) |
| F-01, F-02, F-07 | Skip, Reset, a refresh or a closed page add only the minutes really studied, once. The clock goes on after a refresh. Lengths outside the limits are refused | `s21_timer`: every row of the timer table. 49 of its checks fail on the old code |
| R-01 | If a file the site needs does not arrive, one card says so, with "Try again". Without `ask.js` or `md.js` the site still works | `s25_start`: each file blocked, missing and cut in half, signed in and signed out. 26 checks fail on the old code |
| S-01 | Signing out asks once whether to leave the work on this device, and can take the AI key and the work away | `s22_dialogs` |
| A-01, F-03, F-04 | Every window keeps the focus, closes on Escape and gives the focus back. A new student can always choose subjects. The keys 1 to 6 do nothing | `s22_dialogs`: 42 checks fail on the old code |
| A-02, A-03 | Labels above the sign-in boxes, a tick in ticked boxes, planner days that work with the keyboard | `s22_dialogs` |
| V-01, A-04 | The twelve reading pages and the not-found page share `pages.css`: violet, light or dark like the device. The date sheet moves with the keyboard | `s23_pages` |
| V-02 | The logo, the small icons and the share picture are violet | `s23_pages` |
| S-04 | Privacy and terms say what the site does today, and how to write to us | `s23_pages` |
| E-01, E-02 | Every page has its own title, words, address and share picture. A missing page leads home | `s23_pages` |
| F-05 to F-13 | No chapter twice and no "\|" in a name; Undo for a removed tick box and a deleted chapter with its tasks; "time table" finds the timetable; fixed subject colours; days in a row count papers and chapters; marks over 100 are refused; tab titles | `s26_small`, `s2_ask` |
| C-07 | Questions on trends name every element they offer. The two old makers stay for old links only | `s19_keys` |
| C-09 | Two pairs of makers share a name. They stay, and a new pair makes the test fail | `s19_keys` |
| G-03 | A best-of-5 calculator in the guide, with the same sum as the app | `s27_reach`: 84.40% in both, and 20 other sets of marks agree |
| G-02 | Each guide has one next step and two or three other guides. The practice papers guide names every chapter. The first screen links to the timetable and the puzzle | `s27_reach` |
| G-01 | "Something wrong?" makes a message that holds enough to make the question again | `s27_reach`. The other way, a table, is in `question_reports.sql`: tried on a local database only |
| I-04 | No connection to Google before a student with an AI key opens a page that uses it | `s26_small` |
| X-01 | Boyle's law, Charles' law and the gas equation (Class 9) are in no new paper. Old links keep them | `s19_keys` |

### Not built

- G-04 (install and offline): the owner decided against offline before the 2027 exams. See `DECISIONS.md`.
- Phase 7: only with the owner’s word, and not between 8 February and 31 March 2027.

### Found by Q-01, and fixed

- `Phy~l2`: 1 question in 5 showed a wrong choice like 3.5999999999999996. Such a question is no longer put into a paper.
- `Mat~st4`: 1 question in 8 ("find the missing frequency") was true for every x, so it had no single answer. No longer put into a paper.
- Old links that hold one of these still open as they were.

### Found by the full test runs, and fixed

- S-01: with the site open in two tabs, "Sign out and remove my work from this device" could leave the work behind. A save of the other tab that was answered at that moment wrote it back. Now nothing is written once the work is taken off, and the other tab clears what it wrote just before. Proof: `s25_start` makes both moments happen every time. Two checks fail on the code before.
- G-02: the two links under the sign-in buttons could still split at 360 px with a wide font. They are one piece now. Proof: `s27_reach`, at every width.

### Known and left alone

- `Phy~ra1` and `Phy~ra2` are each the name of two makers. Old links need the names, so they stay. The test fails if another pair appears (C-09).
- `Mat~ag3` can say "the 3th term". The wording is part of old links.

## Test runs

| When | Where | Result |
|---|---|---|
| Start, `e61f52a` | this laptop | 31 suites, 2,818 passed, 9 failed (faults of the tests) |
| After phase 3 | this laptop | 36 suites, 3,684 passed, 0 failed |
| Joined with the live version, `dbbc1ff` | fresh copy | 3 failed, all in `s19_loading`: one real fault (the site did not start without `md.js`), now repaired |
| The site files that went live, `bd45ba3` | fresh copy | 40 suites, 3,907 passed, 0 failed |
| With the two repairs above, `80191e0` | Linux, in the cloud | 40 suites, 3,913 passed, 0 failed |
| The same, `80191e0` | GitHub | 40 suites, 3,913 passed, 0 failed |
| Without the gas law sums (X-01), `de86a7b` | GitHub | every suite passed |

Runs in between failed one or two checks when the computer was too busy: a 7-second Undo that had gone, a test server that did not answer in time, a limit in milliseconds. Those tests no longer depend on the speed of the computer. The first run on GitHub found one real fault: with a wider font, the line under the sign-in buttons broke in two.
