// ==========================================================================
// 怪物仇恨（使用者要求同原著）：盯上「近期累積傷害最高」的人，而且會盯一陣子才換人
//   照 HeavenMS／Cosmic MonsterAggroCoordinator（原著伺服器行為的重建）：
//   ・每 5 秒更新一次；每個人記「打了幾下、平均傷害、累積傷害」
//   ・每一下傷害會慢慢過期：過期時間＝120 秒 ÷ 2^(連續過期次數＋目前下數)，過期一次就少一下（累積＝平均×剩下的下數）
//   ・帶頭的人：累積傷害由高到低，第一個「最近 10 秒內（2 次更新）還有出手、還活著、在這張地圖」的人
//   ・電腦隊員和玩家一樣算
// ==========================================================================
(function () {
  var MW = window.MW, IV = 5, PERSIST = 2;
  function G() { return MW.G; }
  function present(id) { var g = G(), N = MW.NET; if (id === (N && N.me || 'me')) return !(g.pl && g.pl.dead); var o = g.others && g.others[id]; return !!(o && (!o.m || o.m === g.mapId) && !o.dead); }
  function nextUpd(e) { e.next = Math.ceil((120 / IV) / Math.pow(2, e.exp + e.n)); }
  function lead(m) { var A = m.ag, L = Object.keys(A).map(function (k) { return A[k]; }).sort(function (a, b) { return b.acc - a.acc; }); var g = G();
    for (var i = 0; i < L.length; i++) { var e = L[i]; if (e.upd < PERSIST && present(e.id)) { m.aggro = e.id; m.aggroT = Math.max(m.aggroT || 0, g.t + 30); return; } }
    var c = L.filter(function (e) { return present(e.id); })[0]; if (c) { m.aggro = c.id; m.aggroT = Math.max(m.aggroT || 0, g.t + 30); } }   // 大家都一陣子沒出手：維持累積最高、還在場的人
  function hit(m, from, dmg) { var g = G(), A = m.ag || (m.ag = {}), e = A[from]; if (!e) e = A[from] = { id: from, avg: 0, n: 0, acc: 0, exp: 0, upd: 0, next: 0 }; else if (dmg < 1) return lead(m);
    var tot = e.avg * e.n + Math.max(0, dmg); e.exp = 0; e.upd = 0; nextUpd(e); e.n += 1; e.avg = Math.floor(tot / e.n); e.acc = tot; m.aggroT = g.t + 180 + Math.random() * 60; lead(m); }
  function tick() { var g = G(); if (!g || !g.mobs) return; Object.keys(g.mobs).forEach(function (k) { var m = g.mobs[k]; if (!m || m.dead || !m.ag) return;
      Object.keys(m.ag).forEach(function (id) { var e = m.ag[id]; e.upd += 1; e.next -= 1; if (e.next <= 0) { e.exp += 1; nextUpd(e); e.n -= 1; if (e.n < 1) { delete m.ag[id]; return; } e.acc = e.avg * e.n; } });
      if (!Object.keys(m.ag).length) { m.aggro = null; m.aggroT = 0; return; } lead(m); }); }
  setInterval(tick, IV * 1000);
  MW.AGGRO = { hit: hit, lead: lead };
})();
