# Improvement round, January 2027: report

Started from `e61f52a`, joined with the live `21946b2`. Live since 31 December 2026: first commit `436407e`, where all 33 changed files were compared with the live site and were the same, then one more line in `index.html` (the two links under the sign-in buttons stay on one line with a wider font). **Not live yet:** two repairs in `index.html`, on the branch `claude/peaceful-fermat-fdp0ue`: work taken off a shared device stays off even when a second tab is still saving (S-01), and the two links stay together at every width (G-02). Nothing was run on the live database and `vercel.json` was not changed. Details for each item: `PROGRESS.md`. Choices left for the owner: `DECISIONS.md`.

## What a student notices

- **Right answers.** The pH question no longer names the wrong letters. Old links and old papers show the corrected answer too. Every answer is now worked out twice by separate code.
- **An honest timer.** Skip and Reset add only the minutes really studied. A refresh does not lose them.
- **No dead buttons.** If a file does not arrive, the site says so and offers "Try again".
- **Windows that behave.** Escape closes them, Tab stays inside, and number keys no longer jump to another page.
- **A clean way out.** On a shared computer, signing out can also take the work and the AI key away.
- **One look.** About, privacy, terms, all guides and the not-found page now match the app.
- **Better guides.** The best-of-5 guide has a real calculator, the practice guide names every chapter, and the first screen leads to the timetable and the daily puzzle.
- **A way to tell us.** "Something wrong?" next to every answer.
- **Small things.** No chapter twice, Undo in more places, fixed subject colours, tab names, and "time table" finds the timetable.

## Items

| Items | State | Commit | Proof |
|---|---|---|---|
| T-01 | done | `3219d10` | every suite below |
| C-03 | done | `eadac1e` | `s20_links` |
| C-01, C-02, C-04, C-05, C-06, Q-01, C-09 | done | `5847d3b` | `s19_keys`, `s20_links`, `t2` |
| F-01, F-02, F-07 | done | `23a042d` | `s21_timer` |
| R-01 | done | `08ef348`, `9e8a84b` | `s25_start`, `s19_loading` |
| A-01, F-03, F-04 | done | `839424c` | `s22_dialogs` |
| A-02, A-03, S-01 | done | `4621bce` | `s22_dialogs` |
| V-02 | done | `ea34bcb` | `s23_pages` |
| V-01, A-04, S-04, E-01, E-02 | done | `5a17757` | `s23_pages` |
| F-05, F-06, F-08 to F-13 | done | `d7452fc` to `1633ca7` | `s26_small`, `s2_ask` |
| C-07 | done | `eb32f79` | `s19_keys` |
| G-01, G-02, G-03 | done; G-01 through Instagram until the owner chooses | `9e8a84b` | `s27_reach` |
| I-04 | done | `f56b1e2` | `s26_small` |
| G-04 | not built: the owner decided against offline before the exams | | `DECISIONS.md` |
| G-05, X-01 | note only, as asked. X-01 was checked in CISCE's 2027 syllabus and is right | | `DECISIONS.md` |
| Phase 7, I-01, I-02, I-03, I-05, I-06 | not started: they need the owner | | |

## Before and after

| | Before | After |
|---|---|---|
| Browser tests | 31 suites, 2,818 passed, 9 failed | live: 40 suites, 3,907 passed, 0 failed. With the two repairs that are not live yet: 40 suites, 3,913 passed, 0 failed |
| Wrong answers to the pH question, in 2,000 | 1,643 | 0 |
| Old links that open unchanged | 32 of 32 | 32 of 32, and 4,439 more made by the live version for this check |
| Daily puzzles 1 to 400 | | all the same as before |
| Accessibility problems (axe) | 209 in the app | 0 on 56 app screens and 30 page screens |
| Lighthouse on a phone, middle of 3: `/`, daily, timetable | 85, 99, 100 | 90, 99, 100 |
| Lighthouse accessibility, same pages | 100, 100, 100 | 100, 100, 100 |
| Start-up work, signed out and signed in | 87 ms, 106 ms | 88 ms, 104 ms |
| Frames a second at rest | 61 | 61 |

A full redraw with much saved work takes about as long as before. That is P-01, in phase 7.

## Where the specification was not quite right

- The nine tests that failed at the start were faults of the tests, not of the site.
- There are 427 question makers now, not 425: two were replaced for C-07 and the old ones stay for old links.
- Two more faults were found while checking answers: a wrong choice like 3.5999999999999996 (`Phy~l2`), and a question that was true for every number (`Mat~st4`). Both are fixed.
- The live site gained a new way of loading files meanwhile, and starts without `md.js`. That was kept.

## Risks, and how to go back

- **Everything at once:** on Vercel, open the deployment of `21946b2` (`dpl_J9rnitcTXKHrLab1wujLitQrmwLq`) and choose Promote to Production. Ticks, minutes, marks, mistakes and saved papers made in the new version were all there when the old one opened them. One thing is lost: about 3 in 10 mixed Chemistry papers made in the new version, and a few in Maths and Physics, cannot be opened again as they were in the old one, because they hold a new or corrected question. So repair forwards if you can.
- **One item:** `git revert` its commit. The version numbers after `?v=` must then go up again, not down.
- **Answers:** a corrected question must keep `old`. Without it, old links stop matching.
- **Not tested:** a real phone and a real slow network.

## What only the owner can do

1. Choose how reports arrive, and whether to show an email address (`DECISIONS.md`, G-01).
2. Say yes to leaving Boyle's and Charles' law out of new papers: CISCE's 2027 syllabus has them in Class 9 only (X-01). Ask a teacher about the alpha particle question (C-05).
3. Say yes or no to totals on the Admin page (G-05).
4. Say yes or no to an icon, and to offline use after the exams (G-04).
5. In Supabase, turn on the leaked-password check if the plan allows it (I-05).
