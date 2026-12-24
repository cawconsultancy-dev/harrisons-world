/* Harrison's World: drawings for games 51 to 56. All original, except the farm animals, drink and hands, which are Fluent Emoji files. */
(function () {
  "use strict";
  var HW = window.HW, A = HW.art, INK = "#2b3157", n = 0;
  function svg(box, body, defs) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + box + '">' + (defs ? "<defs>" + defs + "</defs>" : "") + body + "</svg>"; }
  function grad(id, a, b, c) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>'; }
  function wheel(x, y, r) {
    return '<g class="tw" style="transform-origin:' + x + "px " + y + 'px"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#39426b"/><circle cx="' + x + '" cy="' + y + '" r="' + r * 0.62 + '" fill="#c9d1e6"/>' +
      '<path d="M' + x + " " + (y - r * 0.6) + "V" + (y + r * 0.6) + "M" + (x - r * 0.6) + " " + y + "H" + (x + r * 0.6) + '" stroke="#39426b" stroke-width="' + r * 0.16 + '"/><circle cx="' + x + '" cy="' + y + '" r="' + r * 0.2 + '" fill="#39426b"/></g>';
  }

  /* ---------- the train: engine 200 by 150, wagon 150 by 150, wheels sit on the same line ---------- */
  A.TRAIN_COLOURS = [["#f0776b", "#e2574c", "#b93f36"], ["#6b9cec", "#3f7fdc", "#2c60ad"], ["#74c987", "#4caf62", "#378349"], ["#a97fdb", "#8e5cc7", "#6b439b"]];
  A.engine = function (k) {
    var c = A.TRAIN_COLOURS[k % 4], g = "tr" + (++n);
    return svg("0 0 200 150",
      '<path d="M134 44V14h-8V4h38v10h-8v30z" fill="#39426b"/><path d="M12 24h74v12H12z" fill="#39426b" transform="translate(-4 0)"/>' +
      '<rect x="14" y="34" width="66" height="82" rx="8" fill="url(#' + g + ')"/><rect x="26" y="46" width="42" height="32" rx="7" fill="#d9f0fb"/>' +
      '<rect x="76" y="50" width="108" height="66" rx="30" fill="url(#' + g + ')"/><rect x="76" y="50" width="40" height="66" fill="url(#' + g + ')"/>' +
      '<path d="M104 51v64M150 51v64" stroke="#f6c84c" stroke-width="7"/><path d="M92 50c0-14 22-14 22 0z" fill="#f6c84c"/>' +
      '<circle cx="168" cy="74" r="4.5" fill="' + INK + '"/><circle cx="184" cy="74" r="4" fill="' + INK + '"/><path d="M168 90q9 9 17 0" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M8 112h176l12 18H8z" fill="#39426b"/><path d="M0 118h10" stroke="#39426b" stroke-width="7" stroke-linecap="round"/>' +
      wheel(44, 126, 22) + wheel(104, 130, 18) + wheel(150, 130, 18), grad(g, c[0], c[1], c[2]));
  };
  A.wagon = function (k) {
    var c = A.TRAIN_COLOURS[k % 4], g = "tw" + (++n);
    return svg("0 0 150 150",
      '<path d="M0 118h10M140 118h10" stroke="#39426b" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M10 74h130l-8 40H18z" fill="url(#' + g + ')"/><rect x="5" y="68" width="140" height="13" rx="6.5" fill="' + c[2] + '"/><path d="M50 82l2 30M100 82l-2 30" stroke="' + c[2] + '" stroke-width="4" opacity=".6"/>' +
      '<rect x="14" y="110" width="122" height="11" rx="5" fill="#39426b"/>' + wheel(42, 131, 17) + wheel(108, 131, 17), grad(g, c[0], c[1], c[2]));
  };
  A.trackPiece = function () {
    var s = "";
    for (var i = 0; i < 5; i++) s += '<rect x="' + (8 + i * 38) + '" y="14" width="18" height="26" rx="5" fill="#a9784c"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 46" preserveAspectRatio="none">' + s + '<rect x="0" y="6" width="190" height="9" fill="#8b94ad"/><rect x="0" y="6" width="190" height="3" fill="#c3cadc"/></svg>';
  };
  A.station = function () {
    return svg("0 0 220 200",
      '<path d="M10 74 110 18l100 56z" fill="#c9574c"/><path d="M10 74h200v10H10z" fill="#a8443a"/><rect x="28" y="84" width="164" height="92" fill="#f8e7c4"/>' +
      '<path d="M88 176v-42a22 22 0 0 1 44 0v42z" fill="#7f5a3a"/><rect x="42" y="102" width="32" height="34" rx="6" fill="#a9dcf0" stroke="#fff" stroke-width="5"/><rect x="146" y="102" width="32" height="34" rx="6" fill="#a9dcf0" stroke="#fff" stroke-width="5"/>' +
      '<circle cx="110" cy="54" r="15" fill="#fff" stroke="' + INK + '" stroke-width="4"/><path d="M110 45v9l7 4" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
      '<rect x="0" y="174" width="220" height="24" rx="6" fill="#c7bba9"/><rect x="0" y="174" width="220" height="7" fill="#efe7da"/>');
  };
  A.puff = function () { return svg("0 0 60 60", '<circle cx="22" cy="34" r="16" fill="#fff"/><circle cx="38" cy="30" r="18" fill="#fff"/><circle cx="30" cy="20" r="14" fill="#fff"/>'); };

  /* ---------- chunky building blocks, 100 by 100 ---------- */
  A.SPACE_BLOCKS = ["red", "yellow", "blue", "window", "nose"];
  A.spaceBlock = function (kind) {
    var g = "sb" + (++n), c = { red: ["#f28a7f", "#e2574c", "#bd4137"], yellow: ["#ffe08a", "#f2c53d", "#cf9f1f"], blue: ["#7fb0f3", "#3f7fdc", "#2c60ad"], window: ["#ffffff", "#e9edf8", "#c3cbe2"], nose: ["#c79bea", "#8e5cc7", "#6b439b"] }[kind];
    if (kind === "nose") return svg("0 0 100 100", '<path d="M50 4c26 22 42 54 44 92H6C8 58 24 26 50 4z" fill="url(#' + g + ')"/><path d="M34 40c-8 14-12 30-13 46" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45" fill="none"/><circle cx="50" cy="8" r="7" fill="#f6c84c"/>', grad(g, c[0], c[1], c[2]));
    return svg("0 0 100 100", '<rect x="2" y="2" width="96" height="96" rx="15" fill="url(#' + g + ')"/><rect x="10" y="9" width="80" height="13" rx="6.5" fill="#fff" opacity=".4"/>' +
      (kind === "window" ? '<circle cx="50" cy="56" r="29" fill="#6fb6e6"/><circle cx="50" cy="56" r="29" fill="none" stroke="#8b94ad" stroke-width="7"/><path d="M34 50a18 18 0 0 1 14-12" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>'
        : '<circle cx="17" cy="83" r="5" fill="' + c[2] + '"/><circle cx="83" cy="83" r="5" fill="' + c[2] + '"/>'), grad(g, c[0], c[1], c[2]));
  };
  A.flame = function () { return svg("0 0 100 130", '<path d="M8 0h84c4 50-20 78-42 126C28 78 4 50 8 0z" fill="#ff9a3c"/><path d="M28 0h44c2 32-10 52-22 82C38 52 26 32 28 0z" fill="#ffe28a"/>'); };
  A.moonGround = function () {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 42C160 8 300 22 470 26s350-26 530 14v160H0z" fill="#b9bcc9"/><path d="M0 74c200-26 420 2 1000-12v138H0z" fill="#a5a8b8"/>' +
      '<g fill="#8f92a4"><ellipse cx="120" cy="110" rx="60" ry="13"/><ellipse cx="760" cy="96" rx="74" ry="14"/><ellipse cx="430" cy="150" rx="90" ry="15"/><ellipse cx="930" cy="160" rx="54" ry="11"/></g></svg>';
  };
  A.sponge = function () { return svg("0 0 100 100", '<path d="M22 58 58 20a10 10 0 0 1 14 0l12 12a10 10 0 0 1 0 14L48 84H36L20 70a9 9 0 0 1 2-12z" fill="#f3a5b5"/><path d="M22 58 40 40l26 26-18 18H36L20 70a9 9 0 0 1 2-12z" fill="#fff"/><path d="M30 90h52" stroke="' + "#c9d1e6" + '" stroke-width="6" stroke-linecap="round"/>'); };

  /* ---------- ball run ---------- */
  A.bell = function () { var g = "be" + (++n); return svg("0 0 100 100", '<path d="M50 8a8 8 0 0 1 8 8v3c16 4 24 18 24 34v16l9 12H9l9-12V53c0-16 8-30 24-34v-3a8 8 0 0 1 8-8z" fill="url(#' + g + ')"/><circle cx="50" cy="88" r="9" fill="#b98a22"/><path d="M34 34c-5 6-7 13-7 22" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55" fill="none"/>', grad(g, "#ffe08a", "#f2c53d", "#d19f22")); };
  A.beachBall = function () {
    return svg("0 0 100 100", '<circle cx="50" cy="50" r="46" fill="#fff"/><path d="M50 50 50 4a46 46 0 0 1 40 23z" fill="#e2574c"/><path d="M50 50 90 73a46 46 0 0 1-40 23z" fill="#3f7fdc"/><path d="M50 50 10 73a46 46 0 0 1 0-46z" fill="#f2c53d"/><circle cx="50" cy="50" r="45" fill="none" stroke="#8fa0c4" stroke-width="4"/><circle cx="50" cy="50" r="9" fill="#fff" stroke="#c9d3e8" stroke-width="2"/><path d="M24 30a34 34 0 0 1 16-13" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7" fill="none"/>');
  };

  /* ---------- the child for Touch your nose: a big clear face, ears, hands and feet. 240 by 330 ---------- */
  A.child = function () {
    var s = "#e9b48a", d = "#d3976a", h = "#6b4a2b";
    return svg("0 0 240 330",
      '<g data-p="feet"><path d="M92 300c-22 0-36 8-36 20h48v-20z" fill="#e2574c"/><path d="M148 300c22 0 36 8 36 20h-48v-20z" fill="#e2574c"/></g>' +
      '<rect x="80" y="258" width="32" height="48" rx="8" fill="#4d6fb3"/><rect x="128" y="258" width="32" height="48" rx="8" fill="#4d6fb3"/><path d="M76 236h88v34H76z" fill="#4d6fb3"/>' +
      '<path d="M82 180C56 186 42 204 34 226" stroke="#f2c53d" stroke-width="26" stroke-linecap="round" fill="none"/><path d="M158 180c26 6 40 24 48 46" stroke="#f2c53d" stroke-width="26" stroke-linecap="round" fill="none"/>' +
      '<g data-p="hands"><circle cx="28" cy="240" r="17" fill="' + s + '"/><circle cx="212" cy="240" r="17" fill="' + s + '"/><path d="M20 246v14M29 248v14M38 246v12M202 246v12M211 248v14M220 246v14" stroke="' + s + '" stroke-width="8" stroke-linecap="round"/></g>' +
      '<g data-p="tummy"><rect x="72" y="170" width="96" height="80" rx="30" fill="#f2c53d"/><path d="M120 196l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#fff" opacity=".85"/></g>' +
      '<g data-p="ears"><circle cx="46" cy="100" r="17" fill="' + s + '"/><circle cx="194" cy="100" r="17" fill="' + s + '"/><circle cx="46" cy="100" r="8" fill="' + d + '"/><circle cx="194" cy="100" r="8" fill="' + d + '"/></g>' +
      '<rect x="104" y="156" width="32" height="24" fill="' + d + '"/><circle cx="120" cy="96" r="74" fill="' + s + '"/>' +
      '<g data-p="hair"><path d="M44 92C38 40 76 12 120 12s82 28 76 80c-12-26-22-38-34-42-26 12-66 12-84 2-14 8-26 22-34 40z" fill="' + h + '"/></g>' +
      '<g data-p="eyes"><circle cx="92" cy="92" r="14" fill="#fff"/><circle cx="148" cy="92" r="14" fill="#fff"/><circle cx="93" cy="93" r="8" fill="' + INK + '"/><circle cx="147" cy="93" r="8" fill="' + INK + '"/><circle cx="96" cy="90" r="2.6" fill="#fff"/><circle cx="150" cy="90" r="2.6" fill="#fff"/></g>' +
      '<g data-p="nose"><path d="M120 98c-9 12-11 20 0 21s11-9 0-21z" fill="' + d + '"/></g><ellipse cx="74" cy="120" rx="12" ry="8" fill="#f08f86" opacity=".45"/><ellipse cx="166" cy="120" rx="12" ry="8" fill="#f08f86" opacity=".45"/>' +
      '<g data-p="mouth"><path d="M96 132q24 24 48 0z" fill="#8c3444"/><path d="M96 132q24 24 48 0" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>');
  };
  /* two farm animals drawn for the app, so the sheep has a woolly coat and the hen shows her whole body */
  A.sheep = function () {
    return svg("0 0 200 180", '<path d="M70 128v34M96 132v32M124 132v32M148 126v36" stroke="#3f4566" stroke-width="13" stroke-linecap="round"/>' +
      '<g fill="#fff"><circle cx="70" cy="96" r="30"/><circle cx="76" cy="66" r="28"/><circle cx="108" cy="54" r="30"/><circle cx="142" cy="64" r="28"/><circle cx="156" cy="94" r="29"/><circle cx="136" cy="118" r="28"/><circle cx="98" cy="120" r="30"/><circle cx="112" cy="90" r="42"/></g>' +
      '<g stroke="#d9dfee" stroke-width="6" stroke-linecap="round" fill="none"><path d="M96 78q9-10 18 0M124 96q9-10 18 0M92 108q9-10 18 0"/></g><circle cx="178" cy="82" r="13" fill="#fff"/>' +
      '<ellipse cx="44" cy="80" rx="27" ry="33" fill="#4b5275"/><ellipse cx="74" cy="66" rx="15" ry="8" fill="#4b5275" transform="rotate(18 74 66)"/><ellipse cx="15" cy="66" rx="13" ry="8" fill="#4b5275" transform="rotate(-18 15 66)"/>' +
      '<g fill="#fff"><circle cx="34" cy="50" r="12"/><circle cx="50" cy="44" r="14"/><circle cx="64" cy="52" r="12"/></g><circle cx="35" cy="78" r="6.5" fill="#fff"/><circle cx="56" cy="78" r="6.5" fill="#fff"/><circle cx="35" cy="79" r="3.4" fill="#1d2340"/><circle cx="56" cy="79" r="3.4" fill="#1d2340"/><path d="M38 98q7 7 14 0" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>');
  };
  A.chicken = function () {
    return svg("0 0 200 180", '<path d="M92 142v24M116 142v24M80 168h24M104 168h26" stroke="#ef9a35" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M150 104c30-10 40-34 34-58-14 4-20 10-24 20-2-10-8-16-16-20 0 20-4 34-14 46z" fill="#a8552f"/><path d="M48 60c2-26 40-34 52-8 10 22 26 26 54 28 22 40-10 70-52 70-40 0-58-40-54-90z" fill="#c96f3f"/>' +
      '<path d="M88 100c16-10 40-8 56 4-8 22-40 28-56-4z" fill="#a8552f"/><path d="M50 36c-6-14 8-22 14-12 2-14 18-14 18 0 10-6 18 6 8 14z" fill="#e2574c"/><path d="M48 62 22 70l26 12z" fill="#f6b23c"/><path d="M50 84c-8 6-6 20 4 20 8 0 8-14 2-20z" fill="#e2574c"/><circle cx="68" cy="58" r="8" fill="#fff"/><circle cx="66" cy="59" r="4.4" fill="#1d2340"/>');
  };
  /* where each part is, as % of the drawing: middle x, middle y, width, height. Two boxes when there are two of them */
  A.PARTS = {
    hair: [[50, 10, 58, 17]], eyes: [[38.3, 28, 15, 11], [61.7, 28, 15, 11]], ears: [[17, 30.5, 17, 14], [83, 30.5, 17, 14]], nose: [[50, 33, 13, 8]], mouth: [[50, 42.5, 28, 11]],
    tummy: [[50, 64, 42, 25]], hands: [[12, 75, 21, 17], [88, 75, 21, 17]], feet: [[34, 94, 23, 11], [66, 94, 23, 11]]
  };

  /* soft shading: every flat colour in these drawings becomes a gentle light-to-dark one, so they sit with the 3D pictures */
  var SN = 0;
  function tone(hex, k) { var v = parseInt(hex.slice(1), 16), a = [v >> 16, (v >> 8) & 255, v & 255].map(function (c) { return Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k)); }); return "rgb(" + a.join(",") + ")"; }
  function shaded(str) {
    if (str.indexOf("data-shaded") > 0) return str;
    var ids = {}, defs = "";
    str = str.replace(/<(path|circle|ellipse|rect)\b[^>]*>/g, function (el) {
      if (/class="|stroke="#[^"]*"[^>]*fill="none"|opacity="\.[0-6]/.test(el)) return el;
      return el.replace(/ fill="(#[0-9a-fA-F]{6})"/, function (all, hex) {
        if (!ids[hex]) { ids[hex] = "sh" + (++SN); defs += '<linearGradient id="' + ids[hex] + '" x1=".25" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="' + tone(hex, 0.26) + '"/><stop offset=".5" stop-color="' + hex + '"/><stop offset="1" stop-color="' + tone(hex, -0.2) + '"/></linearGradient>'; }
        return ' fill="url(#' + ids[hex] + ')"';
      });
    });
    return str.replace(/^(<svg[^>]*)>/, '$1 data-shaded="1"><defs>' + defs + "</defs>");
  }
  ["alien", "star", "cloud", "garage", "basket", "bowl", "paintPot", "mud", "wateringCan", "seedPacket", "soil", "carrotPlant", "pumpkin", "road", "clownfish", "blueTang", "genericFish", "pufferfish", "turtle", "octopus", "seahorse",
    "starfish", "crab", "jellyfish", "whale", "shark", "coral", "foodPot", "igloo", "queen", "wellies", "shape2", "block", "tree", "hillTree", "greyCloud", "kid", "child", "wagon", "station", "beachBall", "holeFront", "sponge"].forEach(function (k) {
    var f = A[k]; if (f) A[k] = function () { return shaded(f.apply(A, arguments)); };
  });
})();
