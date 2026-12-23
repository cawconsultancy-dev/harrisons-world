/* Harrison's World: games 51 to 56. My train, Space blocks, Ball run, I want, Farm animals, and Touch your nose.
   Same rules as every other game: no timers, no scores, no losing, and the same word every time. */
(function () {
  "use strict";
  var HW = window.HW, A = HW.art;
  var NUM = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  function px(o) { return Object.keys(o).map(function (k) { return k + ":" + (typeof o[k] === "number" ? o[k] + "px" : o[k]); }).join(";"); }
  /* a tap on this never counts as a tap on what is behind it */
  function own(el) { el.addEventListener("pointerdown", function (e) { e.stopPropagation(); }); return el; }
  function pic(key, parent, cls) { var p = HW.picture(key); if (cls) p.setAttribute("class", cls); if (parent) parent.appendChild(p); return p; }

  /* pictures these games add for everyone else to use */
  var oldPicture = HW.picture;
  HW.picture = function (key) {
    if (key === "train") return HW.svgEl(A.engine(0));
    if (key === "ball") return HW.svgEl(A.beachBall());
    if (key === "bubbles") return HW.svgEl(A.bubble());
    if (key === "music") return HW.img("note");
    if (key === "sheep" || key === "chicken") return HW.svgEl(A[key]());
    return oldPicture(key);
  };

  /* ================= 51 My train ================= */
  var LOADS = [["apple", "carrot", "banana", "strawberry", "orange", "pear", "tomato", "peas"], ["earth", "mars", "saturn", "jupiter", "moon", "sun", "neptune", "venus"], ["car", "teddy", "star", "rocket", "bus", "tractor", "balloon", "fireengine"]];
  HW.registerGame({
    id: "train", title: "My train", desc: "Lay the track, load the wagons, and off it goes", isNew: true,
    world: "cars", worlds: ["cars", "numbers", "planets", "fruitveg"], bg: "garden",
    voice: ["track", "train", "allaboard", "choochoo", "station", "one", "two", "three", "four"].concat(LOADS[0], LOADS[1], LOADS[2]),
    icon: function () { return HW.svgEl(A.engine(0)); },
    start: function (g) {
      var s = g.size(), port = s.h > s.w, railY = s.h * (port ? 0.5 : 0.56), N = 4, round = 0, pieces = [], row = null, train = null, state = "track";
      var bed = g.el("div", "abs"); bed.style.cssText = px({ left: 0, width: "100%", top: railY + 8, height: Math.max(26, s.h * 0.05), background: "#c9b48e" }) + ";border-top:4px solid #b49c74";
      var th = Math.min(s.w * (port ? 0.24 : 0.17), s.h * 0.26, 210);         /* height of the engine */
      var stn = g.el("div", "abs"), sw = Math.min(s.w * 0.24, s.h * 0.34, 260); stn.style.cssText = px({ right: s.w * 0.01, top: railY + 6 - sw * 0.9, width: sw, height: sw * 0.9 }); stn.appendChild(HW.svgEl(A.station()));
      function wrongPlace(ev) { return ev.target.closest && ev.target.closest("button"); }

      function layTrack() {
        state = "track"; pieces.forEach(function (p) { p.remove(); }); pieces = [];
        var w = s.w / N, h = Math.max(24, w * 0.16), done = 0;
        for (var i = 0; i < N; i++) (function (i) {
          var b = g.el("button", "abs track-slot"); b.setAttribute("aria-label", HW.word("track"));
          b.style.cssText = px({ left: i * w, top: railY - Math.max(44, h), width: w, height: Math.max(88, h * 2) });
          var hole = HW.el("div", "track-hole", b); hole.style.height = h + "px";
          var t = HW.el("div", "track-piece", b); t.style.height = h + "px"; t.appendChild(HW.svgEl(A.trackPiece()));
          g.tap(b, function () { put(b); }, 200); own(b); pieces.push(b);
        })(i);
        function put(b) {
          if (b._done || state !== "track") return;
          b._done = true; b.classList.add("laid"); g.glow(b.firstChild, false); HW.audio.sfx("woodblock"); done++;
          g.name(NUM[done - 1]);
          if (done === N) { state = "wait"; g.later(1100, comeIn); } else nudge();
        }
        function nudge() { var nx = pieces.filter(function (p) { return !p._done; })[0]; pieces.forEach(function (p) { g.glow(p.firstChild, p === nx && !p._done); }); }
        g.later(400, function () { g.name("track"); nudge(); });
        layTrack.any = function () { var nx = pieces.filter(function (p) { return !p._done; })[0]; if (nx) put(nx); };
      }
      /* a tap anywhere near the ground also lays the next piece, so he never has to be exact */
      g.tap(g.stage, function (ev) { if (state === "track" && !wrongPlace(ev)) layTrack.any(); }, 300);

      function makeTrain() {
        var k = Math.min(4, 2 + round % 3), ew = th * 200 / 150, ww = th * 0.86, gap = -th * 0.03, len = ew + k * (ww + gap), max = port ? s.w * 0.94 : s.w - sw * 0.8 - s.w * 0.02;
        var z = Math.min(1, max / len); ew *= z; ww *= z; gap *= z; len *= z; var h = th * z;
        var box = g.el("div", "abs train"); box.style.cssText = px({ left: 0, top: railY - h + h * 0.035, width: len, height: h });
        train = { box: box, k: k, ew: ew, ww: ww, len: len, h: h, wagons: [], home: Math.max(s.w * 0.02, (max - len) / 2 + s.w * 0.02) };
        for (var i = 0; i < k; i++) {
          var wg = HW.el("div", "abs wagon", box); wg.style.cssText = px({ left: (k - 1 - i) * (ww + gap), bottom: 0, width: ww, height: ww });
          var ld = HW.el("div", "wagon-load", wg); wg.appendChild(HW.svgEl(A.wagon(i + round + 1))); wg._load = ld; train.wagons.push(wg);
        }
        var en = HW.el("button", "abs", box); en.setAttribute("aria-label", HW.word("train")); en.style.cssText = px({ left: k * (ww + gap), bottom: 0, width: ew, height: h }); en.appendChild(HW.svgEl(A.engine(round))); train.engine = en;
        g.tap(en, function () { if (state === "ready") go(); else if (state === "load") { g.bounce(en); toot(); } }, 700);
      }
      function toot() { HW.audio.sfx("toot"); }
      function chuff(sec) { HW.audio.sfx("chuff", HW.reducedMotion() ? 0.8 : sec); }
      function slide(from, to, ms, ease) {
        if (HW.reducedMotion()) {   /* less movement: it fades away or fades in, slowly, and never blinks */
          var out = to > s.w || to < 0; if (!out) train.box.style.transform = "translateX(" + to + "px)";
          return g.anim(train.box, out ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], { duration: 900, always: true });
        }
        train.box.classList.add("rolling");
        return g.anim(train.box, [{ transform: "translateX(" + from + "px)" }, { transform: "translateX(" + to + "px)" }], { duration: ms, easing: ease }).then(function () { train.box.classList.remove("rolling"); train.box.style.transform = "translateX(" + to + "px)"; });
      }
      function smoke(ms) {
        if (HW.reducedMotion()) return; var t0 = Date.now();
        (function one() { if (!g.alive || !train || Date.now() - t0 > ms) return; var c = g.centre(train.engine), p = g.el("div", "abs puff"); p.appendChild(HW.svgEl(A.puff())); var z = train.h * 0.34; p.style.cssText = px({ left: c.x + c.w * 0.18 - z / 2, top: c.y - c.h * 0.5 - z * 0.7, width: z, height: z }); g.later(2300, function () { p.remove(); }); g.later(380, one); })();
      }
      async function comeIn() {
        if (state !== "wait") return;
        makeTrain(); g.name("train"); chuff(2.4); smoke(1700);
        await slide(-train.len - 30, train.home, 2600, "cubic-bezier(.2,.5,.4,1)");
        load();
      }
      function load() {
        state = "load"; var set = LOADS[round % 3], at = 0, order = HW.shuffle(set);
        function offer() {
          if (row) row.remove();
          if (at >= train.k) { row = null; return ready(); }
          var c = HW.settings.choices >= 3 ? 3 : 2, items = []; for (var i = 0; i < c; i++) items.push(order[(at * c + i) % order.length]);
          row = g.choices(items, function (k) { return HW.picture(k); }, async function (k, b) {
            if (g.busy) return; g.busy = true; g.glow(train.wagons[at], false);
            var from = g.centre(b), hold = train.wagons[at]._load, p = HW.el("div", "load-in", hold); pic(k, p); hold._key = k; var to = g.centre(hold);
            b.classList.add("gone"); g.name(k);
            await g.anim(p, [{ transform: "translate(" + (from.x - to.x) + "px," + (from.y - to.y) + "px) scale(1.5)" }, { transform: "translate(" + (from.x - to.x) / 3 + "px," + (-s.h * 0.16) + "px) scale(1.2)", offset: 0.6 }, { transform: "none" }], { duration: 900 });
            HW.audio.sfx("stamp"); g.bounce(train.wagons[at]); at++; await g.wait(350); g.busy = false; offer();
          });
        }
        offer();
      }
      var goBtn = null;
      function ready() {
        state = "ready"; goBtn = g.el("button", "abs big-btn btn-go"); goBtn.style.cssText = "left:50%;bottom:calc(var(--safe-b) + 5%);transform:translateX(-50%)"; goBtn.innerHTML = HW.icons.arrow + "<span>Go</span>"; g.glow(goBtn, true); g.tap(goBtn, go, 800); g.name("allaboard");
      }
      async function go() {
        if (state !== "ready") return; state = "go"; goBtn.remove(); toot(); g.name("choochoo"); await g.wait(700);
        chuff(3.6); smoke(3000); await slide(train.home, s.w + 40, 3600, "cubic-bezier(.5,0,.8,.7)");
        chuff(3); smoke(2500); await slide(-train.len - 30, train.home, 3300, "cubic-bezier(.2,.5,.4,1)");
        g.name("station"); await g.wait(1300);
        for (var i = 0; i < train.k; i++) {
          var hold = train.wagons[i]._load, p = hold.firstChild, a = g.centre(hold), b = g.centre(stn); if (!p) continue;
          HW.audio.sfx("pop"); g.name(NUM[i]);
          await g.anim(p, [{ transform: "none", opacity: 1 }, { transform: "translate(" + (b.x - a.x) * 0.5 + "px," + (-s.h * 0.2) + "px) scale(1.2)", opacity: 1, offset: 0.55 }, { transform: "translate(" + (b.x - a.x) + "px," + (b.y - a.y + b.h * 0.2) + "px) scale(.55)", opacity: 0 }], { duration: 950 });
          await g.wait(250);
        }
        await g.praise(stn); await g.wait(500);
        await slide(train.home, s.w + 40, 3000, "cubic-bezier(.5,0,.8,.7)");
        train.box.remove(); train = null; round++; layTrack();
      }
      layTrack();
    }
  });

  /* ================= 52 Space blocks ================= */
  HW.registerGame({
    id: "blocks", title: "Space blocks", desc: "Build a rocket on the Moon, then blast off", isNew: true,
    world: "planets", worlds: ["planets", "shapes", "numbers", "art"], bg: "space",
    voice: NUM.concat(["block", "blastoff", "down"]),
    icon: function () { return HW.svgEl(A.spaceBlock("window")); },
    start: function (g) {
      var s = g.size(), port = s.h > s.w, kinds = A.SPACE_BLOCKS, pick = "red", cols = 5, max = 5, grid = [], total = 0, flying = false, praised = 0;
      var ground = g.el("div", "abs"), gh = s.h * 0.3; ground.style.cssText = px({ left: 0, width: "100%", bottom: 0, height: gh }); ground.appendChild(HW.svgEl(A.moonGround())); ground.firstChild.style.cssText = "width:100%;height:100%";
      var pal = g.el("div", "block-pal" + (port ? " low" : s.h < 440 ? " two" : "")), small = !port && s.h < 440, palSpace = port ? s.h * 0.17 : small ? 158 : Math.max(96, s.w * 0.11), z, x0, y0;
      z = port ? Math.min((s.w * 0.94) / cols, (s.h * 0.55) / max) : Math.min((s.w - palSpace * 2 - 24) / cols, (s.h * 0.84) / max); x0 = (s.w - z * cols) / 2; y0 = port ? s.h - palSpace - 14 : s.h * 0.95;
      var ship = g.el("div", "abs"); ship.style.cssText = "inset:0;pointer-events:none;z-index:3";
      for (var c = 0; c < cols; c++) grid.push([]);
      var hint = g.el("div", "abs block-hint"); hint.style.cssText = px({ width: z, height: z, left: x0 + 2 * z, top: y0 - z });

      function choose(k) { pick = k; pal.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b._k === k); }); }
      kinds.concat(["rub"]).forEach(function (k) {
        var b = HW.el("button", "block-pick", pal); b._k = k; b.setAttribute("aria-label", k === "rub" ? "Take a block away" : "Block, " + k);
        b.appendChild(HW.svgEl(k === "rub" ? A.sponge() : A.spaceBlock(k)));
        g.tap(b, function () { choose(k); g.bounce(b); HW.audio.sfx("click"); }, 200);
      });
      choose("red"); own(pal);
      var launch = g.el("button", "abs launch-btn"); launch.setAttribute("aria-label", HW.word("blastoff")); launch.appendChild(HW.img("rocket")); own(launch); launch.style.cssText = port ? "right:4%;top:3%" : px({ right: 14, bottom: s.h * 0.05 });
      function fresh() { launch.classList.toggle("ready", total >= 3); g.glow(launch, total >= 3 && !flying); hint.style.display = total ? "none" : "block"; g.glow(hint, false); if (!total) { hint.style.left = x0 + 2 * z + "px"; hint.style.top = y0 - z + "px"; } }

      /* not enough blocks to fly yet: show him where the next one goes */
      function showNext() { var best = 2; [2, 1, 3, 0, 4].forEach(function (c) { if (grid[c].length < grid[best].length) best = c; }); if (pick === "rub") choose("red"); hint.style.left = x0 + best * z + "px"; hint.style.top = y0 - (grid[best].length + 1) * z + "px"; hint.style.display = "block"; g.glow(hint, true); }

      function place(col) {
        if (flying) return;
        if (pick === "rub") { var top = grid[col].pop(); if (!top) return; total--; HW.audio.sfx("pop"); g.anim(top, [{ transform: "none", opacity: 1 }, { transform: "scale(.3)", opacity: 0 }], { duration: 300 }).then(function () { top.remove(); }); fresh(); return; }
        if (grid[col].length >= max) { var t = grid[col][max - 1]; g.wiggle(t); return; }
        var y = y0 - (grid[col].length + 1) * z, b = HW.el("div", "abs", ship); b.style.cssText = px({ left: x0 + col * z, top: y, width: z, height: z }); b.appendChild(HW.svgEl(A.spaceBlock(pick)));
        grid[col].push(b); total++;
        g.anim(b, [{ transform: "translateY(" + (-y - z) + "px)" }, { transform: "none", offset: 0.82 }, { transform: "translateY(-6%)", offset: 0.91 }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.5,0,.9,.6)" }).then(function () { HW.audio.sfx("drop"); });
        g.name(total <= 10 ? NUM[total - 1] : "block");
        if (total === 10 && praised < 1) { praised = 1; g.later(1100, function () { g.praise(b); }); }
        fresh();
      }
      g.tap(g.stage, function (ev) {
        if (ev.target.closest && ev.target.closest("button")) return;
        var r = g.stage.getBoundingClientRect(), col = Math.floor((ev.clientX - r.left - x0) / z); place(Math.max(0, Math.min(cols - 1, col)));
      }, 260);
      g.tap(launch, async function () {
        if (flying) return; if (total < 3) { g.wiggle(launch); showNext(); return; }
        flying = true; fresh();
        for (var n of ["three", "two", "one"]) { g.name(n); await g.wait(1150); }
        var fl = []; grid.forEach(function (col, i) { if (!col.length) return; var f = HW.el("div", "abs flame", ship); f.style.cssText = px({ left: x0 + i * z + z * 0.14, top: y0 - 2, width: z * 0.72, height: z * 0.94 }); f.appendChild(HW.svgEl(A.flame())); fl.push(f); });
        g.name("blastoff"); HW.audio.sfx("whoosh", 3.2);
        await g.anim(ship, [{ transform: "none" }, { transform: "translateY(-6%)", offset: 0.25 }, { transform: "translateY(-125%)" }], { duration: 3400, easing: "cubic-bezier(.5,0,.8,.5)" });
        await g.wait(900); g.name("down"); HW.audio.sfx("whoosh", 2.6);
        await g.anim(ship, [{ transform: "translateY(-125%)" }, { transform: "none" }], { duration: 3400, easing: "cubic-bezier(.2,.6,.3,1)" });
        ship.style.transform = "none"; fl.forEach(function (f) { f.remove(); }); HW.audio.sfx("drop"); await g.praise(ship.lastChild); flying = false; fresh();
      }, 900);
      fresh(); g.later(500, function () { g.name("block"); });
    }
  });

  /* ================= 53 Ball run ================= */
  var BALLS = ["mars", "earth", "neptune", "jupiter", "moon", "venus", "saturn", "sun"];
  HW.registerGame({
    id: "ballrun", title: "Ball run", desc: "Drop a planet and watch it roll and ring the bells", isNew: true,
    world: "music", worlds: ["music", "calm", "planets", "numbers", "dinner"], bg: "night",
    voice: BALLS.concat(["drop", "one", "two", "three", "four", "five"]),
    icon: function () { return HW.svgEl(A.bell()); },
    start: function (g) {
      var s = g.size(), port = s.h > s.w, bh = Math.min(s.h * 0.22, 190), side = port ? 0 : Math.min(s.w * 0.17, 190), W0 = s.w - side * 2 - 28, x0 = side + 14, y0 = s.h * 0.05, H0 = s.h - y0 - (port ? bh + 78 : 74);
      var R = 4, r = Math.max(17, Math.min(W0 * 0.05, H0 * 0.075, 40)), slope = H0 / R * 0.34, pts = [], ramps = "", bells = [], cols = ["#7fb0f3", "#74c987", "#f2c53d", "#f0776b"];
      for (var i = 0; i < R; i++) {
        var y = y0 + r * 2.6 + i * (H0 - r * 2) / R, l = x0 + (i % 2 ? W0 * 0.17 : 0), e = x0 + W0 - (i % 2 ? 0 : W0 * 0.17), a = i % 2 ? [e, y] : [l, y], b = i % 2 ? [l, y + slope] : [e, y + slope];
        pts.push([a[0] + (i % 2 ? -r : r) * 0.4, a[1] - r - 5, i]); pts.push([b[0] + (i % 2 ? -r : r) * 0.9, b[1] - r - 3, -1]);
        ramps += '<path d="M' + a[0] + " " + a[1] + "L" + b[0] + " " + b[1] + '" stroke="#0b1030" stroke-opacity=".35" stroke-width="16" stroke-linecap="round" transform="translate(0 6)"/><path d="M' + a[0] + " " + a[1] + "L" + b[0] + " " + b[1] + '" stroke="' + cols[i] + '" stroke-width="13" stroke-linecap="round"/><path d="M' + a[0] + " " + (a[1] - 3) + "L" + b[0] + " " + (b[1] - 3) + '" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>';
      }
      var art = g.el("div", "abs"); art.style.cssText = "inset:0;pointer-events:none"; art.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="' + s.w + '" height="' + s.h + '" viewBox="0 0 ' + s.w + " " + s.h + '">' + ramps + "</svg>";
      for (i = 0; i < R; i++) {
        var end = pts[i * 2 + 1], bz = r * 2.1, be = g.el("button", "abs bell"); be.setAttribute("aria-label", "Bell");
        be.style.cssText = px({ left: Math.max(4, Math.min(s.w - bz - 4, end[0] + (i % 2 ? -bz * 1.15 : bz * 0.15))), top: end[1] - bz * 0.9, width: bz, height: bz }); be.appendChild(HW.svgEl(A.bell())); bells.push(be);
        (function (be, i) { g.tap(be, function () { ring(i); }, 150); })(be, i);
      }
      function ring(i) { g.bounce(bells[i]); HW.audio.sfx("note", 9 - i * 2); }
      /* the tray: five places, so he can see how many are in */
      var trayW = Math.min(W0 * 0.8, r * 13.5), tz = trayW / 5, ty = s.h - (port ? bh + 66 : 64), tray = g.el("div", "abs ball-tray"); tray.style.cssText = px({ left: s.w / 2 - trayW / 2 - 8, top: ty, width: trayW + 16, height: 54 });
      var inTray = [], balls = [], queue = HW.shuffle(BALLS), qi = 0, dots = [];
      for (i = 0; i < 5; i++) { var dt = HW.el("div", "tray-dot", tray); dots.push(dt); }
      var lx = pts[pts.length - 1][0]; pts.push([lx + 1, ty - 12, -2]); pts.push([s.w / 2, ty - 10, -2]);   /* straight down off the last ramp, then along to the tray */

      var row = null, lastDrop = 0;
      function offer() {
        if (row) row.remove(); var n = HW.settings.choices >= 3 ? 3 : 2, it = []; for (var k = 0; k < n; k++) it.push(queue[(qi + k) % queue.length]); qi = (qi + n) % queue.length;
        row = g.el("div", (port ? "ball-row" : "ball-row side") + " n" + n);
        it.forEach(function (key) { var b = HW.el("button", "choice", row); b.setAttribute("aria-label", HW.word(key)); pic(key, b); g.tap(b, function () { if (Date.now() - lastDrop < 900) return; if (inTray.length + balls.length >= 5 || emptying) { g.wiggle(b); return; } g.bounce(b); drop(key); }, 500); });
      }
      function drop(key) {
        lastDrop = Date.now(); g.name(key); HW.audio.sfx("pop");
        var b = g.el("div", "abs run-ball"), z = r * 2 * (key === "saturn" ? 1.5 : 1); b.style.cssText = px({ left: -z / 2, top: -z / 2, width: z, height: z }); pic(key, b);
        balls.push({ el: b, key: key, i: 0, d: 0, v: 20, a: 0, x: pts[0][0], y: -r });
        offer();
      }
      var last = 0, raf = 0, emptying = false;
      var segs = [[[pts[0][0], -r], pts[0]]]; for (i = 1; i < pts.length; i++) segs.push([pts[i - 1], pts[i]]);
      function frame(now) {
        if (!g.alive) return; raf = requestAnimationFrame(frame); var dt = Math.min(0.04, (now - (last || now)) / 1000); last = now; if (!balls.length) return; var k = s.h / 700; if (HW.reducedMotion()) dt *= 0.55;
        balls.slice().forEach(function (b) {
          var sg = segs[b.i], dx = sg[1][0] - sg[0][0], dy = sg[1][1] - sg[0][1], L = Math.hypot(dx, dy) || 1, fall = Math.abs(dx) < Math.abs(dy) || b.i % 2 === 0;
          b.v = Math.min(fall ? 620 * k : 330 * Math.max(k, W0 / 900), b.v + (fall ? 900 * k : 260 * Math.max(k, W0 / 900)) * dt); b.d += b.v * dt;
          if (b.d >= L) {
            b.d = 0; b.i++; if (b.i >= segs.length) { HW.audio.sfx("tock"); land(b); return; }
            if (b.i % 2 === 0) { ring(b.i / 2 - 1); b.v *= 0.3; } else { b.v = 60 * k; HW.audio.sfx("tock"); }
            sg = segs[b.i]; dx = sg[1][0] - sg[0][0]; dy = sg[1][1] - sg[0][1]; L = Math.hypot(dx, dy) || 1;
          }
          var t = b.d / L; b.x = sg[0][0] + dx * t; b.y = sg[0][1] + dy * t; if (Math.abs(dx) > 1) b.a += Math.sign(dx) * b.v * dt / r * 57;
          b.el.style.transform = "translate(" + b.x + "px," + b.y + "px) rotate(" + (b.key === "saturn" ? 0 : b.a) + "deg)";
        });
      }
      async function land(b) {
        balls.splice(balls.indexOf(b), 1); inTray.push(b); var n = inTray.length, dot = g.centre(dots[n - 1]);
        dots[n - 1].classList.add("full"); g.name(NUM[n - 1]);
        b.el.style.transition = "transform .5s cubic-bezier(.3,0,.4,1)"; b.el.style.transform = "translate(" + dot.x + "px," + dot.y + "px) scale(" + Math.min(1, 21 / r) + ")";
        if (n === 5) { emptying = true; await g.wait(1200); await g.praise(tray); inTray.forEach(function (q, i) { g.later(i * 130, function () { HW.audio.sfx("pop"); q.el.style.transform += " scale(0)"; g.later(550, function () { q.el.remove(); }); }); }); await g.wait(1300); inTray = []; dots.forEach(function (d) { d.classList.remove("full"); }); emptying = false; }
      }
      offer(); raf = requestAnimationFrame(frame); g.onCleanup(function () { cancelAnimationFrame(raf); });
      g.later(600, function () { g.glow(row.firstChild, true); g.name("drop"); });
    }
  });

  /* ================= 54 I want ================= */
  var WANTS = ["apple", "bubbles", "car", "music", "drink", "ball", "teddy", "banana", "train", "strawberry"];
  HW.registerGame({
    id: "iwant", title: "I want", desc: "Tap I want, choose a picture, and there it is", isNew: true,
    world: "talk", worlds: ["talk", "fruitveg"], bg: "day",
    voice: ["iwant", "hereyouare", "more", "alldone", "yum"].concat(WANTS),
    icon: function () { return HW.img("hands"); },
    start: function (g) {
      var s = g.size(), port = s.h > s.w, strip = g.el("div", "want-strip"), slot1 = HW.el("div", "want-slot", strip), slot2 = HW.el("div", "want-slot dash", strip), row = null, order = HW.shuffle(WANTS), oi = 0, prize = null, times = 0, state = "", run = 0;
      g.stage.classList.add("want-stage");
      var speak = HW.el("button", "want-speak", strip); speak.setAttribute("aria-label", "Say it again"); speak.innerHTML = '<svg viewBox="0 0 48 48"><path d="M8 18h8l11-9v30l-11-9H8z" fill="#3f7fdc"/><path d="M33 17q6 7 0 14M38 12q11 12 0 24" fill="none" stroke="#3f7fdc" stroke-width="4" stroke-linecap="round"/></svg>';
      var area = g.el("div", "abs want-area");
      function card(k, text) { var d = HW.el("div", "want-card"); if (k === "iwant") d.appendChild(HW.img("hands")); else pic(k, d); HW.el("span", "", d).textContent = text; return d; }
      function word(k) { return HW.word(k).replace(/[.!?]+$/, ""); }
      async function sentence(k) { g.bounce(slot1); g.show("iwant", 1200); await g.say("iwant"); g.bounce(slot2); await g.name(k); }
      g.tap(speak, async function () { if (g.busy || state !== "got") return; g.busy = true; hush(); await sentence(slot2._k); g.busy = false; }, 900);

      function begin() {
        state = "want"; slot1.innerHTML = slot2.innerHTML = ""; speak.classList.remove("on"); area.innerHTML = ""; prize = null; if (row) row.remove();
        row = g.el("div", "choices"); var b = HW.el("button", "choice want-big glow", row); b.setAttribute("aria-label", "I want"); b.appendChild(card("iwant", "I want"));
        g.tap(b, async function () { if (g.busy) return; g.busy = true; slot1.appendChild(card("iwant", "I want")); HW.audio.sfx("stamp"); row.remove(); row = null; g.show("iwant"); await g.say("iwant"); g.busy = false; ask(); }, 600);
      }
      function ask() {
        state = "what"; var n = HW.settings.choices >= 3 ? 3 : 2, items = []; for (var i = 0; i < n; i++) items.push(order[(oi + i) % order.length]); oi = (oi + n) % order.length;
        row = g.choices(items, function (k) { return card(k, word(k)); }, async function (k) {
          g.busy = true; slot2.appendChild(card(k, word(k))); slot2._k = k; HW.audio.sfx("stamp"); row.remove(); row = null; await g.wait(200); await sentence(k); await give(k); g.busy = false; after(k);
        });
        row.classList.add("want-row");
      }
      async function give(k) {
        area.innerHTML = ""; prize = HW.el("button", "want-prize", area); prize.setAttribute("aria-label", HW.word(k)); var p = pic(k, prize); g.tap(prize, async function () { if (g.busy || prize._on) return; prize._on = true; var p = prize; await act(k); p._on = false; }, 600);
        g.anim(prize, [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 700 });
        HW.audio.sfx("sparkle"); g.show("hereyouare"); await g.say("hereyouare"); await act(k);
      }
      /* one thing at a time: More and All done stop whatever the prize was doing */
      function hush() { run++; HW.audio.hush(); if (prize) prize._on = false; }
      async function act(k) {
        var p = prize, me = ++run; if (!p) return;
        function on() { return g.alive && me === run && p === prize; }
        if (["apple", "banana", "strawberry", "drink"].indexOf(k) >= 0) {
          HW.audio.sfx(k === "drink" ? "drip" : "munch"); await g.anim(p, [{ transform: "none" }, { transform: "scale(.86) rotate(-5deg)" }, { transform: "scale(.94) rotate(5deg)" }, { transform: "scale(.86) rotate(-5deg)" }, { transform: "none" }], { duration: 1000 }); if (on()) { g.show("yum"); await g.say("yum"); }
        } else if (k === "bubbles") {
          for (var i = 0; i < 7; i++) (function (i) { g.later(i * 170, function () { if (!on()) return; var b = g.el("button", "abs want-bubble"), z = HW.rand(50, 96); b.setAttribute("aria-label", "Bubble"); b.style.cssText = px({ left: s.w * (0.12 + 0.76 * ((i * 0.37) % 1)), top: s.h * 0.66, width: z, height: z }); b.appendChild(HW.svgEl(A.bubble())); g.anim(b, [{ transform: "translateY(0) scale(.5)", opacity: 0 }, { transform: "translateY(-12%) scale(1)", opacity: 1, offset: 0.15 }, { transform: "translateY(" + -s.h * 0.75 + "px)", opacity: 0.9 }], { duration: 6500, easing: "linear", always: true }).then(function () { b.remove(); }); own(b); g.tap(b, function () { HW.audio.sfx("pop"); b.remove(); }, 100); }); })(i);
          HW.audio.sfx("bubble"); await g.wait(1500);
        } else if (k === "music") { [[4, 0], [4, 350], [7, 700], [7, 1050], [8, 1400], [8, 1750], [7, 2100]].forEach(function (n) { g.later(n[1], function () { if (!on()) return; HW.audio.sfx("note", n[0]); g.bounce(p); }); }); await g.wait(2800); }
        else if (k === "car" || k === "train") { HW.audio.sfx(k === "car" ? "engine" : "chuff", 2.2); if (HW.reducedMotion()) await g.wait(1200); else await g.anim(p, [{ transform: "none" }, { transform: "translateX(" + s.w * 0.75 + "px)", offset: 0.45 }, { transform: "translateX(" + -s.w * 0.75 + "px)", offset: 0.4501 }, { transform: "none" }], { duration: 2600, easing: "ease-in-out" }); }
        else if (k === "ball") { for (var j = 0; j < 3 && on(); j++) { await g.anim(p, [{ transform: "none" }, { transform: "translateY(-46%) rotate(180deg)", offset: 0.5 }, { transform: "translateY(0) rotate(360deg)" }], { duration: 620, easing: "ease-in-out" }); if (on()) HW.audio.sfx("drop"); if (HW.reducedMotion()) await g.wait(500); } }
        else { HW.audio.sfx("chime"); await g.anim(p, [{ transform: "none" }, { transform: "scale(1.14)" }, { transform: "rotate(-7deg) scale(1.14)" }, { transform: "rotate(7deg) scale(1.14)" }, { transform: "none" }], { duration: 1500 }); }
      }
      function after(k) {
        state = "got"; speak.classList.add("on"); row = g.el("div", "choices want-after");
        var more = HW.el("button", "big-btn btn-more", row); more.innerHTML = HW.icons.plus + "<span>More</span>"; var done = HW.el("button", "big-btn btn-done", row); done.appendChild(HW.img("alldone")); HW.el("span", "", done).textContent = "All done";
        g.tap(more, async function () { if (g.busy) return; g.busy = true; hush(); g.bounce(more); g.show("more"); await g.say("more"); await act(k); g.busy = false; }, 700);
        g.tap(done, async function () { if (g.busy) return; g.busy = true; hush(); g.bounce(done); g.show("alldone"); await g.say("alldone"); times++; if (times % 2 === 0) await g.praise(prize); g.busy = false; begin(); }, 700);
      }
      begin();
    }
  });

  /* ================= 55 Farm animals ================= */
  var FARM = { cow: "moo", sheep: "baa", pig: "oink", duck: "quack", chicken: "cluck", horse: "neigh" };
  HW.registerGame({
    id: "farm", title: "Farm animals", desc: "Tap to hear them, then find who said it", isNew: true,
    world: "farm", worlds: ["farm", "talk"], bg: "garden",
    voice: ["whosays"].concat(Object.keys(FARM), Object.keys(FARM).map(function (k) { return FARM[k]; })),
    icon: function () { return HW.img("cow"); },
    start: function (g) {
      var all = HW.shuffle(Object.keys(FARM)), at = 0, set = [], els = {}, met = {}, mode = "meet", want = null, left = [];
      function size3(s, port) { return port ? Math.min(s.w * 0.44, s.h * 0.27) : Math.min(s.w * 0.29, s.h * 0.5); }
      function show() {
        Object.keys(els).forEach(function (k) { els[k].remove(); }); els = {}; met = {}; mode = "meet"; want = null;
        set = [0, 1, 2].map(function (i) { return all[(at + i) % all.length]; }); at = (at + 3) % all.length;
        var s = g.size(), port = s.h > s.w, z = size3(s, port), P = port ? [[0.27, 0.45], [0.73, 0.62], [0.27, 0.82]] : [[0.18, 0.58], [0.5, 0.66], [0.82, 0.58]];
        set.forEach(function (k, i) {
          var b = g.el("button", "abs farm-animal"); b.setAttribute("aria-label", HW.word(k)); b.style.cssText = px({ left: s.w * P[i][0] - z / 2, top: s.h * P[i][1] - z / 2, width: z, height: z });
          HW.el("div", "farm-shadow", b); var p = HW.el("div", "farm-pic", b); p.appendChild(HW.picture(k)); els[k] = b;
          g.anim(b, [{ transform: "translateY(30%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 500 + i * 160 });
          g.tap(b, function () { tap(k); }, 400);
        });
        g.later(800, function () { if (mode === "meet" && !Object.keys(met).length) g.glow(els[set[0]].querySelector(".farm-pic"), true, true); });
      }
      async function call(k) { hop(k); await g.name(k); hop(k); await g.name(FARM[k]); }
      function hop(k) { if (els[k]) g.anim(els[k].querySelector(".farm-pic"), [{ transform: "none" }, { transform: "translateY(-9%) rotate(-3deg)" }, { transform: "none" }, { transform: "translateY(-5%) rotate(3deg)" }, { transform: "none" }], { duration: 800 }); }
      async function tap(k) {
        if (g.busy) return; var me = els[k].querySelector(".farm-pic");
        if (mode === "meet") {
          g.busy = true; g.glow(me, false, true); met[k] = 1; await call(k);
          var nx = set.filter(function (x) { return !met[x]; })[0];
          if (nx) { g.busy = false; g.glow(els[nx].querySelector(".farm-pic"), true, true); }
          else { await g.wait(700); mode = "find"; left = HW.shuffle(set); g.busy = false; ask(); }   /* still busy while it waits, so a quick extra tap can never get in between */
          return;
        }
        if (!want) return; g.busy = true;
        if (k === want) { set.forEach(function (x) { g.glow(els[x].querySelector(".farm-pic"), false); }); await call(k); await g.praise(els[k]); want = null; g.busy = false; await g.wait(500); left.length ? ask() : show(); }
        else { g.wiggle(els[k]); await g.name(k); g.glow(els[want].querySelector(".farm-pic"), true, true); g.show("whosays", 1200); await g.say("whosays"); await g.name(FARM[want]); g.busy = false; }
      }
      async function ask() { if (g.busy) return; g.busy = true; want = left.pop(); g.show("whosays", 1200); await g.say("whosays"); await g.name(FARM[want]); g.busy = false; }
      show();
    }
  });

  /* ================= 56 Touch your nose ================= */
  var BODY = ["nose", "tummy", "hair", "eyes", "hands", "mouth", "ears", "feet"];
  HW.registerGame({
    id: "body", title: "Touch your nose", desc: "Listen, then tap the nose, the tummy, and more", isNew: true,
    world: "talk", worlds: ["talk"], bg: "day",
    voice: BODY.concat(BODY.map(function (k) { return "t_" + k; })),
    icon: function () { return HW.svgEl(A.child()); },
    start: function (g) {
      var s = g.size(), h = Math.min(s.h * 0.95, s.w * 0.95 * 330 / 240), w = h * 240 / 330, box = g.el("div", "abs body-box"), i = 0, turn = 0, spots = {}, want = null, ticket = 0;
      box.style.cssText = px({ left: s.w / 2 - w / 2, top: (s.h - h) * 0.6, width: w, height: h }); var kid = HW.svgEl(A.child()); box.appendChild(kid);
      BODY.forEach(function (k) {
        spots[k] = A.PARTS[k].map(function (q) {
          var ww = q[2] / 100 * w, hh = q[3] / 100 * h, b = HW.el("div", "abs body-spot", box), pad = Math.min(8, h * 0.012);
          b.style.cssText = px({ left: q[0] / 100 * w - ww / 2 - pad, top: q[1] / 100 * h - hh / 2 - pad, width: ww + pad * 2, height: hh + pad * 2 });
          b._r = { x: q[0] / 100 * w, y: q[1] / 100 * h, w: ww / 2, h: hh / 2 }; return b;
        });
      });
      /* his tap goes to the nearest part, so a small nose is as easy to touch as a big tummy and nothing overlaps */
      g.tap(g.stage, function (ev) {
        var r = box.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, best = null, near = Math.max(46, h * 0.07);
        BODY.forEach(function (k) { spots[k].forEach(function (b) {
          var q = b._r, d = Math.hypot(Math.max(0, Math.abs(x - q.x) - q.w), Math.max(0, Math.abs(y - q.y) - q.h)) + Math.hypot((x - q.x) / q.w, (y - q.y) / q.h) * 0.5;
          if (d < near) { near = d; best = [k, b]; }
        }); });
        if (best) touch(best[0], best[1]);
      }, 400);
      function light(on) { if (want) spots[want].forEach(function (b) { b.classList.toggle("lit", on); }); }
      async function ask() {
        want = BODY[i % BODY.length]; var me = ++ticket; g.show("t_" + want, 2600); if (turn < 1) light(true);
        await g.say("t_" + want); if (turn >= 1) g.later(3500, function () { if (ticket === me && want) light(true); });
      }
      async function touch(k, b) {
        if (g.busy || !want) return; g.busy = true;
        if (k === want) {
          light(false); ticket++; want = null; var part = kid.querySelector('[data-p="' + k + '"]'); if (part) { part.style.transformBox = "fill-box"; part.style.transformOrigin = "center"; g.anim(part, [{ transform: "none" }, { transform: "scale(1.18)" }, { transform: "scale(.96)" }, { transform: "scale(1.12)" }, { transform: "none" }], { duration: 900 }); }
          HW.audio.sfx("chime"); g.sparkle(b); await g.name(k); i++; if (i % BODY.length === 0) turn++; if (i % 4 === 0) await g.praise(box); await g.wait(900); g.busy = false; ask();
        } else { g.wiggle(box); await g.name(k); light(true); g.show("t_" + want, 2200); await g.say("t_" + want); g.busy = false; }
      }
      g.later(300, ask);
    }
  });

  /* games already here that also belong in the Talking world */
  ["feelings", "actions", "routine", "seafriends", "fruitveg"].forEach(function (id) { var d = HW.gameById[id]; if (d && d.worlds.indexOf("talk") < 0) d.worlds.push("talk"); });
})();
