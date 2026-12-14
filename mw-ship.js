// ==========================================================================
// 原著船班（Cosmic scripts/event/Boats.js、Trains.js）
//   魔法森林 ↔ 天空之城：每 15 分鐘一班（從整點開始），開船前 4 分鐘可以登船、第 4 分鐘停止登船、第 5 分鐘開船、航行 10 分鐘
//     航行中 42% 的機率在開船 3～4 分鐘後出現蝙蝠魔的船（音樂換成 ArabPirate），5 秒後每艘船出現 2 隻紅色蝙蝠魔
//   天空之城 ↔ 玩具城：每 10 分鐘一班，第 4 分鐘停止登船、第 5 分鐘開船、航行 5 分鐘
//   船停靠：碼頭地圖的原著 shipObj（進港、停靠、出港，tMove 秒）；所有玩家都照同一個時間表（裝置時鐘），不用連線同步
// ==========================================================================
(function () {
  var MW = window.MW, MIN = 60000;
  var R = { boat: { cyc: 15 * MIN, close: 4 * MIN, begin: 5 * MIN },
    train: { cyc: 10 * MIN, close: 4 * MIN, begin: 5 * MIN } };
  // 啟航前的地圖 → 開船時送到的船；船上 → 到站的地圖與傳送點
  var WAIT = { 101000301: ['boat', 200090010], 200000112: ['boat', 200090000], 200000122: ['train', 200090100], 220000111: ['train', 200090110] };
  var RIDE = { 200090010: ['boat', 200000100, 0], 200090011: ['boat', 200000100, 0], 200090000: ['boat', 101000300, 1], 200090001: ['boat', 101000300, 1],
    200090100: ['train', 220000100, 0], 200090110: ['train', 200000100, 0] };
  var DOCK = { 101000300: 'boat', 200000111: 'boat', 200000121: 'train', 220000110: 'train', 220000111: 'train' };
  var BALROG = { 200090000: [-538, 143], 200090010: [339, 148] };   // 原著出現位置
  function G() { return MW.G; }
  function phase(k, now) { return ((now || Date.now()) % R[k].cyc + R[k].cyc) % R[k].cyc; }
  function cycNo(k, now) { return Math.floor((now || Date.now()) / R[k].cyc); }
  function rnd(n, s) { var t = (n * 2654435761 + s * 40503) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  // 這一班有沒有蝙蝠魔、什麼時候出現（開船後的毫秒）
  function balrog(now) { var n = cycNo('boat', now); if (rnd(n, 1) >= 0.42) return null; return 3 * MIN + Math.floor(rnd(n, 2) * MIN); }
  var S = MW.SHIP = {
    entry: function (k) { return phase(k) < R[k].close; },   // 原著 em.getProperty("entry")
    docked: function (k) { return phase(k) < R[k].begin; },
    left: function (k) { var p = phase(k); return p < R[k].begin ? R[k].begin - p : R[k].cyc - p; }
  };
  // ---------- 開船、到站 ----------
  var spawned = {};
  setInterval(function () { var g = G(); if (!g || !g.me || !g.map || !g.enterMap) return; var id = +g.mapId, now = Date.now();
    var w = WAIT[id]; if (w && !S.docked(w[0]) && phase(w[0]) < R[w[0]].begin + 20000) { g.enterMap(String(w[1])); return; }   // 開船：啟航前的地圖 → 船上
    var r = RIDE[id]; if (r && S.docked(r[0])) { g.enterMap(String(r[1]), '#' + r[2]); return; }   // 到站
    // 蝙蝠魔：開船 3～4 分鐘後出現蝙蝠魔的船，換成 ArabPirate；5 秒後出現 2 隻紅色蝙蝠魔（地圖主控的玩家負責生怪）
    var M = MW.MAPS[String(id)];
    if (BALROG[id] && M) { var at = balrog(now), p = phase('boat', now) - R.boat.begin, on = at != null && p >= at;
      if (M.bgm0 === undefined) M.bgm0 = M.bgm || null; M.bgm = on ? 'bgm-arabpirate.mp3' : M.bgm0;
      var key = id + ':' + cycNo('boat', now);
      if (on && p >= at + 5000 && !spawned[key] && g.auth) { spawned[key] = 1; mobArt(function () { var D = MW.MSMAP && MW.MSMAP.data[M.ms]; if (!D || String(g.mapId) !== String(id)) return;
        var xy = BALROG[id]; for (var i = 0; i < 2; i++) g.spawnMob('m8150000', xy[0] - D.off.x, xy[1] - D.off.y - 30); }); } }
  }, 500);
  var mobLd = null;
  function mobArt(cb) { if (window.MWA && MWA.mobs.ms_8150000) { var p = MWA.mobs.ms_8150000._p; return p ? p.then(cb) : cb(); }
    if (!mobLd) mobLd = new Promise(function (res) { var s = document.createElement('script'); s.src = 'mw-mob-8150000.js?v=83'; s.onload = s.onerror = function () { res(); }; document.head.appendChild(s); });
    mobLd.then(function () { var p = MWA.mobs.ms_8150000 && MWA.mobs.ms_8150000._p; return p; }).then(cb); }
  // ---------- 船上死亡：在船艙裡復活（使用者要求；原著是回到出發的碼頭）。往返玩具城的船沒有船艙：在同一艘船上復活 ----------
  var CABIN = { 200090000: 200090001, 200090001: 200090001, 200090010: 200090011, 200090011: 200090011, 200090100: 200090100, 200090110: 200090110 };
  var hookR = setInterval(function () { var g = G(); if (!g || !g.revive || String(g.revive).indexOf('M.ret') < 0) return; clearInterval(hookR); var r0 = g.revive;
    g.revive = function () { var to = CABIN[+g.mapId]; if (!to) return r0.apply(this, arguments); var me = g.me; me.hp = Math.round(g.hpMax() * 0.5); me.mp = Math.round(g.mpMax() * 0.5); g.pl.dead = false; g.pl.inv = 2; g.enterMap(String(to)); }; }, 100);
  // ---------- 船的圖（原著 shipObj）：碼頭進港、停靠、出港；航行中的蝙蝠魔船 ----------
  var IM = {};
  function img(u) { var i = IM[u]; if (!i) { i = IM[u] = new Image(); i.src = u; } return i; }
  function shipPos(D, id) { var s = D.ship, now = Date.now();
    if (s.kind === 1) { var at = balrog(now), p = phase('boat', now) - R.boat.begin; if (!RIDE[id] || at == null || p < at || p < 0) return null;
      var t = Math.min(1, (p - at) / (s.tMove * 1000)), from = s.x + (s.f ? -800 : 800); return from + (s.x - from) * t; }
    var k = DOCK[id]; if (!k) return null; var ph = phase(k, now), tm = s.tMove * 1000, x0 = s.x0 == null ? s.x + 800 : s.x0;
    if (ph < tm) return x0 + (s.x - x0) * (ph / tm);   // 進港
    if (ph < R[k].begin) return s.x;   // 停靠
    if (ph < R[k].begin + tm) return s.x + (x0 - s.x) * ((ph - R[k].begin) / tm);   // 出港
    return null; }
  var hook = setInterval(function () { var MS = MW.MSMAP; if (!MS || !MS.world) return; clearInterval(hook); var w0 = MS.world;
    MS.world = function (c, l) { var g = G(), D = g && g.map && MS.data[g.map.ms], after = l != null, r0;
      if (after) { r0 = w0.apply(this, arguments); if (l !== (D && D.ship && D.ship.z || 0)) return r0; }   // 原著：船畫在它那一層（shipObj 的 z，沒寫＝0）的地圖物件之後
      if (D && D.ship) { var x = shipPos(D, +g.mapId), F = D.seq[D.ship.s], f = F && F[0];
        if (x != null && f) { var I = img(D.img[f[0]]); if (I.complete && I.naturalWidth) { c.save(); c.imageSmoothingEnabled = false;
          if (D.ship.f) { c.translate(Math.round(x), D.ship.y); c.scale(-1, 1); c.drawImage(I, -f[1], -f[2]); } else c.drawImage(I, Math.round(x - f[1]), Math.round(D.ship.y - f[2])); c.restore(); } } }
      return after ? r0 : w0.apply(this, arguments); }; }, 50);
})();
