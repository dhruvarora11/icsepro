/* ICSE Pro: "Something wrong?" next to an answer. It opens a ready message about one question, for the app and paper.html.
   Nothing is sent or kept by this file: the student copies the message and sends it to us. */
(function () {
  "use strict";
  var TO = "https://www.instagram.com/icse.pro/", N = 0;
  var rom = function (n) { return ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx"][n] || String(n + 1); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  /* the questions of a paper, one line for each part: [place in the paper, its name] */
  function list(o) {
    var L = []; o.qs.forEach(function (q, i) { q.parts.forEach(function (p, j) { L.push([i, j, "Question " + q.n + (q.kind == "one" ? "" : " (" + (q.kind == "obj" || q.kind == "mcq" ? rom(j) : String.fromCharCode(97 + j)) + ")")]); }); }); return L;
  }
  /* everything that is needed to make the same question again */
  function about(o, i, j) {
    var p = o.qs[i].parts[j], n = list(o).filter(function (x) { return x[0] == i && x[1] == j; })[0][2], q = String(p.q).replace(/\s+/g, " ").trim();
    return o.sub + ", " + n + "\nQuestion id: " + p.id + ", seed: " + o.link.slice(9, 15) + "\nPaper: " + location.origin + "/paper.html#" + o.link + "\nIt begins: " + q.slice(0, 200);
  }
  /* b: the button that was pressed. link: the paper. at: [question, part], or nothing to let the student pick. Gives false when the paper cannot be made again */
  function open(b, link, at) {
    var was = b.parentNode.nextElementSibling; if (was && was.className.indexOf("rpt") == 0) { was.remove(); b.setAttribute("aria-expanded", "false"); return Promise.resolve(true); }
    return QGEN.load(QGEN.linkSub(link)).then(function (ok) {
      var o = ok && QGEN.openLink(link); if (!o) return false; if (b.getAttribute("aria-expanded") == "true") return true;
      var d = document.createElement("div"), n = ++N, L = list(o), $ = function (c) { return d.querySelector(c); }; d.className = "rpt noprint np"; b.setAttribute("aria-expanded", "true");
      d.innerHTML = (at ? "" : '<label for="rq' + n + '">Which question?</label><select id="rq' + n + '">' + L.map(function (x, k) { return '<option value="' + k + '">' + esc(x[2]) + "</option>"; }).join("") + "</select>")
        + '<label for="rw' + n + '">What is wrong?</label><textarea id="rw' + n + '" rows="3" maxlength="500" placeholder="For example: I got 12 N, the answer says 1.2 N"></textarea>'
        + '<p class="mu">Nothing is sent from this page. Copy the message, then send it to @icse.pro on Instagram. This goes with it, so we can find the question:</p><p class="mu rpd"></p>'
        + '<div class="row"><button type="button" class="rpc">Copy the message</button><a href="' + TO + '" target="_blank" rel="noopener">Open Instagram</a></div><p class="rps" role="status"></p>';
      var what = function () { var x = at || L[+$("select").value]; return about(o, x[0], x[1]); }, say = function (t) { $(".rps").textContent = t; };
      var put = function () { $(".rpd").textContent = what(); say(""); }; if (!at) $("select").onchange = put; put();
      $(".rpc").onclick = function () {
        var t = "Something is wrong in this question: " + ($("textarea").value.trim() || "please check it") + "\n\n" + what();
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { say("Copied. Now open Instagram and paste it in a message to @icse.pro."); }, function () { prompt("Copy this:", t); });
      };
      b.parentNode.insertAdjacentElement("afterend", d); $(at ? "textarea" : "select").focus(); return true;
    });
  }
  window.RPT = { open: open, about: about, list: list };
})();
