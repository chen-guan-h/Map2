// ==========================================================================
// 任務、組隊、組隊任務（做法參考 HeavenMS 私服：Quest.wz 的接取條件／完成條件／獎勵、KerningPQ 的關卡流程）
//   任務：NPC 對話接取；條件＝等級、前置任務；目標＝擊倒怪物、收集道具、到訪地圖；獎勵＝經驗、楓幣、道具
//   組隊：最多 6 人；隊員在同一張地圖打怪時，其他隊員另外得到 30% 經驗（點對點連線，隊長負責名單）
//   組隊任務（照原著墮落城市組隊任務）：30 分鐘、5 關；NPC（拉克里斯、克羅特、妮拉）、對話、題目、過關效果、傳送點、獎勵照原著 Cosmic 腳本（對話翻成中文）
// ==========================================================================
(function () {
  var MW = window.MW, Q = MW.QUEST = { EXP_K: 3 };   // 任務、組隊任務的經驗倍率
  function G() { return MW.G; } function NET() { return MW.NET; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // ---------- 道具（組隊任務用） ----------
  // ---------- 任務資料 ----------
  // need: lv、pre（前置任務）；goal: kill {怪物: 數量}、item {道具: 數量}、visit [地圖]；rew: exp、meso、items [[道具, 數量]]
  Q.LIST = {
    q1: { n: '新手的第一步', npc: 'chief', need: { lv: 1 }, goal: { kill: { frog: 10 } }, rew: { exp: 60, meso: 200, items: [['potR', 10]] },
      say: ['嫩葉原野的嫩寶越來越多，連路都快被擋住了。', '去原野擊倒 10 隻嫩寶，順便熟悉一下怎麼戰鬥吧。'], done: '做得好！這些藥水拿去，下次冒險用得到。' },
    q2: { n: '藥水的材料', npc: 'lily', need: { lv: 2 }, goal: { item: { o4000019: 10 } }, rew: { exp: 90, meso: 300, items: [['potR', 15], ['potB', 5]] },
      say: ['店裡的紅色藥水快賣完了，我需要一些材料。', '幫我收集 10 個嫩寶掉的「嫩寶殼」好嗎？'], done: '太感謝了！這些是剛做好的藥水，送你。' },
    q3: { n: '試刀', npc: 'iron', need: { lv: 4, pre: 'q1' }, goal: { kill: { opossum: 15, slimeG: 10 } }, rew: { exp: 260, meso: 600, items: [['scW60', 1]] },
      say: ['想要好武器，先證明你配得上它。', '擊倒藍寶 15 隻、紅寶 10 隻再回來。'], done: '刀法有點樣子了。這張武器卷軸給你，好好用。' },
    q4: { n: '藍寶殼的訂單', npc: 'keeper', need: { lv: 5 }, goal: { item: { o4000000: 20 } }, rew: { exp: 320, meso: 1500 },
      say: ['倉庫接了一張藍寶殼的訂單，可是我走不開。', '藍寶身上掉的「藍寶殼」，幫我湊 20 個。'], done: '剛好湊齊！這是說好的酬勞。' },
    q5: { n: '轉職前的試煉', npc: 'mentor', need: { lv: 7 }, goal: { kill: { spore: 20 } }, rew: { exp: 450, meso: 800, items: [['potO', 10]] },
      say: ['轉職之前，要先學會面對成群的敵人。', '去擊倒 20 隻菇菇寶貝，我在這裡等你。'], done: '你準備好了。等級到了就來找我轉職吧。' },
    q6: { n: '菇菇仔出沒', npc: 'chief', need: { lv: 7, pre: 'q1' }, goal: { kill: { slimeB: 25 } }, rew: { exp: 700, meso: 1200, items: [['potO', 15]] },
      say: ['最近原野上方出現大量菇菇仔，村民都不敢出門。', '請你擊倒 25 隻菇菇仔。'], done: '村子又恢復平靜了，謝謝你！' },
    q7: { n: '綠菇菇的威脅', npc: 'chief', need: { lv: 10, pre: 'q6' }, goal: { kill: { slimeR: 30 } }, rew: { exp: 1600, meso: 2500, items: [['sBoots', 1]] },
      say: ['菇菇仔少了，綠菇菇卻跑出來了。', '牠們更強，擊倒 30 隻綠菇菇，小心行事。'], done: '了不起！這雙皮靴給你，跑得更快。' },
    q8: { n: '頭目討伐', npc: 'iron', need: { lv: 50, pre: 'q3' }, goal: { kill: { slimeP: 1 } }, rew: { exp: 3000, meso: 5000, items: [['hBand', 1]] },
      say: ['弓箭手村旁邊的「別人的家」住著菇菇王，每 30 分鐘出現一次。', '找幾個夥伴組隊，把牠打倒。'], done: '真的打倒了！這條頭巾是勇者的證明。' },
    q9: { n: '送信到弓箭手村', npc: 'lily', need: { lv: 3 }, goal: { visit: ['henesys'] }, rew: { exp: 200, meso: 500 },
      say: ['我有一封信要給弓箭手村的朋友。', '往東經過嫩葉原野、維多利亞港就到了。到了弓箭手村再回來告訴我。'], done: '謝謝你跑這一趟！' },
    q10: { n: '旅行者', npc: 'keeper', need: { lv: 5, pre: 'q9' }, goal: { visit: ['lith', 'henesys', 'ellinia', 'kerning'] }, rew: { exp: 1000, meso: 2000, items: [['potW', 10]] },
      say: ['年輕時我走遍了維多利亞島的四個主城。', '維多利亞港、弓箭手村、魔法森林、墮落城市，都去看看吧。'], done: '看過世界的人，眼神就是不一樣。' },
    // 原著任務（Quest.wz 的 NPC、條件、目標、獎勵；任務名稱與對話是我寫的中文，不是原著台詞）
    k2088: { n: '蘑菇研究的理由', npc: 'o1012111', o: 2088, need: { lv: 10 }, goal: { item: { o4000001: 40, o4000011: 10 } }, rew: { exp: 300, items: [['potR', 25]] },
      say: ['我在研究菇菇的生態，需要一些樣本。', '幫我帶 40 個菇菇仔的蓋子和 10 個菇菇孢子來。'], done: '樣本很完整，謝謝你！' },
    k28267: { n: '我需要一把傘', npc: 'o1010100', o: 28267, need: { lv: 14, job: ['sword', 'arcane', 'ranger', 'shade', 'brawler'] }, goal: { item: { o4000012: 20 } }, rew: { exp: 1600 },
      say: ['雨下個不停，我想用綠菇菇的蓋子做把傘。', '可以幫我收集 20 個綠菇菇的蓋子嗎？'], done: '這樣就不怕淋雨了，謝謝！' },
    k28221: { n: '展現你的實力 1', npc: 'o9201118', o: 28221, need: { job: ['ranger'] }, goal: { kill: { slimeB: 30 } }, rew: { exp: 1000 },
      say: ['想跟我學？先證明你的箭術。', '去打倒 30 隻菇菇仔。'], done: '身手不錯。' },
    k28222: { n: '展現你的實力 2', npc: 'o9201118', o: 28222, need: { job: ['ranger'] }, goal: { item: { o4000001: 20 } }, rew: { exp: 1000 },
      say: ['帶 20 個菇菇仔的蓋子回來給我看看。'], done: '很好，你通過考驗了。' },
    k28200: { n: '更嚴格的訓練 1', npc: 'o9201120', o: 28200, need: { job: ['shade'] }, goal: { kill: { slimeB: 30 } }, rew: { exp: 1000 },
      say: ['盜賊靠的是速度。', '去打倒 30 隻菇菇仔，越快越好。'], done: '速度還行。' },
    k28201: { n: '更嚴格的訓練 2', npc: 'o9201120', o: 28201, need: { job: ['shade'] }, goal: { item: { o4000001: 20 } }, rew: { exp: 1000 },
      say: ['帶 20 個菇菇仔的蓋子來。'], done: '訓練結束，你進步了。' },
    k28183: { n: '嚴格的修行 3', npc: 'o9201121', o: 28183, need: { job: ['arcane'] }, goal: { kill: { stump: 30 } }, rew: { exp: 600 },
      say: ['魔法師也要鍛鍊實戰。', '去打倒 30 隻木妖。'], done: '魔力控制得不錯。' },
    k28184: { n: '嚴格的修行 4', npc: 'o9201121', o: 28184, need: { job: ['arcane'] }, goal: { item: { o4000003: 20 } }, rew: { exp: 600 },
      say: ['帶 20 根樹枝回來。'], done: '修行完成！' },
    // 原著任務（第二批：勇士之部落、各職業一轉後的訓練；條件、目標、獎勵照 Quest.wz，名稱與對話是我寫的中文）
    k2082: { n: '木妖的恐怖傳說', npc: 'o1022007', o: 2082, need: { lv: 10 }, goal: { kill: { stump: 50 } }, rew: { exp: 300 },
      say: ['村子外面的木妖越來越多，晚上還會發出怪聲。', '幫我打倒 50 隻木妖好嗎？'], done: '這下可以安心睡覺了。' },
    k2122: { n: '曼吉與秘密組織', npc: 'o1022002', o: 2122, need: { lv: 18 }, goal: { kill: { darkaxe: 10 } }, rew: { exp: 1400 },
      say: ['……你想知道我們的事？', '先去西部岩山打倒 10 隻黑斧木妖，證明你的實力。'], done: '還不錯，我記住你了。' },
    k28280: { n: '【討伐】掃蕩蝸牛', npc: 'o1022007', o: 28280, need: { job: ['sword', 'arcane', 'ranger', 'shade', 'brawler'] }, goal: { kill: { opossum: 10, slimeG: 10 } }, rew: { exp: 800 },
      say: ['蝸牛把田裡的菜都吃光了。', '幫我打倒藍寶、紅寶各 10 隻。'], done: '田裡總算安靜了，謝謝！' },
    k2128: { n: '初心劍士的訓練 1', npc: 'o1022000', o: 2128, need: { job: ['sword'] }, goal: { kill: { stump: 20 } }, rew: { exp: 590, items: [['potR', 30], ['potB', 30]] },
      say: ['成為劍士只是開始。', '先去打倒 20 隻木妖。'], done: '很好，繼續保持。' },
    k2129: { n: '初心劍士的訓練 2', npc: 'o1022000', o: 2129, need: { job: ['sword'], pre: 'k2128' }, goal: { kill: { stump: 50 } }, rew: { exp: 610, items: [['potO', 30], ['potB', 30]] },
      say: ['這次要打倒 50 隻木妖。'], done: '力量漸漸跟上了。' },
    k2130: { n: '初心劍士的訓練 3', npc: 'o1022000', o: 2130, need: { job: ['sword'], pre: 'k2129' }, goal: { kill: { stump: 80 } }, rew: { exp: 645, items: [['potW', 30], ['potB', 50]] },
      say: ['耐力也很重要，打倒 80 隻木妖。'], done: '不錯的耐力。' },
    k2131: { n: '初心劍士的最後訓練', npc: 'o1022000', o: 2131, need: { job: ['sword'], pre: 'k2130' }, goal: { kill: { darkstump: 15 } }, rew: { exp: 840, items: [['potW', 50], ['potB', 50]] },
      say: ['最後的訓練：打倒 15 隻黑木妖。'], done: '你已經是合格的劍士了。' },
    k28162: { n: '拜見訓練教官', npc: 'o1022000', end: 'o9201119', o: 28162, need: { job: ['sword'], pre: 'k2131' }, goal: {}, rew: { exp: 200 },
      say: ['村裡有位叫「沉默之狼」的教官，去找他吧。'], done: '……你就是新來的？' },
    k28163: { n: '進階訓練 1', npc: 'o9201119', o: 28163, need: { job: ['sword'], pre: 'k28162' }, goal: { kill: { darkstump: 30 } }, rew: { exp: 1200 },
      say: ['……打倒 30 隻黑木妖再來。'], done: '……還可以。' },
    k2140: { n: '初心盜賊的訓練 1', npc: 'o1052001', o: 2140, need: { job: ['shade'] }, goal: { kill: { stump: 20 } }, rew: { exp: 590, items: [['potR', 30], ['potB', 30]] },
      say: ['盜賊靠的是速度和準度。', '先去打倒 20 隻木妖。'], done: '動作還算俐落。' },
    k2141: { n: '初心盜賊的訓練 2', npc: 'o1052001', o: 2141, need: { job: ['shade'], pre: 'k2140' }, goal: { kill: { stump: 50 } }, rew: { exp: 610, items: [['potO', 30], ['potB', 30]] },
      say: ['這次打倒 50 隻木妖。'], done: '越來越快了。' },
    k2142: { n: '初心盜賊的訓練 3', npc: 'o1052001', o: 2142, need: { job: ['shade'], pre: 'k2141' }, goal: { kill: { stump: 80 } }, rew: { exp: 645, items: [['potW', 30], ['potB', 50]] },
      say: ['打倒 80 隻木妖，訓練就告一段落。'], done: '你已經是合格的盜賊了。' },
    k2193: { n: '初心海盜的訓練 1', npc: 'o1090000', o: 2193, need: { job: ['brawler'] }, goal: { kill: { pig: 11 } }, rew: { exp: 590, items: [['potR', 30], ['potB', 30]] },
      say: ['海盜要先學會實戰。', '去打倒 11 隻肥肥。'], done: '拳頭有力！' },
    k2194: { n: '初心海盜的訓練 2', npc: 'o1090000', o: 2194, need: { job: ['brawler'], pre: 'k2193' }, goal: { kill: { pig: 26 } }, rew: { exp: 610, items: [['potO', 30], ['potB', 30]] },
      say: ['這次打倒 26 隻肥肥。'], done: '進步很快。' },
    k2195: { n: '初心海盜的訓練 3', npc: 'o1090000', o: 2195, need: { job: ['brawler'], pre: 'k2194' }, goal: { kill: { pig: 43 } }, rew: { exp: 645, items: [['potW', 30], ['potB', 50]] },
      say: ['最後打倒 43 隻肥肥。'], done: '你已經是合格的海盜了。' }
  };
  function st() { var me = G().me; return me.quests || (me.quests = {}); }
  Q.state = function (id) { var s = st()[id]; return s ? s.st : null; };
  function canTake(id) { var D = Q.LIST[id], me = G().me; return !D.off && !Q.state(id) && me.lv >= (D.need.lv || 1) && (!D.need.pre || Q.state(D.need.pre) === 'done') && (!D.need.job || D.need.job.indexOf(me.job) >= 0); }
  function count(id) { var n = 0, me = G().me; ['use', 'etc', 'setup', 'equip'].forEach(function (t) { (me.inv[t] || []).forEach(function (x) { if (x.id === id) n += x.q || 1; }); }); return n; }
  function prog(id) { var D = Q.LIST[id], S = st()[id] || {}, L = [], ok = true;
    Object.keys(D.goal.kill || {}).forEach(function (m) { var c = Math.min((S.k || {})[m] || 0, D.goal.kill[m]); if (c < D.goal.kill[m]) ok = false; L.push(MW.MOBS[m].n + ' ' + c + '/' + D.goal.kill[m]); });
    Object.keys(D.goal.item || {}).forEach(function (it) { var c = Math.min(count(it), D.goal.item[it]); if (c < D.goal.item[it]) ok = false; L.push(MW.ITEMS[it].n + ' ' + c + '/' + D.goal.item[it]); });
    (D.goal.visit || []).forEach(function (m) { var v = (S.v || {})[m]; if (!v) ok = false; L.push((MW.MAPS[m] ? MW.MAPS[m].n : m) + (v ? ' ✓' : ' 未到訪')); });
    return { ok: ok, txt: L.join('、') }; }
  function rewTxt(R) { var L = []; if (R.exp) L.push('經驗 ' + R.exp * Q.EXP_K); if (R.meso) L.push('楓幣 ' + R.meso); (R.items || []).forEach(function (x) { L.push(MW.ITEMS[x[0]].n + '×' + x[1]); }); return L.join('、'); }
  function take(id) { if (!canTake(id)) return; st()[id] = { st: 'on', k: {}, v: {} }; var D = Q.LIST[id]; if (D.goal.visit && D.goal.visit.indexOf(G().mapId) >= 0) st()[id].v[G().mapId] = 1; G().sys('接受任務「' + D.n + '」', 'exp'); G().snd && G().snd('ok'); G().save(); }
  function finish(id) {
    var D = Q.LIST[id], S = st()[id]; if (!S || S.st !== 'on' || !prog(id).ok) return; var me = G().me; if (D.done) G().sys((MW.NPCS[D.end || D.npc] || {}).n + '：' + D.done);
    Object.keys(D.goal.item || {}).forEach(function (it) { take2(it, D.goal.item[it]); });
    S.st = 'done'; if (D.rew.meso) me.meso = (me.meso || 0) + D.rew.meso; (D.rew.items || []).forEach(function (x) { var it = G().mkItem(x[0]); if (MW.ITEMS[x[0]].type !== 'equip') it.q = x[1]; G().addItem(it); });
    if (D.rew.exp) G().gainExp(D.rew.exp * Q.EXP_K / (G().rates ? G().rates.exp : 1), false);   // 任務經驗 10 倍
    G().announce('任務完成「' + D.n + '」：' + rewTxt(D.rew)); G().fxAdd && G().fxAdd('buff', G().pl.x, G().pl.y, 1, 0); G().snd && G().snd('ok'); G().save();
  }
  function take2(id, n) { var me = G().me; ['etc', 'use', 'setup'].forEach(function (t) { var L = me.inv[t] || []; for (var i = L.length - 1; i >= 0 && n > 0; i--) if (L[i].id === id) { var d = Math.min(n, L[i].q || 1); L[i].q = (L[i].q || 1) - d; n -= d; if (L[i].q <= 0) L.splice(i, 1); } }); }
  // 擊倒怪物、到訪地圖
  Q.onKill = function (type) { var S = st(), ch = false; Object.keys(S).forEach(function (id) { var s = S[id], D = Q.LIST[id]; if (!D || s.st !== 'on' || !D.goal.kill || !D.goal.kill[type]) return; s.k[type] = (s.k[type] || 0) + 1; if (s.k[type] <= D.goal.kill[type]) { ch = true; G().sys('「' + D.n + '」' + MW.MOBS[type].n + ' ' + s.k[type] + '/' + D.goal.kill[type], 'exp'); } }); if (ch) G().save(); };
  // 組隊任務關卡：一進地圖怪物就全部出現（原著關卡開始時怪物已在場上）
  function pqSpawnNow(mid) { var M = MW.MAPS[mid], g = G(); if (!M || !M.pq || !M.spawns) return; M.spawns.forEach(function (s, i) { g.spawnT[i] = g.t; }); }   // 進關卡時全部立刻出現（不等重生秒數）
  Q.onMap = function (mid) { pqSpawnNow(mid); var S = st(); Object.keys(S).forEach(function (id) { var s = S[id], D = Q.LIST[id]; if (D && s.st === 'on' && D.goal.visit && D.goal.visit.indexOf(mid) >= 0 && !(s.v || {})[mid]) { (s.v = s.v || {})[mid] = 1; G().sys('「' + D.n + '」到訪 ' + MW.MAPS[mid].n, 'exp'); } }); };
  // NPC 頭上的任務記號：! 可接、… 進行中、? 可交
  Q.mark = function (npc) { var r = ''; Object.keys(Q.LIST).forEach(function (id) { var D = Q.LIST[id], s = Q.state(id), fin = (D.end || D.npc) === npc; if (s === 'on' && fin && prog(id).ok) r = '?'; else if (!r && D.npc === npc && canTake(id)) r = '!'; else if (!r && s === 'on' && fin) r = '…'; }); return r; };
  // NPC 對話裡的任務按鈕
  Q.npcHtml = function (npc) {
    var H = '';
    Object.keys(Q.LIST).forEach(function (id) { var D = Q.LIST[id], s = Q.state(id); if (D.npc !== npc && D.end !== npc) return;   // 原著有些任務找另一位 NPC 完成（end）
      if (s === 'on' && (D.end || D.npc) === npc) { var p = prog(id); H += '<div class="det" style="margin:6px 0"><b>【進行中】' + esc(D.n) + '</b><br>' + esc(p.txt) + (p.ok ? '<br><button class="btn" data-q="fin" data-id="' + id + '">完成任務</button>' : '') + '</div>'; }
      else if (D.npc === npc && canTake(id)) H += '<div class="det" style="margin:6px 0"><b>【可接】' + esc(D.n) + '</b><br>' + D.say.map(esc).join('<br>') + '<br><small>獎勵：' + esc(rewTxt(D.rew)) + '</small><br><button class="btn" data-q="take" data-id="' + id + '">接受任務</button></div>';
    });
    return H;
  };
  // ---------- 組隊 ----------
  var P = Q.party = null;   // { id, ldr, mem: [[peer, 名字]] }
  function meId() { return NET().me || 'me'; }
  function bcast(k, d) { if (!Q.party) return; Q.party.mem.forEach(function (m) { if (m[0] !== meId()) NET().send('pt', Object.assign({ k: k }, d || {}), m[0]); }); }
  function setParty(p) { Q.party = p; MW.UI && MW.UI.st.win === 'party' && MW.UI.render(); }
  // 使用者要求：組隊上限 30 人（含電腦隊員；原本 12）。第一次同行、玩具城組隊任務各自仍限 12 人
  function humans(p) { return p ? p.mem.filter(function (m) { return !/^bot:/.test(m[0]); }).length : 0; }
  Q.humans = humans;
  Q.create = function () { if (Q.party) return; setParty({ id: meId() + '-' + Date.now().toString(36), ldr: meId(), mem: [[meId(), G().me.name]] }); G().sys('建立了隊伍', 'exp'); };
  Q.invite = function (pid) { if (!Q.party) Q.create(); if (Q.party.ldr !== meId()) { G().sys('只有隊長可以邀請'); return; } if (Q.party.mem.length >= 30) { G().sys('隊伍已滿 30 人'); return; } NET().send('pt', { k: 'inv', id: Q.party.id, nm: G().me.name }, pid); G().sys('已邀請 ' + ((G().others[pid] || {}).n || '玩家')); };
  Q.leave = function () { if (!Q.party) return; G().me.ptyLeft = Q.party.id; if (Q.party.ldr === meId()) bcast('dis'); else NET().send('pt', { k: 'lv' }, Q.party.ldr); setParty(null); G().sys('離開了隊伍'); };
  var inv = null;
  // 原著組隊視窗（mw-v83ul.js）用：收到的邀請、接受／拒絕、隊長踢人
  Q.invitation = function () { return inv; };
  Q.answer = function (ok) { if (ok && inv && !Q.party) NET().send('pt', { k: 'acc', id: inv.id, nm: G().me.name }, inv.from); inv = null; };
  Q.kick = function (pid) { var p = Q.party; if (!p || p.ldr !== meId() || pid === meId()) return; var m = p.mem.filter(function (x) { return x[0] === pid; })[0]; if (!m) return;
    p.mem = p.mem.filter(function (x) { return x[0] !== pid; }); bcast('ros', { p: p }); NET().send('pt', { k: 'ros', p: p }, pid); setParty(p); G().sys(m[1] + ' 被踢出隊伍'); };
  function onPt(d, from) {
    var p = Q.party;
    if (d.k === 'inv') { if (p) { NET().send('pt', { k: 'busy' }, from); return; } inv = { id: d.id, from: from, nm: d.nm }; G().sys(d.nm + ' 邀請你加入隊伍（開「組隊」視窗接受）', 'exp'); MW.UI && MW.UI.st.win === 'party' && MW.UI.render(); return; }
    if (d.k === 'busy') { G().sys('對方已經有隊伍了'); return; }
    if (d.k === 'acc' && p && p.ldr === meId() && d.id === p.id && p.mem.length < 30 && !p.mem.some(function (m) { return m[0] === from; })) { p.mem.push([from, d.nm]); bcast('ros', { p: p }); setParty(p); G().sys(d.nm + ' 加入了隊伍', 'exp'); return; }
    if (d.k === 'ros') { if (!p && G().me && G().me.ptyLeft === d.p.id) { NET().send('pt', { k: 'lv' }, from); return; }   /* 自己退出過的隊伍：隊長離線時沒收到，現在補告訴他 */ if (d.p.mem.some(function (m) { return m[0] === meId(); })) setParty(d.p); else if (p && p.id === d.p.id) setParty(null); return; }
    if (d.k === 'lv' && p && p.ldr === meId()) { p.mem = p.mem.filter(function (m) { return m[0] !== from; }); bcast('ros', { p: p }); NET().send('pt', { k: 'ros', p: p }, from); setParty(p); return; }
    if (d.k === 'dis' && p && p.ldr === from) { setParty(null); G().sys('隊伍解散了'); if (pq) pqEnd(); return; }
    if (d.k === 'xp' && p) { G().gainExp(d.e, true); return; }
    if (d.k === 'pchk') { if (p && p.ldr === meId() && p.mem.some(function (m) { return m[0] === from; })) NET().send('pt', { k: 'ros', p: p }, from); else NET().send('pt', { k: 'pno', id: d.id }, from); return; }   // 重登的隊員問隊長：隊伍還在嗎？
    if (d.k === 'pno' && p && p.id === d.id && p.ldr === from) { setParty(null); G().sys('隊伍已經解散了'); return; }
  }
  function onLeave(pid) { var p = Q.party; if (!p) return; if (p.ldr === pid) { var nl = p.mem.filter(function (m) { return !/^bot:/.test(m[0]) && m[0] !== pid && (m[0] === meId() || G().others[m[0]]); })[0];   /* 使用者選 A：隊長斷線，隊長交給下一位在線的真人，電腦隊員由新隊長接手；使用者要求：離線的人仍留在隊伍裡（自己退出、被踢、解散才離開） */
    if (!nl) { setParty(p); return; } p.ldr = nl[0]; G().sys('隊長離線，' + nl[1] + ' 成為新的隊長', 'exp');
    if (nl[0] === meId()) { var got = MW.BOT && MW.BOT.adopt ? MW.BOT.adopt() : {}; p.mem = p.mem.filter(function (m) { return !/^bot:/.test(m[0]) || got[m[0]]; }); bcast('ros', { p: p }); } setParty(p); } else setParty(p); }
  // 組隊經驗：自己擊倒的怪，同地圖的隊員另外得到 30%（原著組隊有額外經驗）
  Q.partyExp = function (e) { var p = Q.party; if (!p) return; p.mem.forEach(function (m) { if (m[0] === meId()) return; var o = G().others[m[0]]; if (o && o.m === G().mapId) NET().send('pt', { k: 'xp', e: Math.max(1, Math.round(e * 0.3)) }, m[0]); }); };
  // ---------- 組隊任務：照原著墮落城市組隊任務（Cosmic scripts：event/KerningPQ.js、npc/9020000.js 拉克里斯、9020001.js 克羅特、9020002.js 妮拉、portal/kpq0～3.js）
  //   30 分鐘、5 關；過關時：原著過關效果與音效、打開通往下一關的門（地圖物件 gate）、全隊得到原著過關經驗 100／200／400／800／1500（組隊任務經驗 3 倍），自己走進傳送點到下一關
  //   第 1 關：隊員各自找克羅特拿問題，收集和答案一樣數量的通行券換通行證，隊長交出 3 張通行證（使用者要求固定 3 張）
  //   第 2～4 關：繩子 4 選 3、平台 5 選 3、木桶 6 選 3，隊長找克羅特確認；第 5 關：10 隻頭目各掉 1 張通行證，隊長交 10 張；之後每個人找克羅特領 1 樣獎勵、進獎勵關
  //   原著 3～4 人、21～30 級；照使用者要求：4 人以上（電腦隊員也算人數）、21 級以上不設上限；通行證以隊伍合計計算（使用者的任務道具規則）
  //   第 2～4 關照原著只有隊長能找克羅特確認；電腦隊員依序換站位組合（隊長確認答錯就換下一組）
  //   原著倒數計時器（Map.wz Obj/etc.img timer）：畫在畫面上方中間（mw-v83bar.js），第 5 關過關後停止 ----------
  var PQ_MIN = 4, PQ_LV = 21, PQ_TIME = 30 * 60, PQ_EXP = [100, 200, 400, 800, 1500], EXIT = '103000890', KERN = '103000000';
  // 原著第 1 關問題（克羅特）
  var QS = [['問題來了。請收集和#b劍士一轉所需的最低等級#k一樣數量的通行券。', 10], ['問題來了。請收集和#b劍士一轉所需的最低力量#k一樣數量的通行券。', 35],
    ['問題來了。請收集和#b法師一轉所需的最低智力#k一樣數量的通行券。', 20], ['問題來了。請收集和#b弓箭手一轉所需的最低敏捷#k一樣數量的通行券。', 25],
    ['問題來了。請收集和#b盜賊一轉所需的最低敏捷#k一樣數量的通行券。', 25], ['問題來了。請收集和#b二轉所需的最低等級#k一樣數量的通行券。', 30],
    ['問題來了。請收集和#b法師一轉所需的最低等級#k一樣數量的通行券。', 8]];
  // 關卡地圖（原著 103000800～103000805；地形、NPC、怪物、傳送點在 mw-msmap.js 依原著 Map.wz 建立）、出口 103000890
  var NM = ['第一關', '第二關', '第三關', '第四關', '最後一關', '獎勵'];
  function blank(n, ms, i) { return { n: n, st: '隱藏地圖', ms: ms, pq: i, w: 2000, h: 1000, spawnAt: [100, 100], ground: [], plat: [], ropes: [], portals: [], npcs: [], deco: [], spawns: [] }; }
  for (var i0 = 1; i0 <= 6; i0++) MW.MAPS['pq' + i0] = blank('第一次同行<' + NM[i0 - 1] + '>', String(103000799 + i0), i0);
  [2, 3, 4, 5].forEach(function (i) { MW.MAPS['pq' + i].noResp = 1; });   // 原著 KerningPQ.js：只有第 1 關和獎勵關每 15 秒補怪，第 2～5 關不補
  MW.MAPS[EXIT] = blank('第一次同行<出口>', EXIT, 0); delete MW.MAPS[EXIT].pq;
  // 原著組隊任務怪物（HeavenMS Mob.wz 數值；圖是 MapleStory.io 下載的原著圖）；掉寶照原著：鱷魚 20% 通行券（×遊戲掉寶倍率 20＝100%）、第 5 關頭目各掉 1 張通行證
  MW.MOBS.pqLig = { n: '鱷魚', id: 9300001, lv: 32, hp: 1000, exp: 120, atk: 110, def: 90, speed: 60, ai: 'walk', art: 'ms_ligator', resp: 15 };   // 原著每 15 秒重生
  MW.MOBS.pqNecki = { n: '小青蛇', id: 9300000, lv: 21, hp: 320, exp: 240, atk: 100, def: 60, speed: 110, ai: 'walk', art: 'ms_necki', resp: 99999 };
  MW.MOBS.pqEye = { n: '詛咒之眼', id: 9300002, lv: 35, hp: 2000, exp: 280, atk: 120, def: 90, speed: 85, ai: 'walk', art: 'ms_curseeye', resp: 99999 };
  MW.MOBS.pqKing = { n: '超級綠水靈', id: 9300003, lv: 40, hp: 8000, exp: 800, atk: 130, def: 160, speed: 80, ai: 'walk', art: 'ms_kingslime', resp: 99999, boss: 1 };
  MW.DROPS.pqLig = { meso: [0, 0], mesoP: -1, items: [['o4001007', 100, 1, 1]] };
  ['pqNecki', 'pqEye', 'pqKing'].forEach(function (k) { MW.DROPS[k] = { meso: [0, 0], mesoP: -1, items: [['o4001008', 100, 1, 1]] }; });
  // 刺菇菇（原著 2110200 數值與原著圖）；掉寶照原著（mw-msmap.js 依原著掉寶資料產生）
  MW.MOBS.pqHorny = { n: '刺菇菇', id: 2110200, lv: 22, hp: 300, exp: 35, atk: 90, def: 30, speed: 80, ai: 'walk', art: 'ms_horny', resp: 15 };
  // 原著獎勵（KerningPQ.js setEventRewards）：每人從清單隨機抽 1 樣
  var REW = [[2040505, 1], [2040514, 1], [2040502, 1], [2040002, 1], [2040602, 1], [2040402, 1], [2040802, 1], [1032009, 1], [1032004, 1], [1032005, 1], [1032006, 1], [1032007, 1], [1032010, 1], [1032002, 1], [1002026, 1], [1002089, 1], [1002090, 1],
    [2000003, 80], [2000001, 80], [2000002, 80], [2000006, 50], [2022003, 5], [2022000, 15], [2000004, 15], [4003000, 30], [4010000, 15], [4010001, 15], [4010002, 15], [4010003, 15], [4010004, 8], [4010005, 8], [4010006, 8], [4010007, 8],
    [4020000, 8], [4020001, 8], [4020002, 8], [4020003, 8], [4020004, 8], [4020005, 8], [4020006, 8], [4020007, 3], [4020008, 3]];
  // 照使用者要求：禮物池加入各種武器攻擊卷軸 60%、10%（單手劍、單手斧、單手棍、短劍、短杖、長杖、雙手劍、雙手斧、雙手棍、槍、矛、弓、弩、拳套、指虎、火槍）
  REW.push([2043001, 1]); REW.push([2043002, 1]); REW.push([2043101, 1]); REW.push([2043102, 1]); REW.push([2043201, 1]); REW.push([2043202, 1]); REW.push([2043301, 1]); REW.push([2043302, 1]); REW.push([2043701, 1]); REW.push([2043702, 1]); REW.push([2043801, 1]); REW.push([2043802, 1]); REW.push([2044001, 1]); REW.push([2044002, 1]); REW.push([2044101, 1]); REW.push([2044102, 1]); REW.push([2044201, 1]); REW.push([2044202, 1]); REW.push([2044301, 1]); REW.push([2044302, 1]); REW.push([2044401, 1]); REW.push([2044402, 1]); REW.push([2044501, 1]); REW.push([2044502, 1]); REW.push([2044601, 1]); REW.push([2044602, 1]); REW.push([2044701, 1]); REW.push([2044702, 1]); REW.push([2044801, 1]); REW.push([2044802, 1]); REW.push([2044901, 1]); REW.push([2044902, 1]); 
  Q.REW = REW;
  // 關卡 2～4 的密碼區（原著 9020001.js 的 stage2Rects／stage3Rects／stage4Rects，原著座標 x, y, 寬, 高）
  var RECTS = { 2: [[-755, -132, 4, 218], [-721, -340, 4, 166], [-586, -326, 4, 150], [-483, -181, 4, 222]],
    3: [[608, -180, 140, 50], [791, -117, 140, 45], [958, -180, 140, 50], [876, -238, 140, 45], [702, -238, 140, 45]],
    4: [[910, -236, 35, 5], [877, -184, 35, 5], [946, -184, 35, 5], [845, -132, 35, 5], [910, -132, 35, 5], [981, -132, 35, 5]] };
  function areaOf(st) { var M = MW.MAPS['pq' + st], D = M && MW.MSMAP && MW.MSMAP.data[M.ms]; if (!D || !RECTS[st]) return [];
    return RECTS[st].map(function (r) { return { x0: r[0] - D.off.x - 2, x1: r[0] + r[2] - D.off.x + 2, y0: r[1] - D.off.y - 3, y1: r[1] + r[3] - D.off.y + 3, rope: st === 2 ? 1 : 0 }; }); }
  var pq = null;   // 隊長：{ t0, n, combo, tries, clr, done, told }；隊員：{ t0, n, clr, done }；兩者都有 q（第 1 關自己的問題）
  function isLdr() { return Q.party && Q.party.ldr === meId(); }
  function pqSend(d) { Q.party && Q.party.mem.forEach(function (m) { if (m[0] !== meId() && !/^bot:/.test(m[0])) NET().send('pq', d, m[0]); }); }
  function pick(n) { return Array.apply(null, Array(n)).map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3); }
  function stageOf() { var m = /^pq(\d)$/.exec(G().mapId || ''); return m ? +m[1] : 0; }
  function cleared(s) { return !!(pq && pq.clr && pq.clr[s]); }
  Q.pq = function () { return pq; }; Q.areaOf = function (st) { return areaOf(st); }; Q.QS = QS; Q.cleared = cleared;
  Q.passNeed = function () { return 3; };   // 使用者要求：固定交 3 張（原著是隊伍人數 − 隊長）
  // ---------- 原著效果：過關（quest/party/clear＋Party1/Clear）、答錯（quest/party/wrong_kor＋Party1/Failed）；圖與音效在 mw-ms-kpq.js（進組隊任務才下載） ----------
  var FX = null, IMC = {};
  function kpqAssets(cb) { if (window.MW_KPQ) { if (cb) cb(); return; } var s = document.getElementById('kpqfx');
    if (!s) { s = document.createElement('script'); s.id = 'kpqfx'; s.src = 'mw-ms-kpq.js?v=81'; document.head.appendChild(s); } if (cb) s.addEventListener('load', function () { cb(); }); }
  function im(u) { var i = IMC[u]; if (!i) { i = IMC[u] = new Image(); i.src = u; } return i; }
  function showFx(k) { kpqAssets(function () { var K = window.MW_KPQ; if (!K) return; (K.fx[k] || []).forEach(function (f) { im(f[0]); }); FX = { k: k, t0: performance.now() };
    if (MW.SND && MW.SND.play) MW.SND.play(K.snd[k === 'clear' ? 'clear' : 'failed'], 0.7); }); }
  var QIM = {}; function qim(u) { var i = QIM[u]; if (!i) { i = QIM[u] = new Image(); i.src = u; } return i; }
  function drawFx(c, R) { if (!FX || !window.MW_KPQ) return; var F = MW_KPQ.fx[FX.k] || [], ms = performance.now() - FX.t0, f = null;
    for (var i = 0; i < F.length; i++) { if (ms < F[i][3]) { f = F[i]; break; } ms -= F[i][3]; } if (!f) { FX = null; return; }
    var I = im(f[0]); if (!I.complete || !I.naturalWidth) return; c.save(); c.setTransform(R.scale, 0, 0, R.scale, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(I, Math.round(R.vw / 2 - f[1]), Math.round(R.vh / 2 - f[2])); c.restore(); }
  // ---------- 過關、答錯 ----------
  Q.showFx = showFx; Q.kpqAssets = kpqAssets;   // 玩具城組隊任務（mw-lpq.js）共用原著過關、答錯效果
  function stageExp(s) { var e = PQ_EXP[s - 1] * Q.EXP_K; if (e) G().gainExp(e / (G().rates ? G().rates.exp : 1), false); }
  function onClr(s) { if (!pq) return; (pq.clr = pq.clr || {})[s] = 1; pq.tries = 0; if (s === 5) pq.done = 1; stageExp(s);
    var ms = String(103000799 + s); if (MW.MSMAP && MW.MSMAP.env) MW.MSMAP.env[ms + '/gate'] = G().t;   // 原著 environmentChange("gate", 2)：門打開
    if (stageOf() === s) showFx('clear');
    if (s < 5 && MW.MSMAP) MW.MSMAP.load(String(103000800 + s)); G().save(); }
  function clearStage(s) { if (!pq || cleared(s)) return; pqSend({ k: 'clr', s: s }); onClr(s); }
  function wrong(s) { pqSend({ k: 'wrong', s: s }); showFx('wrong'); }
  // 第 2～4 關：原著 rectangleStages——每個區域裡的人數要剛好和答案一樣（正確的 3 個各 1 人、其他 0 人）
  function check() { var s = stageOf(); if (!pq || !RECTS[s] || cleared(s)) return null;
    var A = areaOf(s), on = A.map(function () { return 0; }), mid = 'pq' + s;
    function chk(x, y, rope, ground) { for (var i = 0; i < A.length; i++) { var a = A[i]; if (x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1 && (a.rope ? rope : ground)) { on[i]++; return; } } }
    var P = G().pl; chk(P.x, P.y, !!P.rope, !!P.seg && !P.rope);
    Object.keys(G().others).forEach(function (k) { var o = G().others[k]; if (o.m === mid) chk(o.x, o.y, o.a === 'climb', o.a !== 'climb' && o.a !== 'jump'); });
    var co = pq.combo[s], ok = on.every(function (v, i) { return v === (co.indexOf(i) >= 0 ? 1 : 0); });
    if (ok) { clearStage(s); return true; }
    if (!MW.BOT || !MW.BOT.settled || MW.BOT.settled()) pq.tries = (pq.tries || 0) + 1;   // 電腦隊員站好了才換下一組站位
    wrong(s); return false; }
  // ---------- 通行證：隊伍合計（自己＋隊員；電腦隊員拿到就直接交給隊長） ----------
  var CR = {};
  function humansBut() { return Q.party ? Q.party.mem.map(function (m) { return m[0]; }).filter(function (p) { return p !== meId() && !/^bot:/.test(p); }) : []; }
  function askPass() { CR = {}; var peers = humansBut(); if (!peers.length) return Promise.resolve(count('o4001008'));
    peers.forEach(function (p) { NET().send('pq', { k: 'cnt' }, p); });
    return new Promise(function (r) { var t0 = Date.now(), iv = setInterval(function () { if (Object.keys(CR).length >= peers.length || Date.now() - t0 > 900) { clearInterval(iv); var n = count('o4001008'); Object.keys(CR).forEach(function (k) { n += CR[k]; }); r(n); } }, 60); }); }
  function takePass(n) { var mine = Math.min(count('o4001008'), n); if (mine) take2('o4001008', mine); n -= mine;
    Object.keys(CR).forEach(function (p) { if (n <= 0) return; var h = Math.min(CR[p] || 0, n); if (h > 0) { NET().send('pq', { k: 'take', id: 'o4001008', n: h }, p); n -= h; } }); }
  // ---------- 開始、結束 ----------
  function pqStart() { var p = Q.party, me = G().me, gm = false; try { gm = localStorage.getItem('mw_gm') === '1'; } catch (e) { }
    var lv = 0, here = 0; p.mem.forEach(function (m) { var o = m[0] === meId() ? { l: me.lv, m: G().mapId } : G().others[m[0]]; if (!o) return; if ((o.l || 1) >= PQ_LV) lv++; if (o.m === G().mapId) here++; });
    if (!gm && p.mem.length > 12) return { big: 1 };   /* 隊伍上限改 30 人，第一次同行照舊最多 12 人 */ if (!gm && (p.mem.length < PQ_MIN || lv < p.mem.length || here < p.mem.length)) return { lv: lv, here: here };
    pq = { t0: Date.now(), n: p.mem.length, combo: { 2: pick(4), 3: pick(5), 4: pick(6) }, tries: 0, clr: {}, done: 0, told: {} };
    pqSend({ k: 'go', t0: pq.t0, n: pq.n }); enterPq(); return null; }
  function enterPq() { take2('o4001007', 999); take2('o4001008', 999); if (MW.MSMAP) MW.MSMAP.env = {}; kpqAssets(); G().enterMap('pq1'); }
  // 原著：離開組隊任務地圖（妮拉、死亡、時間到）＝退出；隊長在過關前退出，組隊任務結束，全隊送到出口
  function leaveEvent() { if (!pq) return; if (isLdr() && !pq.done) pqSend({ k: 'end' }); take2('o4001007', 999); take2('o4001008', 999); pq = null; G().save(); }
  function pqEnd() { take2('o4001007', 999); take2('o4001008', 999); pq = null; if (/^pq/.test(G().mapId)) G().enterMap(EXIT, 'st00'); G().save(); }
  function onPq(d, from) {
    if (!Q.party) return;
    if (d.k === 'cr') { CR[from] = d.n || 0; return; }
    if (from !== Q.party.ldr) return;
    if (d.k === 'go') { pq = { t0: d.t0, n: d.n, clr: {}, done: 0 }; enterPq(); }
    else if (d.k === 'clr') onClr(d.s);
    else if (d.k === 'wrong') { if (pq && stageOf() === d.s) showFx('wrong'); }
    else if (d.k === 'cnt') NET().send('pq', { k: 'cr', n: count('o4001008') }, from);
    else if (d.k === 'take') take2(d.id, d.n);
    else if (d.k === 'end') pqEnd();
  }
  // 時間到（原著 30 分鐘；第 5 關過關後計時停止）、離開組隊任務地圖
  function clk() { if (MW.V83BAR && !(MW.LPQ && MW.LPQ.on())) MW.V83BAR.clockEnd = pq && !pq.done ? pq.t0 + PQ_TIME * 1000 : null; }   // 玩具城組隊任務進行中時由 mw-lpq.js 管計時器
  setInterval(function () { var g = G(); clk(); if (!g || !g.me || !pq) return;
    if (/^pq/.test(g.mapId)) pq.in = 1; else if (pq.in) { leaveEvent(); return; }
    if (!pq.done && (Date.now() - pq.t0) / 1000 > PQ_TIME) { if (isLdr()) pqSend({ k: 'end' }); pqEnd(); } }, 1000);
  // ---------- 原著 NPC 對話（翻成中文） ----------
  // 拉克里斯（墮落城市）：報名
  function lakelis(c) {
    if (!Q.party) return c.ok('要不要和隊友一起挑戰任務？這裡有許多不靠團隊合作就無法通過的障礙和難題。想挑戰的話，請讓#b隊長#k來跟我說話。');
    if (!isLdr()) return c.ok('想挑戰任務的話，請讓#b隊長#k來跟我說話。');
    var r = pqStart(); if (r && r.big) return c.ok('第一次同行最多 12 人（含電腦隊員）。請先減少隊伍人數。'); if (r) return c.ok('你的隊伍不是 ' + PQ_MIN + ' 人以上的隊伍。請確認所有隊員都在這裡，而且都符合參加資格。我看到等級符合的隊員有 #b' + r.lv + '#k 人，在墮落城市的有 #b' + r.here + '#k 人。如果你覺得不對，請#b重新登入#k，或重新組隊。');
  }
  // 克羅特（第 1～5 關）
  var NTH = { 2: ['第二關', '繩子', '抓', '抓得太低'], 3: ['第三關', '平台', '站', '站得太靠近邊緣'], 4: ['第四關', '木桶', '站', '站得太靠近邊緣'] };
  function reward(c) { if (!G().pqReward(c, REW)) return; G().announce('組隊任務完成：第一次同行'); c.warp('pq6', 'st00'); }   // 購物商城點數（mw-v83cs.js 看這句給點）
  function cloto(c) {
    var s = stageOf(); if (!s || s > 5) return c.ok('無對話');
    if (!pq) return c.ok('請照隊長的指示通過這一關。');
    if (cleared(s)) return s < 5 ? c.next('快往下一關吧，傳送點已經開了！') : c.next('太厲害了！你們通過了所有關卡，來到這裡。這是給你們的一點小獎勵。不過在收下之前，請先確認你的消耗欄和其他欄有空位。').then(function () { reward(c); });
    if (s === 1) {
      if (isLdr()) { var need = Q.passNeed(); return askPass().then(function (n) {
        if (n >= need) { takePass(need); clearStage(1); return c.next('你們收集了 ' + need + ' 張通行證！恭喜過關！我會打開通往下一關的傳送點。到下一關有時間限制，請快一點。祝你們好運！'); }
        return c.next('很抱歉，通行證的數量不夠。你要交給我正確數量的通行證，這次總共是 ' + need + ' 張，才能過關。請讓隊員去解題、收集通行證，再交給你。'); }); }
      if (pq.q === 0) return c.next('謝謝你把通行券帶來。請把通行證交給隊長，繼續下一關。');
      if (pq.q == null) { pq.q = 1 + Math.floor(Math.random() * QS.length); return c.next(QS[pq.q - 1][0]); }
      var Qn = QS[pq.q - 1]; if (count('o4001007') === Qn[1]) { take2('o4001007', Qn[1]); c.gain(4001008, 1); pq.q = 0; return c.next('答對了！你得到了一張#b通行證#k。請把它交給隊長。'); }
      return c.next('很抱歉，答案不對！\\r\\n' + Qn[0]);
    }
    if (s >= 2 && s <= 4) { var T = NTH[s];
      if (!isLdr()) return c.ok('請照隊長的指示通過這一關。');
      if (!pq.told[s]) { pq.told[s] = 1; return c.next('你好，歡迎來到' + T[0] + '。我旁邊有幾個' + T[1] + '。這些' + T[1] + '裡，#b有 3 個連接著通往下一關的傳送點#k。你只要讓#b3 名隊員找到正確的' + T[1] + '，' + T[2] + '在上面#k就可以了。\\r\\n但是，如果' + T[3] + '就不算答案；請待在' + T[1] + '的中間附近，才會被算成正確答案。另外，只能有 3 名隊員在' + T[1] + '上。等他們' + T[2] + '好以後，隊長必須#b點兩下我，確認答案是否正確#k。好了，去找出正確的' + T[1] + '吧！'); }
      if (check()) return c.next('快往下一關吧，傳送點已經開了！');
      return c.next('看來你們還沒找到那 3 個' + T[1] + '。請想想別的組合。只能有 3 個人' + T[2] + '在' + T[1] + '上，而且如果' + T[3] + '可能不算答案，請記住這點。加油！');
    }
    if (!isLdr()) return c.next('歡迎來到第五關，也是最後一關。在地圖上四處走走，就能找到一些頭目怪物。把牠們全部打倒，收集#b通行證#k，然後#b交給隊長#k。完成後，再回來找我領獎勵。');
    return askPass().then(function (n) {
      if (n >= 10) { takePass(10); clearStage(5); return c.next('這是通往最後一關──獎勵關的傳送點。在獎勵關打一般怪物會比較容易。你們有一定的時間可以盡量狩獵，不過也可以隨時透過 NPC 離開。再次恭喜你們通過所有關卡。請讓隊員來找我領獎勵，他們就可以進入獎勵關。保重……'); }
      return c.next('你好，歡迎來到第五關，也是最後一關。在地圖上四處走走，就能找到一些頭目怪物。把牠們全部打倒，收集#b通行證#k，然後交給我。隊員拿到通行證後交給隊長，等#b通行證#k都收集好了再由隊長交給我。這些怪物你可能很熟悉，但牠們可能比你想像的強很多，請小心。祝你們好運！'); });
  }
  // 妮拉（各關、獎勵關、出口）：離開
  function nella(c) { var m = G().mapId;
    if (m === EXIT) return c.next('要回到城市的話，請往這邊走。').then(function () { c.warp(KERN); });
    return c.yesNo(m === 'pq6' ? '準備好離開這張地圖了嗎？' : '一旦離開這張地圖，想再挑戰的話就得從頭開始。你還是要離開嗎？').then(function (y) { if (y) { leaveEvent(); c.warp(EXIT, 'st00'); } }); }
  // 原著傳送點腳本 kpq0～kpq3：過關後才能進下一關
  var rsc = setInterval(function () { if (!window.MW_NPCSCR_ADD || !window.MW_PSCR_ADD) return; clearInterval(rsc);
    MW_NPCSCR_ADD({ 9020000: lakelis, 9020001: cloto, 9020002: nella });
    var P = {}; [0, 1, 2, 3].forEach(function (i) { P['kpq' + i] = function () { if (cleared(i + 1)) G().enterMap('pq' + (i + 2), 'st00'); else G().sys('傳送點還沒有打開。'); }; }); MW_PSCR_ADD(P); }, 100);
  function act(a, id) {
    if (a === 'take') take(id); else if (a === 'fin') finish(id);
    MW.UI.render();
  }
  // ---------- 視窗：任務、組隊 ----------
  function winHtml(w) {
    var me = G().me, H = '';
    if (w === 'quest') {
      var on = Object.keys(Q.LIST).filter(function (id) { return Q.state(id) === 'on'; }), can = Object.keys(Q.LIST).filter(canTake), dn = Object.keys(Q.LIST).filter(function (id) { return Q.state(id) === 'done'; });
      H += '<b style="color:#ffd84a">進行中（' + on.length + '）</b>' + on.map(function (id) { var D = Q.LIST[id], p = prog(id); return '<div class="det" style="margin:4px 0"><b>' + esc(D.n) + '</b>' + (p.ok ? ' <span style="color:#7f7">可完成（找 ' + esc(MW.NPCS[D.end || D.npc].n) + '）</span>' : '') + '<br><small>' + esc(p.txt) + '</small></div>'; }).join('');
      H += '<b style="color:#b8f0ff">可接（' + can.length + '）</b>' + can.map(function (id) { var D = Q.LIST[id]; return '<div class="det" style="margin:4px 0">' + esc(D.n) + '　<small>找 ' + esc(MW.NPCS[D.npc].n) + '</small></div>'; }).join('');
      H += '<b style="color:#aaa">已完成（' + dn.length + '／' + Object.keys(Q.LIST).length + '）</b><div class="det" style="margin:4px 0"><small>' + dn.map(function (id) { return esc(Q.LIST[id].n); }).join('、') + '</small></div>';
      return win('任務', H);
    }
    var p = Q.party;
    if (inv && !p) H += '<div class="det" style="margin:4px 0">' + esc(inv.nm) + ' 邀請你加入隊伍<br><button class="btn" data-q="acc">加入</button><button class="btn g" data-q="dec">拒絕</button></div>';
    if (p) { H += '<b>隊伍成員（' + p.mem.length + '/30）</b>' + p.mem.filter(function (m) { return !/^bot:/.test(m[0]); }).map(function (m) { var o = m[0] === meId() ? { l: me.lv, m: G().mapId, hp: me.hp, hm: G().hpMax() } : G().others[m[0]] || {}; return '<div class="row"><div class="f">' + (m[0] === p.ldr ? '★ ' : '') + esc(m[1]) + ' Lv.' + (o.l || '?') + '　<small>' + esc(MW.MAPS[o.m] ? MW.MAPS[o.m].n : '不在線上') + (o.hm ? '　HP ' + o.hp + '/' + o.hm : '') + '</small></div></div>'; }).join('') + (MW.BOT ? MW.BOT.partyHtml() : '') + '<button class="btn g" data-q="leave">' + (p.ldr === meId() ? '解散隊伍' : '離開隊伍') + '</button>'; }
    else H += '<button class="btn" data-q="create">建立隊伍</button>' + (MW.BOT ? MW.BOT.partyHtml() : '');
    var cand = Object.keys(G().others).filter(function (k) { return !/^bot:/.test(k) && !(p && p.mem.some(function (m) { return m[0] === k; })); });
    if (!p || p.ldr === meId()) H += '<div style="margin-top:8px"><b>房間裡的玩家</b>' + (cand.length ? cand.map(function (k) { var o = G().others[k]; return '<div class="row"><div class="f">' + esc(o.n || '玩家') + ' Lv.' + (o.l || 1) + '</div><button class="btn g" data-q="inv" data-id="' + k + '">邀請</button></div>'; }).join('') : '<div class="det">目前沒有其他玩家</div>') + '</div>';
    H += '<div class="det" style="margin-top:6px;font-size:11px;opacity:.75">隊員在同一張地圖時，你打倒怪物，隊員另外得到 30% 經驗。</div>';
    return win('組隊', H);
  }
  function win(t, b) { return '<div class="win" style="width:min(96vw,460px)"><h3><span>' + t + '</span><button data-a="close">✕</button></h3><div class="wb">' + b + '</div></div>'; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-q]'); if (!t) return; var a = t.getAttribute('data-q'), id = t.getAttribute('data-id');
    if (a === 'create') Q.create(); else if (a === 'leave') Q.leave(); else if (a === 'inv') Q.invite(id);
    else if (a === 'acc' && inv) { NET().send('pt', { k: 'acc', id: inv.id, nm: G().me.name }, inv.from); inv = null; }
    else if (a === 'dec') inv = null; else { act(a, id); return; }
    MW.UI.render();
  });
  // ---------- 掛上遊戲 ----------
  var hook = setInterval(function () {
    var g = G(), N = NET(), U = MW.UI; if (!g || !g.gainExp || !N || !N.handlers || !N.handlers.st || !U || !U.render) return; clearInterval(hook);
    var ge = g.gainExp; g.gainExp = function (e, fromMob, mob) { ge.apply(this, arguments); if (mob) { Q.onKill(mob); if (fromMob) Q.partyExp(e); } };
    var lastMap = null; setInterval(function () { if (g.me && g.mapId && g.mapId !== lastMap) { lastMap = g.mapId; Q.onMap(g.mapId); } }, 500);
    N.on('pt', onPt); N.on('pq', onPq); var l0 = N.handlers.leave; N.on('leave', function (pid) { l0 && l0(pid); onLeave(pid); });
    // 使用者要求：隊伍要保留（除非自己解散、被踢出、退出）——存進角色存檔，重登後回到原本的隊伍，電腦隊員也是同一批
    var rest = null, synced = {}, askT = 0;
    setInterval(function () { var me = g.me; if (!me || !g.map || !N.me) return;
      if (rest !== me) { rest = me; synced = {}; askT = Date.now() + 6000; var d = me.pty; if (d && d.p && !Q.party) { var old = d.me, p0 = JSON.parse(JSON.stringify(d.p)); if (old && old !== meId()) { p0.mem.forEach(function (m) { if (m[0] === old) m[0] = meId(); }); if (p0.ldr === old) p0.ldr = meId(); }
          if (p0.mem.some(function (m) { return m[0] === meId(); })) { setParty(p0); G().sys('回到了原本的隊伍', 'exp');
            if (p0.ldr === meId()) setTimeout(function () { var q = Q.party; if (q && q.ldr === meId() && q.id === p0.id && MW.BOT && MW.BOT.restore) (d.b || []).forEach(function (x) { if (q.mem.some(function (m) { return m[0] === x.id; })) MW.BOT.restore(x); }); }, 4000); } }   // 等 4 秒：如果別人已經接手當隊長，就照他的名單
        return; }
      var p = Q.party, B0 = MW.BOT ? MW.BOT.list : [], prev = (me.pty && me.pty.b) || [];
      me.pty = p ? { me: meId(), p: JSON.parse(JSON.stringify(p)), b: B0.map(function (b) { return { id: b.id, n: b.n, j: b.j2 || b.job, look: b.look, gear: b.gear, bag: b.bag }; }).concat(prev.filter(function (x) { return !B0.some(function (b) { return b.id === x.id; }) && p.mem.some(function (m) { return m[0] === x.id; }); })) } : null;
      if (!p) return;
      if (p.ldr === meId()) p.mem.forEach(function (m) { var k = m[0]; if (k === meId() || /^bot:/.test(k)) return; if (g.others[k]) { if (!synced[k]) { synced[k] = 1; NET().send('pt', { k: 'ros', p: p }, k); } } else delete synced[k]; });   // 隊員上線就把最新名單傳給他
      else if (askT && Date.now() > askT && g.others[p.ldr]) { askT = 0; NET().send('pt', { k: 'pchk', id: p.id }, p.ldr); } }, 1000);
    var r0 = U.render; U.render = function () { var w = U.st.win; if (w === 'quest' || w === 'party') { document.getElementById('winhost').innerHTML = winHtml(w); return; } return r0.apply(this, arguments); };
    // 選單：任務、組隊按鈕
    setInterval(function () { var m = document.getElementById('menu'); if (!m) return; [['quest', '任務'], ['party', '組隊']].forEach(function (x) { if (document.getElementById('mb_' + x[0])) return; var b = document.createElement('button'); b.className = 'mb'; b.id = 'mb_' + x[0]; b.textContent = x[1]; b.onclick = function () { if (U.st.win === x[0]) U.close(); else { U.st.win = x[0]; U.render(); } }; m.insertBefore(b, document.getElementById('mb_set') || null); }); }, 1000);
    // NPC 頭上的任務記號
    var d0 = MW.R.draw; MW.R.draw = function (dt) { d0.apply(this, arguments); var c = MW.R.cx, R = MW.R; if (!c || !g.map) return; c.save(); c.setTransform(R.scale, 0, 0, R.scale, 0, 0); c.translate(Math.round(-g.cam.x + R.vw / 2), Math.round(-g.cam.y + R.vh / 2));
      (g.map.npcs || []).forEach(function (n) { var k = Q.mark(n[0]), F = window.MW_QICON && MW_QICON[{ '!': '0', '…': '1', '?': '2' }[k]]; if (!F) return;   // 原著任務圖示（UI.wz QuestIcon）：燈泡＝可以接、書＝進行中／可以完成
        var N = MW.NPCS[n[0]], A = N && window.MWA.npcs[N.art], top = n[2] - (A ? (A.foot ? A.foot[1] : A.h) * (A.scale || 1) : 80), tot = 0; F.forEach(function (f) { tot += f[3]; }); var ms = (g.t * 1000) % tot, f = F[0];
        for (var i = 0; i < F.length; i++) { if (ms < F[i][3]) { f = F[i]; break; } ms -= F[i][3]; } var I = qim(f[0]); if (I.complete && I.naturalWidth) c.drawImage(I, Math.round(n[1] - f[1]), Math.round(top - 26 - f[2])); });
      c.restore(); drawFx(c, R); };
  }, 100);
})();
