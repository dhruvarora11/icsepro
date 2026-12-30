/* ICSE Pro: what a student's own marks say about each chapter. Every tool asks here, so they can never disagree.
   S.ev  one line for each chapter in each marked paper or answer: {d day, s subject, c chapter ("" = the whole paper), g marks got, o out of, k kind, p paper id}
         kinds: p practice on screen, x timed exam, c answer checker, b boss challenge, d daily puzzle
   S.rv  the last day a chapter was studied: {"Physics|Force":"2027-01-05"}
   S.cd  how many results a chapter had when the student rated it. A rating counts until newer marks come in.
   Nothing here is a guess: a level is the marks of the newest results, up to about 10 marks, and those marks are always shown next to it. */
(function () {
  "use strict";
  var CAP = 500, FULL = 10, MIN = 5, NAME = ["No marks yet", "Needs work", "Getting there", "Strong"], IX = null, IA = null, IL = -1;
  var key2 = function (s, c) { return s + "|" + c; }, ok = function (x) { return x && typeof x == "object" && x.o > 0 && x.g >= 0 && x.g <= x.o && typeof x.s == "string" && typeof x.d == "string"; };
  function all() { if (!Array.isArray(S.ev)) S.ev = []; return S.ev; }
  /* results by chapter, oldest first. Built again only when the list has changed */
  function index() { var A = all(); if (IA === A && IL === A.length) return IX; IX = {}; IA = A; IL = A.length; A.filter(ok).map(function (x, i) { return [x, i]; }).sort(function (a, b) { return a[0].d < b[0].d ? -1 : a[0].d > b[0].d ? 1 : a[1] - b[1]; }).forEach(function (a) { var k = key2(a[0].s, a[0].c || ""); (IX[k] = IX[k] || []).push(a[0]); }); return IX; }
  function fresh() { IA = null; }
  function level(g, o) { return o < MIN ? 0 : g / o < .5 ? 1 : g / o < .8 ? 2 : 3; }
  /* the newest results of a chapter, up to about 10 marks. skip: leave this paper out */
  function sum(s, c, skip) { var L = index()[key2(s, c)] || [], g = 0, o = 0, n = 0, kinds = "", last = "", i; for (i = L.length - 1; i >= 0 && o < FULL; i--) { if (skip && L[i].p === skip) continue; g += L[i].g; o += L[i].o; n++; kinds += L[i].k; if (!last) last = L[i].d; } return { g: g, o: o, n: n, all: L.length, last: last, kinds: kinds, lv: level(g, o) }; }
  /* 1 needs work, 2 getting there, 3 strong, 0 not known. by: who says so */
  function look(s, c) { var k = key2(s, c), r = (S.conf || {})[k] || 0, x = sum(s, c), mine = r && (S.cd || {})[k] >= x.all; return !x.lv || mine ? { lv: r, by: r ? "you" : "", x: x, r: r } : { lv: x.lv, by: "marks", x: x, r: r }; }
  function lv(s, c) { return look(s, c).lv; }
  function rate(s, c, v) { var k = key2(s, c); S.conf[k] = v; (S.cd = S.cd || {})[k] = sum(s, c).all; }
  function num(n) { return String(Math.round(n * 2) / 2); }
  function say(s, c) { var x = sum(s, c); if (!x.n) return ""; var pap = /[pxb]/.test(x.kinds), an = /[cd]/.test(x.kinds), w = pap && an ? "papers and answers" : an ? x.n == 1 ? "answer" : "answers" : x.n == 1 ? "paper" : "papers"; return num(x.g) + " of " + num(x.o) + " marks in your last " + (x.n == 1 ? "" : x.n + " ") + w; }

  /* ---------- adding results ---------- */
  /* L: [{s, c, g, o}]. The same paper is never counted twice. Practice tasks for these chapters are ticked in the plan; their titles come back. */
  function add(L, k, p) {
    var t0 = today(), T = []; drop(p, 1); L = L.filter(function (x) { return x.o > 0; }); L.forEach(function (x) { all().push({ d: t0, s: x.s, c: x.c || "", g: Math.max(0, Math.min(x.o, x.g)), o: x.o, k: k, p: p }); touch(x.s, x.c); });
    if (S.ev.length > CAP) S.ev = S.ev.slice(-CAP); if (/[px]/.test(k)) S.tasks.forEach(function (t) { if (!t.d && t.pr && t.date <= t0 && L.some(function (x) { return x.s === t.s && x.c === t.c; })) { t.d = true; t.ep = p; T.push(tTitle(t)); } }); fresh(); return T;
  }
  function has(p) { return all().some(function (x) { return x.p === p; }); }
  function drop(p, quiet) { S.ev = all().filter(function (x) { return x.p !== p; }); if (!quiet) S.tasks.forEach(function (t) { if (t.ep === p) { t.d = false; delete t.ep; } }); fresh(); }
  function touch(s, c) { if (c && (S.ch[s] || []).indexOf(c) >= 0) (S.rv = S.rv || {})[key2(s, c)] = today(); }
  /* the daily puzzle is another page, so it leaves its result on this device for the next visit here */
  function daily() { var L, n = 0; try { L = JSON.parse(localStorage.getItem("icse_dev") || "[]"); localStorage.removeItem("icse_dev"); } catch (e) { return; } if (!Array.isArray(L)) return; L.slice(-20).forEach(function (x) { if (!x || !/^\d{4}-\d\d-\d\d$/.test(x.d) || (S.ch[x.s] || []).indexOf(x.c) < 0 || has("d" + x.n)) return; all().push({ d: x.d, s: x.s, c: x.c, g: x.g ? 1 : 0, o: 1, k: "d", p: "d" + (+x.n) }); n++; }); if (n) { fresh(); save(); } }

  /* ---------- when to revise ---------- */
  /* People remember most when they come back after about a tenth to a fifth of the time that is left (Cepeda and others, 2008). Weak chapters come back sooner. */
  function gap(s, c) { return Math.max(2, Math.min(30, Math.round(days(s) * [.12, .06, .12, .2][lv(s, c)]))); }
  function last(s, c) { var a = (S.rv || {})[key2(s, c)] || "", b = sum(s, c).last; return a > b ? a : b; }
  function begun2(s, c) { return CT(s).some(function (k) { return S.done[key(s, c, k)]; }) || !!sum(s, c).n; }
  /* how many times over its gap a chapter is on day d: 1 or more means it is time. 0 when no date is known */
  function due(s, c, d) { var l = last(s, c); if (!l || !begun2(s, c)) return 0; return Math.round((pd(d || today()) - pd(l)) / 864e5) / gap(s, c); }
  function open(o) { return SUBS.filter(function (s) { return (!o || !o.length || o.indexOf(s) >= 0) && !exOver(s); }); }
  function dueL(o, d) { var L = []; open(o).forEach(function (s) { (S.ch[s] || []).forEach(function (c) { var r = due(s, c, d); if (r >= 1) L.push({ s: s, c: c, r: r, lv: lv(s, c), n: Math.round((pd(d || today()) - pd(last(s, c))) / 864e5) }); }); }); return L.sort(function (a, b) { return (a.lv == 1 ? 0 : 1) - (b.lv == 1 ? 0 : 1) || b.r * 9 / (9 + days(b.s)) - a.r * 9 / (9 + days(a.s)); }); }
  var ago = function (n) { return n == 0 ? "today" : n == 1 ? "yesterday" : n + " days ago"; };

  /* Revision for one day of the plan. more: there are chapters still to learn, so revision only takes its share, which grows as the first paper comes near. */
  function plan(date, H, taken, more) {
    var near = Math.min.apply(null, open().map(days).concat(99)), L = dueL(null, date), seen = {}, out = [], n, m;
    if (!more && !L.length) { open().forEach(function (s) { (S.ch[s] || []).forEach(function (c) { L.push({ s: s, c: c, lv: lv(s, c), l: last(s, c), t: pTough(s, c), dy: days(s) }); }); }); L.sort(function (a, b) { return (a.lv || 2) - (b.lv || 2) || (a.l < b.l ? -1 : a.l > b.l ? 1 : 0) || a.dy - b.dy || b.t - a.t; }); }
    if (!L.length) return out; if (more && H < 45) { if (near > 30 && !(L[0].r >= 2)) return out; n = 1; m = H; } else { n = Math.max(more ? Math.round(H * (near <= 30 ? .5 : near <= 60 ? .3 : .2) / 25) : Math.ceil(H / 30), 0); m = more ? 25 : Math.max(15, Math.floor(H / Math.max(1, n) / 5) * 5); }
    L.forEach(function (x) { if (out.length >= n || seen[x.s] >= Math.max(1, Math.ceil(n / 2))) return; var pr = noAI(x.s, x.c), k = pr ? "Practice" : "Revision", q = key(x.s, x.c, k); if (taken.has(q) || taken.has(key(x.s, x.c, pr ? "Revision" : "Practice"))) return; seen[x.s] = (seen[x.s] || 0) + 1; out.push({ s: x.s, c: x.c, k: k, title: (pr ? "Practise " : "Revise ") + x.c, m: m, d: false, auto: 1, date: date, id: pid(), pri: x.lv == 1 ? 2 : 1, sp: 0, rv: 1, pr: pr ? 1 : 0 }); });
    return out;
  }

  /* ---------- for Home, the planner and Ask ---------- */
  /* how much a chapter needs work, and why, in words */
  function need(s, c) { var a = look(s, c), lost = (S.leaks || []).reduce(function (n, x) { return n + (x.s == s && x.c == c ? lkM(x) : 0); }, 0); if (a.lv == 3) return { v: 0, why: "" }; return a.lv == 1 ? { v: 100 + lost, why: a.by == "you" ? "You marked this chapter weak." : "You got " + say(s, c) + "." } : { v: lost, why: lost ? a.by == "marks" ? "You got " + say(s, c) + "." : "You have lost marks here before." : "" }; }
  function weak(o) { var L = []; open(o).forEach(function (s) { (S.ch[s] || []).forEach(function (c) { var n = need(s, c); if (n.v) L.push({ s: s, c: c, v: n.v, why: n.why, lv: lv(s, c) }); }); }); return L.sort(function (a, b) { return b.v - a.v; }); }
  /* a subject's average in practice, out of 100, once there are 20 marks to go by */
  function avg(s) { var g = 0, o = 0, A = all(), i; for (i = A.length - 1; i >= 0 && o < 60; i--) if (ok(A[i]) && A[i].s === s) { g += A[i].g; o += A[i].o; } return o >= 20 ? g / o * 100 : null; }
  /* one entry for each marked paper: its chapters added up, oldest first */
  function papers(sub) { var by = {}, L = []; all().forEach(function (x) { if (!ok(x) || (sub && x.s != sub) || SUBS.indexOf(x.s) < 0) return; var p = by[x.p]; if (!p) L.push(p = by[x.p] = { p: x.p, d: x.d, s: x.s, k: x.k, g: 0, o: 0, c: [] }); p.g += x.g; p.o += x.o; if (x.c) p.c.push(x.c); }); return L.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return a[0].d < b[0].d ? -1 : a[0].d > b[0].d ? 1 : a[1] - b[1]; }).map(function (a) { return a[0]; }); }
  window.LN = { papers: papers, NAME: NAME, all: all, ok: ok, index: index, fresh: fresh, sum: sum, look: look, lv: lv, rate: rate, num: num, say: say, add: add, has: has, drop: drop, touch: touch, daily: daily, gap: gap, last: last, due: due, dueL: dueL, ago: ago, plan: plan, need: need, weak: weak, avg: avg, open: open, level: level };
})();
