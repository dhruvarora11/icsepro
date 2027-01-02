# Notes: how they work, and what is done

Every chapter in `SYL` (in `index.html`) has one file of notes in `notes/<subject>/<chapter>.md`. `notes.js` turns the file into the page `#notes`. `python tests/notes.py` checks every file and makes `notes/index.js`, the list that the page reads. Run it after every change to a chapter, and raise `NTV` in `index.html` so that browsers take the new list.

File names come from the chapter name. Hindi names are in `notes/files.json`. How often a chapter was asked is in `notes/papers.json`: `[in how many of the last 5 papers, average marks]`, counted from the question database of the 80/20 report.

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
| `~ A + B --(heat)--> C \| note` | a chemical equation. `tests/notes.py` checks that it balances. `<=(Fe)=>` goes both ways |
| `=> one \| two \| three` | steps with arrows |
| `E: question` then `S: line` | a solved example |
| `Q2: question` then `A: answer` | a question for the test, here for 2 marks |
| `^ text` | the words under a figure |
| `%% 40*0.15 == 6` | a check. Nobody sees it, but a wrong sum stops `tests/notes.py`. `~=` is for rounded numbers |

Everything else is ordinary text for `MD.fmt`: **bold**, tables, bullets, `$maths$`, and figures like `{"type":"coord",…}`. Bold words are hidden when a student presses “Hide key words”, so make bold what is worth recalling.

Blocks: ` ```java ` for a program, ` ```out ` for what it prints, and ` ```draw width height what it shows ` for a figure. One shape goes on each line: `l` line, `d` dashed line, `a` arrow with its name at the tip, `A` arrow with two heads, `v` line with an arrow in the middle, `c` circle, `f` dot, `e` ellipse, `r` box, `q` box with round corners, `t` `s` `n` words in the middle, from the left, from the right, `T` `S` bold words, `p` path, `z` polygon. `C E R Q P Z` are the same shapes filled. A colour goes after a full stop: `a.p` violet, `.r` red, `.b` blue, `.n` green, `.o` orange, `.g` grey. `;` starts a new line in words.

` ```mol ` draws structures, one on a line: `C-C(d:CH3)-C | 2-methylpropane | C4H10`. Branches go up (`u:`) or down (`d:`), `=` and `#` are double and triple bonds, and the hydrogens are filled in. `tests/notes.py` compares it with the formula. ` ```lewis ` draws electron dots: `Water | O 2, l H 1 0, d H 1 0` is the middle atom with its lone pairs, then each neighbour with its side, shared pairs and lone pairs.

Rules: our own words, short plain sentences, no long dashes. Never copy a poem, a story or a textbook. Nothing here is official. “Mistakes the examiners reported” is added by the page from `traps.js`.

## What is done

| Subject | Chapters | State |
|---|---|---|
