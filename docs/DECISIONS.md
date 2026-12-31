# Decisions for the owner

Nothing on this page is built. Each part says what the choice is, what each answer means, and what I would do.

## G-01: how reports of wrong questions reach you

Today "Something wrong?" makes a ready message and the student sends it to @icse.pro on Instagram, the only contact the site shows. The site stores nothing.

| Way | Good | Not so good |
|---|---|---|
| Instagram (today) | Works now. Nothing is stored | A student without Instagram cannot report. Reports sit among other messages |
| A table in Supabase | One tap for the student. All reports in one list | You must run `docs/question_reports.sql`, the site needs a small change, and the privacy page must say that reports are stored. A shared paper opened without an account cannot use it |
| Email | Anyone can write | Your address is public and will get spam. Use a new address made for this |

**Advice:** stay with Instagram for now. Change to the table if reports are few because students do not finish the message.

The SQL was tested on a local PostgreSQL, not on your database: 10 reports pass and the 11th is refused, 501 letters are refused, and neither a signed-in student nor a visitor can read, add to or delete from the table directly.

## G-04: installing the site, and using it offline

The specification asks for it. Your own list says "not to be built before the 2027 exams: offline mode". Your list was followed, so nothing was built.

- **For it:** an icon on the phone to come back to, and papers without internet.
- **Against it now:** the browser keeps a copy of the site. A mistake there can leave a student on an old version during the exams, and is hard to repair from here.
- **In between:** only the icon (a `manifest.webmanifest`, no offline copy). It is small and cannot hold back an update.

**Advice:** leave offline until after the last paper in March 2027. The icon alone is safe to add earlier.

## G-05: knowing whether the site helps

Today every page of the app is counted as "/". Nobody can see how many students reach a first paper.

If you agree, a database function could give the Admin page totals only:

- accounts that made a first paper within a day of joining
- accounts seen again after 1 day and after 7 days

It would never give a name or a row for one student, and would hide a total below 5. It needs SQL that you run, one line on the privacy page, and no new tracking in the browser.

**Advice:** yes to totals, no to anything that follows one student.

## X-01: Boyle's and Charles' law in Chemistry

These question makers in Mole Concept and Stoichiometry use the two laws: `gl1` and `gl2` with their variants, and `mc7`.

- Syllabus pages found on 31 December 2026 list Gay-Lussac's law and Avogadro's law under this chapter for Class 10, and "Study of Gas Laws" as a chapter of Class 9.
- These were other websites, not CISCE's own 2027 syllabus, so this is **not confirmed**.

**What is needed:** the ICSE 2027 Chemistry syllabus from cisce.org, or a Chemistry teacher, to say whether a Class 10 paper can ask for these sums.

**If they are out:** new papers stop using them and old links keep them. The code can already do this (`gone:1` in `qgen-chem.js`), so it is a change of a few lines.

**Advice:** ask a teacher this week. Until then they stay.

## Who checks Chemistry and Physics

Every answer but one kind (a construction with steps to draw) is now worked out twice by separate code, so the arithmetic is checked. Whether a question belongs in the syllabus, and whether its words are right, needs a teacher. This also decides C-05 (the charge "carried by" alpha particles: two choices are accepted now) and new theory questions (I-02).

## Not done, because nobody asked for it

I-01 (more explanations for wrong choices), I-02 (theory questions), I-03 (delete two unused pictures), I-05 (the leaked-password check, a switch in Supabase), I-06 (a web address of its own), and phase 7 (speed and structure), which must not go live between 8 February and 31 March 2027.
