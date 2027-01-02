# Browser tests

You need Google Chrome and Python:

    pip install -r requirements.txt

Then run from this folder:

    python3 server.py &   # serves the site on 127.0.0.1:8766
    python3 gem.py &      # fake AI (needed by t3)
    python3 gem2.py &     # fake AI (needed by t10, t12)
    python3 t12.py

The three photos some tests hand in are drawn by pics.py when they are missing, so a fresh copy of the project can run everything. Each push to GitHub runs every test too (.github/workflows/tests.yml).

Or let run.py start all of that and run the tests side by side (Windows, Mac or Linux):

    python run.py               every test
    python run.py t2 s0_simple  only these

Tests called s0, s1 and so on share kit.py and need run.py. s10 is saving on two devices (cloudkit.py is the pretend account server), s11 is My progress, s12 is opening without jumps, keyboard use and contrast, s13 is one student from sign-up to seeing an improvement. s14 is several photos, and English and Hindi essays, in Check my answer. s15 is the Mistakes page. s16 is changing the username, and keeping the common mistakes a student knows the same on every device. s17 is ticking one box for every chapter of a subject, and the names of the Hindi poems and stories (old work moves to the full names). s18 is a chapter that joins the lists later: students who already have a list get it once, and a deleted one stays deleted. s19 is a file that comes late, broken or not at all (a page must never say “Loading…” for ever).

s19 works out every question's answer from its own text, with formulas written separately from qgen-*.js (s19_keys.js), and compares it with the printed key, 300 times for each question maker. A new maker needs a solver there. s20 opens papers and half-finished answers saved before the answers were corrected (links_old.json, half_old.json).

s21 is the study timer, s22 is every window, signing out and the labels, s23 is the reading pages, s25 is starting up when a file cannot load, s26 is the small repairs of January 2027, and s27 is the best-of-5 sum in the guide and the app, the links between guides, the first screen and "Something wrong?". s28 is the living background and everything that answers a mouse, a finger or the keyboard: it also checks that none of it gets in the way, and that the site works without it. s29 is the account server being down for a while. s30 is the Notes page: it opens every chapter of every subject, and runs notes.py (the text of each chapter: names, sums, equations), notes_pdf.py --check (every chapter has a PDF, and it is not older than its notes) and notes_java.py (every Java program in the notes; it is left out on a computer without a JDK).

ICSE_JOBS is how many tests run at once and ICSE_MANY how many browsers one test may open. Both follow the number of processors. On a computer that is busy with other work, use ICSE_JOBS=3 ICSE_MANY=2: with too many browsers open, tests fail only because the computer is slow.

## Waiting

Do not write a test that is only right on a fast computer. In kit.py, `g.wait_for_timeout(n)` waits until the page itself is at rest: its own clock has passed n, no file is on its way, nothing that ends is still moving, and two frames have been drawn. For anything that takes longer, wait for the thing itself (`wait_for_selector`, `wait_for_function`). Never compare a time with a fixed number of milliseconds without room to spare.

This folder is not deployed (see .vercelignore).
