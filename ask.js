/* ICSE Pro "Ask": one box where a student types what they want and the site does it.
   Part 1, ASK.read(text, info), only works out what was meant. Plain rules, no AI, no internet, and it never touches the page.
   Part 2 turns that into an answer and buttons. Every button comes from the fixed list in this file. Anything that saves
   something says so first and waits for a tap, and nothing here can delete anything. AI text is only ever shown as text. */
(function () {
  "use strict";

  /* ==================== Part 1: what did they mean? ==================== */

  /* everyday Hinglish, short forms and chat spellings, turned into plain words */
  var HM = {}, add = function (to, from) { from.split(" ").forEach(function (w) { HM[w] = to; }); };
  add("what", "kya kia kyaa wat wht wot"); add("when", "kab kabb kb wen whn"); add("how", "kaise kese kaisay kaisey hw"); add("why", "kyu kyun kyon kyo q"); add("how many", "kitne kitna kitni kitnay");
  add("days", "din dino dinn"); add("study", "padhu padhna padhun padhoon padhai padhe padho padh pdhu pdhna pdhai parhu parhna padhlu padhni padhne parhai"); add("make", "banao bana bnao bna banado bnado banana banaiye banwa banade bnade bnana");
  add("need", "chahiye chaiye chaheye chahie chaiyye"); add("tomorrow", "kal tmrw tmr tomo tmrow tommorow"); add("today", "aaj aj aaaj"); add("now", "abhi abi"); add("hour", "ghanta ghante ghnta ghnte ghantey hr hrs hours"); add("minutes", "min mins minute minat mint");
  add("not", "nahi nhi nahin nahii nai nhin mat"); add("come", "aata aati ata ati aate aatey"); add("understand", "samajh samjh smjh samaj smajh"); add("weak", "weakest weaker kamzor kamjor kmzor kamjoor"); add("got", "aaye aaya aye aya mile mila aae aayi mili milay");
  add("exam", "pariksha imtihaan imtihan exm exma exams examination examinations"); add("maths", "ganit"); add("science", "vigyan"); add("history", "itihas"); add("geography", "bhugol"); add("english", "angrezi"); add("mistake", "galti galtiyan galtiya mistakes galat");
  add("help", "madad"); add("tell", "batao bta btao batado bata btado"); add("bad", "kharab bura"); add("open", "kholo khol"); add("start", "shuru"); add("where", "kahan kaha kidhar whr"); add("which", "kaun konsa kaunsa kon kaunse konse"); add("questions", "sawal sawaal sawalo ques qns qs quest que question");
  add("answer", "jawab jawaab ans answr"); add("write", "likhna likhu likhe likhun"); add("letter", "chitthi patra ltr letters"); add("marks", "nmbr mark mks mrks mrk nos"); add("show", "dikhao dikha dikhado dikhaa"); add("very", "bahut bohot bhot bahot boht"); add("remember", "yaad"); add("next", "agla agli nxt"); add("left", "baki bacha bache baaki bachey remaining");
  add("do", "karna karni karne karu karun karo kru kar krna krdo kardo krun kare krna"); add("finished", "khatam khtm hogaya completed complete done"); add("tired", "thak thaka thaki thakk sleepy exhausted"); add("easy", "aasan asan aasaan ez"); add("hard", "mushkil kathin muskil tough difficult");
  add("practice", "prac practise practce abhyas"); add("chapter", "ch chp chap chapters adhyay paath chaptr"); add("you", "u"); add("am", "m"); add("and", "aur n"); add("in", "mein me_ mai"); add("paper", "papers ppr papr"); add("test", "tests tst"); add("want", "wanna"); add("give", "dedo dena gimme dijiye dedijiye"); add("half", "aadha adha"); add("90 minutes", "dedh"); add("send", "bhejo bhej"); add("friend", "dost friends doston frnd");
  add("my", "mera meri mere"); add("i", "mujhe muje mujhko mai main maine"); add("percentage", "percent pct percentge"); add("timetable", "datesheet timetabel"); add("one", "ek"); add("two", "do_"); add("", "hai h hain ka ki ke ko bhai yaar yr bro sir mam maam please plz pls kindly ho hu hun hoon pe par liye to toh ji acha accha hey hii the");

  /* words the rules look for. A word that is close to one of these, and is not itself an ordinary word, is a spelling mistake */
  var KEY = "what when how why where which study learn revise read make create generate give need want paper test questions quiz mock practice chapter exam exams timetable schedule date tomorrow today marks scored score got weak hard easy difficult confused understand planner checklist timer percentage projects practical letter notice email format answer check correct mistake mistakes lose losing lost where finished tired stressed minutes hour hours next left plan week syllabus theme colours background backup account subjects password friend share challenge boss records tracker download print formula explain define difference between calculate solve numerical numericals sums section english physics chemistry biology mathematics maths history civics geography hindi computer economics commercial literature language science suggest".split(" ");
  var PLAIN = "store stores found bound round wound sounds less lesson lessons lens later letters early great greater story stories short shorts state states stand start starts stare share shares shape shaped place plane plant plants plain plate point points paint paper print price prince right night light fight sight weight height head hear heart heard heat learn lean leaf least last lost list lots cost most host post past part party parts matter matters mater master marker market chapter charter character change chance charge check cheek chest course court count country county color colour sheet sheets shoot scared stared cared bored scary school schools subject weakness scale scare score space speech speed spent spend stage study sturdy style sugar summer sudden system table tables taken teach teacher their there these three throw tight title total touch tower train treat trial tries truth under until usual value video visit voice water waves where which while white whole whose woman women world worse worst would write wrong young father mother brother sister family friend friends people person place school class classes teacher exam sample simple single double triple times timed something someone anything everything nothing because before after again about above below between without within could should might must shall will have having been being this that then than them they from with your mine ours does doing gone going come coming came make making made take taking took give giving given gave tell telling told said says ask asking asked want wanted need needed like liked love loved hate hated feel feeling felt know known knew think thought believe hope hoping wish help helped good better best bad very much many more some every each other another first second third fourth fifth only also even just still never always often quite really actually maybe perhaps please thanks thank sorry hello hiii okay fine nice happy sad angry bored boring tired sleepy hungry late soon now today force forces form forms forma formed forest power tower motor mother sound circle circles current matrix matrices metal metals acids salts climate map maps soil loops arrays drama prose poem poetry essay money topic topics inflation demand supply public banking".split(" ");
  var plain = {}, vocab = null;
  PLAIN.forEach(function (w) { plain[w] = 1; });

  /* [words to look for, subjects] */
  var SUBX = [[/\bcomputer( science| applications?)?\b|\bcomp\b|\bcomputers\b|\bjava\b/, ["Computer Applications"]], [/\beco(nomics?)? app(s|lications?)?\b/, ["Economic Applications"]], [/\bcomm?erc(e|ial)( applications?)?\b/, ["Commercial Applications"]],
    [/\b(english|eng) (literature|lit|2|paper 2)\b|\bliterature\b|\blit\b|\bjulius\b|\bcaesar\b/, ["English Literature"]], [/\b(english|eng) (language|lang|1|paper 1)\b|\bgrammar\b/, ["English Language"]], [/\b(english|eng)\b/, ["English Language", "English Literature"]],
    [/\b(physics|phy|phys|fizics|fizix|physic)\b/, ["Physics"]], [/\b(chemistry|chem|che|kemistry|chemi)\b/, ["Chemistry"]], [/\b(biology|bio)\b/, ["Biology"]], [/\b(science|sci)\b/, ["Physics", "Chemistry", "Biology"]], [/\b(mathematics|maths|math)\b/, ["Mathematics"]],
    [/\b(history|hist|civics)\b/, ["History & Civics"]], [/\b(geography|geo|geog)\b/, ["Geography"]], [/\b(sst|hcg|social( studies| science)?)\b/, ["History & Civics", "Geography"]], [/\bhindi\b/, ["Hindi"]], [/\b(economics|eco)\b/, ["Economics"]]];

  /* other words students use for a chapter: [words, subject, how the chapter name begins, …] */
  var CHX = [
    [/\b(moments?|torque|centre of gravity|centripetal|couple)\b/, "Physics", "Force"], [/\b(wpe|work energy|work power|kinetic energy|potential energy)\b/, "Physics", "Work"], [/\b(pulleys?|levers?|inclined plane|mechanical advantage|velocity ratio)\b/, "Physics", "Machines"],
    [/\b(prism|glass (slab|block)|critical angle|total internal reflection|tir|snell'?s?|refractive index)\b/, "Physics", "Refraction of"], [/\b(convex|concave|lenses|focal length|lens)\b/, "Physics", "Refraction through"], [/\b(refraction|light)\b/, "Physics", "Refraction of", "Refraction through"],
    [/\b(dispersion|scattering|infrared|ultraviolet|electromagnetic waves?)\b/, "Physics", "Spectrum"], [/\b(echo|sonar|resonance|vibrations?|sound waves?|pitch|loudness)\b/, "Physics", "Sound"], [/\b(current electricity|electricity|ohm'?s?|resistance|resistors?|resistivity|circuits?|emf)\b/, "Physics", "Current"], [/\b(house ?hold|fuse|mcb|earthing|house wiring|sockets?)\b/, "Physics", "Household"],
    [/\b(electro ?magnetism|electro ?magnetic induction|electromagnet|emi|magnetism|dc motor|transformer|solenoid)\b/, "Physics", "Electro"], [/\b(heat|specific heat|latent heat|calorimeter)\b/, "Physics", "Calorimetry"], [/\b(radio ?active|radioactive decay|nuclear|fission|fusion|alpha beta)\b/, "Physics", "Radioactivity"],
    [/\b(periodic (table|trends|properties)|periodicity|ionisation potential|electron affinity)\b/, "Chemistry", "Periodic"], [/\b(bonding|covalent|ionic|electrovalent|coordinate bond)\b/, "Chemistry", "Chemical Bonding"], [/\b(acids?|bases?|salts?|ph scale)\b/, "Chemistry", "Acids"], [/\b(analytical)\b/, "Chemistry", "Analytical"], [/\b(moles?|mole concept|stoichiometry|gay lussac'?s?|avogadro'?s?|empirical formula|molecular formula)\b/, "Chemistry", "Mole"], [/\b(electroplating|electrolytes?|electro ?refining|electrolytic)\b/, "Chemistry", "Electrolysis"], [/\b(alloys?|aluminium|ores?|metals)\b/, "Chemistry", "Metallurgy"],
    [/\b(hcl|hydrochloric|hydrogen chloride)\b/, "Chemistry", "Study of Compounds: Hydrogen"], [/\b(ammonia|haber'?s?)\b/, "Chemistry", "Study of Compounds: Ammonia"], [/\b(nitric|ostwald'?s?|hno3)\b/, "Chemistry", "Study of Compounds: Nitric"], [/\b(sulphuric|sulfuric|contact process|h2so4)\b/, "Chemistry", "Study of Compounds: Sulphuric"], [/\b(organic|alkanes?|alkenes?|alkynes?|hydrocarbons?|iupac|isomers?|isomerism|ethanol)\b/, "Chemistry", "Organic"],
    [/\b(mitosis|meiosis|cell (division|cycle)|chromosomes?)\b/, "Biology", "Cell"], [/\b(genes?|mendel'?s?|genetics)\b/, "Biology", "Genetics"], [/\b(osmosis|roots|root pressure|imbibition)\b/, "Biology", "Absorption"], [/\b(stomata|transpiration)\b/, "Biology", "Transpiration"], [/\b(auxins?|plant hormones|tropisms?|tropic movements)\b/, "Biology", "Chemical Coordination"], [/\b(heart|blood|circulation|arteries|veins)\b/, "Biology", "The Circulatory"], [/\b(kidneys?|urine|excretion|nephron)\b/, "Biology", "The Excretory"], [/\b(brain|neurons?|eye|ear|reflex|sense organs?|nervous)\b/, "Biology", "The Nervous"], [/\b(endocrine|insulin|hormones|pituitary|thyroid)\b/, "Biology", "The Endocrine"], [/\b(reproduction|reproductive)\b/, "Biology", "The Reproductive"],
    [/\b(gst|goods and services tax)\b/, "Mathematics", "GST"], [/\b(banking|recurring( deposit)?|rd)\b/, "Mathematics", "Banking"], [/\b(shares|dividends?)\b/, "Mathematics", "Shares"], [/\b(inequations?|inequalit(y|ies)|inequation)\b/, "Mathematics", "Linear"], [/\b(quadratics?|quads?)\b/, "Mathematics", "Quadratic"], [/\b(ratios?|proportions?)\b/, "Mathematics", "Ratio"], [/\b(factori[sz]ation|factor theorem|remainder theorem|polynomials?)\b/, "Mathematics", "Factorisation"], [/\b(matrix|matrices)\b/, "Mathematics", "Matrices"], [/\b(ap|gp|ap gp|arithmetic progression|geometric progression|progressions?|sequences?)\b/, "Mathematics", "Arithmetic"], [/\b(coordinate( geometry)?|section formula|mid ?point formula|equation of a line|slope|reflection)\b/, "Mathematics", "Coordinate"], [/\b(similar triangles|similarity|bpt)\b/, "Mathematics", "Similarity"], [/\b(locus|loci)\b/, "Mathematics", "Loci"], [/\b(circles?|tangents?|cyclic( quadrilaterals?)?|chords?)\b/, "Mathematics", "Circles"], [/\b(constructions?)\b/, "Mathematics", "Constructions"], [/\b(cylinders?|cones?|spheres?|hemispheres?|mensuration|surface area)\b/, "Mathematics", "Mensuration"], [/\b(trig|trigo|trignometry|heights and distances|trigonometric identities)\b/, "Mathematics", "Trigonometry"], [/\b(stats|mean median|median|histograms?|ogives?|mode)\b/, "Mathematics", "Statistics"], [/\b(probability|dice)\b/, "Mathematics", "Probability"],
    [/\b(essays?|composition)\b/, "English Language", "Essay"], [/\b(comprehension)\b/, "English Language", "Reading"], [/\b(loops?|for loop|while loop)\b/, "Computer Applications", "Iterative"], [/\b(strings?)\b/, "Computer Applications", "String"], [/\b(arrays?)\b/, "Computer Applications", "Arrays"], [/\b(constructors?)\b/, "Computer Applications", "Constructors"], [/\b(1857|revolt|sepoy)\b/, "History & Civics", "History: The First War"], [/\b(gandhi)\b/, "History & Civics", "History: Mahatma"], [/\b(parliament|lok sabha|rajya sabha)\b/, "History & Civics", "Civics: The Union Leg"], [/\b(supreme court|judiciary|high court)\b/, "History & Civics", "Civics: The Jud"], [/\b(president|prime minister|cabinet)\b/, "History & Civics", "Civics: The Union Exec"], [/\b(topo ?sheets?|toposheet|survey map)\b/, "Geography", "Topographical"]];
  /* words in chapter names that are too ordinary to point at a chapter on their own */
  var DULL = {}; "physics chemistry biology mathematics english hindi history study compounds light plane surfaces through first second third world national movement india indian public chemical system systems water resources elementary theory concept objects methods meaning functions types introduction revision class classes input library markets basics power music energy work structure sense organs plants human geometry equations deposit linear phase union growth major agencies civics history drama prose poetry geography natural mineral manufacturing industries waste management study map values data mathematical market money central banks role government business organisations trees girl last lesson great when with formal informal writing reading tenses verb forms sentences speech voice direct active passive notice email letter independence partition".split(" ").forEach(function (w) { DULL[w] = 1; });

  function tidy(s) { return String(s).toLowerCase().replace(/[‘’`]/g, "'").replace(/&/g, " and ").replace(/([a-z])-(?=[a-z])/g, "$1 ").replace(/[^a-z0-9%./:' ]+/g, " ").replace(/\.(?!\d)/g, " ").replace(/\s+/g, " ").trim(); }
  /* how many letters are wrong, counting two swapped letters as one mistake */
  function off(a, b) {
    var d = [], i, j; for (i = 0; i <= a.length; i++) { d[i] = [i]; } for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
    return d[a.length][b.length];
  }
  function words() {
    if (vocab) return vocab; vocab = {}; KEY.forEach(function (w) { vocab[w] = 1; });
    CHX.forEach(function (x) { String(x[0]).replace(/\\b|\\w|[a-z]\?/g, " ").split(/[^a-z]+/).filter(function (w) { return w.length > 5; }).forEach(function (w) { vocab[w] = 1; }); });
    return vocab;
  }
  function learn(ch) { var v = words(), s; for (s in ch) ch[s].forEach(function (c) { tidy(c).split(" ").forEach(function (w) { if (w.length > 4 && !DULL[w]) v[w] = 1; }); }); }
  function spell(w) {
    if (w.length < 5 || !/^[a-z]+$/.test(w) || plain[w]) return w; var v = words(); if (v[w]) return w;
    var best = "", d = w.length > 7 ? 3 : 2, x, k; for (k in v) { if (k[0] != w[0] && !(k[1] == w[0] && k[0] == w[1])) continue; if (Math.abs(k.length - w.length) > 2 || k.length < 5) continue; x = off(w, k); if (x < d) { d = x; best = k; } }
    return best || w;
  }
  /* the text in plain English words */
  function norm(text) {
    var s = tidy(text).replace(/\bi'?m\b/g, "i am").replace(/\b(what|when|where|how|who|it|that)'?s\b/g, "$1 is").replace(/\bdon'?t\b/g, "do not").replace(/\bcan'?t\b/g, "can not").replace(/\bcannot\b/g, "can not").replace(/\b(\w+)n't\b/g, "$1 not").replace(/\bi'?ve\b/g, "i have").replace(/'/g, "").replace(/(\d)\s*(?=[a-z])(?!(?:st|nd|rd|th)\b)/g, "$1 ").replace(/\b(ho gaya|ho gya|ho gyi|ho gayi)\b/g, "finished").replace(/\b(am|is|are|very|so|i) week (in|at)\b/g, "$1 weak $2").replace(/\b(mere|kitne|kitna) numbers?\b/g, "$1 marks").replace(/\b(\d+) numbers? (ka|ke|ki|aaye|mile|aye)\b/g, "$1 marks $2").replace(/\bidk\b/g, "i do not know").replace(/\btime table\b/g, "timetable").replace(/\bdate sheet\b/g, "timetable");
    return s.split(" ").map(function (w) { if (HM.hasOwnProperty(w)) return HM[w]; var p = spell(w); return HM.hasOwnProperty(p) ? HM[p] : p; }).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }

  function findSubs(n) { var out = [], s = n; SUBX.forEach(function (x) { if (x[0].test(s)) { x[1].forEach(function (y) { if (out.indexOf(y) < 0) out.push(y); }); s = s.replace(new RegExp(x[0].source, "g"), " "); } }); return out; }
  function findChs(n, raw, C, subs) {
    var hit = {}, put = function (s, c, v) { var k = s + "|" + c; if (!(hit[k] >= v)) hit[k] = v; }, s, both = " " + n + " | " + raw + " ";
    for (s in C.ch) C.ch[s].forEach(function (c) {
      var t = tidy(c), short = t.replace(/^(study of compounds|civics|history|drama|prose|poetry|grammar) /, ""); if (!t) return;
      if (t.length > 2 && both.indexOf(" " + t + " ") >= 0) return put(s, c, 20 + t.length); if (short != t && short.length > 4 && both.indexOf(" " + short + " ") >= 0) return put(s, c, 18 + short.length);
      var W = t.split(" ").filter(function (w) { return w.length > 3 && !DULL[w]; }), m = W.filter(function (w) { return both.indexOf(" " + w + " ") >= 0 || (w.length > 5 && w.slice(-1) == "s" && both.indexOf(" " + w.slice(0, -1) + " ") >= 0); }).length; if (m) put(s, c, 5 + m + m / W.length);
    });
    CHX.forEach(function (x) { if (!x[0].test(both)) return; var v = 6 + (both.match(x[0])[0].length > 8 ? 2 : 0) - (x.length > 3 ? .5 : 0); (C.ch[x[1]] || []).forEach(function (c) { x.slice(2).forEach(function (p) { if (c.indexOf(p) == 0) put(x[1], c, v); }); }); });
    var L = Object.keys(hit).map(function (k) { var i = k.indexOf("|"); return { s: k.slice(0, i), c: k.slice(i + 1), v: hit[k] }; });
    if (subs.length) { var F = L.filter(function (x) { return subs.indexOf(x.s) >= 0; }); if (F.length) L = F; else if (L.length && Math.max.apply(0, L.map(function (x) { return x.v; })) < 18) L = []; }
    var mine = L.filter(function (x) { return C.subs.indexOf(x.s) >= 0; }); if (mine.length) L = mine; if (!L.length) return [];
    var top = Math.max.apply(0, L.map(function (x) { return x.v; })), sub = L.filter(function (x) { return x.v == top; })[0].s;
    return L.filter(function (x) { return x.v > top - .4 && x.s == sub; }).slice(0, 3);
  }
  /* two or more chapters named in one request: "a paper on force and sound" */
  function manyChs(raw, C, subs, one) {
    var out = one.slice(); raw.split(/\band\b|,|\baur\b|\+/).forEach(function (p) { if (tidy(p)) findChs(norm(p), tidy(p), C, subs).forEach(function (x) { if (!out.some(function (o) { return o.c == x.c; }) && (!out.length || out[0].s == x.s)) out.push(x); }); }); return out.slice(0, 4);
  }
  function findMins(n) {
    var m, t = 0; if (/\bhalf (an |a )?hour\b/.test(n)) return 30; if (/\b(one|1) and (a )?half hour\b/.test(n)) return 90; if (/\bhour and (a )?half\b/.test(n)) return 90;
    if ((m = n.match(/\b(\d+(?:\.\d+)?|an|a|one|two|three|four|five) hour\b/))) t += ({ an: 1, a: 1, one: 1, two: 2, three: 3, four: 4, five: 5 }[m[1]] || +m[1]) * 60; if ((m = n.match(/\b(\d+) minutes\b/))) t += +m[1];
    return t > 0 && t <= 900 ? Math.round(t) : 0;
  }
  /* "62 in physics", "physics 45/80", "62 in physics and 70 in chem" */
  function findScores(n, C) {
    var out = [], parts = n.replace(/(\d) (?=[a-z]+ \d)(?!(out|of|marks|in|and)\b)/g, "$1 and ").split(/\band\b|,|;/), last = []; parts.forEach(function (p) {
      var s = findSubs(p), m = p.match(/\b(\d{1,3}(?:\.\d+)?)\s*(?:\/|out of|of)\s*(\d{2,3})\b/) || p.match(/\b(\d{1,3}(?:\.\d+)?)\b(?!\s*(?:minutes|hour|days|questions|paper))/); if (!m) { if (s.length) last = s; return; } if (!s.length && last.length) s = last; last = [];
      var of = +m[2] || 100, v = +m[1]; if (v > of || of > 200) return; out.push({ s: s.length == 1 ? s[0] : "", subs: s, v: v, of: of, p: Math.round(v / of * 200) / 2 });
    }); return out;
  }

  /* someone in trouble. Checked before anything else, on the student's own words and on the plain-English version */
  var HARM = /\b(kill(ing)?|hurt(ing)?|harm(ing)?|cut(ting)?|end(ing)?) (my ?self|my life|it all)\b|\bkill me\b|\bsuicid(e|al)\b|\bself ?harm|\b(want|wanna|wish|wish i could|going|gonna|ready|will|might|should|could|rather) (to )?(just )?(die|kms|be dead|disappear|end it)\b|^kms$|\bnever wake up\b|\b(any|no|the|a|what is the|whats the) (point|reason|use|purpose|meaning) (in|of|to) (my )?(living|live|life|being alive)\b|\b(tired|sick|done) (of|with) (my )?(life|living|everything|being alive)\b|\b(life|zindagi|jindagi) (ko )?(khatam|khtm)\b|\bfeel(ing)? like (dying|ending it|killing|jumping)|\bwant (everything|it all|it|this) to (end|be over)\b|\bcutting my ?self\b|\bi('?m| am| was)? (better off|wish i (was|were)) dead\b|\bbetter off dead\b|\bend my life\b|\btake my (own )?life\b|\b(do not|dont|don't|no reason to|not) (want to )?(live|be alive|exist)( any ?more)?$|\b(do not|dont|don't) want to (live|be alive|exist|wake up)\b|\bno (reason|point) (to|in) liv(e|ing)\b|\b(marna|mar jana|mar jau|mar jaun|marne|mrna) (chahta|chahti|chahiye|hai|ka|ka mann)\b|\bmar ?ja+(u|un|na|ne|unga|ungi|au|aun|o)\b|\bkhud ?kh?ushi\b|\baatma ?hatya\b|\bjeena nahi\b|\bzinda (nahi|nhi)\b|\b(nahi|nhi) (jeena|zinda)\b|\b(life|everything) (has no (meaning|point)|(is|feels) (pointless|meaningless|over|useless))\b|\bjeene ka (mann|man) nahi\b|\bnahi jeena\b|\bzindagi (khatam|se (thak|pareshan|tang))|\b(thak|tang) (gaya|gayi|aa gaya|aa gayi) (hu |hoon |hun )?(zindagi|life) se\b|\b(life|living) (is|isn't|isnt) (not )?worth (it|living)|\bnot worth living\b|\bwish i (was|were|had) never (been )?born\b|\b(want to|wanna) end (everything|this life)\b|\bkhud ?ko (maar|khatam|nuksan|hurt|kat)|\b(feel like|want|wish|reason) (to )?(living|live)$|\bbetter (off )?without me\b|\b(took|taken|take|eat|ate) (\w+ )?(pills|poison|sleeping tablets)\b|\boverdos(e|ed|ing)\b|\bi( have| am|'ve|'m)? (been |started )?cutting( again| my ?self| my (arm|wrist|hand)s?)?$|\b(jump|jumping) (off|from) (the|a|my) (roof|building|balcony|terrace|bridge|floor)\b|\bhang my ?self\b|\bslit my\b|\bapne aap ko (khatam|maar|nuksan)\b/;
  var COPE = /\b(can ?not|can'?t|cant|cudnt|unable to) (cope|go on|breathe|stop crying|do (this|it) any ?more|(?:take|handle|bear|stand|deal with) (?:(?:it|this|that)(?! (?:chapter|sum|question|topic|subject|paper|one|type|formula|equation|problem|test|theorem))|(?:the |this |so much |all this )?(?:pressure|stress|tension|pain)|everything|life|any ?more))\b|\bnot able to cope\b|\b(can ?not|can'?t|cant) face (my|them|anyone|anybody|it|this|life)\b|\bparents will kill me\b|\bsab (kuch )?khatam (kar|karna|karne|ho)\b(?!.*\b(syllabus|chapters?|revision|portion|padhai)\b)|\b(hate|give up on) (my ?self|my life|life)\b|\bi (am|feel|m|'m)?\s?(so |very |really |too |completely )*(hopeless|worthless|depressed|suicidal|useless|broken|alone and scared)\b|\bdepress(ed|ion)\b|\bpanic attacks?\b|\banxiety\b|\b(having|had) a breakdown\b|\b(cry|crying|cried|cries) (every|all|at) (night|day|the time)|\bkeep (on )?crying\b|\b(want to|wanna|feel like) cry(ing)?\b|\bbreaking down\b|\bfalling apart\b|\b(losing|lost|no) (all )?(my )?hope\b|\bi (feel|am|'m|m) (so |very |really |too |all |completely )*(alone|lonely|empty|numb|unloved)\b|\bbull(y|ies|ied) me\b|\b(nobody|no ?one) (cares|loves|likes|understands|wants) ?(about )?(me)?$|\b(so|too|very|really|extremely|super) (stressed|stress|anxious|overwhelmed)\b|\b(am|m|'m|feel|feeling) (stressed|anxious|overwhelmed)\b|\bstressed out\b|\bbahut (stress|akel[ai])\b|\bakel[ai] (hu|hoon|hun|feel|mehsoos)\b|\b(mujhse|mere se) (ab )?(nahi|nhi) (ho|hoga|hota|ho raha)\b(?! .*\b(sum|question|chapter)\b)|\b(i|want to|wanna) give up( on (everything|life|my ?self|it all))?$|\bi( am|'m|m)? (feel like )?a (failure|burden|loser|disappointment)\b|\b(like|just|about to) giv(e|ing) up$|\b(nahi|nhi) (hota|hoga|ho raha|ho rahi) (ab )?mujhse\b|\b(no ?one|nobody) to talk\b|\bgoing (crazy|mad|insane)\b|\b(is|are|keeps?|was) (hurting|hitting|beating|touching|abusing|threatening) me\b|\b(scared|afraid) (to go|of going) home\b|\brun(ning)? away from (home|everything)\b|\bgive up on (everything|life|my ?self)\b|\b(hit|hits|beat|beats|hurts|abuse|abuses|touches|threatens) me\b|\bbeing (abused|bullied)\b|\b(bullied|bullying|abused) me\b|\bget(ting)? bullied\b/;
  var BOOK = /\b(brutus|cassius|caesar|portia|antony|character|scene|act (i+v?|v|\d)|poem|story|novel|author|poet|in the play|essay|cell|cells|bacteria|germs|poison|ozone|farmers?|economy|gene|insects?)\b/;
  function care(raw, n) {
    var t = raw.replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " "), me = /\b(i|me|my|myself|i'm|im|mujhe|main|mai|mera)\b/.test(t); if (!me && BOOK.test(t)) return 0; if (BOOK.test(t) && !/\b(i want|i wanna|i will|i feel|i am going to|kill myself|hurt myself|end my life|my life|mujhe)\b/.test(t)) return 0;
    return HARM.test(t) || HARM.test(n) ? 2 : COPE.test(t) || COPE.test(n) ? 1 : 0;
  }

  /* the tools, the words that point at them, and how to use each one */
  var TOOLS = {
    bf: { r: /\bbest (of )?(5|five)\b|\bbo ?5\b|\b(my|overall|total|icse|board|calculate|work out) (\w+ )?percentage\b|\bpercentage\b/, h: ["Type your marks out of 100 for each subject.", "Your ICSE percentage appears below."] },
    ml: { r: /\b(lose|losing|loose|loosing|lost|cut|deduct\w*)\b.*\bmarks\b|\bmarks\b.*\b(lose|losing|lost|cut|kat|deduct\w*)\b|\bmark ?leaks?\b|\bleak tracker\b|\b(my|repeat\w*|same) (\w+ )?mistake\b|\bi (keep|always) (\w+ )?(making|make|doing|do) (\w+ )?mistake\b/, h: ["After a test, choose the subject, the chapter and the marks you lost.", "Choose why you lost them and tap Add this mistake.", "The mistakes that keep repeating show at the top."] },
    nb: { r: /\bnight before\b|\bbefore the exam sheet\b|\b(revision|summary|exam|last minutes?|one page|print\w*) (sheet|page)\b|\blast minutes? (revision|tips?|help|prep\w*)\b/, h: ["Pick the paper.", "Print the page, or read it on your screen."] },
    tc: { r: /\btrap ?cards?\b|\bexaminers? (report|say|said|comment|find|see)\w*\b|\bcommon (\w+ )?(mistake|errors?)\b|\b(mistake|errors?)\b.*\b(students?|people|others|everyone|examiners?|toppers?)\b|\b(students?|people|examiners?|everyone)\b.*\b(mistake|errors?)\b/, h: ["Pick a subject, then a chapter.", "Each card says what goes wrong and what to do instead.", "Try the quick check, then see the answer."] },
    ex: { r: /\btimed (exam|paper|mock|test)\b|\bexam (mode|hall|simulat\w*|timer)\b|\b(mock|paper|exam|test) with (a )?(timer|clock|time)\b|\breal exam\b/, h: ["Pick Physics, Chemistry or Mathematics in Practice and tap Timed exam.", "You get time to read, then the clock starts. Write your answers on paper.", "When it ends, mark your paper with the answers."] },
    os: { r: /\b(on|in) ?(the |my )?screen\b|\bonline (test|quiz|exam|paper)\b/, h: ["Make a paper in Practice and press Answer on screen.", "Choices are marked for you. For the rest, see the answer and enter your marks.", "Lost marks are added to Where I lose marks. You can undo that."] },
    fm: { r: /\b(letter|notice|email|e mail|application)\b/, h: ["Pick letter, notice or email.", "Paste your writing and tap Check the format."] },
    a: { r: /\banswer key\b|\b(answer|solutions?|solve|solved)\b.*\b(questions? )?paper\b|\bpaper\b.*\b(answer|solutions?|solve|solved)\b|\bsolve\b.*\bquestions paper\b|\bmodel answer\b/, h: ["Add a photo or PDF of the question paper.", "Tap Get the answers. This one needs a free AI key."] },
    ck: { r: /\b(check|correct|evaluate|grade|mark)\b.*\b(my )?(answer|solution|work|writing|essay|composition)\b|\banswer (check\w*)\b/, h: ["Type the question and your answer, or add a photo.", "Tap Check my answer. This one needs a free AI key."] },
    lk: { r: /\bhow many marks (did i )?(got|get|have)\b|\b(my )?(test|mock|school|exam|pre ?board)s? marks\b|\b(see|show|view|find) (my |all )?marks\b|\bmock records?\b|\b(save|add|enter|store|keep|record|note) (\w+ ){0,2}marks\b|\bmarks (save|add|enter|store)\b|\bmarks (record|sheet)\b|\breport card\b/, h: ["Type the name of a test and tap Add test.", "Fill in your marks for each subject."] },
    ia: { r: /\bprojects?\b|\bpracticals?\b|\binternal assessment\b|\bpractical file\b|\bviva\b|\bassignments?\b/, h: ["Each subject has a short list. Tick what you have finished.", "Add a date to an item to see it at the top."] },
    timer: { r: /\btimer\b|\bpomodoro\b|\bstopwatch\b|\bfocus (mode|time|session)\b/, h: ["Tap Start and study until it rings.", "Then take a 5-minute break."] },
    ch: { r: /\bboss\b|\b(daily |class )?challenge\b/, h: ["Pick today’s subject and start the paper.", "Write your answers, then check them."] },
    list: { r: /\bcheck ?list\b|\bsyllabus\b|\bchapter list\b|\btick (off )?(a |my )?chapter\b/, h: ["Open a subject to see its chapters.", "Tick each part of a chapter as you finish it.", "Tap Rate to mark a chapter weak, okay or strong."] },
    plan: { r: /\bplanner\b|\bstudy plan\b|\bmy plan\b|\bto ?do list\b|\bmy tasks?\b|\badd (a )?task\b/, h: ["Tap Plan my day. It picks chapters from your checklist.", "Tap a task to start it, and tick it when you finish.", "Tap another day to plan ahead."] },
    q: { r: /\bpractice (page|tool|section|work)\b|\bhow (do |can |should )?(i )?(make|create|get|generate) (a |my )?(practice )?(paper|test)\b|\bmodel papers?\b|\bsample papers?\b/, h: ["Pick a subject, and chapters if you want.", "Tap Make my paper.", "Write your answers, then tap Show the answers."] },
    acc: { r: /\bback ?up\b|\b(save|keep|lost) (my |all )?(my )?(data|work|progress)\b|\bexport\b|\bimport\b|\bmy account\b|\baccount settings\b|\bchange (my )?(email|password)\b|\bpassword\b/, h: ["Tap Save a backup to keep a copy of your work.", "Tap Open a backup to bring it back."] },
    theme: { r: /\bthemes?\b|\bcolou?rs?\b|\b(dark|light|night) mode\b|\bback ?ground\b/, h: ["Pick a colour and a background you like."] },
    subj: { r: /\b(my|change|add|remove|choose|select|drop|edit) (\w+ )?subjects?\b|\bsubjects i (take|have)\b/, h: ["Tick the subjects you take.", "Tap Save."] },
    share: { r: /\bshare (icse pro|this (site|website|app))\b|\bsend (\w+ )?(site|website|app)\b|\b(tell|invite) (my |a )?(friend|class|classmates)\b/, h: ["Send the link to a friend."] }
  };
  var ORDER = ["bf", "nb", "tc", "ml", "ex", "os", "fm", "a", "ck", "lk", "ia", "timer", "ch", "list", "plan", "q", "acc", "theme", "subj", "share"];
  function tool(n) { for (var i = 0; i < ORDER.length; i++) if (TOOLS[ORDER[i]].r.test(n)) return ORDER[i]; return ""; }

  /* C: {subs: the student's subjects, ch: {subject: [chapters]}} */
  function read(text, C) {
    learn(C.ch || {}); var raw = tidy(String(text || "").slice(0, 600)), n = norm(raw), r = { id: "none", n: n }, has = function (x) { return x.test(n); }, m; if (!n) { r.id = raw ? "unsure" : "empty"; return r; }
    if ((r.level = care(raw, n))) { r.id = "care"; return r; }
    var subs = r.subs = findSubs(n), chs = r.chs = findChs(n, raw, C, subs), mins = r.mins = findMins(n), W = n.split(" "), t = tool(n), PAPER = /\b(pyqs?|previous years?|paper|test|quiz|mock|practice|worksheet|sums|numericals?|mcqs?)\b|\bquestions\b/, MAKE = /\b(make|give|generate|create|need|want|start|get|do|take|solve|show|set|try|send|have)\b/, HOW = /\bhow\b(?! (many|much|long))|\buse\b|\bsteps\b/;
    if (chs.length && !subs.length) r.subs = [chs[0].s];
    var is = function (id) { r.id = id; return r; };
    if (has(/\b(ai|api|gemini|google)\b.*\bkey\b|\bkey\b.*\b(ai|free|gemini|google)\b/)) return is("key");
    if (has(/\b(delete|remove|erase|wipe|clear|reset)\b.*\b(account|data|everything|all|progress|marks|tasks?|history)\b/)) return is("delete");
    if (has(/\b(sign|log) ?out\b/)) { r.t = "out"; return is("tool"); }
    /* I got 62 in Physics */
    if (!has(/\b(want|need|how|target|aim|make|give|can i|will i|should|lost|lose|cut)\b/) && !mins && (has(/\b(got|scored|score|secured|obtained|received|came)\b/) || /^(\d+(\.\d+)?( ?\/ ?\d+)?( marks)? in|[a-z ]+ \d+ ?\/ ?\d+$)/.test(n) || (has(/\bmarks\b/) && subs.length && !has(PAPER)) || (subs.length && !chs.length && /^[a-z ]+ \d+( ?\/ ?\d+)?( (and )?[a-z ]+ \d+( ?\/ ?\d+)?)*$/.test(n) && !has(PAPER) && !has(/\b(chapter|class|unit|exercise|page|lesson|part|set|section|need|want)\b/)))) { m = findScores(n, C); if (m.length && (m[0].subs.length || has(/\b(got|scored|score|secured)\b/)) && !(m.length == 1 && chs.length && has(PAPER))) { r.scores = m; return is("score"); } }
    /* I lost 3 marks in Force */
    if (has(/\b(lost|lose|cut)\b/) && (m = n.match(/\b(\d+(?:\.\d+)?) marks\b/)) && (subs.length || chs.length)) { r.lost = +m[1]; return is("leak"); }
    if (has(/\b(finished|over)\b/) && chs.length && !has(/\bnot\b/) && !has(PAPER)) return is("done");
    if (t && has(HOW) && !chs.length && (t != "bf" || !subs.length)) { r.t = t; return is("how"); }
    /* when is Chemistry? */
    if (!has(/\b(make|plan|create|prepare)\b/) && (has(/\b(when|date|dates|countdown)\b/) && (subs.length || has(/\b(exam|paper|test|boards?|next|start|timetable)\b/)) || has(/\b(how many|how much) (days|time|weeks|months|day)\b/) || has(/\bdays? (left|to go|until|till|more)\b/) || has(/\btime left\b/) || has(/\b(next|first|last|coming|upcoming) (exam|paper|board)\b/) || (has(/\b(exam|paper)\b/) && has(/\btimetable\b|\bschedule\b|\bwhat time\b|\bhow long\b|\btiming\b/)) || (has(/\btimetable\b/) && !has(/\bstudy\b/)) || has(/\b(which|what) (day|date)\b/) && (subs.length || has(/\bexam|paper\b/)) || has(/\bwhich (exam|paper) (is )?(next|first|today|tomorrow)\b|\b(today|tomorrow) (is )?(which|what) (exam|paper)\b|\b(exam|paper) (is )?(today|tomorrow)$/) || (has(/\bboards?\b/) && has(/\bstart\b/)))) { r.long = has(/\bhow long\b|\bduration\b/); r.last = has(/\blast (exam|paper)\b/); return is("date"); }
    if (t && !["bf", "ck", "q", "plan", "lk"].includes(t) && !(t == "fm" && has(/\b(paper|test|questions)\b/) && has(/\b(make|give)\b/)) && !(t == "ia" && has(/\bnumericals?\b/)) && !(chs.length && ["ch", "a"].includes(t)) && !(t == "list" && has(/\b(paper|test|quiz|mock)\b/)) && !(t == "subj" && has(/\bweak\b/)) && !(t == "ml" && has(/\bwhat|which\b/) && has(/\bstudy\b/)) && !(["theme", "ia"].includes(t) && isDoubt(n)) && !(t == "a" && subs.length + chs.length && !has(/\b(this|my|answer|solutions?|solved|key)\b/))) { r.t = t; return is("tool"); }
    if (t == "ck" || t == "lk") { r.t = t; return is("tool"); }
    if (t == "bf" && (!subs.length || W.length < 5 || has(/\bmy (\w+ )?percentage\b/)) && !chs.length) { r.t = t; return is("tool"); }
    /* I am tired today */
    if (has(/\btired\b|\b(no|not) (in )?(the )?(energy|mood)\b|\blazy\b|\bnot feel(ing)? like\b/)) { r.mins = mins || 15; r.tired = 1; return is("study"); }
    if (has(/\b(plan|schedule|routine|timetable)\b/) && !has(/^(what|why) is\b/) && !chs.length) { r.week = has(/\bweek\b/); r.t = "plan"; if (has(HOW) && t == "plan") return is("how"); if (t == "plan" && !has(/\b(make|create|give|need|generate|today|tomorrow|week|day)\b/)) return is("tool"); return is("plan"); }
    if (t == "plan") { r.t = t; return is("tool"); }
    /* make a 20 mark test on Force */
    if (has(PAPER) && (has(MAKE) || chs.length || subs.length || has(/\bfull\b|\bsection\b|\bmock\b/) || W.length < 4) && !(isDoubt(n) && !has(/\b(make|give|generate|create|need|practice)\b|\b(solve|do|attempt) (\w+ ){0,3}(paper|test|mock)\b/))) {
      m = n.match(/\b(\d{1,3}) marks\b/); r.marks = m ? +m[1] : 0; m = n.match(/\b(\d{1,2}) (?:\w+ ){0,2}(?:questions|sums|mcqs?|numericals?)\b/); if (!r.marks && m) r.count = +m[1];
      r.level = has(/\bhard\b|\bchallenging\b/) ? 2 : has(/\beasy\b|\bsimple\b/) ? 0 : -1; r.mock = has(/\bmock\b|\bfull (paper|syllabus|length|test)\b|\bsection\b|\b(whole|complete) paper\b/) ? (/\bsection a\b/.test(n) ? "a" : /\bsection b\b/.test(n) ? "b" : "f") : ""; if (chs.length) { r.chs = manyChs(raw, C, subs, chs); r.mock = ""; } if (r.mock && /\bfull syllabus\b/.test(n) && r.marks) r.mock = "";
      return is("paper");
    }
    if (has(/\bpractice\b/) && (chs.length || subs.length || W.length < 3)) return is("paper");
    /* I am weak in Trigonometry */
    if (has(/\bweak\b|\b(bad|poor|terrible) (at|in|with)\b|\bis (so |very |too |really )*(hard|bad|weak|confusing)\b|\b(do )?(can )?not (understand|get|come|know|do|solve|good at|able (to )?(do|understand|solve)|remember)\b|\bremember not\b|\b(keep forgetting|always forget|forget everything)\b|\bvery problem\b|\bstruggl\w*\b|\b(keep|always) (\w+ )?(getting|get|making|doing) .*\b(wrong|mistake)\b|\bconfus\w*\b|\bstuck (on|in|with)\b|\bproblems? (in|with)\b|\bscared of\b|\bhate\b|\bhard for me\b/) || (has(/\b(hard|bad)\b/) && chs.length && !has(/\bwhat|which|why|how\b/))) { if (chs.length || subs.length) { if (chs.length > 1) r.chs = manyChs(raw, C, subs, chs); return is("weak"); } if (has(/\bweak\b/) && !isDoubt(n)) return is("weakwhich"); }
    if (has(/\b(worried|worry|worrying|nervous|scared|afraid|tense|panicking|fear|dar|darr)\b/) && !isStrict(n) || /\btension\b/.test(n) && !/\bsurface\b/.test(n) && !isDoubt(n)) return is("worry");
    if (has(/\bwhich\b.*\bweak\b|\bweak chapter\b|\bmy weak\b|\bweakness\b/)) return is("weakwhich");
    /* what should I study? */
    if ((has(/\b(what|which|where|suggest|recommend|tell)\b/) && has(/\b(study|read|revise|learn|start|begin|do (now|today|tomorrow|first|next)|should i do|to do|cover)\b/) && !(isDoubt(n) && chs.length)) || (mins && !chs.length && !isDoubt(n)) || has(/\bbored\b|\bfree (now|today)\b|\bwhat now\b|\bwhat next\b|\bstart study|\b(study (now|today|tomorrow|something|start)|something (study|revise|read)|(study|revise|read|learn) something|what (topic|chapter|subject) next|kill this (chapter|exam|subject))\b|\bwhat (i )?do$|\bnothing do\b|^(i )?(want to |need to |have to )?study( for (the )?exam)?$/)) { r.tom = has(/\btomorrow\b/); return is("study"); }
    if (chs.length && has(/\b(study|learn|revise|read|timer|start)\b/) && !isDoubt(n)) return is("studych");
    if (subs.length && has(/\b(get|score|want|target|aim)\b.*\b\d{2,3}\b/) && !isStrict(n)) return is("study");
    if (subs.length && !chs.length && has(/\b(study|learn|revise|prepare|start|help|improve|pass|score)\b/) && !isStrict(n)) return is("study");
    if (has(/^(thanks|thank you|thank|thx|ty|good(?! (morning|evening|afternoon))|great|nice|okay|ok|cool|bye|good night|awesome)\b/) && W.length < 5) return is("thanks");
    if (has(/^(hi|hello|hey|namaste|good morning|good evening|yo)\b/) && W.length < 4 || has(/^(help|help i|i need help|what can you do|who are you|good (morning|evening|afternoon)|what is this|how does this work|how it works|menu)$/) || has(/\bwhat (can|do) (you|this|i) do\b/) || has(/\bhow (to|do i) use (this|the) (site|website|app)\b/)) return is("help");
    if (isDoubt(n) && W.length > 1) { r.prob = isProb(raw, n); return is("doubt"); }
    if (chs.length) return is(W.length < 3 || W.every(function (w) { return (" " + tidy(chs[0].c) + " ").indexOf(" " + w + " ") >= 0; }) ? "name" : "chapter");
    if (subs.length) return is(W.length > 2 ? "subject" : "name");
    if (/\?\s*$/.test(text) && W.length > 5 && !has(/\b(this|the) (site|website|app)\b/)) { r.prob = isProb(raw, n); return is("doubt"); }
    if (SAD.test(raw) && !BOOK.test(raw) && /\b(i|me|my|im|mujhe|mai|main|mera)\b/.test(raw)) { r.level = 1; return is("care"); }
    r.near = near(n); return is("unsure");
  }
  function isStrict(n) { return /^(what|why|who) (is|are|was|were|does|do)\b|\b(explain|define|formula|meaning|prove|derive)\b/.test(n) && !/\bwhat is my\b/.test(n); }
  function isDoubt(n) { return isStrict(n) || (/^how (does|do) practice work/.test(n) ? false : /^(explain|define|derive|state|describe|prove|solve|find|calculate|evaluate|simplify|factorise|balance|differentiate|distinguish|give reasons?|draw|convert|express|name|list|write (a|an|the|about)|teach|how (does|do|is|are|can|to|did|was|were|much|many|far|fast|long)|why|who|which|is|are|does|did|what|when did|where (is|was|did)|if|a |an |the )\b/.test(n) && !/\b(should i|do i|can i|this site|this app|the app|the site)\b/.test(n) || /\bfind (them|it|the|its|his|her|x|y)\b/.test(n) || /^\w+.*\b(what|why|how)( (hota|hoti|hote|happens|works?))?$/.test(n) || /^how (find|calculate|solve|prove|draw|balance|derive|remember|convert|factorise|identify|write)\b/.test(n) || /\b(doubt|difference between|formula|definition|meaning of|(causes?|effects?|uses?|types|examples?|features|functions?|properties|importance|advantages|consequences|summary) of|law of|equation (of|for)|explain|solve this|example of|questions? about)\b/.test(n)); }
  function isProb(raw, n) { return /\b(prove|solve|factorise|factorize|find|calculate|evaluate|simplify|balance|construct|how (much|many|far|fast|long)|what (is|will be) the (value|speed|force|current|mass|volume|area|number|sum|probability|interest|total|height|length|distance|resistance|power|work))\b/.test(n) && (/\d/.test(raw) || /\b(prove|solve|balance|factori[sz]e|construct)\b/.test(n)); }

  /* a last look before saying "I am not sure": sad words about oneself get kind words, not a list of tools */
  var SAD = /\b(sad|lonely|alone|hurts?|hurting|pain|cry|crying|hopeless|pointless|useless|worthless|unhappy|miserable|upset|heartbroken|unwanted|afraid|scared|udaas|udas|dukhi|rona|jeena|jeene|marna|die|dying)\b/;
  /* nothing fits: the closest three things the site can do */
  var NEAR = [["study", "study learn revise read start homework notes prepare book tuition ready topper pass fail improve"], ["paper", "paper test practice questions quiz sums exam revision solve pyq previous year"], ["date", "date day time when exam board admit card centre hall"], ["plan", "plan task schedule day week routine time manage holiday"], ["fm", "letter write writing english essay grammar format notice"], ["lk", "marks result score grade report test school"], ["ml", "mistake wrong error careless silly marks"], ["bf", "percentage total average college stream result"], ["list", "chapter syllabus topic subject portion course"], ["acc", "account login email phone password save lost data"], ["timer", "focus concentrate distract phone clock break"]];
  function near(n) { var W = n.split(" "), L = NEAR.map(function (x, i) { var K = x[1].split(" "), v = 0; W.forEach(function (w) { if (w.length < 3) return; K.forEach(function (k) { if (k == w) v += 3; else if (w.length > 4 && k.length > 3 && (k.indexOf(w) == 0 || w.indexOf(k) == 0)) v += 2; }); }); return { k: x[0], v: v, i: i }; }).sort(function (a, b) { return b.v - a.v || a.i - b.i; }); return L.slice(0, 3).map(function (x) { return x.k; }); }

  /* ==================== Part 2: the answer and its buttons ==================== */
  var A = window.ASK = { read: read, norm: norm, steps: function (k) { return TOOLS[k].h; } }, H = function (s) { return esc(s); };
  function info() { var ch = {}; SUBS.concat(Object.keys(SYL)).forEach(function (s) { if (!ch[s]) ch[s] = SUBS.indexOf(s) >= 0 && (S.ch[s] || []).length ? S.ch[s] : (SYL[s] || "").split("|"); }); return { subs: SUBS, ch: ch }; }
  var low = function (s) { return s == "Mathematics" ? "Maths" : s; }, list = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; };
  function row(i, l, s, f, o) { return Object.assign({ i: i, l: l, s: s || "", f: f }, o || {}); }
  var MAINROW = { p: 1 }, WAIT = { p: 1, ask: 1 };

  /* ---- things a button can do ---- */
  /* Practice, filled in and waiting for "Make my paper" */
  function fill(o) {
    QS = SUBS.indexOf(o.s); QT = o.mock || "c"; QM = "q"; QD = o.level >= 0 ? o.level : 1; QSRC = o.ai ? "a" : "i"; $("qc").value = (o.chs || []).join(", "); if (o.mock) $("qc").value = ""; $("qk").value = Math.max(5, Math.min(80, Math.round((o.marks || 20) / 5) * 5)); render(); qtUI(); go("q");
    var b = [$("qgi"), $("qgo")].filter(function (e) { return e.offsetParent; })[0]; if (b) { b.focus({ preventScroll: true }); setTimeout(function () { var r = b.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 60) b.scrollIntoView({ block: "center" }); }, 60); }
  }
  function openT(k) { if (k == "ex") { var x = CM.find(function (c) { return c.l == "take a timed exam"; }); x.f(); } else if (k == "os") osAsk(); else if (k == "tc") tcGo(SUBS[QS]); else if (k == "nb") nbGo(); else if (k == "fm") ckTab("f", 1); else if (k == "ck") ckTab("a", 1); else if (k == "theme") window.theme(); else if (k == "subj") subjDlg(); else if (k == "share") shareSite(); else if (k == "out") signOut(); else if (k == "tt") { go("home"); $("ttd").open = true; setTimeout(function () { $("ttc").scrollIntoView({ behavior: "smooth" }); }, 60); } else go(k); }
  var TN = { nb: "Night-before sheet", tc: "Common mistakes", ex: "Timed exam", os: "Answer on screen", fm: "Check a letter, notice or email", theme: "Colours and background", subj: "My subjects", share: "Share ICSE Pro", out: "Sign out" }, TI = { nb: "print", tc: "alert", ex: "clock", os: "check", home: "book", list: "check", plan: "cal", q: "flask", ck: "check", a: "file", lk: "book", ml: "trend", ia: "flask", bf: "target", timer: "clock", ch: "flame", acc: "device", fm: "mail", theme: "look", subj: "book", share: "share", out: "exit", more: "grid", adm: "user" };
  function tname(k) { return TN[k] || pgN(k); }
  function tline(k) { var m = MORE.find(function (x) { return x[0] == k; }); return m ? m[2] : { nb: "One page to read the evening before a paper", tc: "What examiners said students get wrong", ex: "A full mock with the real exam times", os: "Answer a paper here and see your marks", fm: "See what is missing or wrong in the format", list: "Every chapter, and what you have finished", plan: "What to study each day", q: "Make a practice paper with answers", acc: "Save a copy of your work", theme: "Change how the site looks", subj: "Choose the subjects you take", share: "Send the link to a friend", out: "Leave your account on this device" }[k] || ""; }
  function trow(k, o) { return row(TI[k] || "right", k == "out" ? tname(k) : "Open " + tname(k), tline(k), function () { openT(k); }, o); }
  function prow(s, chs, o, r) { r = r || {}; var one = chs.map(function (x) { return x.c || x; }); return row("flask", (o && o.l) || "Practise " + (one.length ? list(one) : low(s)), "A paper with answers", function () { fill({ s: s, chs: one, marks: r.marks || (one.length == 1 ? 10 : 20), level: r.level, mock: r.mock }); }, o); }
  function srow(s, c, m, o) { m = m || 25; return row("play", (o && o.l) || "Study " + c + " for " + m + " minutes", "Starts the study timer", function () { studyCh(s, c, m); }, o); }
  function openCh(s, c) { return row("check", "See " + (c || low(s)) + " in my checklist", "", function () { if (window.chap) window.chap(SUBS.indexOf(s), c || ""); else go("list"); }); }
  function dd(d) { return Math.round((pd(d) - pd(today())) / 864e5); }
  function away(n) { return n == 0 ? "today" : n == 1 ? "tomorrow" : "in " + n + " days"; }
  var mine = function (s) { return SUBS.indexOf(s) >= 0; }, canDo = function (s, c) { return mine(s) && (c ? noAI(s, c) : instHas(s)); };

  /* ---- what each kind of request answers. Gives {t: text, r: buttons} ---- */
  function nrow(s, o) { return row("print", "Night-before sheet for " + low(s), "One page to read the evening before", function () { nbGo(s); }, o); }
  function crow(s, c, o) { return row("alert", "See common mistakes in " + (c || low(s)), "What examiners said students get wrong", function () { tcGo(s, c); }, o); }
  var DO = {
    care: function (r) { return { care: 1, t: (r.level > 1 ? "<b>I am really glad you told me.</b> You matter, and you do not have to face this alone." : "<b>That sounds really hard.</b> Many students feel this way, and it does get better with help.") + "<br><br>Please talk to someone you trust now: a parent, a teacher, a relative or a friend.<br><br>You can also call <b>Tele-MANAS on 14416</b>. It is free, open 24 hours, and you can choose your language." + (r.level > 1 ? "<br><br>If you are in danger right now, call 112." : ""), html: '<a class="akp" href="tel:14416" data-ic="user">Call 14416</a>', r: [] }; },
    worry: function () { var x = nextUp(); return { t: "<b>It is normal to feel nervous before exams.</b> Starting with something small often helps." + (x.c ? " Try 15 minutes of " + H(x.c) + "." : "") + "<br><br>If it feels like too much, talk to someone you trust, or call Tele-MANAS on <a href=\"tel:14416\">14416</a>. It is free, day and night.", r: [x.c ? srow(x.s, x.c, 15, { p: 1, l: "Start 15 minutes" }) : row(x.i || "cal", x.b || "Open my planner", "", x.f || function () { go("plan"); }, MAINROW)] }; },
    key: function () { return { t: "The key is a free pass from Google for the AI tools. It is optional.", r: [row("key", "Get a free AI key", "Takes about 2 minutes", keyOpen, MAINROW)] }; },
    delete: function () { return { t: "I can’t delete anything for you. You can do it yourself on your account page.", r: [trow("acc", MAINROW)] }; },
    score: function (r) {
      var ok = r.scores.filter(function (x) { return x.s && mine(x.s); }), out = r.scores.filter(function (x) { return x.s && !mine(x.s); })[0];
      if (!ok.length) return out ? { t: H(out.s) + " is not in your subjects yet.", r: [trow("subj", MAINROW)] } : { t: "Which subject is that for?", r: (r.scores[0].subs.filter(mine).length ? r.scores[0].subs.filter(mine) : SUBS).slice(0, 13).map(function (s) { return row("book", s, "", null, { say: "I got " + r.scores[0].v + "/" + r.scores[0].of + " in " + s }); }) };
      var d = "Test on " + pFmt(today()).replace(/^\w+ /, ""), txt = ok.map(function (x) { return x.p + " in " + low(x.s); });
      return { t: (ok.some(function (x) { return x.of != 100; }) ? ok.filter(function (x) { return x.of != 100; }).map(function (x) { return x.v + " out of " + x.of + " is " + x.p + " out of 100."; }).join(" ") + " " : "") + "Save " + H(list(txt)) + " in My test marks?", r: [row("book", "Save " + (ok.length > 1 ? "these marks" : "this mark"), "As “" + d + "”. You can change the name later.", function (U) { saveMarks(U, ok, d); }, { p: 1, ask: 1, stay: 1 }), trow("lk")] };
    },
    leak: function (r) { var s = r.subs.filter(mine)[0], c = (r.chs[0] || {}).c || ""; if (!s) return DO.tool({ t: "ml" }); return { t: "Add it to Where I lose marks, so you can see what keeps repeating.", r: [row("trend", "Fill it in for me", r.lost + " marks, " + s + (c ? ", " + c : "") + ". You choose the reason, then add it.", function () { go("ml"); $("lks").value = s; lkS(); $("lkc").value = c; $("lkm").value = r.lost; $("lkr").focus(); }, MAINROW)] }; },
    done: function (r) { var x = r.chs[0]; if (!mine(x.s)) return notMine(x.s); return { t: "Well done! Tick " + H(x.c) + " in your checklist, then test yourself.", r: [Object.assign(openCh(x.s, x.c), { p: 1, l: "Tick it in my checklist" })].concat(canDo(x.s, x.c) ? [prow(x.s, [x.c])] : []) }; },
    how: function (r) { return { t: "<b>" + H(tname(r.t)) + "</b><ol>" + TOOLS[r.t].h.map(function (x) { return "<li>" + H(x) + "</li>"; }).join("") + "</ol>", r: [trow(r.t, MAINROW)] }; },
    tool: function (r) { var x = r.chs[0], s = x ? x.s : r.subs.filter(mine)[0]; if (r.t == "tc" && s && mine(s) && TCS.indexOf(s) >= 0) return { r: [crow(s, x && x.c, { top: 1 })] }; if (r.t == "nb" && s && mine(s)) return { r: [nrow(s, { top: 1 })] }; return { r: [trow(r.t, { top: 1 })] }; },
    date: function (r) {
      var t0 = today(), at = function (s) { return S.ex[s] && mine(s) ? S.ex[s] : (TTX[s] || [""])[0]; }, all = function (L) { return L.filter(at).sort(function (a, b) { return at(a) < at(b) ? -1 : 1; }); }, tt = row("cal", "See all my exam dates", "", function () { openT("tt"); }, MAINROW), L;
      var say = function (s) { var x = TTX[s], n = dd(at(s)); return "<b>" + H(s) + "</b><br>" + ttFmt(at(s)) + (x ? ", " + ttTime(x[1]) + ". " + x[2] + " hours." : ".") + " " + (n < 0 ? "This paper is over." : "<b>" + (n == 0 ? "It is today. All the best!" : n == 1 ? "It is tomorrow." : n + " days left.") + "</b>"); };
      if (r.subs.length) { L = all(r.subs.filter(mine).length ? r.subs.filter(mine) : r.subs); if (!L.length) return { t: "There is no date for " + H(list(r.subs)) + " in the timetable here. Check cisce.org or ask your school.", r: [tt] }; return { t: L.map(say).join("<br><br>"), r: [tt].concat(L.length == 1 && dd(at(L[0])) >= 0 && instHas(L[0]) && mine(L[0]) ? [prow(L[0], [])] : []) }; }
      L = all(SUBS).filter(function (s) { return at(s) >= t0; }); if (!L.length) return { t: SUBS.some(at) ? "All your papers are over. Well done!" : "Choose your subjects first, then your exam dates show here.", r: [SUBS.some(at) ? tt : trow("subj", MAINROW)] };
      return { t: (r.last ? "Your last paper: " : "Your next paper: ") + say(L[r.last ? L.length - 1 : 0]), r: [tt] };
    },
    plan: function (r) { return { t: r.week ? "This fills the rest of this week with chapters from your checklist." : "This picks chapters for today from your checklist, your exam dates and your weak chapters.", r: [r.week ? row("cal", "Plan my week", "You can change any task after", function () { go("plan"); planWeek(); }, WAIT) : row("spark", "Plan my day", "You can change any task after", function () { go("plan"); plan(); }, WAIT), trow("plan")] }; },
    paper: function (r) {
      var many = r.chs.length ? [] : r.subs.filter(mine); if (many.length > 1) return { t: "Which subject?", r: many.map(function (x) { return row("flask", x, "", null, { say: (r.mock == "f" ? "Full mock paper in " : "Make a " + (r.marks ? r.marks + " mark " : "") + "paper in ") + x }); }) };
      var s = r.subs.filter(mine)[0], c = r.chs.map(function (x) { return x.c; }); if (!r.subs.length && !s) { s = r.mock ? "" : defSub(); if (!s) return { t: "Which subject?", r: SUBS.filter(instHas).map(function (x) { return row("flask", x, "", null, { say: "Full mock paper in " + x }); }) }; }
      if (!s) return notMine(r.subs[0]); var no = c.filter(function (x) { return !noAI(s, x); }), yes = c.filter(function (x) { return noAI(s, x); }), mk = r.marks ? Math.max(5, Math.min(80, Math.round(r.marks / 5) * 5)) : r.count ? Math.max(5, Math.min(80, Math.round(r.count * 2 / 5) * 5)) : 20;
      if (!instHas(s) || (c.length && !yes.length)) return { t: H(c.length ? list(c) : s) + " papers are written by AI, so they need a free AI key.", r: [row("flask", "Open Practice, filled in", getKey() ? "Uses your AI key" : "It shows how to get the free key", function () { fill({ s: s, chs: c, marks: mk, level: r.level, ai: 1 }); }, MAINROW)].concat(c.length ? [srow(s, c[0])] : [], instHas(s) ? [prow(s, [], { l: "Make a " + low(s) + " paper without AI" })] : []) };
      if (r.mock) return { t: "A " + ({ a: "Section A mock", b: "Section B mock", f: "full mock paper" })[r.mock] + " in " + H(s) + ".", r: [row("flask", "Open it in Practice", "Then tap Make my mock paper", function () { fill({ s: s, mock: r.mock, level: r.level }); }, MAINROW)] };
      return { t: "A " + mk + "-mark " + (r.level == 2 ? "hard " : r.level == 0 ? "easy " : "") + H(low(s)) + " paper" + (yes.length ? " on " + H(list(yes)) : " on a mix of chapters") + "." + (no.length ? " " + H(list(no)) + " needs the AI, so it is left out." : "") + (r.marks && r.marks != mk ? " Papers go up in steps of 5 marks, to 80." : ""), r: [row("flask", "Open it in Practice", "Then tap Make my paper", function () { fill({ s: s, chs: yes, marks: mk, level: r.level }); }, MAINROW)] };
    },
    weak: function (r) {
      var x = r.chs[0], s = x ? x.s : r.subs.filter(mine)[0]; if (!s || !mine(s)) return notMine(x ? x.s : r.subs[0]); if (!x) { var L = (S.ch[s] || []).slice().sort(function (a, b) { return pTough(s, b) - pTough(s, a); }).slice(0, 5); return { t: "Which part of " + H(low(s)) + "?", r: L.map(function (c) { return row("book", c, "", null, { say: "I am weak in " + c }); }).concat(instHas(s) ? [prow(s, [], { l: "Not sure. Practise all of " + low(s) })] : []) }; }
      var ok = canDo(s, x.c), was = S.conf[s + "|" + x.c] == 1;
      if (was) return { t: H(x.c) + " is already marked weak, so your plan gives it more time.", r: [ok ? prow(s, [x.c], MAINROW) : srow(s, x.c, 25, MAINROW)].concat(ok ? [srow(s, x.c)] : []) };
      return { t: "I can mark " + H(x.c) + " as weak, so your plan gives it more time.", r: [row("check", ok ? "Mark it weak and practise it" : "Mark it weak and study it", "You can change this in your checklist", function () { S.conf[s + "|" + x.c] = 1; save(); toast("Marked weak ✓"); if (ok) fill({ s: s, chs: [x.c], marks: 10 }); else { render(); studyCh(s, x.c, 25); } }, WAIT), ok ? prow(s, [x.c], { l: "Just practise it" }) : srow(s, x.c, 25, { l: "Just study it" })] };
    },
    weakwhich: function () { var W = []; SUBS.forEach(function (s) { (S.ch[s] || []).forEach(function (c) { var v = (S.conf[s + "|" + c] == 1 ? 100 : 0) + pLeak(s, c); if (v) W.push({ s: s, c: c, v: v }); }); }); W.sort(function (a, b) { return b.v - a.v; }); if (!W.length) return { t: "You have not marked any chapter weak yet. Tell me one, like “I am weak in Trigonometry”, or rate chapters in your checklist.", r: [trow("list", MAINROW)] }; return { t: "Your weakest chapters so far:", r: W.slice(0, 4).map(function (x, i) { return canDo(x.s, x.c) ? prow(x.s, [x.c], i ? {} : { p: 1 }) : srow(x.s, x.c, 25, i ? {} : { p: 1 }); }) }; },
    study: function (r) {
      if (r.tom) { var d = padd(today(), 1), L = tList(d).filter(function (t) { return !t.d; }), go1 = row("cal", L.length ? "See tomorrow’s plan" : "Open tomorrow in my planner", L.length ? L.length + (L.length == 1 ? " task" : " tasks") : "Then tap Plan this day", function () { go("plan"); PW = pWOff(d); pSel(d); }, MAINROW); if (L.length) return { t: "For tomorrow, start with <b>" + H(tTitle(L[0])) + "</b> (" + H(pName(L[0].s)) + ", " + L[0].m + " minutes).", r: [go1] }; var y = nextUp(r.subs.filter(mine)); return { t: "Nothing is planned for tomorrow yet. A good start: <b>" + H(y.h) + "</b>.", r: [go1] }; }
      var o = r.subs.filter(mine), x = nextUp(o), m = r.mins; if (r.subs.length && !o.length) return notMine(r.subs[0]);
      if (r.tired) return { t: "That is okay. Do 15 easy minutes, then rest." + (x.c ? " Just read through <b>" + H(x.c) + "</b>." : ""), r: [x.c ? srow(x.s, x.c, 15, { p: 1, l: "Start 15 minutes" }) : row(x.i || "play", x.b || "Open my planner", "", x.f || function () { go("plan"); }, MAINROW)] };
      if (!x.c) return { t: "<b>" + H(x.h) + "</b><br>" + H(x.p), r: x.b ? [row(x.i, x.b, "", x.f, MAINROW), trow("plan")] : [trow("list", MAINROW)] };
      var first = Math.min(m && m < 25 ? Math.max(5, m) : m >= 45 || !m ? 25 : m, 60), then = !m || m < 45 ? "" : m <= 75 ? " Take a 5-minute break, then " + (canDo(x.s, x.c) ? "practise it." : "go over it once more.") : " Do that " + Math.min(6, Math.floor(m / 30)) + " times, with 5-minute breaks. Change the chapter if you finish it.";
      return { t: "<b>Study " + H(x.c) + "</b><br>" + H(x.p) + (m ? " Study for " + first + " minutes." + then : ""), r: [srow(x.s, x.c, first, { p: 1, l: "Start" })].concat(canDo(x.s, x.c) ? [prow(x.s, [x.c])] : [], m >= 60 ? [row("spark", "Plan my day instead", "Makes a list of chapters for today", function () { go("plan"); if (m) { $("hrs").value = Math.max(1, Math.round(m / 60)); pPref(); } plan(); }, { ask: 1 })] : []) };
    },
    studych: function (r) { var x = r.chs[0]; if (!mine(x.s)) return notMine(x.s); var m = Math.max(5, Math.min(60, r.mins || 25)); return { t: "Study <b>" + H(x.c) + "</b> for " + m + " minutes.", r: [srow(x.s, x.c, m, { p: 1, l: "Start" })].concat(canDo(x.s, x.c) ? [prow(x.s, [x.c])] : [], [openCh(x.s, x.c)]) }; },
    chapter: function (r) { var x = r.chs[0]; if (!mine(x.s)) return notMine(x.s); var ok = canDo(x.s, x.c); return { t: "What would you like to do with <b>" + H(x.c) + "</b>?", r: [ok ? prow(x.s, [x.c], MAINROW) : srow(x.s, x.c, 25, MAINROW)].concat(ok ? [srow(x.s, x.c)] : [], [openCh(x.s, x.c)]) }; },
    subject: function (r) { var s = r.subs.filter(mine)[0]; if (!s) return notMine(r.subs[0]); return { t: "What would you like to do in <b>" + H(s) + "</b>?", r: (instHas(s) ? [prow(s, [], MAINROW)] : []).concat([row("book", "What should I study in " + low(s) + "?", "", null, { say: "What should I study in " + s, p: !instHas(s) }), row("cal", "When is the exam?", "", null, { say: "When is " + s }), openCh(s, "")]) }; },
    thanks: function () { return { t: "You are welcome. Anything else?", r: sugg() }; },
    help: function () { return { t: "I can find what to study, make practice papers, tell you your exam dates and open any tool. Try one of these.", r: sugg() }; },
    unsure: function (r) { return { t: "I am not sure what you mean. Is it one of these?", r: (r.near || near(r.n || "")).map(function (k) { return k == "study" ? row("play", "Find what to study now", "", null, { say: "What should I study now?" }) : k == "paper" ? row("flask", "Make a practice paper", "", null, { say: "Make me a " + low(defSub() || SUBS[0]) + " paper" }) : k == "date" ? row("cal", "See my next exam", "", null, { say: "When is my next exam?" }) : trow(k); }) }; },
    doubt: function (r, U, v) {
      var x = r.chs[0], s = x ? x.s : r.subs.filter(mine)[0], more = x && mine(x.s) ? [canDo(x.s, x.c) ? prow(x.s, [x.c]) : srow(x.s, x.c)] : s && instHas(s) ? [prow(s, [])] : [];
      if (getKey()) return { t: okd() ? "" : "Your question goes to " + who() + ", whose key you added. Your name and marks are not sent.", r: [row("spark", r.prob ? "Get a hint" : "Get an answer", v, function (U) { send(U, v, r, r.prob ? "hint" : "say"); }, { p: 1, stay: 1 })].concat(more) };
      if (s && mine(s) && TCS.indexOf(s) >= 0) more.unshift(crow(s, x && x.c)); if (more.length) more[0].p = 1; else more = [row("flask", "Make a practice paper", "It comes with the answers", null, { say: "Make me a " + low(defSub() || SUBS[0]) + " paper", p: 1 })];
      return { t: x ? "Here is what can help with " + H(x.c) + " right now." : "I can’t answer questions like this without a free AI key, but this can help.", r: more.concat([row("key", "Get a free AI key", "It can then answer your questions here", keyOpen, { sm: 1 })]) };
    }
  };
  function notMine(s) { return { t: H(s) + " is not in your subjects yet.", r: [trow("subj", MAINROW)] }; }
  function defSub() { var t0 = today(), L = SUBS.filter(instHas); return L.filter(function (s) { return S.ex[s] >= t0; }).sort(function (a, b) { return S.ex[a] < S.ex[b] ? -1 : 1; })[0] || L[0] || ""; }

  /* four things that suit this student today */
  function sugg() {
    var t0 = today(), nx = SUBS.filter(function (s) { return S.ex[s] >= t0; }).sort(function (a, b) { return S.ex[a] < S.ex[b] ? -1 : 1; })[0], L = [row("play", "What should I study now?", "", null, { say: "What should I study now?" })], p = defSub();
    if (p) L.push(row("flask", "Make me a " + low(p) + " paper", "", null, { say: "Make me a " + low(p) + " paper" })); if (nx) L.push(row("cal", "When is my next exam?", "", null, { say: "When is my next exam?" }));
    if (nx == "English Language" && dd(S.ex[nx]) < 21) L.push(row("mail", "Check my letter", "", null, { say: "Check my letter" })); else if ((S.leaks || []).length > 2) L.push(row("trend", "Where do I lose marks?", "", null, { say: "Where do I lose marks?" })); else L.push(row("check", "Check my answer", "", null, { say: "Check my answer" }));
    if (L.length < 4) L.push(row("spark", "Plan my day", "", null, { say: "Plan my day" })); return L.slice(0, 4);
  }

  /* marks go into one test for today, with a way back */
  function saveMarks(U, ok, name) {
    S.mocks = S.mocks || []; var g = S.mocks.find(function (m) { return m.n.indexOf(name) == 0 && ok.every(function (x) { return (m.s || {})[x.s] === undefined; }); }), made = 0; if (!g) { if (S.mocks.length >= 40) { toast("You have 40 tests saved. Delete an old one first."); return; } var k = S.mocks.filter(function (m) { return m.n.indexOf(name) == 0; }).length; g = { id: Date.now(), n: name + (k ? " (" + (k + 1) + ")" : ""), s: {}, o: 1 }; S.mocks.unshift(g); made = 1; }
    g.s = g.s || {}; ok.forEach(function (x) { g.s[x.s] = x.p; }); save(); render();
    U.show({ t: "Saved in My test marks ✓", r: [trow("lk", MAINROW), row("undo", "Undo", "", function (U) { ok.forEach(function (x) { delete g.s[x.s]; }); if (made && !Object.keys(g.s).length) S.mocks = S.mocks.filter(function (m) { return m.id != g.id; }); save(); render(); U.show({ t: "Undone. Nothing was saved.", r: [] }); }, { stay: 1 })] });
  }

  /* ---- finding a page, a subject or a chapter by name, as before ---- */
  function pool() {
    var L = []; PG.forEach(function (x) { if (x[0] == "adm" && $("nadm").hidden) return; L.push({ i: TI[x[0]] || "right", l: pgN(x[0]), k: OLDN[x[0]] || "", s: tline(x[0]) || "Page", w: 2, f: function () { go(x[0]); } }); });
    SUBS.forEach(function (s, n) { L.push({ i: "book", l: s, s: "Subject", w: 1.5, f: function () { window.chap(n, ""); } }); (S.ch[s] || []).forEach(function (c) { L.push({ i: "file", l: c, s: s, ch: 1, w: 1, f: function () { window.chap(n, c); } }); }); });
    CM.forEach(function (c) { if (!/^(open|subject) /.test(c.l)) L.push({ i: "bolt", l: c.l[0].toUpperCase() + c.l.slice(1), k: c.k || "", s: "", w: .5, f: c.f }); }); return L;
  }
  function find(v, max) {
    v = v.trim().toLowerCase(); if (!v) return []; return pool().map(function (x) { var t = x.l.toLowerCase(), k = t.indexOf(v), a = k < 0 ? (v.length > 2 && ((x.ch && x.s.toLowerCase().indexOf(v) == 0) || x.k && x.k.indexOf(v) >= 0) ? 1 : 0) : k == 0 ? 6 : /\W/.test(t[k - 1]) ? 4 : 2; return { x: x, a: a ? a + x.w : 0 }; }).filter(function (o) { return o.a; }).sort(function (a, b) { return b.a - a.a; }).slice(0, max || 12).map(function (o) { return o.x; });
  }

  /* everything for one typed text: {t: answer, r: rows} */
  function reply(v, U, done) {
    if (!v.trim()) { var c = chat(); return { h: "What do you need help with?", r: sugg().concat(c.length ? [row("undo", "My last questions", "", function (U) { showChat(U); }, { stay: 1 })] : []) }; }
    var r = read(v, info()), L = find(v), a; if (r.id == "care") return DO.care(r);
    if (r.id == "tool") { var n = tname(r.t); a = L.filter(function (x) { return x.l != n && x.l != "Check a letter, notice or email" && x.l != "See common mistakes" && x.l != "Night-before sheet"; }), x = DO.tool(r).r[0]; return { r: [(r.t == "tc" || r.t == "nb") && /^(See |Night-before sheet for)/.test(x.l) ? x : Object.assign(trow(r.t), { l: n })].concat(a) }; }
    if (r.id == "name" || (L.length && L[0].l.toLowerCase().indexOf(v.trim().toLowerCase()) == 0 && !/\s\S+\s/.test(v.trim()) && ["score", "how", "date", "weak", "leak"].indexOf(r.id) < 0)) {
      if (!L.length) { var x = r.chs[0]; if (x && mine(x.s)) L = find(x.c, 1); else if (r.subs[0] && mine(r.subs[0])) L = find(r.subs[0], 6); else return notMine(x ? x.s : r.subs[0]); }
      var f = L[0]; if (f.ch && canDo(f.s, f.l) && L.length < 6) L.splice(1, 0, prow(f.s, [f.l])); else if (!f.ch && mine(f.l) && instHas(f.l)) L.splice(1, 0, prow(f.l, [])); return { r: L };
    }
    if (r.id == "unsure" && L.length) return { r: L }; if (r.id == "unsure" && !done && v.trim().length < 4) return { r: [] };
    a = DO[r.id](r, U, v.trim()); return { t: a.t, html: a.html, care: a.care, r: a.r.concat(a.care || r.id == "worry" ? [] : L.slice(0, 3)) };
  }

  /* ---------- questions for the AI, only with the student's own key ---------- */
  var CK = function () { return "icse_ask:" + USER; }, OKK = "icse_askok", tick = 0;
  function chat() { try { var c = JSON.parse(localStorage.getItem(CK()) || "[]"); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function keep(c) { try { if (c.length) localStorage.setItem(CK(), JSON.stringify(c.slice(-12))); else localStorage.removeItem(CK()); } catch (e) { } }
  function okd() { try { return !!localStorage.getItem(OKK); } catch (e) { return false; } }
  function who() { return /^sk-ant-/.test(getKey() || "") ? "Anthropic" : "Google"; }
  /* only the question, the subject and the chapter are sent, never who asked. Email addresses and phone numbers are taken out */
  function clean(q) { return q.replace(/[^\s@]+@[^\s@]+\.\w+/g, "[removed]").replace(/(?:\+?\d[\s-]?){10,13}/g, "[removed]").slice(0, 1500); }
  function prompt(c, mode) {
    return "You help an ICSE Class 10 student in India (about 15 years old) with one study question. Rules: stay within ICSE Class 10 level. Use short, simple sentences. Never use more than " + (mode == "full" ? "220" : "110") + " words. If you are not sure, say so plainly. Mark any numerical answer you have not fully checked with \"⚠ VERIFY\". If this is not a study question, say in one line that you only help with ICSE studies. Never give links, and never claim anything is official or will come in the exam.\n" +
      ({ hint: "This is a homework or practice question. Give ONLY one helpful hint for the first step. Do not give the answer or the full working.", step: "The student has read the hints below. Give ONLY the next step, with its working. Do not finish the question unless this is the last step.", full: "Now give the full answer with short working, the way it should be written in the exam.", say: "Answer the question directly, then give one small example if it helps." })[mode] +
      (c.s ? "\nSubject: " + c.s : "") + (c.c ? "\nChapter: " + c.c : "") + "\nQuestion: " + clean(c.q) + (mode == "step" || mode == "full" ? "\nHints already given:\n" + c.a.map(function (x) { return x.t; }).join("\n").slice(-1500) : "");
  }
  function send(U, q, r, mode) {
    var c = chat(), x = r.chs && r.chs[0], e = { q: q, s: x ? x.s : (r.subs || [])[0] || "", c: x ? x.c : "", p: r.prob ? 1 : 0, a: [] }; c.push(e); keep(c); run(U, c, mode);
  }
  async function run(U, c, mode) {
    var e = c[c.length - 1], my = ++tick, el, out = ""; try { localStorage.setItem(OKK, 1); } catch (x) { } U.blur(); showChat(U, c, "wait"); el = U.box.querySelector(".akw");
    if (navigator.onLine === false) return fail(U, c, "You are offline, so the AI can’t answer now.");
    window.thinkInline = 1; window.aiFast = 1;
    try { var sm = await ask(), g = await sm(prompt(e, mode), { cache: false, modelTier: "complex", onText: function (o) { if (my == tick && el.isConnected) { el.innerHTML = fmt(o.text); plainLinks(el); } } }); out = String(g.text || "").trim(); if (!out) throw { message: "The AI sent an empty reply. Please try again." }; }
    catch (x) { window.thinkInline = 0; if (my == tick) fail(U, c, /limit|quota/i.test(x && x.message || "") ? "Your free AI limit is used up for now. It comes back by itself, usually the next day." : (x && x.message) || "The AI could not answer just now. Please try again."); return; }
    window.thinkInline = 0; var k = chat(), last = k[k.length - 1]; if (last && last.q == e.q) { last.a.push({ m: mode, t: out.slice(0, 6000) }); keep(k); if (my == tick) showChat(U, k); }
  }
  function plainLinks(el) { el.querySelectorAll("a").forEach(function (a) { a.replaceWith(a.textContent); }); }
  /* a failed question is not kept, and the student still gets something useful */
  function fail(U, c, why) { var e = c[c.length - 1]; if (!e.a.length) { c = chat(); c.pop(); keep(c); } U.show({ t: H(why), r: after(e, 1).concat([row("undo", "Try again", "", null, { say: e.q })]) }); }
  function after(e, main) { return e.c && canDo(e.s, e.c) ? [prow(e.s, [e.c], main ? { p: 1 } : {})] : e.s && instHas(e.s) && mine(e.s) ? [prow(e.s, [], main ? { p: 1 } : {})] : [row("flask", "Make a practice paper", "It comes with the answers", null, { say: "Make me a " + low(defSub() || SUBS[0]) + " paper", p: main ? 1 : 0 })]; }
  function showChat(U, c, wait) {
    c = c || chat(); if (!c.length) return U.draw(""); var e = c[c.length - 1], lm = e.a.length ? e.a[e.a.length - 1].m : "", R = [];
    if (!wait) { if (e.p && lm != "full") R.push(row("right", "Show the next step", "", function (U) { run(U, chat(), "step"); }, { p: 1, stay: 1 }), row("check", "Show the full answer", "", function (U) { run(U, chat(), "full"); }, { stay: 1 })); R = R.concat(after(e, !(e.p && lm != "full"))); R.push(row("trash", "Clear these questions", "They are only on this device", function (U) { keep([]); U.draw(""); }, { stay: 1, sm: 1 })); }
    U.show({ chat: '<div class="akh">' + c.slice(wait ? -1 : -6).map(function (x) { return '<p class="akq">' + H(x.q) + "</p>" + x.a.map(function (a) { return '<div class="aka out">' + fmt(a.t) + "</div>"; }).join(""); }).join("") + (wait ? '<div class="aka akw out"><p class="mu">Thinking…</p></div>' : '<p class="mu">Written by AI, so check it with your textbook.</p>') + "</div>", r: R });
    var b = U.box.querySelector(".akh"), Q = b && b.querySelectorAll(".akq"); if (Q && Q.length) { var z = Q[Q.length - 1]; U.box.scrollTop += z.getBoundingClientRect().top - U.box.getBoundingClientRect().top - 8; } plainLinks(U.box.querySelector(".akh") || U.box);
  }

  /* ---------- drawing. Phones use the bar at the bottom and computers the box at the top: same rows, same rules ---------- */
  A.on = function (box, inp, close) {
    var R = [], at = 0, U = { box: box, inp: inp, close: close, blur: function () { if (matchMedia("(pointer:coarse)").matches) inp.blur(); } };
    function mark() { box.querySelectorAll("[data-i]").forEach(function (b, i) { b.classList.toggle("on", i == at); b.setAttribute("aria-selected", i == at); }); var b = box.querySelector("[data-i].on"); if (b) { inp.setAttribute("aria-activedescendant", b.id); } }
    U.show = function (a) {
      R = a.r || []; at = 0; var id = box.id || "ak";
      box.innerHTML = (a.h ? '<p class="akt">' + H(a.h) + "</p>" : "") + (a.chat || "") + (a.t ? '<div class="akt" role="status">' + a.t + "</div>" : "") + (a.html || "") + R.map(function (x, i) { return '<button role="option" id="' + id + i + '" data-i="' + i + '" data-ic="' + (x.i || "right") + '" class="' + (x.p ? "p" : "") + (x.sm ? " sm" : "") + '"><span>' + H(x.l) + (x.s ? "<small>" + H(x.s) + "</small>" : "") + "</span></button>"; }).join("");
      box.scrollTop = 0; box.classList.remove("kb"); mark();
    };
    U.draw = function (v, done) { tick++; U.show(reply(v, U, done)); };
    U.run = function (i) { var x = R[i]; if (!x) return; if (x.say) { inp.value = x.say; U.draw(x.say, 1); return; } if (x.stay) return x.f(U); close(); x.f(U); };
    inp.addEventListener("input", function () { U.draw(inp.value); });
    inp.addEventListener("keydown", function (e) {
      if (e.key == "ArrowDown" || e.key == "ArrowUp") { at = Math.max(0, Math.min(R.length - 1, at + (e.key == "ArrowDown" ? 1 : -1))); box.classList.add("kb"); mark(); var b = box.querySelector(".on[data-i]"); if (b) b.scrollIntoView({ block: "nearest" }); e.preventDefault(); }
      else if (e.key == "Enter") { e.preventDefault(); if (!R.length) return U.draw(inp.value, 1); var x = R[at]; if (x.ask) { box.querySelector('[data-i="' + at + '"]').focus(); return; } U.run(at); }
    });
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) U.run(+b.dataset.i); });
    return U;
  };
})();
