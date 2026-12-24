/* Harrison's World: start screen, home screen, game screen and the grown-ups area. */
(function () {
  "use strict";
  var HW = window.HW, A = HW.art, app = document.getElementById("app");
  var current = null, kit = null, inGame = false, pushedGame = false, currentDef = null;

  var WORLDS = [
    { id: "all", key: "w_all", label: "All games", icon: function () { return HW.img("sparkles"); } },
    { id: "new", key: "w_new", label: "New", icon: function () { return HW.svgEl(A.star("#ffd86b")); } },
    { id: "birthday", key: "w_birthday", label: "Birthday Boy", icon: function () { return HW.img("cake"); } },
    { id: "planets", key: "w_planets", label: "Planets", icon: function () { return HW.svgEl(A.planet("saturn")); } },
    { id: "fruitveg", key: "w_fruitveg", label: "Fruit and veg", icon: function () { return HW.img("apple"); } },
    { id: "cars", key: "w_cars", label: "Cars", icon: function () { return HW.svgEl(A.car(A.COLOURS.red)); } },
    { id: "sea", key: "w_sea", label: "Sea", icon: function () { return HW.svgEl(A.clownfish()); } },
    { id: "farm", key: "w_farm", label: "Farm", icon: function () { return HW.img("cow"); } },
    { id: "talk", key: "w_talk", label: "Talking", icon: function () { return HW.img("hands"); } },
    { id: "shapes", key: "w_shapes", label: "Shapes", icon: function () { return HW.svgEl(A.shape2("heart", "#fff")); } },
    { id: "numbers", key: "w_numbers", label: "Numbers", icon: function () { return HW.svgEl(A.wordIcon("123")); } },
    { id: "letters", key: "w_letters", label: "Letters", icon: function () { return HW.svgEl(A.wordIcon("abc")); } },
    { id: "weather", key: "w_weather", label: "Weather", icon: function () { return HW.img("rainbow"); } },
    { id: "art", key: "w_art", label: "Art time", icon: function () { return HW.img("palette"); } },
    { id: "music", key: "w_music", label: "Music", icon: function () { return HW.img("note"); } },
    { id: "calm", key: "w_calm", label: "Calm", icon: function () { return HW.svgEl(A.sleepyMoon()); } },
    { id: "dinner", key: "w_dinner", label: "Dinner time", icon: function () { return HW.img("plate"); } }
  ];
  var worldFilter = "all";

  function visibleGames() { return HW.games.filter(function (g) { return HW.settings.hidden.indexOf(g.id) < 0; }); }
  function todayGame() {
    /* the word boards and family photos are always one tap away, so they are never the game of the day */
    var vis = visibleGames().filter(function (g) { return !g.tool || HW.settings.today === g.id; }); if (!vis.length) return null;
    if (HW.settings.today !== "auto" && HW.gameById[HW.settings.today] && vis.indexOf(HW.gameById[HW.settings.today]) >= 0) return HW.gameById[HW.settings.today];
    /* while there are a few new games, the big game on the home screen is one of those */
    var fresh = vis.filter(function (g) { return g.isNew; }); if (fresh.length > 2) vis = fresh;
    var d = new Date(), day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    return vis[day % vis.length];
  }

  var endRec = null; /* stops a recording if the page is left half way through one */
  function clear() {
    if (endRec) { endRec(); endRec = null; }
    if (kit) { kit.stop(); kit = null; }
    app.innerHTML = "";
  }

  /* ---------- gentle finish: a grown-up can choose how long he plays. Five stars go out one at a time,
     there is a spoken warning near the end, and then the sleepy moon says goodbye. Off unless switched on. ---------- */
  var played = 0, warned = 0, lastTick = 0;
  function finishStars() {
    var w = HW.el("div", "finish-stars"); w.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 5; i++) w.appendChild(HW.svgEl(A.star("#ffd86b")));
    paintStars(w);
    return w;
  }
  function paintStars(one) {
    var total = HW.settings.finishAfter * 60, left = total ? Math.ceil(5 * (1 - played / total)) : 0;
    (one ? [one] : Array.prototype.slice.call(document.querySelectorAll(".finish-stars"))).forEach(function (w) { w.style.display = total ? "" : "none"; for (var i = 0; i < 5; i++) w.children[i].classList.toggle("out", i >= left); });
  }
  function newSession() { played = 0; warned = 0; lastTick = Date.now(); paintStars(); }
  setInterval(function () {
    var now = Date.now(), dt = Math.min(6, (now - lastTick) / 1000); lastTick = now;
    var total = HW.settings.finishAfter * 60; if (!total || document.hidden || !HW.audio.isStarted() || (current !== "game" && current !== "home")) return;
    played += dt; paintStars();
    /* never cuts off a video he is making or a grown-up is about to save */
    if (kit && kit.keepOpen && kit.keepOpen()) return;
    if (!warned && played >= total - 60 && !HW.audio.isSpeaking()) { warned = played; HW.audio.say("nearly"); return; }
    /* he always gets his minute after the warning, even when a video made it late */
    if (warned && played >= Math.max(total, warned + 55) && (!HW.audio.isSpeaking() || played > warned + 70)) renderFinish();
  }, 1000);
  function renderFinish() {
    clear(); current = "finish"; inGame = false; currentDef = null;
    if (pushedGame) { pushedGame = false; try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
    var s = (backdrop(), HW.el("div", "screen finish home fade-in", app)), top = HW.el("div", "header", s); HW.el("div", "title", top); top.appendChild(grownUpButton());
    var m = HW.el("button", "finish-moon breathe", s); m.setAttribute("aria-label", "Sleepy moon"); m.appendChild(HW.svgEl(A.sleepyMoon()));
    HW.el("div", "finish-text", s).textContent = "All done!";
    HW.onTap(m, function () { HW.audio.sfx("note", HW.randInt(2, 6)); HW.audio.say("nightnight"); }, 900);
    HW.audio.say("alldone").then(function () { setTimeout(function () { if (current === "finish") HW.audio.say("byebye"); }, 700); });
  }

  function backdrop() { var b = HW.el("div", "home-back", app); if (HW.paintScene) HW.paintScene("home", b, b); }

  /* ---------- the hero planet circle ---------- */
  function heroOrbit(badgeEl) {
    var orbit = HW.el("div", "orbit");
    HW.el("div", "orbit-ring", orbit);
    var dw = HW.el("div", "orbit-dot-wrap", orbit);
    var comet = HW.el("div", "orbit-comet", dw); comet.appendChild(HW.svgEl(A.comet()));
    var circ = HW.el("div", "hero-circle", orbit);
    var d = new Date(), P = ["earth", "saturn", "jupiter", "mars", "neptune", "moon"]; circ.appendChild(HW.svgEl(A.planet(P[(d.getDate() + d.getMonth()) % P.length])));
    if (badgeEl) { var b = HW.el("div", "hero-badge", orbit); b.appendChild(badgeEl); }
    return orbit;
  }

  function musicButton(cls) {
    var b = HW.el("button", "round-btn music-btn " + (cls || ""));
    function paint() {
      b.innerHTML = HW.settings.music ? HW.icons.music : HW.icons.musicOff;
      b.classList.toggle("off", !HW.settings.music);
      b.setAttribute("aria-label", HW.settings.music ? "Music on. Tap to turn off" : "Music off. Tap to turn on");
    }
    paint();
    HW.onPress(b, function () { HW.settings.music = !HW.settings.music; HW.saveSettings(); HW.audio.applyMusic(); paint(); }, 600);
    return b;
  }

  /* grown-ups button: press and hold for two seconds */
  function grownUpButton() {
    var b = HW.el("button", "pill-btn"); b.setAttribute("aria-label", "Grown-ups: press and hold");
    b.innerHTML = HW.icons.person;
    var ring = HW.el("div", "hold-ring", b);
    ring.innerHTML = '<svg width="100%" height="100%" preserveAspectRatio="none"><rect x="2" y="2" width="calc(100% - 4px)" height="calc(100% - 4px)" rx="32" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>';
    var rect = ring.querySelector("rect"), timer = null, t0 = 0, raf = null;
    function start(e) {
      if (e.cancelable) e.preventDefault();
      t0 = Date.now();
      raf = requestAnimationFrame(tick);
      timer = setTimeout(function () { stop(); HW.go("grownups"); }, 2000);
    }
    function tick() { var p = Math.min(1, (Date.now() - t0) / 2000); rect.setAttribute("stroke-dashoffset", String(100 - p * 100)); raf = requestAnimationFrame(tick); }
    function stop() {
      var held = Date.now() - t0;
      clearTimeout(timer); cancelAnimationFrame(raf); rect.setAttribute("stroke-dashoffset", "100");
      if (t0 && held < 600) showHint("Grown-ups: press and hold");
      t0 = 0;
    }
    b.addEventListener("pointerdown", start);
    b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop);
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    return b;
  }
  function showHint(text) {
    var old = document.querySelector(".hint"); if (old) old.remove();
    var h = HW.el("div", "hint", document.body); h.textContent = text;
    setTimeout(function () { h.remove(); }, 2200);
  }

  function header(withButtons) {
    var h = HW.el("div", "header");
    var badge = HW.el("div", "badge", h); badge.appendChild(HW.svgEl(A.planet("saturn")));
    var t = HW.el("div", "title", h); t.textContent = "Harrison's World";
    if (withButtons) { h.appendChild(finishStars()); h.appendChild(musicButton()); h.appendChild(grownUpButton()); }
    return h;
  }

  function worldClass(id) { return "w-" + id; }

  /* The app opens straight onto the games. Tablets only allow sound after a tap,
     so the music starts with his first tap and the spoken words load then too. */
  var preloaded = false;
  document.addEventListener("pointerup", function () {
    setTimeout(function () {
      if (preloaded || !HW.audio.isStarted()) return;
      preloaded = true;
      HW.audio.preload(WORLDS.map(function (w) { return w.key; }).concat(HW.games.map(function (g) { return "g_" + g.id; })));
    }, 60);
  }, true);

  /* ---------- home screen ---------- */
  function renderHome() {
    if (HW.swapVersion && HW.swapVersion()) return;
    clear(); current = "home";
    var s = (backdrop(), HW.el("div", "screen scroll home fade-in", app));
    s.appendChild(header(true));
    if (HW.settings.hidden.indexOf("mywords") < 0) {
      var wb = HW.el("button", "words-bar", s); wb.setAttribute("aria-label", "My words"); ["more", "help", "stop"].forEach(function (k) { wb.appendChild(HW.img(k)); }); HW.el("span", "", wb).textContent = "My words";
      HW.onPress(wb, function () { startGame(HW.gameById.mywords); }, 1200);
    }
    if (HW.settings.simpleHome) { simpleGrid(HW.el("div", "simple", s)); return; }
    var tg = todayGame();
    if (tg) {
      var hero = HW.el("div", "hero", s);
      var badge = tg.icon();
      hero.appendChild(heroOrbit(badge));
      var ht = HW.el("div", "hero-text", hero);
      HW.el("div", "hero-kicker", ht, "Today's game");
      HW.el("div", "hero-title", ht).textContent = tg.title;
      HW.el("div", "hero-sub", ht).textContent = tg.desc;
      var play = HW.el("button", "play-btn", ht);
      play.innerHTML = '<span class="play-ico">' + HW.icons.play + "</span><span>Play</span>";
      HW.onPress(play, function () { startGame(tg); }, 1200);
    }

    var recent = HW.settings.recent.map(function (id) { return HW.gameById[id]; })
      .filter(function (g) { return g && HW.settings.hidden.indexOf(g.id) < 0; }).slice(0, 4);
    if (recent.length) {
      HW.el("div", "section-title", s).textContent = "Play again";
      var chips = HW.el("div", "chips", s);
      recent.forEach(function (g) {
        var c = HW.el("button", "chip", chips);
        var ic = HW.el("div", "chip-ico " + worldClass(g.world), c); ic.appendChild(shot(g));
        HW.el("span", "", c).textContent = g.title;
        HW.onPress(c, function () { startGame(g); }, 1200);
      });
    }

    HW.el("div", "section-title", s).textContent = "Pick a world";
    var worlds = HW.el("div", "worlds", s);
    var grid = HW.el("div", "grid", s);
    WORLDS.forEach(function (w) {
      var b = HW.el("button", "world" + (w.id === worldFilter ? " on" : ""), worlds);
      var ic = HW.el("div", "world-ico " + worldClass(w.id), b); ic.appendChild(w.icon());
      HW.el("span", "", b).textContent = w.label;
      HW.onPress(b, function () {
        worldFilter = w.id; HW.audio.say(w.key);
        worlds.querySelectorAll(".world").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on"); fillGrid(grid);
      }, 700);
    });
    fillGrid(grid);
  }

  /* a real picture of the game; its icon steps in if the picture is missing */
  function shot(g) {
    var i = document.createElement("img"); i.className = "shot"; i.alt = ""; i.draggable = false; i.loading = "lazy"; i.decoding = "async"; i.src = "img/g/" + g.id + ".webp";
    i.onerror = function () { if (i.parentNode) i.parentNode.replaceChild(g.icon(), i); };
    return i;
  }

  /* the simpler home screen: up to four big pictures that a grown-up picks */
  function simpleGames() {
    var ids = HW.settings.simpleIds.filter(function (id) { return HW.gameById[id]; });
    if (!ids.length) ids = visibleGames().filter(function (g) { return !g.tool; }).slice(0, 4).map(function (g) { return g.id; });
    return ids.slice(0, 4).map(function (id) { return HW.gameById[id]; });
  }
  function simpleGrid(box) {
    var l = simpleGames(); box.classList.add("n" + l.length);
    l.forEach(function (g) {
      var c = HW.el("button", "simple-card lip-" + g.world, box); c.setAttribute("aria-label", g.title); var t = HW.el("div", "card-top " + worldClass(g.world), c); t.appendChild(shot(g)); HW.el("div", "card-title", c).textContent = g.title;
      HW.onPress(c, function () { startGame(g); }, 1200);
    });
  }

  function fillGrid(grid) {
    grid.innerHTML = "";
    var list = visibleGames().filter(function (g) { return worldFilter === "all" || (worldFilter === "new" ? g.isNew : g.worlds.indexOf(worldFilter) >= 0); });
    if (!list.length) { var n = HW.el("div", "empty-note", grid); n.textContent = "No games here yet. A grown-up can show more games in the grown-ups area."; n.style.gridColumn = "1 / -1"; return; }
    list.forEach(function (g) {
      var c = HW.el("button", "card lip-" + g.world, grid);
      c.setAttribute("aria-label", g.title);
      var top = HW.el("div", "card-top " + worldClass(g.world), c); top.appendChild(shot(g));
      HW.el("div", "card-ico " + worldClass(g.world), top).appendChild(g.icon());
      if (g.isNew) HW.el("div", "new-flag", c).textContent = "New";
      var body = HW.el("div", "card-body", c);
      HW.el("div", "card-title", body).textContent = g.title;
      HW.el("div", "card-desc", body).textContent = g.desc;
      HW.onPress(c, function () { startGame(g); }, 1200);
    });
  }

  /* ---------- games ---------- */
  function startGame(def) {
    HW.settings.recent = [def.id].concat(HW.settings.recent.filter(function (x) { return x !== def.id; })).slice(0, 6);
    HW.saveSettings();
    HW.audio.unlock();
    try { history.pushState({ g: def.id }, "", "#play-" + def.id); pushedGame = true; } catch (e) { pushedGame = false; }
    renderGame(def);
  }

  function renderGame(def) {
    clear(); current = "game"; inGame = true; currentDef = def;
    var s = HW.el("div", "screen game-screen fade-in", app);
    var bar = HW.el("div", "topbar", s);
    var home = HW.el("button", "round-btn", bar); home.innerHTML = HW.icons.home; home.setAttribute("aria-label", "All done, go home");
    var title = HW.el("div", "topbar-title", bar);
    HW.el("span", "tb-name", title).textContent = def.title;
    HW.el("span", "tb-word", title);
    bar.appendChild(finishStars());
    bar.appendChild(musicButton());
    var stage = HW.el("div", "stage " + (def.bg || "space"), s);
    HW.fitText(title.firstChild);
    var sc = HW.paintScene && HW.paintScene(def.id, s, stage); if (sc) { s.classList.add("painted", "sc-" + sc); stage.classList.add("on-scene"); if (/^(heavy|blocks|rocket|bubbles|party|readygo)$/.test(def.id)) stage.classList.add("open-top"); }
    HW.audio.preload((def.voice || []).concat(["welldone", "yay", "goodjob", "brilliant", "welldone_h", "alldone"]));
    var intro = HW.audio.say("g_" + def.id);
    HW.onTap(home, function () {
      if (kit) { kit.stop(); kit = null; }
      HW.audio.say("alldone");
      HW.leaveGame();
    }, 1000);
    kit = HW.makeKit(stage, def, intro);
    try { def.start(kit); } catch (e) { console.error(e); }
  }

  HW.leaveGame = function () {
    inGame = false;
    if (pushedGame) { pushedGame = false; try { history.back(); return; } catch (e) {} }
    renderHome();
  };
  /* Sleepy moon's "Bye bye" ends on the games page too */
  HW.goStart = function () { HW.leaveGame(); };

  window.addEventListener("popstate", function () {
    var h = location.hash || "";
    if (h.indexOf("#play-") === 0 && HW.gameById[h.slice(6)] && current !== "game") { pushedGame = true; renderGame(HW.gameById[h.slice(6)]); return; }
    if (current === "game" || current === "grownups") { pushedGame = false; if (current === "grownups") newSession(); renderHome(); }
  });

  /* ---------- grown-ups area ---------- */
  var SHARE_ICON = '<svg viewBox="0 0 48 48"><circle cx="35" cy="11" r="6" fill="none" stroke="#fff" stroke-width="4"/><circle cx="13" cy="24" r="6" fill="none" stroke="#fff" stroke-width="4"/><circle cx="35" cy="37" r="6" fill="none" stroke="#fff" stroke-width="4"/><path d="M18 21l12-7M18 27l12 7" stroke="#fff" stroke-width="4"/></svg>';
  function renderGrownUps(goTo) {
    clear(); current = "grownups";
    var s = HW.el("div", "screen scroll gu fade-in", app);
    var head = HW.el("div", "gu-head", s);
    HW.el("h1", "", head).textContent = "Grown-ups";
    var close = HW.el("button", "gu-close", head); close.textContent = "Back to games";
    HW.onPress(close, function () { newSession(); renderHome(); }, 600);
    var body = HW.el("div", "gu-body", s), cur = body;

    function card(t) { cur = HW.el("div", "gu-card", body); HW.el("h2", "", cur).textContent = t; return cur; }
    function para(t) { var p = HW.el("p", "", cur); p.textContent = t; return p; }
    function list(items) { var ul = HW.el("ul", "", cur); items.forEach(function (t) { HW.el("li", "", ul).textContent = t; }); return ul; }
    function row(label, sub, control) {
      var r = HW.el("div", "gu-row", cur);
      var l = HW.el("div", "", r); HW.el("div", "lbl", l).textContent = label;
      if (sub) HW.el("div", "sub", l).textContent = sub;
      r.appendChild(control); return r;
    }
    function toggle(key, after) {
      var b = HW.el("button", "switch" + (HW.settings[key] ? " on" : ""));
      b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(!!HW.settings[key]));
      HW.onPress(b, function () {
        HW.settings[key] = !HW.settings[key]; HW.saveSettings();
        b.classList.toggle("on", HW.settings[key]); b.setAttribute("aria-checked", String(HW.settings[key]));
        if (after) after();
      }, 300);
      return b;
    }
    function seg(key, options, after, now) {
      var w = HW.el("div", "seg");
      options.forEach(function (o) {
        var b = HW.el("button", (now === undefined ? HW.settings[key] : now) === o[0] ? "on" : "", w); b.textContent = o[1];
        HW.onPress(b, function () {
          HW.settings[key] = o[0]; HW.saveSettings();
          w.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on");
          if (after) after();
        }, 300);
      });
      return w;
    }

    card("Sound");
    row("Music", "Calm music plays on every screen", toggle("music", HW.audio.applyMusic));
    row("Music volume", null, seg("musicVol", [["quiet", "Quiet"], ["medium", "Medium"]], HW.audio.applyMusic));
    row("Spoken words", "A clear voice says each word", toggle("voice"));
    row("Sound effects", "Soft taps, notes, and chimes", toggle("sfx"));

    card("Voice");
    para("One voice says every word, the same way each time. Tap a voice or a speed to hear it. If the change bothers him, Emma is the voice he had before. Each tablet remembers its own choice, so pick the same voice on every tablet he uses.");
    var saved = HW.el("p", "sub", cur);
    function keepVoice() {
      var nm = HW.audio.voices.filter(function (v) { return v[0] === HW.audio.voiceName(); })[0][1];
      if (HW.audio.voiceName() === "tablet") { saved.textContent = "Using this tablet's own voice. If it sounds worse than the others, tap Isabella to go back."; HW.audio.saveVoice(); return; }
      if (HW.audio.voiceName() === HW.audio.voices[0][0]) { saved.textContent = ""; HW.audio.saveVoice(); return; }
      saved.textContent = "Saving " + nm + " for offline play\u2026";
      HW.audio.saveVoice(function (n, all) { saved.textContent = n >= all ? nm + " is saved for offline play." : "Saving " + nm + " for offline play: " + Math.round(n / all * 100) + "%"; })
        .then(function (ok) { if (!ok && saved.isConnected && HW.audio.voices.some(function (v) { return v[1] === nm && v[0] === HW.audio.voiceName(); })) saved.textContent = nm + " needs the internet for now. Open this page again when online to save it."; });
    }
    row("Voice", null, seg("voiceName", HW.audio.voices, function () { HW.audio.unlock(); HW.audio.retryTablet(); HW.audio.say("hello"); keepVoice(); }, HW.audio.voiceName())).classList.add("voice-row");
    row("Speed", "Slower gives him a little more time to listen", seg("voiceSpeed", [["slower", "Slower"], ["normal", "Normal"]], function () { HW.audio.say("hello"); }));
    cur.appendChild(saved);
    if (HW.audio.voices.some(function (v) { return v[0] === "tablet"; })) {
      para("“This tablet” means the voice set in the tablet's own settings. If you've downloaded a better one there, this is how to use it here.");
      para("On an iPad: open Settings, Accessibility, then Spoken Content (Read & Speak on newer iPads), Voices, English. Download a UK voice marked Premium or Enhanced and choose it. Then close this app, open it again, and tap “This tablet”.");
    }
    if (HW.audio.voiceName() !== HW.audio.voices[0][0]) keepVoice();

    card("Games");
    row("Pictures to choose from", "In matching games", seg("choices", [[2, "2"], [3, "3"]]));
    row("Count up to", "In Fish home and Number pictures. Count with me always builds up to ten.", seg("countTo", [[3, "3"], [5, "5"]]));
    row("Movement", "Less movement if he finds it too busy", seg("motion", [["normal", "Normal"], ["reduced", "Less"]]));
    var sel = HW.el("select");
    var o0 = HW.el("option", "", sel); o0.value = "auto"; o0.textContent = "Changes each day";
    HW.games.forEach(function (g) { var o = HW.el("option", "", sel); o.value = g.id; o.textContent = g.title; });
    sel.value = HW.settings.today;
    sel.addEventListener("change", function () { HW.settings.today = sel.value; HW.saveSettings(); });
    row("Today's game", "The big game on the home screen", sel);

    row("Gentle finish", "Five stars go out one by one, then the sleepy moon says all done. It starts again when you press Back to games here, or when the app is closed and opened again.", seg("finishAfter", [[0, "Off"], [10, "10 min"], [20, "20 min"], [30, "30 min"]], newSession)).classList.add("voice-row");

    card("Home screen");
    para("If a whole page of games is too much, show him just a few big pictures and pick them yourself. If every picture is set to None, he sees the first four games.");
    var picks = HW.el("div", "gu-picks");
    row("What he sees", null, seg("simpleHome", [[false, "All games"], [true, "A few pictures"]], function () { if (HW.settings.simpleHome && !HW.settings.simpleIds.length) { HW.settings.simpleIds = simpleGames().map(function (g) { return g.id; }); HW.saveSettings(); } paintPicks(); }));
    cur.appendChild(picks);
    function paintPicks() {
      picks.innerHTML = ""; picks.style.display = HW.settings.simpleHome ? "" : "none";
      for (var i = 0; i < 4; i++) (function (i) {
        var l = HW.el("label", "", picks); HW.el("span", "", l).textContent = "Picture " + (i + 1); var q = HW.el("select", "", l), o = HW.el("option", "", q); o.value = ""; o.textContent = "None";
        HW.games.forEach(function (g) { var p = HW.el("option", "", q); p.value = g.id; p.textContent = g.title; }); q.value = HW.settings.simpleIds[i] || "";
        q.addEventListener("change", function () { var now = [].slice.call(picks.querySelectorAll("select")).map(function (x) { return x.value; }); HW.settings.simpleIds = now.filter(function (v, j) { return v && now.indexOf(v) === j; }); HW.saveSettings(); paintPicks(); });
      })(i);
    }
    paintPicks();

    var fam = card("My family"); fam.id = "gu-family";
    para("Add up to " + HW.album.max.face + " faces for the My family game. Record the name in your own voice if you can. Without a recording, the tablet's own voice reads it. Photos and recordings stay on this tablet and are never sent anywhere, so they need adding on each tablet he uses. Please check that his parents are happy with each photo.");
    albumCard("face");

    card("My words");
    para("Choose which buttons are on his board. Fewer is easier, and each word always stays in the same order. If he sees a speech and language therapist, ask which words and pictures to use. If every word is switched off, the board shows More, Help, Stop, and All done.");
    var wl = HW.el("div", "gu-games", cur);
    HW.BOARD.forEach(function (k) {
      var b = HW.el("button", "gu-game" + (HW.settings.words.indexOf(k) >= 0 ? " on" : ""), wl), gi = HW.el("div", "gi w-word", b); gi.appendChild(HW.img(k === "play" ? "teddy" : k)); HW.el("span", "", b).textContent = HW.word(k).replace(/[.!]+$/, ""); HW.el("span", "tick", b);
      HW.onPress(b, function () { var i = HW.settings.words.indexOf(k); if (i >= 0) HW.settings.words.splice(i, 1); else HW.settings.words.push(k); HW.saveSettings(); b.classList.toggle("on", i < 0); }, 300);
    });
    para("You can also add up to " + HW.album.max.word + " of your own, such as a favourite toy or snack, with a photo and your voice.");
    albumCard("word");

    card("Which games show");
    para("Fewer games means fewer choices for him. Tap a game to show or hide it.");
    var gl = HW.el("div", "gu-games", cur);
    HW.games.forEach(function (g) {
      var b = HW.el("button", "gu-game" + (HW.settings.hidden.indexOf(g.id) < 0 ? " on" : ""), gl);
      var gi = HW.el("div", "gi " + worldClass(g.world), b); gi.appendChild(g.icon());
      HW.el("span", "", b).textContent = g.title; HW.el("span", "tick", b);
      HW.onPress(b, function () {
        var i = HW.settings.hidden.indexOf(g.id);
        if (i >= 0) HW.settings.hidden.splice(i, 1); else HW.settings.hidden.push(g.id);
        HW.saveSettings(); b.classList.toggle("on", i >= 0);
      }, 300);
    });

    card("Playing together");
    list([
      "Use My words all day, not only at play time. Tap a word yourself as you say it, so he sees how it works.",
      "In First, then, press and hold \u201cHold to change\u201d to pick the two pictures, then tap the green tick together when each one is finished.",
      "In My turn, your turn, wait for your turn even when he is quick. If he taps for you, that is fine too.",
      "Sit with him when you can. Say the word with the voice, then pause and give him time to try.",
      "Copy what he does and enjoy it with him. There is no right or wrong way to play.",
      "In Ready, steady, go!, wait after \u201csteady\u201d so he can say \u201cgo\u201d before you tap.",
      "Use More and All done in real life too, at snack time and bath time.",
      "In I want, tap the pictures yourself first so he can see how it works. Give him the real thing too when you can.",
      "In Touch your nose, touch your own nose as well. Copying each other is part of the fun.",
      "If he finds stopping hard, try Gentle finish above. The stars show him the end is coming.",
      "The Dinner time world gathers the calmest games, which need only one finger. Turn off Spoken words for a quieter time.",
      "UK guidance for 2 to 5 year olds is no more than an hour of screen time a day, no screens at mealtimes, and none in the hour before bed.",
      "This is a play app for fun and gentle learning."
    ]);

    card("Share with another family");
    para("Know a child who'd enjoy these? Send them the link. It works on most up-to-date tablets, phones, and computers.");
    var url = location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");
    var sh = HW.el("button", "gu-btn", cur); sh.innerHTML = SHARE_ICON + "<span>Share the games</span>";
    HW.onPress(sh, function () {
      var data = { title: "Harrison's World", text: "Calm, simple games for little ones. Free, with no adverts, and once opened it works offline on most tablets.", url: url };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { showHint("Link copied"); }, function () { showHint("Copy the link below"); });
      } else showHint("Copy the link below");
    }, 800);
    var lk = HW.el("p", "gu-link", cur); lk.textContent = url;

    card("Put it on the home screen");
    var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    if (standalone) para("You're using the installed app. It works offline too.");
    else {
      var ua = navigator.userAgent || "";
      var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      var fire = /Silk|KF[A-Z]{2,4}\b/.test(ua), android = /Android/.test(ua);
      para(ios ? "On this iPad or iPhone: open this page in Safari, tap the Share button, then Add to Home Screen."
        : fire ? "On this Fire tablet: open this page in Silk and bookmark it. Fire tablets may not let it install or work offline."
        : android ? "On this tablet: open this page in Chrome, tap the three-dot menu, then Install app or Add to Home screen."
        : "Open this page on his tablet, then add it to the home screen.");
      if (HW.installPrompt) {
        var ib = HW.el("button", "gu-btn", cur); ib.innerHTML = HW.icons.plus + "<span>Install the app</span>";
        HW.onPress(ib, function () {
          var ev = HW.installPrompt; HW.installPrompt = null; ib.remove();
          ev.prompt(); if (ev.userChoice) ev.userChoice.catch(function () {});
        }, 800);
      }
    }
    list([
      "Open it once with internet so every game saves for offline play.",
      "To keep him in the app, search the tablet's Settings for Guided Access (iPad) or App pinning (Android).",
      "Works best on iPadOS 15 or later, or an up-to-date Android tablet with Chrome.",
      "No sound on an iPhone or older iPad? Check the silent switch and the volume buttons."
    ]);
    var off = HW.el("p", "", cur); off.innerHTML = 'Offline: <span class="status-wait">checking\u2026</span>';
    offlineStatus(off.querySelector("span"));

    card("Privacy");
    para("Harrison's World has no accounts, adverts, cookies, tracking, or links to other websites. The photos and recordings you add for My family and My words are kept in this tablet's own storage. Use Remove next to each one to delete it for certain, because taking the app off some tablets can leave its data behind. The microphone is used only in Planet studio, in Birthday party, and when you record a name or word here, only if the microphone is allowed when the tablet asks, and nothing it hears leaves the tablet. If you choose \u201cThis tablet\u201d as the voice, the words are spoken by the tablet itself, and some tablets use the internet for that. A name or word you add without a recording is always read by the tablet\u2019s own voice, so record your own if you want to be sure it stays on the tablet. Your settings are saved only on this tablet. The website host (GitHub) keeps visitor IP addresses in its own security logs.");

    if (goTo === "family") setTimeout(function () { fam.scrollIntoView(); s.scrollTop -= 90; }, 60);
    card("About");
    var credits = HW.el("p", "", cur);
    credits.textContent = "Version " + HW.version + ". Music is composed by the app as it plays. Isabella, George, and Emma are computer voices (Kokoro, Apache 2.0 licence). " +
      "The 3D-style pictures are Fluent Emoji by Microsoft (MIT licence). The planets are made from maps by Solar System Scope, Oleg Pluton (Venus), licensed under CC BY 4.0, and Ruslan Kabatsayev (the Moon), CC BY-SA 4.0. Font: Fredoka, SIL Open Font Licence. 3D drawing by three.js (MIT licence). The scenes, car, train, station, building blocks, ball run, alien, comet, sea animals, shapes, weather, feelings faces, the child to dress, and colouring pictures are original drawings.";
  }

  /* the photos and recorded words a grown-up adds */
  function albumCard(kind) {
    var box = HW.el("div", "alb", app.querySelector(".gu-body").lastChild), what = kind === "face" ? "a person" : "a word", alive = function () { return box.isConnected; };
    HW.album.ready.then(paint);
    function paint(note) {
      if (!alive()) return; box.innerHTML = ""; var l = HW.album.list(kind);
      l.forEach(function (it) {
        var d = HW.el("div", "alb-item", box), i = HW.el("img", "", d); i.alt = ""; i.src = it.photo; var t = HW.el("div", "alb-t", d); HW.el("b", "", t).textContent = it.name; HW.el("small", "", t).textContent = it.audio ? "Your voice" : "The tablet's voice";
        btn(d, "Play", "", function () { HW.audio.unlock(); if (!HW.settings.voice) { t.lastChild.textContent = "Spoken words are switched off"; return; } HW.album.say(it); }); btn(d, "Change", "", function () { edit(it); });
        var del = btn(d, "Remove", "red", function () { if (del._sure) { HW.album.remove(it.id).then(paint, function () { paint("That could not be removed. Please try again."); }); return; } del._sure = true; del.textContent = "Tap again to remove"; setTimeout(function () { if (del.isConnected) { del._sure = false; del.textContent = "Remove"; } }, 4000); });
      });
      if (l.length < HW.album.max[kind]) btn(box, "Add " + what, "add", function () { edit(null); }); else HW.el("p", "sub", box).textContent = "That's all " + l.length + " places used. Remove one to add another.";
      if (typeof note === "string") HW.el("p", "sub", box).textContent = note;
    }
    function btn(p, text, cls, fn) { var b = HW.el("button", "alb-b " + (cls || ""), p); b.textContent = text; HW.onPress(b, fn, 350); return b; }
    function edit(it) {
      box.innerHTML = ""; var d = HW.el("div", "alb-edit", box), im = null, at = [0.5, 0.42], zoom = 1, photo = it ? it.photo : "", sound = it ? it.audio : null, rec = null, stopAt = null;
      var frame = HW.el("div", "alb-photo", d), side = HW.el("div", "alb-side", d), say = HW.el("p", "sub", side), file = HW.el("input", "", side); file.type = "file"; file.accept = "image/*"; file.setAttribute("aria-label", "Choose a photo");
      var tools = HW.el("div", "alb-row", side), near = btn(tools, "Closer", "", function () { zoom = zoom >= 3 ? 1 : zoom + 0.5; cut(); }); near.style.display = "none";
      var nm = HW.el("input", "alb-name", side); nm.type = "text"; nm.maxLength = 18; nm.placeholder = kind === "face" ? "Name, such as Mummy" : "Word, such as Biscuit"; nm.autocomplete = "off"; nm.value = it ? it.name : "";
      var rr = HW.el("div", "alb-row", side), rb = btn(rr, sound ? "Record again" : "Record the name", "rec", record), pb = btn(rr, "Play it", "", function () { HW.audio.unlock(); if (!HW.settings.voice) { tell("Spoken words are switched off, near the top of this page, so nothing will play."); return; } if (sound) HW.audio.playRecording(sound).then(function (ok) { if (!ok) tell("That recording was silent. Try again a little closer."); }); }), xb = btn(rr, "No recording", "", function () { sound = null; showSound(); });
      var end = HW.el("div", "alb-row", side); btn(end, "Save", "add", keep); btn(end, "Cancel", "", function () { stopRec(); paint(); });
      function tell(t) { say.textContent = t; }
      function showSound() { rb.textContent = sound ? "Record again" : "Record the name"; pb.style.display = xb.style.display = sound ? "" : "none"; }
      function show() { frame.innerHTML = ""; if (photo) { var i = HW.el("img", "", frame); i.alt = ""; i.src = photo; } else HW.el("span", "", frame).textContent = "Photo"; }
      function cut() { if (!im) return; photo = HW.album.square(im, at[0], at[1], zoom); show(); }
      file.addEventListener("change", function () {
        var f = file.files && file.files[0]; if (!f) return; tell("Opening the photo\u2026"); var rd = new FileReader();
        rd.onerror = function () { tell("That photo could not be opened. Please try another."); };
        rd.onload = function () { var i = new Image(); i.onerror = rd.onerror; i.onload = function () { if (!alive()) return; im = i; at = [0.5, 0.42]; zoom = 1; cut(); near.style.display = ""; tell("Tap the face to centre it. Closer zooms in."); }; i.src = rd.result; }; rd.readAsDataURL(f);
      });
      frame.addEventListener("click", function (e) {
        if (!im) { file.click(); return; } var r = frame.getBoundingClientRect(), w = im.naturalWidth, h = im.naturalHeight, s = Math.min(w, h) / zoom, x = Math.max(0, Math.min(w - s, at[0] * w - s / 2)), y = Math.max(0, Math.min(h - s, at[1] * h - s / 2));
        at = [(x + (e.clientX - r.left) / r.width * s) / w, (y + (e.clientY - r.top) / r.height * s) / h]; cut();
      });
      function stopRec() { clearTimeout(stopAt); if (rec) { var q = rec; rec = null; try { q.stop(); } catch (e) {} } HW.mic.stop(); rb.classList.remove("on"); }
      endRec = function () { stopRec(); };
      function record() {
        if (rec) { var q = rec; clearTimeout(stopAt); try { q.stop(); } catch (e) {} return; }
        if (!window.MediaRecorder) { tell("This tablet can't record here. Its own voice will read the name."); return; }
        HW.audio.unlock(); HW.audio.stopVoice(); tell("Asking for the microphone\u2026");
        HW.mic.start().then(function (ok) {
          if (!alive() || !d.isConnected) { HW.mic.stop(); return; } if (!ok) { tell("The microphone is not allowed. You can turn it on in the tablet's settings, or leave it and the tablet's voice will read the name."); return; }
          var bits = [], r; try { r = new MediaRecorder(HW.mic.stream()); } catch (e) { HW.mic.stop(); tell("This tablet can't record here. Its own voice will read the name."); return; }
          rec = r; r.ondataavailable = function (e) { if (e.data && e.data.size) bits.push(e.data); };
          r.onstop = function () { var mine = rec === r; rec = null; HW.mic.stop(); rb.classList.remove("on"); if (!mine) return; new Blob(bits, { type: r.mimeType }).arrayBuffer().then(function (b) { if (b.byteLength < 200) { tell("Nothing was recorded. Please try again."); return; } sound = b; showSound(); tell("Recorded. Tap Play it to hear it."); }); };
          r.start(); rb.textContent = "Stop"; rb.classList.add("on"); tell("Say it now, then tap Stop."); stopAt = setTimeout(function () { if (rec === r) { try { r.stop(); } catch (e) {} } }, 5000);
        });
      }
      function keep() {
        var n = nm.value.trim(); if (rec) { tell("Tap Stop first."); return; } if (!photo) { tell("Choose a photo first."); return; } if (!n) { tell("Type the name first."); nm.focus(); return; }
        HW.album.save({ id: it ? it.id : 0, kind: kind, name: n, photo: photo, audio: sound }).then(function () { paint(n + " is saved on this tablet."); }, function () { tell("There was no room to save that. Remove one, or free up some space on the tablet."); });
      }
      show(); showSound(); tell(it ? "Tap Choose file for a new photo, or change the name or recording." : "Choose a photo, or take one now.");
    }
  }

  function offlineStatus(el) {
    if (!("serviceWorker" in navigator) || !window.caches) { el.className = "status-wait"; el.textContent = "this browser cannot save it for offline use."; return; }
    caches.keys().then(function (keys) {
      var k = keys.filter(function (x) { return x.indexOf("hw-") === 0; }).pop();
      if (!k) { el.className = "status-wait"; el.textContent = "not saved yet. Open it once with internet."; return; }
      return caches.open(k).then(function (c) { return c.keys(); }).then(function (reqs) {
        var need = (window.HW_PRECACHE_COUNT || 0);
        if (need && reqs.length >= need) { el.className = "status-ok"; el.textContent = "ready. Every game works without internet."; }
        else { el.className = "status-wait"; el.textContent = "saving (" + reqs.length + " of " + (need || "?") + " files)."; }
      });
    }).catch(function () { el.textContent = "unknown."; });
  }

  /* if the tablet is turned round mid-game, start that game again so it fits the new shape
     (small height changes from the browser's address bar are ignored) */
  var lastW = window.innerWidth, lastH = window.innerHeight, resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var turned = (window.innerWidth < window.innerHeight) !== (lastW < lastH);
      var big = Math.abs(window.innerWidth - lastW) > 80 || Math.abs(window.innerHeight - lastH) > 160;
      lastW = window.innerWidth; lastH = window.innerHeight;
      var hb = app.querySelector(".home-back"); if (hb && (turned || big)) { hb.innerHTML = ""; HW.paintScene("home", hb, hb); }
      if (current !== "game" || !currentDef || !(turned || big)) return;
      if (currentDef.keepOnResize && kit) { var st = app.querySelector(".stage"), old = app.querySelector(".scene"); if (old) { old.remove(); HW.paintScene(currentDef.id, st.parentNode, st); st.dispatchEvent(new Event("hw-scene")); } kit.resizers.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); }
      else renderGame(currentDef);
    }, 450);
  });

  HW.startGameById = function (id) { if (HW.gameById[id]) startGame(HW.gameById[id]); };
  HW.go = function (screen, part) {
    if (screen === "home") { if (inGame && pushedGame) { HW.leaveGame(); return; } renderHome(); }
    else if (screen === "grownups") { inGame = false; if (pushedGame) { pushedGame = false; try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} } renderGrownUps(part); }
    else renderHome();
  };

  /* ---------- boot ---------- */
  /* keep the browser's own install banner away from small fingers; the grown-ups area offers it instead */
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); HW.installPrompt = e; });
  HW.saveSettings();
  if (location.hash) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
  /* On an iPhone with the app on the Home Screen, the page is measured short by the height of the status bar, which
     leaves an empty strip at the bottom. When that happens the app is given the full height of the screen. */
  function fullHeight() {
    var root = document.getElementById("app"), w = window.innerWidth, sw = window.screen.width, sh = window.screen.height, up = w < window.innerHeight;
    var fw = up ? Math.min(sw, sh) : Math.max(sw, sh), fh = up ? Math.max(sw, sh) : Math.min(sw, sh), gap = fh - window.innerHeight;
    var t = document.createElement("div"); t.style.cssText = "position:fixed;top:0;width:0;height:env(safe-area-inset-top,0px)"; document.body.appendChild(t); var top = t.offsetHeight; t.remove();
    root.style.height = window.navigator.standalone === true && w === fw && top > 0 && gap > 0 && gap <= top + 2 ? fh + "px" : "";
  }
  fullHeight(); window.addEventListener("resize", fullHeight); window.addEventListener("orientationchange", function () { setTimeout(fullHeight, 400); });

  renderHome();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      var had = !!navigator.serviceWorker.controller, ready = false, swapped = false;
      /* a new version has been saved: change over on the home screen only, never in the middle of a game */
      HW.swapVersion = function () { if (!ready || swapped) return false; swapped = true; location.reload(); return true; };
      navigator.serviceWorker.addEventListener("controllerchange", function () { if (!had) { had = true; return; } ready = true; if (current === "home") HW.swapVersion(); });
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) {
        /* an app left open looks for a new version when it is picked up again */
        var seen = Date.now(); document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - seen > 600000) { seen = Date.now(); reg.update().catch(function () {}); } });
        fetch("precache-count.json").then(function (r) { return r.json(); }).then(function (j) { window.HW_PRECACHE_COUNT = j.count; }).catch(function () {});
        /* top up a picked voice with any new words */
        setTimeout(function () { HW.audio.saveVoice().catch(function () {}); }, 9000);
      }).catch(function () {});
    });
  }
})();
