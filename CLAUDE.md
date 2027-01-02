# ICSE Pro

Free study site for ICSE Class 10 students in India. Live at icsepro.vercel.app.

## How it is built

- Plain HTML, CSS and JavaScript. No framework, no build step, no package.json. `index.html` is the whole app.
- `cloud.js` talks to Supabase (accounts and saved work). Everything a student saves is one object, `S`, kept in localStorage and copied to one row per student.
- `qgen.js` and `qgen-*.js` make practice papers on the device with no AI. `onscreen.js` lets a student answer one on screen.
- `learn.js` turns a student’s own marks into a level for each chapter. Every tool asks it, so ask it too instead of working out “weak” again. `progress.js` draws the My progress page and loads only when it is opened.
- `ask.js` is the search and Ask box. `traps.js`, `sheet.js`, `exams.js` and `format.js` load only when needed.
- `bf5.js` holds the best-of-5 sum, for the app and for the guide’s calculator. `report.js` makes the “Something wrong?” message; it sends and stores nothing.
- The reading pages (about, privacy, terms, 404, `guides/`) share `pages.css` and have no styles of their own.
- `alive.js` is the living background: one design, the same file on every page. It is decoration, so every page must work without it. It sits behind the page, never takes a click, and answers only on empty background. The choices (on or off, low, medium or high, small sounds) are in `icse_ui` on the device and are set in Colours and background. What was weighed and left out is in `docs/ALIVE.md`. Real progress reaches it through `live` in the motion layer: never call it for something that did not happen.
- Load such a file with `useJS` (in `md.js`), never with a script tag of its own. It asks again on a new connection when no answer comes, so no page says “Loading…” for ever.
- Mistakes (`p-ml`, under More) has two parts: the student’s own list, and the common ones in `traps.js`, written in our own words from CISCE’s reports. A card for a chapter that no report mentions uses the report key `own`, and the page says that we wrote it. A chapter with no card must be listed in `TC0` in `index.html` (today none). The cards a student knows are in `S.tk`; which cards were shown stays on the device. `f` on an entry in `S.leaks` is the day the student marked it fixed.
- Check my answer keeps an answer, an English essay and a Hindi essay apart (`CKD`, `CKE`). The English and Hindi essays have a prompt each (`ckEP`, `ckHP`).
- The username is only a name online: students sign in with their email. `CL.rename` asks the database function in `docs/change_username.sql`. On a device-only account it is also the sign-in name and part of every key, so `reLocal` moves the keys in `UKS`. A new `icse_…:<user>` key must go in `UKS` and in `wipe` too.
- A chapter’s name is the key of a student’s work. To rename one in `SYL`, move the old work too, as `hindiN` does, and change it in `traps.js`.
- A new chapter in `SYL` reaches students who already have a list only through `SYN` in `index.html` (`newCh`). It adds the chapter once and notes that in `S.syA`, so a deleted chapter stays deleted.
- The Question Bank (`#pyq`) is `pyq.js`, loaded when it is opened, with `pyq/papers.json` and one file of positions for each subject. It never holds a CISCE paper, question or answer: read `docs/PYQ.md` before touching it. `vendor/pdf/` has pdf-lib and pdf.js, loaded only there.
- The Notes page (`#notes`) is `notes.js`, loaded when it is opened. Each chapter in `SYL` has one file in `notes/<subject>/`, and `tests/notes.py` checks them all and writes `notes/index.js`. How to write one is in `docs/NOTES.md`. After a change to a chapter run it, and raise `NTV` in `index.html`. Then run `python tests/notes_pdf.py`, which makes the PDF of the chapter again (`--all` after a change to the print style). A new chapter in `SYL` needs a file, or the check fails. Open notes from elsewhere with `ntGo(subject, chapter)`, after asking `ntHas`.
- What a student did in Notes is in `S.nt`: `p` how far each chapter was read, `b` bookmarks, `k` cards they know, `l` the chapter read last. When two devices disagree, the larger number wins.
- AI tools use the student's own key, straight from their browser. The site never holds a key.

## Rules

- Never add a secret to the code. The Supabase URL and publishable key are public by design. Every table needs row-level security.
- Never replace the online copy blindly. Save through `cloudSync`, which joins two devices' work (`CL.join`). When the server does not take a save, `csLater` asks again by itself, with longer and longer waits. Only a real “no” from the account server signs a student out, never an error page or silence.
- A new field in `S` must also go in `KEEP` (backups). If it is a record of work, add it to `RECS` in `cloud.js` too.
- Do not change question wording in `qgen-*.js`. Shared links rebuild a paper from its question ids and check that it is the same. To correct an answer, return the old one as `old` too, so old links still match and show the new one (`Che~ph5`). To retire a maker, tag it `gone:1`; never delete it or reuse its id.
- Open every window with `openDlg` and close it with `closeDlg`. They keep the focus inside, close on Escape and give the focus back. The single number keys do nothing.
- When a student’s work is taken off a device, set `GONE` first and then call `forget`. A save still on its way, in this tab or another, may not write it back.
- Study time is added only by `tCredit`, once for each session. A running timer is kept in `icse_tm:<user>`.
- A sign-in box is made with `FL`, which gives it a visible label. A subject’s colour comes from `colOf`.
- A start-up script needs `onerror="noStart()"` and a place in `canStart`, unless the site works without it (`ask.js`, `md.js`).
- Never call our questions official or invent a CISCE marking scheme.
- Decided by the owner: students need an account (no guest mode), seven tabs on a computer and six on a phone (Notes and PYQs beside Planner, asked for on 2 January 2027; on a phone PYQs is a card on Home and the first line of More), Home shows Do this next, Next exam, Today’s tasks, Notes and Question Bank (asked for on 2 January 2027), and progress sits under “See my progress”. Results of the daily puzzle stay on the device.
- Motion is an answer to something: a hover, a focus, a press, real progress. At rest the pages look the same as without it. Everything that moves sits under `.mo`, which is off for people who asked for less motion and in low-power mode. Card light and leaning obey `data-tilt`. No sound unless a student switched sounds on.
- Do not read `innerWidth` or element sizes inside `render()`. It makes the browser lay out the page twice. Use `matchMedia`.
- Write for a 15-year-old: short, plain sentences. No fake urgency, no guilt about streaks.
- One highlighted button (`.p`) on each screen. No sideways scrolling, no text under 12 px, tap targets at least 44 px on phones.
- After changing a script loaded with `?v=`, raise its number.

## Tests

`python tests/run.py` runs everything in real Chrome with a pretend server. `python tests/run.py s10_sync` runs one. See `tests/README.md`.

## Going live

A push to GitHub does not publish anything. Going live is a separate step on Vercel and needs the owner's word.
