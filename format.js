/* ICSE Pro format checker for letters, notices and emails. Plain rules, no AI: nothing typed here leaves the device.
   The rules follow the samples in CISCE's ICSE 2027 specimen paper for English Paper 1 and the mistakes listed in its
   Analysis of Pupil Performance, October 2025 (English Language, questions 2 and 3).
   FMT.check(type, text, question) gives a list of {l:"fix"|"check", w:the exact words, y:why it matters, h:how to fix it,
   x:true when w is quoted from the text and not the name of a missing part}. */
(function () {
  "use strict";
  var MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var LEN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var SHORT = { jan: 0, feb: 1, mar: 2, apr: 3, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
  /* the short month names are too close to ordinary words ("match", "much") to guess at, so their misspellings are listed */
  var TYPO = { mrach: 2, marh: 2, marchh: 2, apirl: 3, aprill: 3, arpil: 3, appril: 3, aprl: 3, junne: 5, juli: 6, jully: 6, jullly: 6 };
  var LONG = [0, 1, 7, 8, 9, 10, 11];
  var REL = "grandmother|grandfather|grandma|grandpa|mother|father|mom|mum|dad";

  function dist(a, b) {
    var p = [], i, j, q; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { q = [i]; for (j = 1; j <= b.length; j++) q[j] = Math.min(q[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1)); p = q; }
    return p[b.length];
  }
  /* which month a word is, and how it is written: ok, short or typo */
  function month(w) {
    var k = w.toLowerCase(), i;
    for (i = 0; i < 12; i++) if (MON[i].toLowerCase() == k) return { m: i, how: w[0] == w[0].toUpperCase() ? "ok" : "small" };
    if (SHORT.hasOwnProperty(k)) return { m: SHORT[k], how: "short" };
    if (TYPO.hasOwnProperty(k)) return { m: TYPO[k], how: "typo" };
    if (k.length < 5 || k.length > 11) return null;
    for (i = 0; i < LONG.length; i++) { var f = MON[LONG[i]].toLowerCase(); if (f[0] == k[0] && dist(k, f) <= 2) return { m: LONG[i], how: "typo" }; }
    return null;
  }
  /* every date in the text. "May I", "March past" and "5 marks" have no month next to a day number, so they are not dates */
  function dates(t) {
    var out = [], m, r, x, used = [];
    function add(raw, at, d, suf, mon, y) { var i;
      if (/\b(class|classes|std|standard|grade|section|page|room|no|number|question)\.?\s*$/i.test(t.slice(Math.max(0, at - 12), at)) && !y) return; /* "Class 10 March past" */
      if (mon.how == "small" && !y && (mon.m == 2 || mon.m == 4 || mon.m == 7) && t.slice(t.lastIndexOf("\n", at) + 1).split("\n")[0].trim() != raw.trim()) return; /* "8 august guests" */
 for (i = 0; i < used.length; i++) if (at < used[i][1] && at + raw.length > used[i][0]) return; used.push([at, at + raw.length]); out.push({ raw: raw.replace(/[\s,.]+$/, ""), at: at, d: +d, suf: suf || "", m: mon.m, how: mon.how, y: y ? y.replace(/\D/g, "") : "" }); }
    r = /\b(\d{1,2})\s?(st|nd|rd|th|ST|ND|RD|TH)?[ \t]*(?:of[ \t]+|day of[ \t]+)?([A-Za-z]{3,11})\b\.?(?:,?[ \t]*((?:19|20)\d\d\b|['’]\d\d\b))?/g;
    while ((m = r.exec(t))) { x = +m[1] >= 1 && +m[1] <= 31 && month(m[3]); if (x) add(m[0], m.index, m[1], m[2], x, m[4]); else r.lastIndex = m.index + m[1].length; }
    r = /\b([A-Za-z]{3,11})\b\.?[ \t]+(\d{1,2})(st|nd|rd|th|ST|ND|RD|TH)?\b(?![:.]\d|[ \t]*(?:a\.?m|p\.?m|km|miles?|metres?|minutes?|hours?|days?|steps?)\b)(?:,?[ \t]*((?:19|20)\d\d\b|['’]\d\d\b))?/g;
    while ((m = r.exec(t))) { x = +m[2] >= 1 && +m[2] <= 31 && month(m[1]); if (x && x.how != "small") add(m[0], m.index, m[2], m[3], x, m[4]); else r.lastIndex = m.index + m[1].length; }
    r = /\b(\d{1,2})\s?([\/.\-])\s?(\d{1,2})\s?\2\s?(\d{4}|\d{2})\b/g;
    while ((m = r.exec(t))) if (+m[1] <= 31 && +m[3] <= 31 && +m[3] > 0) add(m[0], m.index, m[1], "", { m: +m[3] - 1, how: "num" }, m[4]);
    return out.sort(function (a, b) { return a.at - b.at; });
  }
  function ord(d) { return d + (d % 100 > 10 && d % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][d % 10] || "th"); }
  /* no year given: the nearest one, so an example written in December for February says next year */
  function near(m, d) { var now = Date.now(), Y = new Date().getFullYear(), b = Y; [Y - 1, Y + 1].forEach(function (y) { if (Math.abs(new Date(y, m, d) - now) < Math.abs(new Date(b, m, d) - now)) b = y; }); return b; }
  function good(x) { return ord(x.d) + " " + (MON[x.m] || "February") + " " + (x.y.length == 4 ? x.y : x.y.length == 2 ? "20" + x.y : near(x.m, x.d)); }
  /* a line that holds a date and nothing else worth mentioning */
  function dateLine(l) {
    var s = l.replace(/^(date|dated)\s*[:\-–]?\s*/i, "").replace(/\b(mon|tues|wednes|thurs|fri|satur|sun)day\b,?/i, ""), D = dates(s); if (!D.length) return null;
    return s.replace(D[0].raw, "").replace(/[^A-Za-z]/g, "").length < 4 ? D[0] : null;
  }
  function words(s) { return s.toLowerCase().replace(/['’]/g, "").match(/[a-z0-9]+/g) || []; }
  function n(s) { return words(s).length; }

  /* ---------- wording ---------- */
  var FULL = { "can't": "cannot", "won't": "will not", "shan't": "shall not", "ain't": "is not", "let's": "let us" };
  var BARE = { dont: "do not", cant: "cannot", didnt: "did not", doesnt: "does not", isnt: "is not", wasnt: "was not", arent: "are not", werent: "were not", couldnt: "could not", wouldnt: "would not", shouldnt: "should not", havent: "have not", hasnt: "has not", hadnt: "had not", im: "I am", ive: "I have", youre: "you are", theyre: "they are" };
  var CHAT = { u: "you", ur: "your", r: "are", plz: "please", pls: "please", plss: "please", thx: "thank you", thnx: "thank you", tnx: "thank you", coz: "because", cuz: "because", bcoz: "because", bcz: "because", gonna: "going to", wanna: "want to", gotta: "have to", gimme: "give me", kinda: "rather", lol: "", omg: "", btw: "by the way", asap: "as soon as possible", msg: "message", gr8: "great", b4: "before", tmrw: "tomorrow", tmr: "tomorrow", idk: "I do not know", bday: "birthday", hv: "have", wht: "what", dat: "that", frnd: "friend", frnds: "friends", luv: "love", gud: "good", nite: "night", thru: "through", sry: "sorry", wud: "would" };
  var CASUAL = { kids: "children", kid: "child", guys: "friends or students", stuff: "things, or name them", awesome: "excellent", yeah: "yes", yep: "yes", nope: "no", ok: "all right", okay: "all right", folks: "people", tons: "many", crazy: "very surprising", "super cool": "excellent", "do the needful": "take the necessary steps", "revert back": "reply", prepone: "bring forward", preponed: "brought forward", "cousin brother": "cousin", "cousin sister": "cousin" };
  function full(w) {
    var k = w.toLowerCase().replace("’", "'"), m; if (FULL[k]) return FULL[k];
    if ((m = k.match(/^(\w+)n't$/))) return m[1] + " not";
    m = k.split("'"); var a = m[0] == "i" ? "I" : m[0];
    return a + " " + { m: "am", re: "are", ve: "have", ll: "will", d: "would (or had)", s: "is (or has)" }[m[1]];
  }
  function language(t, casual, add) {
    var seen = {}, m, r, k;
    function one(w, y, h, l) { k = w.toLowerCase(); if (seen[k]) return; seen[k] = 1; var c = (t.match(new RegExp("(^|[^\\w'’])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w'’])", "gi")) || []).length; add(l, w + (c > 1 ? " (" + c + " times)" : ""), y, h); }
    var lv = casual ? "check" : "fix", yc = casual ? "Friendly letters can sound relaxed, but full words are the safer choice in an exam." : "Examiners report short forms like this as a common mistake.";
    r = /\b(?:[A-Za-z]+n['’]t|(?:I|you|we|they|he|she|it|that|there|who|what|let|here|where)['’](?:m|re|ve|ll|d|s))\b/gi;
    while ((m = r.exec(t))) one(m[0], yc, "Write “" + full(m[0]) + "”.", lv);
    r = /(^|[\s("“])([A-Za-z][A-Za-z0-9]*)(?=$|[\s),!?;:”"]|\.(?!\w))/g;
    while ((m = r.exec(t))) {
      k = m[2].toLowerCase(); r.lastIndex = m.index + m[0].length;
      if (BARE.hasOwnProperty(k) && m[2] != "IM") one(m[2], yc, "Write “" + BARE[k] + "”.", lv);
      else if (CHAT.hasOwnProperty(k) && !((k == "u" || k == "r") && (m[2] != k || t[r.lastIndex] == "."))) one(m[2], "This is chat spelling. Examiners expect full words.", CHAT[k] ? "Write “" + CHAT[k] + "”." : "Leave it out.", lv);
    }
    Object.keys(CASUAL).forEach(function (c) { var x = t.match(new RegExp("\\b" + c.replace(/ /g, "\\s+") + "\\b", "i")); if (x && x[0] != "OK") one(x[0], casual ? "This is an informal word. It is fine with a friend, but a better word shows more vocabulary." : "This sounds like everyday speech, not formal writing.", "Try “" + CASUAL[c] + "”.", "check"); });
  }

  /* ---------- dates and times ---------- */
  function dateFaults(D, top, type, add) {
    D.forEach(function (x) {
      var g = good(x);
      if (x.how == "num") return add("fix", x.raw, "Examiners report dates written in numbers as a mistake.", "Write the month in words: " + (x.m < 12 ? g : good({ d: 14, m: 1, y: "" })) + ".");
      if (x.how == "short") add("fix", x.raw, "The month must be written in full. Examiners report “Feb” as a common mistake.", "Write " + MON[x.m] + ": " + g + ".");
      if (x.how == "typo") add("fix", x.raw, "The month is misspelt.", "The correct spelling is " + MON[x.m] + ".");
      if (x.how == "small") add("fix", x.raw, "Month names begin with a capital letter.", "Write " + MON[x.m] + ".");
      if (x.d > LEN[x.m] || (x.m == 1 && x.d == 29 && x.y.length == 4 && (+x.y % 4 || (+x.y % 100 == 0 && +x.y % 400)))) add("fix", x.raw, "This date does not exist.", "Check the day and the month.");
      else if (x.suf && (x.d + x.suf.toLowerCase()) != ord(x.d)) add("fix", x.raw, "The ending of the number is wrong.", "Write " + ord(x.d) + ".");
      if (x === top) { if (x.y.length != 4) add("fix", x.raw, "The date needs the full year. Examiners report a missing year as a common mistake.", "Write it like this: " + g + "."); }
      else if (x.y.length == 2) add("fix", x.raw, "The year must be written in full.", "Write " + g + ".");
    });
  }
  function strayMonths(t, D, add) { /* "in Febuary" has no day number beside it */
    var r = /\b[A-Za-z]{6,11}\b/g, m, seen = {};
    while ((m = r.exec(t))) { var x = month(m[0]); if (x && x.how == "typo" && !seen[m[0]] && !D.some(function (d) { return d.at <= m.index && d.at + d.raw.length > m.index; })) { seen[m[0]] = 1; add("fix", m[0], "The month is misspelt.", "The correct spelling is " + MON[x.m] + "."); } }
  }
  var TIME = /\b\d{1,2}(?:[.:]\d\d)?\s*(?:a\.?\s?m\b\.?|p\.?\s?m\b\.?|noon|o['’]clock|hours|hrs)|\bnoon\b|\bmidday\b/i;
  function clock(t, l, add) { var m = t.match(/\b\d{1,2}(?:[.:]\d\d)?\s*(?:A\.?\s?M\b\.?|P\.?\s?M\b\.?)/); if (m) add(l, m[0], "CISCE’s marking scheme asks for small letters in a.m. and p.m.", "Write " + m[0].replace(/\s*([AP])\.?\s?M\.?$/, function (_, c) { return " " + c.toLowerCase() + ".m."; }) + "."); }

  /* ---------- parts shared by letters and emails ---------- */
  var SAL = /^(my\s+)?(dear(est)?|respected|resp\.?|hi+|hey+|hello|sir|madam|ma['’]?am|to whom)\b/i;
  function findSal(L) { for (var i = 0; i < L.length; i++) if (SAL.test(L[i]) && n(L[i]) <= 7 && !/[.!?]\s+\w/.test(L[i])) return i; return -1; }
  var END = /^(your['’]?s?|with (lots of |much )?(love|regards|best wishes)|with (warm|kind|best) regards|(best|warm|kind)( regards| wishes)|regards|love|lots of love|sincerely|faithfully|lovingly|affectionately|thanks and regards)\b/i;
  function findEnd(L, from) { for (var i = L.length - 1; i > from; i--) if (END.test(L[i]) && n(L[i]) <= 5) return i; return -1; }
  /* people often type "Yours faithfully, Riya Sen" on one line */
  function lines(t) { var o = []; t.split("\n").forEach(function (l) { l = l.replace(/\s+/g, " ").trim(); if (!l) return; var m = l.match(/^(your['’]?s?\s+[a-z]+(?:\s+(?:friend|son|daughter|child|servant))?)\s*,\s*([A-Z].*)$/i); if (m && n(l) <= 7) o.push(m[1] + ",", m[2]); else o.push(l); }); return o; }

  function salutation(s, formal, add) {
    var k = s.toLowerCase().replace(/[,:.]+$/, "");
    if (formal) {
      if (/^resp/.test(k)) add("fix", s, "Examiners list “Respected Sir” as a mistake.", "Write “Dear Sir,” or “Dear Madam,”.");
      else if (/^(hi|hey|hello)\b/.test(k)) add("fix", s, "This greeting is too casual here.", "Write “Dear Sir,” or “Dear Madam,”.");
      else if (/^to whom/.test(k)) add("check", s, "The examples examiners accept use Sir or Madam.", "Write “Dear Sir,” or “Dear Madam,”.");
      else if (/\bsir\b.*\bmad|\bmad\w*\b.*\bsir\b/.test(k)) add("check", s, "It is clearer to choose one.", "Write “Dear Sir,” or “Dear Madam,”.");
      else if (!/\b(sir|sirs|madam|ma['’]?am|editor)\b/.test(k)) add("check", s, "“Dear Sir” or “Dear Madam” is the safe choice in a formal letter.", "If you do use a name, end with “Yours sincerely”.");
    } else {
      if (/^(hi|hey|hello)\b/.test(k)) add("check", s, "“Dear …” is the safe choice in an exam.", "Write “Dear” and the name.");
      else if (/^resp/.test(k)) add("check", s, "“Dear …” is the usual start, even to an elder.", "Write “Dear” and what you call the person.");
      else if (/^(dear )?(sir|madam)$/.test(k)) add("check", s, "This is how a formal letter starts.", "Is it to someone you know? Use their name, like “Dear Grandfather,”.");
      var m = k.match(new RegExp("^(?:my )?dear(?:est)? (" + REL + ") ([a-z]+)$")); if (m) add("fix", s, "Examiners list a name after “Grandmother” as a mistake.", "Write “Dear " + m[1][0].toUpperCase() + m[1].slice(1) + ",”.");
    }
    if (/^[a-z]/.test(s)) add("fix", s, "The greeting begins with a capital letter.", "Write “" + s[0].toUpperCase() + s.slice(1) + "”.");
    if (!/,$/.test(s)) add("check", s, "The greeting usually ends with a comma.", "Write “" + s.replace(/[:.!\-–]+$/, "") + ",”.");
  }
  function ending(e, sal, formal, email, add) {
    var k = e.toLowerCase().replace("’", "'").replace(/[,.]+$/, ""), sir = !sal || /\b(sir|sirs|madam|ma['’]?am|respected|editor)\b/i.test(sal), w = k.replace(/^your'?s?\s*/, ""), ok = ["faithfully", "sincerely", "truly", "lovingly", "affectionately", "respectfully", "obediently"], near = "", first = w.split(" ").pop();
    if (/^your's/.test(k)) add("fix", e, "“Yours” never has an apostrophe. Examiners see this mistake very often.", "Write “Yours”.");
    ok.forEach(function (x) { if (first != x && first.length > 4 && dist(first, x) <= 2) near = x; });
    if (near) { add("fix", e, "The second word is misspelt.", "Write “Yours " + near + ",”."); w = near; }
    else if (/^your\s/.test(k) && ok.indexOf(first) >= 0) { add("fix", e, "It is “Yours”, not “Your”.", "Write “Yours " + first + ",”."); w = first; }
    if (formal) {
      if (sir ? w != "faithfully" : !/^(faithfully|sincerely)$/.test(w)) add("fix", e, sir ? "“Dear Sir” or “Dear Madam” goes with “Yours faithfully”." : "This ending does not suit a formal " + (email ? "email" : "letter") + ".", "Write “Yours " + (sir ? "faithfully" : "sincerely") + ",”.");
      else if (!sir && w == "faithfully") add("check", e, "With a name in the greeting, the usual pair is “Yours sincerely”.", "Or start with “Dear Sir,” or “Dear Madam,” and keep “Yours faithfully”.");
    } else if (w == "faithfully" || /servant|obedient/.test(k)) add("fix", e, "This is the ending of a formal letter.", "Write “Yours lovingly,” or “Yours affectionately,”.");
    else if (/^your (child|son|daughter|grandson|granddaughter|grandchild)$/.test(k)) add("fix", e, "Examiners list endings like “Your child” as a mistake.", "Write “Yours lovingly,” or “Yours affectionately,”.");
    else if (!/^(lovingly|affectionately)$/.test(w)) add("check", e, "“Yours lovingly” and “Yours affectionately” are the endings examiners suggest.", "Change it if you are writing to family or a close friend.");
    if (/^[a-z]/.test(e)) add("fix", e, "The ending begins with a capital letter.", "Write “Yours”.");
    if (/^Your['’]?s?\s+[A-Z]/.test(e)) add("check", e, "Only the first word needs a capital letter.", "Write “" + e.replace(/(\s)([A-Z])/g, function (_, a, b) { return a + b.toLowerCase(); }) + "”.");
    if (!/,$/.test(e)) add("check", e, "The ending usually has a comma after it.", "Write “" + e.replace(/\.+$/, "") + ",”.");
  }
  function name(T, formal, add) {
    var a = (T[0] || "").replace(/[,.]+$/, ""), all = T.slice(0, 3).join(" ");
    if (!a) return add("fix", "No name at the end", "The reader must know who wrote it.", formal ? "Write your full name under the ending." : "Write your first name under the ending.");
    if (/^(a\.?\s?b\.?\s?c|x\.?\s?y\.?\s?z|abcd?|name|your name)\.?$/i.test(a)) return add("fix", a, "Examiners list signing off as “ABC” as a mistake.", formal ? "Write a full name, even an invented one." : "Write a first name, even an invented one.");
    if (formal && n(a) < 2 && !/[\[(]\s*\S+[ .]+\S+.*[\])]/.test(all)) add("fix", a, "Examiners list signing with only the first name as a mistake in formal writing.", "Write your first name and surname.");
    if (!formal && n(a) >= 2 && n(a) <= 4) add("check", a, "In a letter to someone close, the first name is enough.", "Write just “" + a.split(" ")[0] + "”.");
  }

  var JOB = /^(to\b|the\s|mr\b|mrs\b|ms\b|dr\b|shri\b|smt\b)|\b(director|manager|editor|commissioner|principal|headmaster|headmistress|secretary|chairman|chairperson|president|officer|inspector|superintendent|mayor|minister|collector|postmaster|librarian|councillor|incharge|in-charge)\b/i;

  function letter(formal, raw, add) {
    var L = lines(raw), s = findSal(L), e = findEnd(L, s), H, T, i, di = -1, top = null, D = dates(raw), one = L.length < 4;
    if (one) add("fix", L[0].slice(0, 60) + (L[0].length > 60 ? "…" : ""), "Every part of a letter goes on its own line.", formal ? "Use a new line for each part: your address, the date, the receiver’s address, the greeting, each paragraph, the ending and your name." : "Use a new line for each part: your address, the date, the greeting, each paragraph, the ending and your name.");
    if (s >= 0) H = L.slice(0, s); else for (H = [], i = 0; i < L.length && n(L[i]) <= 9 && i < 10 && i != e; i++) H.push(L[i]);
    H = H.filter(function (l) { return !/^sub(ject)?\s*[:\-–]/i.test(l); });
    for (i = 0; i < H.length; i++) { var x = dateLine(H[i]); if (x) { di = i; top = x; break; } }
    if (!one) {
      var me, you = [];
      if (di >= 0) { me = H.slice(0, di); you = H.slice(di + 1); if (formal && !you.length) for (i = 0; i < me.length; i++) if (JOB.test(me[i]) && !/\d/.test(me[i])) { you = me.slice(i); me = me.slice(0, i); break; } }
      else { me = H; if (formal) for (i = 0; i < H.length; i++) if (JOB.test(H[i]) && !/\d/.test(H[i])) { me = H.slice(0, i); you = H.slice(i); break; } }
      if (!formal && !me.length && you.length) { me = you; add("check", you[0], "The address usually comes first, with the date below it.", "Move the date under your address."); }
      if (!me.length) add("fix", "No address at the top", "A letter starts with your own address.", "Write your address first, for example: 18 Lake Road, then the area, then the city and PIN code.");
      else if (me.length < 2 && !/,.*\w/.test(me[0])) add("check", me[0], "Your address looks short.", "Write the house and road, the area, then the city and PIN code.");
      if (di < 0) add("fix", "No date", "Every letter needs a date near the top.", "Under your address, write the full date, for example " + good({ d: 14, m: 1, y: "" }) + ".");
      if (formal) {
        var parts = you.filter(function (l) { return !/^to[,:]?$/i.test(l); }).join(",").split(",").filter(function (p) { return /\w/.test(p); });
        if (!parts.length) add("fix", "No receiver’s address", "A formal letter also has the address of the person you are writing to.", "Between the date and the greeting, write their post, then the organisation, then its address.");
        else if (parts.length < 3) add("fix", you.join(" ").slice(0, 80), "Examiners say the receiver’s address is often incomplete.", "Write the post, then the name of the organisation, then its address, each on a new line.");
        else if (/^(mr|mrs|ms|dr|shri|smt)\b/i.test(you[0])) add("check", you[0], "Examiners suggest starting with the person’s post.", "Begin with the post, for example “The Director,”.");
      }
      if (s < 0) add("fix", "No greeting", "A letter opens by greeting the reader.", formal ? "Write “Dear Sir,” or “Dear Madam,” on its own line." : "Write “Dear Grandfather,” or “Dear Rohan,” on its own line.");
      if (e < 0) add("fix", "No ending", "A letter closes with “Yours …” and your name.", formal ? "Write “Yours faithfully,” on its own line, then your full name." : "Write “Yours lovingly,” on its own line, then your name.");
    }
    if (s >= 0) salutation(L[s], formal, add);
    if (e >= 0) { ending(L[e], s >= 0 ? L[s] : "", formal, 0, add); name(L.slice(e + 1), formal, add); }
    if (s >= 0 && e - s == 2 && n(L[s + 1]) > 80) add("check", L[s + 1].slice(0, 40) + "…", "The whole letter is one paragraph.", "Start a new paragraph for each new point.");
    dateFaults(D, top && D.filter(function (d) { return d.raw == top.raw; })[0], formal ? "formal" : "informal", add); strayMonths(raw, D, add); clock(raw, "check", add);
    language(raw, !formal, add);
  }

  function email(raw, add) {
    var L = lines(raw), s = findSal(L), e = findEnd(L, s), H = s >= 0 ? L.slice(0, s) : L.slice(0, 4), sal = s >= 0 ? L[s] : "", D = dates(raw), at = "", sub = null, used = {}, friend, i;
    friend = s >= 0 && !/\b(sir|sirs|madam|ma['’]?am|respected|mr|mrs|ms|dr|shri|smt|miss|editor|principal|whom)\b/i.test(sal) && e >= 0 && !/faithful/i.test(L[e]);
    H.forEach(function (l, j) { if (/^(from|cc|bcc|date|sent)\s*[:\-–]/i.test(l)) used[j] = 1; else if (/@/.test(l) && !at) { at = l.replace(/^to\s*[:\-–]?\s*/i, ""); used[j] = 1; } else if (/^sub(ject)?\s*[:\-–]?/i.test(l) && sub == null) { sub = l.replace(/^sub(ject)?\s*[:\-–]?\s*/i, ""); used[j] = 1; } });
    if (sub == null && s >= 0) for (i = 0; i < H.length; i++) if (!used[i] && !dateLine(H[i]) && !/^to\b/i.test(H[i]) && n(H[i]) > 1) { sub = H[i]; used[i] = 1; break; }
    if (!at) add("fix", "No email address", "An email starts with the receiver’s email address.", "On the first line, write an address like name.surname@gmail.com.");
    else if (!/^[\w.+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z]{2,})+$/.test(at.replace(/[<>,;]|\.$/g, "").trim())) add("fix", at, "This is not a complete email address.", "It needs a name, then @, then the provider, for example name.surname@gmail.com.");
    else if (/^(abc|xyz|abcd|name|famousperson|someone|example|email)\d*@/i.test(at)) add("check", at, "Examiners noticed invented addresses like “famousperson@gmail.com”.", "Use a name that suits the person you are writing to.");
    if (!sub) add("fix", "No subject line", "An email needs a short line saying what it is about.", "Under the address, write the subject, for example “Invitation to judge the Poster Competition”.");
    else if (n(sub) > 12) add("check", sub, "The subject should be short.", "Keep only the purpose and the name of the event.");
    H.forEach(function (l, j) { var d = !used[j] && dateLine(l); if (d) add("check", l, "An email does not need your address or the date at the top.", "Leave it out."); });
    if (s < 0) add("fix", "No greeting", "An email opens by greeting the reader.", "Write “Dear Sir,” or “Dear Madam,” on its own line."); else salutation(sal, !friend, function (l, w, y, h) { if (/safe choice in a formal letter/.test(y) && e >= 0 && /sincerely/i.test(L[e])) return; add(l, w, y.replace("a formal letter", "a formal email"), h); });
    if (e < 0) add("fix", "No ending", "An email closes like a letter.", "Write “Yours faithfully,” on its own line, then your full name."); else { ending(L[e], sal, !friend, 1, add); name(L.slice(e + 1), !friend, add); }
    var B = L.slice(s + 1, e < 0 ? L.length : e), b = B.join(" ");
    if (!friend && B.length && !/\b(thank|look forward|looking forward|grateful|oblige|hope|request|kindly|appreciate|await|regards)\b/i.test(b.slice(-260))) add("check", B[B.length - 1].slice(0, 70), "An email should end politely.", "Add a line such as “I look forward to your reply.”");
    if (/\b(invit|chief guest|judge)/i.test(b)) { var miss = []; if (!D.length) miss.push("the date"); if (!TIME.test(b)) miss.push("the time"); if (!VEN.test(b)) miss.push("the place"); if (miss.length) add("check", "Not found: " + miss.join(", "), "An invitation should repeat every detail from the notice.", "Add " + miss.join(" and ") + " of the event."); }
    dateFaults(D, null, "email", add); strayMonths(raw, D, add); clock(raw, "check", add); language(raw, friend, add);
  }

  var VEN = /\b(venue|hall|auditorium|ground|grounds|playground|library|room|lawn|lawns|theatre|stadium|campus|court|courts|gymnasium|gym|laborator\w*|lab|club|park|centre|center|complex|pool|amphitheatre|assembly area|quadrangle|courtyard)\b/i;
  var DULL = "a an the of to for and or in on at by with your you our we is are be been being will was were has have had write notice informing inform inviting invite students student pupils about event events hosting host held organising organizing organise conduct conducting school schools inter annual class classes that this it its which who as from please letter email words city all any into out up not do does".split(" ");
  function stem(w) { return w.replace(/(ings|ing|ers|er|ed|es|s)$/, "").replace(/(.)\1$/, "$1"); }
  function notice(raw, q, add) {
    var L = lines(raw), i = 0, title = "", D = dates(raw), long;
    while (i < L.length && (/^notice\W*$/i.test(L[i]) || dateLine(L[i]) || (/\b(school|college|academy|vidyalaya|convent|institute)\b/i.test(L[i]) && !/\b(competition|contest|fest|day|event|meet|debate|quiz|exhibition)\b/i.test(L[i]) && n(L[i]) <= 9))) i++;
    if (L[i] && n(L[i]) <= 9 && !/[.;:]$/.test(L[i]) && !/^(to|dear)\b/i.test(L[i])) title = L[i];
    long = L.filter(function (l) { return n(l) > 45; })[0];
    if (L.length < 3 || (long && L.length < 5)) add("fix", (long || L[0]).slice(0, 60) + ((long || L[0]).length > 60 ? "…" : ""), "Examiners say many notices are one long paragraph.", "Put the title, the event, the date, the time and the place on separate lines.");
    if (!title) add("fix", "No title", "A notice starts with a short, catchy title.", "Write a title of about three words on the first line, for example “Canvas of Creativity” for an art event.");
    else {
      if (n(title) > 4) add("check", title, "Examiners ask for a short, crisp title of about three words.", "Shorten it.");
      if (/\b(competition|contest|programme|program|event|announcement)\b/i.test(title)) add("check", title, "This is the name of the event, not a catchy title.", "Add a creative title above it.");
    }
    if (q && q.trim()) copied(raw, title, L, i, q, add);
    var ev = D[0], late = D.filter(function (d) { return /\b(before|by|till|until|latest|deadline|last date)\W*(\w+\W+){0,3}$/i.test(raw.slice(Math.max(0, d.at - 40), d.at)); })[0];
    if (!D.length) add("fix", "No date", "Readers must know the day of the event.", "Add the full date, for example “on " + good({ d: 26, m: 1, y: "" }) + "”.");
    else { ev = D.filter(function (d) { return d !== late && !(dateLine(L[0]) && d === D[0] && D.length > 1) && !L.slice(0, i).some(function (l) { return l.indexOf(d.raw) >= 0; }); })[0] || (late ? null : D[0]); if (!ev) add("fix", "No date for the event", "Only the last date to give names is there.", "Add the full date of the event."); }
    if (!TIME.test(raw)) add("fix", "No time", "Readers must know when it starts and ends.", "Add the time, for example “from 10.00 a.m. to 3.00 p.m.”");
    if (!VEN.test(raw)) add("fix", "No place", "Examiners say the place is often missing or vague.", "Name the exact place first, then the school, for example “Carnation Hall, St. Helen’s School”.");
    if (!/\b(names?|regist\w*|participat\w*|contact|enrol\w*|sign up|entries|take part|interested)\b/i.test(raw)) add("check", "Nothing about how to join", "Examiners say joining details are often left out.", "Say who to give names to, and the last date.");
    else if (!late && ev) add("check", "No last date", "Readers need to know by when to give their names.", "Add “on or before” and a date a few days before the event.");
    if (ev && late && ev !== late && ev.how != "num" && late.how != "num") { var z = function (d) { return (+(d.y.length == 4 ? d.y : 0) || 0) * 400 + d.m * 31 + d.d; }; if ((!ev.y || !late.y || ev.y.length == late.y.length) && z({ y: ev.y && late.y ? ev.y : "", m: ev.m, d: ev.d }) <= z({ y: ev.y && late.y ? late.y : "", m: late.m, d: late.d })) add("fix", late.raw, "The last date to give names is not before the event.", "Choose a date a few days before " + ord(ev.d) + " " + MON[ev.m] + "."); }
    D.forEach(function (d) { if (!d.y && d.how != "num") add("check", d.raw, "CISCE’s sample notice writes the year too.", "Write " + good(d) + "."); });
    if (/\b\d{1,2}(st|nd|rd|th)?\s*(to|-|–|and)\s*\d{1,2}(st|nd|rd|th)?\s+[A-Z][a-z]+/.test(raw) && dates(raw.match(/\b\d{1,2}(st|nd|rd|th)?\s*(to|-|–|and)\s*\d{1,2}(st|nd|rd|th)?\s+[A-Z][a-z]+/)[0]).length) add("check", raw.match(/\b\d{1,2}(st|nd|rd|th)?\s*(to|-|–|and)\s*\d{1,2}(st|nd|rd|th)?\s+[A-Z][a-z]+/)[0], "Examiners suggest a single date.", "Choose one day for the event.");
    dateFaults(D, null, "notice", add); strayMonths(raw, D, add); clock(raw, "fix", add); language(raw, false, add);
  }
  /* words of the question inside the title, and long phrases lifted from it */
  function copied(raw, title, L, ti, q, add) {
    var Q = words(q), key = {}, hit = []; Q.forEach(function (w) { if (w.length > 2 && DULL.indexOf(w) < 0) key[stem(w)] = 1; });
    if (title) words(title).forEach(function (w) { if (key[stem(w)] && DULL.indexOf(w) < 0) hit.push(w); });
    if (hit.length) add("fix", title, "The title uses “" + hit.join("” and “") + "” from the question. Examiners ask for a title with no word from the topic.", "Think of a new title that hints at the event.");
    var text = " " + Q.join(" ") + " ", seen = {};
    L.forEach(function (l, j) {
      if (j == ti) return; var W = l.match(/[A-Za-z0-9'’\-]+/g) || [], K = W.map(function (w) { return w.toLowerCase().replace(/['’]/g, "").replace(/-/g, " "); }), i = 0, k;
      while (i < W.length) { for (k = W.length; k - i >= 5; k--) if (text.indexOf(" " + K.slice(i, k).join(" ") + " ") >= 0) break; if (k - i >= 5) { var p = W.slice(i, k).join(" "), small = K.slice(i, k).some(function (w) { return /^(is|are|the|an|a|to|about|in|for|your|hosting|informing|of)$/.test(w); }); if ((small || k - i >= 7) && !seen[p]) { seen[p] = 1; add("fix", p, "This is copied straight from the question.", "Say it in your own words."); } i = k; } else i++; }
    });
  }

  var KIND = { formal: function (t, q, a) { letter(true, t, a); }, informal: function (t, q, a) { letter(false, t, a); }, notice: notice, email: function (t, q, a) { email(t, a); } };
  function check(type, text, question) {
    var out = [], seen = {}, t = String(text || "").replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ").slice(0, 12000); if (!t.trim() || !KIND[type]) return out;
    var flat = t.replace(/\s+/g, " ");
    KIND[type](t, String(question || "").slice(0, 3000), function (l, w, y, h) { var k = w + "|" + y; if (seen[k]) return; seen[k] = 1; out.push({ l: l, w: w, y: y, h: h, x: flat.indexOf(w.replace(/ \(\d+ times\)$|…$/g, "")) >= 0 }); });
    return out.filter(function (x) { return x.l == "fix"; }).concat(out.filter(function (x) { return x.l != "fix"; }));
  }
  window.FMT = { check: check, dates: dates, types: [["formal", "Formal letter"], ["informal", "Informal letter"], ["notice", "Notice"], ["email", "Email"]] };
})();
