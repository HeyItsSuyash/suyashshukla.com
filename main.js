(() => {
  const C = window.SITE_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const inr = n => "₹" + Number(n || 0).toLocaleString("en-IN");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toast = msg => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3200); };
  const eyesHTML = '<span class="eye"><span class="pupil"></span><span class="lid"></span></span><span class="eye"><span class="pupil"></span><span class="lid"></span></span>';

  /* ───────── data ───────── */
  const moods = [
    { hex: "#0062AD", mood: "Full-stack engineer · ML · wannabe polymath" },
    { hex: "#E4572E", mood: "Shipping on a deadline, again" },
    { hex: "#2BA84A", mood: "Trying to make this domain pay for itself" },
    { hex: "#F2A900", mood: "Curious about something new this week" },
    { hex: "#7B2CBF", mood: "Reading LLM papers at 2 AM" },
    { hex: "#FF5DA2", mood: "35 projects down, 65 to go" },
    { hex: "#111111", mood: "Debugging production. Please hold." },
  ];

  const timeline = [
    ["2016–17", "Class 6", "First Spark", "#FFD166", ["Robotics at Roboshala, an IIT Roorkee summer workshop.", "Tried to build a quadcopter from hobby motors and a thermacol frame."]],
    ["2017–18", "Class 7", "Discovering Web Dev", "#F4A261", ["First HTML and CSS page, SoloLearn tutorials.", "Joined the school computer club."]],
    ["2018–19", "Class 8", "Maker Exploration", "#E76F51", ["Blender, Premiere Pro and Photoshop.", "Built C-I-K-E (Because I Know Everything), a concept search engine.", "Regional newspaper mention for a robotics showcase."]],
    ["2019–20", "Class 9", "Science Competitions", "#E63946", ["1st in science aggregation at the regional level.", "Represented the school at nationals."]],
    ["2020–21", "Class 10", "First Real Web App", "#FF5DA2", ["Full-stack site with COVID-19 safety info and local helplines.", "First project aimed at an everyday problem."]],
    ["2021–22", "Class 11", "Programming Fundamentals", "#C77DFF", ["Python, data types, loops and algorithmic thinking."]],
    ["2022–23", "Class 12", "Data & Senior Wins", "#7B2CBF", ["Pandas, Matplotlib, scikit-learn.", "1st in National Chemistry and Web Dev exhibitions, top 3 in a National Python competition."]],
    ["2023–24", "Freshman", "Early College", "#4361EE", ["Websites for NGOs; Shopify, Twilio, prompt engineering.", "Newsletters and early side projects."]],
    ["2024", "Freshman", "Community & Student Tech", "#4CC9F0", ["Organised hackathons with HackWithIndia and CSIS at MMMUT.", "Mentored juniors and ran coding sessions."]],
    ["2024–25", "Sophomore", "Building Products", "#2EC4B6", ["Founded Laterally Inverted Studio.", "Built and ran Prayukti vLAB for student simulations."]],
    ["2025", "Sophomore", "Startup Ownership", "#2BA84A", ["Co-founded EarnBuddy.io, 500+ users across colleges.", "Learned the gap between building and operating."]],
    ["2025–26", "Junior", "Research & Applied AI", "#90BE6D", ["LLM bias and fairness research, published with Taylor & Francis.", "B.Sc Data Science at IIT Madras (CGPA 8.4) alongside B.Tech CSE."]],
    ["2026", "Junior", "Professional Engineering", "#B5E48C", ["Full Stack Engineer at Exaflair Technologies (Next.js, Fastify, PostgreSQL).", "Growth engineering at Ganges.", "Qualified GATE 2026 in CS & IT."]],
    ["Now", "Senior", "Still Building", "#FAF0DE", ["Full-stack systems, developer tooling and reliable AI apps.", "Still learning, still curious."]],
  ];

  const projects = [
    { hex: "#0062AD", name: "Prayukti vLAB", meta: "React · FastAPI · MongoDB · GCP", body: "A virtual laboratory where colleges and schools run experiments online.", face: "", links: [["Live", "https://mmmut.prayukti.org/"]] },
    { hex: "#F2A900", name: "EarnBuddy", meta: "Co-founder · SaaS", body: "Student earning platform. 500+ users across multiple colleges.", face: "face--tall", links: [] },
    { hex: "#E63946", name: "Caller.work", meta: "Voice AI agents", body: "Voice AI and tool-calling agents for real business use cases.", face: "face--one", links: [] },
    { hex: "#2BA84A", name: "LLM Bias Research", meta: "Taylor & Francis", body: "Detecting bias and measuring fairness in large language models.", face: "face--square", links: [] },
    { hex: "#7B2CBF", name: "Oditor", meta: "Shared AI memory", body: "One memory every AI tool on a team can read and write.", face: "", links: [] },
    { hex: "#111111", name: "Laterally Inverted Studio", meta: "Maker collective", body: "Where the experiments and real-world software get built.", face: "face--tall", links: [] },
  ];

  const socials = [
    ["GitHub", "https://github.com/HeyItsSuyash"],
    ["LinkedIn", "https://www.linkedin.com/in/heyitssuyash"],
    ["X", "https://x.com/HeyItsSuyash"],
    ["Instagram", "https://instagram.com/HeyItsSuyash"],
    ["Bluesky", "https://bsky.app/profile/heyitssuyash.bsky.social"],
    ["Product Hunt", "https://www.producthunt.com/@heyitssuyash"],
  ];

  /* ───────── hero: tap to change color ───────── */
  let moodIdx = 0;
  const heroStage = $("#top"), heroSw = $("#heroSwatch");
  heroSw.addEventListener("click", () => {
    moodIdx = (moodIdx + 1) % moods.length;
    const m = moods[moodIdx];
    heroSw.style.setProperty("--c", m.hex);
    heroStage.dataset.bg = m.hex;
    setBg(m.hex);
    scramble($("#heroHex"), m.hex);
    $("#heroMood").textContent = m.mood;
    $(".hint", heroSw)?.remove();
  });

  function scramble(el, target) {
    const chars = "0123456789ABCDEF"; let f = 0;
    clearInterval(el._s);
    el._s = setInterval(() => {
      f++;
      el.textContent = "#" + [...target.slice(1)].map((ch, i) => (f > i * 2 + 4 ? ch : chars[Math.random() * 16 | 0])).join("");
      if (f > 16) { clearInterval(el._s); el.textContent = target; }
    }, 28);
  }

  /* ───────── background follows the card in view ───────── */
  function setBg(hex) {
    document.body.style.setProperty("--bg", hex);
    document.querySelector('meta[name="theme-color"]').setAttribute("content", hex);
  }
  const bgObs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setBg(e.target.dataset.bg)), { threshold: .5 });
  $$(".stage[data-bg]").forEach(s => bgObs.observe(s));

  /* ───────── timeline ───────── */
  const deck = $("#deck");
  timeline.forEach(([when, stage, title, hex, items], i) => {
    const b = document.createElement("button");
    b.className = "chip"; b.role = "tab"; b.style.setProperty("--chip", hex);
    b.innerHTML = `<span>${esc(when)}</span>`;
    b.setAttribute("aria-label", `${when}: ${title}`);
    b.addEventListener("click", () => pickChip(i));
    b.addEventListener("mouseenter", () => matchMedia("(hover:hover)").matches && pickChip(i));
    deck.appendChild(b);
  });
  function pickChip(i) {
    const [when, stage, title, hex, items] = timeline[i];
    $$(".chip", deck).forEach((c, j) => c.setAttribute("aria-selected", i === j));
    $("#deckHex").textContent = hex;
    $("#deckTitle").textContent = title;
    $("#deckWhen").textContent = `${stage} · ${when}`;
    $("#deckBody").innerHTML = items.map(t => `<li>${esc(t)}</li>`).join("");
  }
  pickChip(timeline.length - 1);

  /* ───────── projects ───────── */
  $("#projects").innerHTML = projects.map(p => `
    <article class="card">
      <div class="swatch" style="--c:${p.hex}"><div class="face ${p.face}"><div class="eyes">${eyesHTML}</div></div></div>
      <div class="label">
        <h3 class="hex">${p.hex}</h3>
        <p class="name">${esc(p.name)}</p>
        <p class="meta">${esc(p.meta)}</p>
        <p class="body">${esc(p.body)}</p>
        ${p.links.length ? `<div class="card-links">${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`).join("")}</div>` : ""}
      </div>
    </article>`).join("");

  /* ───────── domain fund ───────── */
  const goal = C.domainCost || 1199, raised = Math.min(C.raised || 0, goal);
  const pct = Math.round((raised / goal) * 100);
  $("#fundRaised").textContent = inr(C.raised || 0);
  $("#fundGoal").textContent = inr(goal);
  $("#adoptPrice").textContent = inr(C.adoptPrice || 99);
  if (C.renewalDate) $("#fundDate").textContent = new Date(C.renewalDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
  const fundObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $("#jarFill").style.height = Math.max(pct, 3) + "%";
    $("#barFill").style.width = pct + "%";
    let n = 0; const step = () => { n = Math.min(pct, n + Math.max(1, pct / 40)); $("#jarPct").textContent = Math.round(n) + "%"; if (n < pct) requestAnimationFrame(step); };
    step(); fundObs.disconnect();
  }), { threshold: .4 });
  fundObs.observe($("#fund"));

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const upiLink = (amount, note) => `upi://pay?pa=${encodeURIComponent(C.upiId)}&pn=${encodeURIComponent(C.upiName || "")}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;

  function payUPI(amount, note) {
    if (!C.upiId) { toast("Payments open very soon. Check back in a day or two!"); return false; }
    if (isMobile) { location.href = upiLink(amount, note); }
    navigator.clipboard?.writeText(C.upiId).catch(() => {});
    const n = $("#upiNote");
    n.hidden = false;
    n.innerHTML = `UPI ID <b>${esc(C.upiId)}</b> (copied). Note: “${esc(note)}”. Send a screenshot to <a href="https://x.com/HeyItsSuyash" target="_blank" rel="noopener">@HeyItsSuyash</a> and you'll show up here.`;
    toast(isMobile ? "Opening your UPI app…" : "UPI ID copied. Pay from any UPI app.");
    return true;
  }

  const acts = $("#fundActions");
  const addBtn = (label, cls, onClick, href) => {
    const el = document.createElement(href ? "a" : "button");
    el.className = "btn " + (cls || ""); el.textContent = label;
    if (href) { el.href = href; el.target = "_blank"; el.rel = "noopener"; }
    if (onClick) el.addEventListener("click", onClick);
    acts.appendChild(el);
  };
  [49, 199, 499].forEach((a, i) => addBtn(`Chip in ${inr(a)}`, i ? "btn--ghost" : "", () => payUPI(a, "suyashshukla.com domain fund")));
  if (C.buyMeACoffee) addBtn("Buy me a coffee ☕", "btn--ghost", null, C.buyMeACoffee);
  if (C.githubSponsors) addBtn("GitHub Sponsors", "btn--ghost", null, C.githubSponsors);
  if (C.bookCall) addBtn("Hire me / book a call", "btn--ghost", null, C.bookCall);
  else addBtn("Hire me", "btn--ghost", null, "https://www.linkedin.com/in/heyitssuyash");

  /* ───────── adopt a color ───────── */
  const wall = $("#wall");
  const wallCard = (a, ghost) => `
    <article class="card wall-card in ${ghost ? "ghost" : ""}">
      <div class="swatch" style="--c:${esc(a.hex)}"></div>
      <div class="label">
        <h3 class="hex">${esc(a.hex.toUpperCase())}</h3>
        <p class="name">${esc(a.name)}</p>
        ${a.note ? `<p class="meta">${esc(a.note)}</p>` : ""}
      </div>
    </article>`;
  const renderWall = list => {
    const pending = JSON.parse(localStorage.getItem("adoptPending") || "null");
    wall.innerHTML = list.map(a => wallCard(a)).join("") + (pending ? wallCard({ ...pending, note: "Pending. Goes live once the payment lands." }, true) : "");
  };
  const fallback = [{ hex: "#0062AD", name: "Suyash", note: "The first one. Paid in sleepless nights." }];
  fetch("data/adopters.json").then(r => r.json()).then(renderWall).catch(() => renderWall(fallback));

  $("#adoptGo").addEventListener("click", () => {
    const hex = $("#adoptPicker").value.toUpperCase();
    const name = $("#adoptName").value.trim();
    if (!name) { $("#adoptName").focus(); toast("Put your name on it first."); return; }
    const ok = payUPI(C.adoptPrice || 99, `Adopt ${hex} - ${name}`.slice(0, 50));
    localStorage.setItem("adoptPending", JSON.stringify({ hex, name }));
    fetch("data/adopters.json").then(r => r.json()).then(renderWall).catch(() => renderWall(fallback));
    if (ok && !isMobile) document.getElementById("fund").scrollIntoView();
  });

  /* ───────── contact ───────── */
  $("#links").innerHTML = socials.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join("")
    + (C.email ? `<a href="mailto:${esc(C.email)}">Email</a>` : "");

  /* ───────── reveal on scroll ───────── */
  const revObs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add("in"), revObs.unobserve(e.target))), { threshold: .15 });
  $$(".card").forEach(c => revObs.observe(c));

  /* ───────── eyes that follow you ───────── */
  let px = innerWidth / 2, py = innerHeight / 3, lastMove = 0;
  const move = (x, y) => { px = x; py = y; lastMove = performance.now(); };
  addEventListener("pointermove", e => move(e.clientX, e.clientY), { passive: true });
  addEventListener("touchmove", e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  addEventListener("pointerdown", e => move(e.clientX, e.clientY), { passive: true });

  function frame(t) {
    let tx = px, ty = py;
    if (t - lastMove > 3500) { // idle: look around on their own
      tx = innerWidth / 2 + Math.cos(t / 1300) * innerWidth * .35;
      ty = innerHeight / 2 + Math.sin(t / 1700) * innerHeight * .3;
    }
    $$(".eye").forEach(eye => {
      const r = eye.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy) || 1;
      const max = r.width * .3, k = Math.min(1, d / (r.width * 2.5)) * max;
      const p = eye.firstElementChild;
      const ox = (dx / d) * k, oy = (dy / d) * k;
      p._x = (p._x ?? 0) + (ox - (p._x ?? 0)) * .22;
      p._y = (p._y ?? 0) + (oy - (p._y ?? 0)) * .22;
      p.style.transform = `translate(${p._x}px, ${p._y}px)`;
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // blink every few seconds, each pair together
  (function blink() {
    $$(".eyes").forEach(pair => {
      if (Math.random() < .55) {
        const eyes = $$(".eye", pair);
        eyes.forEach(e => e.classList.add("blink"));
        setTimeout(() => eyes.forEach(e => e.classList.remove("blink")), 140);
      }
    });
    setTimeout(blink, 2200 + Math.random() * 2800);
  })();
})();
