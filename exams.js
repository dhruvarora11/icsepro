/* The exam plan: near the exams, Planner can show the days until the next paper in place of the week. Loaded only from two weeks before the first paper to the last one.
   It is only a view (S.xw: 1 on, 0 off, nothing: not asked yet). Tasks are ordinary planner tasks. Planning again replaces only tasks this site made that were not started:
   a task the student typed, changed, started or ticked always stays. Papers, dates and "now" in Indian time come from exP() and exNow() in index.html. */
window.XW = (function () {
  "use strict";
  var box = function () { return $("xwc"); }, gap = function (a, b) { return Math.round((pd(b) - pd(a)) / 864e5); }, r5 = function (m) { return Math.round(m / 5) * 5; }, last = "";
  /* n: the next paper, N: every paper on that day, f: the one after that, D: the days left to study before n */
  function state() {
    var P = exP(), w = exNow(), L = P.filter(function (x) { return !exOver(x.s); }), n = L[0]; if (!n) return null; var D = []; for (var d = w.d; d < n.d; d = padd(d, 1)) D.push(d);
    return { P: P, n: n, N: L.filter(function (x) { return x.d == n.d; }), f: L.filter(function (x) { return x.d > n.d; })[0], D: D, w: w, on: n.d == w.d && w.m >= n.a };
  }
  function left(q) {
    if (q.on) return "On now"; var m = gap(q.w.d, q.n.d) * 1440 + q.n.a - q.w.m, d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), u = function (n, w) { return n + "\u00a0" + w + (n == 1 ? "" : "s"); };
    return (d ? u(d, "day") + (h ? " " + u(h, "hour") : "") : h ? u(h, "hour") : u(Math.max(1, m), "minute")) + "\u00a0left";
  }

  /* chapters of a subject, the ones that need the student most first */
  function line(s) {
    return (S.ch[s] || []).map(function (c, i) {
      var K = CT(s), u = K.filter(function (k) { return !S.done[key(s, c, k)]; }), r = S.conf[s + "|" + c], k = pLeak(s, c), t = pTough(s, c);
      return { c: c, i: i, u: u, t: t, weak: r == 1 || k >= 2, v: (r == 1 ? 100 : 0) + Math.min(60, k * 6) + (K.length ? u.length / K.length * 50 : 0) + t * 10 - (r == 3 ? 60 : 0) };
    }).sort(function (a, b) { return b.v - a.v || a.i - b.i; });
  }
  function make(q) {
    var H = Math.max(1, Math.min(14, (S.pt && S.pt.h) || 4)) * 60, keep = S.tasks.filter(function (t) { return !(q.D.indexOf(t.date) >= 0 && t.auto && !t.d && !(t.sp > 0)); }), taken = {}, Q = {}, out = [];
    keep.forEach(function (t) { if (!t.d && !t.custom) taken[key(t.s, t.c, t.k)] = 1; });
    var fill = function (s, min, d, eve) {
      var z = Q[s] = Q[s] || { L: line(s), at: 0, round: 1 }, used = {}, x, m, k, own; if (min < 15) return;
      if (!z.L.length) { out.push(task(s, "", "Revision", Math.min(90, min), d, 0, 1, "Revise " + s)); return; }
      while (min >= 15) {
        if (z.at >= z.L.length) { z.at = 0; if (z.round++ == 1) z.L = z.L.slice().sort(function (a, b) { return b.weak - a.weak || b.t - a.t || a.i - b.i; }); }
        x = z.L[z.at]; if (used[x.c]) break; used[x.c] = 1; z.at++;
        k = eve || z.round > 1 ? "Revision" : x.u.filter(function (y) { return !taken[key(s, x.c, y)]; })[0] || "Revision"; own = x.u.indexOf(k) >= 0 && !taken[key(s, x.c, k)]; if (own) taken[key(s, x.c, k)] = 1;
        m = eve ? 20 : z.round > 1 ? (x.weak ? 45 : 35) : [30, 30, 40, 55][Math.round(x.t)]; m = Math.min(m, min); if (min - m < 15) m = min; min -= m; out.push(task(s, x.c, k, m, d, x.weak, !own));
      }
      if (min >= 5 && out.length && out[out.length - 1].s == s && out[out.length - 1].date == d) spread(out.filter(function (t) { return t.s == s && t.date == d; }), min);
    };
    q.D.forEach(function (d) {
      var eve = d == q.D[q.D.length - 1], paper = q.P.some(function (x) { return x.d == d; }), b = S.tg && S.tg[d] != null ? S.tg[d] : H, k = gap(d, q.n.d), m = eve || paper ? Math.max(30, Math.min(150, r5(b / 2))) : r5(b); if (d == q.w.d) m = Math.min(m, Math.max(30, r5(1320 - q.w.m))); /* nothing after 10 at night */
      m -= keep.reduce(function (a, t) { return a + (t.date == d ? t.m : 0); }, 0); if (m < 15) return;
      if (q.N.length > 1) { q.N.forEach(function (x, i, A) { var p = i == A.length - 1 ? m : r5(m / (A.length - i)); m -= p; fill(x.s, p, d, eve); }); return; }
      /* most of the time goes to the next paper; the one after it gets more when there is hardly a day between them */
      var sh = eve || !q.f ? 0 : gap(q.n.d, q.f.d) <= 2 ? .4 : k <= 3 ? .15 : .25, o = r5(m * sh); if (o < 25) o = 0; fill(q.n.s, m - o, d, eve); if (o) fill(q.f.s, o, d, false);
    });
    return { keep: keep, add: out };
  }
  function task(s, c, k, m, d, weak, own, title) { var t = { id: pid(), s: s, c: c, k: k, m: m, d: false, auto: 1, x: 1, date: d, pri: weak ? 2 : 1, sp: 0, wk: weak ? 1 : 0 }; if (own) t.custom = 1; if (title) t.title = title; return t; }
  function spread(L, m) { for (var i = 0; m >= 5 && i < 60; i++) { var t = L[i % L.length]; if (t.m < 90) { t.m += 5; m -= 5; } } }
  function plan() {
    var q = state(); if (!q) return; if (!q.D.length) { toast("Your paper is today. Your night-before sheet is all you need"); return; } var r = make(q); if (!r.add.length) { toast("These days are already full"); return; }
    S.tasks = r.keep.concat(r.add); PD = q.D[0]; PW = pWOff(PD); save(); renderTasks(true); toast("Your days are planned ✓");
  }

  var short = function (s) { return s == "Mathematics" ? "Maths" : s; }, names = function (q) { var A = q.N.map(function (x) { return short(x.s); }), z = A.pop(); return A.length ? A.join(", ") + " and " + z : z; };
  function row(d, q) {
    var L = tList(d), m = L.reduce(function (a, t) { return a + t.m; }, 0), n = L.filter(function (t) { return t.d; }).length, eve = d == q.D[q.D.length - 1];
    return '<button class="xwd' + (d == PD ? " on" : "") + '" aria-pressed="' + (d == PD) + '" data-d="' + d + '"><b>' + (d == q.w.d ? "Today" : pFmt(d)) + "</b><span>" + (L.length ? (n == L.length ? "All done ✓" : L.length + (L.length == 1 ? " task, " : " tasks, ") + phm(m) + (n ? ", " + n + " done" : "")) : "Nothing planned yet") + (eve ? "<br>Light evening" : "") + "</span></button>";
  }
  function draw() {
    var P = $("p-plan"), q = state(), on = !!q && S.xw === 1; P.classList.toggle("xwn", on); $("xwb").hidden = !q || S.xw !== 0; last = sig(q); if (!q || S.xw === 0) { box().innerHTML = ""; return; }
    if (!on) {
      var k = gap(q.w.d, q.n.d); box().innerHTML = '<div class="card"><h2>Your ' + (q.P[0] == q.n ? "first" : "next") + " paper is " + (k == 0 ? "today" : k == 1 ? "tomorrow" : "in " + k + " days") + '</h2><p class="mu">See the days before each paper, in place of the week. Your own tasks stay.</p><div class="row"><button data-ic="cal" id="xwy">Show my exam plan</button><button class="g" id="xwz">Not now</button></div></div>';
      $("xwy").onclick = function () { set(1); }; $("xwz").onclick = function () { set(0); }; return;
    }
    var T0 = q.D.length ? tList(q.D[0]) : [], done = q.D.some(function (d) { return tList(d).some(function (t) { return t.x; }); }), go1 = T0.filter(function (t) { return !t.d; })[0], main = "", M = q.D.slice(0, 7), R = q.D.slice(7), op = box().querySelector(".xwm"), om = box().querySelector(".xwo");
    if (q.on) main = '<p class="mu">All the best! This page moves on when the paper is over.</p>';
    else if (!q.D.length) main = '<button class="p" data-ic="print" id="xws">Open my night-before sheet</button>';
    else if (!done) main = '<button class="p" data-ic="spark" id="xwp">' + (q.D.length == 1 ? "Plan today for " : "Plan my days until ") + esc(names(q)) + "</button>";
    else if (go1) main = '<button class="p" data-ic="play" id="xwg">Start my next task</button>'; else if (T0.length) main = '<p class="mu">Today is done. Well done! Rest now.</p>';
    box().innerHTML = '<div class="card"><div class="nxe"><div><h2>Next paper</h2><b>' + esc(names(q)) + '</b><p class="mu">' + (TTX[q.n.s][5] && q.N.length < 2 ? esc(TTX[q.n.s][5]) + "<br>" : "") + ttFmt(q.n.d) + ", " + ttTime(TTX[q.n.s][1]) + '</p></div><strong id="xwt">' + left(q) + "</strong></div>" + main + '<div class="xwl">' + M.map(function (d) { return row(d, q); }).join("") + (R.length ? '<details class="xwm"' + ((op && op.open) || R.indexOf(PD) >= 0 ? " open" : "") + '><summary class="mu">' + R.length + (R.length == 1 ? " more day" : " more days") + "</summary>" + R.map(function (d) { return row(d, q); }).join("") + "</details>" : "") +
      '<div class="xwe"><b>' + (q.D.length ? pFmt(q.n.d) : "Today") + "</b><span>" + esc(names(q)) + " paper</span>" + (q.D.length ? q.N.map(function (x) { return '<button class="g" data-ic="print" data-s="' + esc(x.s) + '">Night-before sheet' + (q.N.length > 1 ? ": " + esc(short(x.s)) : "") + "</button>"; }).join("") : "") + "</div></div>" + '<p class="mu">' + (q.f ? "After that: " + esc(short(q.f.s)) + " on " + ttFmt(q.f.d) + ", " + (gap(q.n.d, q.f.d) == 1 ? "the very next day." : "with " + (gap(q.n.d, q.f.d) - 1) + (gap(q.n.d, q.f.d) == 2 ? " day" : " days") + " in between.") : "This is your last paper.") + "</p>" +
      '<details class="xwo"' + (om && om.open ? " open" : "") + '><summary class="mu">More options</summary><div class="row"><label>Study time a day <input id="xwh" type="number" min="1" max="14" value="' + ((S.pt && S.pt.h) || 4) + '" style="width:64px"> hours</label>' + (q.D.length ? '<button data-ic="cal" id="xwr">Plan these days again</button>' : "") + '<button class="g" id="xwx">Show the week instead</button></div></details></div>';
    var on1 = function (i, f) { if ($(i)) $(i).onclick = f; }; on1("xws", function () { nbGo(q.n.s); }); on1("xwp", plan); on1("xwr", plan); on1("xwg", function () { openTask(go1.id); }); on1("xwx", function () { set(0); });
    $("xwh").onchange = function () { S.pt = S.pt || {}; S.pt.h = Math.max(1, Math.min(14, +this.value || 4)); save(); };
    box().querySelectorAll("[data-s]").forEach(function (b) { b.onclick = function () { nbGo(b.dataset.s); }; });
    box().querySelectorAll("[data-d]").forEach(function (b) { b.onclick = function () { PW = pWOff(b.dataset.d); pSel(b.dataset.d); var n = box().querySelector('[data-d="' + b.dataset.d + '"]'); if (n) n.focus({ preventScroll: true }); }; });
  }
  function set(v) { S.xw = v; if (v) { var q = state(); if (q) { PD = q.D[0] || q.n.d; PW = pWOff(PD); } } save(); renderTasks(true); if (v) scrollTo(0, 0); else toast("The week is back. Your tasks are still there."); }
  /* the clock: only the time left changes, unless a new day has come or a paper is over */
  function sig(q) { return q ? q.w.d + q.n.s + q.on : ""; }
  function tick() { if (document.hidden) return; var q = state(); if (sig(q) != last) { render(); if (cur == "plan") renderTasks(true); else last = sig(q); } else if ($("xwt") && q) { var t = left(q); if ($("xwt").textContent != t) $("xwt").textContent = t; } }
  setInterval(tick, 20000); document.addEventListener("visibilitychange", tick);
  return { draw: draw, state: state, plan: plan, set: set, tick: tick, left: left };
})();
