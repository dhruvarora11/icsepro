/* ICSE Pro: the My progress page. It only draws what learn.js knows; nothing is worked out twice and nothing is made up.
   Loaded the first time the page is opened. */
(function () {
  "use strict";
  var SUB = "", LAST = "", TX = ["", "Weak", "Okay", "Strong"];
  var mk = function (n) { return LN.num(n) + (n == 1 ? " mark" : " marks"); }, day = function (d) { return pFmt(d).replace(/^\w+ /, ""); };
  var KIND = { p: "Practice paper", x: "Timed exam", c: "Checked answer", b: "Boss challenge", d: "Daily puzzle" };

  var papers = LN.papers, WD = 0;
  function between(L, a, b) { return L.reduce(function (t, p) { if (p.d > a && p.d <= b) { t.g += p.g; t.o += p.o; t.n++; } return t; }, { g: 0, o: 0, n: 0 }); }

  /* ---------- marks over time ---------- */
  function chart(L, W) {
    L = L.filter(function (p) { return p.o >= 5; }).slice(-12); if (L.length < 3) return L.length ? '<p class="mu">Do ' + (3 - L.length) + " more " + (L.length == 2 ? "paper" : "papers") + " to see how your marks change.</p>" : "";
    W = Math.max(240, Math.min(1000, W)); var H = 190, l = 44, r = 14, t = 14, b = 28, x = function (i) { return l + (W - l - r) * i / (L.length - 1); }, y = function (v) { return t + (H - t - b) * (1 - v); }, v = L.map(function (p) { return p.g / p.o; });
    return '<div class="prt"><svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Marks in your last ' + L.length + " papers: " + L.map(function (p, i) { return day(p.d) + " " + Math.round(v[i] * 100) + "%"; }).join(", ") + '">' +
      [0, .5, 1].map(function (g) { return '<line class="gd" x1="' + l + '" x2="' + (W - r) + '" y1="' + y(g) + '" y2="' + y(g) + '"/><text x="' + (l - 8) + '" y="' + (y(g) + 4) + '" text-anchor="end">' + g * 100 + "%</text>"; }).join("") +
      '<polyline points="' + v.map(function (z, i) { return x(i).toFixed(1) + "," + y(z).toFixed(1); }).join(" ") + '"/>' + v.map(function (z, i) { return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(z).toFixed(1) + '" r="5"/>'; }).join("") +
      '<text x="' + l + '" y="' + (H - 6) + '">' + day(L[0].d) + '</text><text x="' + (W - r) + '" y="' + (H - 6) + '" text-anchor="end">' + day(L[L.length - 1].d) + "</text>" +
      L.map(function (p, i) { var w = (W - l - r) / (L.length - 1); return '<rect class="ht" data-i="' + i + '" x="' + (x(i) - w / 2).toFixed(1) + '" y="0" width="' + w.toFixed(1) + '" height="' + H + '"/>'; }).join("") + '</svg><div class="ptp" hidden></div></div>';
  }
  function tips(e, L) {
    var svg = e.querySelector(".prt svg"), tip = e.querySelector(".ptp"); if (!svg) return; L = L.filter(function (p) { return p.o >= 5; }).slice(-12); var C = svg.querySelectorAll("circle");
    var on = function (ev) { var h = ev.target.closest && ev.target.closest(".ht"), i, p, a, z; C.forEach(function (c) { c.classList.remove("on"); }); if (!h) { tip.hidden = true; return; } i = +h.dataset.i; p = L[i]; C[i].classList.add("on"); tip.innerHTML = "<b>" + LN.num(p.g) + " of " + LN.num(p.o) + "</b><span>" + esc(PABB[p.s] || p.s) + ", " + day(p.d) + "</span>"; tip.hidden = false; a = C[i].getBoundingClientRect(); z = svg.parentNode.getBoundingClientRect(); tip.style.left = Math.max(0, Math.min(z.width - tip.offsetWidth, a.left - z.left + a.width / 2 - tip.offsetWidth / 2)) + "px"; tip.style.top = Math.max(0, a.top - z.top - tip.offsetHeight - 8) + "px"; };
    svg.addEventListener("pointermove", on); svg.addEventListener("pointerdown", on); svg.addEventListener("pointerleave", function (ev) { if (ev.pointerType != "touch") on(ev); });
  }
  function sums(L) {
    var t = today(), a = between(L, padd(t, -30), t), b = between(L, padd(t, -60), padd(t, -30)), pa = a.o && Math.round(a.g / a.o * 100), pb = b.o && Math.round(b.g / b.o * 100); if (!a.o) return '<p class="mu">You have not marked a paper in the last 30 days.</p>';
    return '<p class="prn"><b>' + pa + '%</b> <span>' + LN.num(a.g) + " of " + mk(a.o) + ", last 30 days</span></p>" + (a.o >= 20 && b.o >= 20 ? '<p class="mu">' + (pa > pb + 2 ? "Up from " + pb + "% in the 30 days before." : pa < pb - 2 ? "Down from " + pb + "% in the 30 days before. Harder papers can do that too." : "About the same as the 30 days before (" + pb + "%).") + "</p>" : "");
  }
  function list(L) {
    if (!L.length) return ""; return '<details class="prd"><summary class="mu">Every result that counts here</summary><p class="mu">Take out a result that is not fair, for example a paper you did with your notes open.</p><div>' + L.slice().reverse().slice(0, 40).map(function (p) { return '<div class="row prx"><span><b>' + LN.num(p.g) + " of " + LN.num(p.o) + "</b> " + esc(p.s) + (p.c.length ? "<small>" + esc(p.c.slice(0, 3).join(", ")) + (p.c.length > 3 ? " and " + (p.c.length - 3) + " more" : "") + "</small>" : "") + '<small>' + KIND[p.k] + ", " + day(p.d) + '</small></span><button class="g ib" data-ic="x" data-del="' + esc(p.p) + '" aria-label="Take out this result: ' + esc(p.s) + ", " + LN.num(p.g) + " of " + LN.num(p.o) + '"></button></div>'; }).join("") + "</div></details>";
  }

  /* ---------- what to do next ---------- */
  var row = function (s, c, why, main) { return chRow(s, c, s + ". " + why, main); };

  /* ---------- every chapter ---------- */
  function step(n) { return '<i class="lv lv' + n + '" aria-hidden="true"><b></b><b></b><b></b></i>'; }
  function chapter(s, c) { var a = LN.look(s, c), l = LN.last(s, c), d = LN.due(s, c) >= 1; return '<div class="prc"><span><strong>' + esc(c) + "</strong><small>" + (a.x.n ? "You got " + LN.say(s, c) + "." : a.by == "you" ? "You rated it " + TX[a.lv].toLowerCase() + "." : "") + (l ? " Last studied " + day(l) + (d ? ", so it is time to revise." : ".") : "") + "</small></span><em>" + step(a.lv) + LN.NAME[a.lv] + "</em></div>"; }
  function subject(s) {
    var C = S.ch[s] || [], n = [0, 0, 0, 0], p = prog(s); C.forEach(function (c) { n[LN.lv(s, c)]++; }); if (!C.length) return "";
    return '<details data-sub="' + esc(s) + '"' + (SUB == s ? " open" : "") + '><summary><b>' + esc(s) + '</b><span class="mu">' + [p[0] ? Math.round(p[0] / p[1] * 100) + "% ticked" : "", n[3] ? n[3] + " strong" : "", n[2] ? n[2] + " getting there" : "", n[1] ? n[1] + " to work on" : ""].filter(Boolean).join(", ") + "</span></summary>" + C.slice().sort(function (a, b) { return (LN.lv(s, a) || 9) - (LN.lv(s, b) || 9); }).map(function (c) { return chapter(s, c); }).join("") + "</details>";
  }

  function draw() {
    var e = $("prgv"), A = papers(), subs = SUBS.filter(function (s) { return A.some(function (p) { return p.s == s; }); }), f = subs.length > 1 && subs.indexOf(LAST) >= 0 ? LAST : "", L = papers(f), W = LN.weak().slice(0, 4), D = LN.dueL().filter(function (x) { return !W.some(function (w) { return w.s == x.s && w.c == x.c; }); }).slice(0, 4), main = 1, h = "";
    if (!A.length && !W.length && !D.length && !SUBS.some(function (s) { return prog(s)[0]; })) {
      e.innerHTML = '<div class="card"><h2>Your marks will show up here</h2><p>Make a short paper, answer it on screen, and you will see which chapters are strong and which need work.</p><div class="row"><button class="p" data-ic="flask" data-do="n">Make a practice paper</button></div></div>'; return wire(e, L);
    }
    h += '<div class="hg"><div class="card"><h2>' + (W.length ? "Work on these first" : "Nothing looks weak") + "</h2>" + (W.length ? W.map(function (x) { var r = row(x.s, x.c, x.why, main); main = 0; return r; }).join("") : '<p class="mu">' + (A.length ? "None of your chapters has low marks right now." : "Answer a paper on screen to find out which chapters need work.") + "</p>") + "</div>";
    h += '<div class="card"><h2>Time to revise</h2>' + (D.length ? D.map(function (x) { var r = row(x.s, x.c, "You last studied this " + LN.ago(x.n) + ".", main); main = 0; return r; }).join("") : '<p class="mu">Nothing is due today. A chapter comes back here some days after you study it, sooner when your marks in it are low.</p>') + '<div class="row"><button class="' + (main ? "p" : "g") + '" data-ic="spark" data-do="d">Plan my day</button></div></div></div>';
    if (A.length) h += '<div class="card prm"><h2>Your marks in practice</h2>' + (subs.length > 1 ? '<div class="chips prf">' + [""].concat(subs).map(function (s) { return '<button class="chip' + (f == s ? " on" : "") + '" aria-pressed="' + (f == s) + '" data-f="' + esc(s) + '">' + esc(s || "All") + "</button>"; }).join("") + "</div>" : "") + sums(L) + chart(L, (WD = e.clientWidth) - (WD < 640 ? 34 : 42)) + list(L) + "</div>";
    h += '<h2 class="prh">Every chapter</h2><div class="card prl">' + SUBS.slice().sort(function (a, b) { return (S.ex[a] || "9") < (S.ex[b] || "9") ? -1 : 1; }).map(subject).join("") + "</div>";
    h += '<details class="prd"><summary class="mu">How is this worked out?</summary><ul><li>Only marks you really got count: papers you answer on screen, timed exams, boss challenges and answers you choose to save. The daily puzzle is just for fun and does not count.</li><li>A level uses your newest results in a chapter, going back until they cover at least 7 marks. So one good paper is enough to move up. Under half is “Needs work”. 80% or more is “Strong”. Fewer than 5 marks is too little to tell.</li><li>Your own rating counts until newer marks come in.</li><li>These are your practice marks. They do not predict your board result.</li></ul></details>';
    e.innerHTML = h; wire(e, L);
  }
  function wire(e, L) {
    tips(e, L); e.onclick = function (ev) {
      var b = ev.target.closest("button"); if (!b) return; var d = b.dataset;
      if (d.f != null) { LAST = d.f; draw(); var n = [].filter.call(e.querySelectorAll("[data-f]"), function (x) { return x.dataset.f == LAST; })[0]; if (n) n.focus(); return; }
      if (d.del) { var was = S.ev.slice(), tk = S.tasks.filter(function (t) { return t.ep === d.del; }); LN.drop(d.del); save(); render(); var o = e.querySelector(".prd"); if (o) o.open = true; undoT("Result taken out", function () { S.ev = was; tk.forEach(function (t) { t.d = true; t.ep = d.del; }); LN.fresh(); save(); render(); }); return; }
      if (d.do == "n") { var s = SUBS.indexOf("Mathematics") >= 0 ? "Mathematics" : SUBS.filter(instHas)[0]; if (s) qMake(s); else go("q"); } else if (d.do == "d") planAsk();
    };
    e.querySelectorAll("details[data-sub]").forEach(function (x) { x.ontoggle = function () { if (x.open) SUB = x.dataset.sub; else if (SUB == x.dataset.sub) SUB = ""; }; });
  }
  addEventListener("resize", function () { var e = $("prgv"); if (cur == "pr" && e.querySelector(".prt") && Math.abs(e.clientWidth - WD) > 8) draw(); });
  window.PR = { draw: draw };
})();
