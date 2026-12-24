/* Harrison's World: games 62 to 65. My words, First then, My turn your turn, and My family.
   The first two are tools as much as games: the buttons never move, and nothing here ever hurries him. */
(function () {
  "use strict";
  var HW = window.HW, A = HW.art;
  function px(o) { return Object.keys(o).map(function (k) { return k + ":" + (typeof o[k] === "number" && k !== "z-index" ? o[k] + "px" : o[k]); }).join(";"); }
  function plain(k) { return HW.word(k).replace(/[.!?\u2026]+$/, ""); }
  function photo(it) { var i = document.createElement("img"); i.className = "photo"; i.alt = ""; i.draggable = false; i.src = it.photo; return i; }
  function pic(k) { return k === "car" ? HW.svgEl(A.car(A.COLOURS.red)) : HW.img({ teeth: "toothbrush", music: "note", play: "teddy", dressed: "tshirt" }[k] || k); }
  /* "a123" is something a grown-up added; anything else is one of the app's own words */
  function own(k) { return /^a\d+$/.test(k) ? HW.album.get(+k.slice(1)) : null; }
  function picOf(k) { var it = own(k); return it ? photo(it) : pic(k); }
  function nameOf(k) { var it = own(k); return it ? it.name : plain(k); }
  /* still() is false once something newer has been tapped, so only the last tap is ever spoken */
  function sayIt(g, k, still) { var it = own(k); g.show(it ? it.name : k, 0, !!it); return g.ready().then(function () { if (still && !still()) return; return it ? g.guard(HW.album.say(it)) : g.say(k); }); }
  /* the biggest writing that fits: a long name goes on two lines, and a very long word gets smaller */
  function fit(name, w, max) { var z = 0; name.split(/\s+/).forEach(function (q) { var n = 0; q.split("").forEach(function (ch) { n += /[WM@mw]/.test(ch) ? 1 : /[A-Z]/.test(ch) ? 0.74 : /[iljtf.,' ]/.test(ch) ? 0.4 : 0.62; }); z = Math.max(z, n); }); return Math.max(9, Math.min(max, w / Math.max(1, z))); }
  /* press and hold: for things that only a grown-up should be able to open */
  function hold(g, b, ms, fn) {
    var t = null; function off() { clearTimeout(t); b.classList.remove("held"); }
    b.style.setProperty("--hold", ms + "ms"); b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    b.addEventListener("pointerdown", function (e) { if (e.cancelable) e.preventDefault(); HW.audio.unlock(); b.classList.add("held"); clearTimeout(t); t = setTimeout(function () { off(); if (g.alive) fn(); }, ms); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { b.addEventListener(n, off); }); g.onCleanup(off);
  }

  /* the words a grown-up can put on the board. The order is fixed, so each button is always in the same place */
  HW.BOARD = ["more", "help", "stop", "alldone", "drink", "eat", "toilet", "hug", "yes", "no", "play", "outside", "tired", "hurts"];
  var TINT = { more: "#c9f2d3", help: "#ffe0e6", stop: "#ffd3cd", alldone: "#dfe4ff", drink: "#cfeaff", eat: "#ffe9c4", toilet: "#dff4f6", hug: "#ffdff0", yes: "#d2f5d6", no: "#ffdcd6", play: "#fff0b8", outside: "#dcf3cc", tired: "#e2dcfa", hurts: "#ffe3d0" };

  /* ================= 62 My words ================= */
  HW.registerGame({
    id: "mywords", title: "My words", desc: "Big buttons that say a word for him, any time he wants one", isNew: true, tool: true,
    world: "talk", worlds: ["talk", "dinner"], bg: "day", voice: HW.BOARD,
    icon: function () { return HW.img("help"); },
    start: function (g) {
      var keys = HW.BOARD.filter(function (k) { return HW.settings.words.indexOf(k) >= 0; }).concat(HW.album.list("word").map(function (x) { return "a" + x.id; }));
      if (!keys.length) keys = HW.BOARD.slice(0, 4);
      var s = g.size(), n = keys.length, best = null, last = 0, gap = Math.max(10, Math.min(s.w, s.h) * 0.025);
      for (var c = 1; c <= n; c++) { var r = Math.ceil(n / c), w = (s.w - gap * (c + 1)) / c, h = (s.h - gap * (r + 1)) / r, z = Math.min(w, h * 1.05); if (!best || z > best.z) best = { c: c, r: r, z: z, w: Math.min(w, h * 1.35), h: Math.min(h, w * 1.15) }; }
      var W = best.c * best.w + (best.c - 1) * gap, H = best.r * best.h + (best.r - 1) * gap, x0 = (s.w - W) / 2, y0 = (s.h - H) / 2;
      keys.forEach(function (k, i) {
        var b = g.el("button", "abs word-btn"), t = HW.el("span", "", null); b.setAttribute("aria-label", nameOf(k)); b.appendChild(picOf(k)); t.textContent = nameOf(k); b.appendChild(t);
        b.style.cssText = px({ left: x0 + (i % best.c) * (best.w + gap), top: y0 + Math.floor(i / best.c) * (best.h + gap), width: best.w, height: best.h, "--tint": TINT[k] || "#fff", "font-size": fit(nameOf(k), best.w - 26, Math.min(best.h * (/\s/.test(nameOf(k)) && own(k) ? 0.14 : 0.17), 40)) });
        /* a new tap always wins, so he never has to wait for the last word to finish */
        g.tap(b, function () { g.bounce(b); HW.audio.sfx("tap"); var me = ++last; HW.audio.stopVoice(); sayIt(g, k, function () { return me === last; }); }, 450);
      });
    }
  });

  /* ================= 63 First, then ================= */
  var kept = null;
  HW.STEPS = ["teeth", "washhands", "toilet", "bath", "bed", "dressed", "shoes", "coat", "breakfast", "lunch", "dinner", "snack", "drink", "car", "park", "shop", "nursery", "school", "swimming", "doctor", "haircut", "gohome", "outside", "story", "music", "play", "games", "hug"];
  HW.registerGame({
    id: "firstthen", title: "First, then", desc: "Two pictures that show what is happening now and what comes next", isNew: true, tool: true,
    world: "talk", worlds: ["talk"], bg: "day", voice: ["first", "then", "alldone"].concat(HW.STEPS),
    icon: function () { return HW.svgEl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="4" y="26" width="46" height="68" rx="12" fill="#fff"/><rect x="70" y="26" width="46" height="68" rx="12" fill="#ffe08a"/><path d="M52 60h12M58 52l9 8-9 8" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 60l8 9 13-18" stroke="#35ab5d" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'); },
    start: function (g) {
      /* if the tablet is turned round, the board comes back just as it was */
      var was = kept && Date.now() - kept.t < 1500 ? kept : null; kept = null; g.onCleanup(function () { kept = { t: Date.now(), at: at > 1 ? 0 : at, pick: picking }; });
      function ok(k) { return HW.STEPS.indexOf(k) >= 0 || !!own(k); }
      var two = [ok(HW.settings.firstthen[0]) ? HW.settings.firstthen[0] : "teeth", ok(HW.settings.firstthen[1]) ? HW.settings.firstthen[1] : "games"], at = was ? was.at : 0, wrap = null, cards = [], tick = null, seq = 0, picking = null;
      function board() {
        if (wrap) wrap.remove(); cards = []; seq++; g.busy = false; wrap = g.el("div", "ft-wrap");
        two.forEach(function (k, i) {
          var col = HW.el("div", "ft-col", wrap); HW.el("div", "ft-top", col).textContent = plain(i ? "then" : "first");
          var c = HW.el("button", "ft-card", col); c.setAttribute("aria-label", plain(i ? "then" : "first") + ", " + nameOf(k)); c.appendChild(picOf(k)); var nm = HW.el("span", "", c); nm.textContent = nameOf(k); HW.el("i", "ft-tick", c); cards.push(c); if (own(k)) nm.style.fontSize = "min(1em, " + fit(nameOf(k), c.clientWidth * 0.86 || 150, 60) + "px)";
          g.tap(c, function () { if (g.busy) return; tell(i); }, 700);
          if (!i) HW.el("div", "ft-arrow", wrap, HW.icons.arrow);
        });
        tick = HW.el("button", "ft-done", wrap); tick.setAttribute("aria-label", "Done"); tick.innerHTML = '<svg viewBox="0 0 48 48"><path d="M10 25l10 11 19-24" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        g.tap(tick, next, 900); paint();
        var ch = HW.el("button", "ft-change", wrap); ch.textContent = "Hold to change"; hold(g, ch, 1500, function () { pick(null); });
      }
      function paint() { cards.forEach(function (c, i) { c.classList.toggle("now", i === at); c.classList.toggle("over", i < at); }); }
      async function tell(i) { var me = ++seq; g.bounce(cards[i]); g.show(i ? "then" : "first", 1100); await g.say(i ? "then" : "first"); if (me !== seq) return; await sayIt(g, two[i], function () { return me === seq; }); }
      async function next() {
        if (g.busy) return; g.busy = true; var me = ++seq, done = cards[at]; at++; paint(); HW.audio.sfx("chime"); g.sparkle(done); await g.name("alldone"); if (me !== seq) return; await g.wait(400); if (me !== seq) return;
        if (at < 2) { g.busy = false; tell(1); return; }
        await g.praise(cards[1]); if (me !== seq) return; await g.wait(900); if (me !== seq) return; at = 0; g.busy = false; paint();
      }
      function pick(from) {
        var i = from ? 1 : 0, now = [from, null], opts = []; seq++; g.busy = true; HW.audio.stopVoice(); picking = { first: from }; var p = g.el("div", "ft-pick"), top = HW.el("div", "ft-ask", p), h = HW.el("span", "", top), no = HW.el("button", "ft-no", top), box = HW.el("div", "ft-grid", p); no.textContent = "Cancel";
        HW.onPress(no, function () { if (!g.alive) return; close(); }, 400);
        function close() { p.remove(); picking = null; board(); }
        /* the same picture can't be both First and Then */
        function ask() { h.textContent = i ? "What comes then?" : "What comes first?"; box.scrollTop = 0; opts.forEach(function (o) { o[1].style.display = i && o[0] === now[0] ? "none" : ""; }); }
        HW.STEPS.concat(HW.album.list("word").concat(HW.album.list("face")).map(function (x) { return "a" + x.id; })).forEach(function (k) {
          var b = HW.el("button", "ft-opt", box); b.appendChild(picOf(k)); var sp = HW.el("span", "", b); sp.textContent = nameOf(k); if (own(k)) sp.style.fontSize = fit(nameOf(k), 100, 17) + "px"; opts.push([k, b]);
          HW.onPress(b, function () { if (!g.alive || i > 1) return; now[i] = k; i++; if (i < 2) { picking = { first: k }; ask(); return; } two = now; HW.settings.firstthen = two.slice(); HW.saveSettings(); at = 0; close(); tell(0); }, 400);
        });
        ask();
      }
      board(); if (was && was.pick) pick(ok(was.pick.first || "") ? was.pick.first : null); else { var s0 = seq; g.later(300, function () { if (seq === s0 && !g.busy) tell(at); }); }
    }
  });

  /* ================= 64 My turn, your turn ================= */
  var BALLS = ["football", "basketball", "beachball"];
  HW.registerGame({
    id: "myturn", title: "My turn, your turn", desc: "Roll the ball to each other and take turns", isNew: true,
    world: "talk", worlds: ["talk", "calm"], bg: "day", voice: ["harrisonsturn", "grownupsturn"],
    icon: function () { return HW.img("football"); },
    start: function (g) {
      var s = g.size(), port = s.h > s.w, z = Math.min(port ? s.w * 0.4 : s.w * 0.26, port ? s.h * 0.24 : s.h * 0.5, 300), bz = z * 0.72, turn = 0, rolls = 0, spin = 0, ball, pads = [];
      var spot = port ? [[s.w / 2, s.h - z * 0.78], [s.w / 2, z * 0.72]] : [[z * 0.68, s.h * 0.56], [s.w - z * 0.68, s.h * 0.56]];
      var path = port ? { x: s.w / 2 - z * 0.24, y: z * 0.72, w: z * 0.48, h: s.h - z * 1.5 } : { x: z * 0.68, y: s.h * 0.56 - z * 0.24, w: s.w - z * 1.36, h: z * 0.48 };
      g.el("div", "abs turn-path").style.cssText = px({ left: path.x, top: path.y, width: path.w, height: path.h });
      [["child", "Harrison"], ["grownup", "Grown-up"]].forEach(function (p, i) {
        var b = g.el("button", "abs turn-pad p" + i); b.setAttribute("aria-label", p[1]); b.style.cssText = px({ left: spot[i][0] - z / 2, top: spot[i][1] - z / 2, width: z, height: z }); pads.push(b);
        var t = g.el("div", "abs turn-name"); t.textContent = p[1]; t.style.cssText = px({ left: spot[i][0] - z, top: spot[i][1] + (port && i === 0 ? z * 0.52 : port ? -z * 0.52 - 30 : z * 0.54), width: z * 2, "font-size": Math.max(18, z * 0.13) });
        var f = g.el("div", "abs turn-face"); f.appendChild(HW.img(p[0])); f.style.cssText = px({ left: port ? spot[i][0] + z * 0.46 : spot[i][0] - z * 0.21, top: port ? spot[i][1] - z * 0.21 : spot[i][1] - z * 0.98, width: z * 0.42, height: z * 0.42 });
        g.tap(b, function () { roll(i); }, 500);
      });
      ball = g.el("div", "abs turn-ball"); ball.style.cssText = px({ left: 0, top: 0, width: bz, height: bz }); kick(0);
      function kick(n) { ball.innerHTML = ""; ball.appendChild(HW.img(BALLS[n % 3])); }
      function at(i) { return [spot[i][0] - bz / 2, spot[i][1] - bz / 2]; }
      function put(p, r) { return "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px) rotate(" + r + "deg)"; }
      function wait() { pads.forEach(function (p, i) { g.glow(p, i === turn); p.classList.toggle("on", i === turn); }); g.name(turn ? "grownupsturn" : "harrisonsturn"); }
      async function roll(i) {
        if (g.busy) return; if (i !== turn) { g.wiggle(pads[i]); wait(); return; }
        g.busy = true; pads.forEach(function (p) { g.glow(p, false); p.classList.remove("on"); }); HW.audio.sfx("whoosh", 1.4); var a = at(turn), b = at(1 - turn), r = spin; spin += turn ? -540 : 540;
        await g.anim(ball, HW.reducedMotion() ? [{ transform: put(a, 0) }, { transform: put(b, 0) }] : [{ transform: put(a, r) }, { transform: put(b, spin) }], { duration: HW.reducedMotion() ? 900 : 1700, always: true, easing: "cubic-bezier(.3,.1,.3,1)" });
        HW.audio.sfx("drop"); turn = 1 - turn; rolls++; if (rolls % 6 === 0) { await g.praise(ball); kick(rolls / 6); } g.busy = false; wait();
      }
      ball.style.transform = put(at(0), 0); g.later(400, wait);
    }
  });

  /* ================= 65 My family ================= */
  HW.registerGame({
    id: "family", title: "My family", desc: "Tap a face and hear the name", isNew: true, tool: true,
    world: "talk", worlds: ["talk"], bg: "day", voice: [],
    icon: function () { return HW.img("family"); },
    start: function (g) {
      var s = g.size(), list = HW.album.list("face"), n = list.length, big = null, gap = Math.max(12, Math.min(s.w, s.h) * 0.03), best = null;
      if (!n) {
        var e = g.el("div", "fam-empty"); e.appendChild(HW.img("family")); HW.el("p", "", e).textContent = "A grown-up can add photos of his family here. They stay on this tablet."; var b = HW.el("button", "big-btn btn-go", e); b.textContent = "Hold to add photos"; b.classList.add("ft-change");
        hold(g, b, 2000, function () { HW.go("grownups", "family"); }); return;
      }
      for (var c = 1; c <= n; c++) { var r = Math.ceil(n / c), z = Math.min((s.w - gap * (c + 1)) / c, (s.h - gap * (r + 1)) / r / 1.2, 380); if (!best || z > best.z) best = { c: c, r: r, z: z }; }
      var y0 = (s.h - best.r * best.z * 1.2 - (best.r - 1) * gap) / 2;
      list.forEach(function (it, i) {
        var row = Math.floor(i / best.c), inRow = Math.min(best.c, n - row * best.c), x0 = (s.w - inRow * best.z - (inRow - 1) * gap) / 2, b = g.el("button", "abs fam-card");
        b.setAttribute("aria-label", it.name); b.appendChild(photo(it)); var t = HW.el("span", "", b); t.textContent = it.name;
        b.style.cssText = px({ left: x0 + (i % best.c) * (best.z + gap), top: y0 + row * (best.z * 1.2 + gap), width: best.z, height: best.z * 1.2, "font-size": fit(it.name, best.z - 24, best.z * (/\s/.test(it.name) ? 0.095 : 0.13)) });
        g.tap(b, function () { if (big) return; open(it); }, 600);
      });
      function open(it) {
        big = g.el("button", "fam-big"); big.setAttribute("aria-label", it.name); var f = HW.el("div", "fam-frame", big), z = Math.min(s.w * 0.86, s.h * 0.76); f.style.cssText = px({ width: z, height: z }); f.appendChild(photo(it)); var t = HW.el("span", "", big); t.textContent = it.name; t.style.fontSize = Math.min(s.h * 0.11, fit(it.name.replace(/\s/g, "x"), s.w * 0.92, 90)) + "px";
        HW.audio.sfx("sparkle"); g.show(it.name, 3000, true); var ready = false; g.later(500, function () { ready = true; }); g.guard(HW.album.say(it));
        g.anim(f, [{ transform: "scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 450 });
        /* tap the photo to hear the name again, tap round it to go back */
        g.tap(big, function (ev) { if (!ready) return; if (ev.target.closest && ev.target.closest(".fam-frame")) { g.bounce(f); g.show(it.name, 2500, true); g.guard(HW.album.say(it)); return; } big.remove(); big = null; }, 500);
        var back = HW.el("div", "fam-back", big); back.innerHTML = '<svg viewBox="0 0 48 48"><path d="M29 11 16 24l13 13" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      }
    }
  });
})();
