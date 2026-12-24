/* Harrison's World: games 57 to 61. Digger, Ice cream, Where is teddy?, Brush your teeth, and Pop it.
   Same rules as every other game: no timers, no scores, no losing, and the same word every time. */
(function () {
  "use strict";
  var HW = window.HW, A = HW.art, NUM = ["one", "two", "three", "four", "five"], N = 0;
  function px(o) { return Object.keys(o).map(function (k) { return k + ":" + (typeof o[k] === "number" && k !== "z-index" ? o[k] + "px" : o[k]); }).join(";"); }
  function svg(vb, body, defs) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + (defs ? "<defs>" + defs + "</defs>" : "") + body + "</svg>"; }
  function lin(id, a, b, c) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>'; }
  /* moves a number from 0 to 1 smoothly and calls draw with it. Less movement goes straight to the end */
  function glide(g, ms, draw) {
    return new Promise(function (res) {
      if (HW.reducedMotion()) { draw(1); g.later(800, res); return; }
      var t0 = performance.now(); (function f(now) { if (!g.alive) return; var t = Math.min(1, Math.max(0, (now - t0) / ms)); draw(t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); if (t < 1) requestAnimationFrame(f); else res(); })(t0);
    });
  }
  var oldPicture = HW.picture;
  HW.picture = function (key) { return key === "icecream" ? HW.img("icecream") : oldPicture(key); };

  /* ================= 57 Digger ================= */
  var LOADS = [["#8a5a38", "#6b4327", "#a8744c"], ["#f0c878", "#d9a850", "#fbe0a4"], ["#9aa3b5", "#737d92", "#c3cad8"]];
  function diggerSvg(icon) {
    var i = "dg" + (++N);
    return svg(icon ? "14 14 330 290" : "0 0 420 300", '<ellipse cx="118" cy="286" rx="112" ry="9" fill="#000" opacity=".16"/><g class="boom" transform="translate(176 192) rotate(-10)"><path d="M0 0 117-117" stroke="#e09a16" stroke-width="30" stroke-linecap="round"/><path d="M0 0 117-117" stroke="#ffc83d" stroke-width="20" stroke-linecap="round"/><g class="stick" transform="translate(117 -117) rotate(56.3)"><path d="M0 0 108 72" stroke="#e09a16" stroke-width="24" stroke-linecap="round"/><path d="M0 0 108 72" stroke="#ffc83d" stroke-width="15" stroke-linecap="round"/><circle r="13" fill="#5d6a86"/><g class="bucket" transform="translate(108 72) rotate(-46.3)"><g class="scoop"' + (icon ? ' style="display:none"' : "") + '><path d="M-34 14q30-34 62 0z"/></g><path d="M-38 6h70l-8 34q-28 26-54 0z" fill="url(#' + i + 'b)"/><path d="M-32 36l-4 13 10-7M-14 44l-2 13 10-9M6 46l2 13 8-10" fill="#c9d1e2" stroke="#8d98b3" stroke-width="2"/><circle cx="0" cy="0" r="11" fill="#5d6a86"/></g></g><circle r="17" fill="#5d6a86"/></g>' +
      '<rect x="34" y="236" width="172" height="48" rx="24" fill="#39415c"/><rect x="44" y="246" width="152" height="28" rx="14" fill="#5d6782"/><g fill="#39415c"><circle cx="62" cy="260" r="10"/><circle cx="98" cy="260" r="10"/><circle cx="134" cy="260" r="10"/><circle cx="172" cy="260" r="10"/></g>' +
      '<path d="M28 236v-52q0-14 14-14h146q16 0 18 16l6 50z" fill="url(#' + i + 'y)"/><path d="M112 172v-66q0-12 12-12h38q9 0 13 8l27 70z" fill="url(#' + i + 'y)"/><path d="M124 166v-54q0-6 6-6h28q5 0 7 4l22 56z" fill="#bfe6fb"/><path d="M132 158v-42h14l-8 42z" fill="#fff" opacity=".6"/><rect x="42" y="186" width="58" height="9" rx="4" fill="#c98a10" opacity=".6"/><rect x="42" y="202" width="58" height="9" rx="4" fill="#c98a10" opacity=".6"/><rect x="46" y="146" width="12" height="26" rx="5" fill="#5d6a86"/>',
      lin(i + "y", "#ffdf7a", "#ffc02e", "#e39a12") + lin(i + "b", "#aab4cc", "#8490ad", "#626d8c"));
  }
  function truckSvg() {
    var i = "tk" + (++N);
    return svg("0 0 330 210", '<ellipse cx="160" cy="200" rx="150" ry="8" fill="#000" opacity=".16"/><g class="tip"><g class="heap"></g><path d="M8 72h176v68q0 12-12 12H34q-10 0-13-10z" fill="url(#' + i + 'r)"/><path d="M8 72h176v12H12z" fill="#fff" opacity=".28"/><path d="M58 86v62M100 86v62M142 86v62" stroke="#a83226" stroke-width="6" opacity=".45"/></g><rect x="16" y="150" width="292" height="20" rx="8" fill="#4b5573"/><path d="M196 152V58q0-12 12-12h50q10 0 15 9l28 50q6 10 6 20v27z" fill="url(#' + i + 'b)"/><path d="M212 100V68q0-6 6-6h34q6 0 9 5l19 33z" fill="#c9ecfd"/><path d="M220 94V68h12l-6 26z" fill="#fff" opacity=".6"/><rect x="292" y="128" width="16" height="13" rx="5" fill="#fff3b0"/>' + wheel(64) + wheel(122) + wheel(262),
      lin(i + "r", "#ff8a72", "#ea5744", "#bd3a2b") + lin(i + "b", "#7fb6ff", "#4a86e8", "#2f62b8"));
    function wheel(x) { return '<circle cx="' + x + '" cy="172" r="27" fill="#2f3650"/><circle cx="' + x + '" cy="172" r="13" fill="#c9d1e2"/><circle cx="' + x + '" cy="172" r="5" fill="#7a86a3"/>'; }
  }
  HW.registerGame({
    id: "digger", title: "Digger", desc: "Tap the digger to fill the truck, then tip it out", isNew: true,
    world: "cars", worlds: ["cars", "numbers", "dinner"], bg: "day", voice: ["dig", "full", "tip", "truck"].concat(NUM),
    icon: function () { return HW.svgEl(diggerSvg(true)); },
    start: function (g) {
      var s = g.size(), port = s.h > s.w, line = s.h * (port ? 0.72 : 0.8), k = Math.min(s.w * 0.96 / 690, s.h * (port ? 0.5 : 0.66) / 300), load = 0, n = 0, state = "dig", max = 4;
      var pile = g.el("div", "abs"), dg = g.el("div", "abs"), hit = g.el("button", "abs"), tr = g.el("button", "abs"), hill = g.el("div", "abs");
      hit.setAttribute("aria-label", HW.word("digger")); tr.setAttribute("aria-label", HW.word("truck"));
      var dw = 420 * k, dh = 300 * k, dx = s.w / 2 - 350 * k, tk = k * 1.02, tw = 330 * tk, th = 210 * tk, tx = dx + 336 * k, ty = line - th * 0.95, pw = 136 * k;
      dg.style.cssText = px({ left: dx, top: line - dh * 0.95, width: dw, height: dh, "z-index": 3, "pointer-events": "none" }); hit.style.cssText = px({ left: dx, top: line - dh * 0.95, width: tx - dx, height: dh, "z-index": 5 }); /* his tap on any part of the truck counts for the truck */ tr.style.cssText = px({ left: tx, top: ty, width: tw, height: th, "z-index": 2 });
      dg.appendChild(HW.svgEl(diggerSvg())); tr.appendChild(HW.svgEl(truckSvg()));
      pile.style.cssText = px({ left: dx + 282 * k - pw / 2, top: line - 58 * k, width: pw, height: 66 * k, "z-index": 2 });
      var q = function (c) { return dg.querySelector("." + c); }, boom = q("boom"), stick = q("stick"), bucket = q("bucket"), scoop = q("scoop"), tip = tr.querySelector(".tip"), heap = tr.querySelector(".heap");
      /* boom, stick and bucket angles for each pose */
      function arm(a, b, c) { return [45 - a, b - 78.7 + a, c - b + 33.7]; }
      var REST = arm(55, 80, 0), DOWN = arm(30, 100, 14), LIFT = arm(64, 86, -12), UP = arm(66, 20, -12), OVER = arm(42, -10, -12), DROP = arm(42, -10, 78);
      function pose(p) { boom.setAttribute("transform", "translate(176 192) rotate(" + p[0] + ")"); stick.setAttribute("transform", "translate(117 -117) rotate(" + p[1] + ")"); bucket.setAttribute("transform", "translate(108 72) rotate(" + p[2] + ")"); pose.at = p; }
      var calm = HW.reducedMotion(); /* less movement: three still pictures, each held for a moment */
      function to(p, ms, passing) { if (calm) { if (passing) return Promise.resolve(); pose(p); return g.wait(900); } var a = pose.at; return glide(g, ms, function (t) { pose(a.map(function (v, i) { return v + (p[i] - v) * t; })); }); }
      function mound(w, h, c) { return svg("0 0 " + w + " " + h, '<path d="M0 ' + h + "C" + w * 0.14 + " " + h * 0.5 + " " + w * 0.3 + " 0 " + w * 0.5 + " 0S" + w * 0.86 + " " + h * 0.5 + " " + w + " " + h + 'z" fill="' + c[0] + '"/><path d="M' + w * 0.2 + " " + h * 0.62 + "C" + w * 0.3 + " " + h * 0.2 + " " + w * 0.4 + " " + h * 0.1 + " " + w * 0.5 + " " + h * 0.1 + '" stroke="' + c[2] + '" stroke-width="' + h * 0.1 + '" stroke-linecap="round" fill="none" opacity=".8"/><g fill="' + c[1] + '"><circle cx="' + w * 0.3 + '" cy="' + h * 0.8 + '" r="' + h * 0.07 + '"/><circle cx="' + w * 0.62 + '" cy="' + h * 0.5 + '" r="' + h * 0.06 + '"/><circle cx="' + w * 0.76 + '" cy="' + h * 0.82 + '" r="' + h * 0.08 + '"/><circle cx="' + w * 0.5 + '" cy="' + h * 0.76 + '" r="' + h * 0.05 + '"/></g>'); }
      function paintPile() { pile.innerHTML = ""; pile.appendChild(HW.svgEl(mound(190, 92, LOADS[load % 3]))); var z = 1 - n * 0.17; pile.style.transformOrigin = "50% 100%"; pile.style.transform = "scale(" + z + ")"; pile.style.transition = "transform .6s"; }
      function paintHeap() { var c = LOADS[load % 3], w = 40 + n * 32, h = 14 + n * 13; heap.innerHTML = n ? '<g transform="translate(' + (96 - w / 2) + " " + (74 - h) + ')">' + mound(w, h, c).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</g>" : ""; }
      function setTip(a) { tip.setAttribute("transform", "rotate(" + -a + " 26 150)"); }
      function fresh() { n = 0; state = "dig"; paintPile(); paintHeap(); setTip(0); hill.innerHTML = ""; g.glow(tr, false); g.glow(dg, true, true); }
      async function dig() {
        if (g.busy) return; if (state !== "dig") { g.glow(tr, true, true); g.wiggle(tr); return; }
        g.busy = true; g.glow(dg, false); HW.audio.sfx("engine", 1.6); g.name("dig"); await to(DOWN, 850); HW.audio.sfx("munch"); scoop.setAttribute("fill", LOADS[load % 3][0]); scoop.style.display = ""; n++; paintPile(); await to(LIFT, 550, true); await to(UP, 600, true); await to(OVER, 600); await to(DROP, 420, true); scoop.style.display = "none"; HW.audio.sfx("drop"); paintHeap(); g.bounce(tr); g.name(NUM[n - 1]); await to(UP, 450, true); await to(REST, 600);
        if (n >= max) { await g.wait(250); g.name("full"); state = "tip"; g.glow(tr, true, true); g.busy = false; } else { g.busy = false; g.glow(dg, true, true); }
      }
      async function empty() {
        if (g.busy) return; if (state !== "tip") { g.bounce(tr); g.name("truck"); return; }
        g.busy = true; g.glow(tr, false); HW.audio.sfx("engine", 2); g.name("tip"); var hw = tw * 0.62, hh = hw * 0.42; await glide(g, 1100, function (t) { setTip(38 * t); });
        heap.innerHTML = ""; pile.style.transform = "scale(0)"; HW.audio.sfx("stamp"); hill.style.cssText = px({ left: Math.max(4, tx - hw * 0.5), top: ty + th * 0.95 - hh, width: hw, height: hh, "z-index": 4 }); hill.innerHTML = ""; hill.appendChild(HW.svgEl(mound(190, 80, LOADS[load % 3]))); await g.anim(hill, [{ transform: "scale(.2)", opacity: 0, transformOrigin: "50% 100%" }, { transform: "none", opacity: 1, transformOrigin: "50% 100%" }], { duration: 500 });
        await glide(g, 900, function (t) { setTip(38 * (1 - t)); }); await g.praise(tr); await g.wait(500); await g.anim(hill, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, always: true }); load++; g.busy = false; fresh();
      }
      pose(REST); scoop.style.display = "none"; g.tap(hit, dig, 500); g.tap(tr, empty, 500); g.tap(pile, dig, 500); fresh(); g.later(500, function () { g.name("digger"); });
    }
  });

  /* ================= 58 Ice cream ================= */
  var FLAV = { strawberry: ["#ffc2d1", "#ff94ae", "#e8708f"], chocolate: ["#b98058", "#8f5a36", "#6b3f22"], vanilla: ["#fff6d8", "#fbe6a6", "#e2c572"], mint: ["#c9f5df", "#93e0bd", "#5fbd94"] };
  function scoopSvg(k) { var c = FLAV[k], i = "sc" + (++N), bits = k === "chocolate" ? "#5a3118" : k === "mint" ? "#5a3118" : k === "strawberry" ? "#d94f74" : "#f3d27a"; return svg("0 0 200 150", '<path d="M14 104C6 40 52 6 100 6s94 34 86 98c14 4 12 26-4 26-8 16-26 14-32 2-8 14-30 14-36 0-8 16-32 14-38-2-8 14-28 12-34-4-10 6-26 4-28-26z" fill="url(#' + i + ')"/><path d="M46 60C54 38 72 26 90 24" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".55"/><g fill="' + bits + '" opacity=".75"><ellipse cx="78" cy="72" rx="6" ry="4"/><ellipse cx="128" cy="54" rx="6" ry="4"/><ellipse cx="108" cy="94" rx="6" ry="4"/><ellipse cx="152" cy="92" rx="6" ry="4"/><ellipse cx="50" cy="98" rx="6" ry="4"/></g>', lin(i, c[0], c[1], c[2])); }
  function coneSvg() { var i = "cn" + (++N); return svg("0 0 200 230", '<path d="M22 22h156L104 224q-4 8-8 0z" fill="url(#' + i + ')"/><g stroke="#b9772c" stroke-width="5" opacity=".55"><path d="M48 26 118 178M92 26l42 106M136 26l18 48M152 26 82 178M108 26 66 132M64 26 46 74"/></g><rect x="12" y="8" width="176" height="26" rx="13" fill="#f0b35e"/><rect x="12" y="8" width="176" height="10" rx="5" fill="#ffd796"/>', lin(i, "#f6c274", "#e8a24a", "#c97f2c")); }
  function bottleSvg() { return svg("0 0 120 170", '<path d="M50 6h20l5 30H45z" fill="#fff"/><rect x="24" y="34" width="72" height="128" rx="22" fill="#d9405e"/><rect x="24" y="34" width="26" height="128" rx="13" fill="#fff" opacity=".25"/><circle cx="62" cy="100" r="25" fill="#fff"/><path d="M62 88c8-10 22 0 14 11l-14 14-14-14c-8-11 6-21 14-11z" fill="#d9405e"/>'); }
  function shakerSvg() { return svg("0 0 120 170", '<path d="M30 44Q60-8 90 44z" fill="#c9d3ea"/><g fill="#7d8ab0"><circle cx="48" cy="34" r="4"/><circle cx="60" cy="26" r="4"/><circle cx="72" cy="34" r="4"/></g><rect x="26" y="42" width="68" height="120" rx="18" fill="#7f9cf0"/><g stroke-width="8" stroke-linecap="round"><path d="M44 74l10 8" stroke="#ffd23f"/><path d="M74 70l-4 12" stroke="#ff7a9a"/><path d="M46 108l12-2" stroke="#7be08f"/><path d="M72 104l8 10" stroke="#fff"/><path d="M50 138l8 8" stroke="#ff9e3d"/><path d="M76 134l-10 6" stroke="#ffd23f"/></g>'); }
  HW.registerGame({
    id: "icecream", title: "Ice cream", desc: "Pick the scoops, add sauce and sprinkles, then eat it up", isNew: true,
    world: "fruitveg", worlds: ["fruitveg", "talk", "dinner", "numbers"], bg: "kitchen", voice: Object.keys(FLAV).concat(["cone", "sauce", "sprinkles", "icecream", "yum", "alldone"]),
    icon: function () { return HW.img("icecream"); },
    start: function (g) {
      var s = g.size(), port = s.h > s.w, rowH = 0, tall = 0, cw = 0, row = null, top = null, stack = null, n = 0, bites = 0, sw = 0, sh = 0, x = !port && s.h < 420 ? s.w * 0.17 : s.w / 2, base, ys = [];
      function begin() {
        if (stack) stack.remove(); if (row) row.remove(); n = bites = 0; ys = []; stack = g.el("button", "abs ice"); stack.setAttribute("aria-label", HW.word("icecream")); var W = sw, H = tall; base = H - cw * 1.15;
        stack.style.cssText = px({ left: x - W / 2, top: Math.max(s.h * 0.03, s.h - rowH - H - s.h * 0.03), width: W, height: H }); var c = HW.el("div", "abs", stack); c.style.cssText = px({ left: (W - cw) / 2, top: base, width: cw, height: cw * 1.15 }); c.appendChild(HW.svgEl(coneSvg())); g.tap(stack, eat, 500); HW.audio.sfx("pop"); g.name("cone"); g.anim(c, [{ transform: "translateY(20%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 500 }); g.later(900, scoops);
      }
      function put(el, y, w, h, ms, z) { el.style.cssText = px({ left: (sw - w) / 2, top: y, width: w, height: h, "z-index": z || 2 }); return g.anim(el, [{ transform: "translateY(" + -(y + h + 40) + "px)" }, { transform: "none", offset: 0.8 }, { transform: "scaleY(.9) translateY(4%)", offset: 0.9 }, { transform: "none" }], { duration: ms || 650, easing: "cubic-bezier(.5,0,.8,.6)" }); }
      function scoops() {
        var all = HW.shuffle(Object.keys(FLAV)).slice(0, HW.settings.choices >= 3 ? 3 : 2); if (row) row.remove();
        row = g.choices(all, function (k) { return HW.svgEl(scoopSvg(k)); }, async function (k) { if (g.busy) return; g.busy = true; var e = HW.el("div", "abs", stack), y = base - sh * 0.66 - n * sh * 0.6; e.appendChild(HW.svgEl(scoopSvg(k))); ys.push(y); g.name(k); await put(e, y, sw, sh, 650, 2 + n); HW.audio.sfx("drop"); n++; await g.wait(350); g.busy = false; if (n < 3) scoops(); else extra("sauce"); });
      }
      function extra(k) {
        row.remove(); row = g.el("div", "choices"); var b = HW.el("button", "choice glow", row); b.setAttribute("aria-label", HW.word(k)); b.appendChild(HW.svgEl(k === "sauce" ? bottleSvg() : shakerSvg())); if (k === "sauce") g.later(100, function () { g.show("sauce"); });
        g.tap(b, async function () { if (g.busy) return; g.busy = true; b.classList.remove("glow"); g.name(k); var y = ys[2], e = HW.el("div", "abs", stack);
          if (k === "sauce") { HW.audio.sfx("stir"); e.appendChild(HW.svgEl(svg("0 0 200 110", '<path d="M26 74C20 30 58 4 100 4s80 26 74 70c-2 20-20 18-22 2-2 26-24 26-26 2-2 34-26 34-28 0-2 22-24 22-26 0-4 18-22 16-22-2-4 14-22 14-24-2z" fill="#d9304f"/><path d="M56 40C64 26 78 20 92 18" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".5"/>'))); await put(e, y - sh * 0.03, sw * 0.96, sw * 0.96 * 0.55, 700, 7); }
          else { HW.audio.sfx("shake"); var h = ""; for (var i = 0; i < 26; i++) { var a = i * 2.4, r = Math.sqrt((i + 0.5) / 26), X = 100 + Math.cos(a) * r * 74, Y = 62 - Math.abs(Math.sin(a)) * r * 46 + (i % 4) * 9; h += '<path d="M' + X.toFixed(0) + " " + Y.toFixed(0) + "l" + (i % 2 ? "8 5" : "-3 9") + '" stroke="' + ["#ffd23f", "#6fb8ff", "#7be08f", "#ff9e3d", "#fff", "#b98cff"][i % 6] + '" stroke-width="6" stroke-linecap="round"/>'; } e.appendChild(HW.svgEl(svg("0 0 200 110", h))); await put(e, y, sw, sw * 0.55, 900, 8); }
          await g.wait(400); g.busy = false; if (k === "sauce") extra("sprinkles"); else { row.remove(); row = null; g.sparkle(stack); g.name("icecream"); g.glow(stack, true, true); } }, 500);
      }
      async function eat() {
        if (g.busy) return; if (n < 3 || row) { return; } g.busy = true; g.glow(stack, false); bites++; HW.audio.sfx("munch"); var z = 1 - bites * 0.24;
        await g.anim(stack, [{ transform: "none" }, { transform: "scale(.94) rotate(-3deg)" }, { transform: "scale(1.02) rotate(3deg)" }, { transform: "none" }], { duration: 700 });
        var kids = [].slice.call(stack.children).filter(function (e) { return +e.style.zIndex >= 2; }).sort(function (a, b) { return b.style.zIndex - a.style.zIndex; }); (bites === 1 ? kids.slice(0, 3) : kids.slice(0, 1)).forEach(function (e) { e.style.transition = "opacity .5s"; e.style.opacity = 0; g.later(520, function () { e.remove(); }); }); g.name("yum"); await g.wait(900);
        if (bites >= 3) { stack.style.transition = "opacity .6s"; stack.style.opacity = 0; g.name("alldone"); await g.wait(1500); await g.praise(g.stage); await g.wait(500); g.busy = false; begin(); return; } g.busy = false; g.glow(stack, true, true);
      }
      /* measure the row of choices first, so that the cone always stands clear of it */
      var probe = g.choices(["mint", "vanilla"], function (k) { return HW.svgEl(scoopSvg(k)); }, function () {}); rowH = s.h - (probe.getBoundingClientRect().top - g.stage.getBoundingClientRect().top); if (!(rowH > 60 && rowH < s.h * 0.6)) rowH = s.h * 0.36; probe.remove(); if (x < s.w / 2) rowH = s.h * 0.02;
      tall = Math.min(s.h * 0.94 - rowH, s.w * 1.2, 620); cw = tall * 0.36; sw = cw * 1.12; sh = sw * 0.75;
      var top0 = Math.max(s.h * 0.03, s.h - rowH - tall - s.h * 0.03), rackY = top0 + tall - cw * 0.72, rackW = cw * 1.7, foot = Math.max(rackY + cw * 0.5, s.h * (rowH < s.h * 0.1 ? 0.97 : 0.93)), rackH = foot - rackY, u = rackW / 200, rk = g.el("div", "abs");
      rk.style.cssText = px({ left: x - rackW / 2, top: rackY, width: rackW, height: rackH, "z-index": 3, "pointer-events": "none" });
      rk.appendChild(HW.svgEl(svg("0 0 200 " + (rackH / u).toFixed(0), '<rect x="14" y="14" width="14" height="' + (rackH / u - 14).toFixed(0) + '" fill="#b97a47"/><rect x="172" y="14" width="14" height="' + (rackH / u - 14).toFixed(0) + '" fill="#b97a47"/><rect x="2" y="' + (rackH / u - 12).toFixed(0) + '" width="196" height="12" rx="5" fill="#a86a3a"/><rect x="0" y="0" width="200" height="24" rx="10" fill="#dca169"/><rect x="0" y="0" width="200" height="9" rx="4" fill="#fff" opacity=".35"/>')));
      begin();
    }
  });

  /* ================= 59 Where is teddy? ================= */
  function tableSvg() { var i = "tb" + (++N); return svg("0 0 260 180", '<path d="M34 40h22l-6 136H30zM204 40h22l4 136h-20z" fill="#a8683a"/><rect x="8" y="20" width="244" height="28" rx="12" fill="url(#' + i + ')"/><rect x="8" y="20" width="244" height="9" rx="4" fill="#fff" opacity=".3"/>', lin(i, "#e5ab74", "#cf8f56", "#a96c3a")); }
  function bedSvg() { var i = "bd" + (++N); return svg("0 0 300 190", '<rect x="8" y="26" width="26" height="160" rx="11" fill="#b97a47"/><rect x="266" y="82" width="24" height="104" rx="10" fill="#b97a47"/><rect x="24" y="126" width="250" height="38" rx="10" fill="#fff"/><rect x="36" y="92" width="80" height="42" rx="20" fill="#fff"/><rect x="36" y="118" width="80" height="16" rx="8" fill="#dbe5fa"/><path d="M104 104h146q24 0 24 24v36H104z" fill="url(#' + i + ')"/><path d="M104 104h30v60h-30z" fill="#a9ccff"/><g fill="#ffe27a"><circle cx="164" cy="136" r="8"/><circle cx="204" cy="128" r="8"/><circle cx="240" cy="144" r="8"/></g>', lin(i, "#8dbbff", "#6a9cf0", "#4a78cc")); }
  function boxSvg(front) { var i = "bx" + (++N); return svg("0 0 220 170", front ? '<path d="M14 62h192l-12 96q-1 8-10 8H36q-9 0-10-8z" fill="url(#' + i + ')"/><rect x="6" y="52" width="208" height="24" rx="10" fill="#ffb14a"/><rect x="6" y="52" width="208" height="9" rx="4" fill="#fff" opacity=".35"/><path d="M110 94l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#fff"/>' : '<path d="M16 58h188l-6 26H22z" fill="#8a4a12"/>', lin(i, "#ff9e5a", "#f07a34", "#c9571c")); }
  function curtainSvg(left) { var i = "cu" + (++N), s = ""; for (var k = 0; k < 4; k++) s += '<rect x="' + k * 30 + '" y="14" width="31" height="246" rx="8" fill="url(#' + i + ')"/>'; return svg("0 0 122 262", s + (left ? '<path d="M0 150h122v16H0z" fill="#ffd166"/>' : ""), '<linearGradient id="' + i + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#a86fe0"/><stop offset=".5" stop-color="#cda3f5"/><stop offset="1" stop-color="#9258cc"/></linearGradient>').replace("<svg ", '<svg preserveAspectRatio="none" '); }
  function windowSvg() { return svg("0 0 260 230", '<rect x="6" y="6" width="248" height="190" rx="14" fill="#fff"/><rect x="20" y="20" width="220" height="162" rx="8" fill="#9bdcff"/><circle cx="196" cy="56" r="20" fill="#ffe27a"/><path d="M20 150q60-34 116-6t104-10v48H20z" fill="#8fd07e"/><path d="M130 20v162M20 100h220" stroke="#fff" stroke-width="10"/>'); }
  var PLACES = ["under", "on", "in", "behind"];
  HW.registerGame({
    id: "teddy", title: "Where is teddy?", desc: "Find teddy in the box, on the bed, and more", isNew: true,
    world: "talk", worlds: ["talk"], bg: "day", voice: ["whereteddy", "hereiam"].concat(PLACES),
    icon: function () { return HW.img("teddy"); },
    start: function (g) {
      var s = g.size(), port = s.h > s.w, order = [], want = null, spots = {}, tz, ted = null, tries = 0;
      function add(cls, x, y, w, h, z, art) { var e = g.el("div", "abs"); e.style.cssText = px({ left: x, top: y, width: w, height: h, "z-index": z, "pointer-events": "none" }); if (art) { e.appendChild(HW.svgEl(art)); e.firstChild.style.cssText = "width:100%;height:100%"; } return e; }
      var u = port ? Math.min(s.w / 2.3, s.h * 0.3) : Math.min(s.w / 4.2, s.h * 0.5), F = port ? [s.h * 0.43, s.h * 0.93] : [s.h * 0.92, s.h * 0.92]; tz = u * 0.5;
      var cx = port ? { behind: s.w * 0.26, on: s.w * 0.73, under: s.w * 0.26, in: s.w * 0.75 } : { behind: s.w * 0.13, under: s.w * 0.375, in: s.w * 0.61, on: s.w * 0.85 }, fy = port ? { behind: F[0], on: F[0], under: F[1], in: F[1] } : { behind: F[0], under: F[0], in: F[0], on: F[0] };
      /* the room: an upstairs floor when upright, and pictures and flags on the wall where there is space */
      if (port) { add("", 0, F[0] - 6, s.w, Math.max(16, s.h * 0.028), 1).style.cssText += ";background:linear-gradient(#dcae7c,#b98250);border-top:4px solid #f0cda2"; }
      var wall = port ? s.h * 0.3 : F[0] - u * 1.2;
      if (wall > 70) {
        var fl = "", cols = ["#ff8f7a", "#ffd166", "#7fd6a0", "#7fb6ff", "#c79bf2"]; for (var q = 0; q < 12; q++) { var X = q * 84 + 10, Y = 14 + Math.sin((q + 0.5) / 12 * Math.PI) * 34; fl += '<path d="M' + X + " " + Y.toFixed(0) + 'h64l-32 52z" fill="' + cols[q % 5] + '"/>'; }
        add("", s.w * 0.03, port ? F[0] + s.h * 0.035 : 6, s.w * 0.94, s.w * 0.94 * 0.11, 0, svg("0 0 1008 118", '<path d="M0 12Q504 58 1008 12" stroke="#fff" stroke-width="5" fill="none"/>' + fl));
        var fw = Math.min(u * 0.52, wall * 0.62), fy2 = F[0] - u * 0.78 - fw * 1.05, frame = function (cx0, c, b, y2) { add("", cx0 - fw / 2, y2 || fy2, fw, fw, 0, svg("0 0 100 100", '<rect x="3" y="3" width="94" height="94" rx="12" fill="#c98f58"/><rect x="11" y="11" width="78" height="78" rx="6" fill="' + c + '"/>' + b)); };
        if (port) fw = u * 0.42; var low = port ? (F[0] + F[1] - u * 0.66) / 2 - fw * 0.42 : 0; frame(port ? cx.under : s.w * 0.375, "#cfeaff", '<path d="M11 70q20-22 40-8t38-10v37H11z" fill="#8fd07e"/><circle cx="68" cy="32" r="11" fill="#ffd84d"/>', low); frame(port ? cx.in : s.w * 0.61, "#ffe3ec", '<path d="M50 76C16 52 30 24 50 40c20-16 34 12 0 36z" fill="#ef6f8f"/>', low); frame(port ? cx.on : s.w * 0.85, "#35407e", '<path d="M50 24l8 17 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z" fill="#ffd84d"/>');
      }
      /* furniture: [front pieces are drawn over teddy] */
      var w = u * 0.92; add("", cx.behind - w * 0.5, fy.behind - w * 1.1, w, w * 0.885, 1, windowSvg()); var cuA = add("", cx.behind - w * 0.56, fy.behind - w * 1.16, w * 0.43, w * 1.15, 4, curtainSvg(1)), cuB = add("", cx.behind + w * 0.15, fy.behind - w * 1.16, w * 0.43, w * 1.15, 4, curtainSvg(1));
      add("", Math.max(5, cx.behind - w * 0.64), fy.behind - w * 1.2, w * 0.64 + cx.behind - Math.max(5, cx.behind - w * 0.64), w * 0.06, 5).style.background = "#b97a47"; g.stage.lastChild.style.borderRadius = "99px";
      var tb = add("", cx.under - u * 0.46, fy.under - u * 0.66, u * 0.92, u * 0.64, 4, tableSvg()), bd = add("", cx.on - u * 0.5, fy.on - u * 0.63, u, u * 0.633, 1, bedSvg()), bk = add("", cx.in - u * 0.4, fy.in - u * 0.62, u * 0.8, u * 0.618, 1, boxSvg(0)), bf = add("", cx.in - u * 0.4, fy.in - u * 0.62, u * 0.8, u * 0.618, 4, boxSvg(1));
      var PART = { behind: [cuA, cuB], under: [tb], on: [bd], in: [bk, bf] }, AT = { behind: [cx.behind - w * 0.27, fy.behind - tz * 0.98], under: [cx.under, fy.under - tz * 0.98], on: [cx.on + u * 0.1, fy.on - u * 0.29 - tz * 0.9], in: [cx.in, fy.in - u * 0.42 - tz * 0.62] };
      ted = g.el("div", "abs"); ted.style.pointerEvents = "none"; ted.appendChild(HW.img("teddy"));
      PLACES.forEach(function (k) { var b = g.el("button", "abs teddy-spot"), hw = port ? s.w * 0.48 : s.w * 0.235, hh = u * 1.25; b.setAttribute("aria-label", HW.word(k)); b.style.cssText = px({ left: cx[k] - hw / 2, top: fy[k] - hh, width: hw, height: hh + 10, "z-index": 6 }); spots[k] = b; g.tap(b, function () { tap(k); }, 500); });
      function place(k) { var p = AT[k], dx = k === "behind" ? tz * 0.02 : 0; ted.style.cssText = px({ left: p[0] - tz / 2 + dx, top: p[1], width: tz, height: tz, "z-index": 3, "pointer-events": "none" }); if (k === "behind") ted.style.left = cx.behind - w * 0.13 - tz * 0.46 + "px"; }
      var ask = { q: [], n: 0, asked: false };
      async function next() {
        g.busy = true; if (!ask.q.length) { ask.q = HW.shuffle(PLACES); if (ask.q[0] === want) ask.q.push(ask.q.shift()); } want = ask.q.shift(); tries = 0;
        ted.style.opacity = 0; place(want); ted.style.opacity = 0; await g.wait(350); g.anim(ted, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, always: true }); g.show("whereteddy", 2600); g.busy = false; if (ask.asked) g.say("whereteddy"); ask.asked = true; /* the first time, the name of the game has just asked it */
        var me = want; g.later(6000, function () { if (want === me && !g.busy) hint(); });
      }
      function hint() { g.glow(ted, true, true); }
      async function tap(k) {
        if (g.busy || !want) return; g.busy = true;
        if (k === want) {
          g.glow(ted, false); HW.audio.sfx("chime"); await g.name(k); ted.style.zIndex = 5; await g.anim(ted, [{ transform: "none" }, { transform: "translateY(-" + tz * 0.35 + "px) scale(1.25)" }, { transform: "translateY(-" + tz * 0.28 + "px) scale(1.2)" }], { duration: 600 }); g.sparkle(spots[k]); await g.name("hereiam"); if (++ask.n % 4 === 0) await g.praise(spots[k]); await g.wait(500); await g.anim(ted, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, always: true }); ted.getAnimations && ted.getAnimations().forEach(function (a) { a.cancel(); }); next();
        } else { PART[k].forEach(function (e) { g.wiggle(e); }); hint(); g.show("whereteddy", 2000); await g.say("whereteddy"); g.busy = false; }
      }
      next();
    }
  });

  /* ================= 60 Brush your teeth ================= */
  HW.registerGame({
    id: "teeth", title: "Brush your teeth", desc: "Rub the alien's teeth until they are all clean", isNew: true,
    world: "talk", worlds: ["talk", "dinner", "calm"], bg: "day", voice: ["brush", "topteeth", "bottomteeth", "allclean"],
    icon: function () { return HW.img("toothbrush"); },
    start: function (g) {
      var s = g.size(), port = s.h > s.w, W = Math.min(s.w * (port ? 0.98 : 0.72), s.h * 1.25, 900), H = W * 0.74, x0 = s.w / 2 - W / 2, y0 = (s.h - H) * 0.55, teeth = [], rowNow = 0, down = false, brushEl, last = 0, said = 0, done = false, i = "tt" + (++N);
      var face = g.el("div", "abs"); face.style.cssText = px({ left: x0, top: y0, width: W, height: H, "pointer-events": "none" });
      face.appendChild(HW.svgEl(svg("0 0 400 296", '<path d="M130 44 112 20M270 44l18-24" stroke="#4fa863" stroke-width="9" stroke-linecap="round"/><circle cx="110" cy="16" r="13" fill="#ffc83d"/><circle cx="290" cy="16" r="13" fill="#ffc83d"/><ellipse cx="200" cy="164" rx="196" ry="132" fill="url(#' + i + ')"/><circle cx="140" cy="66" r="27" fill="#fff"/><circle cx="260" cy="66" r="27" fill="#fff"/><circle cx="143" cy="71" r="14" fill="#27304f"/><circle cx="257" cy="71" r="14" fill="#27304f"/><circle cx="148" cy="65" r="5" fill="#fff"/><circle cx="262" cy="65" r="5" fill="#fff"/><ellipse cx="52" cy="128" rx="20" ry="13" fill="#ff9fb0" opacity=".5"/><ellipse cx="348" cy="128" rx="20" ry="13" fill="#ff9fb0" opacity=".5"/><path d="M52 116Q200 96 348 116q22 4 20 28-14 124-168 124T32 144q-2-24 20-28z" fill="#6f2338"/><path d="M52 116Q200 96 348 116q22 4 20 28-14 124-168 124T32 144q-2-24 20-28z" fill="none" stroke="#3f9152" stroke-width="7"/><path d="M116 232q84-54 168 0-34 32-84 32t-84-32z" fill="#f27a90"/>', '<radialGradient id="' + i + '" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#c6f5c4"/><stop offset=".55" stop-color="#86d791"/><stop offset="1" stop-color="#55b069"/></radialGradient>')));
      function build() {
        teeth.forEach(function (t) { t.el.remove(); }); teeth = []; done = false; rowNow = 0;
        [0, 1].forEach(function (r) { var n = r ? 6 : 7, tw = W * (r ? 0.104 : 0.108), th = W * (r ? 0.115 : 0.135); for (var k = 0; k < n; k++) { var a = (k - (n - 1) / 2) / ((n - 1) / 2), e = g.el("div", "abs tooth"), cy = r ? y0 + W * (0.565 - a * a * 0.085) : y0 + W * (0.335 + a * a * 0.03); e.style.cssText = px({ left: s.w / 2 + a * W * (r ? 0.29 : 0.355) - tw / 2, top: cy - th / 2, width: tw, height: th, "border-radius": r ? "38% 38% 24% 24%" : "24% 24% 42% 42%" }); var d = HW.el("div", "tooth-dirt", e); teeth.push({ el: e, d: d, r: r, x: s.w / 2 + a * W * (r ? 0.29 : 0.355), y: cy, w: tw, h: th, v: 1 }); } });
        mark();
      }
      function mark() { teeth.forEach(function (t) { t.el.classList.toggle("todo", t.r === rowNow && t.v > 0); }); }
      function moveBrush(x, y) { var z = Math.min(W * 0.3, 210); brushEl.style.transform = "translate(" + (x - z * 0.2) + "px," + (y - z * 0.2) + "px)"; }
      brushEl = g.el("div", "abs"); (function () { var z = Math.min(W * 0.3, 210); brushEl.style.cssText = px({ left: 0, top: 0, width: z, height: z, "z-index": 6, "pointer-events": "none" }); brushEl.appendChild(HW.img("toothbrush")); moveBrush(Math.min(s.w - z * 0.85, s.w * (port ? 0.6 : 0.8)), Math.min(s.h - z * 0.85, s.h * (port ? 0.84 : 0.7))); })();
      function foam(x, y) { var b = g.el("div", "abs foam"), z = HW.rand(12, 30) * W / 700; b.style.cssText = px({ left: x - z / 2 + HW.rand(-22, 22), top: y - z / 2 + HW.rand(-14, 14), width: z, height: z }); g.later(1300, function () { b.remove(); }); }
      function rub(x, y, amount) {
        if (done || g.busy) return; var hit = null, best = 1e9; teeth.forEach(function (t) { if (t.v <= 0) return; var d = Math.hypot(Math.max(0, Math.abs(x - t.x) - t.w * 0.55), Math.max(0, Math.abs(y - t.y) - t.h * 0.6)); if (d < best) { best = d; hit = t; } });
        if (!hit || best > W * 0.05) return; hit.v = Math.max(0, hit.v - amount); hit.d.style.opacity = hit.v; if (Math.random() < 0.5) foam(x, y); var now = Date.now();
        if (now - last > 320) { last = now; HW.audio.sfx("shake"); } if (now - said > 6500 && !HW.audio.isSpeaking()) { said = now; g.name("brush"); }
        if (hit.v <= 0.02) { hit.v = 0; hit.d.style.opacity = 0; HW.audio.sfx("note", 4 + teeth.filter(function (t) { return t.v === 0; }).length % 7); hit.el.classList.add("clean"); mark(); check(); }
      }
      async function check() {
        var left = teeth.filter(function (t) { return t.v > 0; }); if (left.length) { if (!left.some(function (t) { return t.r === rowNow; })) { rowNow = 1 - rowNow; mark(); said = Date.now(); g.name(rowNow ? "bottomteeth" : "topteeth"); } return; }
        done = true; g.busy = true; await g.wait(300); g.sparkle(face); await g.name("allclean"); await g.praise(face); await g.wait(1800); g.busy = false; build(); said = Date.now(); g.name("topteeth");
      }
      function at(ev) { var r = g.stage.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
      var st = g.stage; function dn(ev) { down = true; var p = at(ev); moveBrush(p[0], p[1]); rub(p[0], p[1], 0.36); } function mv(ev) { if (!down || !g.alive) return; var p = at(ev); moveBrush(p[0], p[1]); rub(p[0], p[1], 0.075); } function up() { down = false; }
      st.addEventListener("pointerdown", dn); st.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
      g.onCleanup(function () { st.removeEventListener("pointerdown", dn); st.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); });
      build(); g.later(500, function () { said = Date.now(); g.name("topteeth"); });
    }
  });

  /* ================= 61 Pop it ================= */
  var ROWS = [["red", "#ff8a80", "#e5484d"], ["orange", "#ffc07a", "#f28a2e"], ["yellow", "#ffe98a", "#f0c22e"], ["green", "#9be6a4", "#46b45c"], ["blue", "#8cc4ff", "#3f7fdc"], ["purple", "#d0aaf7", "#8e5cc7"]];
  /* which bubbles each board has: a square, a heart and a circle */
  var BOARDS = [["111111", "111111", "111111", "111111", "111111", "111111"], ["011011", "111111", "111111", "011110", "001100", ""], ["001100", "011110", "111111", "111111", "011110", "001100"]];
  var WIDE = [["11111111", "11111111", "11111111", "11111111"], ["01100110", "11111111", "01111110", "00011000"], ["00111100", "11111111", "11111111", "00111100"]];
  HW.registerGame({
    id: "popit", title: "Pop it", desc: "Pop every bubble, then flip it over and pop them again", isNew: true,
    world: "calm", worlds: ["calm", "dinner", "shapes"], bg: "space", voice: ["pop", "flip"].concat(ROWS.map(function (r) { return r[0]; })),
    icon: function () { return HW.svgEl(popIcon()); },
    start: function (g) {
      var s = g.size(), wide = s.w > s.h && s.h < 420, nc = wide ? 8 : 6, nr = wide ? 4 : 6, hue = wide ? [0, 2, 3, 4] : [0, 1, 2, 3, 4, 5], c = Math.min(s.w * 0.9 / nc, s.h * 0.86 / nr, 120), bw = c * nc, bh = c * nr, bi = 0, cells = [], down = false, busy = false, pops = 0, board = g.el("div", "abs popit"); board.style.cssText = px({ left: s.w / 2 - bw / 2, top: s.h / 2 - bh / 2, width: bw, height: bh });
      function build() {
        board.innerHTML = ""; cells = []; var rows = (wide ? WIDE : BOARDS)[bi % 3].filter(function (r) { return r; }), off = (nr - rows.length) * c / 2;
        rows.forEach(function (r, y) { for (var x = 0; x < nc; x++) if (r[x] === "1") { var bk = HW.el("div", "abs pop-back", board); bk.style.cssText = px({ left: x * c - c * 0.12, top: y * c + off - c * 0.12, width: c * 1.24, height: c * 1.24, background: ROWS[hue[y]][2] }); } });
        rows.forEach(function (r, y) { for (var x = 0; x < nc; x++) if (r[x] === "1") { var b = HW.el("div", "abs pop-dot", board); b.style.cssText = px({ left: x * c + c * 0.12, top: y * c + off + c * 0.12, width: c * 0.76, height: c * 0.76, "--a": ROWS[hue[y]][1], "--b": ROWS[hue[y]][2] }); cells.push({ el: b, y: y, on: 0, x: s.w / 2 - bw / 2 + (x + 0.5) * c, cy: s.h / 2 - bh / 2 + off + (y + 0.5) * c }); } });
      }
      function near(ev) { var r = g.stage.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, b = null, d = c * 0.56; cells.forEach(function (c) { var q = Math.hypot(c.x - x, c.cy - y); if (q < d) { d = q; b = c; } }); return b; }
      function pop(c) {
        if (!c || c.on || busy) return; c.on = 1; c.el.classList.add("in"); HW.audio.sfx("pop"); HW.audio.sfx("note", c.y + 2); pops++; var said = null; if (pops === 1) g.name("pop");
        else if (cells.every(function (q) { return q.y !== c.y || q.on; })) said = g.name(ROWS[hue[c.y]][0]);
        if (cells.every(function (q) { return q.on; })) { busy = true; Promise.resolve(said).then(flip); }
      }
      async function flip() { busy = true; await g.wait(500); await g.praise(board); await g.wait(400); g.name("flip"); HW.audio.sfx("whoosh", 1.2); await g.anim(board, HW.reducedMotion() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "perspective(1400px) rotateY(0)" }, { transform: "perspective(1400px) rotateY(90deg)" }], { duration: 700, easing: "ease-in", always: true }); bi++; build(); await g.anim(board, HW.reducedMotion() ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: "perspective(1400px) rotateY(-90deg)" }, { transform: "perspective(1400px) rotateY(0)" }], { duration: 700, easing: "ease-out", always: true }); busy = false; }
      function dn(ev) { down = true; pop(near(ev)); } function mv(ev) { if (down && g.alive) pop(near(ev)); } function up() { down = false; } var st = g.stage;
      st.addEventListener("pointerdown", dn); st.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
      g.onCleanup(function () { st.removeEventListener("pointerdown", dn); st.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); });
      build();
    }
  });
  function popIcon() { var h = '<rect x="4" y="4" width="112" height="112" rx="26" fill="#fff"/>'; for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++) { var c = ROWS[y * 2]; h += '<circle cx="' + (26 + x * 34) + '" cy="' + (26 + y * 34) + '" r="14" fill="' + c[2] + '"/><circle cx="' + (24 + x * 34) + '" cy="' + (23 + y * 34) + '" r="9" fill="' + c[1] + '"/>'; } return svg("0 0 120 120", h); }
})();
