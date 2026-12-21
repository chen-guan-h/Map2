// ==========================================================================
// 電腦隊員的裝備（使用者要求）
//   1. 玩家丟出來的裝備、卷軸：最近的電腦衝過去撿，交給最適合的電腦——
//      能穿而且傷害比較高 → 當場換上，原本自己的那件丟在地上；現在等級不夠 → 收著，升級後自動換上；
//      卷軸 → 當場衝在最適合的電腦身上（成功率、失敗、爆裝照原著）；
//      撿到的人不適合就私下轉交給適合的電腦；誰也用不到就還給玩家
//      收下的電腦付給玩家楓幣（裝備：商店價；卷軸：依成功率）
//   2. 電腦的裝備存在玩家的角色存檔（每個電腦一份），登出、下線、退出或解散隊伍都不會消失；
//      之後再加同職業的電腦，會叫回原本那個（同名字、外觀、裝備）
//   3. 電腦打怪的經驗歸給隊長（玩家）
// ==========================================================================
(function () {
  var MW = window.MW; if (!MW || !MW.BOT || !MW.BOTB || !MW.G) return;
  var G = MW.G, NET = MW.NET, B = MW.BOT, BB = MW.BOTB, BG = MW.BOTG = {};
  function ME() { return NET.me || 'me'; }
  function D(id) { return MW.ITEMS[id] || {}; }
  function jk(b) { return b.j2 || b.job; }
  function alive() { return B.list.filter(function (b) { return !b.dead && b.m === G.mapId; }); }

  // ---------- 名冊（存檔）----------
  function roster() { return (G.me.botR = G.me.botR || {}); }
  function keep(b) { if (!G.me || !b) return; roster()[b.id] = { id: b.id, n: b.n, j: jk(b), look: b.look, gear: b.gear || {}, bag: b.bag || [] }; }
  setInterval(function () { if (G.me) B.list.forEach(keep); }, 2000);
  var add0 = B.add;
  B.add = function (job, sv) {
    if (G.me) { var R = roster(), p = MW.QUEST && MW.QUEST.party;
      if (sv && !sv.gear && R[sv.id]) sv = Object.assign({}, sv, { gear: R[sv.id].gear, bag: R[sv.id].bag });
      if (!sv) sv = Object.keys(R).map(function (k) { return R[k]; }).filter(function (r) { return r.j === job && !B.list.some(function (b) { return b.id === r.id; }) && !(p && p.mem.some(function (m) { return m[0] === r.id; })); })[0] || null; }   // 叫回原本那個同職業的電腦
    return add0.call(this, job, sv);
  };

  // ---------- 撿什麼、誰去撿 ----------
  BG.want = function (d) { if (!d || !d.pd || !d.item || d.bd || !B.list.length) return false; var x = D(d.item.id); return x.type === 'equip' || !!x.scroll; };
  BG.goal = function (b) {
    var best = null, bd = 1e9; Object.keys(G.drops).forEach(function (k) { var d = G.drops[k]; if (!BG.want(d) || d.pending || (d.pop || 0) < 0.3) return;
      var n = B.list.filter(function (x) { return x.mode === 'auto' && !x.dead && !x.ctrl && x.m === G.mapId; }).sort(function (x, y) { return (Math.abs(x.x - d.x) + Math.abs(x.y - d.y) * 3) - (Math.abs(y.x - d.x) + Math.abs(y.y - d.y) * 3); })[0];
      if (n !== b) return; var v = Math.abs(b.x - d.x) + Math.abs(b.y - d.y) * 3; if (v < bd) { bd = v; best = d; } });
    return best ? { x: best.x, y: best.y, tol: 10 } : null;
  };

  // ---------- 給誰、怎麼用 ----------
  function pay(n, who) { n = Math.max(1, Math.round(n)); G.me.meso = (G.me.meso || 0) + n; G.sys(who.n + ' 付給你 ' + n.toLocaleString() + ' 楓幣', 'exp'); }
  function scrollPay(F) { var r = F.rate || 100; return r <= 10 ? 50000 : r <= 30 ? 30000 : r <= 60 ? 10000 : r <= 70 ? 20000 : 3000; }
  function giveBack(it, why) { var x = G.mkItem(it.id) || { id: it.id }; Object.keys(it).forEach(function (k) { x[k] = it[k]; }); if (G.addItem(x)) G.sys(why + '，還給你了', 'exp'); else toField(x, G.pl.x, G.pl.y, null); }
  function toField(it, x, y, by) { var sg = G.groundBelow(x, y - 4), id = 'U' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), dr = { id: id, x: Math.round(x), y: sg ? sg.y : y, owner: null, t0: G.t, item: it, pop: 0, pd: 1, bd: 1 };   // bd：電腦換下來的（電腦不再撿）
    G.drops[id] = dr; NET.send('dr', { m: G.mapId, add: [{ id: id, x: dr.x, y: dr.y, owner: null, item: it, pd: 1, bd: 1 }] }); }
  function curOf(b, sl) { return b.me && b.me.eq && b.me.eq[sl]; }
  function equip(b, it, from) {
    var sl = D(it.id).slot, old = b.gear[sl], sc0 = BB.gscore(jk(b), b.lv, curOf(b, sl));
    b.gear[sl] = it; B.rescale(b); keep(b);
    var t = (from && from !== b ? from.n + ' 把「' + D(it.id).n + '」轉交給 ' + b.n + '，' : '') + b.n + ' 換上了「' + D(it.id).n + '」';
    if (old && old !== it) { toField(old, b.x, b.y, b); t += '，把原本的「' + D(old.id).n + '」丟在地上'; }
    G.sys(t, 'exp'); B.say(b, 'eq' + b.id + it.id, '謝啦！這件比較好用！', 5); return sc0;
  }
  function bagCheck(b) { if (!b.bag || !b.bag.length || !b.me) return; b.bag = b.bag.filter(function (it) { var sl = D(it.id).slot; if (!BB.usable(jk(b), b.lv, b.g, it.id)) return true;
      if (BB.gscore(jk(b), b.lv, it) > BB.gscore(jk(b), b.lv, curOf(b, sl))) { equip(b, it, null); return false; } return true; }); }
  setInterval(function () { B.list.forEach(function (b) { if (!b.dead) bagCheck(b); }); }, 3000);   // 升級後：收著的裝備能穿了就換上

  BG.got = function (picker, d) {
    var it = d.item, X = D(it.id);
    if (X.type === 'equip') {
      var sl = X.slot, best = null, bg = 0;
      alive().forEach(function (b) { if (!BB.usable(jk(b), b.lv, b.g, it.id)) return; var g = BB.gscore(jk(b), b.lv, it) - BB.gscore(jk(b), b.lv, curOf(b, sl)); if (g > bg + 1e-6) { bg = g; best = b; } });
      if (best) { equip(best, it, picker); pay(X.price || (X.req && X.req.lv || 1) * 100, best); return; }
      var later = null, lg = 0; alive().forEach(function (b) { if (!BB.usable(jk(b), 200, b.g, it.id) || ((X.req && X.req.lv) || 0) <= b.lv) return; var g = BB.gscore(jk(b), X.req.lv, it) - BB.gscore(jk(b), b.lv, curOf(b, sl)); if (g > lg) { lg = g; later = b; } });
      if (later) { later.bag = later.bag || []; later.bag.push(it); keep(later); G.sys((picker !== later ? picker.n + ' 把「' + X.n + '」轉交給 ' + later.n + '，' : '') + later.n + ' 先收著「' + X.n + '」（Lv.' + X.req.lv + ' 再穿）', 'exp'); pay(X.price || X.req.lv * 100, later); return; }
      giveBack(it, '電腦隊員用不到「' + X.n + '」'); return;
    }
    var F = X.scroll; if (!F) return;
    var tg = null, tb = null, gain = 0;
    alive().forEach(function (b) { Object.keys(b.me.eq || {}).forEach(function (sl) { var e = b.me.eq[sl], E = e && D(e.id); if (!E || E.type !== 'equip') return;
      if (F.for !== 'any' && E.slot !== F.for) return; if (F.wt && String(E.art || '').slice(0, 3) !== String(F.wt)) return;
      var upg = e.upg != null ? e.upg : (E.upg || 0); if (F.white ? !(e.fail > 0) : !(upg > 0)) return;
      var s2 = { s: Object.assign({}, e.s) }; if (F.add) Object.keys(F.add).forEach(function (k) { s2.s[k] = (s2.s[k] || 0) + F.add[k]; });
      var g = F.white ? 0.5 : BB.gscore(jk(b), b.lv, s2) - BB.gscore(jk(b), b.lv, e); if (g * ((F.rate || 100) / 100) > gain) { gain = g * ((F.rate || 100) / 100); tg = sl; tb = b; } }); });
    if (!tb) { giveBack(it, '沒有電腦的裝備能用「' + X.n + '」'); return; }
    var e0 = tb.me.eq[tg], e = tb.gear[tg] === e0 ? e0 : { id: e0.id, s: Object.assign({}, e0.s), upg: e0.upg != null ? e0.upg : (D(e0.id).upg || 0), ok: e0.ok || 0, fail: e0.fail || 0 };   // 系統配的裝備：衝卷前先變成自己的
    tb.gear[tg] = e; var ok = Math.random() * 100 < (F.rate || 100), msg;
    if (F.white) { if (ok) { e.upg++; e.fail--; msg = '成功'; } else msg = '失敗'; }
    else if (ok) { if (F.chaos) Object.keys(e.s).forEach(function (k) { if (e.s[k] > 0) e.s[k] = Math.max(0, e.s[k] + Math.floor(Math.random() * 11) - 5); }); else Object.keys(F.add || {}).forEach(function (k) { e.s[k] = (e.s[k] || 0) + F.add[k]; }); e.upg--; e.ok = (e.ok || 0) + 1; msg = '成功'; }
    else { e.upg--; e.fail = (e.fail || 0) + 1; msg = '失敗'; }
    if (!ok && F.boom && Math.random() * 100 < F.boom) { delete tb.gear[tg]; msg = '失敗，裝備損毀了'; }
    B.rescale(tb); keep(tb);
    G.snd(ok ? 'encOk' : 'encNo'); if (MW.FX2 && MW.FX2.ready()) { MW.FX2.at(ok ? 'encOk' : 'encNo', tb.x, tb.y); NET.send('fx2', { m: G.mapId, k: ok ? 'encOk' : 'encNo', x: Math.round(tb.x), y: Math.round(tb.y) }); }   // 原著衝卷特效
    G.sys((picker !== tb ? picker.n + ' 把「' + X.n + '」轉交給 ' + tb.n + '，' : '') + tb.n + ' 用在「' + D(e0.id).n + '」上：' + msg, 'exp'); pay(scrollPay(F), tb);
  };

  // ---------- 經驗：電腦打怪的經驗歸給隊長 ----------
  var send0 = NET.send;
  NET.send = function (name, data, to) {
    if (name === 'xp' && to && /^bot:/.test(to) && data) { var mine = B.list.some(function (b) { return b.id === to; }); if (mine) { G.gainExp(data.e, true, data.mob); return; } var p = MW.QUEST && MW.QUEST.party; if (p && p.ldr && p.ldr !== ME()) return send0.call(this, name, data, p.ldr); return; }
    return send0.apply(this, arguments);
  };
})();
