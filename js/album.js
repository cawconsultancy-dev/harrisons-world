/* Harrison's World: the photos and recorded words a grown-up adds. Everything stays in this tablet's own storage (IndexedDB).
   Nothing is ever sent anywhere. Each one is { id, kind: "face" | "word", name, photo (a small picture), audio (a recording, or null) }. */
(function () {
  "use strict";
  var HW = window.HW, DB = "hw-album", all = [], opened = null, MAX = { face: 8, word: 6 };
  function db() {
    if (!opened) opened = new Promise(function (res, rej) {
      var q; try { q = indexedDB.open(DB, 1); } catch (e) { rej(e); return; }
      q.onupgradeneeded = function () { q.result.createObjectStore("items", { keyPath: "id" }); };
      q.onsuccess = function () { res(q.result); }; q.onerror = q.onblocked = function () { rej(q.error || new Error("blocked")); };
    }).catch(function (e) { opened = null; throw e; });
    return opened;
  }
  function run(mode, fn) { return db().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction("items", mode), r = fn(t.objectStore("items")); t.oncomplete = function () { res(r && r.result); }; t.onerror = t.onabort = function () { rej(t.error || new Error("not saved")); }; }); }); }
  function load() { return run("readonly", function (s) { return s.getAll(); }).then(function (l) { all = (l || []).sort(function (a, b) { return a.id - b.id; }); return all; }).catch(function () { return all; }); }
  HW.album = {
    max: MAX, ready: null,
    list: function (kind) { return all.filter(function (x) { return x.kind === kind; }); },
    get: function (id) { return all.filter(function (x) { return x.id === id; })[0] || null; },
    save: function (it) { if (!it.id) it.id = Date.now(); return run("readwrite", function (s) { return s.put(it); }).then(load).then(function () { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {} return it; }); },
    /* true when a name has no recording, so the tablet's own voice will be needed */
    needsVoice: function () { return all.some(function (x) { return !x.audio; }); },
    remove: function (id) { return run("readwrite", function (s) { return s.delete(id); }).then(load); },
    /* the grown-up's own recording if there is one, or the tablet's voice reading the name */
    say: function (it) { return it.audio ? HW.audio.playRecording(it.audio).then(function (ok) { return ok ? true : HW.audio.sayText(it.name); }) : HW.audio.sayText(it.name); },
    /* a photo file, cut to a square round the point that was tapped, and made small */
    square: function (img, cx, cy, zoom) {
      var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, side = Math.min(w, h) / zoom, c = document.createElement("canvas"); c.width = c.height = 600;
      var x = Math.max(0, Math.min(w - side, cx * w - side / 2)), y = Math.max(0, Math.min(h - side, cy * h - side / 2)); c.getContext("2d").drawImage(img, x, y, side, side, 0, 0, 600, 600); return c.toDataURL("image/jpeg", 0.86);
    }
  };
  HW.album.ready = load();
})();
