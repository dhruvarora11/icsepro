# ICSE Pro audit, 30 December 2026

What was looked at: every page on a phone (390 px) and a computer (1366 px), as a new and as a busy student; the code; the database rules (read only); page speed on a slow phone; keyboard and screen-reader use; and how many students come back (numbers are in the report to the owner, not here).
Each problem below was seen happening, unless it says "read in the code".

## What the product is

A free study site for ICSE Class 10. One page (`index.html`) in plain JavaScript, no build step, hosted on Vercel. Accounts and saved work are in Supabase. Practice papers for Physics, Chemistry and Mathematics are made on the device from a question bank, with no AI. The AI tools need the student's own free key.

It already looked calm and consistent, and the tools already hand over to each other. So this is an improvement, not a rebuild.

## Critical

1. **Work is lost when a student uses two devices.** Each save replaced everything online. Marks saved on a phone disappeared when an open laptop saved next. *Fixed: the two copies are joined.*

## High

2. **Good practice counts for nothing.** Finishing a paper on screen kept only the marks that were lost. A chapter marked weak stayed weak for ever, even after full marks. The planner, Home and Ask all used that. *Fixed: one record of real marks (`learn.js`), read by every tool, and a page that shows it.*
3. **There is no revision after a chapter is ticked.** With everything ticked, the planner said "Nothing left to plan", in the weeks when revision matters most. *Fixed: chapters come back for revision, sooner when the exam is near.*
4. **The first screen did not show what is different here.** *Improved: clearer points and one worked example. Accounts stay required, which the owner decided on 29 December 2026.*
5. **The page jumps while it opens.** Layout shift 0.945 on Home and 0.474 on the daily puzzle (good is under 0.1). The footer is drawn first and then pushed away. *Fixed: nothing moves now, and `s12_smooth.py` checks it.*
6. **Work left on a shared device goes to the next account** made on it (read in the code). *Fixed: it moves once.*

## Medium

7. A backup leaves out the student's own tick boxes and the exam plan choice. *Fixed.*
8. Deleting a chapter takes one tap and cannot be undone. *Fixed: Undo.*
9. A renamed chapter loses its tasks and mistakes. *Fixed.*
10. Papers opened on another device, and older ones, lose their answers. *Fixed: they are made again from the paper's link.*
11. Progress is folded away at the bottom of Home, and there is no page that shows how each chapter is going. *Fixed: My progress. On Home the short version stays under “See my progress”, closed at first.*
12. Planner rows, subject boxes and the marks table cannot be used from the keyboard. There is no way to skip the menu. *Fixed.*
13. Text of finished tasks is too faint (contrast 2.0 to 2.5, the minimum is 4.5). *Fixed.*

## Low

14. Open and closed sections were forgotten after each visit, because the daily puzzle used the same storage name. *Fixed.*
15. Two elements shared one id. *Fixed.*
16. The tick boxes on the sign-up form were 2 px wide on computers. *Fixed.*
17. Every redraw made the browser lay out the whole page in the middle of its work. *Fixed.*
18. The setup notes could be read by anyone on the live site. *Fixed in `.vercelignore`.*

## Checked and fine

- Every table has row-level security, and each student can only reach their own row. Future challenge papers are hidden by the database. The two keys in the code are meant to be public.
- Security headers and a content policy are in place. Text from backups and links is cleaned before it is shown.
- No page errors on any page. Every button and field has a name for screen readers.

## Limits that need a person

- A few account settings can only be changed in the Supabase dashboard. They are in the report to the owner.
- Instant papers do not cover Biology, Spectrum, Electro-magnetism, Analytical Chemistry, Electrolysis, Loci or Constructions.
- Full Maths mocks say 2 h 30 min, but the 2027 paper is 3 h. The text is part of every shared link, so changing it would break links students have already sent.
