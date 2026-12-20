// ==========================================================================
// 玩具城組隊任務（原著「次元的裂縫」Ludibrium PQ）：照 Cosmic／HeavenMS 腳本（event/LudiPQ.js、npc/2040034～2040047、portal/lpq0～7、reactor/2200002、2201001～2202004）
//   報名：玩具城愛奧斯塔 101 樓（221024500）紅色告示牌；原著 5～6 人、35～50 級、45 分鐘（電腦隊員也算人數，跟墮落城市一樣）
//   第 1 關 25 張通行證（打怪）、第 2 關 15 張（打破箱子；其中一個箱子是陷阱，全員被傳到塔的陷阱）、第 3 關 32 張（箱子會叫出積木章魚）
//   第 4 關 6 張（黑暗房間：暗影之眼要用魔法、黑暗之眼要用物理）、第 5 關 24 張（6 個房間的箱子；1 間有打不倒的積木巨人王守著，1 間很高）
//   第 6 關數字階梯（每層 3 個傳送點，選錯回到最下面）、第 7 關打倒 3 隻高處的拉茲鼠，把掉的通行證丟到箱子上叫出羅姆巴德，收集 3 張
//   第 8 關 9 個箱子選 5 個各站 1 人（隊長確認，答錯換組合）、第 9 關打倒拉茲鼠，把通行證丟到箱子上叫出阿里沙，拿到次元鑰匙交給紫色氣球
//   過關：原著過關效果與音效、全隊得到原著過關經驗（組隊任務經驗 3 倍）、傳送點打開；通過全部關卡進獎勵關 1 分鐘，之後到最後的房間由亞圖羅給獎勵
//   通行證以隊伍合計計算（使用者的任務道具規則）；只有隊長能交給氣球；電腦隊員撿到通行證直接交給隊長
//   箱子（原著 Reactor.wz）：圖、被打的動畫照原著，打 4 下破掉；狀態由隊長記錄並同步給隊員
// ==========================================================================
(function () {
  var MW = window.MW;
  var DATA = {"rx":{"922010200":[["2202003",-51,129,0],["2202003",51,-178,1],["2202003",-63,-489,0],["2202003",-214,-738,0],["2202003",158,-770,1],["2202003",-145,-889,0],["2202003",-70,-1108,0],["2202003",203,-1133,1],["2202003",155,-1661,1],["2202003",-170,-1860,0],["2202003",138,-2355,1],["2200002",168,-2123,1]],"922010201":[["2202003",142,-804,1],["2202003",-133,-1460,0],["2202003",149,-3113,1],["2202003",132,-2209,1]],"922010300":[["2201001",-39,-160,0],["2201001",38,-160,1],["2201001",163,-640,1],["2201001",-139,-1135,0],["2201001",151,-1247,1],["2201001",171,-1879,1],["2201001",-205,-2157,0],["2201001",-116,-2428,0]],"922010501":[["2202003",-96,-1914,0],["2202003",101,-2132,1],["2202003",-78,-2350,0],["2202003",-106,-3379,0]],"922010502":[["2202003",208,-1414,0],["2202003",-204,-3013,1],["2202003",-199,-1458,1],["2202003",221,-3009,0]],"922010503":[["2202003",226,-921,0],["2202003",-216,-1493,1],["2202003",227,-2014,0],["2202003",215,-3009,0]],"922010504":[["2202003",148,-1299,0],["2202003",-216,-1493,1],["2202003",227,-2014,0],["2202003",215,-3009,0]],"922010505":[["2202003",226,-921,0],["2202003",-216,-1493,1],["2202003",227,-2014,0],["2202003",215,-3009,0]],"922010506":[["2202003",-70,-3535,0],["2202003",-81,-1459,0],["2202003",92,-1064,1],["2202003",-83,-630,0]],"922010700":[["2201002",228,-1037,0],["2201002",230,-1263,0],["2201002",230,-1535,0]],"922010900":[["2201003",599,0,0]],"922011000":[["2202004",-139,352,0],["2202004",224,489,1],["2202004",145,286,1],["2202004",-176,20,0],["2202004",-159,-111,0],["2202004",228,16,0],["2202004",221,-454,0],["2202004",124,-526,1],["2202004",129,-639,1],["2202004",-157,-540,0],["2202004",-113,-945,0],["2202004",90,-969,1],["2202004",-39,-1003,0],["2202004",15,-1366,1],["2202004",15,-1629,1],["2202004",-54,-1892,0],["2202004",46,-2124,1],["2202004",45,-2354,1],["2202004",231,-1569,0],["2202004",-234,-1733,1],["2202004",230,-1895,0],["2202004",-233,-2214,1],["2202004",228,-2529,0],["2202004",-38,-2652,0],["2202004",-82,-2818,0],["2202004",-145,715,0],["2202004",-237,896,1],["2202004",236,976,0],["2202004",237,1137,0],["2202004",205,1340,0],["2202004",-192,1340,1],["2202004",-142,1145,0],["2202004",81,979,1],["2202004",91,748,1],["2202004",-239,-1494,1],["2202004",-238,-2454,1]]},"area":{"922010800":[[-247,-232,-186,-207],[-180,-233,-119,-208],[-246,-194,-187,-169],[-180,-195,-119,-169],[-112,-196,-53,-170],[-245,-156,-186,-130],[-178,-154,-120,-131],[-113,-157,-54,-131],[-42,-153,17,-132]]}}, ICON = {"4001022":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB0AAAAgCAYAAADud3N8AAABU0lEQVR42r2W7W2DMBCGX1tZAEbwCu0I7QodIYxgRggjuCM0q5ARygj2CNcfIYT4SwZ8PelkCWye+3htDNQzKp0oawGJzCZwDSCRvY//AX4CH84MDoGL84CTQDuCPt4UmTOSYLlbNK4LXrgJ+OoUAOB6UzDnuKolB/Bh15sC2VDVkgsIAD9mAtDB306SE9gooB804ELwYdH4bsfXeVrrl+0kuDKMmWjvg+QE9oMOgLmeVgFe9BAAU1BWYAx6TKWz5YA+9FCGFz0kexgIilOluZ84m0pT9szU8mfo91TMC9iBvpCEaPmBsS0j2ndU72HxIR87vJeDe/a9V5JchGRHVCvptptCJMujly5RCPYzbDcwXCm08cZfsgvwcwfQrTyANgkHAAOg94LJZuQBp9ndKQJUq3EN+F49211aADglyhpb4Ao/7iJZFpUXmTI2iQBcYSD4A5B/gUTMzCUJAAAAAElFTkSuQmCC","4001023":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAeCAYAAABNChwpAAACz0lEQVR42q1W7ZGkIBB9TJkAF4IbAhcChqAhzIawhiAhnCGMIQwhDCGsISwh9P4QEPB76qyiFIR+3a+/YHjvoY11dlUQeweYiNLj2s2q63KvKEAJsE5/6mH+rvr32DgCJyIQPUHPO8ixEUYnp5Gv/y8GnPUM+nPTQgKArnski23b7GKxK+DQwc9r50gIuVgshYAohVdkca447QQNKLXIgkTgOI6bx7vugbZtKD9TnEu3+QznJWRde6u8QKrvXxClgJQzC1prKNXuAhRH1KtqGfEAYEYTrBJCYjRmWu8NRCkAwCnT7SpRHKccYAwghJ9Z6KGHrO+B2mHoXSr2cVmAlN+Hnt11gTEWynAA1glE+FZDD9R3iFI431t8CTtHvwaq6gPP5zeAbjMIb2fir41cIOXajiU4AGatPZR9O1sx/7Y+sNZ+cyjDIcoZ/GwPue3RDwCyvoNzTrESynBIR/8cYBzNwME590D0ev1Ar2t8HANaa0gpp4iu79BDTxM4QgCGYlOWoegACOnowdu2gS9SxuikFuxVQuq6xyKv40epFtZOxccDxErk4E4BnFUAazSa0UAPQwCOZNAKEOJCBQCjMYkSh0EoBA8smNFg6JUHZ5kBLAJdGOgZOQrCuIUSEYVg9OArwIvmU4oFGGvbBqKc/jmmKFfANXxapMtRJCeMbVh6KguazymlXq+fJBUz66/cEXMWKL4vGKMpVoANvQqCHv86GGNPW++VvsJW7ALve+YUSaL+wPopJXsFFZ3bSus4VrwLQudjjIVb7xXrAXglIbIr2d5eAKyIfe8VOeF7ns3/uPfPzj7mLjCJvML7vuseUGoIOZ9ZX64IjYU/t5IitMvp+Yi+kywI2nk/RdZXTtAaMD8IQpH07GmMbtg8DZmr3aFsZkL4Bv0hCFf7dMrAqWs5j3zZHAH7S+/GepNZH4/dZsS3qM7W7Or1aHu+2P8LKjaM35ATPcAAAAAASUVORK5CYII=","4001156":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB0AAAAgCAYAAADud3N8AAABU0lEQVR42r2W7W2DMBCGX1tZAEbwCu0I7QodIYxgRggjuCM0q5ARygj2CNcfIYT4SwZ8PelkCWye+3htDNQzKp0oawGJzCZwDSCRvY//AX4CH84MDoGL84CTQDuCPt4UmTOSYLlbNK4LXrgJ+OoUAOB6UzDnuKolB/Bh15sC2VDVkgsIAD9mAtDB306SE9gooB804ELwYdH4bsfXeVrrl+0kuDKMmWjvg+QE9oMOgLmeVgFe9BAAU1BWYAx6TKWz5YA+9FCGFz0kexgIilOluZ84m0pT9szU8mfo91TMC9iBvpCEaPmBsS0j2ndU72HxIR87vJeDe/a9V5JchGRHVCvptptCJMujly5RCPYzbDcwXCm08cZfsgvwcwfQrTyANgkHAAOg94LJZuQBp9ndKQJUq3EN+F49211aADglyhpb4Ao/7iJZFpUXmTI2iQBcYSD4A5B/gUTMzCUJAAAAAElFTkSuQmCC"};
  var MIN = 5, MAX = 12,   /* 使用者要求：隊伍最多 12 人 */ LV0 = 35, LV1 = 50, TIME = 45 * 60, BONUS = 60, ENTRY = '922010100', EXIT = '922010000', RECRUIT = '221024500', BONUSM = '922011000', LAST = '922011100';
  var EXP = [210, 2520, 2940, 3360, 3770, 0, 4620, 5040, 5950];
  var NEED = { 1: 25, 2: 15, 3: 32, 4: 6, 5: 12, 7: 3 };   // 第 5 關改成一半（12 張）
  var PASS = 'o4001022', KEY = 'o4001023', PASS7 = 'o4001156';
  // 原著獎勵（LudiPQ.js setEventRewards）：每人隨機 1 樣
  var REW = [[2040602, 1], [2040802, 1], [2040002, 1], [2040402, 1], [2040505, 1], [2040502, 1], [2040601, 1], [2044501, 1], [2044701, 1], [2044601, 1], [2041019, 1], [2041016, 1], [2041022, 1], [2041013, 1], [2041007, 1],
    [2043301, 1], [2040301, 1], [2040801, 1], [2040001, 1], [2040004, 1], [2040504, 1], [2040501, 1], [2040513, 1], [2043101, 1], [2044201, 1], [2044401, 1], [2040701, 1], [2044301, 1], [2043801, 1], [2040401, 1], [2043701, 1],
    [2040803, 1], [2000003, 85], [2000002, 85], [2000004, 10], [2000006, 60], [2000005, 2], [2022000, 20], [2001001, 15], [2001002, 15], [2022003, 20], [2001000, 15], [2020014, 10], [2020015, 5], [4003000, 35],
    [1102003, 1], [1102004, 1], [1102000, 1], [1102002, 1], [1102001, 1], [1102011, 1], [1102012, 1], [1102013, 1], [1102014, 1], [1032011, 1], [1032012, 1], [1032013, 1], [1032002, 1], [1032008, 1], [1032011, 1],
    [2070011, 1], [4010003, 10], [4010000, 10], [4010006, 6], [4010002, 10], [4010005, 10], [4010004, 10], [4010001, 10], [4020001, 10], [4020002, 10], [4020008, 4], [4020007, 4], [4020003, 10], [4020000, 10],
    [4020004, 10], [4020005, 10], [4020006, 10]];
  // 獎勵關箱子（HeavenMS reactordrops 2202004；機率 1／chance，再乘遊戲掉寶倍率）
  var BOX4 = [[1102000, 30], [1102001, 30], [1102002, 30], [1102003, 30], [1102004, 30], [1102011, 35], [1102012, 35], [1102013, 35], [1102014, 35], [1032010, 30], [1032011, 30], [1032012, 30], [1032013, 30],
    [1442014, 25], [1442015, 30], [2001000, 5], [2001001, 5], [2001002, 5], [2010005, 10], [2020007, 10], [2020009, 10], [2020011, 15], [2020012, 15], [2020013, 15]];
  function G() { return MW.G; } function NET() { return MW.NET; } function Q() { return MW.QUEST; }
  function meId() { return NET().me || 'me'; }
  function party() { return Q() && Q().party; }
  function isLdr() { var p = party(); return !!p && p.ldr === meId(); }
  function humans() { var p = party(); return p ? p.mem.map(function (m) { return m[0]; }).filter(function (x) { return x !== meId() && !/^bot:/.test(x); }) : []; }
  function send(d, to) { if (to) { NET().send('pq', d, to); return; } humans().forEach(function (p) { NET().send('pq', d, p); }); }
  function inEvent(m) { m = +(m || 0); return m >= 922010100 && m <= 922011100; }
  function stageOf(m) { m = +(m || G().mapId); if (m < 922010100 || m > 922010999) return 0; return Math.floor((m - 922010100) / 100) + 1; }
  function count(k) { var n = 0, me = G().me; ['use', 'etc', 'setup', 'equip'].forEach(function (t) { (me.inv[t] || []).forEach(function (x) { if (x.id === k) n += x.q || 1; }); }); return n; }
  function take(k, n) { var me = G().me; ['etc', 'use', 'setup'].forEach(function (t) { var L = me.inv[t] || []; for (var i = L.length - 1; i >= 0 && n > 0; i--) if (L[i].id === k) { var d = Math.min(n, L[i].q || 1); L[i].q = (L[i].q || 1) - d; n -= d; if (L[i].q <= 0) L.splice(i, 1); } }); if (MW.UI) MW.UI.slotDirty = 1; }
  function off(mid) { var D = MW.MSMAP && MW.MSMAP.data[mid]; return D && D.off ? D.off : { x: 0, y: 0 }; }
  function gx(mid, x, y) { var o = off(mid); return [x - o.x, y - o.y]; }
  var L = null;   // 進行中的組隊任務：{ t0, clr, st, R: {地圖: [箱子狀態]}, combo, tries, done, bonusT }
  var K = MW.LPQ = { on: function () { return !!L; }, state: function () { return L; }, stageOf: stageOf };
  function cleared(s) { return !!(L && L.clr && L.clr[s]); }
  K.cleared = cleared;
  // ---------- 道具：次元通行證、次元鑰匙（原著 Item.wz 圖示與說明） ----------
  var rg = setInterval(function () { if (!window.MW_Q_ADD || !MW.QD) return; clearInterval(rg);
    window.MW_Q_ADD({ it: { 4001022: ['次元通行證', 'etc', '打倒怪物得到的通行證。要有這張通行證才能前往下一關。', ICON['4001022'], 0], 4001023: ['次元鑰匙', 'etc', '阿里沙持有的鑰匙。可以用來封住通往其他地方的入口。', ICON['4001023'], 0],
      4001156: ['次元通行證', 'etc', '打倒怪物得到的通行證。要有這張通行證才能進入下一關。', ICON['4001156'], 0] } }); }, 100);
  // ---------- 過關效果、經驗 ----------
  function fx(k) { if (Q().showFx) Q().showFx(k); }
  function onClr(s) { if (!L) return; (L.clr = L.clr || {})[s] = 1; L.tries = 0; var e = EXP[s - 1] * (Q().EXP_K || 1); if (e) G().gainExp(e / (G().rates ? G().rates.exp : 1), false);
    if (MW.MSMAP && MW.MSMAP.env) MW.MSMAP.env[String(922010000 + s * 100) + '/gate'] = G().t;   // 原著 showClearEffect(true)：environmentChange("gate", 2)，門打開的動畫
    if (stageOf() === s) fx('clear'); G().save(); }
  function clearStage(s) { if (!L || cleared(s)) return; send({ k: 'lclr', s: s }); onClr(s); }
  function wrong(s) { send({ k: 'lwrong', s: s }); fx('wrong'); }
  // ---------- 通行證：隊伍合計（隊長問隊員，900 毫秒內回覆） ----------
  var CR = {};
  function ask(k) { CR = {}; var P = humans(); if (!P.length) return Promise.resolve(count(k)); P.forEach(function (p) { send({ k: 'lcnt', id: k }, p); });
    return new Promise(function (r) { var t0 = Date.now(), iv = setInterval(function () { if (Object.keys(CR).length >= P.length || Date.now() - t0 > 900) { clearInterval(iv); var n = count(k); Object.keys(CR).forEach(function (x) { n += CR[x]; }); r(n); } }, 60); }); }
  function takeAll(k, n) { var mine = Math.min(count(k), n); if (mine) take(k, mine); n -= mine; Object.keys(CR).forEach(function (p) { if (n <= 0) return; var h = Math.min(CR[p] || 0, n); if (h > 0) { send({ k: 'ltake', id: k, n: h }, p); n -= h; } }); }
  // ---------- 開始、離開、結束 ----------
  function gmOn() { try { return localStorage.getItem('mw_gm') === '1'; } catch (e) { return false; } }
  function start() { var p = party(), me = G().me, n = 0, ok = true;
    p.mem.forEach(function (m) { if (/^bot:/.test(m[0])) { var b = G().others[m[0]]; if (b && b.m === G().mapId) n++; return; } var o = m[0] === meId() ? { l: me.lv, m: G().mapId } : G().others[m[0]]; if (!o || o.m !== G().mapId) { ok = false; return; } if ((o.l || 1) < LV0 || (o.l || 1) > LV1) { ok = false; return; } n++; });
    if (!gmOn() && (!ok || n < MIN || n > MAX)) return false;
    L = { t0: Date.now(), clr: {}, st: {}, R: {}, combo: pick5(), tries: 0, done: 0 }; VR = {}; send({ k: 'lgo', t0: L.t0 }); enter(); return true; }
  function pick5() { var a = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(function () { return Math.random() - 0.5; }).slice(0, 5); return [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return a.indexOf(i) >= 0 ? 1 : 0; }); }
  function clean() { [PASS, KEY, PASS7].forEach(function (k) { take(k, 9999); }); }   // 原著：組隊任務專用道具（setEventExclusives）離開就消失
  function enter() { clean(); if (MW.MSMAP) MW.MSMAP.env = {}; if (Q().kpqAssets) Q().kpqAssets(); G().enterMap(ENTRY, 'st00'); }   // 新的一場：門都關回去
  function leave() { if (!L) return; if (isLdr() && !L.done) send({ k: 'lend' }); clean(); L = null; G().save(); }
  function end() { clean(); L = null; if (inEvent(G().mapId) && G().mapId !== LAST) G().enterMap(EXIT, 'st00'); G().save(); }
  function bonusEnd() { if (!L) return; L.bonusEnd = 1; if (G().mapId === BONUSM) G().enterMap(LAST, 'st00'); }
  setInterval(function () { var g = G(); if (MW.V83BAR) { if (L && !L.bonusEnd) MW.V83BAR.clockEnd = L.bonusT ? L.bonusT : L.t0 + TIME * 1000; else if (MW.V83BAR.lpqClk) MW.V83BAR.clockEnd = null; MW.V83BAR.lpqClk = !!L; }
    if (!g || !g.me || !L) return;
    if (inEvent(g.mapId)) L.in = 1; else if (L.in) { leave(); return; }
    if (L.bonusT && Date.now() > L.bonusT) { bonusEnd(); return; }
    if (!L.done && (Date.now() - L.t0) / 1000 > TIME) { if (isLdr()) send({ k: 'lend' }); end(); } }, 1000);
  // ---------- 訊息 ----------
  function onMsg(d, from) {
    var p = party(); if (!p || !d || !d.k || d.k.charAt(0) !== 'l') return false;
    if (d.k === 'lcr') { CR[from] = d.n || 0; return true; }
    if (d.k === 'lrh') { if (isLdr()) hitR(d.m, d.i, from, d.f); return true; }
    if (d.k === 'lrs') { setR(d.m, d.i, d.s, d.by, d.a); return true; }
    if (d.k === 'lrq') { if (isLdr() && L) send({ k: 'lrall', R: L.R }, from); return true; }
    if (d.k === 'lrall') { if (L) Object.keys(d.R || {}).forEach(function (m) { L.R[m] = d.R[m]; }); return true; }
    if (d.k === 'lwarp') { if (L && G().mapId === d.from) G().enterMap(d.to, 'st00'); return true; }
    if (from !== p.ldr) return true;
    if (d.k === 'lgo') { L = { t0: d.t0, clr: {}, st: {}, R: {}, done: 0 }; enter(); }
    else if (d.k === 'lclr') onClr(d.s);
    else if (d.k === 'lwrong') { if (L && stageOf() === d.s) fx('wrong'); }
    else if (d.k === 'lcnt') send({ k: 'lcr', n: count(d.id) }, from);
    else if (d.k === 'ltake') take(d.id, d.n);
    else if (d.k === 'lend') end();
    else if (d.k === 'lbonus') { if (L) { L.done = 1; L.bonusT = d.t; if (inEvent(G().mapId)) G().enterMap(BONUSM, 'st00'); } }
    return true;
  }
  // ---------- 箱子（原著 Reactor.wz） ----------
  var RA = null, RIM = {}, ANI = {};
  window.MW_REACTOR_ADD = function (o) { RA = o; };
  function rload() { if (RA || document.getElementById('lpqrx')) return; var s = document.createElement('script'); s.id = 'lpqrx'; s.src = 'mw-ms-reactor.js?v=88'; document.head.appendChild(s); }
  function rimg(k) { var i = RIM[k]; if (!i && RA) { i = RIM[k] = new Image(); i.src = RA.img[k]; } return i && i.complete && i.naturalWidth ? i : null; }
  var ART = { 2202003: '2202002', 2200002: '2202002', 2201001: '2202002', 2202004: '2202002', 2201002: '2201002', 2201003: '2201003' };
  function rlist(mid) { return DATA.rx[mid] || []; }
  function rstate(mid, i) { return L && L.R[mid] ? L.R[mid][i] || 0 : 0; }
  function rlast(rid) { var A = RA && RA.r[ART[rid]]; return A ? A.length - 1 : 4; }
  function rpos(mid, i) { var r = rlist(mid)[i]; var p = gx(mid, r[1], r[2]); return { x: p[0], y: p[1], id: r[0], f: r[3] }; }
  // 隊長：箱子被打一下（f＝直接觸發：丟道具的箱子）
  function hitR(mid, i, by, force) { if (!L || !rlist(mid)[i]) return; var R = L.R[mid] = L.R[mid] || [], s = R[i] || 0, rid = rlist(mid)[i][0], last = rlast(rid); if (s >= last) return;
    var ns = force ? last : s + 1; R[i] = ns; var a = ns >= last ? 1 : 0; send({ k: 'lrs', m: mid, i: i, s: ns, by: by, a: a }); setR(mid, i, ns, by, a); }
  // 每個人：箱子狀態改變（播被打的動畫；破掉時由打破的人執行原著的動作）
  function setR(mid, i, s, by, act) { if (!L) return; var R = L.R[mid] = L.R[mid] || [], old = R[i] || 0; R[i] = s; if (G().mapId === mid && s > old) { ANI[mid + ':' + i] = { from: old, t0: G().t }; if (G().snd) G().snd('hit'); }
    if (act && by === meId()) rAction(mid, i); }
  function dropAt(x, y, item, owner, n) { var g = G(), id = 'R' + Date.now().toString(36) + Math.floor(Math.random() * 1e5) + (n || 0), dr = { id: id, x: Math.round(x), y: Math.round(y), fx: Math.round(x), fy: Math.round(y), owner: owner || null, t0: g.t, item: item.item, meso: item.meso, pop: 0 };
    g.drops[id] = dr; NET().send('dr', { m: g.mapId, add: [{ id: id, x: dr.x, y: dr.y, fx: dr.fx, fy: dr.fy, owner: dr.owner, meso: dr.meso, item: dr.item }] }); }
  // 腳本叫出來的怪物（羅姆巴德、阿里沙）不在地圖原本的怪物裡：先下載牠的圖
  function mobArt(type) { var D = MW.MOBS[type], A = window.MWA && window.MWA.mobs; if (!D || !A) return Promise.resolve(); if (A[D.art]) return Promise.resolve(A[D.art]._p);
    return new Promise(function (r) { var s = document.createElement('script'); s.src = 'mw-mob-' + D.id + '.js?v=29'; s.onload = s.onerror = function () { r(A[D.art] && A[D.art]._p); }; document.head.appendChild(s); }); }
  function spawn(type, x, y, n) { var g = G(), mid = g.mapId; if (!window.MWA.mobs[MW.MOBS[type].art]) { mobArt(type).then(function () { if (G().mapId === mid) spawn(type, x, y, n); }); return; } if (g.auth) { for (var k = 0; k < (n || 1); k++) g.spawnMob(type, x + (k - ((n || 1) - 1) / 2) * 30, y); } else NET().send('gm', { op: 'spawn', m: g.mapId, type: type, x: x, y: y, n: n || 1 }); }
  function rAction(mid, i) {
    var g = G(), p = rpos(mid, i), id = p.id, me = meId();
    if (id === '2202003') { var it = g.mkItem(PASS, true); if (it) { it.q = 1; dropAt(p.x, p.y, { item: it }, me); } }   // 原著 dropItems：通行證
    else if (id === '2200002') { g.sys('一股不明的力量把你們傳進了陷阱裡。'); send({ k: 'lwarp', from: mid, to: '922010201' }); g.enterMap('922010201', 'st00'); }   // 原著：同地圖的人全部傳到塔的陷阱
    else if (id === '2201001') spawn('m9300007', p.x, p.y, 3);   // 原著：叫出 3 隻積木章魚
    else if (id === '2201002') { g.sys('羅姆巴德在地圖的某處出現了。'); var q = gx(mid, 1, -211); spawn('m9300010', q[0], q[1], 1); }
    else if (id === '2201003') { g.sys('阿里沙出現了。'); var q2 = gx(mid, 941, 184); spawn('m9300012', q2[0], q2[1], 1); }
    else if (id === '2202004') { var n = 0, R = g.rates || { drop: 1, meso: 1 };   // 原著 sprayItems(true, 1, 30, 60, 15)：至少 15 樣，不夠的用楓幣補
      BOX4.forEach(function (d) { if (Math.random() < Math.min(1, R.drop / d[1])) { var k = MW.QD && MW.QD.itemKey(d[0]); var it2 = k && g.mkItem(k, true); if (it2) { if (MW.ITEMS[k].type !== 'equip') it2.q = 1; dropAt(p.x + ((n % 2) ? 1 : -1) * 12 * Math.ceil(n / 2), p.y, { item: it2 }, me, n++); } } });
      while (n < 15) { dropAt(p.x + ((n % 2) ? 1 : -1) * 12 * Math.ceil(n / 2), p.y, { meso: Math.round((30 + Math.random() * 30) * (R.meso || 1)) }, me, n++); } }
  }
  // 打箱子：攻擊時面前（近戰約 80、遠程 300）最近的一個箱子被打一下
  function tryHit(range) { var g = G(), mid = g.mapId, P = g.pl; if (!L || !rlist(mid).length) return; var best = -1, bd = 1e9;
    rlist(mid).forEach(function (r, i) { var id = r[0]; if (id === '2201002' || id === '2201003') return; if (rstate(mid, i) >= rlast(id)) return; var p = rpos(mid, i), dx = (p.x - P.x) * P.face, dy = Math.abs((p.y - 18) - (P.y - 30));
      if (dx > -25 && dx < range && dy < 55 && dx < bd) { bd = dx; best = i; } });
    if (best < 0) return; if (isLdr()) hitR(mid, best, meId()); else send({ k: 'lrh', m: mid, i: best }, party().ldr); }
  K.tryHit = tryHit;
  // 丟道具的箱子（第 7 關羅姆巴德、第 9 關阿里沙）：負責判定的人看到通行證落在箱子範圍裡就觸發
  function dropCheck() { var g = G(), mid = g.mapId; if (!L || !g.auth || !RA) return;
    rlist(mid).forEach(function (r, i) { var A = RA.r[ART[r[0]]], ev = A && A[0] && A[0].ev; if (!ev || ev.type !== 100 || rstate(mid, i) >= rlast(r[0])) return; var p = rpos(mid, i), want = 'o' + ev.item;
      Object.keys(g.drops).some(function (k) { var d = g.drops[k]; if (!d.item || d.item.id !== want || (d.pop || 0) < 1) return false; var dx = d.x - p.x, dy = d.y - p.y; if (dx < ev.lt[0] - 10 || dx > ev.rb[0] + 10 || dy < ev.lt[1] - 30 || dy > ev.rb[1] + 30) return false;
        if (d.rxT == null) d.rxT = g.t; if (g.t - d.rxT < 5) return false;   // 原著 ActivateItemReactor：落在箱子上 5 秒後才觸發
        delete g.drops[k]; NET().send('dr', { m: mid, rm: [k] }); if (isLdr()) hitR(mid, i, meId(), 1); else send({ k: 'lrh', m: mid, i: i, f: 1 }, party().ldr); return true; }); }); }
  var RPG = {};   // 箱子畫在哪一層（原著：離它最近的地面那層）
  function drawR(c, l) { var g = G(), mid = g.mapId; if (!L || !rlist(mid).length || l === 'p') return; rload(); if (!RA) return;
    rlist(mid).forEach(function (r, i) { var A = RA.r[ART[r[0]]]; if (!A) return; var s = rstate(mid, i), p = rpos(mid, i), an = ANI[mid + ':' + i], f = null;
      if (l != null) { var pk = mid + ':' + i; if (RPG[pk] == null) RPG[pk] = MW.MSMAP.pageNear ? MW.MSMAP.pageNear(p.x, p.y) : 7; if (RPG[pk] !== l) return; }
      if (an) { var H = (A[an.from] || {}).hit || [], ms = (g.t - an.t0) * 1000; for (var j = 0; j < H.length; j++) { if (ms < H[j][3]) { f = H[j]; break; } ms -= H[j][3]; } if (!f) delete ANI[mid + ':' + i]; }
      if (!f) f = A[Math.min(s, A.length - 1)] && A[Math.min(s, A.length - 1)].img; if (!f) return; var im = rimg(f[0]); if (!im || im.width <= 1) return;
      c.save(); c.translate(Math.round(p.x), Math.round(p.y)); if (p.f) c.scale(-1, 1); c.drawImage(im, -f[1], -f[2]); c.restore(); }); }
  // ---------- 第 8 關：9 個箱子選 5 個 ----------
  function areas() { var mid = '922010800', A = DATA.area[mid] || []; return A.map(function (a) { var p0 = gx(mid, a[0], a[1]), p1 = gx(mid, a[2], a[3]); return { x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1] }; }); }
  K.areas = areas;
  function onBox() { var A = areas(), on = A.map(function () { return 0; }), n = 0, g = G();
    function chk(x, y, air) { if (air) return; for (var i = 0; i < A.length; i++) { var a = A[i]; if (x >= a.x0 && x <= a.x1 && y >= a.y0 - 4 && y <= a.y1 + 4) { on[i]++; n++; return; } } }
    chk(g.pl.x, g.pl.y, !g.pl.seg); Object.keys(g.others).forEach(function (k) { var o = g.others[k]; if (o.m === g.mapId) chk(o.x, o.y, o.a === 'jump' || o.a === 'climb'); }); return { on: on, n: n }; }
  // ---------- 原著 NPC 對話（翻成中文） ----------
  function stageTalk(c, s) {
    if (!L) return c.ok('無對話');
    if (cleared(s)) return c.next('快往下一關吧，傳送點已經開了！');
    if (!isLdr()) return c.next('請讓#b隊長#k來跟我說話。');
    var T = { 1: '你好，歡迎來到#b第 1 階段#k。請收集散落在地圖各處的 25 張#t4001022#，然後再來找我。', 2: '你好，歡迎來到#b第 2 階段#k。請收集散落在地圖各處的 15 張#t4001022#，然後再來找我。',
      3: '你好，歡迎來到#b第 3 階段#k。請收集散落在地圖各處的 32 張#t4001022#，然後再來找我。',
      4: '你好，歡迎來到#b第 4 階段#k。在這一關，有幾隻怪物躲在塔內深處的黑暗裡。其中有些用物理攻擊打不倒，必須用魔法攻擊；另一些則剛好相反。這次請給我 6 張#t4001022#。',
      5: '你好，歡迎來到#b第 5 階段#k。這一關需要大家一起合作。這裡有 6 個傳送點，其中一個有打不倒的怪物守著，還有一個非常高。請你和隊員進入每個傳送點，打破裡面的箱子，把掉出來的東西帶回來──收集到 12 張就可以了。',
      7: '你好，歡迎來到#b第 7 階段#k。這裡需要會遠距離攻擊的隊員。他們必須打倒 3 隻拉茲鼠，那會觸發某些事情。接下來就靠你們自己找出來了！請給我 3 張通行證！' };
    if (!L.st[s]) { L.st[s] = 1; return c.ok(T[s]); }
    var n = NEED[s]; return ask(PASS).then(function (have) {
      if (have >= n) { takeAll(PASS, n); clearStage(s); return c.ok('做得好！你們收集了全部 ' + n + ' 張#b#t4001022##k。'); }
      if (s === 2 && isLdr() && fix2(n - have)) return c.next('很抱歉，你們還沒有收集到全部 ' + n + ' 張#b#t4001022##k。\r\n……咦？塔裡好像又出現了一些箱子，再找找看吧。');
      return c.next('很抱歉，你們還沒有收集到全部 ' + n + ' 張#b#t4001022##k。'); });
  }
  // 自訂（防卡關）：第 2 關原著剛好 15 個通行證箱子（第 2 階段 11 個＋陷阱房 4 個），掉的通行證過期、離開地圖沒撿、陷阱房沒打完就出來，都會永遠過不了；
  //   箱子都打完、地上也沒有通行證時，隊長找橙色氣球就把缺的箱子補回來（陷阱房還有箱子就先讓陷阱箱子再出現）
  function fix2(miss) { var g = G(), A = '922010200', B = '922010201', RA = L.R[A] = L.R[A] || [], RB = L.R[B] = L.R[B] || [];
    var open = function (mid, R) { return rlist(mid).filter(function (x, i) { return x[0] === '2202003' && (R[i] || 0) < rlast(x[0]); }).length; };
    if (open(A, RA) || Object.keys(g.drops).some(function (k) { var d = g.drops[k]; return d.item && d.item.id === PASS; })) return false;
    var tl = open(B, RB), ti = -1, ch = 0; rlist(A).forEach(function (x, i) { if (x[0] === '2200002') ti = i; }); if (ti >= 0 && (RA[ti] || 0) < rlast('2200002')) return false;   /* 陷阱箱子還沒打：照原著先去打 */ if (ti >= 0 && tl > 0) { ch = 1; RA[ti] = 0; send({ k: 'lrs', m: A, i: ti, s: 0, by: meId(), a: 0 }); }
    var k = Math.max(0, miss - tl); rlist(A).forEach(function (x, i) { if (k > 0 && x[0] === '2202003' && (RA[i] || 0) >= rlast(x[0])) { RA[i] = 0; send({ k: 'lrs', m: A, i: i, s: 0, by: meId(), a: 0 }); k--; ch = 1; } });
    return !!ch; }
  function balloon(s) { return function (c) { return stageTalk(c, s); }; }
  function redSign(c) {
    return c.menu('#e#b<組隊任務：次元的裂縫>#k#n\\r\\n    人數：' + MIN + '～' + MAX + ' 人\\r\\n    等級：' + LV0 + '～' + LV1 + '\\r\\n    時間限制：' + (TIME / 60) + ' 分鐘\\r\\n\\r\\n上面有非常危險的怪物，沒辦法再往上走了。要不要和隊員一起合作完成任務？要的話，請讓#b隊長#k來跟我說話。#b\\r\\n#L0#我要參加組隊任務。#l\\r\\n#L1#我想聽更詳細的說明。#l').then(function (v) {
      if (v === 1) return c.ok('#e#b<組隊任務：次元的裂縫>#k#n\\r\\n#b#m220000000##k出現了次元的裂縫！我們迫切需要勇敢的冒險家來打倒入侵的怪物。請和可靠的夥伴組隊，拯救#m220000000#！你們必須打倒怪物、解開謎題，通過各個關卡，最後打倒#r#o9300012##k。');
      if (v !== 0) return;
      if (!party()) return c.ok('必須組隊才能參加組隊任務。');
      if (!isLdr()) return c.ok('必須由隊長來跟我說話，才能開始組隊任務。');
      if (L) return c.ok('已經有其他隊伍進入#r組隊任務#k了。請等目前的隊伍完成。');
      if (!start()) return c.ok('你們現在還不能開始組隊任務：可能是隊伍人數不在範圍內、有隊員不符合參加資格，或有隊員不在這張地圖。'); });
  }
  function stage6(c) { return c.ok('請找出正確的數字組合，爬到最上面。'); }
  var W8MAX = 20;   // 第 8 關：錯 20 次後，第 21 次一定通過（使用者要求）
  function stage8(c) {
    var s = 8; if (!L) return c.ok('無對話'); if (cleared(s)) return c.next('快往下一關吧，傳送點已經開了！'); if (!isLdr()) return c.next('請讓#b隊長#k來跟我說話。');
    if (!L.st[s]) { L.st[s] = 1; return c.ok('你好，歡迎來到#b第 8 階段#k。在這一關，請讓 5 名隊員站到那些箱子上，排出正確的組合來打開下一關。每個要算進組合的箱子上只能站 1 個人。'); }
    var B = onBox();
    if (B.n === 5) { var ok = L.combo.every(function (v, i) { return v === (B.on[i] ? 1 : 0); }) && B.on.every(function (v) { return v <= 1; });
      L.w8n = (L.w8n || 0) + 1;   // 使用者要求：錯了 30 次（約 4 分鐘的量）就算通過
      if (ok || L.w8n > W8MAX) { if (!ok) G().sys('你們已經試了很多次，箱子終於有了反應……通往下一關的門打開了。'); clearStage(s); return; } if (!MW.BOT || !MW.BOT.settled || MW.BOT.settled()) { L.tries = (L.tries || 0) + 1; L.w8 = 1; } wrong(s); return; }
    return c.next('看來你們還沒找到那 5 個箱子。請想想別的組合。只能有 5 個人站在箱子上，而且如果移動了可能就不算答案，請記住這點。加油！');
  }
  function stage9(c) {
    var s = 9; if (!L) return c.ok('無對話'); if (cleared(s)) return c.next('快往下一關吧，傳送點已經開了！'); if (!isLdr()) return c.next('請讓#b隊長#k來跟我說話。');
    if (!L.st[s]) { L.st[s] = 1; return c.ok('你好，歡迎來到#b頭目關卡#k。打倒那個平台上的拉茲鼠，讓阿里沙現身，然後打倒牠！'); }
    return ask(KEY).then(function (n) { if (n < 1) return c.next('請打倒阿里沙，把牠的#b#t4001023##k帶來給我。');
      takeAll(KEY, 1); clearStage(9); L.done = 1; L.bonusT = Date.now() + BONUS * 1000; send({ k: 'lbonus', t: L.bonusT }); G().enterMap(BONUSM, 'st00'); });   // 原著 clearPQ：計時改成 1 分鐘、全隊傳到獎勵關
  }
  function bonusNpc(c) { return c.yesNo('要離開獎勵關嗎？').then(function (y) { if (!y) return c.ok('明智的選擇。誰不想要#b獎勵關#k裡免費的楓幣呢？'); c.warp(LAST, 'st00'); }); }
  function arturo(c) { if (!L) return c.next('要回到#m221024500#的話，請往這邊走。').then(function () { c.warp(RECRUIT); });
    return c.next('恭喜你們封住了次元的裂縫！為了感謝你們的努力，我有一份禮物要送給你。請收下這個獎勵。').then(function () {
      if (!G().pqReward(c, REW)) return; G().announce('組隊任務完成：次元的裂縫'); clean(); L = null; G().save(); c.warp(RECRUIT); }); }
  function anderson(c) { var m = G().mapId;
    if (m === EXIT) return c.next('要回到報名的地方，請往這邊走。').then(function () { c.warp(RECRUIT); });
    return c.yesNo('一旦離開這張地圖，想再挑戰就得從頭開始。你還是要離開嗎？').then(function (y) { if (y) { leave(); c.warp(EXIT, 'st00'); } }); }
  // ---------- 傳送點：過關才能進下一關（原著 lpq0～lpq7） ----------
  var NEXT = { 922010100: [1, '922010200'], 922010200: [2, '922010300'], 922010300: [3, '922010400'], 922010400: [4, '922010500'], 922010500: [5, '922010600'], 922010600: [5, '922010700', 6], 922010700: [7, '922010800'], 922010800: [8, '922010900'] };
  function portal(mid) { return function () { var X = NEXT[mid]; if (!L || !cleared(X[0])) { G().sys('有某種封印擋住了這扇門。'); return; }
    if (X[2] && !cleared(X[2])) { if (isLdr()) clearStage(X[2]); else { L.clr[X[2]] = 1; send({ k: 'lclr6' }); } } G().snd('portal'); G().enterMap(X[1], 'st00'); }; }   // 原著 playPortalSound：過得去才有傳送音效
  // ---------- 地圖：通往下一關的門改成原著腳本；只出現一次的怪物（mobTime −1）不重生；打不倒的怪物 ----------
  function patch(mid) { var M = MW.MAPS[mid], D = MW.MSMAP.data[mid]; if (!M || !D || M._lpq) return; M._lpq = 1; M.noResp = 1;   /* 原著 LudiPQ.js：關卡地圖都不重生（respawnStages 是空的） */
    if (mid === '922010700') mobArt('m9300010'); if (mid === '922010900') mobArt('m9300012');
    (M.portals || []).forEach(function (p) { if (p.id === 'next00' && NEXT[mid]) { p.to = '__sc:lpq' + mid; p.sc = 'lpq' + mid; } });
    var once = {}; (D.life.mobs || []).forEach(function (x) { if (x[3] === -1) once[x[1] + ',' + x[2]] = 1; });
    (M.spawns || []).forEach(function (s) { if (once[s[1] + ',' + s[2]] && !/_once$/.test(s[0])) { var k = s[0] + '_once'; if (!MW.MOBS[k]) { MW.MOBS[k] = Object.assign({}, MW.MOBS[s[0]], { resp: 1e9 }); MW.DROPS[k] = MW.DROPS[s[0]]; } s[0] = k; } }); }
  // ---------- 電腦隊員（mw-bot.js 呼叫）：撿通行證交給隊長；第 8 關輪流站箱子組合 ----------
  // ---------- 第 4 關黑暗房間：電腦隊員自己分頭進適合的房間（使用者要求：組隊任務以完成任務為第一優先） ----------
  //   401～403：異次元暗影之眼 ×1（物防 470、魔防 70 → 法師類）；404：異次元黑暗之眼 ×2、405：×1（魔防 470、四屬性抗 → 物理類）
  //   隊長不在的房間沒有載入地圖，電腦隊員在那裡的戰鬥用原著公式換算：每秒平均傷害（含走動、打空）打倒房間裡的怪 → 通行證交給隊長；怪物碰撞傷害、喝藥、倒下也照算
  //   隊長走進某個房間，在那間的電腦隊員就實際出現在那裡；第 4 關過了就全部回到隊長身邊
  var ROOMS = { '922010401': [9300008, 1], '922010402': [9300008, 1], '922010403': [9300008, 1], '922010404': [9300014, 2], '922010405': [9300014, 1] }, VR = {};
  function mobKey(id) { return Object.keys(MW.MOBS).filter(function (k) { return MW.MOBS[k].id === id; })[0]; }
  function botDps(b, id) { b.dps4 = b.dps4 || {}; if (b.dps4[id] != null) return b.dps4[id]; var t = mobKey(id); if (!t) return 0; var m = { type: t, hp: 1e9, x: 0, y: 0, h: 50 }, A = MW.BOTB.atk(b, m); if (!A) return (b.dps4[id] = 0);
    var s = 0; for (var i = 0; i < 40; i++) MW.BOTB.hits(b, m, A).forEach(function (v) { s += v; }); return (b.dps4[id] = s / 40 / (A.S.delay || 0.8) * 0.7); }   // 0.7：走位、對準的時間
  // 原著：怪物不會重生 → 每間房的怪物打完就沒了（401～405 共 6 隻＝要交的 6 張）；VR 記每間還剩幾隻
  function vr4(r) { var R = ROOMS[r], D = MW.MOBS[mobKey(R[0])]; return VR[r] || (VR[r] = { hp: D.hp, left: R[1] }); }
  // 第 5 關：501～505 每間 4 個通行證箱子（506 是積木章魚的陷阱房，不去）
  var ROOMS5 = ['922010501', '922010502', '922010503', '922010504', '922010505'];
  function left5(r) { var R = (L.R[r] = L.R[r] || []), n = 0; rlist(r).forEach(function (x, i) { if (x[0] === '2202003' && (R[i] || 0) < rlast(x[0])) n++; }); return n; }
  function assign(T, st) { var B2 = T.bots().filter(function (b) { return !b.dead && !b.away && b.mode === 'auto'; }), load = {};
    var rooms = st === 4 ? Object.keys(ROOMS).filter(function (r) { return vr4(r).left > 0; }) : ROOMS5.filter(function (r) { return left5(r) > 0; }); rooms.forEach(function (r) { load[r] = 0; });
    B2.forEach(function (b) { if (b.rm && rooms.indexOf(b.rm) >= 0) load[b.rm]++; });
    B2.filter(function (b) { return !b.rm || rooms.indexOf(b.rm) < 0; }).map(function (b) { return [b, st === 4 ? botDps(b, 9300008) : 1, st === 4 ? botDps(b, 9300014) : 1]; }).sort(function (x, y) { return Math.max(y[1], y[2]) - Math.max(x[1], x[2]); }).forEach(function (q) {
      var best = null, bv = -1; rooms.forEach(function (r) { var v = st === 4 ? (ROOMS[r][0] === 9300008 ? q[1] : q[2]) * vr4(r).left / (1 + load[r]) : left5(r) / (1 + load[r]); if (v > bv) { bv = v; best = r; } });
      q[0].rm = best; if (best) { load[best]++; G().sys(q[0].n + ' 去了' + ((MW.MAPS[best] || {}).n || '房間') + (st === 4 ? '（' + MW.MOBS[mobKey(ROOMS[best][0])].n + '）' : '（打通行證箱子）'), 'exp'); } }); }
  function give1(b, what) { var g = G(), it = g.mkItem(PASS); if (it) { it.q = 1; g.addItem(it); g.sys(b.n + ' ' + what + '，把通行證交給你', 'exp'); } }
  // 隊長所在的房間：怪物數量跟 VR 對齊（別人在別的房間打倒的怪，進來時就不在了）；隊長在房間裡打倒的也記到 VR
  function sync4(mid) { var g = G(); if (!ROOMS[mid] || !MW.MSMAP.data[mid] || !MW.MSMAP.data[mid]._ok) return; var v = vr4(mid), A = Object.keys(g.mobs).map(function (k) { return g.mobs[k]; }).filter(function (m) { return !m.dead && MW.MOBS[m.type].id === ROOMS[mid][0]; });
    if (!v.seen && A.length) { v.seen = 1; while (A.length > v.left) { var m = A.pop(); delete g.mobs[m.id]; } return; }
    if (v.seen && A.length < v.left) v.left = A.length; }
  var TRAP = '922010201'; function trapOpen() { var A = '922010200', R = L.R[A] || [], ok = false; rlist(A).forEach(function (x, i) { if (x[0] === '2200002' && (R[i] || 0) >= rlast(x[0])) ok = true; }); return ok && left5(TRAP) > 0; }
  K.room = function (b, dt, T) { var g = G(), mid = g.mapId, st = stageOf(mid);
    var s2 = st === 2 && mid === '922010200';   /* 使用者要求：陷阱房沒打完隊長就出來，電腦隊員自己留在陷阱房打完、撿完交給隊長 */
    if (!L || !isLdr() || (st !== 4 && st !== 5 && !s2) || cleared(st) || b.dead || b.away || b.mode !== 'auto') { if (b.rm) { b.rm = null; b.dps4 = null; } return false; }
    if (st === 4) sync4(mid); else if (s2) { if (b.rm && b.rm !== TRAP) b.rm = null; } else if (b.rm && ROOMS5.indexOf(b.rm) < 0) b.rm = null; if (st === 4 && b.rm && !ROOMS[b.rm]) b.rm = null;
    if (!b.rm || (st === 4 ? vr4(b.rm).left <= 0 : left5(b.rm) <= 0)) { b.rm = null; if (s2) { if (trapOpen() && T.bots().filter(function (x) { return x.rm === TRAP; }).length < Math.min(2, left5(TRAP))) { b.rm = TRAP; g.sys(b.n + ' 留在塔的陷阱，把剩下的箱子打完', 'exp'); } } else assign(T, st); }
    if (!b.rm || b.rm === mid) return false;   // 隊長在同一間（或沒有房間可去）：實際出現在這裡
    var o = g.others[b.id]; if (o) { o.m = b.rm; o.seen = g.t; o.hp = b.hp; }
    if (st === 5 || s2) { if ((MW.QD && MW.QD.count ? MW.QD.count(4001022) : 0) >= NEED[st]) return true;   // 已經夠交了：不用再打
      b.vt = (b.vt || 0) + dt * (b.spd || 1); if (b.vt >= 30) { b.vt = 0; var r5 = b.rm, R = (L.R[r5] = L.R[r5] || []); rlist(r5).some(function (x, i) { if (x[0] === '2202003' && (R[i] || 0) < rlast(x[0])) { R[i] = rlast(x[0]); send({ k: 'lrs', m: r5, i: i, s: R[i], by: meId(), a: 0 }); return true; } return false; });
        give1(b, '在' + ((MW.MAPS[r5] || {}).n || '房間') + '打破了箱子'); } return true; }   // 原著的房間是很高的塔：爬上去、打 4 下、撿卡片，一個箱子約 30 秒
    var R4 = ROOMS[b.rm], D = MW.MOBS[mobKey(R4[0])], v = vr4(b.rm);
    if (v.left > 0) { v.hp -= botDps(b, R4[0]) * dt; if (v.hp <= 0) { v.left--; v.hp = D.hp; give1(b, '在房間裡打倒了' + D.n); } }
    b.vh = (b.vh || 0) + dt; if (b.vh > 3) { b.vh = 0; var hit = MW.BOTB.taken(b, D.atk, false, { type: mobKey(R4[0]), x: 0, y: 0, h: 50 }); if (v.left > 0 && hit > 0 && Math.random() < 0.5) b.hp -= hit;   // 約一半時間被碰到
      if (b.hp < b.hm * 0.4 && (b.potT || 0) < g.t) { b.hp = Math.min(b.hm, b.hp + Math.round(b.hm * 0.5)); b.potT = g.t + 5; }
      if (b.hp <= 0) { b.hp = 0; b.dead = 1; b.deadT = g.t; b.deadRet = EXIT; b.away = EXIT; b.rm = null; g.sys(b.n + ' 在房間裡倒下了', 'exp'); } }
    return true; };
  K.need = function (s) { return NEED[s]; }; K.open = function (mid) { if (!L) return 0; var R = L.R[mid] || []; return rlist(mid).filter(function (x, i) { return x[0] !== '2201002' && x[0] !== '2201003' && x[0] !== '2200002' && (R[i] || 0) < rlast(x[0]); }).length; }; K.left5 = function (r) { return L ? left5(r) : 0; }; K.vr4 = function () { return VR; };
  K.botItem = function (id) { return id === PASS || id === KEY || id === PASS7; };
  // 丟道具的箱子（第 7 關羅姆巴德、第 9 關阿里沙）：電腦隊員撿到箱子要的通行證就自己拿去丟到箱子上（玩家不用幫忙）
  function dropBoxes(mid) { if (!RA) return []; return rlist(mid).map(function (r, i) { return i; }).filter(function (i) { var A = RA.r[ART[rlist(mid)[i][0]]], ev = A && A[0] && A[0].ev; return ev && ev.type === 100 && rstate(mid, i) < rlast(rlist(mid)[i][0]); }); }
  function boxWant(mid, i) { var A = RA.r[ART[rlist(mid)[i][0]]]; return 'o' + A[0].ev.item; }
  function passOnBox(mid, i) { var g = G(), p = rpos(mid, i); return Object.keys(g.drops).some(function (k) { var d = g.drops[k]; return d.item && d.item.id === boxWant(mid, i) && Math.abs(d.x - p.x) < 40 && Math.abs(d.y - p.y) < 50; }); }
  K.botKeep = function (b, id) { var mid = G().mapId; return !!L && isLdr() && dropBoxes(mid).some(function (i) { return boxWant(mid, i) === id; }); };
  function botCarry(b, dt, T) { var g = G(), mid = g.mapId, c = b.carry; if (!c || !c.length) return null;
    var L2 = dropBoxes(mid).filter(function (i) { return boxWant(mid, i) === c[0] && !passOnBox(mid, i) && !T.bots().some(function (x) { return x !== b && x.carryI === i; }); });
    if (!L2.length) { if (!dropBoxes(mid).some(function (i) { return boxWant(mid, i) === c[0]; })) { var it = g.mkItem(c.shift()); if (it) { g.addItem(it); g.sys(b.n + ' 把' + MW.ITEMS[it.id].n + '交給你', 'exp'); } } b.carryI = null; return null; }   // 箱子都觸發了：交給隊長
    var i = b.carryI != null && L2.indexOf(b.carryI) >= 0 ? b.carryI : L2.sort(function (a, c2) { var p = rpos(mid, a), q = rpos(mid, c2); return (Math.abs(p.x - b.x) + Math.abs(p.y - b.y)) - (Math.abs(q.x - b.x) + Math.abs(q.y - b.y)); })[0]; b.carryI = i;
    var p = rpos(mid, i), sg = g.segAt(p.x, p.y, 14), py = sg ? sg.y : p.y;
    if (b.seg && Math.abs(b.x - p.x) < 14 && Math.abs(b.y - py) < 14) { var it2 = g.mkItem(c.shift(), true); if (it2) { it2.q = 1; var id = 'B' + Date.now().toString(36) + Math.floor(Math.random() * 1e5), dr = { id: id, x: Math.round(p.x), y: Math.round(py), fx: Math.round(p.x), fy: Math.round(py), owner: null, t0: g.t, item: it2, pop: 0, pd: 1 };
      g.drops[id] = dr; NET().send('dr', { m: mid, add: [{ id: id, x: dr.x, y: dr.y, fx: dr.fx, fy: dr.fy, owner: null, item: it2, pd: 1 }] }); } b.carryI = null; return {}; }
    return T.goTo(b, { x: p.x, y: py, tol: 6 }, dt) || {}; }
  // 打箱子：沒有通行證可撿時，走到還沒破的箱子旁邊打（電腦隊員都在隊長的畫面上，由隊長記錄箱子狀態）
  function botBox(b, dt, T) { var g = G(), mid = g.mapId; if (!L || !isLdr() || !rlist(mid).length) return null;
    var cr = botCarry(b, dt, T); if (cr) return cr;
    // 地上有卡片：只有離那張卡片最近的電腦隊員去撿，其他人繼續打箱子（使用者要求：最大效率，不要全部擠在一起）
    var AB = T.bots().filter(function (x) { return x.mode === 'auto' && !x.dead && x.m === mid && !(x.rm && x.rm !== mid); }), dist = function (x, d) { return Math.abs(x.x - d.x) + Math.abs(x.y - d.y) * 3; };
    var item = Object.keys(g.drops).some(function (k) { var d = g.drops[k]; if (!d.item || d.pd || !K.botItem(d.item.id) || !T.reachable(b, d.x, d.y)) return false; if (g.t - d.t0 > 8) return true; var near = AB.filter(function (x) { return T.reachable(x, d.x, d.y); }).sort(function (x, y) { return dist(x, d) - dist(y, d); })[0]; return near === b; });
    if (item) return null;
    var open = rlist(mid).map(function (r, i) { return i; }).filter(function (i) { var id = rlist(mid)[i][0]; return id !== '2201002' && id !== '2201003' && rstate(mid, i) < rlast(id); });
    // 陷阱房的箱子打完、卡片撿完：3 秒後全隊回到第 2 階段（出口在很高的地方，電腦隊員帶大家出來打一般箱子）
    if (mid === '922010201' && !open.length && !Object.keys(g.drops).some(function (k) { var d = g.drops[k]; return d.item && K.botItem(d.item.id); })) {   /* 卡片也要撿完才出去 */ if (!L.trapOutT) L.trapOutT = g.t; else if (g.t - L.trapOutT > 3) { L.trapOutT = 0; g.sys('陷阱房的箱子都打完了，大家回到第 2 階段。'); send({ k: 'lwarp', from: mid, to: '922010200' }); g.enterMap('922010200', 'st00'); } return {}; }
    if (!open.length) return null;
    // 分工：有怪的地圖，單數號的電腦隊員負責打怪（打不到怪才來打箱子），雙數號的負責箱子
    var autos = T.bots().filter(function (x) { return x.mode === 'auto' && !x.dead; }), kk = autos.indexOf(b);
    if (kk % 2 === 1 && T.hunt) { var hh = T.hunt(b, dt); if (hh) { b.rxI = null; return hh; } }
    var sk = b.rxSkip || (b.rxSkip = {}), mine = b.rxI != null && open.indexOf(b.rxI) >= 0 && !(sk[b.rxI] > g.t) ? b.rxI : null;
    if (mine == null) { var taken = function (i) { return T.bots().filter(function (x) { return x !== b && x.rxI === i; }).length * 2500; };   // 分散去打不同的箱子
      var trap = function (i) { return rlist(mid)[i][0] === '2200002' ? -1e5 : 0; };   // 陷阱箱子先打：大家進陷阱房打完，再回來打一般箱子
      var C = open.filter(function (i) { var p = rpos(mid, i); return !(sk[i] > g.t) && T.reachable(b, p.x, p.y); }).sort(function (i, j) { var p = rpos(mid, i), q = rpos(mid, j); return (Math.abs(p.x - b.x) + Math.abs(p.y - b.y) * 3 + taken(i) + trap(i)) - (Math.abs(q.x - b.x) + Math.abs(q.y - b.y) * 3 + taken(j) + trap(j)); });
      if (!C.length) return null; mine = b.rxI = C[0]; b.rxT0 = g.t; b.rxB = null; }
    var p = rpos(mid, mine), dx = p.x - b.x, dy = Math.abs(p.y - b.y);
    if (b.seg && dy < 40 && Math.abs(dx) < 70 && Math.abs(dx) > 15) { b.face = dx > 0 ? 1 : -1; b.rxT0 = g.t; return { atk: 1 }; }
    var dd = Math.abs(dx) + dy; if (b.rxB == null || b.rxBI !== mine || dd < b.rxB - 20) { b.rxB = dd; b.rxBI = mine; b.rxT0 = g.t; }   // 有越來越近（例如正在爬很長的繩子）就繼續
    if (g.t - (b.rxT0 || g.t) > 25) { sk[mine] = g.t + 20; b.rxI = null; b.rxB = null; return {}; }   // 25 秒都沒有更靠近：先換別的箱子
    // 站在箱子旁邊、同一個踏板上（窄踏板：靠近一點站；旁邊沒有踏板的話目標會落到下面的平台，走不到箱子）
    var side = b.x < p.x ? -1 : 1, sx = null; [40, 30, 22, 18].some(function (o) { return [side, -side].some(function (d) { var q = g.segAt(p.x + d * o, p.y, 8); if (q && Math.abs(q.y - p.y) < 12) { sx = p.x + d * o; return true; } return false; }); });
    if (sx == null) sx = p.x + side * 40;
    return T.goTo(b, { x: sx, y: p.y, tol: 4 }, dt) || {}; }
  K._rp = function (mid) { return rlist(mid).map(function (r, i) { return rpos(mid, i); }); };   // 測試用：箱子座標
  // 電腦隊員出手時（mw-bot.js attack 呼叫）：面前的箱子被打一下
  K.botHit = function (b, rng) { var g = G(), mid = g.mapId; if (!L || !isLdr() || !rlist(mid).length) return; var best = -1, bd = 1e9;
    rlist(mid).forEach(function (r, i) { var id = r[0]; if (id === '2201002' || id === '2201003' || rstate(mid, i) >= rlast(id)) return; var p = rpos(mid, i), dx = (p.x - b.x) * b.face, dy = Math.abs(p.y - b.y);
      if (dx > -25 && dx < Math.min(rng, 300) && dy < 55 && dx < bd) { bd = dx; best = i; } });
    if (best >= 0) hitR(mid, best, meId()); };
  // 第 8 關：原著沒有提示；照使用者要求由一名電腦隊員在聊天回報進度、給隊長建議（不說出答案）
  var SAID = {};
  function botSay(b, t) { var g = G(), o = g.others[b.id]; if (o) { o.say = t; o.sayT = g.t; } g.chat.push({ t: b.n + '：' + t, cls: 'chat', ts: g.t }); if (g.chat.length > 60) g.chat.shift(); if (MW.UI) MW.UI.chatDirty = 1; NET().send('ch', { n: b.n, t: t }); }
  function say8(b, key, t, gap) { var g = G(); if (SAID[key] != null && (gap == null || g.t - SAID[key] < gap)) return; SAID[key] = g.t; botSay(b, t); }
  function talk8(b, n, need, autos) { var g = G(), t = L.tries || 0;
    if (L.w8) { L.w8 = 0; if (n && t >= n) say8(b, 'all' + L.o8 + t, '依照大家現在站的位置，能排的 ' + n + ' 種組合都試過了，答案不在裡面。隊長，請換一個箱子站（或離開箱子），我們重新排。');
      else say8(b, 'w' + L.o8 + t, '第 ' + t + ' 次不對。我們換下一種排法（這個站法共 ' + n + ' 種，還剩 ' + Math.max(0, n - t) + ' 種）。'); return; }
    if (need > autos.length) { say8(b, 'need' + L.o8, '箱子上要剛好站 5 個人，我們電腦只有 ' + autos.length + ' 個。隊長，請你也站上一個箱子。', 30); return; }
    if (n && t >= n) return;
    var rdy = autos.slice(0, need).every(function (x) { return x.spotting && x.onSpot; });
    if (rdy) say8(b, 'r' + L.o8 + t, '大家都站好了（第 ' + (t + 1) + ' 種排法）。隊長，請去跟 NPC 說話確認。'); }
  K.botThink = function (b, dt, T) { var g = G(); if (L && g.mapId !== '922010800') return botBox(b, dt, T); if (!L || g.mapId !== '922010800' || cleared(8)) return null;
    var A = areas(), occ = [], P = g.pl, hum = [{ x: P.x, y: P.y, air: !P.seg }].concat(Object.keys(g.others).map(function (k) { return g.others[k]; }).filter(function (o) { return !o.bot && o.m === g.mapId; }).map(function (o) { return { x: o.x, y: o.y, air: o.a === 'jump' || o.a === 'climb' }; }));
    A.forEach(function (a, i) { if (hum.some(function (h) { return !h.air && h.x >= a.x0 && h.x <= a.x1 && h.y >= a.y0 - 4 && h.y <= a.y1 + 4; })) occ.push(i); });
    var free = A.map(function (a, i) { return i; }).filter(function (i) { return occ.indexOf(i) < 0; }), need = Math.max(0, 5 - occ.length);
    var autos = T.bots().filter(function (x) { return x.mode === 'auto' && !x.dead; }), k = autos.indexOf(b), C = T.combos(free, need);
    if (k === 0) { var ok8 = occ.join(','); if (L.o8 !== ok8) { L.o8 = ok8; L.tries = 0; L.w8 = 0; } talk8(b, C.length, need, autos); }
    var co = C[(L.tries || 0) % Math.max(1, C.length)] || [];
    if (k >= 0 && k < need && co[k] != null) { var a = A[co[k]], x = (a.x0 + a.x1) / 2, s = g.segs.filter(function (s) { return x >= s.x0 && x <= s.x1 && s.y >= a.y0 - 6 && s.y <= a.y1 + 6; })[0];
      var mv = T.goTo(b, { x: x, y: s ? s.y : a.y1, tol: Math.max(4, (a.x1 - a.x0) / 2 - 8) }, dt); b.spotting = 1; b.onSpot = mv ? 0 : g.t; return mv || {}; }
    b.spotting = 0; var sp = g.map.spawnAt || [100, 100]; return T.goTo(b, { x: sp[0] + 40 + k * 26, y: sp[1], tol: 20 }, dt) || {}; };
  // ---------- 掛上遊戲 ----------
  var hook = setInterval(function () {
    var g = G(), N = NET(); if (!g || !g.attack || !g.update || !N || !N.handlers || !N.handlers.pq || !MW.MSMAP || !MW.MSMAP.world || !window.MW_NPCSCR_ADD || !window.MW_PSCR_ADD || !g.hitChance) return; clearInterval(hook);
    MW_NPCSCR_ADD({ 2040034: redSign, 2040036: balloon(1), 2040037: balloon(2), 2040038: balloon(3), 2040039: balloon(4), 2040040: balloon(5), 2040041: stage6, 2040042: balloon(7), 2040043: stage8, 2040044: stage9,
      2040045: bonusNpc, 2040035: arturo, 2040047: anderson });
    var PS = {}; Object.keys(NEXT).forEach(function (m) { PS['lpq' + m] = portal(m); }); MW_PSCR_ADD(PS);
    var pq0 = N.handlers.pq; N.on('pq', function (d, from) { if (d && d.k === 'lclr6') { if (L) L.clr[6] = 1; return; } if (onMsg(d, from)) return; return pq0.apply(this, arguments); });
    var ld = MW.MSMAP.load; MW.MSMAP.load = function (id) { return ld.apply(this, arguments).then(function (r) { if (inEvent(id) || id === EXIT) patch(String(id)); return r; }); };
    var at = g.attack; g.attack = function (sk) { var r = at.apply(this, arguments); if (r && L && rlist(g.mapId).length) { var J = g.job(), S = sk && MW.SKILLS[sk], rg2 = S ? (S.range || J.range) : J.range; tryHit(rg2 > 150 ? 300 : 90); } return r; };
    var hc = g.hitChance; g.hitChance = function (D) { if (D && D.inv) return 0; return hc.apply(this, arguments); };   // 原著 invincible：打不倒的積木巨人王
    var wd = MW.MSMAP.world; MW.MSMAP.world = function (c, l) { var r = wd.apply(this, arguments); try { drawR(c, l); } catch (e) { } return r; };
    var up = g.update; g.update = function (dt) { var r = up.apply(this, arguments); if (L) { dropCheck(); if (g.mapId !== K._m) { K._m = g.mapId; if (inEvent(g.mapId) && !isLdr() && party()) send({ k: 'lrq' }, party().ldr); if (rlist(g.mapId).length) rload(); } } return r; };
    setTimeout(function () { var D = MW.MOBS.m9300013; if (D) D.inv = 1; }, 0);
    setInterval(function () { var S = MW.QD && MW.QD.scr; if (S && S[2040034] !== redSign) S[2040034] = redSign; }, 1000);   // 蓋掉天空之城、玩具城模組裡「還沒開放」的紅色告示牌
  }, 100);
})();
