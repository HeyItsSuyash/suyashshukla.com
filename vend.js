/* The Suyash-o-matic: the hire section as a vending machine.
   Pick a code, the coil turns, the item drops, a receipt prints with the real next step. */
(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {}, mail = cfg.email || "yolo@suyashshukla.com";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var vend = $("#vend"); if (!vend) return;
  var led = $("#vendLed"), tray = $("#trayDrop"), receipt = $("#receipt");

  var ITEMS = {
    A1: { name: "Hire me", note: "Full-stack and applied AI roles.", rows: [["Type", "Full-time · internship"], ["Stack", "Next.js, FastAPI, Postgres, LangGraph"], ["Price", "Free to ask"]], total: "One conversation", cta: "Let's talk", href: "mailto:" + mail },
    B1: { name: "Build with me", note: "Websites, automations and AI tools for small businesses.", rows: [["Type", "Freelance"], ["For", "Small businesses, founders"], ["Price", "from ₹[YOUR PRICE]"]], total: "A shipped thing", cta: "Start a project", href: "mailto:" + mail + "?subject=Project" },
    C1: { name: "1:1 call", note: "Career, college, project or portfolio review.", rows: [["Length", "30 minutes"], ["Format", "Video call"], ["Price", "₹[YOUR PRICE]"]], total: "Clarity", cta: "Book a call", href: cfg.bookCall || "mailto:" + mail + "?subject=1:1%20call" }
  };
  var SOLD = { D1: "Sold out. Forever.", E1: "Exposure doesn't pay rent.", F1: "Nice try." };

  var idle = ["Pick a snack", "Open to work", "", "Try D1. I dare you"], li = 0, idleTimer, busy = false, current = null, receiptNo = 41;
  function say(s) { led.textContent = s; }
  function idleLoop() {
    clearInterval(idleTimer);
    idleTimer = setInterval(function () { if (!busy) say(idle[li = (li + 1) % idle.length] || fundLine()); }, 2800);
  }
  function fundLine() { return "₹" + (cfg.raised || 0).toLocaleString("en-IN") + " of ₹" + (cfg.domainCost || 1199).toLocaleString("en-IN") + " for the domain"; }

  function pick(code) {
    if (busy) return;
    var slot = $('.slot[data-code="' + code + '"]', vend);
    if (SOLD[code]) {
      say(SOLD[code]);
      slot.classList.remove("nope"); void slot.offsetWidth; slot.classList.add("nope");
      return;
    }
    if (current === code) { flash(); return; }
    busy = true; say("Vending " + code + "…");
    // put the last one back on its shelf
    if (current) { var old = $('.slot[data-code="' + current + '"]', vend); old.classList.remove("gone"); old.classList.add("restock"); setTimeout(function () { old.classList.remove("restock"); }, 600); }
    tray.innerHTML = ""; receipt.classList.remove("printed");
    current = code;
    var item = $(".item", slot);
    slot.classList.add("turning");
    var glass = $(".vend-glass", vend).getBoundingClientRect(), r = item.getBoundingClientRect();
    var dy = glass.bottom - r.top + 10;
    var fall = reduce ? null : item.animate([
      { transform: "translateY(0) rotate(0)" },
      { transform: "translateY(-4px) translateZ(0) scale(1.06) rotate(-2deg)", offset: .35 },
      { transform: "translateY(" + dy + "px) rotate(16deg) scale(.96)" }
    ], { duration: 950, easing: "cubic-bezier(.55,0,.8,.2)", fill: "forwards" });
    setTimeout(function () {
      slot.classList.remove("turning"); slot.classList.add("gone");
      if (fall) fall.cancel();
      var clone = item.cloneNode(true); clone.classList.add("in-tray"); tray.appendChild(clone);
      say("Enjoy ✦"); printReceipt(code);
      busy = false;
    }, reduce ? 0 : 960);
  }
  function flash() { receipt.classList.remove("nudge"); void receipt.offsetWidth; receipt.classList.add("nudge"); }

  function printReceipt(code) {
    var it = ITEMS[code], d = new Date(), p = $(".receipt-paper", receipt);
    p.innerHTML = "";
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; p.appendChild(e); return e; }
    el("p", "mono r-head", "Suyash-o-matic · receipt #" + String(++receiptNo).padStart(4, "0"));
    el("p", "mono r-date", d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + " · " + code);
    el("h3", "r-name", it.name);
    el("p", "r-note", it.note);
    var dl = el("dl", "r-rows");
    it.rows.forEach(function (row) { var dt = document.createElement("dt"); dt.textContent = row[0]; var dd = document.createElement("dd"); dd.textContent = row[1]; dl.appendChild(dt); dl.appendChild(dd); });
    var tot = el("p", "r-total"); var a = document.createElement("span"); a.className = "mono"; a.textContent = "Total"; var b = document.createElement("b"); b.textContent = it.total; tot.appendChild(a); tot.appendChild(b);
    var btn = el("a", "btn hot r-cta", it.cta); btn.href = it.href;
    el("p", "mono r-foot", "Thank you. Come again.");
    void receipt.offsetWidth; receipt.classList.add("printed");
  }

  vend.addEventListener("click", function (e) {
    var b = e.target.closest("[data-code]"); if (b) pick(b.getAttribute("data-code"));
  });
  receipt.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pick]"); if (b) pick(b.getAttribute("data-pick"));
  });
  var fb = $("#fundBar"); if (fb) setTimeout(function () { fb.style.width = Math.min(100, (cfg.raised || 0) / (cfg.domainCost || 1199) * 100) + "%"; }, 400);
  var ft = $("#fundText"); if (ft) ft.textContent = "₹" + (cfg.raised || 0).toLocaleString("en-IN") + " / ₹" + (cfg.domainCost || 1199).toLocaleString("en-IN");
  idleLoop();
})();
