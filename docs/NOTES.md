# Notes: how they work, and what is done

Every chapter in `SYL` (in `index.html`) has one file of notes in `notes/<subject>/<chapter>.md`. `notes.js` turns the file into the page `#notes`. `python tests/notes.py` checks every file and makes `notes/index.js`, the list that the page reads. Run it after every change to a chapter, and raise `NTV` in `index.html` so that browsers take the new list.

File names come from the chapter name. Hindi names are in `notes/files.json`. How often a chapter was asked is in `notes/papers.json`: `[in how many of the last 5 papers, average marks when it came]`, counted from the question database of the 80/20 report. 0 marks means that the marks depend on which book a student chose, so the page gives only the count. A third number is there when fewer than five papers had these texts (English Literature changed in 2025). The commerce subjects have no counts, because those papers are not in the database.

`python tests/notes_java.py` compiles and runs every Java program in the notes and compares what it prints with the ` ```out ` block under it. `%% in: 5 7` after a program is what the student types.

## How to write a chapter

| At the start of a line | What it makes |
|---|---|
| `# Name` | the chapter name, exactly as in `SYL`. Always the first line |
| `> text` | the grey “Start here” box |
| `## Heading` | a part of the chapter. The contents, bookmarks and progress use it |
| `!! text` | “Learn this”: words to know by heart |
| `>> text` | “Exam tip” |
| `Word :: meaning` | a key word. It is also a flashcard, and it is in the key words of the subject |
| `= formula \| what the letters mean` | a formula. It is also on the formula sheet |
| `~ A + B --(heat)--> C \| name \| remark` | a chemical equation, with its name and, if you like, a short remark. `tests/notes.py` checks that it balances. `<=(Fe)=>` goes both ways |
| `=> one \| two \| three` | steps with arrows |
| `E: question` then `S: line` | a solved example. Leave an empty line after it, or the next words become part of it |
| `Q2: question` then `A: answer` | a question for the test, here for 2 marks |
| `^ text` | the words under a figure |
| `%% 40*0.15 == 6` | a check. Nobody sees it, but a wrong sum stops `tests/notes.py`. `~=` is for rounded numbers |

Everything else is ordinary text for `MD.fmt`: **bold**, tables, bullets, `$maths$`, and figures like `{"type":"coord",…}`. Bold words are hidden when a student presses “Hide key words”, so make bold what is worth recalling.

Blocks: ` ```java ` for a program, ` ```out ` for what it prints, and ` ```draw width height what it shows ` for a figure. One shape goes on each line: `l` line, `d` dashed line, `a` arrow with its name at the tip, `A` arrow with two heads, `v` line with an arrow in the middle, `c` circle, `f` dot, `e` ellipse, `r` box, `q` box with round corners, `t` `s` `n` words in the middle, from the left, from the right, `T` `S` bold words, `p` path, `z` polygon. `C E R Q P Z` are the same shapes filled. A colour goes after a full stop: `a.p` violet, `.r` red, `.b` blue, `.n` green, `.o` orange, `.g` grey. `;` starts a new line in words.

` ```mol ` draws structures, one on a line: `C-C(d:CH3)-C | 2-methylpropane | C4H10`. A fourth part is a heading over the drawing, as in `| Alcohol: –OH (-ol)`. Branches go up (`u:`) or down (`d:`), `=` and `#` are double and triple bonds, and the hydrogens are filled in. `tests/notes.py` compares it with the formula. ` ```lewis ` draws electron dots: `Water | O 2, l H 1 0, d H 1 0` is the middle atom with its lone pairs, then each neighbour with its side, shared pairs and lone pairs.

` ```svg ` holds a drawing made by hand. ` ```svg wide ` is for computers and paper, and a ` ```draw narrow ` after it is the same drawing for phones. A drawing with letters (`{"type":"std",…}`) needs the names under it: `^ A cornea, B iris`. A blank to fill in is five `_`.

Rules: our own words, short plain sentences, no long dashes. Never copy a poem, a story or a textbook. Nothing here is official. “Mistakes the examiners reported” is added by the page from `traps.js`.

## The PDF of each chapter

“Open as PDF” in a chapter opens a file from `notes/pdf/`. `python tests/notes_pdf.py` makes the files that are missing or old (after a change to a chapter or to its mistakes in `traps.js`), `--all` makes all of them in under a minute (after a change to the print style in `notes.js`), and `--check` only looks. The look is the one of the sample notes for Organic Chemistry that the owner chose: the sizes and colours are in the print style at the end of `notes.js`, and what only paper needs (drawings beside the words, answers in one short run, headings that stay with their text) is `PAPER` in `tests/notes_pdf.py`.

## What is done

| Subject | Chapters | State |
|---|---|---|
| Physics | 12 | done |
| Chemistry | 12 | done |
| Biology | 14 | done |
| Mathematics | 18 | done |
| Computer Applications | 15 | done |
| History & Civics | 15 | done |
| Geography | 11 | done |
| Economics | 14 | done |
| Economic Applications | 9 | done |
| Commercial Applications | 12 | done |
| English Language | 9 | done |
| English Literature | 13 | done |
| Hindi | 19 | done |
| **All** | **173** | written 2 January 2027, no teacher has read them yet |

Where the facts come from: the CISCE syllabus for 2027, the board papers and examiners’ reports of 2023 to 2026, and for a few stories and new laws public web pages. No textbook was at hand, so Hindi and English Literature deserve the first look by a teacher. Two numbers in Civics changed in 2026 (judges of the Supreme Court, the largest size of the Lok Sabha); the notes tell the student to ask the teacher which to write.
