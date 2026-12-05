// ==========================================================================
// 任務、組隊、組隊任務（做法參考 HeavenMS 私服：Quest.wz 的接取條件／完成條件／獎勵、KerningPQ 的關卡流程）
//   任務：NPC 對話接取；條件＝等級、前置任務；目標＝擊倒怪物、收集道具、到訪地圖；獎勵＝經驗、楓幣、道具
//   組隊：最多 6 人；隊員在同一張地圖打怪時，其他隊員另外得到 30% 經驗（點對點連線，隊長負責名單）
//   組隊任務（照原著墮落城市組隊任務）：3～4 人、21～30 級、30 分鐘、5 關（答題通行券、繩子、平台、木桶、超級綠水靈）
//   所有對話文字為本遊戲自寫；只沿用原著的流程設計
// ==========================================================================
(function () {
  var MW = window.MW, Q = MW.QUEST = { EXP_K: 3 };   // 任務、組隊任務的經驗倍率
  function G() { return MW.G; } function NET() { return MW.NET; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // ---------- 道具（組隊任務用） ----------
  MW.ITEMS.pqCoupon = { n: '通行券', type: 'etc', price: 0, d: '嫩葉組隊任務第 1 關用，離開任務時會收回' };
  MW.ITEMS.pqPass = { n: '通行證', type: 'etc', price: 0, d: '答對嚮導的問題得到，交給隊長過關' };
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
  Q.mark = function (npc) { var r = ''; Object.keys(Q.LIST).forEach(function (id) { var D = Q.LIST[id], s = Q.state(id), fin = (D.end || D.npc) === npc; if (s === 'on' && fin && prog(id).ok) r = '?'; else if (!r && D.npc === npc && canTake(id)) r = '!'; else if (!r && s === 'on' && fin) r = '…'; }); if (npc === 'pqguide' && !r) r = '!'; return r; };
  // NPC 對話裡的任務按鈕
  Q.npcHtml = function (npc) {
    var H = '';
    Object.keys(Q.LIST).forEach(function (id) { var D = Q.LIST[id], s = Q.state(id); if (D.npc !== npc && D.end !== npc) return;   // 原著有些任務找另一位 NPC 完成（end）
      if (s === 'on' && (D.end || D.npc) === npc) { var p = prog(id); H += '<div class="det" style="margin:6px 0"><b>【進行中】' + esc(D.n) + '</b><br>' + esc(p.txt) + (p.ok ? '<br><button class="btn" data-q="fin" data-id="' + id + '">完成任務</button>' : '') + '</div>'; }
      else if (D.npc === npc && canTake(id)) H += '<div class="det" style="margin:6px 0"><b>【可接】' + esc(D.n) + '</b><br>' + D.say.map(esc).join('<br>') + '<br><small>獎勵：' + esc(rewTxt(D.rew)) + '</small><br><button class="btn" data-q="take" data-id="' + id + '">接受任務</button></div>';
    });
    if (npc === 'pqguide') H += pqHtml();
    return H;
  };
  // ---------- 組隊 ----------
  var P = Q.party = null;   // { id, ldr, mem: [[peer, 名字]] }
  function meId() { return NET().me || 'me'; }
  function bcast(k, d) { if (!Q.party) return; Q.party.mem.forEach(function (m) { if (m[0] !== meId()) NET().send('pt', Object.assign({ k: k }, d || {}), m[0]); }); }
  function setParty(p) { Q.party = p; MW.UI && MW.UI.st.win === 'party' && MW.UI.render(); }
  // 原著組隊上限 6 人；電腦隊員（自創）不算在裡面
  function humans(p) { return p ? p.mem.filter(function (m) { return !/^bot:/.test(m[0]); }).length : 0; }
  Q.humans = humans;
  Q.create = function () { if (Q.party) return; setParty({ id: meId() + '-' + Date.now().toString(36), ldr: meId(), mem: [[meId(), G().me.name]] }); G().sys('建立了隊伍', 'exp'); };
  Q.invite = function (pid) { if (!Q.party) Q.create(); if (Q.party.ldr !== meId()) { G().sys('只有隊長可以邀請'); return; } if (humans(Q.party) >= 6) { G().sys('隊伍已滿 6 人'); return; } NET().send('pt', { k: 'inv', id: Q.party.id, nm: G().me.name }, pid); G().sys('已邀請 ' + ((G().others[pid] || {}).n || '玩家')); };
  Q.leave = function () { if (!Q.party) return; if (Q.party.ldr === meId()) bcast('dis'); else NET().send('pt', { k: 'lv' }, Q.party.ldr); setParty(null); G().sys('離開了隊伍'); };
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
    if (d.k === 'acc' && p && p.ldr === meId() && d.id === p.id && humans(p) < 6 && !p.mem.some(function (m) { return m[0] === from; })) { p.mem.push([from, d.nm]); bcast('ros', { p: p }); setParty(p); G().sys(d.nm + ' 加入了隊伍', 'exp'); return; }
    if (d.k === 'ros') { if (d.p.mem.some(function (m) { return m[0] === meId(); })) setParty(d.p); else if (p && p.id === d.p.id) setParty(null); return; }
    if (d.k === 'lv' && p && p.ldr === meId()) { p.mem = p.mem.filter(function (m) { return m[0] !== from; }); bcast('ros', { p: p }); NET().send('pt', { k: 'ros', p: p }, from); setParty(p); return; }
    if (d.k === 'dis' && p && p.ldr === from) { setParty(null); G().sys('隊伍解散了'); if (/^pq/.test(G().mapId)) G().enterMap('town'); return; }
    if (d.k === 'xp' && p) { G().gainExp(d.e, true); return; }
  }
  function onLeave(pid) { var p = Q.party; if (!p) return; if (p.ldr === pid) { setParty(null); G().sys('隊長離線，隊伍解散'); if (/^pq/.test(G().mapId)) G().enterMap('town'); } else if (p.ldr === meId() && p.mem.some(function (m) { return m[0] === pid; })) { p.mem = p.mem.filter(function (m) { return m[0] !== pid; }); bcast('ros', { p: p }); setParty(p); } }
  // 組隊經驗：自己擊倒的怪，同地圖的隊員另外得到 30%（原著組隊有額外經驗）
  Q.partyExp = function (e) { var p = Q.party; if (!p) return; p.mem.forEach(function (m) { if (m[0] === meId()) return; var o = G().others[m[0]]; if (o && o.m === G().mapId) NET().send('pt', { k: 'xp', e: Math.max(1, Math.round(e * 0.3)) }, m[0]); }); };
  // ---------- 組隊任務（原著墮落城市組隊任務：30 分鐘、5 關；各關過關另給 100／200／400／800／1500 經驗）
  //   原著剛好 4 人、21～30 級；照使用者要求人數、等級都不設上限：4 人以上（電腦隊員也算人數；組隊上限 6 人不含電腦隊員）、21 級以上 ----------
  var PQ_MIN = 4, PQ_MAX = Infinity, PQ_LV = [21, 9999], PQ_TIME = 30 * 60, PQ_EXP = [100, 200, 400, 800, 1500];
  var QS = [['轉職成劍衛最少要幾級？', 10], ['秘術師最少幾級可以轉職？', 8], ['一個房間最多可以幾個人？', 6], ['綠菇菇是幾級的怪物？', 15], ['組隊任務最少要幾個人？', 3], ['菇菇仔是幾級的怪物？', 8]];
  function plat(x, y, w) { return [x, x + w, y]; }
  // 關卡地圖（原著：一關一張地圖，嚮導站在入口；原著的關卡地圖圖檔附件裡沒有，地形照原著的玩法排）
  MW.MAPS.pq1 = { n: '組隊任務・第 1 關', ms: '103000800', w: 1800, h: 900, back: 'forest', pq: 1, spawnAt: [120, 760], ground: [[0, 1800, 760]], plat: [[300, 700, 600], [900, 1300, 600], [550, 1050, 450], [1350, 1700, 480]],
    ropes: [[650, 600, 760, 'rope'], [1250, 600, 760, 'ladder'], [800, 450, 600, 'rope'], [1400, 480, 760, 'rope']], portals: [], npcs: [['pqguide', 200, 760]],
    spawns: [[400, 760], [520, 760], [700, 760], [850, 760], [1000, 760], [1150, 760], [1300, 760], [1450, 760], [1600, 760], [1700, 760], [350, 600], [600, 600], [950, 600], [1200, 600], [600, 450], [800, 450], [1000, 450], [1400, 480], [1500, 480], [1650, 480], [450, 760], [1250, 760]].map(function (p) { return ['pqLig', p[0], p[1]]; }), deco: [['tree', 60, 760, 3], ['pine', 1700, 760, 3]] };   // 原著 22 隻鱷魚
  MW.MAPS.pq2 = { n: '組隊任務・第 2 關', ms: '103000801', w: 1400, h: 900, back: 'forest', pq: 2, spawnAt: [120, 760], ground: [[0, 1400, 760]], plat: [[400, 1100, 520]],
    ropes: [[500, 520, 700, 'rope'], [700, 520, 700, 'rope'], [900, 520, 700, 'rope'], [1080, 520, 700, 'rope']], portals: [], npcs: [['pqguide', 200, 760]], deco: [['bush', 60, 760, 3], ['rock-1', 1300, 760, 2.4]] };
  MW.MAPS.pq3 = { n: '組隊任務・第 3 關', ms: '103000802', w: 1500, h: 900, back: 'forest', pq: 3, spawnAt: [120, 760], ground: [[0, 1500, 760]],
    plat: [plat(500, 700, 140), plat(700, 640, 140), plat(900, 700, 140), plat(780, 580, 140), plat(560, 580, 140)], ropes: [], portals: [], npcs: [['pqguide', 200, 760]], deco: [['bush', 1400, 760, 3]] };   // 原著 5 個平台
  MW.MAPS.pq4 = { n: '組隊任務・第 4 關', ms: '103000803', w: 1500, h: 900, back: 'forest', pq: 4, spawnAt: [120, 760], ground: [[0, 1500, 760]],
    plat: [plat(720, 604, 40), plat(680, 656, 40), plat(760, 656, 40), plat(640, 708, 40), plat(720, 708, 40), plat(800, 708, 40)], ropes: [], portals: [], npcs: [['pqguide', 200, 760]], deco: [['crate', 1300, 760, 3]] };   // 原著 6 個木桶（金字塔排）
  MW.MAPS.pq5 = { n: '組隊任務・第 5 關', ms: '103000804', w: 2000, h: 1000, back: 'forest', pq: 5, spawnAt: [120, 860], ground: [[0, 2000, 860]], plat: [[500, 900, 700], [1100, 1500, 700]],
    ropes: [[600, 700, 860, 'rope'], [1400, 700, 860, 'rope']], portals: [], npcs: [['pqguide', 200, 860]], deco: [['skulls', 1800, 860, 3]],
    spawns: [['pqKing', 1300, 860], ['pqEye', 700, 700], ['pqEye', 1300, 700], ['pqEye', 1000, 860], ['pqNecki', 500, 860], ['pqNecki', 800, 860], ['pqNecki', 1100, 860], ['pqNecki', 1500, 860], ['pqNecki', 1700, 860], ['pqNecki', 1200, 700]] };   // 原著：小青蛇 6、詛咒之眼 3、超級綠水靈 1
  // 獎勵關（原著 103000805：刺菇菇 24、綠菇菇 12，每 15 秒重生；可隨時找嚮導離開，組隊任務時間到就結束）
  var BX = [250, 380, 520, 660, 800, 940, 1080, 1220, 1360, 1500, 1640, 1780, 1920, 2050];
  MW.MAPS.pq6 = { n: '組隊任務・獎勵關', ms: '103000805', w: 2200, h: 1000, back: 'forest', pq: 6, spawnAt: [120, 860], ground: [[0, 2200, 860]], plat: [[400, 1000, 700], [1200, 1800, 700], [700, 1500, 540]],
    ropes: [[500, 700, 860, 'rope'], [1700, 700, 860, 'rope'], [800, 540, 700, 'ladder'], [1400, 540, 700, 'ladder']], portals: [], npcs: [['pqguide', 200, 860]], deco: [['tree', 60, 860, 3], ['pine', 2150, 860, 3]],
    spawns: BX.map(function (x) { return ['pqHorny', x, 860]; }).concat([450, 600, 750, 900, 1250, 1400, 1550, 1700, 750, 900, 1050, 1200, 1350, 1450].slice(0, 10).map(function (x, i) { return ['pqHorny', x, i < 4 ? 700 : i < 8 ? 700 : 540]; }))
      .concat([300, 600, 900, 1150, 1450, 1750, 2000, 500, 850, 1300, 1600, 1000].map(function (x, i) { return ['slimeR', x, i < 7 ? 860 : i < 11 ? 700 : 540]; })) };
  // 原著組隊任務怪物（HeavenMS Mob.wz 數值；圖是 MapleStory.io 下載的原著圖）
  MW.MOBS.pqLig = { n: '鱷魚', id: 9300001, lv: 32, hp: 1000, exp: 120, atk: 110, def: 90, speed: 60, ai: 'walk', art: 'ms_ligator', resp: 10 };
  MW.MOBS.pqNecki = { n: '小青蛇', id: 9300000, lv: 21, hp: 320, exp: 240, atk: 100, def: 60, speed: 110, ai: 'walk', art: 'ms_necki', resp: 99999 };
  MW.MOBS.pqEye = { n: '詛咒之眼', id: 9300002, lv: 35, hp: 2000, exp: 280, atk: 120, def: 90, speed: 85, ai: 'walk', art: 'ms_curseeye', resp: 99999 };
  MW.MOBS.pqKing = { n: '超級綠水靈', id: 9300003, lv: 40, hp: 8000, exp: 800, atk: 130, def: 160, speed: 80, ai: 'walk', art: 'ms_kingslime', resp: 99999, boss: 1 };
  MW.DROPS.pqLig = { meso: [0, 0], mesoP: -1, items: [['pqCoupon', 100, 1, 1]] };
  // 刺菇菇（原著 2110200 數值與原著圖）；掉寶照原著機率，裝備與卷軸對應遊戲現有道具
  MW.MOBS.pqHorny = { n: '刺菇菇', id: 2110200, lv: 22, hp: 300, exp: 35, atk: 90, def: 30, speed: 80, ai: 'walk', art: 'ms_horny', resp: 15 };
  MW.DROPS.pqHorny = { meso: [36, 54], mesoP: 40, items: [['o4000015', 60.0, 1, 1], ['potO', 2.0, 1, 1], ['scW10', 0.03, 1, 1], ['hBand', 0.44, 1, 1], ['tVest', 0.3, 1, 1], ['bPants', 0.31, 1, 1], ['sBoots', 0.08, 1, 1], ['o4010000', 0.9, 1, 1], ['o4020006', 0.9, 1, 1], ['potB', 2.0, 1, 1], ['wBow', 0.19, 1, 1], ['gGlove', 0.1, 1, 1], ['wBlade', 0.07, 1, 1], ['wStaff', 0.07, 1, 1], ['scW60', 0.075, 1, 1]] };
  MW.NPCS.pqguide = { n: '組隊任務嚮導 露娜', art: 'q_king', f: -1, look: { g: 'f', skin: 0, hair: '31050', face: '21002', cap: '1007047', top: '1057013', shoes: '1077000', h: 1, w: 1 }, say: ['我負責組隊任務。'] };
  // 原著嚮導在墮落城市（地圖載入後放在出生點旁）
  if (MW.MAPS.kerning && !MW.MAPS.kerning.npcs.some(function (n) { return n[0] === 'pqguide'; })) MW.MAPS.kerning.npcs.push(['pqguide', 1960, 1869]);   // 原著拉克里斯的位置（墮落城市地鐵入口旁，原著座標 -540, 426）
  // 關卡 2～4 的密碼區（原著：繩子 4 選 3、平台 5 選 3、木桶 6 選 3）
  //   原著地圖載入後用原著範圍（HeavenMS 9020001.js 的 stage2Rects／stage3Rects／stage4Rects，原著座標 x, y, 寬, 高）
  var RECTS = { 2: [[-755, -132, 4, 218], [-721, -340, 4, 166], [-586, -326, 4, 150], [-483, -181, 4, 222]],
    3: [[608, -180, 140, 50], [791, -117, 140, 45], [958, -180, 140, 50], [876, -238, 140, 45], [702, -238, 140, 45]],
    4: [[910, -236, 35, 5], [877, -184, 35, 5], [946, -184, 35, 5], [845, -132, 35, 5], [910, -132, 35, 5], [981, -132, 35, 5]] };
  function areaOf(st) { var D = MW.MSMAP && MW.MSMAP.data[MW.MAPS['pq' + st].ms]; if (!D) return AREAS[st];
    return RECTS[st].map(function (r) { return { x0: r[0] - D.off.x - 2, x1: r[0] + r[2] - D.off.x + 2, y0: r[1] - D.off.y - 3, y1: r[1] + r[3] - D.off.y + 3, rope: st === 2 ? 1 : 0 }; }); }
  var AREAS = { 2: MW.MAPS.pq2.ropes.map(function (r) { return { x0: r[0] - 10, x1: r[0] + 10, y0: r[1], y1: r[2], rope: 1 }; }),
    3: MW.MAPS.pq3.plat.map(function (p) { return { x0: p[0], x1: p[1], y0: p[2] - 4, y1: p[2] + 4 }; }), 4: MW.MAPS.pq4.plat.map(function (p) { return { x0: p[0], x1: p[1], y0: p[2] - 4, y1: p[2] + 4 }; }) };
  var pq = null;   // 隊長：{ st, t0, pass, combo:{2,3,4}, tries, n }；隊員：只收狀態
  // 原著：第 1 關交 3 張通行證就能過（隊伍少於 4 人時是隊員人數）
  function passNeed() { return pq ? Math.min(3, pq.n - 1) : 3; }
  Q.passNeed = passNeed;
  Q.pq = function () { return pq; }; Q.areaOf = function (st) { return areaOf(st); }; Q.QS = QS;
  function isLdr() { return Q.party && Q.party.ldr === meId(); }
  function pqSend(d) { Q.party && Q.party.mem.forEach(function (m) { if (m[0] !== meId()) NET().send('pq', d, m[0]); }); }
  function pick(n) { return Array.apply(null, Array(n)).map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3); }
  function pqStart() {
    var p = Q.party, me = G().me; if (!p) { G().sys('要先組隊（' + PQ_MIN + ' 人以上）'); return; } if (!isLdr()) { G().sys('請隊長來報名'); return; }
    var gmOn = false; try { gmOn = localStorage.getItem('mw_gm') === '1'; } catch (e) { }
    var here = p.mem.filter(function (m) { if (m[0] === meId()) return true; var o = G().others[m[0]]; return o && o.m === G().mapId; });
    var bad = p.mem.filter(function (m) { var o = m[0] === meId() ? { l: me.lv } : G().others[m[0]]; return !o || (o.l || 1) < PQ_LV[0] || (o.l || 1) > PQ_LV[1]; });
    if ((p.mem.length < PQ_MIN || p.mem.length > PQ_MAX) && !gmOn) { G().sys('需要 ' + PQ_MIN + ' 人以上的隊伍'); return; }
    if (bad.length && !gmOn) { G().sys('全部隊員都要 ' + PQ_LV[0] + ' 級以上'); return; }
    if (here.length < p.mem.length) { G().sys('全部隊員都要在這張地圖'); return; }
    pq = { st: 1, t0: Date.now(), pass: 0, combo: { 2: pick(4), 3: pick(5), 4: pick(6) }, tries: 0, n: p.mem.length };
    pqSend({ k: 'go', st: 1, t0: pq.t0, n: pq.n }); enterPq(1);
  }
  function enterPq(s) { G().enterMap('pq' + s); G().announce('組隊任務 第 ' + s + ' 關'); }
  // 組隊任務過關經驗：原著數值 × 10
  function stageExp(s) { var e = PQ_EXP[s - 1] * Q.EXP_K; if (e) { G().gainExp(e / (G().rates ? G().rates.exp : 1), false); G().sys('過關獎勵：經驗 +' + e, 'exp'); } }
  function next(s) { stageExp(s - 1); pq.st = s; pqSend({ k: 'go', st: s, t0: pq.t0, n: pq.n }); enterPq(s); }
  // 原著獎勵（KerningPQ.js）：從卷軸、耳環、帽子、藥水、礦石等抽，數量照原著；遊戲沒有的耳環、萬能藥水等略過；另外加入鞋子速度／跳躍卷軸 10%、60%
  var REW = [['scH60', 1], ['e1002132', 1], ['e1002133', 1], ['e1002017', 1], ['scJ60', 1], ['scJ10', 1], ['scS60', 1], ['scS10', 1], ['potB', 80], ['potO', 80], ['potW', 80], ['o4003000', 30], ['o4010000', 15], ['o4010001', 15], ['o4010002', 15], ['o4010003', 15], ['o4010004', 8], ['o4010005', 8], ['o4010006', 8], ['o4010007', 8],
    ['o4020000', 8], ['o4020001', 8], ['o4020002', 8], ['o4020003', 8], ['o4020004', 8], ['o4020005', 8], ['o4020006', 8], ['o4020007', 3], ['o4020008', 3]];
  // 每人從原著清單抽 3 樣不同的獎勵，另外固定送武器攻擊卷軸 60% ×1、10% ×5
  function pqReward() { stageExp(5); var pool = REW.slice(), got = [], txt = [];
    while (got.length < 3 && pool.length) { var R = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; if (got.some(function (g) { return g[0] === R[0]; })) continue; got.push(R); }
    got.concat([['scW60', 1], ['scW10', 5]]).forEach(function (R) { var it = G().mkItem(R[0]); if (MW.ITEMS[R[0]].type !== 'equip') it.q = R[1]; G().addItem(it); txt.push(MW.ITEMS[R[0]].n + '×' + R[1]); });
    G().announce('組隊任務完成！獎勵：' + txt.join('、')); }
  Q._reward = pqReward;
  // 原著：第 5 關過關 → 每人領獎勵 → 進獎勵關（時間沿用組隊任務剩下的時間）
  function pqBonus() { if (!pq) return; pqReward(); take2('pqCoupon', 999); take2('pqPass', 999); pq.st = 6; G().enterMap('pq6'); setTimeout(function () { G().announce('獎勵關：在時間內盡量狩獵，可以隨時找嚮導離開'); }, 1500); G().save(); }
  function pqEnd(msg, reward) {
    if (reward) pqReward();
    else if (msg) G().announce(msg);
    take2('pqCoupon', 999); take2('pqPass', 999); pq = null; if (/^pq/.test(G().mapId)) G().enterMap(MW.MAPS.kerning ? 'kerning' : 'town'); G().save();
  }
  function onPq(d, from) {
    if (!Q.party || (d.k !== 'pass' && from !== Q.party.ldr)) return;
    if (d.k === 'go') { if (pq && d.st > pq.st) stageExp(pq.st); pq = { st: d.st, t0: d.t0, n: d.n }; if (d.st === 1) { take2('pqCoupon', 999); take2('pqPass', 999); } enterPq(d.st); }
    else if (d.k === 'end') pqEnd(d.msg, d.rew);
    else if (d.k === 'bonus') pqBonus();
    else if (d.k === 'pass' && isLdr() && pq) { pq.pass++; G().sys('隊員交來通行證（' + pq.pass + '/' + passNeed() + '）', 'exp'); }
    else if (d.k === 'info') G().sys(d.msg, 'exp');
  }
  function pqHtml() {
    var m = G().mapId, H = '<div class="det" style="margin:6px 0">';
    if (!/^pq/.test(m)) return H + '<b>組隊任務</b><br>' + PQ_MIN + ' 人以上（可以加電腦隊員）、' + PQ_LV[0] + ' 級以上，限時 30 分鐘，共 5 關。<br>第 1 關：打鱷魚收集通行券，答對問題換通行證。<br>第 2 關：繩子 4 條選 3。第 3 關：平台 5 個選 3。第 4 關：木桶 6 個選 3。<br>第 5 關：擊倒超級綠水靈。過關後領獎勵，進入獎勵關。<br>' + (Q.party ? (isLdr() ? '<button class="btn" data-q="pqstart">報名（隊長）</button>' : '<small>請隊長報名</small>') : '<small>要先在「組隊」視窗組隊</small>') + '</div>';
    if (!pq) return H + '目前沒有進行中的組隊任務。<br><button class="btn g" data-q="pqout">離開</button></div>';
    var left = Math.max(0, PQ_TIME - Math.floor((Date.now() - pq.t0) / 1000));
    H += '<b>第 ' + pq.st + ' 關</b>　剩餘 ' + Math.floor(left / 60) + ' 分 ' + (left % 60) + ' 秒<br>';
    if (m === 'pq1') {
      if (isLdr()) H += '隊員都答對後會交通行證給你。目前 ' + (pq.pass || 0) + '/' + passNeed() + '。<br>' + ((pq.pass || 0) >= passNeed() ? '<button class="btn" data-q="pqnext">交出通行證，前往第 2 關</button>' : '') + (pq.n === 1 ? qHtml() : '');
      else H += qHtml();
    } else if (AREAS[pq.st]) {
      var what = { 2: ['4 條繩子', '抓住繩子（爬到半空）'], 3: ['5 個平台', '站上平台'], 4: ['6 個木桶', '站上木桶'] }[pq.st];
      H += '這裡有' + what[0] + '，其中 3 個是正確的。隊員分別' + what[1] + '，隊長再來問我。<br>' + (isLdr() ? '<button class="btn" data-q="pqcheck">檢查密碼</button>' : '');
    } else if (m === 'pq5') H += '擊倒超級綠水靈就完成了！';
    else if (m === 'pq6') return H + '這裡是獎勵關，盡量狩獵吧！時間到會自動送你回墮落城市。<br><button class="btn g" data-q="pqout">離開獎勵關</button></div>';
    return H + '<br><button class="btn g" data-q="pqout">放棄並離開</button></div>';
  }
  function qHtml() { var me = G().me, qi = me.pqQ != null ? me.pqQ : (me.pqQ = Math.floor(Math.random() * QS.length)); if (count('pqPass')) return '你已經拿到通行證，已通知隊長。'; return '問題：' + QS[qi][0] + '<br>請帶著和答案一樣數量的通行券來。（你有 ' + count('pqCoupon') + ' 張）<br><button class="btn" data-q="pq1ans">回答</button>'; }
  function check() {
    var A = areaOf(pq.st), on = A.map(function () { return 0; }), mid = 'pq' + pq.st;
    function chk(x, y, rope, ground) { A.forEach(function (a, i) { if (x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1 && (a.rope ? rope : ground)) on[i] = 1; }); }
    var P = G().pl; chk(P.x, P.y, !!P.rope, !!P.seg && !P.rope);
    Object.keys(G().others).forEach(function (k) { var o = G().others[k]; if (o.m === mid) chk(o.x, o.y, o.a === 'climb', o.a !== 'climb' && o.a !== 'jump'); });
    var co = pq.combo[pq.st], right = co.filter(function (i) { return on[i]; }).length, wrong = on.reduce(function (s, v, i) { return s + (v && co.indexOf(i) < 0 ? 1 : 0); }, 0);
    if (right === 3 && !wrong) { next(pq.st + 1); return; }
    pq.tries++; var msg = '密碼不對：' + right + ' 個正確' + (wrong ? '、' + wrong + ' 個錯誤' : '') + '（第 ' + pq.tries + ' 次）'; G().sys(msg, 'exp'); pqSend({ k: 'info', msg: msg });
  }
  function act(a, id) {
    if (a === 'take') take(id); else if (a === 'fin') finish(id);
    else if (a === 'pqstart') pqStart();
    else if (a === 'pqout') { if (G().mapId === 'pq6') { pq = null; G().enterMap(MW.MAPS.kerning ? 'kerning' : 'town'); G().save(); } else if (isLdr() && pq) { pqSend({ k: 'end', msg: '隊長放棄了組隊任務' }); pqEnd('放棄了組隊任務'); } else { take2('pqCoupon', 999); take2('pqPass', 999); pq = null; G().enterMap(MW.MAPS.kerning ? 'kerning' : 'town'); } }
    else if (a === 'pq1ans') { var me = G().me, qi = me.pqQ || 0; if (count('pqCoupon') === QS[qi][1]) { take2('pqCoupon', 999); me.pqQ = null; if (isLdr()) { pq.pass = pq.n; G().sys('答對了！', 'exp'); } else { G().addItem(G().mkItem('pqPass')); NET().send('pq', { k: 'pass' }, Q.party.ldr); G().sys('答對了！得到通行證，已通知隊長', 'exp'); } } else G().sys('數量不對，要剛好和答案一樣多的通行券'); }
    else if (a === 'pqnext' && isLdr() && pq && pq.st === 1) next(2);
    else if (a === 'pqcheck' && isLdr() && pq && AREAS[pq.st]) check();
    MW.UI.render();
  }
  // 第 5 關：超級綠水靈被擊倒 → 隊長發獎勵；時間到 → 全隊離開
  setInterval(function () { var g = G(); if (!g || !g.me || !pq) return;
    if ((Date.now() - pq.t0) / 1000 > PQ_TIME) { var tm = pq.st === 6 ? '獎勵關時間到，回到墮落城市' : '時間到，組隊任務失敗'; if (isLdr()) pqSend({ k: 'end', msg: tm }); pqEnd(tm); return; }
    var king = Object.keys(g.mobs).filter(function (k) { return g.mobs[k].type === 'pqKing'; });
    if (g.mapId === 'pq5' && king.length) pq.boss = 1;
    if (isLdr() && g.mapId === 'pq5' && pq.boss && !king.some(function (k) { return !g.mobs[k].dead; })) { pqSend({ k: 'bonus' }); pqBonus(); } }, 1000);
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
    if (p) { H += '<b>隊伍成員（' + humans(p) + '/6）</b>' + p.mem.filter(function (m) { return !/^bot:/.test(m[0]); }).map(function (m) { var o = m[0] === meId() ? { l: me.lv, m: G().mapId, hp: me.hp, hm: G().hpMax() } : G().others[m[0]] || {}; return '<div class="row"><div class="f">' + (m[0] === p.ldr ? '★ ' : '') + esc(m[1]) + ' Lv.' + (o.l || '?') + '　<small>' + esc(MW.MAPS[o.m] ? MW.MAPS[o.m].n : '不在線上') + (o.hm ? '　HP ' + o.hp + '/' + o.hm : '') + '</small></div></div>'; }).join('') + (MW.BOT ? MW.BOT.partyHtml() : '') + '<button class="btn g" data-q="leave">' + (p.ldr === meId() ? '解散隊伍' : '離開隊伍') + '</button>'; }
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
    var r0 = U.render; U.render = function () { var w = U.st.win; if (w === 'quest' || w === 'party') { document.getElementById('winhost').innerHTML = winHtml(w); return; } return r0.apply(this, arguments); };
    // 選單：任務、組隊按鈕
    setInterval(function () { var m = document.getElementById('menu'); if (!m) return; [['quest', '任務'], ['party', '組隊']].forEach(function (x) { if (document.getElementById('mb_' + x[0])) return; var b = document.createElement('button'); b.className = 'mb'; b.id = 'mb_' + x[0]; b.textContent = x[1]; b.onclick = function () { if (U.st.win === x[0]) U.close(); else { U.st.win = x[0]; U.render(); } }; m.insertBefore(b, document.getElementById('mb_set') || null); }); }, 1000);
    // NPC 頭上的任務記號
    var d0 = MW.R.draw; MW.R.draw = function (dt) { d0.apply(this, arguments); var c = MW.R.cx, R = MW.R; if (!c || !g.map) return; c.save(); c.setTransform(R.scale, 0, 0, R.scale, 0, 0); c.translate(Math.round(-g.cam.x + R.vw / 2), Math.round(-g.cam.y + R.vh / 2));
      (g.map.npcs || []).forEach(function (n) { var k = Q.mark(n[0]); if (!k) return; var y = n[2] - 92 + Math.sin(g.t * 4) * 3; c.fillStyle = k === '?' ? '#7dff7a' : k === '!' ? '#ffd84a' : '#ddd'; c.strokeStyle = '#3a2400'; c.lineWidth = 3; c.font = '900 22px "Arial Black",sans-serif'; c.textAlign = 'center'; c.strokeText(k, n[1], y); c.fillText(k, n[1], y); });
      c.restore(); };
  }, 100);
})();
