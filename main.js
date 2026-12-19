// suyashshukla.com · v4. Plain JS, no build step, no libraries.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var cfg = window.SITE_CONFIG || {};

  /* ── Preloader: 000 → 100 once per visit, then the hero name rises ── */
  var loader = $("#loader"), count = $("#ldCount");
  function ready() { document.body.classList.remove("loading"); document.body.classList.add("ready"); }
  if (reduce || sessionStorage.getItem("ss-seen")) { loader.remove(); ready(); }
  else {
    document.body.classList.add("loading");
    var t0 = performance.now(), dur = 1400;
    (function tick(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      count.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if (p < 1) return requestAnimationFrame(tick);
      sessionStorage.setItem("ss-seen", "1");
      loader.classList.add("done"); setTimeout(ready, 250); setTimeout(function () { loader.remove(); }, 1100);
    })(t0);
  }

  /* ── Live clock (India time) ── */
  var clock = $("#clock");
  function tickClock() { clock.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" }); }
  tickClock(); setInterval(tickClock, 1000);

  /* ── Nav: light theme once past the hero, hides on scroll down ── */
  var nav = $("#nav"), hero = $("#top"), foot = $("#hire"), lastY = 0;
  function onScroll() {
    var y = window.scrollY, hb = hero.offsetHeight - 60, ft = foot.getBoundingClientRect().top;
    nav.classList.toggle("on-light", y > hb && ft > 60);
    nav.classList.toggle("hide", y > lastY && y > hb + 200);
    lastY = y;
    if (!reduce && y < hero.offsetHeight) $(".hero-name").style.transform = "translateY(" + (y * 0.35) + "px)";
    revealWords();
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ── Masked line reveals ── */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  $$("h1, h2").forEach(function (h) { if ($(".lm", h)) io.observe(h); });
  // the hero title waits for the loader
  var heroTitle = $(".hero-title");
  io.unobserve(heroTitle);
  var waitHero = setInterval(function () { if (document.body.classList.contains("ready")) { clearInterval(waitHero); setTimeout(function () { heroTitle.classList.add("in"); }, 500); } }, 50);

  /* ── Intro: words light up as you scroll ── */
  var intro = $("#introText"), words = [];
  (function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          var s = document.createElement("span"); s.className = "w"; s.textContent = w; frag.appendChild(s); words.push(s);
        });
        node.replaceChild(frag, n);
      } else if (n.classList && n.classList.contains("pic")) { n.classList.add("w"); words.push(n); }
    });
  })(intro);
  function revealWords() {
    var r = intro.getBoundingClientRect(), vh = window.innerHeight;
    var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
    var n = Math.round(Math.max(0, Math.min(1, p)) * words.length);
    words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
  }
  if (reduce) words.forEach(function (w) { w.classList.add("on"); });

  /* ── Eye card: pupils follow the pointer anywhere, tap to change mood ── */
  var MOODS = [["#F2A900", "Curious"], ["#E4572E", "Shipping"], ["#0A0A0A", "Debugging"], ["#4D91C6", "Studying"], ["#00335A", "Thinking"]];
  var mood = 0, card = $("#eyecard"), pupils = $$("[data-pupil]");
  window.addEventListener("pointermove", function (e) {
    var r = card.getBoundingClientRect();
    if (r.bottom < 0) return;
    pupils.forEach(function (p) {
      var er = p.parentNode.getBoundingClientRect();
      var x = e.clientX - (er.left + er.width / 2), y = e.clientY - (er.top + er.height / 2);
      var d = Math.hypot(x, y) || 1, k = Math.min(1, d / 200) * 70;
      p.style.transform = "translate(" + (x / d * k) + "%," + (y / d * k) + "%)";
    });
  });
  card.addEventListener("click", function () {
    mood = (mood + 1) % MOODS.length;
    $(".ec-eyes", card).style.background = MOODS[mood][0];
    $("#moodName").textContent = MOODS[mood][1];
  });

  /* ── Custom cursor + magnetic buttons ── */
  var cur = $("#cursor"), curLabel = $("#cursorLabel");
  if (fine && !reduce) {
    var cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    window.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; });
    (function loop() { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; cur.style.transform = "translate(" + cx + "px," + cy + "px)"; requestAnimationFrame(loop); })();
    $$("[data-cursor]").forEach(function (el) {
      el.addEventListener("pointerenter", function () { curLabel.textContent = el.getAttribute("data-cursor"); cur.classList.add("big"); });
      el.addEventListener("pointerleave", function () { cur.classList.remove("big"); });
    });
    $$("[data-magnetic]").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.25 + "px," + (e.clientY - r.top - r.height / 2) * 0.35 + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transition = "transform .5s cubic-bezier(.16,1,.3,1), background .3s, color .3s"; b.style.transform = ""; });
      b.addEventListener("pointerenter", function () { b.style.transition = "background .3s, color .3s"; });
    });
  } else cur.remove();

  /* ── Work slider: arrows, keys, drag ── */
  var track = $("#workTrack"), slides = $$("[data-slide]", track), pi = 0;
  var prev = $("#prevWork"), next = $("#nextWork");
  function go(i) {
    pi = Math.max(0, Math.min(slides.length - 1, i));
    track.style.transform = "translateX(" + (slides[0].offsetLeft - slides[pi].offsetLeft) + "px)";
    $("#workCount").textContent = String(pi + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    $("#workBar").style.width = ((pi + 1) / slides.length * 100) + "%";
    prev.disabled = pi === 0; next.disabled = pi === slides.length - 1;
  }
  prev.addEventListener("click", function () { go(pi - 1); });
  next.addEventListener("click", function () { go(pi + 1); });
  $("#work").addEventListener("keydown", function (e) { if (e.key === "ArrowRight") go(pi + 1); if (e.key === "ArrowLeft") go(pi - 1); });
  var sx = null;
  track.addEventListener("pointerdown", function (e) { sx = e.clientX; });
  window.addEventListener("pointerup", function (e) { if (sx === null) return; var dx = e.clientX - sx; if (Math.abs(dx) > 40) go(pi + (dx < 0 ? 1 : -1)); sx = null; });
  window.addEventListener("resize", function () { go(pi); });
  go(0);

  /* ── My story: ten chapters as an index; tap opens on touch ── */
  // [title line 1, title line 2, when, colour, ink, facts, body]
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
  var list = $("#chapters");
  STORY.forEach(function (c) {
    var li = document.createElement("li"); li.className = "ch";
    li.style.setProperty("--c", c[3]); li.style.setProperty("--fg", c[4]);
    var when = document.createElement("span"); when.className = "mono"; when.textContent = c[2];
    var t = document.createElement("span"); t.className = "ch-t"; t.textContent = c[0] + " " + c[1];
    var b = document.createElement("p"); b.className = "ch-b"; b.textContent = c[6];
    var f = document.createElement("span"); f.className = "ch-f mono"; f.textContent = c[5].join(" · "); b.appendChild(f);
    li.appendChild(when); li.appendChild(t); li.appendChild(b);
    li.addEventListener("click", function () { $$(".ch.open").forEach(function (o) { if (o !== li) o.classList.remove("open"); }); li.classList.toggle("open"); });
    list.appendChild(li);
  });

  /* ── Pantone chip follows the cursor over company rows ── */
  var chip = $("#chip");
  if (fine) {
    var chx = 0, chy = 0, ctx2 = 0, cty = 0;
    $$("[data-chips] .row").forEach(function (r) {
      r.addEventListener("pointerenter", function () { $(".chip-sw", chip).style.background = r.dataset.chip; $("#chipCode").textContent = r.dataset.code; chip.classList.add("show"); });
      r.addEventListener("pointerleave", function () { chip.classList.remove("show"); });
    });
    window.addEventListener("pointermove", function (e) { ctx2 = e.clientX + 120; cty = e.clientY; });
    (function cl() { chx += (ctx2 - chx) * 0.15; chy += (cty - chy) * 0.15; chip.style.left = chx + "px"; chip.style.top = chy + "px"; requestAnimationFrame(cl); })();
  }

  /* ── One life: goals + life in weeks ── */
  (function () {
    var goals = window.LIFE_GOALS || [], total = cfg.goalsTotal || 112;
    var done = goals.filter(function (g) { return g.status === "done"; }).length;
    $("#goalsDone").textContent = done; $("#goalsTotal").textContent = total;
    var order = { doing: 0, done: 1, dropped: 2, todo: 3 };
    var gl = $("#goalList");
    goals.slice().sort(function (a, b) { return order[a.status] - order[b.status] || (b.year || 0) - (a.year || 0); }).slice(0, 8).forEach(function (g) {
      var li = document.createElement("li"); li.className = g.status;
      var n = document.createElement("span"); n.textContent = g.goal;
      var m = document.createElement("span"); m.className = "mono"; m.textContent = g.status === "done" ? (g.year || "Done") : g.status;
      li.appendChild(n); li.appendChild(m); gl.appendChild(li);
    });
    var born = new Date(cfg.birthDate || "2005-01-01"), years = cfg.lifespanYears || 80;
    var WEEK = 6048e5, totalW = years * 52, lived = Math.max(0, Math.floor((Date.now() - born) / WEEK));
    var left = Math.max(0, totalW - lived);
    $("#weeksMeta").textContent = lived.toLocaleString("en-IN") + " weeks lived · " + years + " years";
    var lifeIO = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; lifeIO.disconnect();
      $("#goalsBar").style.width = (done / total * 100) + "%";
      countUp($("#weeksLeft"), left);
    }, { threshold: .3 });
    lifeIO.observe($("#life"));
    $("#weeksLeft").textContent = reduce ? left.toLocaleString("en-IN") : "0";
    var cv = $("#weeksGrid"), ctx = cv.getContext("2d");
    function draw() {
      // years run left to right, weeks top to bottom: one column per year
      var w = cv.clientWidth, cols = years, rows = 52, gap = w < 600 ? 1 : 2, cell = (w - gap * (cols - 1)) / cols, h = rows * (cell + gap) - gap, dpr = window.devicePixelRatio || 1;
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (var i = 0; i < totalW; i++) {
        ctx.fillStyle = i < lived ? "#FAF0DE" : i === lived ? "#F2A900" : "rgba(250,240,222,.16)";
        ctx.fillRect(Math.floor(i / rows) * (cell + gap), (i % rows) * (cell + gap), cell, cell);
      }
    }
    new ResizeObserver(draw).observe(cv);
  })();
  function countUp(el, to) {
    if (reduce) { el.textContent = to.toLocaleString("en-IN"); return; }
    var t0 = performance.now();
    (function f(now) { var p = Math.min(1, (now - t0) / 1800), e = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(to * e).toLocaleString("en-IN"); if (p < 1) requestAnimationFrame(f); })(t0);
  }

  /* ── Domain fund ── */
  var cost = cfg.domainCost || 1199, raised = cfg.raised || 0;
  $("#fundText").textContent = "This site pays for its own domain · ₹" + raised.toLocaleString("en-IN") + " of ₹" + cost.toLocaleString("en-IN");
  setTimeout(function () { $("#fundBar").style.width = Math.min(100, raised / cost * 100) + "%"; }, 400);

  /* ── Section switcher (preview only; delete with its markup before launch) ── */
  var KEY = "ss-hidden-sections", secs = ["intro", "work", "life", "story", "research", "ventures", "learn", "writing"];
  var hidden = (new URLSearchParams(location.search).get("hide") || localStorage.getItem(KEY) || "").split(",").filter(Boolean);
  var panel = $("#secPanel"), btn = $("#secBtn"), sl = $("#secList");
  function apply() { secs.forEach(function (id) { var el = document.getElementById(id); if (el) el.hidden = hidden.indexOf(id) > -1; }); localStorage.setItem(KEY, hidden.join(",")); }
  secs.forEach(function (id) {
    var l = document.createElement("label"), c = document.createElement("input");
    c.type = "checkbox"; c.checked = hidden.indexOf(id) < 0;
    c.addEventListener("change", function () { hidden = hidden.filter(function (h) { return h !== id; }); if (!c.checked) hidden.push(id); apply(); });
    l.appendChild(c); l.appendChild(document.createTextNode(" " + id)); sl.appendChild(l);
  });
  $("#secAll").addEventListener("click", function () { hidden = []; $$("input", sl).forEach(function (c) { c.checked = true; }); apply(); });
  btn.addEventListener("click", function () { panel.hidden = !panel.hidden; btn.setAttribute("aria-expanded", String(!panel.hidden)); });
  apply();
  onScroll();
})();
