// ==========================================================================
// 使用者要求：玩家點組隊任務的 NPC、這一關還沒完成時，電腦隊員在聊天視窗回報目前的進度
//   第一次同行：克羅特（9020001）；玩具城：各關的氣球（2040036～2040044）
// ==========================================================================
(function () {
  var MW = window.MW, LPQNPC = { 2040036: 1, 2040037: 2, 2040038: 3, 2040039: 4, 2040040: 5, 2040041: 6, 2040042: 7, 2040043: 8, 2040044: 9 };
  function G() { return MW.G; }
  function say(t) { var g = G(), B = MW.BOT && MW.BOT.list || [], b = B.filter(function (x) { return !x.dead && !x.away && x.m === g.mapId; })[0] || B.filter(function (x) { return !x.dead && !x.away; })[0]; if (!b) return;
    var o = g.others[b.id]; if (o && o.m === g.mapId) { o.say = t; o.sayT = g.t; } g.chat.push({ t: b.n + '：' + t, cls: 'chat', ts: g.t }); if (g.chat.length > 60) g.chat.shift(); if (MW.UI) MW.UI.chatDirty = 1; if (MW.NET) MW.NET.send('ch', { n: b.n, t: t }); }
  function cnt(id) { return MW.QD && MW.QD.count ? MW.QD.count(id) : 0; }
  function mobs() { var g = G(); return Object.keys(g.mobs).map(function (k) { return g.mobs[k]; }).filter(function (m) { return !m.dead; }); }
  function tally(L) { var c = {}; L.forEach(function (m) { var n = MW.MOBS[m.type].n; c[n] = (c[n] || 0) + 1; }); return Object.keys(c).map(function (n) { return n + ' ' + c[n] + ' 隻'; }).join('、') || '沒有怪物'; }
  function kpq() { var Q = MW.QUEST, pq = Q && Q.pq && Q.pq(), g = G(), m = /^pq(\d)$/.exec(g.mapId); if (!pq || !m) return; var st = +m[1]; if (st > 5 || (Q.cleared && Q.cleared(st))) return;
    var B = (MW.BOT.list || []).filter(function (b) { return !b.dead && !b.away; });
    if (st === 1) { var col = B.filter(function (b) { return b.role === 'c' && !b.gave; }).map(function (b) { return b.n.replace('電腦', '') + ' 通行券 ' + (b.cp || 0) + '/' + (b.need || '?'); });
      say('進度：通行證 ' + cnt(4001008) + '/' + Q.passNeed() + ' 張。' + (col.length ? '還在收集：' + col.join('、') + '。' : '') + (B.filter(function (b) { return b.role === 'h' || b.gave; }).length ? '其他人在幫忙打怪撿通行券。' : '')); return; }
    if (st <= 4) { say('進度：密碼組合已經試了 ' + (pq.tries || 0) + ' 種，正在排下一種。'); return; }
    var K = mobs().filter(function (x) { return x.type === 'pqKing'; })[0];
    say('進度：通行證 ' + cnt(4001008) + '/10 張；還有 ' + tally(mobs().filter(function (x) { return /^pq/.test(x.type); })) + (K ? '（超級綠水靈 HP ' + Math.round(K.hp * 100 / K.hpMax) + '%）' : '') + '。'); }
  function lpq(npc) { var K = MW.LPQ, L = K && K.state && K.state(), g = G(), s = LPQNPC[npc]; if (!L || !s || (L.clr && L.clr[s])) return; var need = K.need(s), have = cnt(4001022), B = (MW.BOT.list || []).filter(function (b) { return !b.dead && !b.away; });
    var t = '進度：';
    if (need) t += '通行證 ' + have + '/' + need + ' 張；';
    if (s === 2 || s === 3) t += '這裡還有 ' + K.open(g.mapId) + ' 個箱子沒打破；' + tally(mobs()) + '。';
    else if (s === 1) t += '還有 ' + tally(mobs()) + '。';
    else if (s === 4) { var V = K.vr4(); t += '各房間還剩：' + ['401', '402', '403', '404', '405'].map(function (r) { var v = V['922010' + r]; return r + ' ' + (v ? v.left : '?') + ' 隻'; }).join('、') + '；' + B.filter(function (b) { return b.rm; }).map(function (b) { return b.n.replace('電腦', '') + '→' + b.rm.slice(-3); }).join('、') + '。'; }
    else if (s === 5) { t += '各房間還剩箱子：' + ['501', '502', '503', '504', '505'].map(function (r) { return r + ' ' + K.left5('922010' + r) + ' 個'; }).join('、') + '；' + B.filter(function (b) { return b.rm; }).map(function (b) { return b.n.replace('電腦', '') + '→' + b.rm.slice(-3); }).join('、') + '。'; }
    else if (s === 7) t += '還有 ' + tally(mobs()) + '。';
    else if (s === 8) t += '箱子組合已經試了 ' + (L.tries || 0) + ' 種，正在排下一種。';
    else if (s === 9) { var A = mobs().filter(function (m) { return MW.MOBS[m.type].id === 9300012; })[0]; t += A ? '阿里沙 HP ' + Math.round(A.hp * 100 / A.hpMax) + '%；' : '阿里沙還沒出現；'; t += '還有 ' + tally(mobs()) + '。'; }
    else return;
    say(t.replace(/；$/, '。')); }
  var hook = setInterval(function () { if (!MW.QD || !MW.QD.talk || !MW.BOT) return; clearInterval(hook);
    var t0 = MW.QD.talk; MW.QD.talk = function (npc) { var r = t0.apply(this, arguments), id = +String(npc).replace(/\D/g, ''); if ((MW.BOT.list || []).length) setTimeout(function () { try { if (id === 9020001) kpq(); else if (LPQNPC[id]) lpq(id); } catch (e) { } }, 400); return r; }; }, 200);
})();
