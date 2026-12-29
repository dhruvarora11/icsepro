/* ICSE Pro: answer a paper on the screen, mark it, and log the marks that were lost.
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
    var o = { l: l, at: 0, a: {}, pk: null, e: 0, un: 0, h: P.sub + " · " + P.title }, k, x; if (!r || r.l != l) return o;
    P.qs.forEach(function (q, i) { q.parts.forEach(function (p, j) { k = i + "." + j; x = r.a && r.a[k]; if (!x) return; var y = {}; if (p.opts && x.c >= -1 && x.c < p.opts.length) y.c = Math.floor(x.c); if (x.s) y.s = 1; if (x.m >= 0 && x.m <= p.m) y.m = Math.floor(x.m); if (x.r >= 0 && x.r < LR.length) y.r = Math.floor(x.r); o.a[k] = y; }); });
    if (P.pick && Array.isArray(r.pk)) o.pk = r.pk.filter(function (i, n, a) { return P.qs[i] && P.qs[i].sec == "B" && a.indexOf(i) == n; }).slice(0, P.pick);
    o.e = r.e ? 1 : 0; o.un = r.un ? 1 : 0; o.at = Math.max(0, Math.min(steps0(o).length - 1, Math.floor(r.at) || 0)); return o;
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
    }); return o;
  }

  /* ---------- the reason closest to a slip the paper maker can name ---------- */
  function reason(why) { var i = function (t) { return Math.max(0, LR.findIndex(function (x) { return x.indexOf(t) == 0; })); };
    if (/decimal point|wrong way round|upside down|wrong sign|sign is wrong|miss a sign/.test(why)) return i("Silly");
    if (/given in the question/.test(why)) return i("Didn"); if (/^You get this if/.test(why)) return i("Wrong formula"); return i("Concept"); }

  /* ---------- lost marks go to Where I lose marks, once for each paper ---------- */
  function logged() { return (S.leaks || []).filter(function (x) { return x.src == "p" && x.p == P.id; }); }
  function log() {
    if (logged().length || R.un) return; var by = {}, L = []; sums().lost.forEach(function (x) { var k = x.c + "|" + x.r; if (by[k]) by[k].m += x.m; else L.push(by[k] = { d: today(), s: P.sub, c: x.c, m: x.m, r: x.r, n: "", src: "p", p: P.id }); });
    if (!L.length) return; S.leaks = (S.leaks || []).concat(L);
    var old = S.leaks.filter(function (x) { return x.src == "p"; }), cut = old.slice(0, Math.max(0, old.length - 200)); if (cut.length) S.leaks = S.leaks.filter(function (x) { return cut.indexOf(x) < 0; }); /* practice stays small: the newest 200 */
    save(); if (window.lkR) lkR();
  }
  function undo() { S.leaks = (S.leaks || []).filter(function (x) { return !(x.src == "p" && x.p == P.id); }); R.un = 1; save(); keep(); if (window.lkR) lkR(); draw(); }
  function redo() { R.un = 0; log(); keep(); draw(); }

  /* ---------- drawing ---------- */
  function reasons(id, v, label) { return '<label class="osr" for="' + id + '"><span>' + label + '</span><select id="' + id + '">' + (v >= 0 ? "" : '<option value="">Choose a reason</option>') + LR.map(function (r, i) { return '<option value="' + i + '"' + (i === v ? " selected" : "") + ">" + esc(r) + "</option>"; }).join("") + "</select></label>"; }
  function foot(main, more) { return '<p class="osm warn" role="alert"></p><div class="row osb"><button class="p" id="osn">' + main + "</button>" + (more || "") + "</div>"; }
  function say(t) { var e = box.querySelector(".osm"); if (e) e.textContent = t; }
  function head(L) {
    var d = L.filter(done).length, n = L.length + left();
    return '<div class="osh"><button class="g" data-ic="left" id="osx">Back to the paper</button>' + (!R.e && d && d < n ? '<button class="g" id="ose">Finish early</button>' : "") + "</div>" +
      '<div class="osp"><span>' + (R.at + 1) + " of " + n + '</span><div class="bar"><i style="width:' + Math.round(d / n * 100) + '%"></i></div></div>';
  }
  function draw(top) {
    var L = steps(), s; box = $("osv"); if (R.e && R.at < 0) return result(top); R.at = Math.max(0, Math.min(L.length - 1, R.at)); s = L[R.at]; sel = -1;
    if (s.pick) choose(L); else part(L, s);
    var b = $("osx"); if (b) b.onclick = close; b = $("ose"); if (b) b.onclick = finish; b = $("osq"); if (b) b.onclick = function () { move(-1); };
    if (top) begin();
  }
  /* a new step starts at the top of the screen, and a screen reader starts at its heading */
  function begin() { var h = box.querySelector("h2"); scrollTo(0, 0); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  var back = function () { return R.at > 0 ? '<button data-ic="left" id="osq">Previous</button>' : ""; };

  function part(L, s) {
    var p = s.p, a = ans(s), did = a.m >= 0 || !!R.e, last = R.at == L.length - 1, next = last ? "See my marks" : "Next question", h = head(L) + '<div class="card osc"><h2>' + name(s) + ' <span class="mu">' + mk(p.m) + "</span></h2>";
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
    } else if (!a.s && !R.e) h += '<p class="mu">Write your answer on paper first.</p>' + foot("Show the answer", back());
    else {
      h += '<div class="osf"><h3>Answer</h3><div class="out">' + fmt(p.a) + '</div><h3 id="osl">How many marks did you get?</h3><div class="seg osg" role="group" aria-labelledby="osl">';
      for (var i = 0; i <= p.m; i++) h += '<button class="' + (a.m === i ? "on" : "") + '" aria-pressed="' + (a.m === i) + '" data-m="' + i + '"' + (R.e ? " disabled" : "") + ">" + i + "</button>";
      h += "</div>" + (a.m >= 0 && a.m < p.m && !R.e ? reasons("osr", a.r, "Why did you lose marks?") : "") + "</div>" + foot(next, back());
    }
    box.innerHTML = h + "</div>";
    box.querySelectorAll('input[name="oso"]').forEach(function (e) { e.onchange = function () { sel = +e.value; say(""); }; });
    var r = $("osr"); if (r) r.onchange = function () { if (r.value !== "") { R.a[s.k].r = +r.value; say(""); keep(); } };
    box.querySelectorAll(".osg button").forEach(function (b) { b.onclick = function () { var m = +b.dataset.m, x = R.a[s.k]; x.m = m; if (m == p.m) delete x.r; keep(); draw(); var e = box.querySelector('.osg button[data-m="' + m + '"]'); if (e) e.focus({ preventScroll: true }); $("osn").scrollIntoView({ block: "nearest" }); }; });
    var d = $("osd"); if (d) d.onclick = function () { mark(s, -1); };
    $("osn").onclick = function () {
      if (p.opts && !did) { if (sel < 0) return say("Tap a choice first."); return mark(s, sel); }
      if (!p.opts && !a.s && !R.e) { R.a[s.k] = { s: 1 }; keep(); draw(); $("osn").scrollIntoView({ block: "nearest" }); $("osl").tabIndex = -1; $("osl").focus({ preventScroll: true }); return; }
      if (!R.e && !(a.m >= 0)) return say("Tap the marks you got first.");
      if (!R.e && !p.opts && a.m < p.m && !(a.r >= 0)) { say("Choose a reason first, so you know what to fix."); $("osr").focus(); return; }
      if (last) { if (R.e) { R.at = -1; keep(); draw(1); } else finish(); } else move(1);
    };
  }
  function mark(s, c) { var p = s.p, ok = c >= 0 && right(p, c), a = R.a[s.k] = { c: c, m: ok ? p.m : 0 }; if (!ok) a.r = reason(c >= 0 && p.why ? p.why[c] || "" : ""); keep(); draw(); $("osn").focus({ preventScroll: true }); $("osn").scrollIntoView({ block: "nearest" }); }
  function move(n) { R.at += n; keep(); draw(1); }

  function choose(L) {
    var B = [], asked = false; P.qs.forEach(function (q, i) { if (q.sec == "B") B.push(i); });
    box.innerHTML = head(L) + '<div class="card osc"><h2>Section B</h2><p>' + (R.e ? "You chose these questions." : "Choose any " + P.pick + " of these " + B.length + " questions.") + '</p><div class="osk">' + B.map(function (i) {
      var q = P.qs[i], c = q.parts.map(function (p) { return p.chap; }).filter(function (x, n, a) { return a.indexOf(x) == n; });
      return '<div><label><input type="checkbox" value="' + i + '"' + (R.pk && R.pk.indexOf(i) >= 0 ? " checked" : "") + (R.e ? " disabled" : "") + "><span><b>Question " + q.n + "</b><small>" + esc(c.join(", ")) + '</small></span></label><details><summary class="mu">Read it</summary><div class="out">' + q.parts.map(function (p, j) { return fmt("(" + alp(j) + ") " + p.q + " [" + p.m + "]" + (p.x ? "\n" + p.x : "")); }).join("") + "</div></details></div>";
    }).join("") + "</div>" + foot(R.e ? "Next question" : "Start Section B", back()) + "</div>";
    var on = function () { return [].slice.call(box.querySelectorAll(".osk input:checked")).map(function (e) { return +e.value; }); };
    box.querySelectorAll(".osk input").forEach(function (e) { e.onchange = function () { asked = false; var n = on().length; say(n > P.pick ? "That is " + n + ". Only " + P.pick + " will be marked, so untick " + (n - P.pick) + "." : ""); }; });
    $("osn").onclick = function () {
      if (R.e) return move(1); var k = on(); if (k.length > P.pick) return say("You ticked " + k.length + ". Untick " + (k.length - P.pick) + " to go on.");
      if (!k.length) return say("Tick the questions you want to answer."); if (k.length < P.pick && !asked) { asked = true; return say("You ticked " + k.length + " of " + P.pick + ". Tick " + (P.pick - k.length) + " more, or press the button again to go on."); }
      R.pk = k; move(1);
    };
  }

  function finish() { R.e = 1; R.at = -1; log(); keep(); draw(1); }
  function result(top) {
    var t = sums(), L = logged(), by = {}, chs, part = t.n < t.total || left() || (P.pick && R.pk && R.pk.length < P.pick); L.forEach(function (x) { by[x.c] = (by[x.c] || 0) + x.m; });
    chs = t.lost.reduce(function (o, x) { o[x.c] = (o[x.c] || 0) + x.m; return o; }, {}); chs = Object.keys(chs).sort(function (a, b) { return chs[b] - chs[a]; });
    var h = '<div class="osh"><button class="g" data-ic="left" id="osx">Back to the paper</button></div><div class="card osc osd"><h2>Your marks</h2><p class="ost2"><b>' + t.got + "</b> out of " + t.of + "</p>" + '<p class="mu">' + (part ? "On the " + t.n + (t.n == 1 ? " question" : " questions") + " you did." : P.sub + ", " + P.title.toLowerCase() + ".") + "</p>";
    if (!t.lost.length) h += "<p>" + (t.n ? "You did not lose any marks. Well done." : "") + "</p>";
    else if (L.length) h += '<div class="osl"><p>These marks were added to <b>Where I lose marks</b>:</p><ul>' + Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).map(function (c, i, a) { return i < 3 ? "<li>" + esc(c) + ": " + mk(by[c]) + "</li>" : i == 3 ? '<li class="mu">and ' + (a.length - 3) + (a.length == 4 ? " more chapter" : " more chapters") + "</li>" : ""; }).join("") + '</ul><div class="row"><button id="osu" data-ic="undo">Undo</button><button id="osw" data-ic="trend">See where I lose marks</button></div></div>';
    else h += '<div class="osl"><p>These mistakes are not in Where I lose marks.</p><div class="row"><button id="osz" data-ic="plus">Add them</button></div></div>';
    h += '<div class="row osb"><button class="p" id="osn">' + (chs.length ? "Practise what I got wrong" : "Make another paper") + '</button><button id="oss" data-ic="share">Send to a friend</button><button class="g" id="osa">See my answers</button></div></div>';
    box.innerHTML = h; var on = function (i, f) { var e = $(i); if (e) e.onclick = f; };
    on("osx", close); on("osu", undo); on("osz", redo); on("osw", function () { go("ml"); lkV("p"); }); on("osa", function () { R.at = 0; draw(1); });
    on("oss", function () { sendQ(); var e = $("qsm"); if (e && !part) e.value = t.got; });
    on("osn", function () { close(); QS = SUBS.indexOf(P.sub) < 0 ? QS : SUBS.indexOf(P.sub); QT = "c"; QM = "q"; QSRC = "i"; $("qc").value = chs.slice(0, 3).join(", "); $("qk").value = chs.length == 1 ? 10 : 20; render(); qtUI(); instQ(); });
    if (top) begin();
  }

  /* ---------- opening and closing ---------- */
  function close() { $("p-q").classList.remove("osn"); $("osv").innerHTML = ""; if (window.osUI) osUI(); scrollTo(0, 0); }
  async function open(link) {
    var sub = QGEN.linkSub(link), r; if (!sub || !(await QGEN.load(sub))) return false; r = QGEN.openLink(link); if (!r || !r.same || !r.qs) return false;
    P = { id: idOf(link), link: link, sub: sub, title: r.title, marks: r.marks, qs: r.qs, pick: r.pick, mode: r.mode };
    var q = $("qo"); if (q.dataset.link != link) { q.classList.remove("mu"); q.dataset.raw = r.paper; q.dataset.src = "qgen"; q.dataset.key = r.key; q.dataset.link = link; q.innerHTML = fmt(r.paper); $("qko").style.display = "none"; }
    R = clean(all()[P.id], link); if (R.e) R.at = -1; keep(); go("q"); $("p-q").classList.add("osn"); draw(1); return true;
  }
  window.ONS = { open: open, close: close, steps: function () { return P && R ? steps() : []; }, state: function () { return { p: P, r: R, t: P && R ? sums() : null }; } };
})();
