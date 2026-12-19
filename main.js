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
  var clock = $("#clock") || document.createElement("span");
  function tickClock() { clock.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" }); }
  tickClock(); setInterval(tickClock, 1000);

  /* ── Nav: light theme once past the hero, hides on scroll down ── */
  var nav = $("#nav"), hero = $("#top"), foot = $("#hire"), lastY = 0;
  function onScroll() {
    var y = window.scrollY, hb = hero.offsetHeight - 60, ft = foot.getBoundingClientRect().top;
    nav.classList.toggle("on-light", y > hb && ft > 60);
    document.body.classList.toggle("scrolled", y > 40);
    
    lastY = y;
    if (!reduce && y < hero.offsetHeight) $(".hero-name").style.transform = "translateY(" + (y * 0.35) + "px)";
    revealWords();
    var max = document.documentElement.scrollHeight - innerHeight;
    $("#navProgress").style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    var cur = null;
    $$("[data-spy]").forEach(function (a) { var s = document.getElementById(a.dataset.spy); if (s && !s.hidden && s.getBoundingClientRect().top < innerHeight * .45) cur = a; });
    $$("[data-spy]").forEach(function (a) { a.classList.toggle("is-here", a === cur); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ── Boil: the sketch filter redraws itself at 6 fps, like the creatures' pencil lines ── */
  var wob = document.getElementById("wobNoise"), seeds = [1, 4, 7], si = 0;
  if (wob && !reduce) setInterval(function () { si = (si + 1) % 3; wob.setAttribute("seed", seeds[si]); }, 166);

  /* ── Hand-drawn scribble under highlighted words ── */
  $$(".hl").forEach(function (el) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "hl-line"); s.setAttribute("viewBox", "0 0 300 24"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<path d="M4 15c40-8 90-10 150-8s100 4 142-2M18 20c60-5 140-6 262-3"/>';
    el.appendChild(s);
  });

  /* ── Masked line reveals ── */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  $$("h1, h2").forEach(function (h) { if ($(".lm", h)) io.observe(h); });
  // the hero title waits for the loader
  var heroTitle = $(".hero-title") || document.createElement("div");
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

  /* ── Projects book: right pages turn around the spine. Arrows, keys or scrolling flip it ── */
  var PROJECTS = [
    { name: "Prayukti vLAB", logo: "assets/logo-prayukti.png", shot: "assets/prayukti.jpg", url: "https://mmmut.prayukti.org/", year: "2025", color: "#0062AD",
      line: "A virtual laboratory for colleges that can't afford equipment for every student.",
      body: "Students run real experiments in the browser, with live calculations and lab reports written for them.", stat: "400+ students", stack: "React · FastAPI · MongoDB · WebSockets · GCP" },
    { name: "EarnBuddy", logo: "assets/logo-earnbuddy.png", shot: "assets/earnbuddy.jpg", url: "https://earnbuddy.io/", year: "2025", color: "#2F9E44",
      line: "Where student founders and freelancers find each other.",
      body: "I co-founded it and led the tech: domain-driven APIs, real-time chat and a Redis cache that kept it fast.", stat: "1,000+ students", stack: "Node.js · Socket.IO · Redis · MongoDB" },
    { name: "GenWin", logo: "assets/logo-genwin.png", shot: "assets/genwin.jpg", url: "https://genwin-psi.vercel.app/", year: "2026", color: "#0A0A0A",
      line: "Agent workflows that give the same answer twice.",
      body: "Multi-agent pipelines orchestrated as a graph, with every output validated before it moves on.", stat: "LangGraph DAGs", stack: "LangGraph · FastAPI · Next.js · PostgreSQL" }
  ];
  var book = $("#book"), stage = $("#bookStage"), N = PROJECTS.length, page = 0, leaves = [], skipScroll = false;
  function infoHTML(p) {
    var d = document.createElement("div"); d.className = "pg-in info";
    d.innerHTML = '<div class="pi-head"><img alt="" width="44" height="44"><div><h3></h3><span class="mono"></span></div></div>' +
      '<p class="pi-line"></p><p class="pi-body"></p><div class="pi-foot"><span class="pi-stat"></span><span class="mono pi-stack"></span><a class="link mono" target="_blank" rel="noopener">Visit live ↗</a></div>';
    $("img", d).src = p.logo; $("img", d).alt = p.name + " logo"; $("h3", d).textContent = p.name; $(".pi-head .mono", d).textContent = p.year;
    $(".pi-line", d).textContent = p.line; $(".pi-body", d).textContent = p.body; $(".pi-stat", d).textContent = p.stat; $(".pi-stack", d).textContent = p.stack; $("a", d).href = p.url;
    return d;
  }
  function deskHTML(p) {
    var d = document.createElement("div"); d.className = "pg-in desk"; d.style.setProperty("--c", p.color);
    d.innerHTML = '<div class="monitor"><div class="screen"><img loading="lazy" draggable="false"></div><div class="chin"></div></div><div class="stand"></div><div class="mbase"></div>';
    $("img", d).src = p.shot; $("img", d).alt = p.name + " on a desktop screen";
    var mob = infoHTML(p); mob.classList.add("mob-info"); d.insertBefore(mob, d.firstChild);  // phones show one page: info sits above the desktop
    return d;
  }
  $("#pgBase").appendChild(infoHTML(PROJECTS[0]));
  PROJECTS.forEach(function (p, i) {
    var leaf = document.createElement("div"); leaf.className = "leaf";
    var front = document.createElement("div"); front.className = "pg face front"; front.appendChild(deskHTML(p));
    var back = document.createElement("div"); back.className = "pg face back";
    if (PROJECTS[i + 1]) back.appendChild(infoHTML(PROJECTS[i + 1]));
    else { var e = document.createElement("div"); e.className = "pg-in end-in"; e.innerHTML = '<p class="end-n">65<small> to go</small></p><p>The next one is already open in a tab.</p>'; back.appendChild(e); }
    leaf.appendChild(front); leaf.appendChild(back); book.appendChild(leaf); leaves.push(leaf);
  });
  function render(turning) {
    leaves.forEach(function (l, i) {
      var flipped = i < page;
      l.classList.toggle("flipped", flipped);
      l.style.zIndex = (i === turning) ? 100 : (flipped ? 10 + i : 10 + N - i);
    });
    $("#prevPage").disabled = page === 0; $("#nextPage").disabled = page === N;
  }
  function turn(to, fromScroll) {
    to = Math.max(0, Math.min(N, to)); if (to === page) return;
    var turning = to > page ? page : to; page = to; render(turning);
    setTimeout(function () { render(-1); }, 900);
    if (!fromScroll) {   // keep the scroll position in step, so scrolling carries on from this page
      var r = stage.getBoundingClientRect(), span = stage.offsetHeight - innerHeight;
      if (r.top <= 0 && r.bottom >= innerHeight) {
        skipScroll = true; window.scrollTo(0, r.top + scrollY + span * (page + .5) / (N + 1));
        setTimeout(function () { skipScroll = false; }, 100);
      }
    }
  }
  $("#prevPage").addEventListener("click", function () { turn(page - 1); });
  $("#nextPage").addEventListener("click", function () { turn(page + 1); });
  $("#work").addEventListener("keydown", function (e) { if (e.key === "ArrowRight") turn(page + 1); if (e.key === "ArrowLeft") turn(page - 1); });
  function bookScroll() {
    if (skipScroll) return;
    var r = stage.getBoundingClientRect(), span = stage.offsetHeight - innerHeight;
    if (span <= 0) return;
    var p = Math.max(0, Math.min(.999, -r.top / span));
    if (r.top > innerHeight * .5 || r.bottom < innerHeight * .5) return;
    turn(Math.floor(p * (N + 1)), true);
  }
  window.addEventListener("scroll", bookScroll, { passive: true });
  window.__bookDrop = function () { turn(page < N ? page + 1 : 0); };
  render(-1);

  /* ── Swirls: a scribble draws itself around buttons on hover ── */
  $$("[data-swirl]").forEach(function (el) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "swirl"); s.setAttribute("viewBox", "0 0 200 80"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<path d="M100 6C40 4 6 20 8 40s46 36 96 34s92-14 90-36S150 6 96 9 26 26 34 44s52 26 90 22 58-16 52-32"/>';
    el.appendChild(s);
  });

  var lessonIO = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { es[0].target.classList.add("in-view"); lessonIO.disconnect(); } }, { threshold: .4 });
  lessonIO.observe($(".lesson"));

  setTimeout(function () { var h = $("#playHint"); if (h) h.classList.add("gone"); }, 9000);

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
  var KEY = "ss-hidden-sections", secs = ["intro", "featured", "work", "path", "life"];
  var hidden = (new URLSearchParams(location.search).get("hide") || localStorage.getItem(KEY) || "").split(",").filter(Boolean);
  var panel = $("#secPanel"), btn = $("#secBtn"), sl = $("#secList");
  function apply() { secs.forEach(function (id) { var el = document.getElementById(id); if (el) el.hidden = hidden.indexOf(id) > -1; }); localStorage.setItem(KEY, hidden.join(",")); if (window.__placeCreatures) window.__placeCreatures(); }
  secs.forEach(function (id) {
    var l = document.createElement("label"), c = document.createElement("input");
    c.type = "checkbox"; c.checked = hidden.indexOf(id) < 0;
    c.addEventListener("change", function () { hidden = hidden.filter(function (h) { return h !== id; }); if (!c.checked) hidden.push(id); apply(); });
    l.appendChild(c); l.appendChild(document.createTextNode(" " + id)); sl.appendChild(l);
  });
  $("#secAll").addEventListener("click", function () { hidden = []; $$("input", sl).forEach(function (c) { c.checked = true; }); apply(); });
  btn.addEventListener("click", function () { panel.hidden = !panel.hidden; btn.setAttribute("aria-expanded", String(!panel.hidden)); });
  apply();
  if (window.__placeCreatures) window.__placeCreatures();
  onScroll();
})();
