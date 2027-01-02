# Question bank (PYQ): how it works, and what is done

## The rule it is built on

Every CISCE paper prints “© Copyright reserved”. CISCE’s legal page (cisce.org/legal-disclaimer, read 2 January 2027) says its material may not be republished or put into another website or database without written permission. A student may download it and print extracts for personal use, unchanged and with the notices kept.

So this site never holds a CISCE paper, its text or its pictures. It holds:

- facts about each question: paper, number, marks, page, topic, and a hint of a few words in our own words;
- our own solutions;
- links to the official files on cisce.org;
- where each question stands on the page. The student adds the official file once, and the site cuts the questions out of that copy on the student’s own device. Nothing is uploaded.

Never commit a CISCE file, its text, or a picture of it. `tools/pyq/` reads them from a folder outside the repository.

## What is in it (2 January 2027)

- Board papers 2023, 2024, 2025, 2026 and 2026 Improvement, ten subjects each: 50 papers.
- Specimen papers 2026 and 2027 only (the owner's choice): 14 papers. CISCE has none online for the other subjects.
- CISCE item banks of competency-focused questions: nine subjects, none for Hindi.
- Official answers: CISCE's yearly "Analysis of Pupil Performance" reports print the marking scheme of every question. 35 of the 50 board papers have one. Specimens and item banks have the answers in the same file.
- No official answers exist for: all ten 2026 Improvement papers; 2023 Physics, Chemistry, Biology and Hindi; 2024 Hindi (the file CISCE lists as the 2024 Hindi report is the 2025 one). The page says so. Answers written by ICSE Pro for these 15 papers are still to do, and must be labelled as ours.
- Not sorted yet: 2017 to 2020. There was no 2021 exam. The 2022 semester papers are not in CISCE's archive.

## Files

- `pyq/papers.json`: each paper with its address, SHA-256 and size; `keys` are the reports. A file a student adds is recognised by its SHA-256 alone.
- `pyq/<code>.json`: for each paper `q` = [number, marks, chapters (places in `ch`), format letter, level 1 to 3 (our estimate), hint in our words, where the question is, where the answer is, topic]. A place is [page, top, bottom] in PDF points from the top. `st` is the passage a group of questions shares, `x` and `kx` are the left and right edges.
- `pyq.js`: the page. Files are kept in IndexedDB `icse_pq`. Bookmarks, marks and collections are in `S.pq` and travel with the account.
- If CISCE replaces a file, its SHA-256 changes and it is no longer recognised: run the tools again.

## Adding a year

`tools/pyq/`: put the official files in a folder outside the project, then `cut.mjs` (questions), `keycut.mjs` (answers), `build.mjs` (writes `pyq/`). Look at a sheet of cuts (`sheet.mjs`, `ksheet.mjs`) before publishing. The topic of each question comes from the rows of the 80/20 report.

Tests: `tests/s31_pyq.py`. With `ICSE_PAPERS` set to a folder of official files it also cuts real questions and makes real PDFs.

The paths in these tools start with `C:/pyq-source`: change them to where the official files and the 80/20 report are on your computer.

## Opening a question without any file

Each question links to CISCE's own PDF on cisce.org at the right page (`#page=`). On a computer it opens inside the page (`frame-src https://cisce.org` in `vercel.json`), on a phone in a new tab. Board papers are only in zips, so their questions open in the yearly report, which prints every question with its answer: `q[9]` is the page, found by `tools/pyq/qpage.mjs` (run it after `build.mjs`). Adding files is only for making one PDF.

## Our own answers

`pyq/own/<paper>.txt` holds answers written by ICSE Pro, only for papers where CISCE has published none (`o:1` in `papers.json`). Each starts with `## ` and the question code. The page always says they are ours, not official.
