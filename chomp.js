/* Weeks grid + chomper game.
   Every square is one week I have left (40 years). Bloop roams the edge of the grid;
   catch it and you play: eat weeks, dodge deadlines. One life, no continues. */
(function () {
  "use strict";
  var INK = "#0A0A0A", PAPER = "#FAF0DE", BLUE = "#0062AD", MUSTARD = "#F2A900", TOMATO = "#E4572E", NAVY = "#00335A";

  window.ChompGrid = function (cv, opts) {
    var ctx = cv.getContext("2d"), weeks = opts.weeks, tip = opts.tip, meta = opts.meta, reduce = opts.reduce;
    var box = cv.parentNode, W = 0, H = 0, cols = 104, rows = 20, step = 12, pad = 24, dpr = 1;
    var mode = "idle", visible = false, raf = 0, last = 0;
    var roam = 0;                               // distance travelled along the perimeter
    var eaten, score, player, chasers, nextDir, moveEvery, chaseEvery, accP, accC, over, overAt;

    function layout() {
      W = cv.clientWidth; cols = W >= 700 ? 104 : 52; rows = Math.ceil(weeks / cols);
      pad = W >= 700 ? 32 : 24; step = (W - pad * 2) / cols; H = rows * step + pad * 2;
      dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (meta) meta.textContent = weeks.toLocaleString("en-IN") + " weeks · 40 years · one row is " + (cols === 104 ? "two years" : "one year");
      draw(0);
    }

    /* ── drawing ── */
    function cellXY(i) { return [pad + (i % cols) * step + step / 2, pad + Math.floor(i / cols) * step + step / 2]; }
    function drawWeeks() {
      var s = Math.max(2, step * .56);
      for (var i = 0; i < weeks; i++) {
        if (eaten && eaten[i]) continue;
        var p = cellXY(i);
        if (i === 0) { ctx.fillStyle = MUSTARD; ctx.fillRect(p[0] - s * .7, p[1] - s * .7, s * 1.4, s * 1.4); continue; }
        ctx.fillStyle = "rgba(250,240,222,.62)"; ctx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s);
      }
    }
    function bloop(x, y, r, ang, t) {
      var open = reduce ? .22 : .06 + Math.abs(Math.sin(t / 90)) * .3;   // mouth, in half-turns
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      // paper halo so blue reads on navy
      ctx.beginPath(); ctx.arc(0, 0, r + 2.5, open * Math.PI, (2 - open) * Math.PI); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = PAPER; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, r, open * Math.PI, (2 - open) * Math.PI); ctx.lineTo(0, 0); ctx.closePath();
      ctx.fillStyle = BLUE; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.lineJoin = "round"; ctx.stroke();
      // round teeth on both lips
      var tr = Math.max(1.6, r * .2), a1 = open * Math.PI, d = r * .62;
      ctx.fillStyle = PAPER; ctx.lineWidth = 1.2;
      [[Math.cos(a1) * d, Math.sin(a1) * d], [Math.cos(-a1) * d, Math.sin(-a1) * d]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], tr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // eye (flip it so Bloop is never upside down)
      var ey = Math.cos(ang) < -.1 ? r * .45 : -r * .45;
      ctx.beginPath(); ctx.arc(r * .05, ey, r * .3, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * .12, ey, r * .14, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
      ctx.restore();
    }
    function deadline(x, y, r, t, k) {
      ctx.save(); ctx.translate(x, y + Math.sin(t / 120 + k) * 1.2);
      ctx.beginPath(); ctx.arc(0, 0, r + 2, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = TOMATO; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * .62, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke();
      ctx.lineCap = "round"; ctx.lineWidth = 1.6;
      var a = t / 160 + k, b = t / 1900 + k;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * .5, Math.sin(a) * r * .5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(b) * r * .34, Math.sin(b) * r * .34); ctx.stroke();
      // two little bells
      ctx.fillStyle = INK; [-.8, .8].forEach(function (s) { ctx.beginPath(); ctx.arc(Math.sin(s) * r * .95, -Math.cos(s) * r * .95, r * .2, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
    }
    function perimeterPoint(dist) {
      var inset = pad / 2, w = W - inset * 2, h = H - inset * 2, L = 2 * (w + h), d = ((dist % L) + L) % L;
      if (d < w) return [inset + d, inset, 0];
      d -= w; if (d < h) return [W - inset, inset + d, Math.PI / 2];
      d -= h; if (d < w) return [W - inset - d, H - inset, Math.PI];
      d -= w; return [inset, H - inset - d, -Math.PI / 2];
    }
    var DIRS = { r: [1, 0, 0], l: [-1, 0, Math.PI], d: [0, 1, Math.PI / 2], u: [0, -1, -Math.PI / 2] };
    function lerpPos(o, f) {
      var dx = o.x - o.px, dy = o.y - o.py;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) f = 1;           // wrapped: no tween across the board
      return [pad + (o.px + dx * f) * step + step / 2, pad + (o.py + dy * f) * step + step / 2];
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      drawWeeks();
      var r = Math.max(8, Math.min(13, step * .95));
      if (mode === "idle") {
        var p = perimeterPoint(roam);
        bloop(p[0], p[1], r, p[2], t);
      } else {
        var pp = lerpPos(player, Math.min(1, accP / moveEvery));
        chasers.forEach(function (c, k) { var q = lerpPos(c, Math.min(1, accC / chaseEvery)); deadline(q[0], q[1], r * .9, t, k * 2); });
        bloop(pp[0], pp[1], r, DIRS[player.dir][2], t);
        if (mode === "over") {
          ctx.fillStyle = "rgba(0,51,90,.86)"; ctx.fillRect(0, 0, W, H);
          ctx.textAlign = "center"; ctx.fillStyle = PAPER;
          var big = Math.min(44, W / 14);
          ctx.font = "800 " + big + "px 'Bricolage Grotesque', sans-serif";
          ctx.fillText(over.title, W / 2, H / 2 - big * .35);
          ctx.font = "500 " + Math.max(14, big * .38) + "px 'Bricolage Grotesque', sans-serif";
          ctx.fillText(over.line, W / 2, H / 2 + big * .45);
          ctx.font = "400 11px 'JetBrains Mono', monospace"; ctx.fillStyle = MUSTARD;
          ctx.fillText("CLICK TO PLAY AGAIN · ESC TO LEAVE", W / 2, H / 2 + big * 1.25);
        }
      }
    }

    /* ── game ── */
    function idx(x, y) { return y * cols + x; }
    function inBoard(x, y) { return idx(x, y) < weeks; }
    function start() {
      mode = "play"; eaten = new Uint8Array(weeks); score = 0; nextDir = "r"; accP = 0; accC = 0;
      moveEvery = cols === 104 ? 70 : 92; chaseEvery = moveEvery * 2.1;
      var sy = Math.floor(rows / 2);
      player = { x: 2, y: sy, px: 2, py: sy, dir: "r" };
      chasers = [{ x: cols - 3, y: 1 }, { x: cols - 3, y: rows - 2 }].map(function (c) { c.px = c.x; c.py = c.y; return c; });
      eat(player.x, player.y);
      box.classList.add("playing"); cv.style.touchAction = "none";
      setTip("Arrows, WASD or swipe · Esc to quit · 0 weeks eaten");
      var rect = box.getBoundingClientRect();
      if (rect.top < 60 || rect.bottom > innerHeight) box.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      loop();
    }
    function stop() {
      mode = "idle"; eaten = null; box.classList.remove("playing"); cv.style.touchAction = "";
      setTip("Catch Bloop to play"); draw(performance.now()); if (visible) loop();
    }
    function eat(x, y) {
      var i = idx(x, y); if (!eaten[i]) { eaten[i] = 1; score++; if (i === 0) score += 9; }
    }
    function wrap(o, d) {
      var x = (o.x + DIRS[d][0] + cols) % cols, y = (o.y + DIRS[d][1] + rows) % rows;
      if (!inBoard(x, y)) { if (DIRS[d][1]) y = DIRS[d][1] > 0 ? 0 : rows - 2; else x = DIRS[d][0] > 0 ? 0 : (weeks - 1) % cols; }
      return [x, y];
    }
    function dist(a, b) {
      var dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
      return Math.min(dx, cols - dx) + Math.min(dy, rows - dy);
    }
    function stepPlayer() {
      player.px = player.x; player.py = player.y; player.dir = nextDir;
      var n = wrap(player, player.dir); player.x = n[0]; player.y = n[1]; eat(player.x, player.y);
    }
    function stepChasers() {
      chasers.forEach(function (c) {
        c.px = c.x; c.py = c.y;
        var best = null, bd = 1e9;
        Object.keys(DIRS).forEach(function (d) {
          var n = wrap(c, d), dd = dist({ x: n[0], y: n[1] }, player) + Math.random() * 2.4;
          if (dd < bd) { bd = dd; best = n; }
        });
        c.x = best[0]; c.y = best[1];
      });
    }
    function caught() {
      return chasers.some(function (c) {
        return (c.x === player.x && c.y === player.y) || (c.x === player.px && c.y === player.py && c.px === player.x && c.py === player.y);
      });
    }
    function end(won) {
      mode = "over"; overAt = performance.now();
      over = won ? { title: "You ate all 2,080 weeks.", line: "Now go live them." }
                 : { title: "Caught by a deadline.", line: "You ate " + score.toLocaleString("en-IN") + " weeks. One life, no continues." };
      setTip(won ? "Unreal. Esc to leave" : "Esc to leave · click to retry");
    }
    function tick(dt) {
      accP += dt; accC += dt;
      while (accP >= moveEvery) { accP -= moveEvery; stepPlayer(); if (caught()) return end(false); }
      while (accC >= chaseEvery) { accC -= chaseEvery; stepChasers(); if (caught()) return end(false); }
      // the longer you survive, the more deadlines show up
      var want = Math.min(6, 2 + Math.floor(score / 160));
      if (chasers.length < want) { var c = { x: player.x < cols / 2 ? cols - 2 : 1, y: player.y < rows / 2 ? rows - 2 : 1 }; c.px = c.x; c.py = c.y; chasers.push(c); }
      chaseEvery = Math.max(moveEvery * 1.25, moveEvery * 2.1 - score * .12);
      setTip("Esc to quit · " + score.toLocaleString("en-IN") + " weeks eaten");
      if (score >= weeks + 9) end(true);
    }
    function loop() {
      cancelAnimationFrame(raf); last = performance.now();
      raf = requestAnimationFrame(function f(now) {
        var dt = Math.min(64, now - last); last = now;
        if (mode === "idle") { if (!visible) return; if (!reduce) roam += dt * .07; }
        else if (mode === "play") tick(dt);
        draw(now);
        if (mode === "over" && now - overAt > 400 && !visible) return;
        raf = requestAnimationFrame(f);
      });
    }
    function setTip(s) { if (tip) tip.textContent = s; }

    /* ── input ── */
    function hitsBloop(e) {
      var b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, p = perimeterPoint(roam);
      return Math.hypot(x - p[0], y - p[1]) < 30;
    }
    cv.addEventListener("click", function (e) {
      if (mode === "idle" && hitsBloop(e)) start();
      else if (mode === "over" && performance.now() - overAt > 500) start();
    });
    cv.addEventListener("mousemove", function (e) { if (mode === "idle") cv.style.cursor = hitsBloop(e) ? "pointer" : ""; });
    if (tip) tip.addEventListener("click", function () { if (mode !== "play") start(); });
    var KEYS = { ArrowRight: "r", ArrowLeft: "l", ArrowUp: "u", ArrowDown: "d", d: "r", a: "l", w: "u", s: "d", D: "r", A: "l", W: "u", S: "d" };
    addEventListener("keydown", function (e) {
      if (mode === "idle") return;
      if (e.key === "Escape") { e.preventDefault(); return stop(); }
      if (KEYS[e.key] && mode === "play") { e.preventDefault(); nextDir = KEYS[e.key]; }
    });
    var t0 = null;
    cv.addEventListener("touchstart", function (e) { if (mode === "play") { t0 = e.touches[0]; } }, { passive: true });
    cv.addEventListener("touchmove", function (e) { if (mode === "play") e.preventDefault(); }, { passive: false });
    cv.addEventListener("touchend", function (e) {
      if (mode !== "play" || !t0) return;
      var t = e.changedTouches[0], dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY; t0 = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      nextDir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u");
    });

    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && mode === "idle") loop(); }).observe(cv);
    var lastW = 0;
    new ResizeObserver(function () { if (cv.clientWidth === lastW) return; lastW = cv.clientWidth; if (mode !== "idle") stop(); layout(); }).observe(cv);
  };
})();
