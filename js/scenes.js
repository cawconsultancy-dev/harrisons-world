/* Harrison's World: the painted scene behind each game.
   Every scene is drawn to fit the tablet it is on. "line" is where the ground, floor or worktop starts,
   as a part of the play area, so cars stand on the road and baskets stand on the worktop.
   Scenes keep perfectly still, and the middle is always kept clear and calm. */
(function () {
  "use strict";
  var HW = window.HW, N = 0;

  /* which scene each game has: [scene, where the ground starts, options] */
  var MAP = {
    twinkle: ["space", 1, { c: 0, land: 1 }], peekaboo: ["space", 1, { c: 2 }], alien: ["space", 0.8, { c: 1, land: 2, far: 1 }], planetmusic: ["space", 1, { c: 0 }],
    bubbles: ["space", 1, { c: 3, land: 1, far: 1 }], rocket: ["space", 1, { c: 1 }], bigsmall: ["space", 1, { c: 2 }], myname: ["space", 1, { c: 0, land: 1 }],
    actions: ["space", 0.72, { c: 3, land: 2, far: 1 }], blocks: ["space", 1, { c: 0, earth: 1 }], ballrun: ["space", 1, { c: 1 }], fingerpaint: ["board", 1, { dark: 1 }],
    readygo: ["town", 0.66], stopgo: ["town", 0.64, { noclouds: 1 }], patterns: ["town", 0.36], garage: ["town", function (W, h) { return W > h ? 0.54 : 0.03 + Math.min(W * 0.62, (h + 92) * 0.52, 460) * 0.885 / h; }, { gap: 1 }],
    paint: ["country", [0.5, 0.34]], train: ["country", [0.5, 0.45], { station: 1 }], road: ["country", 0.55, { big: 1 }], farm: ["country", [0.55, 0.36], { barn: 1 }], puddles: ["country", 0.55, { rain: 1 }],
    grow: ["garden", 0.55, { grow: 1 }], popup: ["garden", 0.5], body: ["park", 0.78], shapebuilder: ["park", 0.7], findshape: ["park", 0.72], feelings: ["park", 0.74], routine: ["bedroom", 0.8],
    carwash: ["wash", [0.66, 0.58]],
    fruitveg: ["kitchen", 0.87], count: ["kitchen", 0.87, { clear: 1 }], countcars: ["town", 0.62], salad: ["kitchen", 0.87, { clear: 1 }], sorting: ["market", 0.87], same: ["playroom", 0.87],
    puzzles: ["playroom", 0.87], blocktower: ["playroom", 0.88], strips: ["playroom", 0.87], heavy: ["playroom", 0.86, { clear: 1 }], studio: ["space", 1, { c: 0 }], home: ["space", 1, { c: 0, few: 1 }], digger: ["site", [0.8, 0.72]], icecream: ["market", 0.87], teddy: ["playroom", [0.8, 0.86], { clear: 1 }], teeth: ["bath", 0.9], popit: ["space", 1, { c: 3 }], mywords: ["playroom", 0.97, { clear: 1 }], firstthen: ["playroom", 0.97, { clear: 1 }], myturn: ["park", [0.42, 0.3]], family: ["playroom", 0.97, { clear: 1 }], party: ["party", 0.8], iwant: ["playroom", 0.85], numberpics: ["school", 0.88], letters: ["school", 0.88],
    dress: ["bedroom", function (W, h) { if (W > h) return 0.87; var ww = Math.min(W * 0.4, h * 0.3, 240), ky = ww * 0.8 + 24, kh = Math.min(h - ky - Math.max(110, Math.min(W * 0.34, h * 0.28, 230)) - 44, W * 0.992); return (ky + kh * 0.9) / h; }], weather: ["bedroom", 0.87, { plain: 1 }],
    colouring: ["board", 0.87], stamps: ["board", 0.87], texture: ["board", 0.87],
    band: ["show", 0.84], sleepy: ["night", 0.86], breathe: ["night", 0.84, { lake: 1 }],
    seafriends: ["ocean", 0.91], fishtank: ["ocean", 0.91], feedfish: ["ocean", 0.91], colourfish: ["ocean", 0.91], fishhome: ["ocean", 0.91]
  };
  HW.SCENES = MAP;

  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function f(n) { return Math.round(n * 10) / 10; }
  function lin(id, stops, flat) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (flat ? 1 : 0) + '" y2="' + (flat ? 0 : 1) + '">' + st(stops) + "</linearGradient>"; }
  function rad(id, stops, cx, cy, r) { return '<radialGradient id="' + id + '" cx="' + (cx || 0.5) + '" cy="' + (cy || 0.5) + '" r="' + (r || 0.5) + '">' + st(stops) + "</radialGradient>"; }
  function st(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] === undefined ? "" : ' stop-opacity="' + s[2] + '"') + "/>"; }).join(""); }
  function rect(x, y, w, h, fill, r, more) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + fill + '"' + (r ? ' rx="' + f(r) + '"' : "") + (more || "") + "/>"; }
  function circ(x, y, r, fill, more) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function ell(x, y, a, b, fill, more) { return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(a) + '" ry="' + f(b) + '" fill="' + fill + '"' + (more || "") + "/>"; }
  function at(x, y, s, body) { return '<g transform="translate(' + f(x) + " " + f(y) + ") scale(" + Math.round(s * 1000) / 1000 + ')">' + body + "</g>"; }
  /* soft rolling ground from y down to the bottom */
  function hill(W, H, y, amp, waves, phase, fill) {
    var n = Math.max(2, waves), d = "M0 " + H + "V" + f(y + Math.sin(phase) * amp), step = W / n;
    for (var i = 0; i < n; i++) { var x0 = i * step, x1 = x0 + step, a = y + Math.sin(phase + i * 1.9) * amp, b = y + Math.sin(phase + (i + 1) * 1.9) * amp; d += "C" + f(x0 + step * 0.4) + " " + f(a) + " " + f(x1 - step * 0.4) + " " + f(b) + " " + f(x1) + " " + f(b); }
    return '<path d="' + d + "V" + H + 'Z" fill="' + fill + '"/>';
  }

  /* ---------- things in the scenes. Each is drawn round 0,0 standing on y=0 ---------- */
  function tree(k) {
    var c = [["#2f8f4e", "#49b065", "#7fd48a"], ["#3a9a45", "#5fbb58", "#a0df7c"], ["#1f7d5c", "#38a077", "#74cfa0"]][k % 3];
    return ell(0, 0, 40, 7, "#1c4a2c", ' opacity=".18"') + '<path d="M-9 0c4-20 4-44 2-70h14c-2 26-2 50 2 70z" fill="#8a5a38"/><path d="M1 0c2-20 2-44 0-70h6c-2 26-2 50 2 70z" fill="#6d4429"/>' +
      '<g fill="' + c[0] + '"><circle cx="-34" cy="-82" r="31"/><circle cx="34" cy="-80" r="32"/><circle cx="0" cy="-70" r="32"/></g><g fill="' + c[1] + '"><circle cx="-20" cy="-108" r="33"/><circle cx="22" cy="-106" r="32"/><circle cx="0" cy="-90" r="32"/></g><g fill="' + c[2] + '" opacity=".75"><circle cx="-24" cy="-120" r="17"/><circle cx="8" cy="-126" r="15"/><circle cx="-40" cy="-92" r="10"/></g>';
  }
  function pine(k) { var c = [["#1f6f55", "#2f8d68"], ["#25785a", "#3b9b70"]][k % 2]; return '<rect x="-6" y="-18" width="12" height="18" fill="#7a4f33"/><path d="M0-150 34-92H-34z" fill="' + c[1] + '"/><path d="M0-118 44-52H-44z" fill="' + c[1] + '"/><path d="M0-84 54-14H-54z" fill="' + c[1] + '"/><path d="M0-150 34-92H0zM0-118 44-52H0zM0-84 54-14H0z" fill="' + c[0] + '"/>'; }
  function bush(k) { var c = [["#3c9c50", "#66bf64"], ["#2f8a5b", "#57b27a"]][k % 2]; return ell(0, 0, 58, 7, "#1c4a2c", ' opacity=".16"') + '<g fill="' + c[0] + '"><circle cx="-32" cy="-20" r="24"/><circle cx="32" cy="-20" r="25"/><rect x="-54" y="-22" width="110" height="22" rx="11"/></g><g fill="' + c[1] + '"><circle cx="-14" cy="-32" r="26"/><circle cx="18" cy="-28" r="22"/></g><circle cx="-22" cy="-42" r="10" fill="#fff" opacity=".18"/>'; }
  function flower(c) { return '<path d="M0 0v-20" stroke="#3f9148" stroke-width="4" stroke-linecap="round"/><path d="M0-6q10-2 12-10q-10 0-12 10" fill="#54a955"/><g fill="' + c + '"><circle cx="0" cy="-32" r="7"/><circle cx="8" cy="-26" r="7"/><circle cx="5" cy="-17" r="7"/><circle cx="-5" cy="-17" r="7"/><circle cx="-8" cy="-26" r="7"/></g><circle cx="0" cy="-24" r="6" fill="#ffd65c"/>'; }
  function tuft() { return '<path d="M-10 0q0-12-6-18q10 4 12 18zM-3 0q0-18 3-26q5 10 4 26zM5 0q2-14 11-18q-4 8-5 18z" fill="#4c9f4e" opacity=".75"/>'; }
  function house(k) {
    var c = [["#ffd9a8", "#e2675a", "#c04f45"], ["#bfe3f5", "#5a84c9", "#44689f"], ["#fbe6a6", "#8a6bc4", "#6b50a0"], ["#f9c5c9", "#3fa38c", "#2f8270"], ["#d6efc4", "#e08a45", "#bd6d2e"]][k % 5], h = 96 + (k * 37 % 3) * 22;
    function win(x, y) { return rect(x, y, 26, 30, "#fff", 5) + rect(x + 3.5, y + 3.5, 19, 23, "#8fd0ee", 3) + '<path d="M' + (x + 3.5) + " " + (y + 18) + "l12-14.500h7v4l-15 18.500h-4z\" fill=\"#fff\" opacity=\".45\"/>"; }
    return rect(-52, -h, 104, h, c[0], 4) + rect(20, -h, 32, h, "#000", 4, ' opacity=".06"') + '<path d="M-64 ' + (-h + 4) + "L0 " + (-h - 52) + "L64 " + (-h + 4) + 'z" fill="' + c[1] + '"/><path d="M0 ' + (-h - 52) + "L64 " + (-h + 4) + 'H0z" fill="' + c[2] + '" opacity=".55"/>' + rect(26, -h - 52, 14, 34, c[2], 2) +
      rect(-13, -44, 26, 44, c[2], 8) + circ(7, -21, 2.6, "#ffe08a") + win(-42, -h + 18) + win(16, -h + 18) + (h > 110 ? win(-44, -h + 58) + win(19, -h + 58) : "");
  }
  function barn() { return ell(0, 0, 130, 9, "#1c4a2c", ' opacity=".2"') + rect(-104, -110, 208, 110, "#d3564a") + rect(30, -110, 74, 110, "#000", 0, ' opacity=".07"') + '<path d="M-116-108-70-170 0-196 70-170 116-108z" fill="#8f3a35"/><path d="M-92-110-56-158 0-180 56-158 92-110z" fill="#d3564a"/><g stroke="#fff" stroke-width="7" fill="#b8453b"><rect x="-34" y="-74" width="68" height="74"/><path d="M-34 0 34-74M34 0-34-74"/></g><g stroke="#fff" stroke-width="6" fill="#5a2a2a"><rect x="-19" y="-146" width="38" height="28"/></g>' + rect(130, -128, 44, 128, "#dfe5ee", 6) + '<path d="M130-128a22 24 0 0 1 44 0z" fill="#a9b4c6"/><path d="M130-96h44M130-64h44M130-32h44" stroke="#b7c0cf" stroke-width="4"/>'; }
  function fence(W, y, s) { var h = "", w = 46 * s, i; for (i = -1; i * w < W + w; i++) h += '<path d="M' + f(i * w + 8 * s) + " " + f(y) + "v" + f(-54 * s) + "l" + f(11 * s) + " " + f(-12 * s) + "l" + f(11 * s) + " " + f(12 * s) + "v" + f(54 * s) + 'z" fill="url(#PFfe)"/>'; return rect(-4, y - 44 * s, W + 8, 9 * s, "#efe4cf") + rect(-4, y - 20 * s, W + 8, 9 * s, "#efe4cf") + h; }
  function jar(c, lid) { return rect(-17, -46, 34, 46, "#fff", 8, ' opacity=".55"') + rect(-14, -32, 28, 29, c, 6) + rect(-18, -54, 36, 11, lid || "#d98b4a", 4) + rect(-11, -40, 5, 30, "#fff", 2.5, ' opacity=".6"'); }
  function plant() { return '<path d="M0-26C-6-64-34-62-40-80C-16-82 0-66 0-36C0-76 12-92 30-98C34-70 18-48 4-28z" fill="#4fae62"/><path d="M0-26C-2-60 6-84 30-98C24-70 14-48 4-28z" fill="#3a9150"/><path d="M-20-30h40l-6 30h-28z" fill="#e0805a"/>' + rect(-23, -36, 46, 10, "#ef9670", 4); }
  function shelf(x, y, w, s) { return rect(x, y, w, 13 * s, "url(#PFwd)", 5 * s) + rect(x + 8 * s, y + 13 * s, w - 16 * s, 6 * s, "#000", 3, ' opacity=".08"'); }
  function bookrow(x, y, n, s, seed) { var r = rnd(seed), C = ["#e2675a", "#5aa0dc", "#f2c14e", "#67b96f", "#9b78cf", "#ef9a57", "#4fb3ad"], h = "", X = x; for (var i = 0; i < n; i++) { var w = (13 + r() * 9) * s, t = (44 + r() * 22) * s; h += rect(X, y - t, w - 1.5, t, C[Math.floor(r() * 7)], 2.5 * s) + rect(X + 2 * s, y - t + 7 * s, w - 5.5 * s, 4 * s, "#fff", 1, ' opacity=".45"'); X += w; } return h; }
  function cloudShape(c2) { return '<path d="M40 96a34 34 0 0 1 4-67a46 46 0 0 1 84-8a40 40 0 0 1 58 18a30 30 0 0 1-4 57z" fill="#fff"/><path d="M40 96a34 34 0 0 1-31-24c30 14 60 6 84 8s70 6 114-14a30 30 0 0 1-25 30z" fill="' + (c2 || "#cfe3f5") + '" opacity=".75"/>'; }
  function windowBox(x, y, w, h, s) { return rect(x - 12 * s, y - 12 * s, w + 24 * s, h + 24 * s, "#fff", 12 * s) + rect(x, y, w, h, "url(#PFsk)", 6 * s) + '<g clip-path="url(#PFwc)">' + circ(x + w * 0.76, y + h * 0.26, 17 * s, "#ffe27a") + at(x + w * 0.1, y + h * 0.16, 0.42 * s, cloudShape()) + ell(x + w * 0.25, y + h * 1.02, w * 0.5, h * 0.32, "#8fd07e") + ell(x + w * 0.85, y + h * 1.05, w * 0.5, h * 0.36, "#6fbb68") + "</g>" + rect(x + w / 2 - 4 * s, y, 8 * s, h, "#fff") + rect(x, y + h / 2 - 4 * s, w, 8 * s, "#fff") + rect(x - 20 * s, y + h + 10 * s, w + 40 * s, 13 * s, "#f3ead8", 5 * s) + rect(x - 14 * s, y + h + 23 * s, w + 28 * s, 5 * s, "#000", 2, ' opacity=".07"'); }
  function winClip(x, y, w, h, s) { return '<clipPath id="PFwc">' + rect(x, y, w, h, "#fff", 6 * s) + "</clipPath>"; }
  function bunting(W, y, s) { var C = ["#ef7f74", "#f6c952", "#6fc07c", "#6aaee6", "#b18be0"], n = Math.max(6, Math.round(W / (62 * s))), dip = 34 * s, h = '<path d="M0 ' + f(y) + "Q" + f(W / 4) + " " + f(y + dip * 2) + " " + f(W / 2) + " " + f(y) + "T" + W + " " + f(y) + '" stroke="#fff" stroke-width="' + f(3 * s) + '" fill="none" opacity=".9"/>'; h = '<path d="M0 ' + f(y) + "Q" + f(W / 4) + " " + f(y + dip * 2) + " " + f(W / 2) + " " + f(y) + "Q" + f(W * 0.75) + " " + f(y + dip * 2) + " " + W + " " + f(y) + '" stroke="#fff" stroke-width="' + f(3 * s) + '" fill="none" opacity=".9"/>'; for (var i = 0; i < n; i++) { var x = (i + 0.5) * W / n, u = (x % (W / 2)) / (W / 2), yy = y + dip * 4 * u * (1 - u), w = 17 * s; h += '<path d="M' + f(x - w) + " " + f(yy) + "h" + f(w * 2) + "l" + f(-w) + " " + f(w * 2.1) + 'z" fill="' + C[i % 5] + '"/>'; } return h; }
  function stars(W, H, n, seed, plain) { var r = rnd(seed), h = ""; for (var i = 0; i < n; i++) { var q = r(); h += circ(r() * W, r() * H, q > 0.92 ? 2.6 : 0.7 + q * 1.1, q > 0.8 ? "#ffeec4" : "#fff", ' opacity="' + f(0.35 + r() * 0.6) + '"'); } for (i = 0; i < (plain ? 0 : 5); i++) h += at(r() * W, r() * H * 0.8, 0.5 + r() * 0.5, '<path d="M0-13q1.500 11.500 13 13q-11.500 1.500-13 13q-1.500-11.500-13-13q11.500-1.500 13-13z" fill="#fff" opacity=".7"/>'); return h; }

  /* ---------- the scenes. q has W, H, y (ground line), s (size of things), o (options) ---------- */
  var S = {
    space: function (q) {
      var W = q.W, H = q.H, s = q.s, o = q.o, C = [["#0a0c33", "#26206b", "#5a3391", "#ff7ac6", "#5ad1ff"], ["#071237", "#123a78", "#2f6fa5", "#5ad1ff", "#9b7bff"], ["#0b0a30", "#33206e", "#7a3a86", "#ffa06b", "#b07bff"], ["#06192f", "#0f4660", "#2a8580", "#7bf0d0", "#5a9bff"]][o.c || 0];
      var L = [["#4a2f86", "#36216b", "#6a49a8"], ["#3f7f78", "#2c625f", "#62a89c"]][o.c === 3 ? 1 : 0];
      var d = lin("PFbg", [[0, C[0]], [0.58, C[1]], [1, C[2]]]) + rad("PFa", [[0, C[3], 0.42], [0.6, C[3], 0.12], [1, C[3], 0]]) + rad("PFb", [[0, C[4], 0.36], [0.6, C[4], 0.1], [1, C[4], 0]]) + rad("PFp", [[0, "#ffe2b4"], [0.5, "#f0a35c"], [1, "#a14a4a"]], 0.34, 0.3, 0.8) + rad("PFq", [[0, "#d6fff4"], [0.5, "#6cc7c4"], [1, "#2b5f8f"]], 0.34, 0.3, 0.8) + lin("PFl", [[0, L[2]], [1, L[1]]]) + lin("PFm", [[0, L[0]], [1, L[1]]]);
      var b = rect(0, 0, W, H, "url(#PFbg)") + ell(W * 0.16, H * 0.72, W * 0.55, H * 0.42, "url(#PFa)") + ell(W * 0.86, H * 0.24, W * 0.5, H * 0.42, "url(#PFb)") + ell(W * 0.62, H * 0.95, W * 0.5, H * 0.3, "url(#PFa)", ' opacity=".6"') +
        '<path d="M' + f(-W * 0.05) + " " + f(H * 0.82) + "C" + f(W * 0.25) + " " + f(H * 0.4) + " " + f(W * 0.6) + " " + f(H * 0.62) + " " + f(W * 1.05) + " " + f(H * 0.08) + '" stroke="#fff" stroke-opacity=".05" stroke-width="' + f(H * 0.16) + '" fill="none"/>' + stars(W, H, o.few ? 46 : Math.round(90 + W * H / 9000), 7 + (o.c || 0) * 31, o.few);
      if (o.far) b += at(W * 0.93, q.T + q.h * 0.16, s * 0.8, '<path d="M-96 26A98 26-16 0 1 92-30" fill="none" stroke="#ffe3b3" stroke-opacity=".5" stroke-width="11"/><circle r="56" fill="url(#PFp)"/><path d="M-52-12q50 18 102-6M-50 12q52 18 98-4" stroke="#fff" stroke-opacity=".2" stroke-width="7" fill="none"/><path d="M-96 26A98 26-16 0 0 92-30" fill="none" stroke="#ffe3b3" stroke-width="11" stroke-opacity=".9"/>');
      if (o.earth) b += at(W * (W > H ? 0.8 : 0.2), q.T + q.h * 0.2, s * 0.9, '<circle r="66" fill="#8fd0ff" opacity=".14"/>');
      if (o.land) {
        var y = o.land === 2 ? q.y : H - 62 * s;
        b += hill(W, H, y - 26 * s, 14 * s, 3, 0.6, "url(#PFm)") + hill(W, H, y + 12 * s, 10 * s, 4, 2.2, "url(#PFl)");
        if (o.land === 2) { var r = rnd(5); for (var i = 0; i < 9; i++) { var x = (i + r() * 0.8) * W / 8.6, yy = y + (50 + r() * 60) * s; b += ell(x, yy, (22 + r() * 34) * s, (6 + r() * 5) * s, L[1], ' opacity=".7"') + ell(x, yy + 2 * s, (16 + r() * 26) * s, 4 * s, "#000", ' opacity=".12"'); } b += at(W * 0.05, y + 8 * s, s, crystal("#8fe0ff", "#4f9fdc")) + at(W * 0.96, y + 16 * s, s * 1.2, crystal("#ffb0e0", "#c46bb4")); }
      }
      return [d, b];
    },
    country: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, o = q.o, rain = o.rain;
      var d = lin("PFbg", rain ? [[0, "#8fb2cf"], [1, "#d8e6ee"]] : [[0, "#62bdf5"], [0.75, "#c4ebff"], [1, "#eefaff"]]) + rad("PFs", [[0, "#fff6b8", 0.95], [0.35, "#ffe88a", 0.5], [1, "#ffe88a", 0]]) + lin("PFg1", [[0, "#b8e39a"], [1, "#8fce7a"]]) + lin("PFg2", [[0, "#93d57c"], [1, "#5fb35c"]]) + lin("PFg3", [[0, "#7ccb6c"], [1, "#3f9a4d"]]) + lin("PFfe", [[0, "#fffaf0"], [1, "#e9dcc2"]]);
      var b = rect(0, 0, W, H, "url(#PFbg)"); if (!rain) b += circ(W * 0.88, q.T + q.h * 0.1, 150 * s, "url(#PFs)") + circ(W * 0.88, q.T + q.h * 0.1, 44 * s, "#ffe066");
      b += hill(W, H, y - 74 * s, 26 * s, 3, 1.1, rain ? "#a9c9b4" : "#a8d9c4") + hill(W, H, y - 36 * s, 20 * s, 4, 3.4, "url(#PFg1)");
      if (o.barn) b += at(W * 0.2, y - 18 * s, s * 0.78, barn());
      b += at(W * (o.barn ? 0.42 : 0.08), y - 22 * s, s * 0.62, tree(1)) + at(W * (o.barn ? 0.36 : 0.15), y - 20 * s, s * 0.48, tree(0)) + (o.station ? "" : at(W * 0.92, y - 22 * s, s * 0.7, tree(2)) + at(W * 0.84, y - 24 * s, s * 0.5, tree(1))) + at(W * 0.6, y - 26 * s, s * 0.4, tree(0)) + at(W * 0.655, y - 26 * s, s * 0.34, tree(2));
      b += rect(0, y - 6 * s, W, H - y + 6 * s, "url(#PFg2)"); if (o.barn || o.big) b += fence(W, y + 14 * s, s * 0.62);
      b += hill(W, H, y + (H - y) * 0.42, 14 * s, 3, 0.4, "url(#PFg3)") + ground(q, 11);
      return [d, b, rain ? [] : [[0.1, 0.05, 1], [0.44, 0.02, 0.7], [0.66, 0.16, 0.55]]];
    },
    garden: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, r = rnd(9), i, C = ["#ff8fa8", "#ffb84d", "#b68cf0", "#ff7468", "#7fb6ff"];
      var d = lin("PFbg", [[0, "#6cc3f7"], [1, "#e2f6ff"]]) + rad("PFs", [[0, "#fff6b8", 0.95], [0.35, "#ffe88a", 0.5], [1, "#ffe88a", 0]]) + lin("PFg2", [[0, "#93d57c"], [1, "#4fa656"]]) + lin("PFfe", [[0, "#fffaf0"], [1, "#e9dcc2"]]);
      var b = rect(0, 0, W, H, "url(#PFbg)") + (q.o.grow ? "" : circ(W * 0.1, q.T + q.h * 0.08, 150 * s, "url(#PFs)") + circ(W * 0.1, q.T + q.h * 0.08, 44 * s, "#ffe066")) + hill(W, H, y - 50 * s, 18 * s, 4, 2, "#a5dcae");
      b += at(W * 0.06, y - 6 * s, s * 1.05, tree(0)) + at(W * 0.95, y - 6 * s, s * 1.15, tree(1)) + at(W * 0.82, y - 8 * s, s * 0.7, tree(2)) + fence(W, y + 6 * s, s);
      function open(x) { return q.o.grow && Math.abs(x - W / 2) < Math.min(W * 0.3, q.h * 0.34, 230); } /* nothing green behind his carrot */
      for (i = 0; i < Math.ceil(W / (105 * s)); i++) { var bx = (i + 0.3 + r() * 0.5) * 105 * s, bz = 0.5 + r() * 0.2; if (!open(bx)) b += at(bx, y + 8 * s, s * bz, bush(i)); }
      b += rect(0, y + 2 * s, W, H - y, "url(#PFg2)"); for (i = 0; i < Math.ceil(W / (58 * s)); i++) { var fx = (i + r() * 0.7) * 58 * s, fy = 18 + r() * 8; if (!open(fx)) b += at(fx, y + fy * s, s * 0.72, flower(C[i % 5])); }
      return [d, b + ground(q, 4), [[0.3, 0.04, 0.9], [0.68, 0.1, 0.7]]];
    },
    park: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s;
      var d = lin("PFbg", [[0, "#5fb9f4"], [0.7, "#bfe9ff"], [1, "#eefaff"]]) + rad("PFs", [[0, "#fff6b8", 0.95], [0.35, "#ffe88a", 0.5], [1, "#ffe88a", 0]]) + lin("PFg1", [[0, "#b8e39a"], [1, "#86c975"]]) + lin("PFg2", [[0, "#93d57c"], [1, "#4aa253"]]);
      var b = rect(0, 0, W, H, "url(#PFbg)") + circ(W * 0.92, q.T + q.h * 0.08, 150 * s, "url(#PFs)") + circ(W * 0.92, q.T + q.h * 0.08, 44 * s, "#ffe066");
      /* a pale rainbow, well back */
      b += '<g fill="none" stroke-width="' + f(11 * s) + '" opacity=".38">' + ["#ef6f6a", "#f7a94d", "#f8dc62", "#79c97b", "#69aeea", "#a583da"].map(function (c, i) { var R = Math.min(W * 0.46, q.h * 0.62) - i * 11 * s; return '<path d="M' + f(W * 0.36 - R) + " " + f(y) + "A" + f(R) + " " + f(R) + " 0 0 1 " + f(W * 0.36 + R) + " " + f(y) + '" stroke="' + c + '"/>'; }).join("") + "</g>";
      b += hill(W, H, y - 58 * s, 24 * s, 3, 0.2, "#a8dcc0") + hill(W, H, y - 26 * s, 16 * s, 4, 2.6, "url(#PFg1)") + at(W * 0.05, y - 8 * s, s * 1.1, tree(1)) + at(W * 0.145, y - 14 * s, s * 0.72, tree(2)) + at(W * 0.96, y - 6 * s, s * 1.15, tree(0)) + at(W * 0.87, y - 14 * s, s * 0.7, tree(1));
      b += hill(W, H, y, 8 * s, 3, 1, "url(#PFg2)") + at(W * 0.2, y + 12 * s, s * 0.6, bush(0)) + at(W * 0.8, y + 10 * s, s * 0.6, bush(1)) + ground(q, 21);
      return [d, b, [[0.12, 0.05, 0.9], [0.62, 0.03, 0.8]]];
    },
    town: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, o = q.o, b, i, n = Math.ceil(W / (118 * s)) + 1;
      var d = lin("PFbg", [[0, "#63bcf4"], [0.8, "#cfeeff"], [1, "#f3fbff"]]) + lin("PFg2", [[0, "#93d57c"], [1, "#4fa656"]]);
      b = rect(0, 0, W, H, "url(#PFbg)") + hill(W, H, y - 90 * s, 22 * s, 3, 0.9, "#b7dfd9");
      for (i = 0; i < n * 1.6; i++) b += at(i * 74 * s, y - 14 * s, s * 0.5, house(i * 3 + 1)).replace("<g ", '<g opacity=".5" ');
      for (i = 0; i < n; i++) { var x = (i + 0.35) * 118 * s; if (o.gap && Math.abs(x - W / 2) < Math.min(W * 0.3, 210 * s)) continue; b += i % 3 === 2 ? at(x, y + 2 * s, s * 0.85, tree(i)) : at(x, y + 2 * s, s * 0.84, house(i)); }
      if (o.gap) b += at(W / 2 - Math.min(W * 0.27, 200 * s), y + 2 * s, s * 0.8, tree(0)) + at(W / 2 + Math.min(W * 0.27, 200 * s), y + 2 * s, s * 0.8, tree(1));
      b += rect(0, y, W, H - y, "url(#PFg2)") + ground(q, 31);
      return [d, b, o.noclouds ? [] : [[0.08, 0.05, 0.9], [0.55, 0.03, 0.75]]];
    },
    site: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, b, i, r = rnd(17);
      var d = lin("PFbg", [[0, "#6cc0f5"], [0.8, "#d6f0ff"], [1, "#fff4dc"]]) + rad("PFs", [[0, "#fff6b8", 0.95], [0.35, "#ffe88a", 0.5], [1, "#ffe88a", 0]]) + lin("PFg1", [[0, "#b8e39a"], [1, "#86c975"]]) + lin("PFdt", [[0, "#dcb27a"], [1, "#b98448"]]);
      b = rect(0, 0, W, H, "url(#PFbg)") + circ(W * 0.9, q.T + q.h * 0.08, 150 * s, "url(#PFs)") + circ(W * 0.9, q.T + q.h * 0.08, 44 * s, "#ffe066") + hill(W, H, y - 84 * s, 24 * s, 3, 0.8, "#b5dcc8");
      /* a crane and half-built houses, well back */
      b += at(W * 0.13, y - 40 * s, s, '<g opacity=".75"><path d="M-9 0V-250h18V0z" fill="#f2b33d"/><path d="M-9 0 9-36-9-72 9-108-9-144 9-180-9-216 9-250" stroke="#c98a1e" stroke-width="4" fill="none"/><path d="M-60-250h260v12H-60z" fill="#f2b33d"/><path d="M0-292 200-250M0-292-60-250" stroke="#c98a1e" stroke-width="4"/><path d="M-9-250h18v-42z" fill="#f2b33d"/><rect x="-66" y="-240" width="34" height="26" fill="#8b94ad"/><path d="M168-238v70" stroke="#6b7590" stroke-width="3"/><rect x="146" y="-168" width="44" height="30" rx="3" fill="#d9695a"/></g>');
      b += at(W * 0.83, y - 34 * s, s * 0.95, '<g opacity=".8"><rect x="-90" y="-104" width="180" height="104" fill="#e99a72"/><path d="M-90-78h180M-90-52h180M-90-26h180M-60-104v26M-10-104v26M40-104v26M-80-78v26M-34-78v26M16-78v26M66-78v26M-60-52v26M-10-52v26M40-52v26M-80-26V0M-34-26V0M16-26V0M66-26V0" stroke="#fbd9c2" stroke-width="4"/><rect x="-56" y="-76" width="40" height="42" fill="#8fd0ee" stroke="#fff" stroke-width="6"/><rect x="18" y="-76" width="40" height="76" fill="#a9714a"/><path d="M-100-104 0-164 100-104" stroke="#b97a47" stroke-width="10" fill="none"/><path d="M-50-134v30M0-160v56M50-134v30" stroke="#b97a47" stroke-width="7"/></g>');
      b += hill(W, H, y - 30 * s, 12 * s, 4, 2, "url(#PFg1)") + at(W * 0.5, y - 24 * s, s * 0.5, tree(1)) + at(W * 0.56, y - 24 * s, s * 0.4, tree(2)) + hill(W, H, y - 6 * s, 5 * s, 4, 1, "url(#PFdt)");
      for (i = 0; i < 16; i++) b += ell(r() * W, y + (0.2 + r() * 0.75) * (H - y), (6 + r() * 16) * s, (3 + r() * 5) * s, r() > 0.5 ? "#a8743c" : "#ecd0a0", ' opacity=".6"');
      function cone(x) { return at(x, y + (H - y) * 0.55, s * 0.9, '<path d="M-24 0h48l-6-9h-36z" fill="#d9542e"/><path d="M-15-9-5-62H5l10 53z" fill="#ff7a3d"/><path d="M-12-24-9-40H9l3 16z" fill="#fff"/>'); }
      b += cone(W * 0.045) + cone(W * 0.955);
      return [d, b, [[0.34, 0.04, 0.9], [0.62, 0.1, 0.7]]];
    },
    bath: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, t = 66 * s, i, j, b;
      var d = lin("PFbg", [[0, "#bfeaf0"], [1, "#e4f8fa"]]) + lin("PFtl", [[0, "#ffffff", 0.75], [1, "#d5f0f4", 0.75]]) + lin("PFfl", [[0, "#7fc4d6"], [1, "#4f9ab2"]]) + rad("PFgl", [[0, "#fff", 0.7], [1, "#fff", 0]]);
      b = rect(0, 0, W, H, "url(#PFbg)"); for (j = 0; j * t < y; j++) for (i = 0; i * t < W; i++) b += rect(i * t + 2 * s, j * t + 2 * s, t - 4 * s, t - 4 * s, (i * 7 + j * 5) % 11 === 0 ? "#a9e0ea" : "url(#PFtl)", 7 * s);
      b += ell(W / 2, q.T + q.h * 0.5, W * 0.45, q.h * 0.5, "url(#PFgl)") + rect(0, y, W, H - y, "url(#PFfl)") + rect(0, y, W, 9 * s, "#fff", 0, ' opacity=".6"');
      if (W > H) b += at(W * 0.07, y + 4 * s, s, '<rect x="-30" y="-52" width="60" height="52" rx="10" fill="#ffb14a"/><rect x="-30" y="-52" width="60" height="12" rx="6" fill="#ffd08a"/><path d="M-12-52l-10-66" stroke="#5fa8f0" stroke-width="9" stroke-linecap="round"/><path d="M-28-128l12 34" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M12-52l12-60" stroke="#ff7f96" stroke-width="9" stroke-linecap="round"/><path d="M30-124l-10 32" stroke="#fff" stroke-width="12" stroke-linecap="round"/>') + at(W * 0.94, y + 4 * s, s, '<path d="M-24-104h48l-6 90h-36z" fill="#ff7f96"/><rect x="-12" y="-14" width="24" height="14" rx="4" fill="#fff"/><path d="M-18-82h36M-15-62h30" stroke="#fff" stroke-width="8" stroke-linecap="round"/>');
      return [d, b];
    },
    wash: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, t = 62 * s, i, j, b, r = rnd(8);
      var d = lin("PFbg", [[0, "#9fdcf2"], [1, "#d9f4fb"]]) + lin("PFfl", [[0, "#8fb9d6"], [1, "#5f8fb5"]]) + lin("PFbr", [[0, "#ff9aa8"], [0.5, "#f0657c"], [1, "#c74a63"]], 1) + lin("PFbr2", [[0, "#8fc4ff"], [0.5, "#4f94ea"], [1, "#3a72bf"]], 1);
      b = rect(0, 0, W, H, "url(#PFbg)") + '<g stroke="#fff" stroke-width="' + f(3 * s) + '" opacity=".55">'; for (i = 1; i * t < W; i++) b += '<path d="M' + f(i * t) + " 0V" + f(y) + '"/>'; for (j = 1; j * t < y; j++) b += '<path d="M0 ' + f(j * t) + "H" + W + '"/>'; b += "</g>";
      function brush(x, g) { var w = 74 * s, h = ""; h += rect(x - 7 * s, 0, 14 * s, y + 10 * s, "#7f93ab"); for (var k = 0; k < Math.ceil(y / (17 * s)); k++) h += ell(x, k * 17 * s + 22 * s, w / 2 + (k % 2) * 6 * s, 13 * s, "url(#" + g + ")"); return h; }
      b += brush(W * 0.045, "PFbr") + brush(W * 0.955, "PFbr2") + rect(0, q.T + q.h * 0.02, W, 20 * s, "#7f93ab", 0) + rect(0, q.T + q.h * 0.02, W, 6 * s, "#fff", 0, ' opacity=".4"');
      for (i = 0; i < 5; i++) b += at(W * (0.18 + i * 0.16), q.T + q.h * 0.02 + 20 * s, s, '<path d="M-11 0h22l-5 16h-12z" fill="#5d7089"/>');
      b += rect(0, y, W, H - y, "url(#PFfl)") + rect(0, y, W, 6 * s, "#fff", 0, ' opacity=".5"'); for (i = 0; i < 9; i++) b += ell(r() * W, y + (0.2 + r() * 0.7) * (H - y), (40 + r() * 70) * s, (6 + r() * 7) * s, "#fff", ' opacity=".22"');
      for (i = 0; i < 26; i++) { var e = i % 2 ? r() * 0.2 : 0.8 + r() * 0.2; b += circ(W * e, y + (r() * 0.7 - 0.12) * (H - y), (8 + r() * 18) * s, "#fff", ' opacity=".6"'); }
      return [d, b];
    },
    kitchen: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, i, j, t = 58 * s, wide = W > H, b, wy = y - 104 * s, ww = Math.min(W * 0.2, 190 * s), wx = W * 0.03, wh = ww * 0.86, wt = q.T + q.h * 0.1;
      var d = lin("PFbg", [[0, "#ffe9c4"], [1, "#ffd79c"]]) + lin("PFtl", [[0, "#ffffff"], [1, "#e4f3f1"]]) + wood() + lin("PFsk", [[0, "#7ccbf8"], [1, "#e0f5ff"]]) + winClip(wx, wt, ww, wh, s) + rad("PFgl", [[0, "#fff", 0.6], [1, "#fff", 0]]);
      b = rect(0, 0, W, H, "url(#PFbg)"); for (i = 0; i * 74 * s < W; i += 2) b += rect(i * 74 * s, 0, 74 * s, wy, "#fff", 0, ' opacity=".2"');
      b += rect(0, wy, W, y - wy, "#bfdcd8"); for (j = 0; wy + j * t * 0.88 < y; j++) for (i = -1; i * t < W; i++) b += rect(i * t + (j % 2) * t / 2 + 2 * s, wy + j * t * 0.88 + 2 * s, t - 4 * s, t * 0.88 - 4 * s, "url(#PFtl)", 6 * s);
      b += ell(W / 2, q.T + q.h * 0.42, W * 0.36, q.h * 0.45, "url(#PFgl)");
      if (wide && !q.o.clear) { b += windowBox(wx + 14 * s, wt, ww - 14 * s, wh, s); var sx = W * 0.83, sy = q.T + q.h * 0.3; b += shelf(sx, sy, W * 0.15, s) + at(sx + 26 * s, sy, s * 0.95, jar("#f2a65a")) + at(sx + 68 * s, sy, s * 0.95, jar("#d9605a", "#4fae8f")) + (W * 0.15 > 130 * s ? at(sx + 112 * s, sy, s * 0.95, jar("#8cc26b", "#7a68c4")) : "") + shelf(sx, sy + 108 * s, W * 0.15, s) + at(sx + 34 * s, sy + 108 * s, s * 0.72, plant()) + at(sx + 86 * s, sy + 108 * s, s, '<path d="M-24-36h42v26a10 10 0 0 1-10 10h-22a10 10 0 0 1-10-10z" fill="#6fa8e6"/><path d="M18-30c16-4 16 20 0 18" stroke="#6fa8e6" stroke-width="6" fill="none"/>'); }
      b += worktop(q); return [d, b];
    },
    market: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, i, n = Math.max(6, Math.round(W / (92 * s))), w = W / n, T = q.T * 0.5, hh = q.T * 0.6 + q.h * 0.1, b;
      var d = lin("PFbg", [[0, "#8fd2f7"], [1, "#e6f7ff"]]) + wood() + lin("PFg1", [[0, "#b8e39a"], [1, "#86c975"]]);
      b = rect(0, 0, W, H, "url(#PFbg)") + hill(W, H, y - 150 * s, 24 * s, 3, 1, "#a8dcc0") + hill(W, H, y - 96 * s, 18 * s, 4, 3, "url(#PFg1)") + at(W * 0.3, y - 90 * s, s * 0.6, tree(0)) + at(W * 0.71, y - 92 * s, s * 0.66, tree(1)) + at(W * 0.5, y - 96 * s, s * 0.42, tree(2));
      b += rect(W * 0.015, 0, 20 * s, y, "url(#PFwd)") + rect(W * 0.985 - 20 * s, 0, 20 * s, y, "url(#PFwd)");
      for (i = 0; i < n; i++) b += '<path d="M' + f(i * w) + " " + 0 + "h" + f(w + 0.5) + "v" + f(hh) + "a" + f(w / 2) + " " + f(w * 0.36) + " 0 0 1-" + f(w) + ' 0z" fill="' + (i % 2 ? "#fff" : "#ee6d63") + '"/>'; b += rect(0, hh - 14 * s, W, 8 * s, "#000", 0, ' opacity=".07"');
      return [d, b + worktop(q), [[0.2, 0.2, 0.6], [0.6, 0.18, 0.7]]];
    },
    playroom: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, i, wide = W > H, b, ww = Math.min(W * 0.17, 170 * s), wx = W * 0.035, wh = ww * 0.95, wt = q.T + q.h * 0.12;
      var d = lin("PFbg", [[0, "#cfe6fb"], [1, "#e9f3fd"]]) + wood() + lin("PFsk", [[0, "#7ccbf8"], [1, "#e0f5ff"]]) + winClip(wx, wt, ww, wh, s) + lin("PFfl", [[0, "#e9b982"], [1, "#c98f58"]]) + rad("PFgl", [[0, "#fff", 0.65], [1, "#fff", 0]]);
      b = rect(0, 0, W, H, "url(#PFbg)"); var r = rnd(14); for (i = 0; i < W * y / (13000 * s * s); i++) b += at((i * 0.618 % 1) * W, r() * (y - 40 * s), s * 0.62, '<path d="M0-13 4-4 13-3 6 3 8 12 0 7-8 12-6 3-13-3-4-4z" fill="#fff" opacity=".7"/>');
      b += ell(W / 2, q.T + q.h * 0.4, W * 0.36, q.h * 0.45, "url(#PFgl)") + floor(q);
      if (wide && !q.o.clear) {
        b += windowBox(wx, wt, ww, wh, s); var sx = W * 0.83, sy = q.T + q.h * 0.3, sw = W * 0.15; b += shelf(sx, sy, sw, s) + bookrow(sx + 8 * s, sy, 5, s * 0.9, 33) + at(sx + sw - 30 * s, sy, s * 0.8, ball()) + shelf(sx, sy + 116 * s, sw, s) + at(sx + 32 * s, sy + 116 * s, s * 0.8, cubes()) + at(sx + sw - 34 * s, sy + 116 * s, s * 0.8, plant());
      }
      return [d, b];
    },
    school: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, b, wide = W > H;
      var d = lin("PFbg", [[0, "#ffe7bf"], [1, "#fff3da"]]) + wood() + lin("PFfl", [[0, "#e9b982"], [1, "#c98f58"]]) + rad("PFgl", [[0, "#fff", 0.8], [1, "#fff", 0]]);
      b = rect(0, 0, W, H, "url(#PFbg)") + ell(W / 2, q.T + q.h * 0.45, W * 0.45, q.h * 0.5, "url(#PFgl)") + rect(0, y - 78 * s, W, 78 * s, "#8fcdb8") + rect(0, y - 84 * s, W, 10 * s, "#fff", 0, ' opacity=".9"') + floor(q) + bunting(W, q.T + 4 * s, s);
      if (wide) b += at(W * 0.05, y + 6 * s, s, pencilpot()) + at(W * 0.955, y + 6 * s, s * 0.95, globe()) + at(W * 0.895, y + 6 * s, s * 0.9, bookstack());
      else b += at(W * 0.1, y + 6 * s, s * 0.9, pencilpot()) + at(W * 0.9, y + 6 * s, s * 0.8, globe());
      return [d, b];
    },
    bedroom: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, i, b, wide = W > H;
      var d = lin("PFbg", [[0, "#d9cdf5"], [1, "#efe6fb"]]) + wood() + lin("PFfl", [[0, "#e3b58a"], [1, "#c48c5e"]]) + rad("PFgl", [[0, "#fff", 0.6], [1, "#fff", 0]]) + lin("PFsk", [[0, "#7ccbf8"], [1, "#e0f5ff"]]);
      b = rect(0, 0, W, H, "url(#PFbg)"); for (i = 0; i * 66 * s < W; i += 2) b += rect(i * 66 * s, 0, 66 * s, y, "#fff", 0, ' opacity=".28"');
      b += ell(W / 2, q.T + q.h * 0.4, W * 0.4, q.h * 0.5, "url(#PFgl)") + floor(q) + rect(0, y - 16 * s, W, 16 * s, "#fff", 0, ' opacity=".85"');
      if (wide) b += (q.o.plain ? "" : at(W * 0.5, y, s, "")) + at(Math.max(98 * s, W * 0.095), y + 14 * s, s * 1.1, bed()) + (q.id === "dress" ? "" : at(W * 0.93, y + 10 * s, s, lamp()));
      if (q.id === "dress") b += ell(W * 0.55, H - (H - y) * 0.38, W * 0.26, (H - y) * 0.26, "#8fb8ee", ' opacity=".75"') + ell(W * 0.55, H - (H - y) * 0.38, W * 0.21, (H - y) * 0.19, "none", ' stroke="#fff" stroke-width="' + f(4 * s) + '" stroke-dasharray="' + f(14 * s) + " " + f(10 * s) + '" opacity=".8"');
      return [d, b];
    },
    board: function (q) {
      var W = q.W, H = q.H, s = q.s, dark = q.o.dark, y = q.y, b, m = 12 * s, T = q.T + m * 0.4, h = H - T - (dark ? m * 2 : (H - y) * 0.55) - m, wide = W > H;
      var d = lin("PFbg", dark ? [[0, "#4b3a86"], [1, "#2c2360"]] : [[0, "#f9d9b8"], [1, "#f3c394"]]) + wood() + lin("PFfl", [[0, "#e9b982"], [1, "#c98f58"]]) + rad("PFpp", dark ? [[0, "#25305f"], [1, "#151b40"]] : [[0, "#ffffff"], [1, "#fbf5e8"]], 0.5, 0.45, 0.75);
      b = rect(0, 0, W, H, "url(#PFbg)"); if (!dark) b += floor(q);
      b += rect(m, T, W - m * 2, h, "#000", 20 * s, ' opacity=".12" transform="translate(0 ' + f(7 * s) + ')"') + rect(m, T, W - m * 2, h, "url(#PFwd)", 20 * s) + rect(m + 13 * s, T + 13 * s, W - m * 2 - 26 * s, h - 26 * s, "url(#PFpp)", 11 * s);
      return [d, b];
    },
    show: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, i, b, r = "";
      var d = lin("PFbg", [[0, "#2b1f63"], [1, "#6a3a9a"]]) + lin("PFcu", [[0, "#c23b56"], [0.5, "#ee6277"], [1, "#a82e49"]], 1) + wood() + lin("PFfl", [[0, "#d99a62"], [1, "#a8683a"]]) + lin("PFsp", [[0, "#fff6c8", 0.34], [1, "#fff6c8", 0]]);
      b = rect(0, 0, W, H, "url(#PFbg)") + '<path d="M' + f(W * 0.3) + " 0L" + f(W * 0.05) + " " + f(y) + "H" + f(W * 0.55) + 'z" fill="url(#PFsp)"/><path d="M' + f(W * 0.7) + " 0L" + f(W * 0.45) + " " + f(y) + "H" + f(W * 0.95) + 'z" fill="url(#PFsp)"/>' + stars(W, y * 0.8, 40, 3) + floor(q);
      var cw = Math.max(20 * s, W * 0.02); for (i = 0; i < 3; i++) r += rect(i * cw, 0, cw + 1, y + 14 * s, "url(#PFcu)") + rect(W - (i + 1) * cw, 0, cw + 1, y + 14 * s, "url(#PFcu)");
      b += r; var n = Math.max(5, Math.round(W / (150 * s))), w = W / n, hh = q.T * 0.75; for (i = 0; i < n; i++) b += '<path d="M' + f(i * w) + " 0h" + f(w + 0.5) + "v" + f(hh) + "a" + f(w / 2) + " " + f(26 * s) + " 0 0 1-" + f(w) + ' 0z" fill="url(#PFcu)"/><path d="M' + f(i * w) + " " + f(hh) + "a" + f(w / 2) + " " + f(26 * s) + " 0 0 0 " + f(w) + ' 0" stroke="#f6c952" stroke-width="' + f(6 * s) + '" fill="none"/>';
      return [d, b];
    },
    party: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, i, b, r = rnd(6), C = ["#ff8fa8", "#ffd166", "#7fd8a4", "#7fb8ff", "#c79bff"];
      var d = lin("PFbg", [[0, "#5b3aa8"], [0.6, "#9a55c4"], [1, "#e38ac0"]]) + lin("PFfl", [[0, "#8a5fc9"], [1, "#5a3a98"]]) + rad("PFgl", [[0, "#ffe9b0", 0.42], [1, "#ffe9b0", 0]]) + C.map(function (k, i) { return rad("PF" + "vwxyz"[i], [[0, "#fff"], [0.28, k], [1, k]], 0.32, 0.26, 0.85); }).join("");
      b = rect(0, 0, W, H, "url(#PFbg)"); for (i = 0; i < W * y / (9000 * s * s); i++) b += circ((i * 0.618 % 1) * W, r() * y, (4 + r() * 6) * s, "#fff", ' opacity=".12"');
      b += ell(W / 2, q.T + q.h * 0.4, W * 0.42, q.h * 0.55, "url(#PFgl)") + rect(0, y, W, H - y, "url(#PFfl)") + rect(0, y, W, 8 * s, "#fff", 0, ' opacity=".25"');
      function loon(x, yy, k, i) { return '<path d="M' + f(x) + " " + f(yy + 40 * k) + "q" + f(14 * k) + " " + f(50 * k) + " " + f(-4 * k) + " " + f(110 * k) + '" stroke="#fff" stroke-opacity=".5" stroke-width="' + f(2.5 * k) + '" fill="none"/>' + at(x, yy, k, '<path d="M-6 40h12l-6-10z" fill="' + C[i] + '"/><ellipse rx="31" ry="38" fill="url(#PF' + "vwxyz"[i] + ')"/>'); }
      [[0.05, 0.3, 1, 0], [0.105, 0.2, 0.9, 1], [0.15, 0.36, 0.8, 3], [0.95, 0.28, 1, 2], [0.895, 0.19, 0.9, 4], [0.85, 0.36, 0.8, 1]].forEach(function (p) { b += loon(W * p[0], q.T + q.h * p[1], s * p[2] * 1.15, p[3]); });
      return [d, b];
    },
    night: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, i, b, C = ["#ffe28a", "#ffd06a"];
      var d = lin("PFbg", [[0, "#0d1140"], [0.55, "#2a2f7a"], [1, "#6a5aa8"]]) + rad("PFgl", [[0, "#c9c4ff", 0.3], [1, "#c9c4ff", 0]]) + lin("PFh1", [[0, "#3c3f86"], [1, "#2b2d68"]]) + lin("PFh2", [[0, "#2c3070"], [1, "#1a1c4c"]]) + lin("PFlk", [[0, "#7f78c4"], [1, "#3a3c85"]]);
      b = rect(0, 0, W, H, "url(#PFbg)") + stars(W, y, 110, 19) + ell(W / 2, q.T + q.h * 0.4, W * 0.4, q.h * 0.5, "url(#PFgl)") + hill(W, H, y - 70 * s, 30 * s, 3, 0.5, "#454893") + hill(W, H, y - 26 * s, 20 * s, 4, 2.3, "url(#PFh1)");
      if (q.o.lake) { b += rect(0, y - 4 * s, W, H - y + 4 * s, "url(#PFlk)"); for (i = 0; i < 9; i++) b += rect(W * (0.32 + (i * 0.37 % 0.3)), y + (8 + i * 11) * s, (60 + i * 17 % 50) * s, 4 * s, "#fff", 2, ' opacity=".28"'); }
      function cosy(x, k) { return at(x, y - 6 * s, k, rect(-34, -46, 68, 46, "#4a4386") + '<path d="M-44-44 0-80 44-44z" fill="#352f6c"/>' + rect(-22, -34, 16, 17, C[0], 3) + rect(6, -34, 16, 17, C[1], 3) + '<path d="M18-74v-16h10v24z" fill="#352f6c"/>'); }
      b += cosy(W * 0.12, s * 0.9) + cosy(W * 0.86, s) + at(W * 0.05, y, s * 0.6, silh()) + at(W * 0.19, y, s * 0.5, silh()) + at(W * 0.78, y, s * 0.55, silh()) + at(W * 0.95, y, s * 0.7, silh()); if (!q.o.lake) b += hill(W, H, y, 9 * s, 3, 1.4, "url(#PFh2)");
      return [d, b];
    },
    ocean: function (q) {
      var W = q.W, H = q.H, y = q.y, s = q.s, i, b, r = rnd(12);
      var d = lin("PFbg", [[0, "#5fdcef"], [0.42, "#1f9fd2"], [1, "#0d5796"]]) + lin("PFry", [[0, "#fff", 0.3], [1, "#fff", 0]]) + lin("PFsd", [[0, "#fbe3ac"], [1, "#e0b676"]]) + lin("PFrk", [[0, "#5a7fae"], [1, "#38577f"]]) + lin("PFrk2", [[0, "#3f7fb3"], [1, "#22598f"]]);
      b = rect(0, 0, W, H, "url(#PFbg)"); [[0.12, 0.1], [0.3, 0.07], [0.52, 0.12], [0.74, 0.07], [0.9, 0.1]].forEach(function (p) { b += '<path d="M' + f(W * p[0]) + " 0h" + f(W * p[1]) + "L" + f(W * (p[0] + p[1] - 0.12)) + " " + H + "h" + f(-W * p[1] * 1.6) + 'z" fill="url(#PFry)" opacity=".7"/>'; });
      b += hill(W, H, y - 70 * s, 34 * s, 4, 0.7, "url(#PFrk2)").replace("<path", '<path opacity=".55"') + hill(W, H, y - 26 * s, 20 * s, 5, 2.4, "url(#PFrk2)").replace("<path", '<path opacity=".7"');
      b += at(W * 0.03, y + 16 * s, s * 1.1, rock()) + at(W * 0.965, y + 18 * s, s * 1.3, rock()) + at(W * 0.1, y + 14 * s, s * 0.95, coral("#ff8f9f", "#e8697f")) + at(W * 0.885, y + 14 * s, s * 1.05, coral("#ffb266", "#ec8a3e")) + at(W * 0.17, y + 12 * s, s * 0.7, fan("#c18cf0", "#9a63cf")) + at(W * 0.81, y + 12 * s, s * 0.75, fan("#ff9ad0", "#dd6bab"));
      b += hill(W, H, y, 8 * s, 4, 1, "url(#PFsd)"); for (i = 0; i < 22; i++) b += ell(r() * W, y + (0.25 + r() * 0.7) * (H - y), (3 + r() * 8) * s, (2 + r() * 2.500) * s, r() > 0.5 ? "#c99a5e" : "#fff3cf", ' opacity=".6"');
      b += at(W * 0.27, y + (H - y) * 0.55, s * 0.55, shell("#ff9e7a")) + at(W * 0.72, y + (H - y) * 0.6, s * 0.5, shell("#f3c6e6")); for (i = 0; i < 20; i++) b += circ(W * (i % 2 ? r() * 0.22 : 0.78 + r() * 0.22), r() * y, (3 + r() * 8) * s, "#fff", ' fill-opacity=".14" stroke="#fff" stroke-opacity=".5" stroke-width="1.500"');
      return [d, b];
    }
  };
  function ground(q, seed) { var r = rnd(seed), h = "", C = ["#ffffff", "#ffe27a", "#ffb0c4", "#d9c0ff"], n = Math.round(q.W / (46 * q.s)); for (var i = 0; i < n; i++) { var x = r() * q.W, y = q.y + (0.16 + r() * 0.8) * (q.H - q.y); h += i % 3 ? at(x, y, q.s * 0.7, tuft()) : at(x, y, q.s * 0.36, flower(C[i % 4])); } return h; }
  function wood() { return lin("PFwd", [[0, "#dca169"], [0.5, "#c98a52"], [1, "#b0733e"]]); }
  function worktop(q) { var s = q.s, h = ""; h += rect(0, q.y, q.W, q.H - q.y, "url(#PFwd)") + rect(0, q.y, q.W, 12 * s, "#fff", 0, ' opacity=".28"') + rect(0, q.y + 12 * s, q.W, 4 * s, "#000", 0, ' opacity=".1"'); for (var i = 0; i < 6; i++) h += '<path d="M' + f(q.W * i / 5.5) + " " + f(q.y + (26 + i * 13 % 40) * s) + "q" + f(80 * s) + " " + f(-8 * s) + " " + f(170 * s) + ' 0" stroke="#8f5a2e" stroke-opacity=".28" stroke-width="' + f(3 * s) + '" fill="none" stroke-linecap="round"/>'; return h; }
  function floor(q) { var s = q.s, h = rect(0, q.y, q.W, q.H - q.y, "url(#PFfl)"), n = Math.ceil(q.W / (120 * s)), i; for (i = 0; i <= n; i++) h += '<path d="M' + f(q.W / 2 + (i - n / 2) * 104 * s) + " " + f(q.y) + "L" + f(q.W / 2 + (i - n / 2) * 150 * s) + " " + q.H + '" stroke="#8a5528" stroke-opacity=".25" stroke-width="' + f(3 * s) + '"/>'; return h + rect(0, q.y, q.W, 9 * s, "#fff", 0, ' opacity=".35"') + rect(0, q.y + 9 * s, q.W, 6 * s, "#000", 0, ' opacity=".07"'); }
  function crystal(a, b) { return '<path d="M-26 6-34-34-18-58-6-32-8 6z" fill="' + b + '"/><path d="M-26 6-34-34-18-58-20 6z" fill="' + a + '"/><path d="M-10 8-12-60 6-88 22-56 16 8z" fill="' + b + '"/><path d="M-10 8-12-60 6-88 4 8z" fill="' + a + '"/><path d="M12 8 20-28 34-44 42-24 36 8z" fill="' + b + '"/>'; }
  function ball() { return circ(0, -24, 24, "#ff8a7a") + '<path d="M-24-24q24 14 48 0M0-48q-14 24 0 48" stroke="#fff" stroke-width="6" fill="none"/>' + ell(-9, -35, 7, 4, "#fff", ' opacity=".6"'); }
  function cubes() { return rect(-30, -28, 28, 28, "#f6c24a", 5) + rect(1, -28, 28, 28, "#6fb0ec", 5) + rect(-15, -57, 28, 28, "#ef7f74", 5) + '<g fill="#fff" opacity=".85"><circle cx="-16" cy="-14" r="6"/><path d="M15-21 22-8H8z"/><rect x="-6.500" y="-48.500" width="11" height="11" rx="2"/></g>'; }
  function pencilpot() { return '<path d="M-14-50V-112l6-14 6 14v62z" fill="#f6c24a"/><path d="M-14-112l6-14 6 14z" fill="#fbe3c0"/><path d="M0-50l8-58 9-11 3 13-8 57z" fill="#ef7f74"/><path d="M-26-50l-7-46 1-13 9 9 8 50z" fill="#6fb0ec"/><path d="M-32-58h62l-5 58h-52z" fill="#58b59a"/>' + rect(-36, -64, 70, 12, "#74cdb3", 5) + rect(-20, -44, 7, 34, "#fff", 3, ' opacity=".35"'); }
  function globe() { return '<path d="M-30 0h60l-10-12h-40z" fill="#b0733e"/><path d="M0-12v-14" stroke="#b0733e" stroke-width="8"/>' + circ(0, -66, 40, "#5fb4ec") + '<path d="M-30-88c14-10 26-4 24 6s-14 8-10 20-12 14-20 4-8-20 6-30zM8-70c12-8 28-2 28 8s-10 24-20 20-18-20-8-28z" fill="#74c97a"/><path d="M-40-66a40 40 0 0 0 80 0a44 30 0 0 1-80 0z" fill="#000" opacity=".1"/><path d="M-18-104a42 42 0 0 1 56 56" stroke="#d99a55" stroke-width="6" fill="none"/>'; }
  function bookstack() { return rect(-36, -18, 72, 18, "#ef7f74", 4) + rect(-30, -36, 64, 18, "#6fb0ec", 4) + rect(-34, -53, 60, 17, "#f6c24a", 4) + '<path d="M-26-9h50M-20-27h44M-24-45h40" stroke="#fff" stroke-width="3" opacity=".6"/>'; }
  function bed() { return rect(-86, -120, 22, 120, "url(#PFwd)", 9) + rect(96, -70, 16, 70, "url(#PFwd)", 7) + rect(-70, -44, 172, 30, "#fff", 8) + rect(-66, -66, 58, 30, "#fff", 14) + rect(-66, -48, 58, 10, "#dfe8fb", 5) + '<path d="M-20-58h104a18 18 0 0 1 18 18v28H-20z" fill="#6f9fe8"/><path d="M-20-58h20v46h-20z" fill="#8fb8f4"/><g fill="#ffe27a"><path d="M36-46l3 7 8 0-6 5 2 8-7-4-7 4 2-8-6-5 8 0zM72-36l3 7 8 0-6 5 2 8-7-4-7 4 2-8-6-5 8 0z"/></g>'; }
  function lamp() { return ell(0, 0, 30, 7, "#8a6cc0") + rect(-4, -132, 8, 132, "#a58ad2") + '<path d="M-36-128-20-184h40l16 56z" fill="#ffd97a"/><path d="M6-184h14l16 56h-24z" fill="#f0b94f" opacity=".6"/>'; }
  function silh() { return '<path d="M0-150 34-92H20L44-52H26L54 0H-54L-26-52H-44L-20-92H-34z" fill="#262a63"/>'; }
  function rock() { return '<path d="M-86 6c-6-40 10-74 40-84 20-6 34 8 44 26 18-8 40 2 50 22 6 12 8 26 6 36z" fill="url(#PFrk)"/><path d="M-60-40c6-20 20-28 32-26" stroke="#9fc0e2" stroke-width="7" stroke-linecap="round" fill="none" opacity=".5"/>'; }
  function coral(a, b) { return '<g fill="none" stroke-linecap="round" stroke-width="15"><path d="M6 0C6-34 34-40 36-76M8-30C22-46 58-38 58-62" stroke="' + b + '"/><path d="M0 0C0-40-34-44-34-86M0-16C0-60 6-80 2-112M-22-46C-46-46-52-58-54-72" stroke="' + a + '"/></g>'; }
  function fan(a, b) { return '<path d="M0 4C-70-20-66-110-8-112C2-126 22-124 28-112C78-100 70-20 0 4z" fill="' + b + '"/><g stroke="' + a + '" stroke-width="6" stroke-linecap="round" fill="none"><path d="M0 0V-98M0-10C-22-36-32-60-34-84M0-10C22-36 34-60 40-82M0-34C-10-54-14-74-16-96M0-34C12-54 18-74 20-96"/></g>'; }
  function shell(c) { return '<path d="M0 0-34-26A34 34 0 0 1 34-26z" fill="' + c + '"/><path d="M0 0-20-42M0 0 0-52M0 0 20-42" stroke="#fff" stroke-width="4" opacity=".6"/>'; }

  function picture(svg, done) { var im = new Image(); im.onload = function () { done(im); }; im.onerror = function () { done(null); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }

  /* builds the scene for one game. box is the whole game screen, stage the play area inside it */
  HW.repaint = function (id, stage) { var p = stage.parentNode, old = p && p.querySelector(".scene"); if (old && old._id !== id) { old.remove(); HW.paintScene(id, p, stage); } };
  HW.paintScene = function (id, screen, stage) {
    var m = MAP[id]; if (!m) return null;
    var a = screen.getBoundingClientRect(), b = stage.getBoundingClientRect(), W = Math.round(a.width), H = Math.round(a.height), T = b.top - a.top;
    var line = typeof m[1] === "function" ? m[1](W, b.height) : typeof m[1] === "number" ? m[1] : m[1][W > H ? 0 : 1];   /* [sideways, upright] where a game is laid out differently */
    var q = { id: id, W: W, H: H, T: T, h: b.height, y: T + b.height * line, s: Math.max(0.42, Math.min(1.5, Math.min(W / 900, H / 760, Math.max(W, H) / 1100))), o: m[2] || {} };
    var out = S[m[0]](q), p = "sc" + (++N) + "-", box = document.createElement("div"); box.className = "scene"; box._id = id; box.setAttribute("aria-hidden", "true");
    box._svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '"><defs>' + out[0] + "</defs>" + out[1] + (out[2] || []).map(function (c) { return at(W * c[0], T + b.height * c[1], q.s * c[2] * 0.95, cloudShape()); }).join("") + "</svg>").replace(/PF([a-z])/g, p + "$1");
    /* painted once onto a canvas, so nothing moving on top ever makes an older tablet draw the whole scene again */
    picture(box._svg, function (im) {
      var k = Math.min(window.devicePixelRatio || 1, 2, 2200 / Math.max(W, H)), c = document.createElement("canvas"), x = im && c.getContext("2d");
      if (!x) { box.insertAdjacentHTML("afterbegin", box._svg); return; }
      c.width = Math.round(W * k); c.height = Math.round(H * k); x.drawImage(im, 0, 0, c.width, c.height); box.insertBefore(c, box.firstChild);
    });
    if (q.o.earth) { var e = document.createElement("img"), z = 116 * q.s * 0.9; e.alt = ""; e.onerror = function () { e.remove(); }; e.src = "img/p/earth.webp"; e.style.cssText = "left:" + (W * (W > H ? 0.8 : 0.2) - z / 2) + "px;top:" + (T + b.height * 0.2 - z / 2) + "px;width:" + z + "px;height:" + z + "px"; box.appendChild(e); }
    screen.insertBefore(box, screen.firstChild);
    return m[0];
  };
  /* the same scene as a picture, for the two 3D games to use behind their models */
  HW.scenePicture = function (stage, done) {
    var box = stage.parentNode && stage.parentNode.querySelector(".scene"); if (!box) return;
    var a = stage.parentNode.getBoundingClientRect(), b = stage.getBoundingClientRect();
    picture(box._svg, function (im) { if (!im) return; var k = Math.min(1.5, 1600 / b.width), c = document.createElement("canvas"); c.width = Math.max(2, Math.round(b.width * k)); c.height = Math.max(2, Math.round(b.height * k)); c.getContext("2d").drawImage(im, 0, -(b.top - a.top) * k, a.width * k, a.height * k); done(c); });
  };
})();
