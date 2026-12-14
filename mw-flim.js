// ==========================================================================
// 原著地圖限制 fieldLimit（Map.wz info/fieldLimit，在 mw-msmap.js 存成 G.map.fl）
//   0x1 不能跳、0x20000 不能下跳 → mw-game.js
//   0x2 不能用移動技能（瞬間移動）→ mw-job2.js
//   0x10 不能換頻道、不能用回村卷軸 → mw-v83win2.js、mw-eq.js；不能進購物商城 → 這裡
//   0x80000 死亡不扣經驗 → mw-game.js
//   0x200 不能騎坐騎（進來就下坐騎）、0x1000 不能喝藥水（寵物自動喝藥也不行）、0x400000 掉落物一掉下就消失 → 這裡
//   0x4 召喚技能、0x8 時空門、0x40 瞬移之石、0x80 小遊戲：本遊戲目前沒有這些東西
// ==========================================================================
(function () {
  var MW = window.MW;
  function G() { return MW.G; }
  function fl(b) { var g = G(); return g && g.map && (g.map.fl & b); }
  function POT(D) { return D && (D.hp || D.mp || D.hpR || D.mpR); }
  (function hook() {
    var UI = MW.UI, g = G(); if (!UI || !UI.useItem || !g || !MW.CS_OPEN) return setTimeout(hook, 500);
    var u0 = UI.useItem; UI.useItem = function (idx) { var it = g.me.inv.use[idx], D = it && MW.ITEMS[it.id];
      if (POT(D) && fl(0x1000)) { if (!G().pl.dead) g.sys('這張地圖不能使用藥水。'); return; } return u0.apply(this, arguments); };
    var cs0 = MW.CS_OPEN; MW.CS_OPEN = function () { if (fl(0x10)) { g.sys('這裡無法進入購物商城。'); return; } return cs0.apply(this, arguments); };
    if (MW.CASH && MW.CASH.open === cs0) MW.CASH.open = MW.CS_OPEN;
    setInterval(function () { var g2 = G(); if (!g2 || !g2.map) return; var me = g2.me;
      if (fl(0x200) && me.cash && me.cash.ride) { delete me.cash.ride; g2.sys('這張地圖不能騎坐騎。'); }
      if (fl(0x400000)) Object.keys(g2.drops).forEach(function (k) { delete g2.drops[k]; });
    }, 200);
  })();
})();
