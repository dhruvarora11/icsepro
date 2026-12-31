/* ICSE Pro: the best-of-5 percentage, worked out in one place for the app and for the guide.
   Grouped subjects are averaged and rounded up to one mark. The compulsory one counts, and then the best four of the rest. */
(function () {
  "use strict";
  var GR = [["English", ["English Language", "English Literature"]], ["Science", ["Physics", "Chemistry", "Biology"]], ["History, Civics & Geography", ["History & Civics", "Geography"]]];
  var inG = GR.reduce(function (a, g) { return a.concat(g[1]); }, []);
  /* M: the marks by subject. subs: the student's subjects. c: the one that is compulsory.
     back: ent every mark that could count {n name, v mark, k [[subject, mark]] when it is an average, part 1 when a paper of the group is missing}, top those that do count, sum, avg (null without marks) */
  function sum(M, subs, c) {
    var has = function (s) { return M[s] !== undefined && M[s] !== null && M[s] !== ""; }, ent = [];
    GR.forEach(function (g) {
      var mine = g[1].filter(function (s) { return subs.indexOf(s) >= 0; }), h = mine.filter(has); if (!h.length) return;
      /* the small number keeps 81.00000000000001, which is only how a computer writes 81, from becoming 82 */
      ent.push({ n: g[0], v: Math.ceil(h.reduce(function (a, s) { return a + +M[s]; }, 0) / h.length - 1e-9), k: h.length > 1 ? h.map(function (s) { return [s, +M[s]]; }) : [], g: 1, part: h.length < mine.length ? 1 : 0 });
    });
    subs.forEach(function (s) { if (inG.indexOf(s) < 0 && has(s)) ent.push({ n: s, v: +M[s], k: [], g: 0, part: 0 }); });
    var comp = ent.filter(function (e) { return e.n == c; })[0], rest = ent.filter(function (e) { return e !== comp; }).sort(function (a, b) { return b.v - a.v; }), top = (comp ? [comp] : []).concat(rest.slice(0, comp ? 4 : 5)), t = top.reduce(function (a, e) { return a + e.v; }, 0);
    return { ent: ent, top: top, comp: comp || null, sum: t, avg: top.length ? t / top.length : null };
  }
  /* true for a mark that can be right: 0 to 100, also 87.5. An empty box is no mark */
  function ok(v) { v = String(v == null ? "" : v).trim(); return !v || /^\d*\.?\d+$|^\d+\.$/.test(v) && +v <= 100; }
  window.BF5 = { GR: GR, sum: sum, ok: ok };
})();
