/* ICSE Pro: answer a paper on the screen or as a timed exam, mark it, and log the marks that were lost.
   Works only with papers made by qgen.js, because those carry their own answers. No AI, and nothing here is sent anywhere.
   A paper is rebuilt from its own link, so only the answers are kept, on this device, under icse_os:<user>. */
(function () {
  "use strict";
  var P = null, R = null, box = null, sel = -1; /* P: the paper, R: what the student did, sel: the choice tapped but not checked yet */
  var KEY = function () { return "icse_os:" + (USER || "guest"); }, idOf = function (l) { return String(l).slice(5, 15); };
  var rom = function (n) { return ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx"][n] || String(n + 1); }, alp = function (n) { return String.fromCharCode(97 + n); };
  var mk = function (n) { return n + (n == 1 ? " mark" : " marks"); };

  /* ---------- what is kept ---------- */
  function all() { try { var o = JSON.parse(localStorage.getItem(KEY()) || "{}"); return o && typeof o == "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
  function keep() {
    var o = all(), L = steps(); R.w = Date.now(); R.n = [L.filter(function (s) { return done(s); }).length, L.length + left()]; o[P.id] = R;
    Object.keys(o).sort(function (a, b) { return (o[b].w || 0) - (o[a].w || 0); }).slice(8).forEach(function (k) { delete o[k]; });
    try { localStorage.setItem(KEY(), JSON.stringify(o)); } catch (e) { }
  }
  /* a saved record can only hold what this file writes: anything else in it is dropped */
  function clean(r, l) {
    var o = { l: l, at: 0, a: {}, pk: null, e: 0, un: 0, h: P.sub + " · " + P.title }, k, x, t; if (!r || r.l != l) return o;
    if (r.x && (t = cleanX(r.x))) o.x = t; if (r.sv >= 0 && r.sv <= 100) o.sv = Math.round(r.sv);
    P.qs.forEach(function (q, i) { q.parts.forEach(function (p, j) { k = i + "." + j; x = r.a && r.a[k]; if (!x) return; var y = {}; if (p.opts && x.c >= -1 && x.c < p.opts.length) y.c = Math.floor(x.c); if (x.s) y.s = 1; if (x.m >= 0 && x.m <= p.m) y.m = Math.floor(x.m); if (x.r >= 0 && x.r < LR.length) y.r = Math.floor(x.r); o.a[k] = y; }); });
    if (P.pick && Array.isArray(r.pk)) o.pk = r.pk.filter(function (i, n, a) { return P.qs[i] && P.qs[i].sec == "B" && a.indexOf(i) == n; }).slice(0, P.pick);
    o.e = r.e ? 1 : 0; o.un = r.un ? 1 : 0; if (r.fx) o.fx = 1; o.at = Math.max(0, Math.min(steps0(o).length - 1, Math.floor(r.at) || 0)); return o;
  }
  /* the exam clock: s when reading began, r and w how long reading and writing last, k when writing was started early, e when it ended, o 1 if time ran out,
     c the question open now and since when, q the time spent on each question, f flagged, d done, p the Section B questions chosen, v 1 once marking has begun */
  function cleanX(x) {
    var n = function (v, a, b) { return typeof v == "number" && v >= a && v <= b ? v : 0; }, i = function (v) { return Math.floor(v) === v && v >= 0 && v < P.qs.length; }, L = function (v) { return Array.isArray(v) ? v.filter(function (z, j) { return i(z) && v.indexOf(z) == j; }) : []; };
    var y = { s: n(x.s, 1, 9e15), r: n(x.r, 0, 36e5), w: n(x.w, 6e4, 36e6), k: n(x.k, 0, 9e15), e: n(x.e, 0, 9e15), o: x.o ? 1 : 0, c: null, q: {}, f: L(x.f), d: L(x.d), p: L(x.p).filter(function (z) { return P.qs[z].sec == "B"; }), v: x.v ? 1 : 0 };
    if (!y.s || !y.w) return null; if (Array.isArray(x.c) && i(x.c[0]) && n(x.c[1], 1, 9e15)) y.c = [x.c[0], x.c[1]]; else if (!y.e) y.c = [0, y.s]; Object.keys(x.q || {}).forEach(function (k) { if (i(+k)) y.q[k] = n(x.q[k], 0, 36e6); }); return y;
  }

  /* ---------- the steps: one part of a question at a time, and one step to choose the Section B questions ---------- */
  function steps0(r) {
    var L = [], asked = false; P.qs.forEach(function (q, i) {
      if (P.pick && q.sec == "B") { if (!asked) { asked = true; L.push({ pick: 1 }); } if (!r.pk || r.pk.indexOf(i) < 0) return; }
      q.parts.forEach(function (p, j) { L.push({ i: i, j: j, q: q, p: p, k: i + "." + j }); });
    }); return L;
  }
  function steps() { return steps0(R); }
  /* how many steps are still hidden because the Section B questions are not chosen yet */
  function left() { return P.pick && !R.pk ? P.qs.filter(function (q) { return q.sec == "B"; }).slice(0, P.pick).reduce(function (n, q) { return n + q.parts.length; }, 0) : 0; }
  function ans(s) { return R.a[s.k] || {}; }
  function done(s) { return s.pick ? !!R.pk : ans(s).m >= 0; }
  function name(s) { var q = s.q; return "Question " + q.n + (q.kind == "one" ? "" : " (" + (q.kind == "obj" || q.kind == "mcq" ? rom(s.j) : alp(s.j)) + ")"); }
  function right(p, c) { return c == p.ai || (p.fair || []).indexOf(c) >= 0; }
  function sums() {
    var o = { got: 0, of: 0, n: 0, total: 0, lost: [] }; steps().forEach(function (s) {
      if (s.pick) return; o.total++; var a = ans(s); if (!(a.m >= 0)) return; o.n++; o.got += a.m; o.of += s.p.m;
      if (a.m < s.p.m) o.lost.push({ c: s.p.chap, m: s.p.m - a.m, r: LR[a.r] || LR[5] });
    }); if (R.x) { o.of = P.marks; } return o;
  }

  /* ---------- the reason closest to a slip the paper maker can name ---------- */
  function reason(why) { var i = function (t) { return Math.max(0, LR.findIndex(function (x) { return x.indexOf(t) == 0; })); };
    if (/decimal point|wrong way round|upside down|wrong sign|sign is wrong|miss a sign/.test(why)) return i("Silly");
    if (/given in the question/.test(why)) return i("Didn"); if (/^You get this if/.test(why)) return i("Wrong formula"); return i("Concept"); }

  /* ---------- every marked question counts in My progress, chapter by chapter, once for each paper (learn.js) ---------- */
  var TK = []; /* the practice tasks this paper ticked in the plan */
  function count() {
    TK = []; if (R.un || LN.has(P.id)) return; var by = {}, L = []; steps().forEach(function (s) { if (s.pick || !(ans(s).m >= 0)) return; var c = s.p.chap; if (!by[c]) L.push(by[c] = { s: P.sub, c: c, g: 0, o: 0 }); by[c].g += ans(s).m; by[c].o += s.p.m; });
    if (L.length) { TK = LN.add(L, R.x ? "x" : "p", P.id); save(); }
  }
  /* what this paper shows next to the papers before it */
  function versus() {
    var by = {}, L = []; LN.all().forEach(function (x) { if (x.p === P.id && x.c) by[x.c] = x; }); Object.keys(by).forEach(function (c) { var b = LN.sum(P.sub, c, P.id), x = by[c]; if (b.o >= 4 && x.o >= 4) L.push({ c: c, x: x, b: b, w: x.o }); });
    return L.sort(function (a, b) { return b.w - a.w; }).slice(0, 3).map(function (l) { var d = l.x.g / l.x.o - l.b.g / l.b.o; return "<li><b>" + esc(l.c) + "</b>: " + LN.num(l.x.g) + " of " + l.x.o + (d > .08 ? ", up from " : d < -.08 ? ", down from " : ", about the same as ") + LN.num(l.b.g) + " of " + l.b.o + " before.</li>"; }).join("");
  }

  /* ---------- lost marks go to My mistakes, once for each paper ---------- */
  function logged() { return (S.leaks || []).filter(function (x) { return x.src == "p" && x.p == P.id; }); }
  function log() {
    if (logged().length || R.un) return; var by = {}, L = []; sums().lost.forEach(function (x) { var k = x.c + "|" + x.r; if (by[k]) by[k].m += x.m; else L.push(by[k] = { d: today(), s: P.sub, c: x.c, m: x.m, r: x.r, n: "", src: "p", p: P.id }); });
    if (!L.length) return; S.leaks = (S.leaks || []).concat(L);
    var old = S.leaks.filter(function (x) { return x.src == "p"; }), cut = old.slice(0, Math.max(0, old.length - 200)); if (cut.length) S.leaks = S.leaks.filter(function (x) { return cut.indexOf(x) < 0; }); /* practice stays small: the newest 200 */
    save(); if (window.lkR) lkR();
  }
  function undo() { S.leaks = (S.leaks || []).filter(function (x) { return !(x.src == "p" && x.p == P.id); }); LN.drop(P.id); TK = []; R.un = 1; save(); render(); keep(); if (window.lkR) lkR(); draw(); }
  function redo() { R.un = 0; count(); log(); keep(); render(); draw(); }

  /* ---------- drawing ---------- */
  function reasons(id, v, label) { return '<label class="osr" for="' + id + '"><span>' + label + '</span><select id="' + id + '">' + (v >= 0 ? "" : '<option value="">Choose a reason</option>') + LR.map(function (r, i) { return '<option value="' + i + '"' + (i === v ? " selected" : "") + ">" + esc(r) + "</option>"; }).join("") + "</select></label>"; }
  function foot(main, more) { return '<p class="osm warn" role="alert"></p><div class="row osb"><button class="p" id="osn">' + main + "</button>" + (more || "") + "</div>"; }
  function say(t) { var e = box.querySelector(".osm"); if (e) e.textContent = t; }
  function head(L) {
    var d = L.filter(done).length, n = L.length + left();
    if (R.x && !R.e) return '<div class="osp"><span>Marking: ' + d + " of " + n + '</span><div class="bar"><i style="width:' + Math.round(d / n * 100) + '%"></i></div></div>';
    return '<div class="osh"><button class="g" data-ic="left" id="osx">Back to the paper</button>' + (!R.e && d && d < n ? '<button class="g" id="ose">Finish early</button>' : "") + "</div>" +
      '<div class="osp"><span>' + (R.at + 1) + " of " + n + '</span><div class="bar"><i style="width:' + Math.round(d / n * 100) + '%"></i></div></div>';
  }
  function draw(top) {
    var L = steps(), s; box = $("osv"); if (R.x && !R.e) { if (osPh(R) != "m") return exam(top); if (!R.x.e) over(1); if (!R.x.v) return ready(top); } if (R.e && R.at < 0) return result(top); R.at = Math.max(0, Math.min(L.length - 1, R.at)); s = L[R.at]; sel = -1;
    if (s.pick) choose(L); else part(L, s);
    var b = $("osx"); if (b) b.onclick = close; b = $("ose"); if (b) b.onclick = finish; b = $("osq"); if (b) b.onclick = function () { move(-1); };
    if (top) begin();
  }
  /* a new step starts at the top of the screen, and a screen reader starts at its heading */
  function begin() { var h = box.querySelector("h2"); scrollTo(0, 0); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  /* after an exam, the choices it marked right need no second look, so marking goes past them */
  function hop(n) { var L = steps(), i = R.at + n; while (R.x && !R.e && L[i] && (L[i].pick ? !!R.pk : L[i].p.opts && ans(L[i]).m >= L[i].p.m)) i += n; return i; }
  var back = function () { return steps()[hop(-1)] ? '<button data-ic="left" id="osq">Previous</button>' : ""; };

  function part(L, s) {
    var p = s.p, a = ans(s), did = a.m >= 0 || !!R.e, last = !L[hop(1)], next = last ? "See my marks" : "Next question", h = head(L) + '<div class="card osc"><h2>' + name(s) + ' <span class="mu">' + mk(p.m) + "</span></h2>";
    h += '<div class="out">' + fmt(p.q + (p.x ? "\n" + p.x : "")) + "</div>";
    if (p.opts) {
      h += '<div class="oso" role="radiogroup" aria-label="Choices">' + p.opts.map(function (t, i) {
        var ok = did && right(p, i), no = did && !ok && a.c == i; return '<label class="' + (ok ? "ok" : no ? "no" : "") + '"><input type="radio" name="oso" value="' + i + '"' + (did ? " disabled" : "") + (a.c == i ? " checked" : "") + "><b>(" + alp(i) + ')</b><span class="ost">' + fmt(t) + "</span>" + (ok ? "<em>" + (a.c == i ? "Your answer, right" : "Right answer") + "</em>" : no ? "<em>Your answer</em>" : "") + "</label>";
      }).join("") + "</div>";
      if (did) {
        var win = a.c >= 0 && right(p, a.c), why = a.c >= 0 ? (p.why || [])[a.c] || "" : "";
        h += '<div class="osf" role="status"><h3 class="' + (win ? "fmok" : "warn") + '">' + (win ? "Correct" : a.c >= 0 ? "Not correct" : "Here is the answer") + "</h3>" + (win && a.c != p.ai ? "<p>The answer sheet says (" + alp(p.ai) + "), but this choice is right too.</p>" : "") + (win ? "" : '<div class="out">' + fmt("The right answer is " + p.a + (why ? "\n\n" + why : "")) + "</div>" + (R.e ? "" : reasons("osr", a.r, "Why did you lose the mark?"))) + "</div>";
        h += foot(next, back());
      } else h += foot("Check my answer", '<button id="osd">I don’t know</button>' + back());
    } else if (!a.s && !R.e) h += '<p class="mu">Write your answer on paper first.</p>' + foot("Show the answer", (R.x ? '<button id="osd">I did not answer this</button>' : "") + back());
    else {
      h += '<div class="osf"><h3>Answer</h3><div class="out">' + fmt(p.a) + '</div><h3 id="osl">How many marks did you get?</h3><div class="seg osg" role="group" aria-labelledby="osl">';
      for (var i = 0; i <= p.m; i++) h += '<button class="' + (a.m === i ? "on" : "") + '" aria-pressed="' + (a.m === i) + '" data-m="' + i + '"' + (R.e ? " disabled" : "") + ">" + i + "</button>";
      h += "</div>" + (a.m >= 0 && a.m < p.m && !R.e ? reasons("osr", a.r, "Why did you lose marks?") : "") + "</div>" + foot(next, back());
    }
    if (did || a.s) h += '<p class="osw"><button class="g" id="osw" aria-expanded="false">Something wrong?</button></p>';
    box.innerHTML = h + "</div>"; if ($("osw")) $("osw").onclick = function () { rpt(this, P.link, [s.i, s.j]); };
    box.querySelectorAll('input[name="oso"]').forEach(function (e) { e.onchange = function () { sel = +e.value; say(""); }; });
    var r = $("osr"); if (r) r.onchange = function () { if (r.value !== "") { R.a[s.k].r = +r.value; say(""); keep(); } };
    box.querySelectorAll(".osg button").forEach(function (b) { b.onclick = function () { var m = +b.dataset.m, x = R.a[s.k]; x.m = m; if (m == p.m) delete x.r; keep(); draw(); var e = box.querySelector('.osg button[data-m="' + m + '"]'); if (e) e.focus({ preventScroll: true }); $("osn").scrollIntoView({ block: "nearest" }); }; });
    var d = $("osd"); if (d) d.onclick = function () { if (p.opts) return mark(s, -1); R.a[s.k] = { s: 1, m: 0, r: missed() }; keep(); draw(); $("osn").focus({ preventScroll: true }); };
    $("osn").onclick = function () {
      if (p.opts && !did) { if (sel < 0) return say("Tap a choice first."); return mark(s, sel); }
      if (!p.opts && !a.s && !R.e) { R.a[s.k] = { s: 1 }; keep(); draw(); $("osn").scrollIntoView({ block: "nearest" }); $("osl").tabIndex = -1; $("osl").focus({ preventScroll: true }); return; }
      if (!R.e && !(a.m >= 0)) return say("Tap the marks you got first.");
      if (!R.e && !p.opts && a.m < p.m && !(a.r >= 0)) { say("Choose a reason first, so you know what to fix."); $("osr").focus(); return; }
      if (last) { if (R.e) { R.at = -1; keep(); draw(1); } else finish(); } else move(1);
    };
  }
  function mark(s, c) { var p = s.p, ok = c >= 0 && right(p, c), a = R.a[s.k] = { c: c, m: ok ? p.m : 0 }; if (!ok) a.r = reason(c >= 0 && p.why ? p.why[c] || "" : ""); keep(); draw(); $("osn").focus({ preventScroll: true }); $("osn").scrollIntoView({ block: "nearest" }); }
  function move(n) { R.at = hop(n); if (!steps()[R.at]) return finish(); keep(); draw(1); }

  function choose(L) {
    var B = [], asked = false; P.qs.forEach(function (q, i) { if (q.sec == "B") B.push(i); });
    box.innerHTML = head(L) + '<div class="card osc"><h2>Section B</h2><p>' + (R.e ? "You chose these questions." : R.x ? "Tick the questions you answered on paper. Only " + P.pick + " are marked." : "Choose any " + P.pick + " of these " + B.length + " questions.") + '</p><div class="osk">' + B.map(function (i) {
      var q = P.qs[i], c = q.parts.map(function (p) { return p.chap; }).filter(function (x, n, a) { return a.indexOf(x) == n; });
      return '<div><label><input type="checkbox" value="' + i + '"' + ((R.pk || (R.x && R.x.p) || []).indexOf(i) >= 0 ? " checked" : "") + (R.e ? " disabled" : "") + "><span><b>Question " + q.n + "</b><small>" + esc(c.join(", ")) + '</small></span></label><details><summary class="mu">Read it</summary><div class="out">' + q.parts.map(function (p, j) { return fmt("(" + alp(j) + ") " + p.q + " [" + p.m + "]" + (p.x ? "\n" + p.x : "")); }).join("") + "</div></details></div>";
    }).join("") + "</div>" + foot(R.e ? "Next question" : R.x ? "Mark these" : "Start Section B", back()) + "</div>";
    var on = function () { return [].slice.call(box.querySelectorAll(".osk input:checked")).map(function (e) { return +e.value; }); };
    box.querySelectorAll(".osk input").forEach(function (e) { e.onchange = function () { asked = false; var n = on().length; say(n > P.pick ? "That is " + n + ". Only " + P.pick + " will be marked, so untick " + (n - P.pick) + "." : ""); }; });
    $("osn").onclick = function () {
      if (R.e) return move(1); var k = on(); if (k.length > P.pick) return say("You ticked " + k.length + ". Untick " + (k.length - P.pick) + " to go on.");
      if (!k.length && !R.x) return say("Tick the questions you want to answer."); if (!k.length && !asked) { asked = true; return say("You ticked none. Press again if you did not answer any."); } if (k.length < P.pick && !asked) { asked = true; return say("You ticked " + k.length + " of " + P.pick + ". Tick " + (P.pick - k.length) + " more, or press the button again to go on."); }
      R.pk = k; auto(); move(1);
    };
  }

  function finish() { R.e = 1; R.at = -1; count(); log(); keep(); render(); draw(1); }
  function result(top) {
    var t = sums(), L = logged(), by = {}, chs, part = !R.x && (t.n < t.total || left() || (P.pick && R.pk && R.pk.length < P.pick)); L.forEach(function (x) { by[x.c] = (by[x.c] || 0) + x.m; });
    chs = t.lost.reduce(function (o, x) { o[x.c] = (o[x.c] || 0) + x.m; return o; }, {}); chs = Object.keys(chs).sort(function (a, b) { return chs[b] - chs[a]; });
    var h = '<div class="osh"><button class="g" data-ic="left" id="osx">Back to the paper</button><button class="g" id="osa">See my answers</button></div><div class="card osc osd"><h2>Your marks</h2><p class="ost2"><b>' + t.got + "</b> out of " + t.of + "</p>" + '<p class="mu">' + (part ? "On the " + t.n + (t.n == 1 ? " question" : " questions") + " you did." : P.sub + ", " + P.title.toLowerCase() + ".") + "</p>" + (R.x ? timing() : "");
    var on1 = LN.has(P.id), vs = on1 ? versus() : ""; if (vs) h += '<div class="osl osvs"><ul>' + vs + "</ul></div>"; if (on1) h += '<p class="mu">This paper counts in <a href="#pr" id="ospr">My progress</a>.' + (TK.length ? " Ticked in your plan: " + esc(TK.join(", ")) + "." : "") + "</p>";
    if (!t.lost.length) h += "<p>" + (t.n ? "You did not lose any marks. Well done." : "") + "</p>" + (!t.n ? "" : on1 ? '<div class="row"><button class="g" id="osu" data-ic="undo">Do not count this paper</button></div>' : R.un ? '<div class="row"><button class="g" id="osz" data-ic="plus">Count it in My progress</button></div>' : "");
    else if (L.length) h += '<div class="osl"><p>These marks were added to <a href="#" id="osw">My mistakes</a>:</p><ul>' + Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).map(function (c, i, a) { return i < 3 ? "<li>" + esc(c) + ": " + mk(by[c]) + "</li>" : i == 3 ? '<li class="mu">and ' + (a.length - 3) + (a.length == 4 ? " more chapter" : " more chapters") + "</li>" : ""; }).join("") + '</ul><div class="row"><button id="osu" data-ic="undo">Undo</button></div></div>';
    else h += '<div class="osl"><p>These mistakes are not in My mistakes' + (on1 ? "" : " or My progress") + '.</p><div class="row"><button id="osz" data-ic="plus">Add them</button></div></div>';
    if (R.x && P.mode == "f") h += '<div class="row">' + (R.sv >= 0 ? '<span class="mu">Saved in My test marks as ' + R.sv + "%.</span>" : '<button id="osv2" data-ic="plus">Save ' + Math.round(t.got / t.of * 100) + "% in My test marks</button>") + "</div>";
    h += '<div class="row osb"><button class="p" id="osn">' + (chs.length ? "Practise what I got wrong" : "Back to my plan") + "</button>" + (chs.length && R.fx ? '<button id="osb2" data-ic="cal">Back to my plan</button>' : '<button id="oss" data-ic="share">Send to a friend</button>') + "</div></div>";
    box.innerHTML = h; var on = function (i, f) { var e = $(i); if (e) e.onclick = f; };
    on("osv2", function () { R.sv = saveMark(Math.round(t.got / t.of * 100)); keep(); draw(); });
    on("osx", close); on("ospr", function (e) { e.preventDefault(); close(); go("pr"); }); on("osu", undo); on("osz", redo); on("osw", function (e) { e.preventDefault(); go("ml"); lkV("p"); }); on("osa", function () { R.at = 0; draw(1); });
    on("oss", function () { sendQ(); var e = $("qsm"); if (e && !part) e.value = t.got; });
    /* two next steps at most. After a paper made to fix a mistake, one of them leads back to the plan. */
    var plan = function () { close(); PW = 0; PD = today(); go("plan"); }; on("osb2", plan);
    on("osn", chs.length ? function () { var s = P.sub; close(); fixIt(s, chs.slice(0, 3), chs.length == 1 ? 10 : 20); } : plan);
    if (top) begin();
  }

  /* ---------- the timed exam ---------- */
  var IV = 0, PHS = "", VW = "q"; /* the ticking, the phase last drawn, and what shows: q a question, l the list, f the last check */
  var isMock = function () { return "abf".indexOf(P.mode) >= 0; };
  /* writing time comes from the 2027 timetable (TTX), and CISCE gives 15 minutes to read a whole paper. One section gets its share of both. */
  function lens() { var k = P.marks / 80; return { r: Math.ceil(15 * k) * 6e4, w: TTX[P.sub][2] * 60 * k * 6e4 }; }
  function dur(ms) { var m = Math.round(ms / 6e4), h = Math.floor(m / 60); m -= h * 60; return (h ? h + (h == 1 ? " hour" : " hours") : "") + (h && m ? " " : "") + (m || !h ? m + (m == 1 ? " minute" : " minutes") : ""); }
  function clk(ms) { var s = Math.ceil(ms / 1e3), p = function (n) { return (n < 10 ? "0" : "") + n; }; return Math.floor(s / 3600) + ":" + p(Math.floor(s / 60) % 60) + ":" + p(s % 60); }
  var qlist = function (L) { return L.map(function (i) { return P.qs[i].n; }).join(", "); };
  function missed() { return Math.max(0, LR.findIndex(function (x) { return x.indexOf(R.x && R.x.o ? "Ran out" : "Concept") == 0; })); }

  function intro(top) {
    var t = lens(), B = P.qs.filter(function (q) { return q.sec == "B"; }).length, pr = (/Suggested time:\*\* ([^*]+?)\s{2,}/.exec($("qo").dataset.raw || "") || [])[1]; box = $("osv");
    box.innerHTML = '<div class="osh"><button class="g" data-ic="left" id="osx">Back to the paper</button></div><div class="card osc"><h2>Timed exam</h2><p>Write on paper while the clock runs, as in the real exam. Then mark it here.</p><dl class="oxd"><dt>Paper</dt><dd>' + esc(P.sub + ", " + P.title.toLowerCase()) + "</dd><dt>Time</dt><dd>" + dur(t.r) + " to read, then " + dur(t.w) + " to write</dd><dt>Marks</dt><dd>" + P.marks + '</dd></dl><ul class="oxu"><li>While you read, you can see the questions but not answer them.</li><li>Tap your choice here when a question has choices. Write the rest on paper.</li>' + (P.pick ? "<li>In Section B, answer any " + P.pick + " of " + B + ".</li>" : "") + "<li>The clock keeps going if you close this page.</li></ul>" + (pr && pr != dur(t.w) ? '<p class="mu">The paper says ' + esc(pr) + ". This clock follows the 2027 timetable" + (P.marks < 80 ? ", for half a paper." : ".") + "</p>" : "") + foot("Start the exam", '<button id="osd">Answer without a timer</button>') + "</div>";
    $("osx").onclick = close; $("osd").onclick = function () { draw(1); }; $("osn").onclick = function () { var n = Date.now(); R.x = { s: n, r: t.r, w: t.w, k: 0, e: 0, o: 0, c: [0, n], q: {}, f: [], d: [], p: [], v: 0 }; VW = "q"; keep(); drawNext(); draw(1); }; if (top) begin();
  }
  /* put the time since the last change against the question that was open. Reading time is not counted. */
  function spend(n) { var x = R.x, a = x.k || x.s + x.r; n = Math.min(n, a + x.w); if (!x.c) return; var f = Math.max(x.c[1], a); if (n > f) x.q[x.c[0]] = (x.q[x.c[0]] || 0) + n - f; x.c[1] = Math.max(x.c[1], n); }
  function openQ(i) { var n = Date.now(); if (osPh(R, n) != "m") { spend(n); R.x.c = [i, n]; } VW = "q"; keep(); draw(1); }
  function over(late) { var x = R.x, a = x.k || x.s + x.r, n = late ? a + x.w : Date.now(); spend(n); x.e = n; x.o = late ? 1 : 0; x.c = null; R.pk = P.pick && x.p.length == P.pick ? x.p.slice().sort(function (a, b) { return a - b; }) : null; auto(); R.at = -1; R.at = hop(1); keep(); drawNext(); }
  /* choices are marked as soon as the exam ends */
  function auto() { steps().forEach(function (s) { if (s.pick || !s.p.opts || ans(s).m >= 0) return; var c = ans(s).c, a = R.a[s.k] = { c: c >= 0 ? c : -1 }; a.m = c >= 0 && right(s.p, c) ? s.p.m : 0; if (a.m < s.p.m) a.r = c >= 0 ? reason((s.p.why || [])[c] || "") : missed(); }); }
  function ready(top) {
    var x = R.x, n = steps().filter(function (s) { return !s.pick && s.p.opts; }).length; clearInterval(IV); IV = 0;
    box.innerHTML = '<div class="card osc"><h2>' + (x.o ? "Time is up" : "Exam finished") + "</h2><p>" + (x.o ? "Put your pen down. " : "") + "Now mark your paper with the answers. Be as strict as an examiner.</p>" + (n ? '<p class="mu">The ' + n + " questions with choices are marked already.</p>" : "") + foot("Start marking") + "</div>";
    $("osn").onclick = function () { x.v = 1; keep(); draw(1); }; if (top) begin();
  }
  function bar(ph) { return '<div class="oxh"><span><small id="oxs">' + (ph == "r" ? "Reading time" : "Time left") + '</small><b id="oxt" role="timer">' + clk(osLeft(R)) + "</b></span>" + (VW == "q" ? '<button id="oxl">All questions</button>' : "") + "</div>"; }
  function exam(top) {
    var x = R.x, ph = osPh(R), i = x.c[0], q = P.qs[i], B = P.pick && q.sec == "B", isD = x.d.indexOf(i) >= 0, isF = x.f.indexOf(i) >= 0, inB = x.p.indexOf(i) >= 0, h; PHS = ph;
    if (VW == "l") h = list(ph); else if (VW == "f" && ph == "w") h = check(); else {
      VW = "q"; h = '<div class="card osc"><h2>Question ' + q.n + ' <span class="mu">' + mk(q.m) + "</span>" + (isD ? ' <span class="pill fmok">Done</span>' : isF ? ' <span class="pill">Come back</span>' : "") + "</h2>" + (ph == "r" ? '<p class="mu">Read and plan. You can answer when reading time ends.</p>' : "");
      if (B) h += '<label class="oxp"><input type="checkbox" id="oxb"' + (inB ? " checked" : "") + "><span>I will answer this one <small>Section B: answer any " + P.pick + '. You have chosen <span id="oxn">' + x.p.length + "</span>.</small></span></label>";
      h += q.parts.map(function (p, j) {
        var k = i + "." + j, l = "(" + (q.kind == "obj" || q.kind == "mcq" ? rom(j) : alp(j)) + ") ", c = (R.a[k] || {}).c; return '<div class="oxq"><div class="out" id="oxq' + j + '">' + fmt(l + p.q + " [" + p.m + "]" + (p.x ? "\n" + p.x : "")) + "</div>" + (p.opts ? '<div class="oso" role="radiogroup" aria-labelledby="oxq' + j + '">' + p.opts.map(function (t, z) { return '<label><input type="radio" name="ox' + j + '" data-k="' + k + '" value="' + z + '"' + (ph == "r" ? " disabled" : "") + (c === z ? " checked" : "") + "><b>(" + alp(z) + ')</b><span class="ost">' + fmt(t) + "</span></label>"; }).join("") + "</div>" : "") + "</div>";
      }).join("") + foot(ph == "r" || isD ? "Next question" : "Done, next question", (ph == "r" ? '<button id="oxk">Start writing now</button>' : isD ? '<button id="oxc">Not done yet</button>' : '<button id="oxc">' + (B && !inB ? "Skip this one" : "Come back later") + "</button>") + (i ? '<button data-ic="left" id="osq">Previous</button>' : "")) + "</div>";
    }
    box.innerHTML = bar(ph) + h; stick(); if (VW == "q") warnB();
    var on = function (id, f) { var e = $(id); if (e) e.onclick = f; }, put = function (L, v, yes) { var k = L.indexOf(v); if (yes && k < 0) L.push(v); if (!yes && k >= 0) L.splice(k, 1); }, next = function () { if (i + 1 < P.qs.length) return openQ(i + 1); if (ph == "r") return openQ(0); VW = "f"; keep(); draw(1); };
    on("oxl", function () { VW = "l"; draw(1); }); on("osq", function () { openQ(i - 1); });
    if (VW == "q") {
      $("osn").onclick = function () { if (ph == "w" && !isD) { put(x.d, i, 1); put(x.f, i, 0); if (B) put(x.p, i, 1); } next(); };
      on("oxc", function () { if (isD) { put(x.d, i, 0); keep(); return draw(); } if (!(B && !inB)) put(x.f, i, 1); next(); });
      on("oxk", function () { x.k = Date.now(); x.c = [i, x.k]; keep(); draw(1); });
      var b = $("oxb"); if (b) b.onchange = function () { put(x.p, i, b.checked); if (!b.checked) put(x.d, i, 0); keep(); draw(); $("oxb").focus({ preventScroll: true }); };
      box.querySelectorAll(".oxq input").forEach(function (e) { e.onchange = function () { R.a[e.dataset.k] = { c: +e.value }; keep(); }; });
    } else {
      $("osn").onclick = VW == "f" && $("osn").dataset.end ? function () { over(); draw(1); } : function () { VW = "q"; draw(1); };
      on("oxe", VW == "f" ? function () { over(); draw(1); } : function () { VW = "f"; draw(1); }); box.querySelectorAll("[data-q]").forEach(function (e) { e.onclick = function () { openQ(+e.dataset.q); }; });
    }
    if (!IV) IV = setInterval(tick, 1000); if (top) begin();
  }
  function warnB() { if (P.pick && R.x.p.length > P.pick) say("You have chosen " + R.x.p.length + " questions in Section B (" + qlist(R.x.p) + "). Only " + P.pick + " are marked, so drop one."); }
  function list(ph) {
    var x = R.x, sec = ""; return '<div class="card osc"><h2>All questions</h2><div class="oxl">' + P.qs.map(function (q, i) {
      var s = x.d.indexOf(i) >= 0 ? '<em class="fmok">Done</em>' : x.f.indexOf(i) >= 0 ? "<em>Come back</em>" : x.p.indexOf(i) >= 0 ? "<em>Chosen</em>" : ph == "r" || (P.pick && q.sec == "B") ? "" : '<em class="mu">Not done</em>', t = q.sec != sec ? "<h3>Section " + (sec = q.sec) + (P.pick && q.sec == "B" ? ": answer any " + P.pick + " (" + x.p.length + " chosen)" : "") + "</h3>" : "";
      return t + '<button data-q="' + i + '"' + (x.c[0] == i ? ' aria-current="true"' : "") + "><b>Question " + q.n + '</b><span class="mu">' + mk(q.m) + "</span>" + s + "</button>";
    }).join("") + "</div>" + foot("Back to question " + P.qs[x.c[0]].n, ph == "w" ? '<button id="oxe">Finish the exam</button>' : "") + "</div>";
  }
  function check() {
    var x = R.x, A = [], W = []; P.qs.forEach(function (q, i) { if (x.d.indexOf(i) < 0 && !(P.pick && q.sec == "B" && x.p.indexOf(i) < 0)) A.push(i); });
    if (A.length) W.push("Not done yet: question" + (A.length > 1 ? "s " : " ") + qlist(A) + ".");
    if (P.pick && x.p.length != P.pick) W.push("Section B: you have chosen " + (x.p.length || "no") + (x.p.length == 1 ? " question" : " questions") + ". Answer " + P.pick + ".");
    var go = '<button class="p" id="osn"', ok = !W.length; return '<div class="card osc"><h2>Finish the exam?</h2><p>You have ' + dur(osLeft(R)) + " left." + (ok ? " Everything is done. You can use the time to check your work." : "") + "</p>" + (W.length ? '<ul class="oxu">' + W.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" : "") + '<p class="mu">After you finish, you can’t change your choices.</p><div class="row osb">' + (ok ? go + ' data-end="1">Finish and mark it</button><button id="oxl">Go back</button>' : go + '>Go back to the exam</button><button id="oxe">Finish and mark it</button>') + "</div></div>";
  }
  /* the clock is always worked out from the saved start time. Ticking only redraws it. */
  function tick() {
    if (!P || !R || !R.x || R.x.e) { clearInterval(IV); IV = 0; return; } var ph = osPh(R), e = $("oxt"), ms = osLeft(R); if (ph != PHS) { PHS = ph; if (ph == "m") over(1); var seen = $("p-q").classList.contains("osn") && $("osv").getClientRects().length; VW = "q"; draw(seen); toast(ph == "m" ? "Time is up" + (seen ? "" : ". Open Practice to mark your exam") : "Reading time is over. Start writing"); return; }
    if (e) { e.textContent = clk(ms); e.classList.toggle("warn", ph == "w" && ms < 3e5); if (ph == "w" && ms < 3e5 && ms > 298e3) toast("5 minutes left"); }
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && IV) tick(); });
  function stick() { var h = document.querySelector("header"), p = getComputedStyle(h).position; box.style.setProperty("--oxt", (p == "sticky" || p == "fixed" ? Math.floor(h.offsetHeight) : 0) + "px"); }

  /* marks by section, and the time for each question next to the time its marks are worth */
  function timing() {
    var x = R.x, S2 = {}, Q = {}, a = x.k || x.s + x.r, left = a + x.w - x.e, T = [], h, all = 0; steps().forEach(function (s) { if (s.pick) return; var g = S2[s.q.sec] = S2[s.q.sec] || { g: 0, m: 0 }; g.g += ans(s).m || 0; var q = Q[s.i] = Q[s.i] || { g: 0 }; q.g += ans(s).m || 0; });
    P.qs.forEach(function (q, i) { var g = S2[q.sec]; if (q.sec == "A" && g) g.m += q.m; }); if (P.pick) (S2.B = S2.B || { g: 0 }).m = P.pick * 10;
    h = "<p>" + (P.mode == "f" ? Object.keys(S2).sort().map(function (k) { return "Section " + k + ": <b>" + S2[k].g + "</b> out of " + S2[k].m; }).join(" · ") + ". " : "") + "</p>";
    P.qs.forEach(function (q, i) { var t = x.q[i] || 0; all += t; if (Q[i] || t > 6e4) T.push({ n: q.n, m: q.m, g: Q[i] ? Q[i].g : -1, t: t, f: x.w * q.m / P.marks }); });
    var far = T.slice().sort(function (p, q) { return q.t - q.f - (p.t - p.f); })[0], one = T.filter(function (q) { return q.t > .6 * all; }).length && T.length > 2, sh = function (ms) { return Math.round(ms / 6e4) + " min"; }, note = x.o ? "Time ran out." : "You finished with " + dur(left) + " left.";
    if (all < 3e5) note += ""; else if (one) note += " Move to each question here as you write, and next time you will see how long each one took."; else if (far && far.t - far.f > 18e4) note += " Question " + far.n + " cost you the most time: " + sh(far.t) + ", when its marks are worth about " + sh(far.f) + "."; else note += " No question took much longer than its marks are worth."; if (!x.o && left > 6e5) note += " Next time, use what is left to check your answers.";
    h += "<p>" + note + "</p>"; if (all >= 3e5 && !one) h += '<details><summary class="mu">Time for each question</summary><table class="oxt"><thead><tr><th>Question</th><th>Marks</th><th>You took</th><th>Worth</th></tr></thead><tbody>' + T.map(function (q) { return "<tr" + (q.t - q.f > 18e4 ? ' class="warn"' : "") + "><td>" + q.n + "</td><td>" + (q.g < 0 ? "not marked" : q.g + " of " + q.m) + "</td><td>" + sh(q.t) + "</td><td>" + sh(q.f) + "</td></tr>"; }).join("") + "</tbody></table></details>"; return h;
  }
  function saveMark(v) { S.mocks = S.mocks || []; var nm = "Timed exam", L = S.mocks.filter(function (m) { return String(m.n).indexOf(nm) == 0; }), g = L.find(function (m) { return (m.s || {})[P.sub] === undefined; }); if (!g) { if (S.mocks.length >= 40) { toast("You have 40 tests saved. Delete an old one first."); return -1; } g = { id: Date.now(), n: nm + (L.length ? " " + (L.length + 1) : ""), s: {}, o: 1 }; S.mocks.unshift(g); } g.s[P.sub] = v; save(); render(); return v; }

  /* ---------- opening and closing ---------- */
  function close() { clearInterval(IV); IV = 0; $("p-q").classList.remove("osn"); $("osv").innerHTML = ""; if (window.osUI) osUI(); scrollTo(0, 0); }
  async function open(link) {
    var sub = QGEN.linkSub(link), r; if (!sub || !(await QGEN.load(sub))) return false; r = QGEN.openLink(link); if (!r || !r.same || !r.qs) return false;
    P = { id: idOf(link), link: link, sub: sub, title: r.title, marks: r.marks, qs: r.qs, pick: r.pick, mode: r.mode };
    var q = $("qo"); if (q.dataset.link != link) { q.classList.remove("mu"); qSh(""); q.dataset.raw = r.paper; q.dataset.src = "qgen"; q.dataset.key = r.key; q.dataset.link = link; q.innerHTML = fmt(r.paper); $("qko").style.display = "none"; }
    R = clean(all()[P.id], link); if (link == FXL) R.fx = 1; if (R.e) R.at = -1; VW = "q"; go("q"); $("p-q").classList.add("osn"); if (isMock() && !R.x && !R.pk && !Object.keys(R.a).length) { intro(1); return true; } keep(); draw(1); return true;
  }
  window.ONS = { open: open, close: close, steps: function () { return P && R ? steps() : []; }, state: function () { return { p: P, r: R, t: P && R ? sums() : null }; } };
})();
