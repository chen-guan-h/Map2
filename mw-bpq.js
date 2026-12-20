// ==========================================================================
// 頭目組隊任務（原著 v83 地圖 970030000～970032700，Boss Rush）：流程照 HeavenMS／Cosmic 腳本
//   （event/BossRushPQ.js、npc/9000021、9000037、9000038、portal/raid_stage、raid_rest、raidout）
//   入口：城鎮裡的「嘎嘎」→ 特別訓練中心（大廳）；隊長找喵喵探員報名（使用者要求 1～30 人，不限等級，電腦隊員也算人數）
//   27 關，每關一隻頭目；打倒全部怪物才能走傳送點；每 5 關到一個休息處（共 5 個）
//   時間：進場 5 分鐘；隊長在休息處確認繼續時，時間重設為「休息處編號 × 4 分鐘」；時間到全隊回大廳（沒有獎勵）
//   休息處：走傳送點離開＝領該休息處等級的獎勵（隊長要等其他人先離開）；打倒第 27 關找喵喵探員＝最高等級獎勵
//   獎勵：每人從該等級清單隨機抽 1 樣（使用者要求照原著）；裝備、消耗、裝飾、其他欄位都要至少空 1 格
//   倒下：復活回大廳＝離開這次任務（電腦隊員倒下也一樣離開）；中途找喵喵探員可以放棄
// ==========================================================================
(function () {
  var MW = window.MW;
  var LOBBY = '970030000', FIRST = '970030100', LASTM = '970032700', MIN = 1, MAX = 30, T0 = 5 * 60;
  // 原著獎勵（BossRushPQ.js setEventRewards；1～5＝休息處 I～V，6＝全部通關）：[道具, 數量]
  var REW = {
    1: [[1122004, 1], [1012078, 1], [1432008, 1], [1432009, 1], [1032040, 1], [1032009, 1], [1102166, 1], [2070001, 1], [2040002, 1], [2040310, 1], [2040400, 1], [2040600, 1], [2040825, 1], [2040902, 1],
      [2010000, 25], [2010001, 25], [2010002, 25], [2010003, 25], [2010004, 25], [2020001, 25], [2020002, 25], [2020003, 25], [2022020, 25], [2022022, 25],
      [4010000, 2], [4010001, 2], [4010002, 2], [4010003, 2], [4010004, 2], [4010005, 2], [4010006, 2], [4010007, 2], [4003000, 2]],
    2: [[1122003, 1], [1012077, 1], [1012079, 1], [1432014, 1], [1032059, 1], [1032002, 1], [1102191, 1], [2330002, 1], [2040001, 1], [2040311, 1], [2040401, 1], [2040601, 1], [2040824, 1], [2040901, 1],
      [2010000, 60], [2010001, 60], [2010002, 60], [2010003, 60], [2010004, 60], [2020001, 60], [2020002, 60], [2020003, 60], [2022020, 60], [2022022, 60],
      [4020000, 3], [4020001, 3], [4020002, 3], [4020003, 3], [4020004, 3], [4020005, 3], [4020006, 3], [4020007, 3], [4020008, 3], [4003000, 3]],
    3: [[1122002, 1], [1022088, 1], [1012076, 1], [1402029, 1], [1032041, 1], [1032044, 1], [1102167, 1], [2070011, 1], [2040026, 1], [2040030, 1], [2040302, 1], [2040412, 1], [2040702, 1], [2040818, 1],
      [2002028, 2], [2020009, 20], [2020010, 20], [2020011, 20], [2022004, 20], [2022005, 20], [2022025, 20], [2022027, 20], [2022048, 20], [2022049, 20],
      [4010000, 5], [4010001, 5], [4010002, 5], [4010003, 5], [4010004, 5], [4010005, 5], [4010006, 5], [4010007, 5], [4003000, 5]],
    4: [[1122001, 1], [1122006, 1], [1022103, 1], [1442065, 1], [1032042, 1], [1032021, 1], [1102168, 1], [2070005, 1], [2040025, 1], [2040029, 1], [2040301, 1], [2040413, 1], [2040701, 1], [2040817, 1],
      [2002028, 5], [2020009, 45], [2020010, 45], [2020011, 45], [2022004, 45], [2022005, 45], [2022025, 45], [2022027, 45], [2022048, 45], [2022049, 45],
      [4020000, 8], [4020001, 8], [4020002, 8], [4020003, 8], [4020004, 8], [4020005, 8], [4020006, 8], [4020007, 8], [4020008, 8], [4003000, 8]],
    5: [[3010063, 1], [1122018, 1], [1122005, 1], [1022088, 1], [1402013, 1], [1032030, 1], [1032070, 1], [1102046, 1], [2330004, 1], [2041013, 1], [2041016, 1], [2041019, 1], [2041022, 1], [2049100, 1], [2049003, 1],
      [2020012, 15], [2020013, 15], [2020014, 15], [2020015, 15], [2022029, 15], [2022045, 15], [2022068, 15], [2022069, 15], [2022180, 2], [2022179, 2],
      [4004000, 8], [4004001, 8], [4004002, 8], [4004003, 8], [4004004, 8], [4003000, 12]],
    6: [[3010061, 1], [1122018, 1], [1122005, 1], [1022088, 1], [1402013, 1], [1032030, 1], [1032070, 1], [1102046, 1], [2330004, 1], [2041013, 1], [2041016, 1], [2041019, 1], [2041022, 1], [2049100, 1], [2049003, 1],
      [2020012, 25], [2020013, 25], [2020014, 25], [2020015, 25], [2022029, 25], [2022045, 25], [2022068, 25], [2022069, 25], [2022180, 4], [2022179, 4],
      [4004000, 12], [4004001, 12], [4004002, 12], [4004003, 12], [4004004, 12], [4003000, 25]] };
  var LVN = ['', '#m970030001#', '#m970030002#', '#m970030003#', '#m970030004#', '#m970030005#', '最後一關'];
  function G() { return MW.G; } function NET() { return MW.NET; } function Q() { return MW.QUEST; }
  function meId() { return NET().me || 'me'; }
  function party() { return Q() && Q().party; }
  function isLdr() { var p = party(); return !!p && p.ldr === meId(); }
  function humans() { var p = party(); return p ? p.mem.map(function (m) { return m[0]; }).filter(function (x) { return x !== meId() && !/^bot:/.test(x); }) : []; }
  function send(d, to) { if (to) { NET().send('pq', d, to); return; } humans().forEach(function (p) { NET().send('pq', d, p); }); }
  function inEvent(m) { m = +(m || 0); return m >= 970030001 && m <= 970032799; }
  function rest(m) { m = +(m || G().mapId); return m >= 970030001 && m <= 970030010 ? ((m - 1) % 5) + 1 : 0; }   // 原著 evLevel＝((地圖-1) % 5)+1
  function alive() { var g = G(); return Object.keys(g.mobs || {}).filter(function (k) { var m = g.mobs[k]; return m && !m.dead && !(MW.MOBS[m.type] || {}).friendly; }).length; }
  var L = null;   // 進行中：{ end: 結束時間(ms), in }
  var K = MW.BPQ = { on: function () { return !!L; }, state: function () { return L; }, inEvent: inEvent };
  // ---------- 開始、離開、結束 ----------
  function start() { var p = party(), n = 0, ok = true;
    p.mem.forEach(function (m) { if (/^bot:/.test(m[0])) { var b = G().others[m[0]]; if (b && b.m === G().mapId) n++; return; } var o = m[0] === meId() ? { m: G().mapId } : G().others[m[0]]; if (!o || o.m !== G().mapId) { ok = false; return; } n++; });
    if (!ok || n < MIN || n > MAX) return false;
    L = { end: Date.now() + T0 * 1000 }; send({ k: 'Rgo', end: L.end }); G().enterMap(FIRST); return true; }
  function leave() { if (!L) return; L = null; G().save(); }
  function out() { L = null; if (inEvent(G().mapId)) G().enterMap(LOBBY); G().save(); }
  setInterval(function () { var g = G(); if (MW.V83BAR) { if (L) MW.V83BAR.clockEnd = L.end; else if (MW.V83BAR.bpqClk) MW.V83BAR.clockEnd = null; MW.V83BAR.bpqClk = !!L; }
    if (!g || !g.me || !L) return;
    if (inEvent(g.mapId)) L.in = 1; else if (L.in) { leave(); return; }   // 倒下復活回大廳、走出去＝離開這次任務
    if (L.end && Date.now() > L.end) { if (isLdr()) send({ k: 'Rend' }); g.sys('時間到了。'); out(); } }, 1000);
  function onMsg(d, from) { var p = party(); if (!p || !d || !d.k || d.k.charAt(0) !== 'R') return false; if (from !== p.ldr) return true;
    if (d.k === 'Rgo') { if (G().mapId !== LOBBY) return true; L = { end: d.end }; G().enterMap(FIRST); }
    else if (d.k === 'Rtime') { if (L) L.end = d.end; }
    else if (d.k === 'Rwarp') { if (L && inEvent(G().mapId)) { L.end = d.end; G().enterMap(d.to); } }
    else if (d.k === 'Rend') out();
    return true; }
  // ---------- 獎勵：從該等級清單隨機抽 1 樣（原著 giveEventReward） ----------
  function give(lv) { var g = G(), me = g.me; if (!['equip', 'use', 'setup', 'etc'].every(function (t) { return 96 - ((me.inv[t] || []).length) >= 1; })) return false;
    var A = REW[lv].filter(function (x) { return MW.QD.itemKey(x[0]); }); if (!A.length) return true; var x = A[Math.floor(Math.random() * A.length)], k = MW.QD.itemKey(x[0]), D = MW.ITEMS[k];
    if (D.type === 'equip' || /^e/.test(k)) { var it = g.mkItem(k); if (it) g.addItem(it); } else g.addItem({ id: k, q: x[1] });
    g.sys('得到 ' + D.n + (x[1] > 1 ? ' ×' + x[1] : ''), 'exp'); if (MW.UI) MW.UI.slotDirty = 1; return true; }
  var FULLMSG = '請在裝備、消耗、裝飾、其他欄位各空出至少一格，才能領取獎勵。';
  // ---------- NPC ----------
  function gaga(c) {   // 9000021 嘎嘎（城鎮裡的招募員）
    return c.next('嘿，旅行者！我是#p9000021#，我的工作是招募像你這樣、每天都在尋找新挑戰的旅行者。現在我的團隊正在舉辦比賽，徹底考驗冒險家的能力。').then(function () {
      return c.next('這些比賽是#b連續的頭目戰#k，中間有一些休息的地方。需要一些戰略，也要準備足夠的補給品，因為這些頭目都不是普通的對手。'); }).then(function () {
      return c.acceptDecline('如果你覺得自己夠強，可以到我們舉辦比賽的地方，和其他跟你一樣的人一起參加……怎麼樣，你要去嗎？'); }).then(function (ok) {
      if (!ok) return; return c.ok('很好。記住，在那裡你可以組隊，也可以自己一個人挑戰，看你自己。祝你好運！').then(function () { G().me.bpqRet = G().mapId; c.warp(LOBBY, 'out00'); }); }); }
  function agentE(c) {   // 9000037 喵喵探員：大廳報名、關卡中放棄、休息處繼續、全部通關領獎
    var m = +G().mapId, R = rest(m);
    if (m === +LASTM && !alive() && L) return c.ok(isLdr() ? '你們的隊伍完成了這麼驚人的壯舉，#b打倒了所有的頭目#k，恭喜！現在我要把獎勵交給你們，然後送你們出去……' : '恭喜你#b打倒了所有的頭目#k！現在我會依照你的表現給你獎勵，然後送你出去。').then(function () {
      if (!give(6)) return c.ok('請在每個道具欄位都先空出一格。'); G().announce && G().announce('組隊任務完成：頭目組隊任務'); L = null; G().save(); c.warp(LOBBY); });
    if (R) { if (!isLdr()) return c.ok('等隊長跟我打信號再繼續。如果身體不舒服想退出，走那邊的傳送點就會被送出去，還會得到走到這裡的獎勵。');
      var p = party(), here = p.mem.filter(function (x) { return x[0] !== meId(); }).every(function (x) { var o = G().others[x[0]]; if (/^bot:/.test(x[0])) { var b = MW.BOT && MW.BOT.list.filter(function (y) { return y.id === x[0]; })[0]; return !b || b.away || b.m === G().mapId; } return o && o.m === G().mapId; });
      if (!here) return c.ok('請等隊員都到齊再繼續。');
      return c.yesNo('你們的隊伍準備好前往下一個階段了嗎？如果覺得已經夠了，就走傳送點離開，現在正是時候……那麼，你們真的要繼續嗎？').then(function (y) { if (!y || !L) return;
        L.end = Date.now() + R * 4 * 60000; var to = String(970030100 + 500 * R); send({ k: 'Rwarp', to: to, end: L.end }); c.warp(to); }); }   // 原著 restartEventTimer(休息處 × 4 分鐘)
    if (inEvent(m)) return c.yesNo('要放棄這次的挑戰嗎？').then(function (y) { if (!y) return; L = null; G().save(); c.warp(LOBBY); });
    return c.menu('#e#b<組隊任務：頭目組隊任務>#k#n\r\n    人數：' + MIN + '～' + MAX + ' 人\r\n    等級：1～255\r\n    時間限制：' + (T0 / 60) + ' 分鐘\r\n\r\n要和隊員一起合作完成這次遠征，還是你夠勇敢，要自己一個人挑戰？請讓#b隊長#k來跟我說話。#b\r\n#L0#我要參加組隊任務。#l\r\n#L2#我想聽更詳細的說明。#l').then(function (v) {
      if (v === 2) return c.ok('#e#b<組隊任務：頭目組隊任務>#k#n\r\n來自各地的勇敢冒險家來到這裡，測試自己的戰鬥技巧和能力，面對楓之谷裡越來越強大的頭目。和其他冒險家一起合作，或是自己一個人扛起所有的重擔，接受挑戰吧！');
      if (v !== 0) return;
      if (!party()) return c.ok('必須組隊才能參加組隊任務。');
      if (!isLdr()) return c.ok('必須由隊長來跟我說話，才能開始組隊任務。');
      if (!start()) return c.ok('你們現在還不能開始組隊任務：可能是隊伍人數不在範圍內、有隊員不符合參加資格，或有隊員不在這張地圖。'); }); }
  function agentK(c) {   // 9000038 貓咪探員：各等級獎勵清單
    var s = '#b頭目組隊任務#k會依照隊伍在頭目戰走了多遠來給獎勵。注意：每個人#b只能領一次獎勵#k。想看哪一個階段的獎勵？#b\r\n'; for (var i = 1; i <= 6; i++) s += '#L' + i + '#' + LVN[i] + '#l\r\n';
    return c.menu(s).then(function (v) { if (!REW[v]) return; var t = '#b' + LVN[v] + '#k的獎勵如下：\r\n\r\n';
      REW[v].forEach(function (x) { t += '  #i' + x[0] + '#  #t' + x[0] + '#' + (x[1] > 1 ? ' (' + x[1] + ')' : '') + '\r\n'; }); return c.ok(t); }); }
  // ---------- 傳送點 ----------
  function raidStage(pi) { var m = +G().mapId; if (alive()) { pi.msg('請先打倒所有怪物，才能前往下一關。'); return; }
    if (m === +LASTM) { pi.msg('請和喵喵探員說話，領取獎勵。'); return; }
    var to = m % 500 >= 100 ? m + 100 : 970030001 + Math.floor((m - 970030100) / 500); pi.warp(String(to)); }   // 原著 raid_stage.js
  function raidRest(pi) { var R = rest(); if (!R) return; var p = party();
    if (L && isLdr() && p && p.mem.some(function (x) { if (x[0] === meId()) return false; if (/^bot:/.test(x[0])) { var b = MW.BOT && MW.BOT.list.filter(function (y) { return y.id === x[0]; })[0]; return b && !b.away && !b.dead; } var o = G().others[x[0]]; return o && inEvent(o.m); })) {
      pi.msg('你是隊長，要等隊員先離開，或把隊長交給別人，才能離開。'); return; }
    if (!give(R)) { pi.msg(FULLMSG); return; }
    L = null; G().save(); pi.warp(LOBBY); }   // 原著 raid_rest.js
  function raidOut(pi) { var r = G().me.bpqRet || '100000000'; G().me.bpqRet = null; pi.warp(r); }   // 原著 raidout：回到找嘎嘎的地方
  function patch(mid) { var M = MW.MAPS[mid]; if (!M || M._bpq) return; M._bpq = 1; M.noResp = 1;   // 關卡怪物不重生
    (M.portals || []).forEach(function (p) { if (rest(mid) && p.id === 'out00') { p.to = '__sc:raid_rest'; p.sc = 'raid_rest'; } }); }
  // ---------- 掛上遊戲 ----------
  var hook = setInterval(function () {
    var g = G(), N = NET(); if (!g || !g.update || !N || !N.handlers || !N.handlers.pq || !MW.MSMAP || !window.MW_NPCSCR_ADD || !window.MW_PSCR_ADD || !MW.QD) return; clearInterval(hook);
    MW_NPCSCR_ADD({ 9000021: gaga, 9000037: agentE, 9000038: agentK });
    MW_PSCR_ADD({ raid_stage: raidStage, raid_rest: raidRest, raidout: raidOut });
    var pq0 = N.handlers.pq; N.on('pq', function (d, from) { if (onMsg(d, from)) return; return pq0.apply(this, arguments); });
    // 原著 Mob.wz info/revive：頭目倒下時變成別的怪物（第 4 關超級綠水靈 → 11 隻綠水靈）
    var REV = { 9500340: [210100, 210100, 210100, 210100, 210100, 210100, 210100, 210100, 210100, 210100, 210100] };
    var km0 = g.killMob; g.killMob = function (m) { var r = km0.apply(this, arguments); var D = m && MW.MOBS[m.type], L = D && REV[D.id];
      if (L && g.auth && inEvent(g.mapId)) { var x = m.x, y = m.y; L.forEach(function (sid, i) { var o = null; try { o = g.spawnMob(MW.MOBSK && MW.MOBSK.key ? MW.MOBSK.key(sid) : 'm' + sid, x + (i - (L.length - 1) / 2) * 18, y - 5); } catch (e) { } if (o) o.calledBy = m.id; }); } return r; };
    // 自訂：每個頭目血量到 50% 時發動特殊召喚，持續 5 分鐘——每 2 秒叫一次原著召喚怪，同時往目標的反方向移動；第 0～5 分鐘再各叫 12 隻外型相似、等級較低的小怪
    var LOOK = { 9500337: 130101, 9500338: 1130100, 9500339: 2100104, 9500340: 210100, 9500341: 4230101, 9500342: 4230104, 9500343: 9300015, 9500344: 4230113, 9500345: 1210102, 9500346: 5130103, 9500347: 4230121, 9500348: 5100004, 9500349: 9500334, 9500350: 5120500, 9500351: 5120000, 9500352: 6130209, 9500353: 6400008, 9500354: 5110301, 9500355: 8140001, 9500356: 8110300, 9500357: 6300000, 9500358: 8130100, 9500359: 8150300, 9500360: 8150301, 9500361: 8150302, 9500362: 8140300, 9500363: 8150100 };
    function rageL(id) { var S = (MW.MOBSK.data[id] || []).filter(function (k) { return k.s === 200; }), L = [], lim = 0; S.forEach(function (k) { L = L.concat(k.summ); lim = Math.max(lim, k.limit || 0); }); return L.length ? { L: L, lim: lim } : { L: [LOOK[id], LOOK[id], LOOK[id]], lim: 30 }; }
    function prep(id) { var R = rageL(id); R.L.concat([LOOK[id]]).forEach(function (sid) { MW.MOBSK.art(sid); if (!MW.MOBATK || !MW.MOBATK.has || MW.MOBATK.has[sid]) MW.MOBSK.load('mw-moba-' + sid + '.js?v=1'); }); }
    function cnt(f) { return Object.keys(g.mobs).filter(function (i) { var o = g.mobs[i]; return !o.dead && (!f || f(o)); }).length; }
    function put(m, sid, n, tag) { n = Math.min(n, 80 - cnt()); for (var i = 0; i < n; i++) { var o = null; try { o = g.spawnMob(MW.MOBSK.key(sid), m.x + (i - (n - 1) / 2) * 14, m.y - 5) || g.spawnMob(MW.MOBSK.key(sid), m.x, m.y - 5) || g.spawnMob(MW.MOBSK.key(sid), g.pl.x + (i - (n - 1) / 2) * 14, g.pl.y - 5);   /* 頭目被逼到牆邊時，叫在頭目腳下 */ } catch (e) { } if (o) { o[tag] = m.id; o.regenT = g.t; } } }
    setInterval(function () { if (!g.auth || !inEvent(g.mapId) || !MW.MOBSK || !MW.MOBSK.art) return;
      Object.keys(g.mobs).forEach(function (i) { var m = g.mobs[i], D = m && MW.MOBS[m.type], id = D && D.id; if (!LOOK[id] || m.calledBy) return;
        if (!m._rp) { m._rp = 1; prep(id); }
        if (m.dead) { m.flee = 0; return; }
        if (!m.rage) { if (m.hp / (m.hpMax || D.hp) > 0.5) return; m.rage = { t0: g.t, s: -9, w: -1 }; }
        var R = m.rage, e = g.t - R.t0; if (e > 300) { m.flee = 0; return; }
        m.flee = 1; if (!m.aggro || !(m.aggroT > g.t)) { m.aggro = meId(); m.aggroT = g.t + 3; }
        if (g.t - R.s >= 2) { R.s = g.t; var Q = rageL(id), n = Q.lim - cnt(function (o) { return o.calledBy === m.id; }); if (n > 0) Q.L.slice().sort(function () { return Math.random() - 0.5; }).slice(0, n).forEach(function (sid) { put(m, sid, 1, 'calledBy'); }); }
        var w = Math.min(5, Math.floor(e / 60)); while (R.w < w) { R.w++; put(m, LOOK[id], 12, 'rageBy'); } }); }, 250);
    var sndL = 0; setInterval(function () { if (!sndL && inEvent(g.mapId)) { sndL = 1; var e = document.createElement('script'); e.src = 'mw-ms-sndbpq.js?v=2'; document.head.appendChild(e); } }, 2000);   // 頭目、召喚怪的原著聲音
    var ld = MW.MSMAP.load; MW.MSMAP.load = function (id) { return ld.apply(this, arguments).then(function (r) { if (inEvent(id) || String(id) === LOBBY) patch(String(id)); return r; }); };
  }, 100);
})();
