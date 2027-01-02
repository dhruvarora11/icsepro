/* ICSE Pro: the Notes page (#notes). One file of words for each chapter in notes/<subject>/, listed in notes/index.js.
   How a chapter file is written is in docs/NOTES.md. This file turns it into a page: notes, quick revision, flashcards and a test,
   the list of chapters, the search, the formula sheet and the key words of a subject.
   What a student did here is kept in S.nt: p = how far each chapter was read, b = bookmarks, k = key words they know, l = the chapter read last. */
window.NOTES = (function () {
  "use strict";
  var ST = { s: "", c: "", v: "full", at: "" }, IX = null, TXT = {}, OB = null, HID = 0, FC = null, TS = {}, SEQ = 0, ALLS = 0;
  var DEP = 0, LIB = 0, WANT;/* how many steps back stay inside Notes, whether the last of them is the list, and what was asked for before the list was here */
  var $ = function (i) { return document.getElementById(i); }, E = function (t) { return esc(String(t)); }, box = function () { return $("ntv"); };
  var SZ = function () { try { return +localStorage.getItem("icse_ntz") || 0; } catch (e) { return 0; } };
  var plural = function (n, w) { return n + " " + w + (n == 1 ? "" : "s"); };

  /* ---------- saved work ---------- */
  function nt() { var n = S.nt; if (!n || typeof n != "object") n = S.nt = {}; ["p", "b", "k"].forEach(function (k) { if (!n[k] || typeof n[k] != "object") n[k] = {}; }); return n; }
  function look(k) { return (S.nt && S.nt[k]) || {}; }
  var K = function (s, c) { return s + "|" + c; }, pct = function (s, c) { return +look("p")[K(s, c)] || 0; };

  /* ---------- the list of chapters ---------- */
  function index() { return IX ? Promise.resolve(IX) : useJS("notes/index.js?v=" + NTV).then(function () { IX = window.NTX; return IX; }); }
  /* a chapter in the list: [name, file, mark of this version, minutes, headings, key words, questions, formulas, how often it was asked] */
  function row(s, c) { var x = IX && IX[s]; return x ? x.ch.find(function (r) { return r[0] == c; }) : null; }
  function text(s, r) { var f = "notes/" + IX[s].dir + "/" + r[1] + ".md?v=" + r[2]; return TXT[f] ? Promise.resolve(TXT[f]) : useText(f).then(function (t) { return TXT[f] = parse(t); }); }
  function addr() {
    if (!ST.s || !IX) return "notes"; var x = IX[ST.s]; if (!x) return "notes"; var r = ST.c && row(ST.s, ST.c);
    return "notes/" + x.dir + (r ? "/" + r[1] : ST.v == "forms" ? "/formulas" : ST.v == "words" ? "/words" : "");
  }
  /* an address typed or opened from a link: notes/physics/force */
  function take(h) {
    var a = h.split("/"), s = Object.keys(IX).find(function (k) { return IX[k].dir == a[1]; }) || "", r = s && a[2] && IX[s].ch.find(function (x) { return x[1] == a[2]; });
    ST = { s: s, c: r ? r[0] : "", v: a[2] == "formulas" ? "forms" : a[2] == "words" ? "words" : "full", at: "" };
  }

  /* ---------- from words to a page ---------- */
  var W = { en: { start: "Start here", learn: "Learn this", tip: "Exam tip", f: "Formula", eq: "Equation", ex: "Example", ans: "Show the answer", hid: "Hide the answer", test: "Test yourself", mis: "Mistakes the examiners reported", mi2: "Mistakes to avoid", w: "What goes wrong", d: "Do this instead", key: "Key words" },
    hi: { start: "शुरुआत", learn: "याद कीजिए", tip: "परीक्षा के लिए", f: "सूत्र", eq: "समीकरण", ex: "उदाहरण", ans: "उत्तर देखिए", hid: "उत्तर छिपाइए", test: "अपनी जाँच कीजिए", mis: "परीक्षकों की बताई हुई गलतियाँ", mi2: "इन गलतियों से बचिए", w: "गलती", d: "सही तरीका", key: "मुख्य शब्द" } };
  /* straight quotes become curly ones, but not inside formulas, code or the line of a figure */
  function curly(t) { return t.split("\n").map(function (l) { return /^\s*\{"/.test(l) ? l : l.split(/(\$[^$]*\$|`[^`]*`)/).map(function (x, i) { return i % 2 ? x : x.replace(/"([^"]*)"/g, function (m, a, i, s) { return /[(+=,]\s*$/.test(s.slice(0, i)) || /^(\.\w+\(|\s*[+;)])/.test(s.slice(i + m.length)) ? m : "\u201C" + a + "\u201D"; }).replace(/([A-Za-z\u0900-\u097F])'(?=[a-z\s.,;:)?!]|$)/g, "$1\u2019"); }).join(""); }).join("\n"); }
  function pre(t) { return curly(t).replace(/<=\(((?:[^()]|\([^()]*\))*)\)=>/g, "\uE002$1\uE003").replace(/--\(((?:[^()]|\([^()]*\))*)\)-->/g, "\uE000$1\uE001"); }
  function post(h) { return h.replace(/<div class="ln">(?=\u2022 |\d{1,2}\. |\(?(?:[a-h]|[ivx]{1,4})\) )/g, '<div class="ln nli">').replace(/\uE000([\s\S]*?)\uE001/g, '<span class="nar"><small>$1</small><i>\u2192</i></span>').replace(/\uE002([\s\S]*?)\uE003/g, '<span class="nar"><small>$1</small><i class="rv">\u21CC</i></span>'); }
  function P(t) { return post(MD.fmt(pre(t))); }
  function T(t) { var h = P(t), m = /^<div class="md"><div class="ln">([\s\S]*)<\/div><\/div>$/.exec(h); return m && m[1].indexOf('<div class="ln">') < 0 ? m[1] : h; }
  var cut = function (t) { var i = t.lastIndexOf(" | "); return i < 0 ? [t, ""] : [t.slice(0, i).trim(), t.slice(i + 3).trim()]; };

  /* a small drawing language, so that every figure has one look: the first line is "width height what it shows", then one shape on each line */
  var INK = { p: "#6549d6", r: "#c0392b", g: "#6b6780", b: "#1f6fb2", n: "#2e7d4f", o: "#b46a00", k: "#111", w: "#fff" }, TINT = { p: "#ece8fb", r: "#fbe3df", g: "#eceaf2", b: "#dfeefa", n: "#dff2e6", o: "#fdeed6", k: "#eceaf2", w: "#fff" };
  function draw(src) {
    var L = src.split("\n").filter(function (x) { return x.trim(); }), h = (L.shift() || "").trim().split(/\s+/), w = +h[0] || 300, H = +h[1] || 150, alt = h.slice(2).join(" "), o = "";
    var N = { l: 4, d: 4, a: 4, A: 4, v: 4, c: 3, C: 3, f: 3, e: 4, E: 4, r: 4, R: 4, q: 4, Q: 4, t: 2, s: 2, n: 2, T: 2, S: 2 }, two = function (v) { return Math.round(v * 100) / 100; };
    function put(x, y, s, a, col, bold, halo) { var P = s.split(";"), y0 = y - (P.length - 1) * 7; return P.map(function (q, i) { return '<text x="' + two(x) + '" y="' + two(y0 + i * 14) + '" text-anchor="' + a + '" style="fill:' + col + (bold ? ";font-weight:700" : "") + (halo ? ";paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round" : "") + '">' + E(q.trim()) + "</text>"; }).join(""); }
    function head(x1, y1, x2, y2, c) { var a = Math.atan2(y2 - y1, x2 - x1), n = 8, q = 3.6, bx = x2 - n * Math.cos(a), by = y2 - n * Math.sin(a); return '<polygon style="fill:' + c + ';stroke:none" points="' + [x2, y2, bx - q * Math.sin(a), by + q * Math.cos(a), bx + q * Math.sin(a), by - q * Math.cos(a)].map(two).join(" ") + '"/>'; }
    L.forEach(function (l) {
      var m = /^\s*([A-Za-z])(?:\.([a-z]))?\s+(.*)$/.exec(l); if (!m) return; var k = m[1], c = INK[m[2] || (k == "d" || k == "A" ? "g" : "k")] || INK.k, t = TINT[m[2] || "p"] || TINT.p, a = m[3].trim();
      if (k == "p" || k == "P") { o += '<path d="' + E(a) + '" style="fill:' + (k == "P" ? t : "none") + ";stroke:" + c + '"/>'; return; }
      if (k == "z" || k == "Z") { o += '<polygon points="' + E(a) + '" style="fill:' + (k == "Z" ? t : "none") + ";stroke:" + c + '"/>'; return; }
      var n = N[k]; if (!n) return; var q = a.split(/\s+/), v = q.slice(0, n).map(Number), s = q.slice(n).join(" "), st = ' style="stroke:' + c + ';fill:none"', sf = ' style="stroke:' + c + ";fill:" + t + '"';
      if (k == "t") o += put(v[0], v[1], s, "middle", c, 0, 1); else if (k == "s") o += put(v[0], v[1], s, "start", c, 0, 1); else if (k == "n") o += put(v[0], v[1], s, "end", c, 0, 1); else if (k == "T") o += put(v[0], v[1], s, "middle", c, 1, 1); else if (k == "S") o += put(v[0], v[1], s, "start", c, 1, 1);
      else if (k == "c" || k == "C") { o += '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="' + v[2] + '"' + (k == "C" ? sf : st) + "/>"; if (s) o += put(v[0], v[1] + 4, s, "middle", c); }
      else if (k == "f") o += '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="' + v[2] + '" style="stroke:none;fill:' + c + '"/>' + (s ? put(v[0] + v[2] + 4, v[1] + 4, s, "start", c, 0, 1) : "");
      else if (k == "e" || k == "E") { o += '<ellipse cx="' + v[0] + '" cy="' + v[1] + '" rx="' + v[2] + '" ry="' + v[3] + '"' + (k == "E" ? sf : st) + "/>"; if (s) o += put(v[0], v[1] + 4, s, "middle", c); }
      else if (k == "r" || k == "R" || k == "q" || k == "Q") { o += '<rect x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '" rx="' + (k == "q" || k == "Q" ? 8 : 1) + '"' + (k == "R" || k == "Q" ? sf : st) + "/>"; if (s) o += put(v[0] + v[2] / 2, v[1] + v[3] / 2 + 4, s, "middle", c == INK.k ? "#111" : c); }
      else { var x1 = v[0], y1 = v[1], x2 = v[2], y2 = v[3], L2 = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L2, uy = (y2 - y1) / L2, ar = k == "a" || k == "A" || k == "v";
        o += '<line x1="' + two(x1 + (k == "A" ? ux * 6 : 0)) + '" y1="' + two(y1 + (k == "A" ? uy * 6 : 0)) + '" x2="' + two(x2 - (ar && k != "v" ? ux * 6 : 0)) + '" y2="' + two(y2 - (ar && k != "v" ? uy * 6 : 0)) + '" style="stroke:' + c + '"' + (k == "d" ? ' stroke-dasharray="4 3"' : "") + "/>";
        if (k == "v") o += head(x1, y1, (x1 + x2) / 2 + ux * 4, (y1 + y2) / 2 + uy * 4, c); else if (ar) o += head(x1, y1, x2, y2, c); if (k == "A") o += head(x2, y2, x1, y1, c);
        if (s) { if (k == "a") o += put(x2 + ux * 9, y2 + uy * 11 + 4, s, ux > .5 ? "start" : ux < -.5 ? "end" : "middle", c, 0, 1); else o += put((x1 + x2) / 2 + (Math.abs(uy) > .7 ? 7 : 0), (y1 + y2) / 2 + (Math.abs(uy) > .7 ? 4 : -5), s, Math.abs(uy) > .7 ? "start" : "middle", c, 0, 1); } }
    });
    return '<div class="fig" style="max-width:' + Math.round(Math.min(620, w * 1.3)) + 'px"><svg viewBox="0 0 ' + w + " " + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + E(alt) + '">' + o + "</svg></div>";
  }
  /* structures of molecules. "C-C(d:CH3)-C | 2-methylpropane | C4H10": a chain with its branches up (u:) or down (d:). The hydrogens are filled in from the valency */
  var VAL = { C: 4, O: 2, N: 3, H: 1, Cl: 1, Br: 1, I: 1, F: 1 }, sub = function (t) { return E(t).replace(/(\d+)/g, '<tspan dy="3" font-size="10">$1</tspan><tspan dy="-3">\u200B</tspan>'); };
  function atoms(s) { /* the chain as [{a: atom, b: bond to the next, u: [bond, group], d: [bond, group], n: hydrogens}] */
    var A = [], re = /([A-Z][a-z]?)((?:\([ud]:[^)]*\))*)([-=#]?)/g, m; while ((m = re.exec(s.replace(/\s/g, ""))) && m[0]) { var x = { a: m[1], b: m[3] }; m[2].replace(/\(([ud]):([-=#]?)([^)]*)\)/g, function (_, k, b, g) { x[k] = [b || "-", g]; }); A.push(x); }
    var w = { "-": 1, "=": 2, "#": 3, "": 0 }; A.forEach(function (x, i) { x.n = VAL[x.a] - w[x.b] - (i ? w[A[i - 1].b] : 0) - (x.u ? w[x.u[0]] : 0) - (x.d ? w[x.d[0]] : 0); }); return A;
  }
  function mol(s) {
    var A = atoms(s), D = 36, n = A.length, o = "", up = 0, dn = 0, le = 0, ri = 0, X = function (i) { return i * D; };
    var bond = function (x1, y1, x2, y2, b) { var h = y1 == y2, k = b == "#" ? [-3.4, 0, 3.4] : b == "=" ? [-2, 2] : [0], g = 9, c = b == "#" || b == "=" ? ' style="stroke:' + INK.p + '"' : "", dx = Math.sign(x2 - x1) * g, dy = Math.sign(y2 - y1) * g; k.forEach(function (q) { o += '<line x1="' + (x1 + dx + (h ? 0 : q)) + '" y1="' + (y1 + dy + (h ? q : 0)) + '" x2="' + (x2 - dx + (h ? 0 : q)) + '" y2="' + (y2 - dy + (h ? q : 0)) + '"' + c + "/>"; }); };
    var put = function (x, y, t, c, a) { o += '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="' + (a || "middle") + '" style="font-size:14px;fill:' + (c || "#111") + '">' + sub(t) + "</text>"; };
    A.forEach(function (x, i) {
      var end = (i == 0 ? "l" : "") + (i == n - 1 ? "r" : ""), free = ["u", "d"].filter(function (k) { return !x[k]; }), H = x.n, P = []; put(X(i), 0, x.a, x.a == "C" ? "" : INK.p); if (x.b) bond(X(i), 0, X(i + 1), 0, x.b);
      ["u", "d"].forEach(function (k) { if (x[k]) { var q = k == "u" ? -1 : 1, y = 32 * q, g = x[k][1], z = 1;
        if (g == "CH3") { z = 3; bond(X(i), 0, X(i), 2 * y, "-"); put(X(i), 2 * y, "C"); [[-30, 0], [30, 0], [0, 30 * q]].forEach(function (v) { bond(X(i), 2 * y, X(i) + v[0], 2 * y + v[1], "-"); put(X(i) + v[0], 2 * y + v[1], "H", INK.g); }); if (!i) le = 1; if (i == n - 1) ri = 1; }
        else if (g == "OH") { z = 2; bond(X(i), 0, X(i), y, "-"); put(X(i), y, "O", INK.p); bond(X(i), y, X(i), 2 * y - 2 * q, "-"); put(X(i), 2 * y - 2 * q, "H", INK.p); }
        else { bond(X(i), 0, X(i), y, x[k][0]); if (/^(O|N|Cl|Br|I|F|H)$/.test(g)) put(X(i), y, g, INK.p); else put(X(i) - 5, y, g, /^C/.test(g) ? "" : INK.p, "start"); }
        if (k == "u") up = Math.max(up, z); else dn = Math.max(dn, z); } });
      if (end && n > 1) P = H == 1 ? [end] : H == 2 && free.length == 2 ? free.slice() : [end].concat(free); else if (n == 1) P = ["l", "r"].concat(free); else P = free; P = P.slice(0, H);
      P.forEach(function (k) { var v = k == "l" ? [-1, 0] : k == "r" ? [1, 0] : k == "u" ? [0, -1] : [0, 1]; bond(X(i), 0, X(i) + v[0] * 30, v[1] * 30, "-"); put(X(i) + v[0] * 30, v[1] * 30, "H", INK.g); if (k == "u") up = up || 1; if (k == "d") dn = dn || 1; if (k == "l") le = 1; if (k == "r") ri = 1; });
    });
    var x0 = -12 - (le ? 30 : 0), x1 = X(n - 1) + 12 + (ri ? 30 : 0), y0 = -[12, 44, 74, 106][up], y1 = [12, 44, 74, 106][dn]; A.forEach(function (x, i) { ["u", "d"].forEach(function (k) { if (x[k] && x[k][1].length > 2 && x[k][1] != "CH3") x1 = Math.max(x1, X(i) + 30); }); });
    return { w: x1 - x0, h: y1 - y0, s: '<svg viewBox="' + x0 + " " + y0 + " " + (x1 - x0) + " " + (y1 - y0) + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '" role="img" aria-label="Structure">' + o + "</svg>" };
  }
  function mols(src) { return '<div class="ntmo' + (/( \| .*){3}/.test(src) ? " ntmg" : "") + '">' + src.split("\n").filter(function (l) { return l.trim(); }).map(function (l) { var p = l.split(" | "); return "<figure>" + (p[3] ? '<small class="ntgh">' + T(p[3].trim()) + "</small>" : "") + mol(p[0].trim()).s + "<figcaption>" + (p[1] ? "<b>" + E(p[1].trim()) + "</b>" : "") + (p[2] ? " <small>" + T(p[2].trim()) + "</small>" : "") + "</figcaption></figure>"; }).join("") + "</div>"; }
  /* electron dot structures. "H2O | O 2, l H 1 0, d H 1 0": the middle atom and its lone pairs, then each neighbour: side, atom, shared pairs, lone pairs.
     A * after the shared pairs means that both electrons came from the middle atom. A charge at the end puts brackets round it all */
  function lewis(src) {
    return '<div class="ntmo">' + src.split("\n").filter(function (l) { return l.trim(); }).map(function (l) {
      var p = l.split(" | "), P = p[1].split(",").map(function (x) { return x.trim(); }), m = /^(\S+) (\d)$/.exec(P[0]), q = /^[\d]*[+\u2212-]$/.test(P[P.length - 1]) ? P.pop() : "", o = "", V = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }, R = 46, used = {}, b = [-15, -17, 15, 17];
      var mark = function (x, y, k, c) { o += k == "x" ? '<path d="M' + (x - 2.6) + " " + (y - 2.6) + "l5.2 5.2m0 -5.2l-5.2 5.2" + '" style="stroke:' + c + ';stroke-width:1.5"/>' : '<circle cx="' + x + '" cy="' + y + '" r="2.3" style="fill:' + c + ';stroke:none"/>'; };
      var pair = function (x, y, v, off, a, e, n) { for (var i = 0; i < n; i++) { var t = (i - (n - 1) / 2) * 11, sx = x + v[0] * off + (v[0] ? 0 : t), sy = y + v[1] * off + (v[1] ? 0 : t); var gx = v[0] ? 0 : 3.6, gy = v[0] ? 3.6 : 0; if (n > 1) { gx = v[0] ? 3.8 : 0; gy = v[0] ? 0 : 3.8; } mark(sx - gx, sy - gy, a, a == "x" ? INK.r : INK.p); mark(sx + gx, sy + gy, e, e == "x" ? INK.r : INK.p); } };
      var atom = function (x, y, t, lone, no, k) { o += '<text x="' + x + '" y="' + (y + 5.5) + '" text-anchor="middle" style="font-size:16px;font-weight:600">' + E(t) + "</text>"; ["u", "d", "r", "l"].filter(function (s) { return !no[s]; }).slice(0, lone).forEach(function (s) { pair(x, y, V[s], t.length > 1 ? 15 : 13, k, k, 1); }); };
      var ne = P.slice(1).map(function (x) { var a = x.split(" "); used[a[0]] = 1; return a; }); ne.forEach(function (a) { var v = V[a[0]], x = v[0] * R, y = v[1] * R, n = parseInt(a[2]), dn = /\*/.test(a[2]), op = { l: "r", r: "l", u: "d", d: "u" }[a[0]], no = {}; no[op] = 1; pair(0, 0, v, R / 2, "o", dn ? "o" : "x", n); atom(x, y, a[1], +a[3] || 0, no, "x"); b = [Math.min(b[0], x - 20), Math.min(b[1], y - 20), Math.max(b[2], x + 20), Math.max(b[3], y + 20)]; });
      atom(0, 0, m[1], +m[2], used, "o"); if (+m[2]) b = [Math.min(b[0], -20), Math.min(b[1], -20), Math.max(b[2], 20), Math.max(b[3], 20)];
      if (q) { var x0 = b[0] - 5, x1 = b[2] + 5; o += '<path d="M' + (x0 + 6) + " " + b[1] + "H" + x0 + "V" + b[3] + "H" + (x0 + 6) + "M" + (x1 - 6) + " " + b[1] + "H" + x1 + "V" + b[3] + "H" + (x1 - 6) + '" style="fill:none"/><text x="' + (x1 + 4) + '" y="' + (b[1] + 6) + '" text-anchor="start" style="font-size:13px">' + E(q) + "</text>"; b = [x0 - 2, b[1] - 6, x1 + 20, b[3] + 2]; }
      return '<figure><svg viewBox="' + b[0] + " " + b[1] + " " + (b[2] - b[0]) + " " + (b[3] - b[1]) + '" width="' + (b[2] - b[0]) + '" height="' + (b[3] - b[1]) + '" role="img" aria-label="Electron dot structure">' + o + "</svg><figcaption><b>" + T(p[0].trim()) + "</b>" + (p[2] ? " <small>" + T(p[2].trim()) + "</small>" : "") + "</figcaption></figure>";
    }).join("") + "</div>";
  }
  var JW = /\b(abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|extends|final|float|for|if|import|int|long|new|package|private|protected|public|return|short|static|super|switch|this|throws|try|void|while|true|false|null)\b/g;
  function code(t, k) {
    if (k == "out") return '<div class="ntk"><small>Output</small><pre>' + E(t) + "</pre></div>";
    var H = [], h = E(t).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|&quot;(?:[^&\\\n]|\\.|&(?!quot;))*&quot;|'(?:[^'\\\n]|\\.)'/g, function (m) { H.push('<span class="' + (m[0] == "/" ? "cc" : "cs") + '">' + m + "</span>"); return "\u0001" + (H.length - 1) + "\u0001"; }).replace(JW, "<b>$1</b>").replace(/\u0001(\d+)\u0001/g, function (_, n) { return H[+n]; });
    return '<div class="ntk ntkj"><pre tabindex="0">' + h.replace(/^( {4})+/gm, function (x) { return "\t".repeat(x.length / 4); }) + "</pre></div>";
  }

  /* the file as sections, each with its blocks. Nothing is drawn here, so a search or a formula sheet can use it too */
  function parse(src) {
    var L = src.replace(/\r/g, "").split("\n"), out = { start: [], S: [], Q: [], D: [], F: [] }, sec = null, b = null, i, m;
    function blk(t) { b = { t: t, L: [] }; (sec ? sec.B : out.start).push(b); return b; }
    function same(t) { return b && b.t == t ? b : blk(t); }
    for (i = 0; i < L.length; i++) {
      var l = L[i], t = l.trim();
      if (!t) { if (b && b.t == "md") b.L.push(""); else b = null; continue; }
      if (/^%%/.test(t) || /^# /.test(t)) continue;
      if (m = /^```(\w*)\s*(.*)/.exec(t)) { var c = m[2] ? [m[2]] : []; for (i++; i < L.length && !/^```/.test(L[i].trim()); i++) c.push(L[i]); if (b && (b.t == "q" || b.t == "ex")) { b.L[b.L.length - 1][1].push("```" + m[1] + "\n" + c.join("\n") + "\n```"); continue; } blk("code").k = m[1]; b.L = [c.join("\n")]; b = null; continue; }
      if (m = /^## (.*)/.exec(t)) { sec = { h: m[1], B: [] }; out.S.push(sec); b = null; continue; }
      if (m = /^Q(\d+): (.*)/.exec(t)) { b = { t: "q", m: +m[1], L: [["q", [m[2]]]] }; out.Q.push(b); continue; }
      if (m = /^E: (.*)/.exec(t)) { blk("ex").L.push(["q", [m[1]]]); continue; }
      if (b && (b.t == "q" || b.t == "ex")) { if (m = /^[AS]: (.*)/.exec(t)) { if (b.L.length < 2) b.L.push(["a", [m[1]]]); else b.L[1][1].push(m[1]); } else b.L[b.L.length - 1][1].push(l); continue; }
      if (/^=> /.test(t)) { blk("flow").L = t.slice(3).split(" | "); b = null; continue; }
      if (/^= /.test(t)) { m = cut(t.slice(2)); same("f").L.push(m); out.F.push([sec ? sec.h : "", m]); continue; }
      if (/^~ /.test(t)) { same("eq").L.push(cut(t.slice(2))); continue; }
      if (/^!! /.test(t)) { same("key").L.push(t.slice(3)); continue; }
      if (/^>> /.test(t)) { same("tip").L.push(t.slice(3)); continue; }
      if (/^> /.test(t)) { same("start").L.push(t.slice(2)); continue; }
      if (/^\^ /.test(t)) { blk("cap").L.push(t.slice(2)); b = null; continue; }
      if (m = /^(.{1,90}?) :: (.*)/.exec(t)) { same("def").L.push([m[1], m[2]]); out.D.push([m[1], m[2], out.S.length - 1]); continue; }
      same("md").L.push(l);
    }
    return out;
  }
  function bare(t) { return t.replace(/\*\*/g, "").replace(/`/g, ""); }
  function part(a) { /* the words of a question or an answer, with code and drawings in between */
    var o = "", m, re = /```(\w*)\n([\s\S]*?)\n```/g, t = a.join("\n"), i = 0; while (m = re.exec(t)) { if (t.slice(i, m.index).trim()) o += P(t.slice(i, m.index).trim()); o += fence(m[1], m[2]); i = m.index + m[0].length; } if (t.slice(i).trim()) o += P(t.slice(i).trim()); return o;
  }
  function fence(k, s) { var z = /^(wide|narrow)\n/.exec(s); if (z) return '<div class="nt' + z[1] + '">' + fence(k, s.slice(z[0].length)) + "</div>"; return k == "draw" ? draw(s) : k == "mol" ? mols(s) : k == "lewis" ? lewis(s) : k == "svg" || k == "graph" ? MD.fmt("```" + k + "\n" + s + "\n```").replace(/<div class="sp"><\/div>/g, "").replace('aria-label="Diagram"', function (x) { var q = /aria-label="[^"<>]*"/.exec(s); return q ? q[0] : x; }) : code(s, k); }
  function block(x, w) {
    switch (x.t) {
      case "md": return '<div class="ntp">' + P(x.L.join("\n").trim()) + "</div>";
      case "code": return fence(x.k, x.L[0]);
      case "cap": return '<p class="ntcap">' + T(x.L[0]) + "</p>";
      case "key": return '<div class="ntl"><strong>' + w.learn + "</strong>" + x.L.map(function (l) { return "<p>" + T(l) + "</p>"; }).join("") + "</div>";
      case "tip": return '<div class="ntt"><strong>' + w.tip + "</strong>" + x.L.map(function (l) { return "<p>" + T(l) + "</p>"; }).join("") + "</div>";
      case "start": return '<div class="nts0"><strong>' + w.start + "</strong>" + x.L.map(function (l) { return "<p>" + T(l) + "</p>"; }).join("") + "</div>";
      case "def": return '<dl class="ntd">' + x.L.map(function (l) { return '<div><dt data-w="' + E(bare(l[0])) + '">' + T(l[0]) + "</dt><dd>" + T(l[1]) + "</dd></div>"; }).join("") + "</dl>";
      case "f": return '<ul class="ntf" aria-label="' + w.f + '">' + x.L.map(function (l) { return "<li><span>" + T(l[0]) + "</span>" + (l[1] ? "<small>" + T(l[1]) + "</small>" : "") + "</li>"; }).join("") + "</ul>";
      case "eq": return '<ul class="nte" aria-label="' + w.eq + '">' + x.L.map(function (l) { var q = cut(l[0]), n = q[1] || l[1], m = q[1] ? l[1] : ""; return "<li><span>" + T(q[1] ? q[0] : l[0]) + "</span>" + (n ? "<small>" + T(n) + "</small>" : "") + (m ? '<small class="ntrm">' + T(m) + "</small>" : "") + "</li>"; }).join("") + "</ul>";
      case "flow": return '<ol class="ntw">' + x.L.map(function (l) { return "<li>" + T(l.trim()) + "</li>"; }).join("") + "</ol>";
      case "ex": return '<div class="ntx"><strong>' + w.ex + "</strong>" + part(x.L[0][1]) + (x.L[1] ? '<div class="nta">' + part(x.L[1][1]) + "</div>" : "") + "</div>";
    } return "";
  }
  /* quick revision keeps only what has to be known by heart */
  var QUICK = { def: 1, key: 1, f: 1, eq: 1 };

  /* ---------- the list ---------- */
  function subs() { var me = SUBS.filter(function (s) { return IX[s]; }); return ALLS || !me.length ? me.concat(Object.keys(IX).filter(function (s) { return !me.includes(s); })) : me; }
  function asked(r) { var f = r[8]; return !f ? "" : f[0] ? "In " + (f[2] ? (f[0] == f[2] ? "all " : f[0] + " of the ") + f[2] + " papers with these texts" : (f[0] == 5 ? "all" : f[0] + " of the") + " last 5 papers") + (f[1] ? ", about " + plural(f[1], "mark") + (f[0] > 1 ? " each" : "") : "") : "Not in the last 5 papers"; }
  /* the same for the top of the paper */
  function brought(r) { var f = r[8]; if (!f) return ""; var n = f[2] || 5, t = f[2] ? n + " papers with these texts" : "last 5 papers", m = f[1] ? "about <b>" + plural(f[1], "mark") + "</b>" : ""; return "<aside lang=\"en\">" + (!f[0] ? "This chapter was not in the last 5 papers." : f[0] == n ? (m ? "This chapter brought " + m + " in each of the " + t + "." : "This chapter was in <b>all " + t + "</b>.") : "This chapter was in <b>" + f[0] + " of the " + t + "</b>" + (m ? " and brought " + m + (f[0] > 1 ? " each time" : "") : "") + ".") + "</aside>"; }
  function crow(s, r, n) {
    var p = pct(s, r[0]), ic = p >= 100 ? '<i class="ntok" data-ic="check" role="img" aria-label="Read"></i>' : '<i class="ntn" aria-hidden="true">' + n + "</i>";
    return '<button class="mr" data-c="' + E(r[0]) + '">' + ic + "<span><b" + lang(s) + ">" + E(r[0]) + "</b><small>" + r[3] + " min" + (r[8] ? " · " + asked(r) : "") + (p > 0 && p < 100 ? ' · <span class="ntpc">' + p + "% read</span>" : p >= 100 ? " · Read" : "") + "</small></span></button>";
  }
  /* every chapter is also a ready-made PDF on A4 (tests/notes_pdf.py makes them) */
  function pdf(s, r) { return "notes/pdf/" + IX[s].dir + "-" + r[1] + "-icse-pro.pdf"; }
  function lang(s) { return s == "Hindi" ? ' lang="hi"' : ""; }
  function library() {
    var L = subs(), me = SUBS.filter(function (s) { return IX[s]; }); if (!ST.s || !IX[ST.s]) ST.s = last() ? last()[0] : me[0] || L[0]; if (!L.includes(ST.s)) { ALLS = 1; L = subs(); }
    var s = ST.s, x = IX[s], n = x.ch.filter(function (r) { return pct(s, r[0]) >= 100; }).length, l = last(), bm = marks(), F = x.ch.some(function (r) { return r[7]; });
    box().innerHTML = '<div class="ph"><div><h2>Notes</h2><p class="mu">Short notes for every chapter of the 2027 syllabus. Read, hide the key words, then test yourself.</p></div></div>' +
      '<div class="card ntse"><label class="vh" for="ntq">Search all notes</label><input id="ntq" type="search" placeholder="Search all notes, like couple or GST" autocomplete="off"><div id="ntr" role="region" aria-live="polite"></div></div>' +
      (l && pct(l[0], l[1]) < 100 ? '<div class="card ntco"><div><p class="mu">Carry on reading</p><p class="nxh"' + lang(l[0]) + ">" + E(l[1]) + '</p><p class="mu">' + E(l[0]) + ", " + pct(l[0], l[1]) + '% read</p></div><button class="p" id="ntgo" data-ic="book">Carry on</button></div>' : "") +
      (bm.length ? '<details class="card fold" id="ntbk"><summary><h2>My bookmarks</h2><span class="mu">' + bm.length + "</span></summary><div>" + bm.map(function (b, i) { return '<div class="lkx"><span><strong' + lang(b.s) + ">" + E(bare(b.h)) + "</strong><small" + lang(b.s) + ">" + E(b.s + ", " + b.c) + '</small></span><button data-b="' + i + '" aria-label="Open ' + E(bare(b.h)) + '">Open</button><button class="g" data-x="' + i + '" data-ic="trash" aria-label="Remove the bookmark ' + E(bare(b.h)) + '"></button></div>'; }).join("") + "</div></details>" : "") +
      '<div class="chips ntsb" role="group" aria-label="Subject">' + L.map(function (k) { return '<button class="chip' + (k == s ? " on" : "") + '" style="--c:' + colOf(k) + '" aria-pressed="' + (k == s) + '" data-s="' + E(k) + '">' + E(k) + "</button>"; }).join("") + (L.length < Object.keys(IX).length ? '<button class="chip" id="ntal">Other subjects</button>' : "") + "</div>" +
      '<div class="card ntli" style="--c:' + colOf(s) + '"><div class="hd"><h2><span class="dot" style="--c:' + colOf(s) + '"></span>' + E(s) + '</h2><span class="mu">' + n + " of " + plural(x.ch.length, "chapter") + ' read</span></div><div class="row ntto">' + (F ? '<button data-ic="bolt" data-v="forms">Formula sheet</button>' : "") + '<button data-ic="key" data-v="words">All key words</button></div><div class="ntls">' + x.ch.map(function (r, i) { return crow(s, r, i + 1); }).join("") + "</div></div>" +
      '<p class="mu ntfo">' + note(s) + "</p>";
    var B = box(), on = function (q, f) { B.querySelectorAll(q).forEach(function (e) { e.onclick = function () { f(e); }; }); };
    on(".ntls .mr", function (e) { open(s, e.dataset.c); }); on("[data-s]", function (e) { ST.s = e.dataset.s; ST.c = ""; ST.v = "full"; draw1(); put(1); var f = B.querySelector('[data-s="' + ST.s + '"]'); if (f) f.focus({ preventScroll: true }); });
    on("[data-v]", function (e) { ST.v = e.dataset.v; ST.c = ""; put(); LIB = 1; show().then(top); }); on("[data-b]", function (e) { var b = bm[+e.dataset.b]; open(b.s, b.c, b.h); });
    on("[data-x]", function (e) { var b = bm[+e.dataset.x]; delete nt().b[b.k]; save(); library(); var d = $("ntbk"); if (d) d.open = true; });
    if ($("ntal")) $("ntal").onclick = function () { ALLS = 1; library(); }; if ($("ntgo")) $("ntgo").onclick = function () { open(l[0], l[1], "last"); };
    $("ntq").oninput = function () { find(this.value); }; 
  }
  function note(s) { return (IX[s].ch.some(function (r) { return r[8]; }) ? "“The last 5 papers” are the board papers of 2023, 2024, 2025 and 2026 and the 2026 Improvement paper. " : "") + "These notes were written by AI for ICSE Pro and checked against the CISCE syllabus for 2027. They are not official. If your teacher or your textbook says something different, follow them."; }
  function last() { var l = S.nt && S.nt.l, a = typeof l == "string" ? l.split("|") : 0; if (!a || !IX[a[0]]) return null; var c = a.slice(1).join("|"); return row(a[0], c) ? [a[0], c] : null; }
  function marks() { var b = look("b"); return Object.keys(b).map(function (k) { var i = k.indexOf("#"), q = k.slice(0, i).split("|"); return { k: k, s: q[0], c: q.slice(1).join("|"), h: k.slice(i + 1), t: +b[k] || 0 }; }).filter(function (x) { return row(x.s, x.c); }).sort(function (a, b) { return b.t - a.t; }); }

  /* ---------- search ---------- */
  var norm = function (t) { return bare(String(t)).toLowerCase().replace(/[’']/g, "").replace(/₀|₁|₂|₃|₄|₅|₆|₇|₈|₉/g, function (c) { return "₀₁₂₃₄₅₆₇₈₉".indexOf(c); }); };
  /* gives [[how well it fits, subject, chapter, what was found, where to go]] */
  function search(q, max) {
    q = norm(q).trim(); if (q.length < 2 || !IX) return []; var w = q.split(/\s+/), R = [], me = SUBS;
    var fit = function (t) { t = norm(t); if (!w.every(function (x) { return t.indexOf(x) >= 0; })) return 0; return t == q ? 4 : t.indexOf(q) == 0 ? 3 : (" " + t).indexOf(" " + q) >= 0 ? 2 : 1; };
    Object.keys(IX).forEach(function (s) { var up = me.includes(s) ? .5 : 0; IX[s].ch.forEach(function (r) {
      var a = fit(r[0]) || (fit(r[0] + " " + s) ? 1 : 0); if (a) R.push([a + 1 + up, s, r[0], "", ""]);
      r[5].forEach(function (t) { var b = fit(t); if (b) R.push([b + up + .2, s, r[0], t, t]); }); r[4].forEach(function (t) { var b = fit(t); if (b) R.push([b + up, s, r[0], t, t]); }); }); });
    return R.sort(function (a, b) { return b[0] - a[0]; }).slice(0, max || 12);
  }
  function find(q) {
    var o = $("ntr"); if (q.trim().length < 2) { o.innerHTML = ""; return; } var R = search(q);
    o.innerHTML = R.length ? R.map(function (r, i) { return '<button class="mr" data-i="' + i + '"><span><b' + lang(r[1]) + ">" + T(r[3] || r[2]) + "</b><small" + lang(r[1]) + ">" + E(r[3] ? r[1] + ", " + r[2] : r[1]) + "</small></span></button>"; }).join("") : '<p class="mu">Nothing found. Try one main word, like “mirror” or “vote”.</p>';
    o.querySelectorAll("button").forEach(function (b) { b.onclick = function () { var r = R[+b.dataset.i]; open(r[1], r[2], r[4]); }; });
  }

  /* ---------- one chapter ---------- */
  function chapter(D) {
    var s = ST.s, c = ST.c, r = row(s, c), w = W[s == "Hindi" ? "hi" : "en"], L = IX[s].ch, i = L.indexOf(r), v = ST.v, h = "", B = box(), k = K(s, c);
    var tab = function (x, t) { return '<button data-v="' + x + '"' + (v == x ? ' class="on"' : "") + ' aria-pressed="' + (v == x) + '">' + t + "</button>"; };
    h = '<div class="ph nth1" style="--c:' + colOf(s) + '"><div><button class="g ntb" id="ntbb" data-ic="left">' + E(s) + " notes</button><h2" + lang(s) + ">" + E(c) + '</h2><p class="mu">' + r[3] + " minutes to read" + (r[8] ? ". " + asked(r) : "") + '.</p></div><div class="row noprint"><a class="btnlink" id="ntpd" data-ic="file" href="' + pdf(s, r) + '" target="_blank" rel="noopener">Open as PDF</a></div></div><div class="ntbar noprint"><div class="seg" role="group" aria-label="How to study this chapter">' + tab("full", "Notes") + tab("quick", "Quick") + tab("cards", "Cards") + tab("test", "Test") + '</div><div class="ntpb" aria-hidden="true"><i style="width:' + (v == "full" ? pct(s, c) : 0) + '%"></i></div></div>';
    if (v == "full" || v == "quick") {
      var A = v == "quick" ? D.S.map(function (x, n) { return { h: x.h, n: n, B: x.B.filter(function (y) { return QUICK[y.t]; }) }; }).filter(function (x) { return x.B.length; }) : D.S.map(function (x, n) { return { h: x.h, n: n, B: x.B }; }), ends = A.map(function (x) { return [x.n, x.h]; }); if (v == "full") ends.push(["m", w.mis], ["t", w.test]);
      h += '<div class="ntg"><div class="ntc noprint" role="navigation" aria-label="Parts of this chapter"><details' + (matchMedia("(min-width:1000px)").matches ? " open" : "") + '><summary>In this chapter</summary><ol' + lang(s) + ">" + ends.map(function (x) { return '<li><button class="g" data-to="' + x[0] + '">' + T(x[1]) + "</button></li>"; }).join("") + '</ol></details><div class="ntz"><button id="nthd" data-ic="look" aria-pressed="' + !!HID + '">' + (HID ? "Show key words" : "Hide key words") + '</button><button id="ntsz" aria-label="Size of the words">Aa</button><button id="ntpr" data-ic="print">Print</button></div></div><article class="nta1 z' + SZ() + (HID ? " nth" : "") + '"' + lang(s) + ">";
      if (v == "full") h += D.start.map(function (x) { return block(x, w); }).join(""); else h += '<p class="mu ntqk">Only what you have to know by heart. Open Notes for the explanations.</p>';
      h += A.map(function (x) { var kk = k + "#" + x.h, on = look("b")[kk]; return '<section class="nts" id="nts' + x.n + '"><div class="ntsh"><h3>' + T(x.h) + '</h3><button class="g ntbm noprint" data-h="' + E(x.h) + '" aria-pressed="' + !!on + '" aria-label="Bookmark ' + E(bare(x.h)) + '"></button></div>' + x.B.map(function (y) { return block(y, w); }).join("") + '<i class="ntse0" data-n="' + x.n + '"></i></section>'; }).join("");
      if (v == "full") h += '<section class="nts" id="ntsm"><div class="ntsh"><h3>' + w.mis + '</h3><small class="nths" id="ntmy" lang="en"></small></div><div id="ntmi"><p class="mu">Loading…</p></div><i class="ntse0" data-n="m"></i></section><section class="nts" id="ntst"><div class="ntsh"><h3>' + w.test + '</h3><small class="nths" lang="en">' + marks2(D) + "</small></div>" + tests(D, w, 0) + '<i class="ntse0" data-n="t"></i></section>';
      h += "</article></div>";
    } else if (v == "cards") h += '<div id="ntfc"></div>';
    else h += '<article class="nta1 z' + SZ() + '"' + lang(s) + '><p class="mu" lang="en">' + plural(D.Q.length, "question") + ", " + plural(D.Q.reduce(function (a, q) { return a + q.m; }, 0), "mark") + ". Write each answer on paper first. Then look, and give yourself the marks.</p>" + tests(D, w, 1) + '<p class="ntto2" id="nttt" role="status" lang="en"></p></article>';
    h += '<div class="card ntend noprint"><div id="ntdn"></div><div class="row">' + (SUBS.includes(s) ? '<button id="ntpq" data-ic="flask">Practise this chapter</button>' : "") + (L[i + 1] ? '<button id="ntnx" data-ie="right"' + lang(s) + "><span>Next: " + E(L[i + 1][0]) + "</span></button>" : "") + '</div></div><p class="mu ntfo">' + note(s) + ' <button class="g ntwr" id="ntwr">Something wrong in these notes?</button></p>';
    h = '<div class="ntph" aria-hidden="true"' + lang(s) + '><img src="logo.svg" alt="" loading="lazy"><div><b' + (c.length > 46 ? ' class="l3"' : c.length > 20 ? ' class="l2"' : "") + ">" + E(c) + '</b><span lang="en">' + E(s) + ", ICSE Class 10, 2027. " + (v == "quick" ? "Only what to know by heart." : v == "test" ? "Test yourself." : "Revision notes.") + "</span></div>" + brought(r) + "</div>" + h;
    B.innerHTML = h; document.documentElement.style.setProperty("--ntpg", JSON.stringify(c + ". ICSE Pro, icsepro.vercel.app")); done();
    var on = function (q, f) { B.querySelectorAll(q).forEach(function (e) { e.onclick = function () { f(e); }; }); };
    $("ntbb").onclick = list;
    on(".ntbar [data-v]", function (e) { ST.v = e.dataset.v; ST.at = ""; if (ST.v == "test") TS = {}; if (ST.v == "cards") FC = null; chapter(D); scrollTo({ top: 0, behavior: "instant" }); var f = box().querySelector('.ntbar [data-v="' + ST.v + '"]'); if (f) f.focus({ preventScroll: true }); });
    on("[data-to]", function (e) { to($("nts" + e.dataset.to)); }); on(".ntbm", function (e) { var kk = k + "#" + e.dataset.h, n = nt(); if (n.b[kk]) { delete n.b[kk]; toast("Bookmark removed"); } else { n.b[kk] = Date.now(); toast("Bookmarked. Find it on the Notes page ✓"); } save(); e.setAttribute("aria-pressed", !!n.b[kk]); });
    if ($("nthd")) $("nthd").onclick = function () { HID = HID ? 0 : 1; B.querySelector(".nta1").classList.toggle("nth", !!HID); this.setAttribute("aria-pressed", !!HID); this.textContent = HID ? "Show key words" : "Hide key words"; cover(); if (HID) toast("Say each hidden word, then tap it to check"); };
    if ($("ntsz")) $("ntsz").onclick = function () { var z = (SZ() + 1) % 3; try { localStorage.setItem("icse_ntz", z); } catch (e) { } var a = B.querySelector(".nta1"); a.classList.remove("z0", "z1", "z2"); a.classList.add("z" + z); toast(["Normal size", "Bigger", "Biggest"][z]); };
    if ($("ntpr")) $("ntpr").onclick = function () { print(); };
    if ($("ntpq")) $("ntpq").onclick = function () { prC(s, c); }; if ($("ntnx")) $("ntnx").onclick = function () { ST = { s: s, c: L[i + 1][0], v: "full", at: "" }; put(1); show().then(top); }; $("ntwr").onclick = function () { wrong(this, s, c); };
    if (v == "cards") cards(D); if (v == "test" || v == "full") wire(D, v == "test", w); if (v == "full") { mistakes(s, c, w); watch(D); } cover();
    if (v == "full" && nt().l != k) { nt().l = k; if (!pct(s, c)) nt().p[k] = 1; save(); }
    MD.refresh(); fits(); if (ST.at) { var a = ST.at; ST.at = ""; goTo(D, a, k); }
  }
  /* a table never needs sideways scrolling: first smaller letters, then long words may break. Again when the letters, an answer or the screen change */
  var RZ = null;
  function fit() {
    var t = Array.from(box().querySelectorAll(".nta1 .tw")), F = ["f1", "f2", "f3"]; t.forEach(function (e) { e.classList.remove("f1", "f2", "f3"); });
    F.forEach(function (c) { t = t.filter(function (e) { return e.scrollWidth > e.clientWidth + 1; }); t.forEach(function (e) { e.classList.add(c); if (c == "f3") e.querySelectorAll("th,td").forEach(function (d) { if (/[^\s\d.,%₹]{7}/.test(d.textContent)) d.classList.add("lw"); }); }); });
  }
  function fits() {
    fit(); if (RZ) RZ.disconnect(); var a = box().querySelector(".nta1"); if (!a || !window.ResizeObserver) return;
    RZ = new ResizeObserver(function () { requestAnimationFrame(fit); }); RZ.observe(a);
  }
  function to(e) { if (!e) return; var h = document.querySelector("header"), p = h && getComputedStyle(h).position, y = e.getBoundingClientRect().top + scrollY - (p == "sticky" || p == "fixed" ? h.offsetHeight : 0) - 70; scrollTo({ top: Math.max(0, y), behavior: "instant" }); var f = e.querySelector("h3") || e; f.tabIndex = -1; f.focus({ preventScroll: true }); }
  /* open at a heading, at a key word, or where the student stopped */
  function goTo(D, a, k) {
    if (a == "last") { var p = pct(ST.s, ST.c), n = Math.floor(p / 90 * (D.S.length + 2)); if (n > 0) to($("nts" + Math.min(n, D.S.length - 1))); return; }
    var i = D.S.findIndex(function (x) { return x.h == a; }); if (i >= 0) return to($("nts" + i));
    var d = Array.from(box().querySelectorAll("dt")).find(function (e) { return e.dataset.w == bare(a); }); if (d) { to(d.parentNode); d.parentNode.classList.add("ntfl"); }
  }
  function cover() { var a = box().querySelector(".nta1"); if (!a) return; a.querySelectorAll(".ntp b,.ntl b,.ntd dd").forEach(function (e) { if (HID) { e.tabIndex = 0; e.setAttribute("role", "button"); e.setAttribute("aria-label", "Hidden. Press to show"); } else { e.removeAttribute("tabindex"); e.removeAttribute("role"); e.removeAttribute("aria-label"); e.classList.remove("sh"); } }); }
  document.addEventListener("click", function (e) { var t = HID && e.target.closest && e.target.closest(".nth .ntp b,.nth .ntl b,.nth .ntd dd"); if (t) { t.classList.toggle("sh"); if (t.classList.contains("sh")) t.removeAttribute("aria-label"); else t.setAttribute("aria-label", "Hidden. Press to show"); } });
  document.addEventListener("keydown", function (e) { if (HID && (e.key == "Enter" || e.key == " ") && e.target.matches && e.target.matches(".nth b,.nth dd")) { e.preventDefault(); e.target.click(); } });

  /* how far the student has read: the ends of the parts that came into view. Reading alone gives at most 90 %, the button at the end gives the rest */
  function watch(D) {
    if (OB) OB.disconnect(); if (!window.IntersectionObserver) return; var s = ST.s, c = ST.c, E0 = Array.from(box().querySelectorAll(".ntse0")), seen = new Set();
    OB = new IntersectionObserver(function (L) { if (cur != "notes" || ST.c != c || ST.v != "full") return; L.forEach(function (x) { if (x.isIntersecting) seen.add(x.target.dataset.n); }); if (!seen.size) return;
      var far = Math.max.apply(0, E0.map(function (e, i) { return seen.has(e.dataset.n) ? i + 1 : 0; })), p = Math.min(90, Math.round(seen.size / E0.length * 90)), b = box().querySelector(".ntpb i"); if (b) b.style.width = Math.round(far / E0.length * 100) + "%";
      if (p > pct(s, c)) { nt().p[K(s, c)] = p; save(); } });
    E0.forEach(function (e) { OB.observe(e); });
  }
  function done() {
    var s = ST.s, c = ST.c, p = pct(s, c), b = $("ntdn"); if (!b) return; var mine = SUBS.includes(s) && (S.ch[s] || []).includes(c), ok = p >= 100, hl = !ok && ST.v != "cards";
    b.innerHTML = (ok ? '<p class="nxh">You have read this chapter</p>' : '<p class="nxh">Finished this chapter?</p>') + (mine ? '<p class="mu">Tick it in your checklist too:</p><div class="chips">' + CT(s).map(function (k, i) { var v = !!S.done[key(s, c, k)]; return '<button class="chip' + (v ? " on" : "") + '" aria-pressed="' + v + '" data-k="' + i + '">' + E(k) + "</button>"; }).join("") + "</div>" : "") + '<div class="row">' + (ok ? '<button class="g" id="ntrd" data-ic="undo">Mark as not read</button>' : '<button' + (hl ? ' class="p"' : "") + ' id="ntrd" data-ic="check">I have read it</button>') + "</div>";
    $("ntrd").onclick = function () { nt().p[K(s, c)] = ok ? 1 : 100; save(); render(); done(); if (!ok) toast("Well done ✓"); $("ntrd").focus({ preventScroll: true }); };
    b.querySelectorAll("[data-k]").forEach(function (e) { e.onclick = function () { tg(event, SUBS.indexOf(s), S.ch[s].indexOf(c), +e.dataset.k); done(); var f = $("ntdn").querySelector('[data-k="' + e.dataset.k + '"]'); if (f) f.focus({ preventScroll: true }); }; });
  }
  function mistakes(s, c, w) {
    tcUse().then(function () {
      var o = $("ntmi"); if (!o || ST.c != c) return; var L = TRAPS.filter(function (x) { return x.s == s && x.c == c; }); if (!L.length) { $("ntsm").remove(); return; }
      var own = L.every(function (x) { return !x.y; }); if (own) { $("ntsm").querySelector("h3").textContent = w.mi2; var t = box().querySelector('[data-to="m"]'); if (t) t.textContent = w.mi2; }
      var Y = L.map(function (x) { return +x.y; }).filter(function (y, i, a) { return y && a.indexOf(y) == i; }).sort(), n = Y.length; if (n && $("ntmy")) $("ntmy").textContent = "From the " + (n > 1 ? Y.slice(0, -1).join(", ") + " and " : "") + Y[n - 1] + " report" + (n > 1 ? "s" : "");
      o.innerHTML = '<ul class="ntm"><li class="ntmh" aria-hidden="true"><p>' + w.w + "</p><p>" + w.d + "</p></li>" + L.map(function (x) { return "<li><p><span>" + w.w + "</span> " + T(x.w) + "</p><p><span>" + w.d + "</span> " + T(x.d) + "</p></li>"; }).join("") + "</ul>"; MD.refresh();
    }, function () { var o = $("ntmi"); if (o) o.innerHTML = '<p class="mu">This part could not load. Check your internet and open the chapter again.</p>'; });
  }

  /* ---------- test yourself ---------- */
  /* a board paper gives about a minute and a half for a mark */
  function marks2(D) { var m = D.Q.reduce(function (a, q) { return a + q.m; }, 0); return plural(m, "mark") + ", about " + Math.round(m * 1.5) + " minutes"; }
  function tests(D, w, mark) { return '<ol class="ntq">' + D.Q.map(function (q, i) { return '<li><div class="ntqq">' + part(q.L[0][1]) + '<span class="ntmk" lang="en">' + q.m + "</span></div>" + '<button class="g ntsa noprint" data-q="' + i + '" aria-expanded="false" aria-controls="ntan' + i + '">' + w.ans + '</button><div class="ntan" id="ntan' + i + '" hidden>' + part((q.L[1] || ["", [""]])[1]) + "</div>" + (mark ? '<div class="ntgm" id="ntgm' + i + '" hidden lang="en"></div>' : "") + "</li>"; }).join("") + "</ol>"; }
  function wire(D, mark, w) {
    box().querySelectorAll(".ntsa").forEach(function (b) { b.onclick = function () { var i = +b.dataset.q, a = $("ntan" + i), o = a.hidden; a.hidden = !o; b.textContent = o ? w.hid : w.ans; b.setAttribute("aria-expanded", o); MD.refresh(); if (mark) { var g = $("ntgm" + i); g.hidden = false; gm(g, i, D); } }; });
    if (mark) total(D);
  }
  function gm(g, i, D) { var n = D.Q[i].m, h = ""; for (var j = 0; j <= n; j++) h += '<button class="chip' + (TS[i] === j ? " on" : "") + '" aria-pressed="' + (TS[i] === j) + '" data-j="' + j + '">' + j + "</button>"; g.innerHTML = '<span class="mu">Marks you got</span>' + h; g.querySelectorAll("button").forEach(function (b) { b.onclick = function () { TS[i] = +b.dataset.j; gm(g, i, D); g.querySelector('[data-j="' + TS[i] + '"]').focus({ preventScroll: true }); total(D); }; }); }
  function total(D) { var o = $("nttt"), k = Object.keys(TS), all = k.length == D.Q.length, g = k.reduce(function (a, i) { return a + TS[i]; }, 0), m = k.reduce(function (a, i) { return a + D.Q[i].m; }, 0); if (!o) return; o.innerHTML = !k.length ? "" : all ? "<b>" + g + " of " + m + "</b>. " + (g >= m * .8 ? "Very good. Now try a practice paper on this chapter." : "Read the parts you missed again, then try once more tomorrow.") : g + " of " + m + " so far. " + plural(D.Q.length - k.length, "question") + " left."; }

  /* ---------- flashcards ---------- */
  function cards(D) {
    var s = ST.s, c = ST.c, k = K(s, c), o = $("ntfc"); if (!o) return; var kn = function () { return look("k")[k] || {}; };
    if (!FC || FC.k != k) { var A = D.D.map(function (x, i) { return i; }), no = A.filter(function (i) { return !kn()[bare(D.D[i][0])]; }); FC = { k: k, A: no.length ? no : A, i: 0, open: 0, ok: 0, all: !no.length }; }
    if (!D.D.length) { o.innerHTML = '<div class="card"><p>There are no cards for this chapter.</p></div>'; return; }
    var n = FC.A.length, end = FC.i >= n, x = D.D[FC.A[FC.i]], tot = D.D.length, got = D.D.filter(function (y) { return kn()[bare(y[0])]; }).length, h;
    if (end) { var left = tot - got; h = '<div class="card ntcard"><p class="nxh" tabindex="-1">You knew ' + FC.ok + " of " + n + "</p><p>" + (left ? plural(left, "card") + " still to learn in this chapter." : "You know every key word in this chapter.") + '</p><div class="row"><button class="p" id="ntc1" data-ic="undo">' + (left ? "Do the ones I missed" : "Do all of them again") + "</button></div></div>"; }
    else h = '<div class="card ntcard"><p class="mu">Card ' + (FC.i + 1) + " of " + n + (got ? ". You know " + got + " of " + tot + "." : ".") + '</p><p class="ntcw" tabindex="-1"' + lang(s) + ">" + T(x[0]) + "</p>" + (FC.open ? '<div class="ntcd"' + lang(s) + ">" + T(x[1]) + '</div><div class="row"><button class="p" id="ntc1" data-ic="check">I knew it</button><button id="ntc0">Not yet</button></div>' : '<p class="mu">Say what it means. Then check.</p><div class="row"><button class="p" id="ntc1">Show the meaning</button></div>') + "</div>";
    o.innerHTML = h; MD.refresh(); var f = function () { var e = o.querySelector(FC.open ? "#ntc1" : ".ntcw,.nxh"); if (e) e.focus({ preventScroll: true }); };
    $("ntc1").onclick = function () { if (end) FC = null; else if (!FC.open) FC.open = 1; else { var q = nt().k; q[k] = Object.assign({}, q[k]); q[k][bare(x[0])] = 1; save(); FC.ok++; FC.i++; FC.open = 0; } cards(D); f(); };
    if ($("ntc0")) $("ntc0").onclick = function () { var q = nt().k; if (q[k] && q[k][bare(x[0])]) { q[k] = Object.assign({}, q[k]); q[k][bare(x[0])] = 0; save(); } FC.i++; FC.open = 0; cards(D); f(); };
  }

  /* ---------- the formula sheet and the key words of a whole subject ---------- */
  function sheet(all, kind) {
    var s = ST.s, B = box(), h = '<div class="ph"><div><button class="g ntb" id="ntbb" data-ic="left">' + E(s) + " notes</button><h2>" + (kind == "forms" ? "Formula sheet" : "All key words") + '</h2><p class="mu">' + E(s) + ", " + (kind == "forms" ? "every formula in the notes, chapter by chapter." : "from every chapter, in order of the alphabet.") + '</p></div><div class="row"><button id="ntpr" data-ic="print">Print</button></div></div>';
    if (kind == "forms") h += '<article class="nta1 card z' + SZ() + '">' + all.filter(function (x) { return x[1].F.length; }).map(function (x) { return '<section class="nts"><div class="ntsh"><h3>' + E(x[0]) + '</h3><button class="g noprint" data-c="' + E(x[0]) + '">Open the chapter</button></div>' + block({ t: "f", L: x[1].F.map(function (f) { return f[1]; }) }, W.en) + "</section>"; }).join("") + "</article>";
    else { var A = []; all.forEach(function (x) { x[1].D.forEach(function (d) { A.push([d[0], d[1], x[0]]); }); }); A.sort(function (a, b) { return bare(a[0]).localeCompare(bare(b[0]), s == "Hindi" ? "hi" : "en", { sensitivity: "base" }); });
      h += '<div class="card"><label class="vh" for="ntkq">Find a word</label><input id="ntkq" type="search" placeholder="Find a word" autocomplete="off" class="noprint"><dl class="ntd nta1 z' + SZ() + '"' + lang(s) + ' id="ntkl">' + A.map(function (a) { return '<div data-q="' + E(norm(a[0])) + '"><dt>' + T(a[0]) + "</dt><dd>" + T(a[1]) + ' <button class="g noprint" data-c="' + E(a[2]) + '" data-w="' + E(a[0]) + '">' + E(a[2]) + "</button></dd></div>"; }).join("") + '</dl><p class="mu" id="ntk0" hidden>No such word here.</p></div>'; }
    B.innerHTML = h + '<p class="mu ntfo">' + note(s) + "</p>"; MD.refresh();
    $("ntbb").onclick = list; $("ntpr").onclick = function () { print(); };
    B.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { open(s, b.dataset.c, b.dataset.w || ""); }; });
    if ($("ntkq")) $("ntkq").oninput = function () { var q = norm(this.value).trim(), n = 0; $("ntkl").querySelectorAll(":scope>div").forEach(function (d) { var y = d.dataset.q.indexOf(q) >= 0; d.hidden = !y; n += y; }); $("ntk0").hidden = n > 0; };
  }

  /* a mistake in the notes: a ready message. Nothing is sent from here */
  function wrong(b, s, c) {
    var was = $("ntwb"); if (was) { was.remove(); b.setAttribute("aria-expanded", "false"); return; } b.setAttribute("aria-expanded", "true"); var d = document.createElement("div"); d.id = "ntwb"; d.className = "card noprint";
    d.innerHTML = '<label for="ntwt">What is wrong?</label><textarea id="ntwt" rows="3" maxlength="500" placeholder="For example: the third formula should have a 2 in it"></textarea><p class="mu">Nothing is sent from this page. Copy the message, then send it to @icse.pro on Instagram.</p><div class="row"><button id="ntwc" data-ic="copy">Copy the message</button><a href="https://www.instagram.com/icse.pro/" target="_blank" rel="noopener">Open Instagram</a></div><p class="mu" id="ntws" role="status"></p>';
    b.closest("p").after(d); $("ntwt").focus(); $("ntwc").onclick = function () { var t = "Something is wrong in the notes: " + ($("ntwt").value.trim() || "please check them") + "\n\n" + s + ", " + c + "\n" + location.origin + "/#" + addr(), ok = function () { $("ntws").textContent = "Copied. Now paste it in a message to us."; }, no = function () { $("ntws").textContent = "Could not copy. Please write to us in your own words."; }; try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); } };
  }

  /* ---------- which page to show ---------- */
  function put(same) { var a = addr(); if (location.hash.slice(1) == a) return; if (same) history.replaceState(null, "", "#" + a); else { DEP++; hn = 1; location.hash = a; } }
  function top() { scrollTo({ top: 0, behavior: "instant" }); }
  /* back to the list of chapters: the last step back when that is the list, so the browser's own back button does not go round in a circle */
  function list() { if (LIB && DEP) return history.back(); ST = { s: ST.s, c: "", v: "full", at: "" }; put(); LIB = 0; show().then(top); }
  /* the top bar stays in view on phones, so what sticks here sits under it */
  function place() { var h = document.querySelector("header"), p = getComputedStyle(h).position; $("p-notes").style.setProperty("--ntt", (p == "sticky" || p == "fixed" ? Math.floor(h.offsetHeight) : 0) + "px"); }
  addEventListener("resize", function () { if (cur == "notes") place(); });
  function settle() { var w = WANT; WANT = undefined; if (w === undefined) return; if (typeof w == "string") { take(w); DEP = Math.max(0, DEP - 1); LIB = 0; } else if (w) { ST = { s: w.s, c: w.c, v: "full", at: w.at || "" }; DEP = LIB = 0; } else { ST = { s: ST.s, c: "", v: "full", at: "" }; DEP = LIB = 0; } }
  function wait(t) { box().innerHTML = '<p class="mu">' + (t || "Loading…") + '</p><div class="tk-lines sl" aria-hidden="true"><u></u><u></u><u></u></div>'; }
  function fail() { box().innerHTML = '<div class="card"><p>The notes could not load. Check your internet and try again.</p><button id="ntag">Try again</button></div>'; $("ntag").onclick = function () { show(); }; }
  function draw1() { library(); }
  /* w: null for the list, an address, {s, c, at}, or nothing to draw the same page again */
  function show(w) {
    var q = ++SEQ; if (w !== undefined) WANT = w; if (OB) OB.disconnect(); css(); place(); if (IX) settle(); else wait(); return index().then(function () {
      if (q != SEQ) return; if (WANT !== undefined) { settle(); put(1); } if (ST.s && !IX[ST.s]) ST = { s: "", c: "", v: "full", at: "" };
      if (ST.c) { var r = row(ST.s, ST.c); if (!r) { ST.c = ""; return show(); } var w = setTimeout(function () { if (q == SEQ) wait(); }, 150); return text(ST.s, r).then(function (D) { clearTimeout(w); if (q != SEQ) return; TS = {}; FC = null; chapter(D); }, function () { clearTimeout(w); if (q == SEQ) fail(); }); }
      if (ST.v == "forms" || ST.v == "words") { var k = ST.v, s = ST.s; wait(k == "forms" ? "Getting the formulas…" : "Getting the key words…"); return Promise.all(IX[s].ch.map(function (r) { return text(s, r).then(function (D) { return [r[0], D]; }); })).then(function (a) { if (q == SEQ) sheet(a, k); }, function () { if (q == SEQ) fail(); }); }
      library();
    }, function () { if (q == SEQ) fail(); });
  }
  /* open a chapter from inside Notes. The rest of the app calls ntGo. at: a heading, a key word or "last" */
  function open(s, c, at) { var l = !ST.c && ST.v == "full"; ST = { s: s, c: c, v: "full", at: at || "" }; put(); LIB = l ? 1 : 0; show().then(function () { if (!at) top(); }); }

  function css() {
    if ($("ntcss")) return; var e = document.createElement("style"); e.id = "ntcss"; e.textContent = CSS; document.head.append(e);
  }
  var STAR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.8' stroke-linejoin='round'%3E%3Cpath d='M7 4h10v16l-5-4-5 4z'/%3E%3C/svg%3E\")", STARF = STAR.replace("fill='none'", "fill='%23000'");
  var CSS = [
    "#p-notes .ntse{padding:12px}#ntq,#ntkq{width:100%;min-height:48px;box-sizing:border-box}#ntr:not(:empty){margin-top:8px}#ntr>.mu{margin:8px 4px}",
    ".ntco{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px}.ntco p{margin:0}.ntco .p{min-height:48px}",
    ".ntsb{margin:0 0 16px}.ntsb .chip,.ntend .chip,.ntgm .chip{min-height:40px;padding:6px 16px;font-size:14px;border:1px solid var(--ln2)}.ntsb .chip:not(.on),.ntend .chip:not(.on),.ntgm .chip:not(.on){background:none;color:var(--tx)}",
    ".ntli{padding:16px 10px 10px}.ntli .hd,.ntli .ntto{padding:0 10px}.ntto{margin:4px 0 10px}.ntn,.mr>.ntok{font-style:normal}.mr>.ntn{color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);font-weight:600;font-size:15px}.mr>.ntok{color:#fff;background:var(--c)}.ntpc{color:var(--tx)}",
    ".ntfo{margin:20px 2px 0;font-size:13px}.ntwr,.ntb{padding:0;min-height:40px}.ntb{margin:0 0 4px}.nth1{margin-bottom:10px!important}#p-notes #ntpd{background:var(--s2)!important;color:var(--tx)!important;border-color:var(--ln)!important;font-weight:500;min-height:44px;box-sizing:border-box}#ntpd:hover{background:var(--s3)}.nth1 h2{font-size:28px;text-wrap:balance}",
    ".ntbar{position:sticky;top:var(--ntt,0px);z-index:4;margin:0 -8px 16px;padding:8px;background:var(--bg)}.ntbar .seg{display:flex}.ntbar .seg button{flex:1;min-height:44px;--c:var(--ac)}.ntpb{height:3px;margin-top:6px;border-radius:3px;background:var(--s2);overflow:hidden}.ntpb i{display:block;height:100%;background:var(--ac);transition:width .3s}",
    ".ntg{display:grid;gap:16px;align-items:start;grid-template-columns:minmax(0,1fr)}.ntc details{border:1px solid var(--ln);border-radius:var(--r2);background:var(--card)}.ntc summary{padding:12px 16px;cursor:pointer;font-weight:500;min-height:44px;box-sizing:border-box}.ntc ol{margin:0;padding:0 8px 10px;list-style:none;counter-reset:n}.ntc li button{width:100%;justify-content:flex-start;text-align:left;white-space:normal;min-height:44px;padding:6px 8px;color:var(--tx);font-weight:400;font-size:14px;line-height:1.35;display:block}.ntz{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.ntz button{min-height:44px;flex:1 1 auto}",
    "@media(min-width:1000px){.ntg{grid-template-columns:minmax(0,1fr) 250px;gap:32px}.ntc{order:2;position:sticky;top:calc(var(--ntt,0px) + 76px);max-height:calc(100vh - var(--ntt,0px) - 100px);overflow-y:auto}.ntc li button{min-height:36px}}",
    ".nta1{min-width:0;font-size:16px;line-height:1.65;overflow-wrap:anywhere}.nta1.z1{font-size:18px}.nta1.z2{font-size:20.5px}.nta1[lang=hi]{line-height:1.8}.nta1 p{margin:0 0 8px}.nta1 p:last-child{margin:0}.nta1 .md{line-height:inherit}.nta1 .md .ln{margin:3px 0}.nta1 .md .nli{padding-left:1.15em;text-indent:-.85em}.nta1 .nli>*{text-indent:0}.nta1 .md .mh{margin:16px 0 4px;font-size:1.05em}.nta1 .md table{min-width:0;width:100%;font-size:.94em;line-height:1.45}.nta1 .md th,.nta1 .md td{text-align:left;vertical-align:top;padding:8px 10px}.nta1 .md th{font-weight:600}.nta1 .md th,.nta1 .md td{overflow-wrap:break-word}",
    ".nts{margin:0 0 34px}.ntsh{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:0 0 10px;padding-top:14px;border-top:1px solid var(--ln)}.nts h3{margin:6px 0 0;font:600 20px/1.3 var(--fs);letter-spacing:-.01em;color:var(--tx);outline:0}.ntbm{flex:none;width:44px;height:44px;padding:0}.ntbm::before{content:\"\";width:20px;height:20px;background:var(--mu);-webkit-mask:" + STAR + " center/contain no-repeat;mask:" + STAR + " center/contain no-repeat}.ntbm[aria-pressed=true]::before{background:var(--ac);-webkit-mask-image:" + STARF + ";mask-image:" + STARF + "}",
    ".nta1 .nts>*+*{margin-top:12px}.nta1 .nts>.ntse0{display:block;height:1px;margin:0}",
    ".ntl,.ntt,.nts0,.ntx{padding:12px 16px;border-radius:var(--r2)}.ntl>strong,.ntt>strong,.nts0>strong,.ntx>strong{display:block;font-size:13px;font-weight:600;margin-bottom:4px}.ntl{background:color-mix(in srgb,var(--ac) 12%,var(--card))}.ntl>strong{color:var(--ac)}.ntt{background:color-mix(in srgb,#e0a100 13%,var(--card))}.ntt>strong{color:color-mix(in srgb,#b27c00 75%,var(--tx))}.nts0{background:var(--s2);margin-bottom:26px}.nts0>strong,.ntx>strong{color:var(--mu)}.ntx{border:1px solid var(--ln2)}.nta{margin-top:10px;padding-top:10px;border-top:1px dashed var(--ln2)}",
    ".ntd{margin:0;border:1px solid var(--ln2);border-radius:var(--r2);overflow:hidden}.ntd>div{padding:10px 16px}.ntd>div+div{border-top:1px solid var(--ln)}.ntd dt{font-weight:600}.ntd dd{margin:2px 0 0}.ntd>div[hidden]{display:none}@media(min-width:700px){.ntd>div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.4fr);gap:20px}.ntd dd{margin:0}}#ntkl{margin-top:14px}#ntkl button{min-height:32px;padding:0 2px;font-size:13px;white-space:normal;text-align:left}.ntfl{background:color-mix(in srgb,var(--ac) 14%,transparent)}",
    ".ntf,.nte{list-style:none;margin:0;padding:4px 16px;border-radius:var(--r2);background:var(--s2)}.ntf li,.nte li{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 20px;padding:9px 0}.ntf li+li,.nte li+li{border-top:1px solid var(--ln)}.ntf span,.nte span{font-weight:500}.ntf small,.nte small{font-size:.87em;color:var(--mu)}.nte .ntrm{flex:1 1 100%}.nths,.ntm .ntmh{display:none}.ntf .katex{font-size:1.12em}.nta1 .mj:not(.md-d){display:inline-block;max-width:100%;overflow-x:auto;overflow-y:hidden;vertical-align:bottom}",
    ".nar{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 5px;line-height:1.1}.nar small{font-size:.74em!important;color:inherit!important;font-weight:400;padding:0 4px}.nar i{font-size:0;position:relative;display:block;width:100%;min-width:34px;height:9px}.nar i::before{content:\"\";position:absolute;left:0;right:3px;top:4px;border-top:1.4px solid}.nar i::after{content:\"\";position:absolute;right:0;top:1px;border:3.7px solid transparent;border-left:7px solid;border-right:0}.nar .rv{font-size:1.25rem;font-style:normal;line-height:9px;text-align:center;height:12px}.nar .rv::before,.nar .rv::after{content:none}",
    ".ntw{list-style:none;display:flex;flex-wrap:wrap;gap:8px 0;margin:0;padding:0}.ntw li{display:flex;align-items:center;padding:7px 14px;border-radius:10px;background:var(--s2);margin-right:30px;position:relative;line-height:1.4}.ntw li:last-child{margin:0}.ntw li:not(:last-child)::after{content:\"\\2192\";position:absolute;right:-23px;color:var(--mu)}",
    ".ntk{border-radius:var(--r2);background:var(--s2);padding:12px 14px}.ntk>small{display:block;color:var(--mu);font-size:12.5px;margin-bottom:4px}.ntk pre{margin:0;overflow-x:auto;font:13.5px/1.55 ui-monospace,Consolas,Menlo,monospace;white-space:pre;overflow-wrap:normal}.ntkj pre{tab-size:4}@media(max-width:600px){.ntkj pre{tab-size:2;font-size:13px}}.ntk b{color:var(--ac);font-weight:600}.ntk .cc{color:var(--mu);font-style:italic}.ntk .cs{color:color-mix(in srgb,#2e9d62 70%,var(--tx))}",
    ".ntmo{display:flex;flex-wrap:wrap;gap:10px 14px;padding:16px 12px;border-radius:12px;background:#fff;color:#111;justify-content:center;align-items:flex-end}.ntmo figure{margin:0;text-align:center;max-width:100%}.ntmo svg{display:block;margin:0 auto 4px;max-width:100%;height:auto;stroke:#111;stroke-width:1.4;stroke-linecap:round}.ntmo text{stroke:none;font-family:Arial,Helvetica,sans-serif;fill:#111}.ntmo figcaption{font-size:13.5px;line-height:1.35;padding:0 6px}.ntmo small{display:block;font-size:12.5px;color:#55506b}.ntmo .ntgh{font-size:13px;font-weight:600;color:#5b3fd0;margin-bottom:6px}.ntmo.ntmg{align-items:stretch}.ntmg figure{display:flex;flex-direction:column;justify-content:space-between}",
    ".nta1 text[fill=\"#b23a26\"]{fill:#b23a26}.nta1 text[fill=\"#6549d6\"]{fill:#6549d6}.nta1 text[fill=\"#6b6780\"]{fill:#6b6780}.ntwide{display:none}@media print,(min-width:760px){.ntwide{display:block}.ntnarrow{display:none}}.ntcap{font-size:14px;color:var(--mu);text-align:center;max-width:56ch;margin:-4px auto 0!important}.nta1 .fig{margin:12px auto}",
    ".nth .ntp b,.nth .ntl b,.nth .ntd dd{color:transparent!important;background:var(--s2);border-radius:5px;cursor:pointer;box-shadow:inset 0 0 0 1px var(--ln2)}.nth .ntd dd *,.nth b *{color:transparent!important}.nth .ntp b.sh,.nth .ntl b.sh,.nth .ntd dd.sh{color:inherit!important;box-shadow:none}.nth .ntd dd.sh *,.nth b.sh *{color:inherit!important}",
    ".ntm{list-style:none;margin:0;padding:0}.ntm li{padding:12px 0;border-top:1px solid var(--ln)}.ntm .ntmh+li{border:0;padding-top:0}.ntm p{margin:0 0 4px}.ntm p>span:first-child{display:block;font-size:13px;color:var(--mu)}",
    ".ntq{margin:0;padding:0;list-style:none;counter-reset:q}.ntq>li{counter-increment:q;padding:14px 0 14px 34px;position:relative;border-top:1px solid var(--ln)}.ntq>li:first-child{border:0}.ntq>li::before{content:counter(q);position:absolute;left:0;top:14px;width:24px;font-weight:600;color:var(--ac)}.ntqq{display:flex;gap:14px;justify-content:space-between}.ntqq>*:first-child{flex:1;min-width:0}.ntqq:has(.fig,.ntk){flex-wrap:wrap}.ntqq>.fig,.ntqq>.ntk{flex:1 1 100%}.ntmk{flex:none;color:var(--mu);font-size:14px}.ntmk::before{content:\"[\"}.ntmk::after{content:\"]\"}.ntsa{min-height:40px;padding:0}.ntan{padding:10px 14px;border-radius:var(--r2);background:var(--s2)}.ntgm{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px}.ntgm .chip{min-width:44px;text-align:center}.ntgm[hidden]{display:none}.ntto2{margin-top:14px!important;font-size:17px}",
    ".ntcard{text-align:center;padding:36px 20px;max-width:620px;margin:0 auto 16px}.ntcw{font:600 25px/1.35 var(--fs);margin:18px 0!important;outline:0}.ntcd{font-size:18px;line-height:1.6;margin:0 auto 18px;max-width:46ch;text-align:left}.ntcard .row{justify-content:center}.ntcard .p{min-height:48px}.ntcard .nxh{outline:0}",
    ".ntend{margin-top:20px}.ntend .chips{margin:6px 0 12px}.ntend .nxh{font-size:18px}.ntend .row button{white-space:normal;text-align:left}#ntdn{margin-bottom:12px}",
    "@media(pointer:coarse){.ntsb .chip,.ntend .chip,.ntgm .chip,.ntsa,.ntb,.ntwr,#ntkl button{min-height:44px}}@media(max-width:480px){.nth1 h2{font-size:25px}.nta1 .md th,.nta1 .md td{padding:7px 8px}.ntq>li{padding-left:28px}}@media(max-width:375px){.nta1 .md table{font-size:.86em}.nta1 .md th,.nta1 .md td{padding:6px}}@media screen{.nta1 .md .f1 table{font-size:.86em}.nta1 .md .f1 th,.nta1 .md .f1 td{padding:6px 5px}.nta1 .md .f2 table{font-size:12.5px}.nta1 .md .f2 th,.nta1 .md .f2 td{padding:5px 4px;hyphens:auto}.nta1 .md .f3 .lw{overflow-wrap:anywhere}}",
    /* on paper, and in the PDF of each chapter (tests/notes_pdf.py makes those from this same page) */
    ".ntph{display:none}@page notes{size:A4;margin:11mm 15mm 14mm;@bottom-left{content:var(--ntpg,\"ICSE Pro, icsepro.vercel.app\");font:8.5pt/1 var(--fs,sans-serif);color:#1e1b2c}@bottom-right{content:counter(page) \" of \" counter(pages);font:8.5pt/1 var(--fs,sans-serif);color:#1e1b2c}}",
    "@media print{html:has(#p-notes.on),html:has(#p-notes.on) body{background:#fff!important;color-scheme:light!important}body:has(#p-notes.on) main,#p-notes.on,#p-notes.on>*{padding:0!important;margin:0!important;max-width:none!important}.skip{display:none!important}#p-notes.on{page:notes;--ac:#6549d6;--card:#fff;--bg:#fff;--tx:#1e1b2c;--mu:#6b6780;--ln:#cfcbdc;--ln2:#cfcbdc;--s2:#efecfb;color:#1e1b2c;-webkit-print-color-adjust:exact;print-color-adjust:exact}#p-notes .noprint,#p-notes .ntb,#ntsm .mu,.ntwr,.nth1{display:none!important}.ntg{display:block!important}#p-notes .card{border:0;padding:0;box-shadow:none}",
    ".ntph{display:flex;align-items:center;gap:11pt;padding-bottom:9pt;margin-bottom:10pt;border-bottom:1.5pt solid #1e1b2c}.ntph img{width:42pt;height:42pt;flex:none}.ntph>div{flex:1;min-width:0}.ntph b{font-weight:600}.ntph>div>b{display:block;font:600 30pt/1 Oswald,var(--fs);margin-bottom:3pt;color:#1e1b2c;text-wrap:balance}.ntph .l2{font-size:22pt;line-height:1.1}.ntph .l3{font-size:17pt;line-height:1.15}.ntph[lang=hi]>div>b{font-size:20pt;line-height:1.45;margin:0}.ntph span{display:block;font-size:10pt;line-height:1.37;color:#6b6780}.ntph aside{flex:none;width:58mm;font-size:9.6pt;line-height:1.35}",
    ".nta1,.nta1.z1,.nta1.z2{font-size:10pt!important;line-height:1.37!important;counter-reset:part}.nta1[lang=hi]{line-height:1.55!important}.nta1 .md,.nta1 .md *{color:inherit!important}.nta1 .md{font-size:inherit;line-height:inherit}.nta1 .md .sp{height:2pt}.nta .ln{margin:0!important}.nta1 p{margin:0 0 3pt;orphans:2;widows:2}.nta1 b,.nta1 strong,.nta1 th{font-weight:700}.nta1 sub,.nta1 sup{font-size:72%;line-height:0}.nta1 .nts>*+*{margin-top:4.5pt}.nts{margin:0 0 9pt}.ntsh{align-items:baseline;gap:10pt;break-after:avoid;border:0;padding:0;margin:0 0 5pt}.nts .ntsh+*{margin-top:0!important}.nts h3{margin:0;font:600 15pt/1.2 Oswald,var(--fs);letter-spacing:0;color:#6549d6}.nta1[lang=hi] .nts h3{line-height:1.6}.nts h3::before{counter-increment:part;content:counter(part);color:#1e1b2c;margin-right:7pt}.nths{display:block;flex:none;font-size:9pt;color:#6b6780}",
    ".ntl,.ntt,.nts0{background:#efecfb;padding:5pt 8pt;border-radius:3pt}.nts0{margin-bottom:8pt}.ntl>strong,.ntt>strong,.nts0>strong,.ntx>strong{display:inline;margin:0;font-size:inherit;color:#6549d6!important}.ntl>strong::after,.ntt>strong::after,.nts0>strong::after,.ntx>strong::after{content:\". \"}[lang=hi] :is(.ntl,.ntt,.nts0,.ntx)>strong::after{content:\": \"}.ntl>strong+p,.ntt>strong+p,.nts0>strong+p,.ntx>strong+.md,.ntx>strong+.md>.ln:first-child{display:inline}.ntl p,.ntt p,.nts0 p{margin:0}.ntl p+p,.ntt p+p,.nts0 p+p{margin-top:2pt}",
    ".ntx{border:0;padding:0;border-radius:0}.nta{margin:3pt 0 0;padding:0 0 0 8pt;border:0;border-left:1pt solid #cfcbdc;line-height:1.5}.nta .ln>b{color:#6549d6!important}.ntpr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:7pt 7mm;align-items:start}.ntd{border:0;border-radius:0;overflow:visible}.ntd>div,.ntd>div+div{display:list-item;list-style:disc;margin:0 0 1pt 14pt;padding:0;border:0}.ntd>div::marker{color:#6549d6}.ntd dt,.ntd dd{display:inline;margin:0}.ntd dt{font-weight:700}.ntd dt::after{content:\": \"}.ntd+.ntp:has(>.md>.nli:first-child),.ntp:has(>.md>.nli:last-child)+.ntd{margin-top:0!important}",
    ".ntf{padding:2pt 8pt;border-radius:3pt;background:#efecfb}.ntf li,.ntf li+li{padding:2.4pt 0;border:0;gap:0 12pt}.ntf span{font-weight:600}.ntf small{font-size:9.2pt}.ntf .katex{font-size:1.08em}.nte{padding:0;border-radius:0;background:none;font-size:9.7pt;border-top:1pt solid #1e1b2c}.nte li,.nte li+li{display:grid;grid-template-columns:50mm minmax(0,1fr);gap:0 6pt;align-items:center;padding:1.6pt 0;border:0;border-bottom:.6pt solid #cfcbdc}.nte:has(.ntrm) li{grid-template-columns:41mm minmax(0,1fr) 46mm}.nte span{font-weight:400}.nte li>span{order:1}.nte li>small:not(.ntrm)::first-letter{text-transform:uppercase}.nte small{order:0;font-size:9.7pt;line-height:1.3;color:#1e1b2c}.nte .ntrm{order:2;font-size:9.2pt;color:#6b6780}.nte:has(small) li:not(:has(>small))>span{grid-column:2}.nte:not(:has(li>small)) li{display:block}.nar{margin:0 5pt}.nar small{font-size:8pt!important;line-height:9.6pt;color:#b23a26!important}.nar i{min-width:44px}",
    ".nta1 .md .ln{margin:0 0 3pt}.nta1 .md .nli{margin:0 0 1pt}.nta1 .md .nli:has(>.mk){position:relative;padding-left:14pt;text-indent:0}.nta1 .mk{position:absolute;left:2pt;font-style:normal;color:#6549d6!important}.nta1 .md .mh{font-size:10.4pt;margin:5pt 0 2pt;break-inside:avoid;break-after:avoid}.nta1 .md table{font-size:9.6pt;line-height:1.3;margin:0;break-inside:avoid}.nta1 .md th,.nta1 .md td{padding:2.4pt 6pt 2.4pt 0!important;border:0!important;border-bottom:.6pt solid #cfcbdc!important}.nta1 .md th{background:none!important;border-bottom:1pt solid #1e1b2c!important}.nta1 .md table:has(th:first-child:empty) td:first-child{font-weight:700}.nta1 .md table:has(tr:nth-child(12)){break-inside:auto}.nta1 .md tr{break-inside:avoid}.nta1 .tw{overflow:visible;border:0}",
    ".ntw{gap:5pt 0}.ntw li{padding:3pt 8pt;border:.8pt solid #6549d6;border-radius:4px;background:#efecfb;margin-right:22pt}.ntw li:not(:last-child)::after{right:-17pt;color:#1e1b2c}.ntk{padding:5pt 8pt;border-radius:3pt;background:#f6f4fc}.ntk pre{white-space:pre-wrap!important;font-size:8.8pt;line-height:1.38}.ntk>small{font-size:8.6pt}",
    ".ntcap{font-size:9pt;line-height:1.35;margin:0 auto!important}.ntfg .ntcap{text-align:left}.nta1 .fig{margin:3pt auto;padding:0;border:0;box-shadow:none;background:none}.nta1 .fig svg{max-height:47mm;width:auto;max-width:100%;margin:0 auto}.nta1 .ntwide .fig{max-width:none!important}.nta1 .ntwide .fig svg{max-height:none;width:100%}.ntx:has(>.fig:first-child){display:flow-root}.ntx>.fig:first-child{float:right;width:63mm;margin:0 0 4pt 7mm}.nta1 :is(.ntl,.ntt,.nts0) .md,.nta1 :is(.ntl,.ntt,.nts0) .md>.ln{display:inline;margin:0;padding:0;text-indent:0}.nta1 svg text{font-family:\"Segoe UI\",var(--fs),sans-serif}.ntmo{padding:2pt 0;gap:5pt 9mm;background:none}.ntmo svg{zoom:.74;margin-bottom:3px}.ntmo text[style*=\"c0392b\"]{fill:#6549d6!important}.ntmo text[style*=\"6b6780\"]{fill:#1e1b2c!important}.ntmo text[style*=\"fill:#111\"]{font-weight:600}.ntmo figcaption{font-size:10pt;padding:0}.ntmo figcaption small{display:inline;font-size:9.2pt;color:#6b6780;margin-left:3pt}.ntmo:has(>figure:nth-child(5)):not(.ntmg){gap:5pt 4mm}.ntmo:has(>figure:nth-child(5)):not(.ntmg) figcaption small{display:block;margin:0}.nte>li:first-child{break-after:avoid}.nte>li:last-child{break-before:avoid}.ntnw{white-space:nowrap}.ntmo.ntmg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5pt 5mm}.ntmg figure{border-top:.6pt solid #cfcbdc;padding-top:3pt}.ntmo .ntgh{font-size:9.2pt;color:#6549d6;margin:0 0 2pt}.fig:has(+.ntcap),.ntmo:has(+.ntcap){break-after:avoid}",
    ".ntm li,.ntm .ntmh,.ntm .ntmh+li{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:0 8pt;padding:2.4pt 0;border:0;border-bottom:.6pt solid #cfcbdc;font-size:9.6pt;line-height:1.3}.ntm li.ntmh{padding-top:0;border-bottom:1pt solid #1e1b2c;font-weight:700;break-after:avoid}.ntm p{margin:0}.ntm li:not(.ntmh) p>span:first-child{display:none}.ntq>li{padding:0 0 1pt 15pt;border:0}.ntq>li::before{content:counter(q) \".\";top:0;left:2pt;width:auto;font-weight:400}.ntqq{display:block}.ntqq>.md,.ntqq>.md>.ln:last-child{display:inline}.ntmk{margin-left:3pt;font-size:10pt}.ntan,.ntan[hidden]{display:block!important;margin:2pt 0 3pt;padding:0 0 0 8pt;border-left:1pt solid #cfcbdc;border-radius:0;background:none}",
    ".ntas{margin-top:5pt;padding-top:5pt;border-top:.6pt solid #cfcbdc;font-size:9.6pt}.nta1 b.n{color:#6549d6}.nta1 .mk.mkd{font-size:13pt;line-height:13.7pt;left:3pt}.nta1 .ntas b.n{margin:0 2pt 0 4pt}.ntas>p>b.n{margin-left:0}.nta1 .ntac>b.n{margin-right:5pt}.ntac{display:flex;margin:2pt 0;break-inside:avoid}.ntac>div{flex:1;min-width:0}.ntac .ntmo{justify-content:flex-start}.ntac .fig{margin-left:0}.ntfo{margin:9pt 0 0!important;padding-top:6pt;border-top:1.5pt solid #1e1b2c;font-size:9pt;line-height:1.37;color:#6b6780}",
    ".nts{display:flow-root}.ntfg{float:right;clear:right;width:63mm;margin:0 0 4pt 7mm!important;break-inside:avoid}.nts:has(>.ntfg)>:not(.ntfg),.ntkp:has(>.ntfg)>:not(.ntfg){display:flow-root}.ntkp{display:flow-root}.ntfg .fig{margin:0 auto 2pt}.ntkp{break-inside:avoid}.ntrw{display:flex!important;flex-wrap:wrap;gap:3mm 6mm;justify-content:center;align-items:flex-start;break-inside:avoid;clear:both;margin:3mm 0}.ntrw .ntfg{float:none!important;margin:0!important;flex:0 1 52mm}.nta1{padding-right:1px}.ntx,.ntk:not(:has(pre:nth-child(3))),.ntl,.ntt,.nts0,.ntf li,.nte li,.nte:not(:has(>li:nth-child(5))),.ntd>div,.ntq>li,.ntm li,.ntw,.fig,.ntmo figure,.ntfo,.ntas>p{break-inside:avoid}}"
  ].join("\n");

  return { show: show, open: open, addr: addr, index: index, search: search, parse: parse, draw: draw, block: block, text: text, row: row, state: function () { return ST; },
    /* the phone's own back arrow: from a chapter that was opened from the list, back to the list */
    back: function () { if (cur != "notes" || !DEP) return false; history.back(); return true; },
    fresh: function () { if (cur == "notes" && IX && !ST.c && ST.v == "full" && $("ntq") && !$("ntq").value) library(); else if (cur == "notes" && ST.c) done(); } };
})();
