/* Night-before sheet: one A4 page for the evening before a paper, made from what the student has saved. Loaded only when it is opened.
   Nothing new is saved. A name typed here is only printed.
   How each paper is divided comes from the 2025 board papers in CISCE's own reports (Economics: 2024) and the 2027 syllabuses. The minutes are our suggestion, except
   questions 1 and 2 of English Paper 1, where the paper itself says 30 and 20 minutes. They always add up to the length of the paper. */
window.NB = (function () {
  "use strict";
  var CH = function (n, of) { return ["Read the part with a choice first: " + of + ". Pick the " + n + " you know best.", "Then read the part where you answer everything, and notice the marks."]; };
  var SCI = { r: CH("four", "Section B"), t: [["Section A: answer everything (40 marks)", 55], ["Section B: four answers (10 marks each)", 55, "about 14 minutes each"], ["Check units, signs and labels", 10]] };
  var PAT = {
    "Physics": SCI, "Chemistry": { r: SCI.r, t: SCI.t.slice(0, 2).concat([["Check equations, units and labels", 10]]) }, "Biology": { r: SCI.r, t: SCI.t.slice(0, 2).concat([["Check spellings and labels", 10]]) },
    "Economics": { r: SCI.r, t: SCI.t.slice(0, 2).concat([["Read your answers again", 10]]) },
    "Mathematics": { r: CH("four", "Section B"), t: [["Section A: answer everything (40 marks)", 80], ["Section B: four answers (10 marks each)", 88, "about 22 minutes each"], ["Check signs and copied numbers", 12]] },
    "English Language": { r: ["Choose your composition topic and think of three points for it.", "Read the passage in Question 4 once, then see what the letter, notice and email ask for."], t: [["Question 1: composition (20 marks)", 30], ["Question 2: letter (10 marks)", 20], ["Question 3: notice and email (10 marks)", 15], ["Question 4: passage and summary (20 marks)", 25], ["Question 5: grammar (20 marks)", 20], ["Check spelling and format", 10]] },
    "English Literature": { r: ["Read Sections B, C and D first. Pick four questions, with at least one from each section.", "Then read the short questions in Section A."], t: [["Section A: short questions (16 marks)", 20], ["Four answers from B, C and D (16 marks each)", 88, "about 22 minutes each"], ["Read your answers again", 12]] },
    "History & Civics": { r: CH("two from Section A and the three from Section B", "Part II"), t: [["Part I: answer everything (30 marks)", 40], ["Part II: five answers (10 marks each)", 70, "14 minutes each"], ["Read your answers again", 10]] },
    "Geography": { r: CH("five", "Part II"), t: [["Part I: answer everything (30 marks)", 40], ["Part II: five answers (10 marks each)", 70, "14 minutes each"], ["Check the map and labels", 10]] },
    "Hindi": { r: ["Read Section B first. Pick four questions from your two books, with at least one from each book.", "Then choose your composition topic in Section A."], t: [["Section A: answer everything (40 marks)", 80], ["Section B: four answers (10 marks each)", 88, "22 minutes each"], ["Check spellings and matras", 12]] },
    "Computer Applications": { r: CH("four programs", "Section B"), t: [["Section A: answer everything (40 marks)", 45], ["Section B: four programs (15 marks each)", 65, "about 16 minutes each"], ["Check brackets, semicolons and variable names", 10]] }
  }, OTHER = { r: ["Read the questions with a choice first, and pick the ones you know best.", "Then read the questions you must answer, and notice the marks."], t: [["All your answers", 110, "about 1 minute for each mark"], ["Read your answers again", 10]] };
  /* the advice in My mistakes, said for the night before: a new habit is too late, so these five say what to do in the exam hall */
  var TIP = { "Concept gap": "Read your notes on the chapters above once more, slowly. Do not start new ones.", "Wrong formula or method": "Write the formula first, then put in the numbers.", "Diagram / labels": "Draw with a pencil and a ruler, and label every part.", "Ran out of time": "If you are stuck, leave a space, go on, and come back at the end.", "Spelling or grammar": "Keep two minutes at the end to read for spelling." };
  var EASY = { "Mathematics": ["Silly mistake", "Steps / presentation", "Didn’t read the question"], "Physics": ["Missing units", "Diagram / labels", "Didn’t read the question"], "Chemistry": ["Didn’t read the question", "Missing units", "Silly mistake"], "Biology": ["Diagram / labels", "Spelling or grammar", "Didn’t read the question"], "Geography": ["Diagram / labels", "Didn’t read the question", "Ran out of time"], "Computer Applications": ["Silly mistake", "Didn’t read the question", "Ran out of time"] }, EASYX = ["Didn’t read the question", "Ran out of time", "Spelling or grammar"];
  var LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var box = function () { return $("nbv"); }, day = function (d) { var x = pd(d); return LONG[x.getDay()] + ", " + x.getDate() + " " + MONL[x.getMonth()] + " " + x.getFullYear(); }, clip = function (t, n) { t = String(t); return t.length > n ? t.slice(0, n - 1).trim() + "…" : t; };
  function before(t) { var m = +t.slice(0, 2) * 60 + +t.slice(3) - 30, h = Math.floor(m / 60); return (h > 12 ? h - 12 : h) + ":" + String(m % 60).padStart(2, "0") + "\u00a0" + (h < 12 ? "am" : "pm"); }
  /* the student's papers, the next one first; when all are over, all of them */
  function papers() { var L = SUBS.filter(function (s) { return TTX[s]; }).map(function (s) { return { s: s, d: S.ex[s] || TTX[s][0] }; }).sort(function (a, b) { return a.d.localeCompare(b.d); }), n = L.filter(function (x) { return x.d >= today() && !exOver(x.s); }); return n.length ? n : L; }

  /* chapters to look at: marked weak or with marks lost first, then the ones many students find tough */
  function weak(s, n) {
    var L = (S.ch[s] || []).map(function (c, i) { var lv = LN.lv(s, c), w = lv == 1, k = pLeak(s, c); return { c: c, i: i, w: w, k: k, v: (w ? 5 : 0) + k, t: pTough(s, c), ok: lv == 3 }; }), A = L.filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v || a.i - b.i; }).slice(0, n);
    var own = A.length; if (own < 3) L.filter(function (x) { return !x.v && !x.ok; }).sort(function (a, b) { return b.t - a.t || a.i - b.i; }).slice(0, (own ? 3 : n) - own).forEach(function (x) { A.push(x); });
    return { L: A, own: own };
  }
  /* why marks were lost: this subject first, then all subjects, then the easy marks in this kind of paper */
  function why(s) {
    var sum = function (f) { var o = {}; (S.leaks || []).filter(function (x) { return !x.f && f(x); }).forEach(function (x) { if (LT[x.r]) o[x.r] = (o[x.r] || 0) + lkM(x); }); return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }); }, A = sum(function (x) { return x.s == s; }), own = A.length;
    if (!own) { A = sum(function () { return true; }); own = A.length; } (EASY[s] || EASYX).forEach(function (r) { if (A.length < 3 && A.indexOf(r) < 0) A.push(r); });
    return { L: A.slice(0, 3), own: own };
  }

  function sheet(s, name) {
    var r = TTX[s], p = PAT[s] || OTHER, own = S.ex[s] && S.ex[s] != r[0] ? S.ex[s] : "", w = weak(s, 4), y = why(s), C = TCS.indexOf(s) >= 0 && window.TC ? pickCards(s, w.L.map(function (x) { return x.c; })) : [];
    var h = '<div class="nbh"><div><h3>' + esc(s) + "</h3>" + (r[5] ? "<p>" + esc(r[5]) + "</p>" : "") + "</div>" + (name ? "<p>" + esc(clip(name, 40)) + "</p>" : "") + '</div><p class="nbd"><b>' + day(r[0]) + "</b><br>Starts at " + ttTime(r[1]) + " · " + r[2] + " hours, and 15 minutes to read the paper first<br>Be in your seat by " + before(r[1]) + "</p>" + (own ? "<p>You typed a different date for this paper: " + day(own) + ". Check which one is right.</p>" : "");
    h += "<h4>" + (w.own ? "Your weakest chapters" : "Chapters worth a last look") + "</h4><ul>" + w.L.map(function (x) { var t = x.w && x.k ? "you marked it weak and lost marks here" : x.w ? "you marked it weak" : x.k ? "you lost marks here" : w.own ? "many students find it tough" : ""; return "<li><b>" + esc(clip(x.c, 60)) + "</b>" + (t ? ": " + t : "") + "</li>"; }).join("") + "</ul>";
    if (C.length) h += "<h4>Mistakes to avoid</h4><ul>" + C.map(function (x) { return "<li>" + esc(x.w) + " <b>" + esc(x.d) + "</b></li>"; }).join("") + "</ul>";
    h += "<h4>" + (y.own ? "Where you lose marks" : "Easy marks to save") + "</h4><ul>" + y.L.map(function (k) { return "<li><b>" + esc(k) + ":</b> " + esc(TIP[k] || LT[k]) + "</li>"; }).join("") + "</ul>";
    h += "<h4>The first 15 minutes: read, do not write</h4><ul>" + p.r.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul><h4>How to share " + r[2] + " hours</h4><table>" + p.t.map(function (x) { return "<tr><td>" + esc(x[0]) + (x[2] ? "<small>" + esc(x[2]) + "</small>" : "") + "</td><td>" + x[1] + " min</td></tr>"; }).join("") + '</table><p class="nbf"><b>Check the date, time and centre on your admit card and on cisce.org.</b> Pack the card tonight, then sleep on time. The time plan follows recent board papers. If your paper says something else, follow your paper.</p>';
    return h;
  }
  function pickCards(s, chs) { var A = TC.pick(s, chs, 3); if (A.length < 3) TC.pick(s, [], 12).forEach(function (x) { if (A.length < 3 && A.indexOf(x) < 0) A.push(x); }); return A; }

  function open(s) {
    var P = papers(); if (!P.length) { toast("Choose your subjects first"); return; } if (!P.some(function (x) { return x.s == s; })) { if (s && TTX[s] && SUBS.indexOf(s) >= 0) P.push({ s: s, d: TTX[s][0] }); else s = P[0].s; }
    box().innerHTML = '<div class="osh noprint"><button class="g" data-ic="left" id="nbx">Back to Planner</button></div><div class="ph noprint"><div><h2 tabindex="-1">Night-before sheet</h2><p class="mu">One page to read the evening before a paper.</p></div></div>' +
      '<div class="nbt noprint"><label>Paper <select id="nbs">' + P.map(function (x) { return "<option" + (x.s == s ? " selected" : "") + ">" + esc(x.s) + "</option>"; }).join("") + '</select></label><label>Your name, if you want it on the page <input id="nbn" maxlength="40" autocomplete="off"></label><button class="p" data-ic="print" id="nbp">Print this page</button></div><div class="card nbs" id="nbo"></div>';
    $("p-plan").classList.add("nbn"); var draw = function () { $("nbo").innerHTML = sheet($("nbs").value, $("nbn").value.trim()); }; draw();
    $("nbs").onchange = draw; $("nbn").oninput = draw; $("nbx").onclick = close; $("nbp").onclick = function () { window.print(); }; scrollTo(0, 0); box().querySelector("h2").focus({ preventScroll: true });
  }
  function close() { $("p-plan").classList.remove("nbn"); box().innerHTML = ""; scrollTo(0, 0); }
  return { open: open, close: close, pat: function (s) { return PAT[s] || OTHER; } };
})();
