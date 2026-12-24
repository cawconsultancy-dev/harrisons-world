/* Harrison's World: the Birthday Boy games, both in 3D (three.js, MIT licence).
   Planet studio: stamp the Sun, the planets and the Moon, make them spin, jump and dance;
   their mouths move when he talks or sings, and he can record a little video.
   Birthday party: unwrap presents, build a cake, count the candles, sing, then blow them out. */
(function () {
  "use strict";
  var HW = window.HW, A = HW.art;

  /* ---------- shared 3D helpers ---------- */
  function make3D(g, opts) {
    var T = window.THREE;
    if (!T) return null;
    var cv = g.el("canvas", "abs gl-canvas");
    cv.style.cssText = "left:0;top:0;width:100%;height:100%;touch-action:none";
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch (e) { cv.remove(); return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    var scene = new T.Scene();
    scene.background = new T.Color(opts.bg);
    var camera = new T.PerspectiveCamera(opts.fov || 45, 1, 0.1, 400);
    var amb = new T.AmbientLight(0xffffff, opts.amb == null ? 0.6 : opts.amb); scene.add(amb);
    var sun = new T.DirectionalLight(0xffffff, opts.dir == null ? 0.9 : opts.dir); sun.position.set(-6, 8, 12); scene.add(sun);
    var ray = new T.Raycaster();
    var G = { T: T, cv: cv, renderer: renderer, scene: scene, camera: camera, ray: ray, w: 1, h: 1, frame: null, raf: 0, alive: true };
    G.resize = function () {
      var r = g.stage.getBoundingClientRect(); G.w = Math.max(1, r.width); G.h = Math.max(1, r.height);
      renderer.setSize(G.w, G.h, false); camera.aspect = G.w / G.h; camera.updateProjectionMatrix();
      if (opts.onResize) opts.onResize(G);
      if (HW.scenePicture) HW.scenePicture(g.stage, function (c) { if (!G.alive) return; var t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false; if (scene.background && scene.background.dispose) scene.background.dispose(); scene.background = t; });
    };
    G.resize();
    var last = performance.now();
    function loop(now) {
      if (!G.alive) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (G.frame) G.frame(dt, now / 1000);
      renderer.render(scene, camera);
      G.raf = requestAnimationFrame(loop);
    }
    G.raf = requestAnimationFrame(loop);
    var onR = function () { G.resize(); };
    window.addEventListener("resize", onR); g.stage.addEventListener("hw-scene", onR);
    g.onCleanup(function () {
      G.alive = false; cancelAnimationFrame(G.raf); window.removeEventListener("resize", onR);
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); }); }
      });
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch (e) {}
    });
    /* screen point -> ray, and the point where it meets the plane z = zPlane */
    G.pick = function (x, y, list) {
      ray.setFromCamera(new T.Vector2(x / G.w * 2 - 1, -(y / G.h) * 2 + 1), camera);
      return ray.intersectObjects(list, true);
    };
    G.onPlane = function (x, y, z) {
      ray.setFromCamera(new T.Vector2(x / G.w * 2 - 1, -(y / G.h) * 2 + 1), camera);
      var o = ray.ray.origin, d = ray.ray.direction, t = ((z || 0) - o.z) / d.z;
      return new T.Vector3(o.x + d.x * t, o.y + d.y * t, z || 0);
    };
    return G;
  }
  function noGL(g) {
    var m = g.el("div", "abs center gl-sorry");
    m.textContent = "This tablet cannot show 3D games. The other games all work.";
  }
  function stageXY(g, ev) { var r = g.stage.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }

  /* a picture from the app (emoji file or drawing) painted onto a canvas, for use as a 3D texture */
  function pictureCanvas(key, size, cb) {
    var c = document.createElement("canvas"); c.width = c.height = size || 256;
    var el = HW.picture(key), src;
    if (A.PLANETS.indexOf(key) >= 0) src = "img/p/" + key + ".webp";
    else if (el.tagName && el.tagName.toLowerCase() === "img") src = el.src;
    else src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(el));
    var im = new Image();
    im.onload = function () { var x = c.getContext("2d"); x.drawImage(im, c.width * 0.05, c.height * 0.05, c.width * 0.9, c.height * 0.9); cb(c); };
    im.onerror = function () { cb(c); };
    im.src = src;
    return c;
  }

  /* ---------- planet surfaces, drawn by the app ---------- */
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function surface(key) {
    var c = document.createElement("canvas"); c.width = 512; c.height = 256; var x = c.getContext("2d"), R = rnd(key.length * 977 + key.charCodeAt(0) * 31), i;
    function base(a, b) { var gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, a); gr.addColorStop(0.5, b); gr.addColorStop(1, a); x.fillStyle = gr; x.fillRect(0, 0, 512, 256); }
    function bands(cols) { cols.forEach(function (cc, k) { x.fillStyle = cc; var y = (k + 0.5) * 256 / cols.length; x.fillRect(0, y - 8 - R() * 8, 512, 12 + R() * 14); }); }
    function spots(col, n, rmax) { x.fillStyle = col; for (i = 0; i < n; i++) { x.beginPath(); x.arc(R() * 512, 30 + R() * 196, 3 + R() * rmax, 0, 7); x.fill(); } }
    switch (key) {
      case "sun": base("#ffb030", "#ffd860"); spots("rgba(255,240,170,.5)", 60, 14); spots("rgba(240,130,30,.35)", 40, 12); break;
      case "mercury": base("#8a7666", "#b29c88"); spots("rgba(80,62,50,.45)", 70, 10); break;
      case "venus": base("#d9b46a", "#f3dca0"); bands(["rgba(255,250,220,.45)", "rgba(200,150,80,.35)", "rgba(255,245,210,.4)", "rgba(210,160,90,.3)"]); break;
      case "earth":
        x.fillStyle = "#3b7fd0"; x.fillRect(0, 0, 512, 256);
        x.fillStyle = "#5cb35e";
        [[90, 90, 60, 45], [130, 170, 34, 50], [270, 80, 70, 40], [300, 150, 40, 55], [420, 180, 46, 26]].forEach(function (b) { x.beginPath(); x.ellipse(b[0], b[1], b[2], b[3], R(), 0, 7); x.fill(); });
        x.fillStyle = "#fff"; x.fillRect(0, 0, 512, 16); x.fillRect(0, 240, 512, 16);
        x.fillStyle = "rgba(255,255,255,.55)"; for (i = 0; i < 9; i++) { x.beginPath(); x.ellipse(R() * 512, 40 + R() * 170, 40 + R() * 40, 6 + R() * 6, 0, 0, 7); x.fill(); }
        break;
      case "moon": base("#a7a9b2", "#d9dbe0"); spots("rgba(120,122,132,.5)", 60, 12); break;
      case "mars": base("#b9532d", "#e07b4a"); spots("rgba(140,55,30,.45)", 40, 16); x.fillStyle = "#fff"; x.fillRect(0, 0, 512, 12); x.fillRect(0, 246, 512, 10); break;
      case "jupiter": base("#d9b48b", "#f2dfc4"); bands(["#c98c5c", "#e9c9a2", "#b97a4c", "#f1dfc4", "#c98c5c", "#dcb084"]); x.fillStyle = "#c6553a"; x.beginPath(); x.ellipse(330, 165, 34, 18, 0, 0, 7); x.fill(); break;
      case "saturn": base("#d8b874", "#f6e6b8"); bands(["rgba(200,160,90,.5)", "rgba(255,245,210,.5)", "rgba(190,150,80,.5)", "rgba(250,235,190,.5)"]); break;
      case "uranus": base("#86cfd8", "#c4eef0"); bands(["rgba(255,255,255,.18)", "rgba(80,160,175,.18)"]); break;
      default: base("#2f4fb8", "#5b7fe6"); bands(["rgba(120,150,240,.4)", "rgba(30,50,140,.4)", "rgba(120,150,240,.3)"]); x.fillStyle = "#22357f"; x.beginPath(); x.ellipse(200, 150, 30, 15, 0, 0, 7); x.fill();
    }
    return c;
  }

  /* the real map of the planet goes over the drawn one as soon as it has loaded */
  function realMap(key, tex) { var im = new Image(); im.onload = function () { var c = tex.image; c.width = 1024; c.height = 512; c.getContext("2d").drawImage(im, 0, 0, 1024, 512); if (tex.dispose) tex.dispose(); tex.needsUpdate = true; }; im.src = "img/p/map-" + key + ".webp"; }

  /* a friendly face drawn on a little canvas; open = 0..1 for the mouth, blink = 0..1 */
  function drawFace(c, open, blink, sleepy) {
    var x = c.getContext("2d"), s = c.width; x.clearRect(0, 0, s, s);
    var ink = "#2b3157";
    x.fillStyle = ink; x.strokeStyle = ink; x.lineCap = "round"; x.lineWidth = s * 0.045;
    var ey = s * 0.42, ex = s * 0.17, er = s * 0.065;
    [s / 2 - ex, s / 2 + ex].forEach(function (cx) {
      if (sleepy || blink > 0.5) { x.beginPath(); x.moveTo(cx - er, ey); x.quadraticCurveTo(cx, ey + er, cx + er, ey); x.stroke(); }
      else { x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, ey, er * 1.35, 0, 7); x.fill(); x.fillStyle = ink; x.beginPath(); x.arc(cx, ey + er * 0.15, er * 0.9, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(cx + er * 0.35, ey - er * 0.25, er * 0.3, 0, 7); x.fill(); }
    });
    x.fillStyle = "rgba(245,140,140,.45)"; [s * 0.25, s * 0.75].forEach(function (cx) { x.beginPath(); x.ellipse(cx, s * 0.56, s * 0.07, s * 0.045, 0, 0, 7); x.fill(); });
    var my = s * 0.62, mw = s * 0.15;
    if (open > 0.06) {
      x.fillStyle = "#7a2d3c"; x.beginPath(); x.ellipse(s / 2, my + s * 0.02, mw * (0.7 + open * 0.3), s * (0.03 + open * 0.1), 0, 0, 7); x.fill();
      x.lineWidth = s * 0.03; x.stroke();
    } else { x.lineWidth = s * 0.045; x.beginPath(); x.moveTo(s / 2 - mw, my); x.quadraticCurveTo(s / 2, my + s * 0.1, s / 2 + mw, my); x.stroke(); }
  }

  var BODIES = ["sun", "mercury", "venus", "earth", "moon", "mars", "jupiter", "saturn", "uranus", "neptune"];
  var SIZE = { sun: 2.2, mercury: 0.9, venus: 1.15, earth: 1.2, moon: 0.75, mars: 1.0, jupiter: 1.9, saturn: 1.55, uranus: 1.35, neptune: 1.3 };
  var TILT = { earth: 0.41, mars: 0.44, saturn: 0.47, uranus: 1.7, neptune: 0.49, jupiter: 0.05 };

  /* ================= 49 Planet studio ================= */
  HW.registerGame({
    id: "studio", title: "Planet studio", desc: "Stamp the Sun and planets, make them spin, talk, and record",
    world: "birthday", worlds: ["birthday", "planets", "music", "art"], bg: "space",
    voice: BODIES.concat(["spin", "jump", "dance", "stop"]),
    icon: function () { return HW.svgEl(A.planet("saturn")); },
    start: function (g) {
      /* the camera steps back on an upright screen so the planets keep a friendly size */
      var S = make3D(g, { bg: 0x0b1030, fov: 45, amb: 0.55, dir: 1.0, onResize: function (G) {
        var z = Math.max(22, 9.5 / (Math.tan(22.5 * Math.PI / 180) * G.camera.aspect));
        G.camera.position.set(0, 0, z); G.camera.lookAt(0, 0, 0);
      } });
      if (!S) { noGL(g); return; }
      var T = S.T, items = [], selected = null, pick = "sun", micOn = false, talkUntil = 0, talker = null;
      S.resize();
      /* soft star field */
      (function () {
        var n = 500, pos = new Float32Array(n * 3), R = rnd(7);
        for (var i = 0; i < n; i++) { pos[i * 3] = (R() - 0.5) * 120; pos[i * 3 + 1] = (R() - 0.5) * 80; pos[i * 3 + 2] = -30 - R() * 40; }
        var geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(pos, 3));
        S.scene.add(new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.7 })));
      })();
      var sphere = new T.SphereGeometry(1, 48, 32), TEX = {};
      var GLOW = null, RING = null;
      function glowTex() {
        if (GLOW) return GLOW;
        var c = document.createElement("canvas"); c.width = c.height = 128; var x = c.getContext("2d");
        var gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,210,100,.85)"); gr.addColorStop(0.4, "rgba(255,180,70,.35)"); gr.addColorStop(1, "rgba(255,160,60,0)");
        x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return (GLOW = new T.CanvasTexture(c));
      }
      function ringTex() {
        if (RING) return RING;
        var c = document.createElement("canvas"); c.width = c.height = 256; var x = c.getContext("2d");
        for (var i = 0; i < 14; i++) { x.strokeStyle = ["#d8c08a", "#efe0b6", "#c4a66b"][i % 3]; x.globalAlpha = 0.55 + (i % 4) * 0.1; x.lineWidth = 5; x.beginPath(); x.arc(128, 128, 70 + i * 4, 0, 7); x.stroke(); }
        return (RING = new T.CanvasTexture(c));
      }
      /* free a planet's own drawings when it is cleared away (shared shapes and surfaces are kept) */
      function disposeBody(b) {
        S.scene.remove(b.grp);
        b.grp.traverse(function (o) {
          if (o.geometry && o.geometry !== sphere) o.geometry.dispose();
          if (o.material) { if (o.material.map && o.material.map !== GLOW && o.material.map !== RING && o.material.map !== TEX[b.key]) o.material.map.dispose(); o.material.dispose(); }
        });
      }
      function makeBody(key) {
        var r = SIZE[key], grp = new T.Group(), tilt = new T.Group(); grp.add(tilt); tilt.rotation.z = TILT[key] || 0;
        if (!TEX[key]) { TEX[key] = new T.CanvasTexture(surface(key)); realMap(key, TEX[key]); }
        var mat = key === "sun" ? new T.MeshBasicMaterial({ map: TEX[key] }) : new T.MeshLambertMaterial({ map: TEX[key] });
        var mesh = new T.Mesh(sphere, mat); tilt.add(mesh);
        if (key === "sun") { var gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); gl.scale.set(4.4, 4.4, 1); grp.add(gl); }
        if (key === "saturn") {
          var ring = new T.Mesh(new T.RingGeometry(1.3, 2.3, 96), new T.MeshBasicMaterial({ map: ringTex(), transparent: true, side: T.DoubleSide, depthWrite: false }));
          ring.rotation.x = -Math.PI / 2 + 0.35; tilt.add(ring);
        }
        var fc = document.createElement("canvas"); fc.width = fc.height = 128; drawFace(fc, 0, 0);
        var ft = new T.CanvasTexture(fc);
        var face = new T.Sprite(new T.SpriteMaterial({ map: ft, transparent: true, depthWrite: false, depthTest: false }));
        face.renderOrder = 5; face.position.z = 1.05; face.scale.set(1.45, 1.45, 1); grp.add(face);
        var halo = new T.Mesh(new T.RingGeometry(1.15, 1.28, 64), new T.MeshBasicMaterial({ color: 0xe9b949, transparent: true, opacity: 0, depthWrite: false }));
        halo.renderOrder = 4; grp.add(halo);
        grp.scale.setScalar(r);
        S.scene.add(grp);
        return { key: key, r: r, grp: grp, mesh: mesh, face: face, fc: fc, ft: ft, halo: halo, base: new T.Vector3(), move: "none", ph: 0, spin: 0, born: 0, open: 0, blinkAt: 2 + Math.random() * 4, faceKey: "" };
      }
      function stamp(key, p, quiet) {
        var b = makeBody(key); b.base.copy(p); b.born = 0.0001; items.push(b);
        while (items.length > 12) { var old = items.shift(); disposeBody(old); if (old === selected) selected = null; }
        select(b); HW.audio.sfx("stamp"); if (!quiet) g.name(key);
        return b;
      }
      function select(b) {
        selected = b;
        items.forEach(function (it) { it.halo.material.opacity = it === b ? 0.9 : 0; });
        moveRow.querySelectorAll(".move-btn").forEach(function (x) { x.classList.toggle("on", b && x._m === b.move); });
      }

      /* ---------- controls ---------- */
      var stampRow = g.el("div", "studio-stamps");
      BODIES.forEach(function (k) {
        var bt = HW.el("button", "studio-stamp" + (k === pick ? " on" : ""), stampRow); bt.setAttribute("aria-label", HW.word(k)); bt._k = k;
        bt.appendChild(HW.svgEl(A.planet(k)));
        HW.onPress(bt, function () {
          pick = k; stampRow.querySelectorAll(".studio-stamp").forEach(function (x) { x.classList.toggle("on", x._k === k); });
          g.bounce(bt); g.name(k);
        }, 300);
      });
      var MOVES = [["spin", SPIN_ICON()], ["jump", UP_ICON()], ["dance", NOTE_ICON()], ["stop", STILL_ICON()]];
      var moveRow = g.el("div", "studio-moves");
      MOVES.forEach(function (m) {
        var bt = HW.el("button", "move-btn", moveRow); bt.innerHTML = m[1]; bt.setAttribute("aria-label", HW.word(m[0])); bt._m = m[0] === "stop" ? "none" : m[0];
        g.tap(bt, function () {
          var list = selected ? [selected] : items;
          list.forEach(function (b) { b.move = bt._m; b.ph = 0; });
          moveRow.querySelectorAll(".move-btn").forEach(function (x) { x.classList.toggle("on", x === bt); });
          g.bounce(bt); g.name(m[0]); HW.audio.sfx(m[0] === "stop" ? "click" : "reveal");
        }, 400);
      });
      var micBtn = g.el("button", "abs studio-mic glow-soft"); micBtn.setAttribute("aria-label", "Talk to the planets"); micBtn.innerHTML = MIC_ICON();
      var recBtn = g.el("button", "abs studio-rec"); recBtn.setAttribute("aria-label", "Record a video"); recBtn.innerHTML = '<span class="rec-dot"></span>';
      var clearBtn = g.el("button", "abs studio-clear"); clearBtn.setAttribute("aria-label", "Clear the planets"); clearBtn.appendChild(HW.img("sponge"));
      var meter = g.el("div", "abs studio-meter"); var meterBar = HW.el("i", "", meter);

      var micStarting = false;
      async function micToggle() {
        if (micStarting) return;
        if (micOn) { micOn = false; HW.mic.stop(); micBtn.classList.remove("on"); return; }
        micStarting = true;
        var ok = await HW.mic.start();
        micStarting = false;
        if (!g.alive) { if (ok) HW.mic.stop(); return; }
        if (ok) { micOn = true; micBtn.classList.add("on"); micBtn.classList.remove("glow-soft", "off"); }
        else micBtn.classList.add("off");
      }
      g.tap(micBtn, micToggle, 700);
      g.tap(clearBtn, function () {
        items.forEach(disposeBody); items = []; selected = null;
        HW.audio.sfx("whoosh", 0.8); g.wiggle(clearBtn);
      }, 900);

      /* ---------- touching the 3D scene: tap a planet to choose it, drag to move it, tap space to stamp ---------- */
      var drag = null;
      S.cv.addEventListener("pointerdown", function (ev) {
        if (!g.alive || recording.reviewing) return;
        HW.audio.unlock();
        var p = stageXY(g, ev), hits = S.pick(p.x, p.y, items.map(function (b) { return b.mesh; }));
        if (hits.length) {
          var b = items.filter(function (it) { return it.mesh === hits[0].object; })[0];
          select(b); drag = { b: b, id: ev.pointerId, moved: false, sx: p.x, sy: p.y };
          try { S.cv.setPointerCapture(ev.pointerId); } catch (e) {}
          return;
        }
        if (items.length) select(null);
        stamp(pick, S.onPlane(p.x, p.y, 0));
      });
      S.cv.addEventListener("pointermove", function (ev) {
        if (!drag || ev.pointerId !== drag.id) return;
        var p = stageXY(g, ev);
        if (Math.abs(p.x - drag.sx) + Math.abs(p.y - drag.sy) > 10) drag.moved = true;
        if (drag.moved) drag.b.base.copy(S.onPlane(p.x, p.y, 0));
      });
      function endDrag(ev) {
        if (!drag || (ev && ev.pointerId !== drag.id)) return;
        if (!drag.moved) { var b = drag.b; b.ph = 0; b.tapBounce = 0.0001; talker = b; talkUntil = performance.now() / 1000 + 1.1; HW.audio.sfx("note", 4); g.name(b.key); }
        drag = null;
      }
      S.cv.addEventListener("pointerup", endDrag); S.cv.addEventListener("pointercancel", endDrag);

      /* ---------- every frame ---------- */
      var lvl = 0;
      S.frame = function (dt, t) {
        lvl = micOn ? HW.mic.level() : 0;
        meter.style.opacity = micOn ? 1 : 0; meterBar.style.width = Math.round(lvl * 100) + "%";
        var calm = HW.reducedMotion();
        items.forEach(function (b) {
          b.ph += dt;
          if (b.born) { b.born = Math.min(1, b.born + dt * 2.5); }
          var pop = b.born ? (b.born < 1 ? 1 - Math.pow(1 - b.born, 3) * (1 - 0.3 * Math.sin(b.born * 9)) : 1) : 1;
          var x = 0, y = 0, sc = 1, rz = 0;
          if (b.move === "jump") y = Math.abs(Math.sin(b.ph * 3.2)) * 1.6;
          if (b.move === "dance") { x = Math.sin(b.ph * 4) * 0.7; rz = Math.sin(b.ph * 4) * 0.25; y = Math.abs(Math.sin(b.ph * 8)) * 0.3; }
          if (b.tapBounce) { b.tapBounce += dt * 2.5; sc = 1 + Math.sin(Math.min(1, b.tapBounce) * Math.PI) * 0.15; if (b.tapBounce >= 1) b.tapBounce = 0; }
          if (calm) { x *= 0.25; y *= 0.25; rz *= 0.25; }
          b.grp.position.set(b.base.x + x, b.base.y + y, b.base.z);
          b.grp.rotation.z = rz;
          b.grp.scale.setScalar(b.r * pop * sc);
          b.spin += dt * (b.move === "spin" ? (calm ? 1.2 : 3.4) : 0.35);
          b.mesh.rotation.y = b.spin;
          /* mouth: his voice moves every mouth; a tapped planet talks on its own */
          var talking = talker === b && t < talkUntil ? 0.25 + 0.6 * Math.abs(Math.sin(t * 14)) : 0;
          var target = Math.max(lvl, talking);
          b.open = b.open * 0.6 + target * 0.4;
          var blink = 0; if (t > b.blinkAt) { blink = 1; if (t > b.blinkAt + 0.14) b.blinkAt = t + 2.5 + Math.random() * 4; }
          var k = Math.round(b.open * 10) + ":" + blink;
          if (k !== b.faceKey) { b.faceKey = k; drawFace(b.fc, b.open, blink); b.ft.needsUpdate = true; }
          b.halo.material.opacity = b === selected ? 0.75 + 0.2 * Math.sin(t * 3) : 0;
        });
      };

      /* ---------- recording a little video (up to 30 seconds) ---------- */
      var recording = { rec: null, chunks: [], timer: null, reviewing: false, url: null };
      g.keepOpen = function () { return !!(recording.rec || recording.reviewing); };
      function pickType(withAudio) {
        var types = withAudio
          ? ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"]
          : ["video/mp4;codecs=avc1.42E01E", "video/webm;codecs=vp8", "video/webm", "video/mp4"];
        for (var i = 0; i < types.length; i++) { try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(types[i])) return types[i]; } catch (e) {} }
        return "";
      }
      var recStarting = false;
      async function recToggle() {
        if (recStarting) return;
        if (recording.rec) { recording.rec.stop(); return; }
        if (!window.MediaRecorder || !S.cv.captureStream) { g.wiggle(recBtn); return; }
        recStarting = true;
        if (!micOn) await micToggle();
        recStarting = false;
        if (!g.alive || recording.rec) return;
        var vs = S.cv.captureStream(30), tracks = vs.getVideoTracks().slice();
        var ms = HW.mic.stream(); if (ms) tracks = tracks.concat(ms.getAudioTracks());
        var mime = pickType(tracks.length > 1), rec;
        try { rec = new MediaRecorder(new MediaStream(tracks), mime ? { mimeType: mime, videoBitsPerSecond: 3000000 } : {}); } catch (e) { try { rec = new MediaRecorder(new MediaStream(tracks)); } catch (e2) { g.wiggle(recBtn); return; } }
        recording.rec = rec; recording.chunks = [];
        rec.ondataavailable = function (e) { if (e.data && e.data.size) recording.chunks.push(e.data); };
        rec.onstop = function () {
          clearTimeout(recording.timer); recBtn.classList.remove("on"); recording.rec = null;
          vs.getVideoTracks().forEach(function (tr) { tr.stop(); });
          if (!g.alive) return;
          if (!recording.chunks.length) { g.wiggle(recBtn); return; }
          review(new Blob(recording.chunks, { type: rec.mimeType || mime || "video/webm" }));
        };
        rec.start(500); recBtn.classList.add("on"); HW.audio.sfx("click");
        recording.timer = setTimeout(function () { if (recording.rec) recording.rec.stop(); }, 30000);
      }
      g.tap(recBtn, recToggle, 800);
      function review(blob) {
        recording.reviewing = true;
        if (recording.url) URL.revokeObjectURL(recording.url);
        var url = recording.url = URL.createObjectURL(blob);
        var ov = g.el("div", "abs studio-review");
        var v = HW.el("video", "", ov); v.src = url; v.playsInline = true; v.setAttribute("playsinline", ""); v.controls = false; v.autoplay = true;
        v.play && v.play().catch(function () {});
        var row = HW.el("div", "review-row", ov);
        var again = HW.el("button", "big-btn btn-go", row); again.innerHTML = HW.icons.play.replace('fill="#e9b949"', 'fill="#fff"') + "<span>Watch</span>";
        var fname = "Harrison's planets" + (/mp4/.test(blob.type) ? ".mp4" : ".webm");
        var save = HW.el("a", "big-btn btn-gold", row); save.textContent = "Save"; save.href = url; save.download = fname;
        /* on an iPad the share sheet offers Save Video; elsewhere it downloads */
        save.addEventListener("click", function (e) {
          try {
            var file = new File([blob], fname, { type: blob.type });
            if (navigator.canShare && navigator.canShare({ files: [file] })) { e.preventDefault(); navigator.share({ files: [file] }).catch(function () {}); }
          } catch (er) {}
        });
        var close = HW.el("button", "big-btn btn-done", row); close.textContent = "Done";
        g.tap(again, function () { v.currentTime = 0; v.play && v.play().catch(function () {}); }, 600);
        g.tap(close, function () { v.pause(); ov.remove(); recording.reviewing = false; }, 600);
      }
      g.onCleanup(function () {
        try { if (recording.rec) recording.rec.stop(); } catch (e) {}
        HW.mic.stop();
        if (recording.url) URL.revokeObjectURL(recording.url);
      });

      /* a friendly start: the Sun in the middle and the Earth beside it */
      g.later(300, function () {
        var a = stamp("sun", new T.Vector3(-3, 1.5, 0), true); a.born = 1;
        var e = stamp("earth", new T.Vector3(3.5, 0.5, 0), true); e.born = 1; select(null);
      });
    }
  });

  /* ================= 50 Birthday party ================= */
  var GIFTS = ["teddy", "rocket", "car", "saturn", "clownfish", "star", "balloon", "apple"];
  var NUMS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  /* Happy Birthday (public domain melody), in F */
  var HB = [[72, .75], [72, .25], [74, 1], [72, 1], [77, 1], [76, 2], [72, .75], [72, .25], [74, 1], [72, 1], [79, 1], [77, 2],
            [72, .75], [72, .25], [84, 1], [81, 1], [77, 1], [76, 1], [74, 2], [82, .75], [82, .25], [81, 1], [77, 1], [79, 1], [77, 2]];
  HW.registerGame({
    id: "party", title: "Birthday party", desc: "Open presents, build the cake, then blow out the candles",
    world: "birthday", worlds: ["birthday", "music"], bg: "night",
    voice: ["present", "cake", "happybirthday", "blow", "teddy", "rocket", "car", "saturn", "clownfish", "star", "balloon", "apple"].concat(NUMS),
    icon: function () { return HW.img("cake"); },
    start: function (g) {
      var S = make3D(g, { bg: 0x241a4f, fov: 40, amb: 0.65, dir: 0.85 });
      if (!S) { noGL(g); return; }
      var T = S.T, round = 0, phase = "", presents = [], layers = [], candles = [], gifts = [], need = 3, blowing = false, micOk = false;
      var table = new T.Group(); S.scene.add(table);
      /* step the camera back until the whole table fits across the screen */
      function aim() {
        var d = Math.max(12.5, 5.6 / (Math.tan(20 * Math.PI / 180) * S.camera.aspect));
        S.camera.position.set(0, 5.2 * d / 12.5, d); S.camera.lookAt(0, 1.4 + (d - 12.5) * 0.06, 0);
      }
      S.camera.position.set(0, 5.2, 12.5); aim();
      window.addEventListener("resize", aim); g.onCleanup(function () { window.removeEventListener("resize", aim); });
      /* table top and bunting lights */
      var top = new T.Mesh(new T.CylinderGeometry(5.2, 5.2, 0.35, 64), new T.MeshLambertMaterial({ color: 0xe8c79a }));
      top.position.y = -0.2; table.add(top);
      var cloth = new T.Mesh(new T.CylinderGeometry(5.3, 5.3, 0.06, 64), new T.MeshLambertMaterial({ color: 0xf6eefe })); cloth.position.y = 0.0; table.add(cloth);
      var LIGHTS = [0xf2c53d, 0xe2574c, 0x3f7fdc, 0x4caf62, 0x8e5cc7, 0xf08a35];
      for (var li = 0; li < 18; li++) {
        var bulb = new T.Mesh(new T.SphereGeometry(0.16, 12, 10), new T.MeshBasicMaterial({ color: LIGHTS[li % 6] }));
        var a = li / 17 * Math.PI; bulb.position.set(-9 + li * 18 / 17, 6.2 - Math.sin(a) * 1.2, -6); S.scene.add(bulb);
      }
      function box(w, h, d, col) { return new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: col, transparent: true })); }

      /* ---------- presents ---------- */
      var WRAP = [[0xe2574c, 0xf2c53d], [0x3f7fdc, 0xffffff], [0x4caf62, 0xe2574c], [0x8e5cc7, 0xf2c53d]];
      function makePresent(i, n, giftKey) {
        var grp = new T.Group(), w = WRAP[(i + round) % WRAP.length], sz = 1.5;
        var body = box(sz, sz, sz, w[0]); body.position.y = sz / 2; grp.add(body);
        var r1 = box(sz * 1.01, sz * 1.01, 0.22, w[1]); r1.position.y = sz / 2; grp.add(r1);
        var r2 = box(0.22, sz * 1.01, sz * 1.01, w[1]); r2.position.y = sz / 2; grp.add(r2);
        var lid = new T.Group(); lid.position.y = sz;
        var lb = box(sz * 1.08, 0.28, sz * 1.08, w[0]); lb.position.y = 0.14; lid.add(lb);
        var bow1 = new T.Mesh(new T.TorusGeometry(0.28, 0.09, 10, 24), new T.MeshLambertMaterial({ color: w[1] })); bow1.position.set(-0.24, 0.42, 0); bow1.rotation.y = Math.PI / 2; lid.add(bow1);
        var bow2 = bow1.clone(); bow2.position.x = 0.24; lid.add(bow2);
        grp.add(lid);
        grp.position.set((i - (n - 1) / 2) * 2.6, 0, 0.6);
        grp.rotation.y = (i - 1) * 0.25;
        table.add(grp);
        return { grp: grp, lid: lid, body: body, parts: [body, r1, r2], open: false, gift: giftKey, t: 0, sprite: null };
      }
      function startPresents() {
        phase = "presents";
        var keys = HW.shuffle(GIFTS).slice(0, 3);
        presents = keys.map(function (k, i) { return makePresent(i, 3, k); });
        g.later(400, function () { g.name("present"); });
      }
      var opening = false;
      function openPresent(p) {
        if (p.open || opening) return;
        opening = true; g.later(1600, function () { opening = false; });
        p.open = true; p.t = 0.0001;
        HW.audio.sfx("reveal");
        pictureCanvas(p.gift, 256, function (c) {
          if (!g.alive) return;
          var sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
          sp.position.set(0, 0.9, 0); sp.scale.set(0.2, 0.2, 1); p.grp.add(sp); p.sprite = sp;
        });
        g.later(700, function () { HW.audio.sfx("sparkle"); g.name(p.gift); });
        if (presents.every(function (q) { return q.open; })) g.later(3200, async function () { await g.praise(null); toCake(); });
      }
      function toCake() {
        presents.forEach(function (p) { p.leave = 0.0001; });
        g.later(1100, function () { presents.forEach(function (p) { table.remove(p.grp); }); presents = []; startCake(); });
      }

      /* ---------- cake: three layers, then candles ---------- */
      var LAYER = [[1.9, 0xf3c6d8, 0xffffff], [1.5, 0xfbe3a8, 0xf28fb1], [1.1, 0xc8e7c4, 0xffffff]], plate = null;
      function startCake() {
        phase = "layers"; layers = []; candles = [];
        need = [3, 4, 5, 3, 4, 5][round % 6];
        plate = new T.Mesh(new T.CylinderGeometry(2.4, 2.4, 0.12, 48), new T.MeshLambertMaterial({ color: 0xffffff })); plate.position.y = 0.1; table.add(plate);
        g.later(300, function () { g.name("cake"); });
        hint(true);
      }
      var hintRing = new T.Mesh(new T.RingGeometry(2.6, 2.85, 64), new T.MeshBasicMaterial({ color: 0xe9b949, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      hintRing.rotation.x = -Math.PI / 2; hintRing.position.y = 0.2; table.add(hintRing);
      var hinting = false;
      function hint(on) { hinting = on; if (!on) hintRing.material.opacity = 0; }
      function cakeHeight() { return 0.16 + layers.length * 0.8; }
      function addLayer() {
        var L = LAYER[layers.length], grp = new T.Group();
        var sponge = new T.Mesh(new T.CylinderGeometry(L[0], L[0], 0.7, 48), new T.MeshLambertMaterial({ color: L[1] })); grp.add(sponge);
        var icing = new T.Mesh(new T.CylinderGeometry(L[0] + 0.03, L[0] + 0.03, 0.12, 48), new T.MeshLambertMaterial({ color: L[2] })); icing.position.y = 0.38; grp.add(icing);
        for (var k = 0; k < 10; k++) {
          var dot = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshLambertMaterial({ color: LIGHTS[k % 6] }));
          var an = k / 10 * Math.PI * 2; dot.position.set(Math.cos(an) * L[0], 0.05, Math.sin(an) * L[0]); grp.add(dot);
        }
        var y = cakeHeight() + 0.35; grp.position.y = y + 6; grp.userData.y = y; grp.userData.fall = 0.0001;
        table.add(grp); layers.push(grp);
        HW.audio.sfx("note", 2 + layers.length * 2);
        if (layers.length === LAYER.length) { phase = "candles-wait"; g.later(900, function () { phase = "candles"; }); }
      }
      function addCandle() {
        var i = candles.length, topR = LAYER[2][0] * 0.62, an = (i / need) * Math.PI * 2 + 0.4;
        var grp = new T.Group();
        var stick = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.7, 12), new T.MeshLambertMaterial({ color: LIGHTS[i % 6] })); stick.position.y = 0.35; grp.add(stick);
        var flame = new T.Mesh(new T.ConeGeometry(0.11, 0.3, 12), new T.MeshBasicMaterial({ color: 0xffc53a })); flame.position.y = 0.85; grp.add(flame);
        var glow = new T.Sprite(new T.SpriteMaterial({ map: flameGlow(), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glow.scale.set(0.9, 0.9, 1); glow.position.y = 0.85; grp.add(glow);
        var y = cakeHeight() + 0.05;
        grp.position.set(Math.cos(an) * topR, y + 2.5, Math.sin(an) * topR); grp.userData.y = y; grp.userData.fall = 0.0001;
        table.add(grp);
        var c = { grp: grp, flame: flame, glow: glow, lit: true };
        candles.push(c);
        HW.audio.sfx("note", 3 + i);
        g.show(NUMS[i], 1500); g.say(NUMS[i]);
        if (candles.length === need) { phase = "sing"; hint(false); g.later(1300, sing); }
      }
      var fg = null;
      function flameGlow() {
        if (fg) return fg;
        var c = document.createElement("canvas"); c.width = c.height = 64; var x = c.getContext("2d");
        var gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,210,110,.9)"); gr.addColorStop(1, "rgba(255,160,60,0)");
        x.fillStyle = gr; x.fillRect(0, 0, 64, 64); fg = new T.CanvasTexture(c); return fg;
      }
      async function sing() {
        g.show(NUMS[need - 1], 1600); await g.say(NUMS[need - 1]);
        var ms = HW.audio.tune(HB, 0.4);
        await g.wait(Math.max(ms, 600) + 200);
        g.show("happybirthday", 2600); await g.say("happybirthday");
        phase = "blow"; blowing = 0;
        g.show("blow", 2000); g.say("blow");
        var ok = await HW.mic.start();
        if (!g.alive || phase !== "blow") { if (ok) HW.mic.stop(); return; }
        micOk = ok;
        candles.forEach(function (c) { c.glow.scale.set(1.2, 1.2, 1); });
      }
      function blowOut(c) {
        if (!c.lit) return;
        c.lit = false; c.flame.visible = false; c.glow.visible = false;
        HW.audio.sfx("whoosh", 0.5);
        var smoke = new T.Sprite(new T.SpriteMaterial({ color: 0xdddddd, transparent: true, opacity: 0.6, depthWrite: false }));
        smoke.scale.set(0.25, 0.25, 1); smoke.position.y = 0.95; c.grp.add(smoke); c.smoke = smoke; c.st = 0;
        if (candles.every(function (q) { return !q.lit; })) finish();
      }
      async function finish() {
        phase = "done"; if (micOk) { HW.mic.stop(); micOk = false; }
        confettiBurst();
        HW.audio.sfx("chime");
        await g.wait(400);
        g.show("happybirthday", 2600); await g.say("happybirthday");
        await g.praise(null);
        await g.wait(2500);
        layers.concat(candles.map(function (c) { return c.grp; })).forEach(function (o) { table.remove(o); });
        if (plate) table.remove(plate); layers = []; candles = []; plate = null;
        round++; startPresents();
      }
      /* confetti: small coloured squares that drift down */
      var confetti = [];
      function confettiBurst() {
        if (HW.reducedMotion()) return;
        for (var i = 0; i < 70; i++) {
          var m = new T.Mesh(new T.PlaneGeometry(0.22, 0.14), new T.MeshBasicMaterial({ color: LIGHTS[i % 6], side: T.DoubleSide }));
          m.position.set((Math.random() - 0.5) * 10, 7 + Math.random() * 4, (Math.random() - 0.5) * 4);
          m.userData.v = 1.2 + Math.random() * 1.2; m.userData.s = Math.random() * 6; S.scene.add(m); confetti.push(m);
        }
      }

      /* ---------- touch: drag turns the table, tap does the next thing ---------- */
      var drag = null;
      S.cv.addEventListener("pointerdown", function (ev) {
        if (!g.alive) return; HW.audio.unlock();
        var p = stageXY(g, ev); drag = { x: p.x, y: p.y, id: ev.pointerId, moved: false, rot: table.rotation.y };
        try { S.cv.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      S.cv.addEventListener("pointermove", function (ev) {
        if (!drag || ev.pointerId !== drag.id) return;
        var p = stageXY(g, ev), dx = p.x - drag.x;
        if (Math.abs(dx) + Math.abs(p.y - drag.y) > 12) drag.moved = true;
        if (drag.moved) { table.rotation.y = drag.rot + dx / Math.max(200, S.w) * Math.PI * 1.6; spinVel = 0; }
      });
      var spinVel = 0;
      function up(ev) {
        if (!drag || ev.pointerId !== drag.id) return;
        var d = drag; drag = null;
        if (d.moved) return;
        tapAt(d.x, d.y);
      }
      S.cv.addEventListener("pointerup", up); S.cv.addEventListener("pointercancel", function () { drag = null; });
      function tapAt(x, y) {
        if (phase === "presents") {
          var hits = S.pick(x, y, presents.map(function (p) { return p.grp; }));
          var p = null;
          if (hits.length) presents.forEach(function (q) { var o = hits[0].object; while (o) { if (o === q.grp) p = q; o = o.parent; } });
          if (!p || p.open) { /* forgiving: any tap opens the next present still wrapped */ p = presents.filter(function (q) { return !q.open; })[0]; }
          if (p) openPresent(p);
        } else if (phase === "layers") addLayer();
        else if (phase === "candles") addCandle();
        else if (phase === "blow") {
          var lit = candles.filter(function (c) { return c.lit; });
          if (lit.length) blowOut(lit[0]);
        }
      }

      /* ---------- every frame ---------- */
      var blowAcc = 0;
      S.frame = function (dt, t) {
        var calm = HW.reducedMotion();
        if (!drag && phase !== "presents") table.rotation.y += dt * (calm ? 0 : 0.12);
        presents.forEach(function (p) {
          if (p.open && p.t < 1) {
            p.t = Math.min(1, p.t + dt * 1.6);
            p.lid.position.y = 1.5 + p.t * 2.2; p.lid.rotation.z = p.t * 1.2; p.lid.position.x = p.t * 1.4;
            p.parts.forEach(function (m) { m.material.opacity = 1 - p.t; m.visible = p.t < 0.98; });
          }
          if (p.sprite) { var s = Math.min(2.1, p.sprite.scale.x + dt * 3); p.sprite.scale.set(s, s, 1); p.sprite.position.y = 1.2 + (calm ? 0.2 : Math.abs(Math.sin(t * 2.2)) * 0.35); }
          if (p.leave) { p.leave += dt; p.grp.position.y = p.leave * 6; }
          if (!p.open && !calm) p.grp.position.y = Math.abs(Math.sin(t * 2 + p.grp.position.x)) * 0.12;
        });
        layers.concat(candles.map(function (c) { return c.grp; })).forEach(function (o) {
          if (o.userData.fall) { var y = o.position.y - dt * 14; if (y <= o.userData.y) { y = o.userData.y; o.userData.fall = 0; } o.position.y = y; }
        });
        if (hinting) hintRing.material.opacity = 0.35 + 0.3 * Math.sin(t * 3);
        candles.forEach(function (c, i) {
          if (c.lit) { var f = 1 + Math.sin(t * 13 + i) * 0.12; c.flame.scale.set(f, 1 + Math.sin(t * 9 + i * 2) * 0.15, f); }
          if (c.smoke) { c.st += dt; c.smoke.position.y = 0.95 + c.st * 1.2; c.smoke.material.opacity = Math.max(0, 0.6 - c.st * 0.5); }
        });
        if (phase === "blow" && micOk) {
          var lv = HW.mic.level();
          blowAcc = lv > 0.45 ? blowAcc + dt : Math.max(0, blowAcc - dt * 0.5);
          candles.forEach(function (c) { if (c.lit) { var b = 1 - Math.min(0.8, lv); c.flame.scale.x = c.flame.scale.z = b; c.flame.rotation.z = lv * 0.8; } });
          if (blowAcc > 0.35) { blowAcc = 0; var lit = candles.filter(function (c) { return c.lit; }); if (lit.length) blowOut(lit[0]); }
        }
        for (var i = confetti.length - 1; i >= 0; i--) {
          var m = confetti[i]; m.position.y -= dt * m.userData.v; m.rotation.x += dt * m.userData.s; m.rotation.y += dt * 2;
          if (m.position.y < -1) { S.scene.remove(m); m.geometry.dispose(); m.material.dispose(); confetti.splice(i, 1); }
        }
      };
      g.onCleanup(function () { HW.mic.stop(); HW.audio.stopTune(); });
      startPresents();
    }
  });

  /* ---------- small icons ---------- */
  function SPIN_ICON() { return '<svg viewBox="0 0 48 48"><path d="M38 24a14 14 0 1 1-6-11.5" fill="none" stroke="#fbf3e2" stroke-width="6" stroke-linecap="round"/><path d="M33 5v9h-9" fill="none" stroke="#fbf3e2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function UP_ICON() { return '<svg viewBox="0 0 48 48"><path d="M24 40V10M12 22 24 9l12 13" fill="none" stroke="#fbf3e2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function NOTE_ICON() { return '<svg viewBox="0 0 48 48"><path d="M19 8v22.5a7 7 0 1 0 4 6.3V17l14-4v12.5a7 7 0 1 0 4 6.3V3z" fill="#fbf3e2"/></svg>'; }
  function STILL_ICON() { return '<svg viewBox="0 0 48 48"><rect x="12" y="10" width="8" height="28" rx="3" fill="#fbf3e2"/><rect x="28" y="10" width="8" height="28" rx="3" fill="#fbf3e2"/></svg>'; }
  function MIC_ICON() { return '<svg viewBox="0 0 48 48"><rect x="17" y="5" width="14" height="24" rx="7" fill="#fbf3e2"/><path d="M11 22a13 13 0 0 0 26 0M24 35v8M16 43h16" fill="none" stroke="#fbf3e2" stroke-width="4" stroke-linecap="round"/></svg>'; }
})();
