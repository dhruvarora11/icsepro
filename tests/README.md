# Browser tests

Run from this folder with Python, Playwright and Google Chrome:

    python3 server.py &   # serves the site on 127.0.0.1:8766
    python3 gem.py &      # fake AI (needed by t3)
    python3 gem2.py &     # fake AI (needed by t10, t12)
    python3 t12.py

Or let run.py start all of that and run the tests side by side (Windows, Mac or Linux):

    python run.py               every test
    python run.py t2 s0_simple  only these

Tests called s0, s1 and so on belong to the Stage 1 features. They share kit.py and need run.py.

This folder is not deployed (see .vercelignore).
