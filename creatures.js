// Creatures: hand-drawn, frame-by-frame, built from parts (body, mouth, teeth, eyes, arms, legs, props).
// Every action is its own list of drawn frames played at 12 fps. Lines "boil" between three
// jittered drawings, like pencil animation. Drag them, throw them, drop them on things, poke them.
(function () {
  "use strict";
  var INK = "#0A0A0A", PAPER = "#FAF0DE", FPS = 12;
  var W = 120, H = 140, FEET = 132;         // viewBox; feet rest on y = 132
  var SIZE = 104;                           // rendered width in px
  var SCALE = SIZE / W, FEET_PX = FEET * SCALE;

  /* ── seeded noise so each boil frame is a fixed drawing ── */
  function rnd(seed) { var x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }
  function j(seed, amp) { return (rnd(seed) - 0.5) * 2 * amp; }

  /* ── body outlines as polar shapes ── */
  var SHAPES = {
    round: function (t) { return [40 * Math.cos(t), 40 * Math.sin(t)]; },
    bean: function (t) { return [31 * Math.cos(t), 46 * Math.sin(t)]; },
    squat: function (t) { var c = Math.cos(t), s = Math.sin(t); return [44 * Math.sign(c) * Math.pow(Math.abs(c), .5), 32 * Math.sign(s) * Math.pow(Math.abs(s), .5)]; },
    pear: function (t) { var s = Math.sin(t); return [34 * Math.cos(t) * (1 + .2 * s), 42 * s]; }
  };
  // closed smooth path through points (Catmull-Rom to Bezier)
  function smooth(p) {
    var n = p.length, d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1);
    for (var i = 0; i < n; i++) {
      var p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d + "Z";
  }
  function bodyPath(c, boil) {
    var pts = [], N = 22, f = SHAPES[c.shape];
    for (var i = 0; i < N; i++) {
      var t = i / N * Math.PI * 2, xy = f(t);
      pts.push([c.cx + xy[0] + j(boil * 97 + i, 1.3), c.cy + xy[1] + j(boil * 53 + i * 7, 1.3)]);
    }
    return smooth(pts);
  }
  function line(x1, y1, x2, y2, bend, boil, k) {
    var mx = (x1 + x2) / 2 + bend + j(boil * 31 + k, 1.4), my = (y1 + y2) / 2 + j(boil * 17 + k, 1.4);
    return "M" + (x1 + j(boil + k, .8)).toFixed(1) + " " + y1.toFixed(1) + "Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + (x2 + j(boil * 3 + k, .9)).toFixed(1) + " " + (y2 + j(boil * 5 + k, .9)).toFixed(1);
  }
  function rad(a) { return a * Math.PI / 180; }

  /* ── the cast ── */
  var CAST = [
    { id: "bloop", name: "Bloop", color: "#0062AD", shape: "round", cx: 60, cy: 82, mouthY: 92, mouthW: 30, eyeY: 72, eyeDX: 13, armY: 86, armX: 38, hipX: 12, hipY: 118, trick: "jump", home: "#featured h2", homeX: 0.72, says: ["boing!", "again!", "hehe"] },
    { id: "zap", name: "Zap", color: "#F2A900", shape: "bean", cx: 60, cy: 74, mouthY: 86, mouthW: 24, eyeY: 62, eyeDX: 11, armY: 80, armX: 30, hipX: 10, hipY: 117, trick: "spin", home: "#featured .lesson", homeX: 0.86, says: ["zzzap!", "wheee", "faster!"] },
    { id: "pitch", name: "Pitch", color: "#E4572E", shape: "squat", cx: 60, cy: 92, mouthY: 98, mouthW: 38, eyeY: 82, eyeDX: 16, armY: 94, armX: 43, hipX: 16, hipY: 121, trick: "shout", home: "#hire h2", homeX: 0.8, says: ["HIRE HIM!", "listen!", "big idea!"] },
    { id: "nerdle", name: "Nerdle", color: "#4D91C6", shape: "pear", cx: 60, cy: 82, mouthY: 94, mouthW: 26, eyeY: 72, eyeDX: 11, armY: 90, armX: 38, hipX: 13, hipY: 121, trick: "read", home: "#path h2", homeX: 0.85, says: ["fun fact!", "page 41", "hmm, yes"] }
  ];

  /* ── actions: every entry is one drawn frame ──
     a = arm angles [left, right] (0 hangs down, 90 sideways, 170 up) · l = leg angles
     sx/sy squash-stretch about the feet · dy/dx shift · r rotation · m mouth · e eyes · p prop */
  var D = { a: [18, 18], l: [4, 4], sx: 1, sy: 1, dy: 0, dx: 0, r: 0, m: "open", e: "dot", p: null };
  function F(o) { var f = {}; for (var k in D) f[k] = D[k]; for (k in o) f[k] = o[k]; return f; }
  var ACTIONS = {
    idle: { loop: true, frames: [F({}), F({ sy: 1.02, sx: .99 }), F({ sy: 1.035, sx: .985, a: [20, 20] }), F({ sy: 1.02, sx: .99 }), F({}), F({}), F({ e: "closed" }), F({})] },
    hover: { loop: true, frames: [F({ a: [18, 120], m: "smile", e: "happy" }), F({ a: [18, 150], m: "smile", e: "happy" }), F({ a: [18, 165], m: "open", e: "happy" }), F({ a: [18, 140], m: "smile", e: "happy" })] },
    grab: { loop: true, frames: [F({ a: [160, 150], l: [22, -12], m: "o", e: "wide", sy: 1.08, sx: .94, p: "sweat" }), F({ a: [150, 165], l: [-12, 24], m: "o", e: "wide", sy: 1.1, sx: .93 }), F({ a: [165, 155], l: [18, -6], m: "wide", e: "wide", sy: 1.08, sx: .94, p: "sweat" })] },
    fall: { loop: true, frames: [F({ a: [170, 160], l: [28, 18], m: "wide", e: "wide", sy: 1.12, sx: .92 }), F({ a: [155, 175], l: [16, 30], m: "wide", e: "wide", sy: 1.14, sx: .91 })] },
    land: { next: "idle", frames: [F({ sy: .6, sx: 1.32, a: [70, 70], l: [40, 40], m: "chomp", e: "closed", p: "dust" }), F({ sy: .78, sx: 1.18, a: [50, 50], l: [25, 25], m: "chomp", e: "closed", p: "dust2" }), F({ sy: 1.14, sx: .9, a: [10, 10], m: "open", e: "wide" }), F({ sy: 1.04, sx: .97 }), F({ sy: .97, sx: 1.02 }), F({})] },
    dizzy: { next: "idle", frames: [F({ e: "x", m: "wide", r: -6, p: "stars" }), F({ e: "x", m: "wide", r: 6, p: "stars2" }), F({ e: "x", m: "o", r: -5, p: "stars" }), F({ e: "x", m: "o", r: 5, p: "stars2" }), F({ e: "closed", m: "smile" }), F({})] },
    jump: { next: "idle", frames: [F({ sy: .8, sx: 1.14, a: [40, 40], m: "smile" }), F({ dy: -26, sy: 1.16, sx: .9, a: [160, 160], l: [10, 10], m: "wide", e: "happy" }), F({ dy: -44, sy: 1.04, a: [170, 170], m: "chomp", e: "happy", p: "hearts" }), F({ dy: -48, a: [165, 165], m: "wide", e: "happy", p: "hearts" }), F({ dy: -44, a: [170, 170], m: "chomp", e: "happy", p: "hearts" }), F({ dy: -26, sy: 1.1, sx: .93, a: [120, 120], m: "open" }), F({ sy: .76, sx: 1.2, a: [60, 60], m: "chomp", p: "dust" }), F({ sy: 1.05, sx: .97 }), F({})] },
    spin: { next: "idle", frames: [F({ sy: .85, sx: 1.1, m: "smile" }), F({ r: 0, sx: .2, a: [90, 90], m: "wide", p: "bolt" }), F({ r: 0, sx: -1, a: [120, 120], m: "wide", e: "happy", p: "bolt" }), F({ r: 0, sx: -.2, a: [90, 90], m: "wide", p: "bolt2" }), F({ sx: 1, a: [120, 120], m: "wide", e: "happy", p: "bolt2" }), F({ sx: .2, a: [90, 90], m: "wide" }), F({ sx: -1, a: [120, 120], m: "chomp", e: "happy", p: "bolt" }), F({ sx: .2 }), F({ sy: .85, sx: 1.12, e: "x", p: "stars" }), F({ e: "x", r: 5, p: "stars2" }), F({})] },
    shout: { next: "idle", frames: [F({ sy: .9, sx: 1.06, a: [30, 30], m: "smile" }), F({ sy: 1.1, sx: .96, a: [100, 150], m: "wide", e: "wide", p: "excl" }), F({ sy: 1.12, sx: .95, dx: -2, a: [100, 160], m: "wide", e: "wide", p: "excl2" }), F({ sy: 1.12, sx: .95, dx: 2, a: [100, 150], m: "wide", e: "wide", p: "excl" }), F({ sy: 1.1, sx: .96, dx: -2, a: [100, 160], m: "wide", e: "wide", p: "excl2" }), F({ sy: 1.04, a: [60, 60], m: "open" }), F({})] },
    read: { next: "idle", frames: [F({ a: [60, 60], m: "smile", e: "closed", p: "book" }), F({ a: [62, 58], m: "smile", e: "down", p: "book" }), F({ a: [60, 60], m: "smile", e: "down", p: "book2" }), F({ a: [58, 62], m: "smile", e: "down", p: "book" }), F({ a: [60, 60], m: "o", e: "wide", p: "bulb" }), F({ a: [150, 60], m: "wide", e: "happy", p: "bulb" }), F({ a: [140, 60], m: "smile", e: "happy", p: "bulb" }), F({})] }
  };

  /* ── draw one frame ── */
  function drawMouth(c, f, b) {
    var x = 60, y = c.mouthY, w = c.mouthW, s = "";
    if (f.m === "smile") return '<path d="' + line(x - w / 2, y, x + w / 2, y, 0, b, 70).replace(/Q([\d.\-]+) ([\d.\-]+)/, function (_, qx, qy) { return "Q" + qx + " " + (+qy + 9).toFixed(1); }) + '" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>';
    var depth = { open: 15, wide: 22, chomp: 5, o: 0 }[f.m];
    if (f.m === "o") {
      s += '<ellipse cx="' + (x + j(b, .6)) + '" cy="' + (y + 4) + '" rx="' + (7 + j(b * 3, .5)) + '" ry="' + (9 + j(b * 5, .5)) + '" fill="' + INK + '"/>';
      s += '<circle cx="' + x + '" cy="' + (y - 2) + '" r="3" fill="' + PAPER + '"/>';
      return s;
    }
    if (f.m === "wide") w *= 1.2;
    var x1 = x - w / 2, x2 = x + w / 2;
    s += '<path d="M' + (x1 + j(b, .7)).toFixed(1) + " " + y + "Q" + x + " " + (y - 2 + j(b * 2, .8)).toFixed(1) + " " + (x2 + j(b * 4, .7)).toFixed(1) + " " + y +
      "Q" + (x2 - 2) + " " + (y + depth) + " " + x + " " + (y + depth + j(b * 6, .9)).toFixed(1) + "Q" + (x1 + 2) + " " + (y + depth) + " " + x1.toFixed(1) + " " + y + 'Z" fill="' + INK + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
    // round teeth along the top
    var n = Math.max(3, Math.round(w / 8)), r = Math.min(3.6, w / n / 2.2);
    for (var i = 0; i < n; i++) {
      var tx = x1 + (i + .5) * (w / n);
      s += '<circle cx="' + (tx + j(b * 11 + i, .3)).toFixed(1) + '" cy="' + (y + r * .7).toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + PAPER + '"/>';
    }
    if (f.m === "chomp") for (i = 0; i < n - 1; i++) s += '<circle cx="' + (x1 + (i + 1) * (w / n)).toFixed(1) + '" cy="' + (y + depth) + '" r="' + (r * .8).toFixed(1) + '" fill="' + PAPER + '"/>';
    else s += '<path d="M' + (x - w * .22) + " " + (y + depth - 3) + "Q" + x + " " + (y + depth - 8) + " " + (x + w * .22) + " " + (y + depth - 3) + '" fill="none" stroke="' + c.color + '" stroke-width="3" stroke-linecap="round" opacity=".9"/>';
    return s;
  }
  function drawEyes(c, f, b) {
    var s = "";
    [-1, 1].forEach(function (side, k) {
      var x = 60 + side * c.eyeDX + j(b * 13 + k, .5), y = c.eyeY + j(b * 7 + k, .5);
      var st = ' fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"';
      if (f.e === "dot") s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="4.2" ry="5" fill="' + INK + '"/>';
      else if (f.e === "wide") s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + (y - 1).toFixed(1) + '" rx="5" ry="6.4" fill="' + INK + '"/>';
      else if (f.e === "down") s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + (y + 3).toFixed(1) + '" rx="4" ry="3.4" fill="' + INK + '"/>';
      else if (f.e === "closed") s += '<path d="M' + (x - 5) + " " + y + "Q" + x + " " + (y + 4) + " " + (x + 5) + " " + y + '"' + st + "/>";
      else if (f.e === "happy") s += '<path d="M' + (x - 5) + " " + (y + 2) + "Q" + x + " " + (y - 5) + " " + (x + 5) + " " + (y + 2) + '"' + st + "/>";
      else if (f.e === "x") s += '<path d="M' + (x - 4) + " " + (y - 4) + "L" + (x + 4) + " " + (y + 4) + "M" + (x + 4) + " " + (y - 4) + "L" + (x - 4) + " " + (y + 4) + '"' + st + "/>";
    });
    return s;
  }
  function drawLimbs(c, f, b) {
    var s = "", st = ' fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"';
    [-1, 1].forEach(function (side, k) {
      var ang = rad(f.a[k]), sx = 60 + side * c.armX, sy = c.armY, L = 24;
      var ex = sx + side * Math.sin(ang) * L, ey = sy + Math.cos(ang) * L;
      s += '<path d="' + line(sx, sy, ex, ey, side * 3, b, 40 + k) + '"' + st + "/>";
      s += '<circle cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" r="3.6" fill="' + INK + '"/>';
      var la = rad(f.l[k]), hx = 60 + side * c.hipX, hy = c.hipY, LL = FEET - c.hipY;
      var fx = hx + side * Math.sin(la) * LL, fy = hy + Math.cos(la) * LL;
      s += '<path d="' + line(hx, hy, fx, fy, 0, b, 50 + k) + '"' + st + "/>";
      s += '<ellipse cx="' + (fx + side * 3).toFixed(1) + '" cy="' + fy.toFixed(1) + '" rx="6" ry="3.2" fill="' + INK + '"/>';
    });
    return s;
  }
  function drawProp(c, p, b) {
    if (!p) return "";
    var st = ' fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
    var y0 = c.cy - 52;
    switch (p) {
      case "sweat": return '<path d="M98 ' + (y0 + 18) + 'q5 8 0 11q-5 -3 0 -11z" fill="#4D91C6" stroke="' + INK + '" stroke-width="2"/>';
      case "dust": return '<path d="M14 128q-6 -4 -2 -9M106 128q6 -4 2 -9M8 132h10M102 132h10"' + st + "/>";
      case "dust2": return '<path d="M6 124q-5 -5 0 -9M114 124q5 -5 0 -9"' + st + ' opacity=".6"/>';
      case "stars": return '<path d="M30 ' + y0 + 'l3 6l6 1l-5 4l1 6l-5 -3l-5 3l1 -6l-5 -4l6 -1z M86 ' + (y0 - 6) + 'l2 5l5 1l-4 3l1 5l-4 -2l-4 2l1 -5l-4 -3l5 -1z" fill="#F2A900" stroke="' + INK + '" stroke-width="2"/>';
      case "stars2": return '<path d="M40 ' + (y0 - 8) + 'l3 6l6 1l-5 4l1 6l-5 -3l-5 3l1 -6l-5 -4l6 -1z M78 ' + (y0 + 2) + 'l2 5l5 1l-4 3l1 5l-4 -2l-4 2l1 -5l-4 -3l5 -1z" fill="#F2A900" stroke="' + INK + '" stroke-width="2"/>';
      case "hearts": return '<path d="M60 ' + (y0 - 2) + 'c-6 -8 -16 -2 -10 6l10 9l10 -9c6 -8 -4 -14 -10 -6z" fill="#E4572E" stroke="' + INK + '" stroke-width="2.4"/>';
      case "bolt": return '<path d="M96 ' + (y0 + 4) + 'l-8 14h8l-6 14l14 -18h-8l6 -10z" fill="#FAF0DE" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>';
      case "bolt2": return '<path d="M20 ' + (y0 + 8) + 'l-8 14h8l-6 14l14 -18h-8l6 -10z" fill="#FAF0DE" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>';
      case "excl": return '<path d="M100 ' + (y0 + 2) + 'l-2 18M108 ' + (y0 + 8) + 'l-5 14M92 ' + (y0 + 4) + 'l1 15"' + st + ' stroke-width="3.4"/>';
      case "excl2": return '<path d="M102 ' + y0 + 'l-3 20M111 ' + (y0 + 6) + 'l-6 15M93 ' + (y0 + 2) + 'l1 16"' + st + ' stroke-width="3.4"/>';
      case "book": return '<path d="M38 104h22v-16h-22zM60 104h22v-16h-22z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M43 93h12M43 98h10M65 93h12M65 98h9"' + st + ' stroke-width="1.6"/>';
      case "book2": return '<path d="M38 104h22v-16h-22zM60 104h22v-16h-22z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M60 88q10 -6 18 2v14q-8 -8 -18 -2z" fill="#fff" stroke="' + INK + '" stroke-width="2.2"/>';
      case "bulb": return '<circle cx="60" cy="' + (y0 - 2) + '" r="9" fill="#F2A900" stroke="' + INK + '" stroke-width="2.4"/><path d="M56 ' + (y0 + 8) + 'h8M48 ' + (y0 - 12) + 'l-4 -4M72 ' + (y0 - 12) + 'l4 -4M60 ' + (y0 - 16) + 'v-5"' + st + "/>";
    }
    return "";
  }
  function frameSVG(c, f, boil) {
    var tf = "translate(" + (60 + f.dx) + " " + (FEET + f.dy) + ") rotate(" + f.r + ") scale(" + f.sx + " " + f.sy + ") translate(-60 -" + FEET + ")";
    return '<g transform="' + tf + '">' +
      drawLimbs(c, f, boil) +
      '<path d="' + bodyPath(c, boil) + '" fill="' + c.color + '" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
      drawEyes(c, f, boil) + drawMouth(c, f, boil) +
      "</g>" + drawProp(c, f.p, boil);
  }

  /* ── a swirl that draws itself around the creature on hover ── */
  var SWIRL = '<svg class="cr-swirl" viewBox="0 0 160 160" aria-hidden="true"><path d="M80 18c38 0 64 26 62 60s-30 62 -64 60s-60 -28 -58 -62s30 -54 62 -52c26 2 44 22 42 46s-22 42 -46 40s-40 -20 -38 -42s20 -32 40 -30"/></svg>';

  /* ── creature objects ── */
  var ground = document.getElementById("playground"), list = [];
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function Creature(c) {
    var el = document.createElement("div");
    el.className = "creature"; el.setAttribute("data-name", c.name);
    el.innerHTML = SWIRL + '<svg class="cr-body" viewBox="0 0 ' + W + " " + H + '" width="' + SIZE + '" height="' + (H * SCALE) + '"></svg><span class="cr-say mono"></span>';
    ground.appendChild(el);
    this.c = c; this.el = el; this.svg = el.querySelector(".cr-body"); this.say = el.querySelector(".cr-say");
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.moved = false;
    this.set("idle"); this.boil = 0;
    this.bind();
  }
  Creature.prototype.set = function (name) { this.action = name; this.fi = 0; };
  Creature.prototype.place = function (x, y) { this.x = x; this.y = y; this.el.style.transform = "translate(" + x + "px," + y + "px)"; };
  Creature.prototype.tick = function () {
    var A = ACTIONS[this.action], f = A.frames[this.fi];
    this.boil = (this.boil + 1) % 3;
    this.svg.innerHTML = frameSVG(this.c, f, this.boil + 1);
    this.fi++;
    if (this.fi >= A.frames.length) { if (A.loop) this.fi = 0; else this.set(this.hovering ? "hover" : (A.next || "idle")); }
  };
  Creature.prototype.speak = function (text) {
    var s = this.say; s.textContent = text; s.classList.remove("on"); void s.offsetWidth; s.classList.add("on");
  };
  Creature.prototype.bind = function () {
    var self = this, el = this.el, start = null, last = null, dragging = false;
    el.addEventListener("pointerenter", function () { self.hovering = true; if (self.action === "idle") self.set("hover"); el.classList.add("hover"); });
    el.addEventListener("pointerleave", function () { self.hovering = false; if (self.action === "hover") self.set("idle"); el.classList.remove("hover"); });
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      start = { x: e.pageX, y: e.pageY, ox: e.pageX - self.x, oy: e.pageY - self.y, t: performance.now() };
      last = { x: e.pageX, y: e.pageY, t: performance.now() }; dragging = false; self.falling = false;
    });
    el.addEventListener("pointermove", function (e) {
      if (!start) return;
      if (!dragging && Math.hypot(e.pageX - start.x, e.pageY - start.y) > 6) { dragging = true; self.set("grab"); el.classList.add("held"); hideHint(); }
      if (!dragging) return;
      var now = performance.now(), dt = Math.max(16, now - last.t);
      self.vx = (e.pageX - last.x) / dt * 1000; self.vy = (e.pageY - last.y) / dt * 1000;
      last = { x: e.pageX, y: e.pageY, t: now };
      self.place(e.pageX - start.ox, e.pageY - start.oy);
    });
    el.addEventListener("pointerup", function (e) {
      if (!start) return;
      el.classList.remove("held");
      if (dragging) { self.moved = true; self.drop(); }
      else { self.play(); }
      start = null; dragging = false;
    });
  };
  Creature.prototype.play = function () {
    this.set(this.c.trick);
    var says = this.c.says; this.speak(says[Math.floor(Math.random() * says.length)]);
    hideHint();
  };
  // let go: fall with gravity onto the nearest ledge below (and flip the book if it lands on it)
  Creature.prototype.drop = function () {
    var self = this;
    this.set("fall"); this.falling = true;
    var vx = Math.max(-1400, Math.min(1400, this.vx)), vy = Math.max(-900, Math.min(900, this.vy)), lastT = performance.now();
    var flipped = false, spins = Math.abs(vx) > 1100;
    (function step(now) {
      if (!self.falling) return;
      var dt = Math.min(.034, (now - lastT) / 1000); lastT = now;
      vy += 2600 * dt; vx *= 0.985;
      var feetBefore = self.y + FEET_PX, nx = self.x + vx * dt, ny = self.y + vy * dt;
      var maxX = document.documentElement.scrollWidth - SIZE;
      if (nx < 0) { nx = 0; vx = -vx * .4; } if (nx > maxX) { nx = maxX; vx = -vx * .4; }
      var cx = nx + SIZE / 2, feetAfter = ny + FEET_PX;
      // dropped onto the book: it turns a page, the creature keeps falling
      if (!flipped && window.__bookDrop) {
        var b = document.getElementById("book").getBoundingClientRect(), by = b.top + scrollY;
        if (cx > b.left && cx < b.right && feetBefore < by + 40 && feetAfter >= by + 40) { flipped = true; window.__bookDrop(); self.speak("next page!"); }
      }
      var land = null;
      if (vy > 0) ledges().forEach(function (L) {
        if (cx > L.l && cx < L.r && feetBefore <= L.t + 2 && feetAfter >= L.t && (land === null || L.t < land)) land = L.t;
      });
      var floor = document.documentElement.scrollHeight - 8;
      if (land === null && feetAfter >= floor) land = floor;
      if (land !== null) {
        self.place(nx, land - FEET_PX); self.falling = false;
        self.set(vy > 1700 || spins ? "dizzy" : "land");
        if (vy > 1700 || spins) self.speak("ow!");
        return;
      }
      self.place(nx, ny);
      requestAnimationFrame(step);
    })(lastT);
  };
  function ledges() {
    return Array.prototype.slice.call(document.querySelectorAll("[data-ledge]")).filter(function (el) { return el.offsetParent !== null; }).map(function (el) {
      var r = el.getBoundingClientRect(), lines = el.querySelectorAll(".lm > span"), right = r.right;
      // stand on the text itself, not the whole block, so they sit on the words
      if (lines.length) { right = r.left; lines.forEach(function (s) { right = Math.max(right, s.getBoundingClientRect().right); }); }
      return { l: r.left, r: right, t: r.top + scrollY };
    });
  }
  function home(cr) {
    var el = document.querySelector(cr.c.home);
    if (!el || el.offsetParent === null) { cr.el.hidden = true; return; }
    cr.el.hidden = false;
    var r = el.getBoundingClientRect(), first = el.querySelector(".lm > span"), right = first ? first.getBoundingClientRect().right : r.right;
    var x = Math.min(document.documentElement.clientWidth - SIZE - 8, r.left + (right - r.left) * cr.c.homeX - SIZE / 2);
    cr.place(Math.max(8, x), r.top + scrollY - FEET_PX);
  }
  function hideHint() { var h = document.getElementById("playHint"); if (h) h.classList.add("gone"); }

  CAST.forEach(function (c) { list.push(new Creature(c)); });
  function placeAll() { list.forEach(function (cr) { if (!cr.moved && !cr.falling) home(cr); }); }
  window.addEventListener("load", placeAll);
  window.addEventListener("resize", placeAll);
  document.fonts && document.fonts.ready.then(placeAll);
  setTimeout(placeAll, 50); setTimeout(placeAll, 1500);
  window.__placeCreatures = placeAll;

  // 12 fps, like drawn animation; slower and calmer if the visitor prefers less motion
  setInterval(function () { list.forEach(function (cr) { if (!cr.el.hidden) cr.tick(); }); }, 1000 / (reduce ? 4 : FPS));
  list.forEach(function (cr) { cr.tick(); });
})();
