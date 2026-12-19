// suyashshukla.com · Goofy Blue
// Plain JS, no build step. Content lives in index.html; the bits that change live here.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── Eye card: pupils follow the pointer, tap to change mood ── */
  var MOODS = [["#0062AD", "Curious"], ["#F2A900", "Shipping"], ["#E4572E", "Pitching"], ["#4D91C6", "Studying"], ["#0A0A0A", "Debugging"]];
  var mood = 0;
  var card = $("#eyecard"), pupils = $$("[data-pupil]"), moodName = $("#moodName");
  $("#top").addEventListener("pointermove", function (e) {
    var r = card.getBoundingClientRect();
    var x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    var d = Math.hypot(x, y) || 1, k = Math.min(1, d / r.width) * 70;
    var t = "translate(" + Math.round(x / d * k) + "%," + Math.round(y / d * k) + "%)";
    pupils.forEach(function (p) { p.style.transform = t; });
  });
  card.addEventListener("click", function () {
    mood = (mood + 1) % MOODS.length;
    card.style.background = MOODS[mood][0];
    moodName.textContent = "Mood · " + MOODS[mood][1];
  });

  /* ── My story: ten-page binder ── */
  // [title line 1, title line 2, when, page colour, ink colour, facts, body]
  var STORY = [
   [
    "First",
    "Spark",
    "Class 6 · 2016–17",
    "#E4572E",
    "#0A0A0A",
    [
     "Roboshala, IIT Roorkee",
     "Thermacol quadcopter"
    ],
    "A summer robotics workshop, hobby motors and a frame made of thermacol. It never really flew, and I was hooked anyway."
   ],
   [
    "Hello",
    "HTML",
    "Class 7 · 2017–18",
    "#F2A900",
    "#0A0A0A",
    [
     "First web page",
     "School computer club"
    ],
    "SoloLearn tutorials and the thrill of seeing code show up in a browser instantly."
   ],
   [
    "Maker",
    "Mode",
    "Class 8 · 2018–19",
    "#4D91C6",
    "#0A0A0A",
    [
     "Blender · Premiere · Photoshop",
     "C-I-K-E search engine"
    ],
    "Built a search engine called Because I Know Everything, and got into the regional newspaper for a robotics showcase."
   ],
   [
    "Science",
    "Nationals",
    "Class 9 · 2019–20",
    "#0A0A0A",
    "#FAF0DE",
    [
     "1st, regional science",
     "Represented school at nationals"
    ],
    "Competitions taught me to work on analytical problems under a clock."
   ],
   [
    "Code that",
    "Helps",
    "Class 10 · 2020–21",
    "#0062AD",
    "#FAF0DE",
    [
     "COVID-19 info site",
     "Local helplines"
    ],
    "My first full-stack site, built for a real problem instead of a tutorial."
   ],
   [
    "Data &",
    "Wins",
    "Class 11–12 · 2021–23",
    "#F2A900",
    "#0A0A0A",
    [
     "1st, national chemistry + web dev",
     "Top 3, national Python"
    ],
    "Python, Pandas and scikit-learn, plus a lot of exhibitions alongside school."
   ],
   [
    "Studio",
    "Era",
    "College · 2023–25",
    "#E4572E",
    "#0A0A0A",
    [
     "Laterally Inverted Studio",
     "CSIS president · HackWithIndia VP"
    ],
    "Websites for NGOs, hackathons to organise, juniors to mentor, and a studio that became a hacker house."
   ],
   [
    "Founder",
    "Mode",
    "EarnBuddy · 2025",
    "#00335A",
    "#FAF0DE",
    [
     "EarnBuddy CTO · 500+ users",
     "Prayukti vLAB · 400+ students"
    ],
    "I learned the difference between building a project and operating a platform people depend on."
   ],
   [
    "Published",
    "Author",
    "Research · 2026",
    "#4D91C6",
    "#0A0A0A",
    [
     "Taylor & Francis paper",
     "GATE 2026 · IIT Madras 8.4"
    ],
    "Research on bias in LLMs, two degrees at once, and a GATE qualification on the side."
   ],
   [
    "Still",
    "Building",
    "Now",
    "#0062AD",
    "#FAF0DE",
    [
     "Need Help Building? · Exaflair",
     "The Uncertain Engineer"
    ],
    "Client software, production code and teaching what I learn. Chapter eleven is being drafted."
   ]
  ];
  var ch = 0;
  var art = $("#chapter"), tabs = $("#chTabs");
  STORY.forEach(function (c, j) {
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab"); b.className = "mono";
    b.textContent = c[2].split(" · ").pop();
    b.style.cssText = "min-height:44px;min-width:44px;padding:0 12px;border:0;cursor:pointer;font-size:12px;font-weight:600";
    b.addEventListener("click", function () { showCh(j); });
    tabs.appendChild(b);
  });
  function showCh(n) {
    ch = (n + STORY.length) % STORY.length;
    var c = STORY[ch];
    art.style.background = c[3]; art.style.color = c[4];
    art.style.animation = "none"; void art.offsetWidth;
    art.style.animation = "flipA .6s cubic-bezier(.2,.8,.2,1) both";
    $("#chLabel").textContent = "Chapter " + String(ch + 1).padStart(2, "0") + " / 10 · " + c[2];
    $("#chT1").textContent = c[0]; $("#chT2").textContent = c[1]; $("#chBody").textContent = c[6];
    var f = $("#chFacts"); f.textContent = "";
    c[5].forEach(function (t) {
      var d = document.createElement("div");
      d.className = "mono"; d.style.cssText = "font-weight:600;font-size:13px;letter-spacing:.06em;text-transform:uppercase";
      d.textContent = "— " + t; f.appendChild(d);
    });
    $$("button", tabs).forEach(function (b, j) {
      var on = j === ch;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.style.background = on ? STORY[j][3] : "transparent";
      b.style.color = on ? STORY[j][4] : "#0A0A0A";
      b.style.boxShadow = on ? "none" : "inset 0 0 0 1.5px rgba(0,0,0,.2)";
    });
  }
  $("#prevCh").addEventListener("click", function () { showCh(ch - 1); });
  $("#nextCh").addEventListener("click", function () { showCh(ch + 1); });
  showCh(0);

  /* ── Work: horizontal card slider ── */
  var track = $("#workTrack"), slides = $$("[data-slide]"), pi = 0;
  function showWork(n) {
    pi = (n + slides.length) % slides.length;
    track.style.transform = "translateX(" + (slides[0].offsetLeft - slides[pi].offsetLeft) + "px)";
    slides.forEach(function (s, j) { s.style.opacity = j === pi ? "1" : ".45"; s.setAttribute("aria-hidden", j === pi ? "false" : "true"); });
    $("#workCount").textContent = String(pi + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    $("#workBar").style.width = ((pi + 1) / slides.length * 100) + "%";
  }
  $("#prevWork").addEventListener("click", function () { showWork(pi - 1); });
  $("#nextWork").addEventListener("click", function () { showWork(pi + 1); });
  $("#work").addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { showWork(pi + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { showWork(pi - 1); e.preventDefault(); }
  });
  var sx = null;
  track.addEventListener("pointerdown", function (e) { sx = e.clientX; });
  window.addEventListener("pointerup", function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) showWork(pi + (dx < 0 ? 1 : -1));
  });
  showWork(0);
  window.addEventListener("resize", function () { showWork(pi); });

  /* ── Section switcher (preview only) ── */
  var SECTIONS = [["marquee", "Marquee"], ["story", "My story"], ["work", "Work"], ["research", "Research"], ["ventures", "Ventures"], ["learn", "Learn"], ["writing", "Writing & Wayback"], ["hire", "Work with me"]];
  var KEY = "ss-hidden-sections";
  var hidden = [];
  try { hidden = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { hidden = []; }
  var q = new URLSearchParams(location.search).get("hide");
  if (q) hidden = q.split(",");
  var list = $("#secList");
  function apply() {
    SECTIONS.forEach(function (s) { var el = document.getElementById(s[0]); if (el) el.hidden = hidden.indexOf(s[0]) > -1; });
    try { localStorage.setItem(KEY, JSON.stringify(hidden)); } catch (e) {}
  }
  SECTIONS.forEach(function (s) {
    var l = document.createElement("label"), i = document.createElement("input");
    i.type = "checkbox"; i.checked = hidden.indexOf(s[0]) < 0;
    i.addEventListener("change", function () {
      hidden = hidden.filter(function (h) { return h !== s[0]; });
      if (!i.checked) hidden.push(s[0]);
      apply();
    });
    l.appendChild(i); l.appendChild(document.createTextNode(s[1])); list.appendChild(l);
  });
  $("#secAll").addEventListener("click", function () { hidden = []; $$("input", list).forEach(function (i) { i.checked = true; }); apply(); });
  var btn = $("#secBtn"), panel = $("#secPanel");
  btn.addEventListener("click", function () { panel.hidden = !panel.hidden; btn.setAttribute("aria-expanded", String(!panel.hidden)); });
  apply();

  /* ── Domain fund bar, from config.js ── */
  var cfg = window.SITE_CONFIG;
  if (cfg) {
    var fund = $("#fundText"), bar = $("#fundBar");
    if (fund) fund.textContent = "THIS SITE PAYS FOR ITS OWN DOMAIN · ₹" + cfg.raised.toLocaleString("en-IN") + " OF ₹" + cfg.domainCost.toLocaleString("en-IN");
    if (bar) bar.style.width = Math.max(4, Math.min(100, cfg.raised / cfg.domainCost * 100)) + "%";
  }
})();
