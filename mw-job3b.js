// ==========================================================================
// 三轉第二階段：鬥氣、屬性攻擊、召喚、影分身、能量、時空門、毒霧、變蝸牛、楓幣技能……
//   技能數值都是原著 Skill.wz（mw-job3.js 的資料）；特效用原著技能包（summon、state、special、tile、cDoor……）
//   召喚物、時空門會傳給同地圖的人一起畫；傷害走 G.hitMobs（負責怪物的人判定）
//   沒做：格鬥家「變身」與「衝擊波」（缺原著 Morph.wz 的變身圖，已跟使用者回報）
// ==========================================================================
(function () {
  var MW = window.MW, J3 = MW && MW.J3; if (!J3 || !MW.G) return;
  var G = MW.G, NET = MW.NET, V = J3.V, F = J3.F, C = J3.C, rnd = J3.rnd, def = J3.def, atk = J3.atk, mag = J3.mag, W = J3.W, SK3 = J3.skills;
  function ME() { return NET.me || 'me'; }
  function lvOf(k) { return G.skillLv(k); }
  function hasB(id) { return (G.me.buffs || []).some(function (b) { return b.id === id && b.until > G.t; }); }
  function bOf(id) { return (G.me.buffs || []).filter(function (b) { return b.id === id && b.until > G.t; })[0]; }
  function dropB(id) { G.me.buffs = (G.me.buffs || []).filter(function (b) { return b.id !== id; }); }
  // 道具（召喚石、魔法石）
  function cnt(oid) { var n = 0, me = G.me; Object.keys(me.inv).forEach(function (t) { (me.inv[t] || []).forEach(function (x) { if (x && MW.ITEMS[x.id] && MW.ITEMS[x.id].o === oid) n += x.q || 1; }); }); return n; }
  function take(oid, q) { var me = G.me; Object.keys(me.inv).forEach(function (t) { (me.inv[t] || []).forEach(function (x) { if (q > 0 && x && MW.ITEMS[x.id] && MW.ITEMS[x.id].o === oid) { var d = Math.min(q, x.q || 1); x.q = (x.q || 1) - d; q -= d; } }); me.inv[t] = (me.inv[t] || []).filter(function (x) { return !x || x.q > 0; }); }); if (MW.UI) MW.UI.slotDirty = 1; }

  // ======================================================================
  // 1. 原著特效素材：技能包裡 summon／state／special／tile／cDoor／mDoor／finish 這些部分
  // ======================================================================
  var XF = {}, IM = {};
  var add0 = window.MW_SK_ADD;
  window.MW_SK_ADD = function (o) {
    var r = add0 && add0.apply(this, arguments), pre = o.b + ':';
    Object.keys(o.sk || {}).forEach(function (sid) { var x = o.sk[sid], d = XF[sid] = XF[sid] || {};
      Object.keys(x).forEach(function (k) { var v = x[k]; if (!Array.isArray(v) || !v.length || !Array.isArray(v[0])) return; d[k] = v.map(function (f) { var y = f.slice(); y[0] = pre + y[0]; return y; }); }); });
    return r;
  };
  function img(k) { var F2 = window.MW_FX; if (!F2 || !F2.img[k]) return null; var i = IM[k]; if (!i) { i = IM[k] = new Image(); i.src = F2.img[k]; } return i.complete && i.naturalWidth ? i : null; }
  function dur(s) { var t = 0; (s || []).forEach(function (f) { t += f[3]; }); return t / 1000; }
  function frame(s, t, loop) { if (!s || !s.length) return null; var T = dur(s) * 1000, ms = t * 1000; if (loop) ms = ((ms % T) + T) % T; else if (ms >= T) return null;
    for (var i = 0; i < s.length; i++) { if (ms < s[i][3]) return [s[i], ms / s[i][3]]; ms -= s[i][3]; } return [s[s.length - 1], 1]; }
  function drawS(c, s, t, x, y, face, loop, alpha) { var fp = frame(s, t, loop); if (!fp) return false; var f = fp[0], im = img(f[0]); if (!im) return true;
    c.save(); c.translate(Math.round(x), Math.round(y)); if (face === 1) c.scale(-1, 1); if (alpha != null) c.globalAlpha *= alpha; if (f.length > 4 && f[4] != null) c.globalAlpha *= Math.max(0, Math.min(1, (f[4] + (f[5] - f[4]) * fp[1]) / 255));
    c.drawImage(im, -f[1], -f[2]); c.restore(); return true; }
  function xf(sid, k) { return XF[sid] && XF[sid][k]; }
  var FX = [];   // 一次性的特效（召喚物打中、手榴彈爆炸……）
  function fx(sid, k, x, y, f, delay) { var s = xf(sid, k); if (s) FX.push({ s: s, t0: G.t + (delay || 0), x: x, y: y, f: f }); }

  // ======================================================================
  // 2. 技能定義
  // ======================================================================
  // ---------- 十字軍：鬥氣集中、恐慌、昏迷 ----------
  def('1111002', 'crusader', '鬥氣集中', { t: 'buff', combo: C(1), d: '一段時間內，攻擊打中怪物就會累積鬥氣（最多 x 個），鬥氣越多傷害越高；鬥氣可以用來施展恐慌、昏迷' });
  function comboMax() { return V('1111002', 'x', lvOf('k1111002') || 1); }
  function orbs() { return hasB('k1111002') ? Math.max(0, (G.me.combo || 1) - 1) : 0; }
  var FINISH = { k1111003: 1, k1111004: 1, k1111005: 1, k1111006: 1 };
  [['1111003', '恐慌（劍）', W.SW], ['1111004', '恐慌（斧）', W.AX]].forEach(function (x) {
    atk(x[0], 'crusader', x[1], { w: x[2], mobs: 1, range: 150, fin: 1, dark: { prop: F(x[0], 'prop'), time: F(x[0], 'time') }, d: '鬥氣全滿時使用，用黑暗的力量攻擊一隻怪物，有機率使其陷入黑暗（命中降低）' }); });
  [['1111005', '昏迷（劍）', W.SW], ['1111006', '昏迷（斧）', W.AX]].forEach(function (x) {
    atk(x[0], 'crusader', x[1], { w: x[2], range: 150, fin: 1, stun: { prop: F(x[0], 'prop'), time: F(x[0], 'time') }, d: '鬥氣全滿時使用，攻擊前方最多 6 隻怪物，有機率使其昏迷' }); });
  // ---------- 騎士：屬性之劍／棍、屬性攻擊 ----------
  var CHG = { k1211003: 'F', k1211004: 'F', k1211005: 'I', k1211006: 'I', k1211007: 'L', k1211008: 'L' };
  [['1211003', '火焰之劍', W.SW], ['1211004', '火焰之棍', W.BW], ['1211005', '寒冰之劍', W.SW], ['1211006', '寒冰之棍', W.BW], ['1211007', '雷鳴之劍', W.SW], ['1211008', '雷鳴之棍', W.BW]].forEach(function (x) {
    var el = CHG['k' + x[0]]; def(x[0], 'wknight', x[1], { t: 'buff', w: x[2], chargeDmg: F(x[0], 'damage'), el: el, d: '一段時間內武器帶有' + { F: '火', I: '冰', L: '雷' }[el] + '屬性（攻擊打到弱點傷害 1.5 倍' + (el === 'I' ? '，並使怪物凍結' : '') + '）；使用屬性攻擊後消失' }); });
  function charge() { var b = (G.me.buffs || []).filter(function (b) { return CHG[b.id] && b.until > G.t; })[0]; return b ? { id: b.id, el: CHG[b.id], lv: b.lv } : null; }
  atk('1211002', 'wknight', '屬性攻擊', { range: 150, needCharge: 1, stun: { prop: F('1211002', 'prop'), time: F('1211002', 'time') }, d: '有屬性之劍／棍時才能使用，用屬性的力量攻擊前方最多 6 隻怪物並使其昏迷；使用後屬性消失' });
  // ---------- 魔導士 ----------
  [['2110000', 'fpmage', '火、毒'], ['2210000', 'ilmage', '冰、雷']].forEach(function (x) { def(x[0], x[1], '部分抵抗', { t: 'passive', pres: F(x[0], 'x'), d: '受到' + x[2] + '屬性魔法攻擊的傷害減少' }); });
  mag('2111003', 'fpmage', '致命毒霧', { box: [[-200, -150], [200, 150]], mist: 1, d: '在周圍放出毒霧，攻擊範圍內的怪物，毒霧持續期間進入的怪物有機率中毒' });
  // ---------- 祭司 ----------
  def('2311002', 'priest', '時空門', { t: 'j3', run: function (l) { openDoor(l); }, d: '開一扇通往最近村莊的門（村莊也會出現一扇回來的門），隊員都可以按↑使用，直到時間結束' });
  def('2311005', 'priest', '魔法變身術', { t: 'j3', need: 1, run: function (l) { var snail = MW.MOBSK && MW.MOBSK.key(100100); if (MW.MOBSK && MW.MOBSK.art) MW.MOBSK.art(100100); var c = J3.mobsOp('2311005', l, { doom: V('2311005', 'time', l), ty: snail }); G.sys('「魔法變身術」把 ' + c + ' 隻怪物變成了蝸牛'); }, d: '把範圍內最多 6 隻怪物變成蝸牛（攻擊力、移動速度降低，頭目無效）' });
  def('2311006', 'priest', '召喚神龍', { t: 'j3', run: function (l) { summon('2311006', l, 'dragon'); }, d: '召喚聖龍在身邊攻擊怪物' });
  // ---------- 遊俠、狙擊手 ----------
  [['3111002', 'ranger3'], ['3211002', 'sniper']].forEach(function (x) { def(x[0], x[1], '替身術', { t: 'j3', run: function (l) { summon(x[0], l, 'pup'); }, d: '在前方放一個替身，附近的怪物會改去攻擊替身' }); });
  [['3111005', 'ranger3', '銀鷹召喚'], ['3211005', 'sniper', '金鷹召喚']].forEach(function (x) { def(x[0], x[1], x[2], { t: 'j3', run: function (l) { summon(x[0], l, 'hawk'); }, d: '召喚一隻鷹在身邊飛，攻擊附近的怪物並有機率使其昏迷' }); });
  // ---------- 暗殺者 ----------
  def('4110000', 'hermit', '藥劑精通', { t: 'passive', alcH: F('4110000', 'x'), alcT: F('4110000', 'y'), d: '藥水的回復量、持續型藥水的時間增加（依百分比回復的藥水無效）' });
  def('4111002', 'hermit', '影分身', { t: 'buff', spX: F('4111002', 'x'), spY: F('4111002', 'y'), d: '一段時間內召喚自己的影子，影子會跟著攻擊（普通攻擊 x%、技能 y% 的傷害）' });
  atk('4111004', 'hermit', '楓幣攻擊', { mobs: 1, range: 350, fx: 'star', meso: 1, d: '丟出楓幣攻擊一隻怪物，傷害依消耗的楓幣而定，有機率造成 1.5 倍傷害；會解除怪物的防禦提升' });
  def('4111006', 'hermit', '二段跳', { t: 'fj', d: '跳躍時在空中使用，可以再往前跳一段；技能等級越高跳得越遠' });
  // ---------- 神偷 ----------
  def('4211003', 'cbandit', '偷竊術', { t: 'buff', pick: F('4211003', 'x'), pickP: F('4211003', 'prop'), d: '一段時間內攻擊怪物時有機率讓怪物掉出楓幣（傷害越高掉越多）' });
  def('4211005', 'cbandit', '楓幣護盾', { t: 'buff', mguard: F('4211005', 'x'), d: '一段時間內受到的傷害減半，減少的部分改用楓幣抵銷；楓幣用完就消失' });
  atk('4211006', 'cbandit', '楓幣炸彈', { box: [[-300, -120], [300, 50]], mexp: 1, d: '引爆周圍自己打倒怪物掉的楓幣，攻擊範圍內的怪物（楓幣越多傷害越高）' });
  // ---------- 格鬥家 ----------
  def('5110000', 'marauder', '擊暈精通', { t: 'passive', stunM: F('5110000', 'damage'), stunP: F('5110000', 'prop'), d: '攻擊昏迷中的怪物時，有機率造成額外傷害（爆擊）' });
  def('5110001', 'marauder', '能量集中', { t: 'passive', energy: 1, d: '攻擊打中怪物就會累積能量，能量滿了之後一段時間內攻擊、命中、迴避提升，並有機率不被擊退、碰到的怪物也會受到傷害；能量滿時才能使用能量技能' });
  MW.SKILLS.k5110001b = { n: '能量集中', o: 5110001, job: 'none', t: 'hidden', max: 40, watk: F('5110001', 'pad'), acc: F('5110001', 'acc'), eva: F('5110001', 'eva'), dur: F('5110001', 'time') };   // 能量滿的狀態（不在技能視窗）
  atk('5111002', 'marauder', '能量爆發', { box: [[-80, -100], [300, 30]], needEnergy: 1, d: '能量滿時使用，放出能量球攻擊前方多隻怪物' });
  atk('5111004', 'marauder', '能量吸收', { box: [[-100, -100], [0, 10]], mobs: 1, needEnergy: 1, drain: F('5111004', 'x'), d: '能量滿時使用，攻擊一隻怪物並把傷害的一部分轉成自己的 HP' });
  // ---------- 神槍手 ----------
  def('5211001', 'outlaw', '章魚砲台', { t: 'j3', cd: F('5211001', 'cooltime'), run: function (l) { summon('5211001', l, 'octo'); }, d: '在原地放一隻章魚，攻擊附近的怪物（不會移動）；冷卻 10 秒' });
  def('5211002', 'outlaw', '海鷗空襲', { t: 'j3', cd: F('5211002', 'cooltime'), run: function (l) { summon('5211002', l, 'gav'); }, d: '叫出海鷗飛到怪物上空丟手榴彈，爆炸後消失；冷卻 5 秒' });
  // 原著屬性
  Object.assign(MW.SKELEM, { 2111003: 'S' });

  // ======================================================================
  // 3. 使用技能：前置條件（鬥氣全滿、有屬性、能量滿、道具、冷卻、二段跳）
  // ======================================================================
  var us0 = G.useSkill, FAIL = 0;
  G.useSkill = function (id) {
    var S2 = SK3[id], me = G.me; if (!S2 || !me) return us0.apply(this, arguments);
    var l = lvOf(id); if (!l || (S2.job !== me.j3 && S2.job !== me.j2)) return us0.apply(this, arguments);
    var P = G.pl;
    if (S2.t === 'fj') { if (P.seg || P.rope || P.dead || P.fj || P.act) return; var mp = S2.mp(l); if (me.mp < mp) { G.sys('MP 不足'); return; } me.mp -= mp; P.fj = 1;
      P.vx = P.face * (380 + 6 * l); P.vy = Math.min(P.vy, -190); G.snd('jump'); NET.send('fx', { m: G.mapId, k: 'buff', a: 'jump', x: P.x, y: P.y, f: P.face }); return; }
    if (S2.cd) { var cd = (me.cd3 = me.cd3 || {}); if (cd[id] > Date.now()) { G.sys('「' + S2.n + '」還要 ' + Math.ceil((cd[id] - Date.now()) / 1000) + ' 秒才能再用'); return; } }
    if (S2.fin && orbs() < comboMax()) { G.sys('鬥氣全滿（' + comboMax() + ' 個）才能使用「' + S2.n + '」'); return; }
    if (S2.needCharge && !charge()) { G.sys('要先使用屬性之劍／棍才能使用「' + S2.n + '」'); return; }
    if (S2.needEnergy && !energyFull()) { G.sys('能量滿了才能使用「' + S2.n + '」'); return; }
    if (S2.meso) { var mc = V(S2.sid, 'moneyCon', l); if ((me.meso || 0) < mc) { G.sys('楓幣不足（需要 ' + mc + '）'); return; } }
    if (S2.mexp && !mesosNear(l, G.pl, ME()).length) { G.sys('附近沒有可以引爆的楓幣'); return; }
    var L = MW.J3.data.lv[S2.sid], ic = L && L.f.itemCon; if (ic === 4006000 || ic === 4006001) ic = 0;   // 使用者要求：取消魔法石、召喚石條件 if (ic && cnt(ic) < (L.f.itemConNo || 1)) { G.sys('需要「' + ((MW.ITEMS['o' + ic] || {}).n || ic) + '」' + (L.f.itemConNo || 1) + ' 個'); return; }
    if (CHG[id]) Object.keys(CHG).forEach(function (k) { if (k !== id) dropB(k); });   // 原著：屬性一次只能有一種
    FAIL = 0; var mp0 = me.mp, b0 = JSON.stringify(me.buffs || []), a0 = P.act, r = us0.apply(this, arguments);
    var used = !FAIL && (me.mp !== mp0 || JSON.stringify(me.buffs || []) !== b0 || (P.act && P.act !== a0)); FAIL = 0;
    if (used) { if (ic) take(ic, L.f.itemConNo || 1); if (S2.cd) me.cd3[id] = Date.now() + S2.cd(l) * 1000; }
    return r;
  };
  // 攻擊：用掉鬥氣、屬性；楓幣攻擊扣楓幣；楓幣炸彈（自己算傷害）；毒霧
  var at0 = G.attack;
  G.attack = function (skill) {
    var S2 = skill && SK3[skill], me = G.me; if (!S2 || !me) return at0.apply(this, arguments);
    var l = lvOf(skill);
    if (S2.mexp) return mesoExplode(skill, S2, l);
    var ch = S2.needCharge ? charge() : null, ok = at0.apply(this, arguments); if (!ok) return ok;
    if (S2.fin) { me.combo = 1; }
    if (ch) dropB(ch.id);
    if (S2.meso) me.meso = Math.max(0, (me.meso || 0) - V(S2.sid, 'moneyCon', l));
    if (S2.mist) makeMist(l);
    return ok;
  };

  // ======================================================================
  // 4. 傷害：鬥氣、屬性、擊暈精通、楓幣攻擊
  // ======================================================================
  var dl0 = G.dmgLine;
  G.dmgLine = function (m, S, lv, r, pct, crit) {
    var me = G.me, S2 = S && (SK3[S.id] || SK3['k' + (S.sid || '')]) || S;
    if (S2 && S2.meso && m) { var mc = V(S2.sid, 'moneyCon', lvOf('k' + S2.sid)), v = Math.round(mc * 10 * (0.5 + Math.random() * 0.5)), c = rnd(V(S2.sid, 'prop', lvOf('k' + S2.sid))); if (c) v = Math.round(v * 1.5); return { v: Math.min(199999, Math.max(1, v)), c: c }; }   // 原著（Cosmic）：楓幣×10，機率 1.5 倍
    var res = dl0.apply(this, arguments); if (!me || !m || (S && S.magic)) return res;
    var D = MW.MOBS[m.type], k = 1;
    if (hasB('k1111002') && me.j3 === 'crusader') { var o = orbs(), x = comboMax(); if (o > 0) k *= 1 + o / x * (V('1111002', 'damage', lvOf('k1111002')) - 100) / 100; }   // 鬥氣：全滿時傷害 = 技能的 damage%（120%），每個鬥氣平均分
    var ch = me.j3 === 'wknight' && charge(); if (ch) { k *= V(ch.id.slice(1), 'damage', ch.lv) / 100; var ea = D && MW.MOBELEM && MW.MOBELEM[D.id], dg = ea ? +((new RegExp(ch.el + '(\\d)').exec(ea) || [])[1] || 0) : 0; if (dg === 1) k = 0; else if (dg === 2) k *= 0.5; else if (dg === 3) k *= 1.5; }
    if (me.j3 === 'marauder' && m.frzT > G.t) { var sm = G.passive('stunM'); if (sm && rnd(G.passive('stunP'))) { k *= sm / 100; res.c = true; } }
    if (k !== 1) res.v = Math.min(199999, Math.max(1, Math.trunc(res.v * k)));
    return res;
  };

  // ======================================================================
  // 5. 打中之後：鬥氣累積、屬性（冰凍）、恐慌黑暗、影分身、偷竊術、能量累積
  // ======================================================================
  var comboT = 0, SUMHIT = 0;
  var hit0 = G.hitMobs;
  G.hitMobs = function (list, from) {
    var me = G.me, P = G.pl;
    if (me && from === ME() && list && list.length && !SUMHIT) {
      var s = G.curSkill, S2 = s && SK3[s];
      // 鬥氣：每次攻擊（不是每隻怪）＋1；虎咆哮、恐慌、昏迷不會累積（原著 Cosmic）
      if (me.j3 === 'crusader' && hasB('k1111002') && !FINISH[s] && s !== 'k1111008' && G.t - comboT > 0.25) { comboT = G.t; me.combo = Math.min(comboMax() + 1, (me.combo || 1) + 1); }
      // 冰屬性：凍結
      var ch = me.j3 === 'wknight' && charge(); if (ch && ch.el === 'I') list.forEach(function (h) { var t = V(ch.id.slice(1), 'y', ch.lv) || 2; h[2] = Object.assign(h[2] || {}, { frz: t, sk: +ch.id.slice(1) }); });
      // 恐慌：黑暗
      if (S2 && S2.dark) { var L = []; list.forEach(function (h) { if (rnd(S2.dark.prop(lvOf(s)))) L.push([h[0], { dark: S2.dark.time(lvOf(s)) }]); }); if (L.length) { J3.applyOp(L); NET.send('j3m', { m: G.mapId, L: L }); } }
      // 楓幣攻擊：解除怪物的物理、魔法防禦提升
      if (S2 && S2.meso) { var L2 = list.map(function (h) { return [h[0], { rm: ['pdd', 'mdd'] }]; }); J3.applyOp(L2); NET.send('j3m', { m: G.mapId, L: L2 }); }
      // 影分身：影子再打一次（普通攻擊 x%、技能 y%）
      var sp = bOf('k4111002'); if (sp && me.j3 === 'hermit') { var k = (s ? V('4111002', 'y', sp.lv) : V('4111002', 'x', sp.lv)) / 100;
        list.forEach(function (h) { var mb = G.mobs[h[0]]; if (!mb || !h[1]) return; var add = h[1].map(function (v) { return Math.max(1, Math.trunc(Math.abs(v) * k)); }); add.forEach(function (v, i) { G.dmgText(mb.x, mb.y - mb.h - 6 - (h[1].length + i) * 26, v, 'me', 0.15 + i * 0.08); }); h[1] = h[1].concat(add); }); }
      // 偷竊術：每一下有機率掉楓幣（傷害/20000×x，最少 1、最多 x；原著 Cosmic）
      var pk = bOf('k4211003'); if (pk && me.j3 === 'cbandit' && (!s || /^k4211002$|^k4211004$|^k4201005$|^d_double$|^t_dstab$/.test(s))) { var mx = V('4211003', 'x', pk.lv), pr = V('4211003', 'prop', pk.lv), adds = [];
        list.forEach(function (h) { var mb = G.mobs[h[0]]; if (!mb || !h[1]) return; h[1].forEach(function (v) { if (rnd(pr)) ppDrop(mb, v, mx, ME(), adds); }); }); if (adds.length) NET.send('dr', { m: G.mapId, add: adds }); }
      // 能量集中：每打中一隻怪累積能量（原著每隻 +x，滿 10000）
      if (me.j3 === 'marauder' && lvOf('k5110001') && !energyFull() && !(me.enT > G.t)) { me.energy = Math.min(10000, (me.energy || 0) + V('5110001', 'x', lvOf('k5110001')) * list.length); if (me.energy >= 10000) energyOn(); }
    }
    return hit0.apply(this, arguments);
  };
  var pseq = 0;
  // 楓幣炸彈：引爆自己打倒的怪掉的楓幣（原著：楓幣越多傷害越高；用戶端公式 (0.82×楓幣＋28)×53000/(楓幣＋5250)，最低 50%）
  // 楓幣炸彈：引爆自己的楓幣（原著公式 (0.82×楓幣＋28)×53000/(楓幣＋5250)，最低 50%）
  //   使用者要求（懷舊服做法）：偷竊術掉的楓幣（pp）不能撿，專門給楓幣炸彈引爆；我規劃的加強：偷竊術楓幣引爆時當作 5 倍楓幣（至少 500、最多 1000）計算傷害
  var PPK = 5;
  function mesosNear(l, src, owner) { var n = V('4211006', 'attackCount', l) || 10; return Object.keys(G.drops).map(function (k) { return G.drops[k]; }).filter(function (d) { var dx = d.x - src.x, dy = d.y - src.y; return d.meso > 0 && d.owner === owner && !d.pending && dx >= -300 && dx <= 300 && dy >= -120 && dy <= 50; }).sort(function (a, b) { return Math.abs(a.x - src.x) - Math.abs(b.x - src.x); }).slice(0, n); }
  function mesoExplode(skill, S2, l, B) {
    var me = G.me, P = B ? { x: B.x, y: B.y, face: B.face || 1 } : G.pl, own = B ? B.id : ME();
    if (!B) { if (G.pl.act || G.pl.dead || G.pl.rope) return false; var mp = S2.mp(l); if (me.mp < mp) { G.sys('MP 不足'); return false; } }
    var ms = mesosNear(l, P, own); if (!ms.length) return false; if (!B) me.mp -= S2.mp(l);
    var mobs = Object.keys(G.mobs).map(function (k) { return G.mobs[k]; }).filter(function (m) { var dx = m.x - P.x, dy = m.y - P.y; return !m.dead && dx >= -320 && dx <= 320 && dy >= -140 && dy <= 70; }).sort(function (a, b) { return Math.abs(a.x - P.x) - Math.abs(b.x - P.x); }).slice(0, V('4211006', 'mobCount', l) || 6), lines = {};
    ms.forEach(function (d, i) { delete G.drops[d.id]; var m = mobs.length ? mobs[i % mobs.length] : null; fx('4211006', 'hit/' + (i % 9), d.x, d.y - 20, P.face, i * 0.03);
      if (!m) return; var a = d.pp ? Math.max(500, Math.min(1000, d.meso * PPK)) : d.meso, mx = (0.82 * a + 28) * 53000 / (a + 5250), v = Math.max(1, Math.trunc(mx * (0.5 + Math.random() * 0.5))); (lines[m.id] = lines[m.id] || []).push(v); });
    NET.send('dr', { m: G.mapId, rm: ms.map(function (d) { return d.id; }) });
    var L = Object.keys(lines).map(function (id) { var m = G.mobs[id]; lines[id].forEach(function (v, i) { G.dmgText(m.x, m.y - m.h - 6 - i * 26, v, B ? 'other' : 'me', 0.1 + i * 0.05); }); return [id, lines[id]]; });
    fx('4211006', 'effect', P.x, P.y, P.face);
    if (B) { B.act = S2.anim || 'raw:alert2'; B.actT = 0.6; B.hitT = G.t; if (L.length) { if (G.auth) G.hitMobs(L, B.id); else NET.send('mh', { m: G.mapId, L: L, b: B.id }); } return true; }
    G.pl.act = { anim: S2.anim || 'raw:alert2', root: 1 }; G.pl.actT = G.pl.actDur = 0.6; G.pl.at = 0;
    if (L.length) { var cs = G.curSkill; G.curSkill = skill; try { G.hitMobs(L, ME()); } finally { G.curSkill = cs; } }
    return true; }
  // 偷竊術的楓幣：掉在怪物附近，不能撿（只能被楓幣炸彈引爆），30 秒後消失
  function ppDrop(m, v, mx, owner, adds) { var amt = Math.min(Math.max(Math.floor(Math.abs(v) / 20000 * mx), 1), mx), id = 'd' + ME().slice(0, 4) + 'p' + (++pseq);
    var dr = { id: id, x: Math.round(m.x + Math.random() * 100 - 50), y: m.y, fx: Math.round(m.x), fy: Math.round(m.y), owner: owner, t0: G.t, meso: amt, pop: 0, pp: 1 }; G.drops[id] = dr; adds.push({ id: id, x: dr.x, y: dr.y, fx: dr.fx, fy: dr.fy, owner: owner, meso: amt, pp: 1 }); }
  var cp0 = G.canPick; G.canPick = function (d) { return d && d.pp ? false : cp0.apply(this, arguments); };
  setInterval(function () { if (!G.drops) return; var rm = []; Object.keys(G.drops).forEach(function (k) { var d = G.drops[k]; if (d.pp && G.t - d.t0 > 30 && (d.owner === ME() || /^bot:/.test(d.owner || ''))) { delete G.drops[k]; rm.push(k); } }); if (rm.length) NET.send('dr', { m: G.mapId, rm: rm }); }, 2000);
  function energyFull() { return G.me && G.me.j3 === 'marauder' && hasB('k5110001b'); }
  function energyOn() { var me = G.me, l = lvOf('k5110001'); me.buffs = (me.buffs || []).filter(function (b) { return b.id !== 'k5110001b'; }); me.buffs.push({ id: 'k5110001b', lv: l, until: G.t + V('5110001', 'time', l) }); me.energy = 0; me.enT = G.t + V('5110001', 'time', l);
    G.sys('能量充滿了！', 'exp'); fx('5110001', 'effect0', G.pl.x, G.pl.y, G.pl.face); NET.send('fx', { m: G.mapId, k: 'buff', a: 'energy', x: G.pl.x, y: G.pl.y, f: G.pl.face }); }
  // 受到傷害：楓幣護盾、部分抵抗、黑暗（怪物命中減半）、能量滿時的不被擊退與身體攻擊
  var dt0 = G.dmgTaken;
  G.dmgTaken = function (power, magic, m) {
    var me = G.me, D = m && MW.MOBS[m.type], A = D && MW.MOBACC && MW.MOBACC[D.id], a0 = A && A[0];
    if (A && m.darkT > G.t) A[0] = Math.floor(a0 * 0.5);
    var r; try { r = dt0.apply(this, arguments); } finally { if (A) A[0] = a0; }
    if (r > 0 && magic && me && me.j3 && D) { var pr = G.passive('pres'); if (pr) { var ea = (MW.MOBELEM && MW.MOBELEM[D.id]) || '', set = me.j3 === 'fpmage' ? /[FS][12]/ : /[IL][12]/; if (set.test(ea)) r = Math.max(1, Math.trunc(r * (100 - pr) / 100)); } }   // 原著沒有怪物攻擊的屬性資料：用怪物本身的屬性（抗火、抗毒的怪多半用火、毒攻擊）判斷
    var mg = bOf('k4211005'); if (r > 0 && mg && me.j3 === 'cbandit') { r = Math.round(r / 2); var cost = Math.trunc(r * V('4211005', 'x', mg.lv) / 100); if ((me.meso || 0) < cost) { me.meso = 0; dropB('k4211005'); G.sys('楓幣用完了，「楓幣護盾」消失了'); } else me.meso -= cost; }   // 原著 Cosmic：傷害減半，楓幣扣減半後的 x%
    return r;
  };
  var hu0 = G.hurt;
  G.hurt = function (atkv, fromX, magic, mob) {
    var P = G.pl, full = energyFull(), s0 = full ? { vx: P.vx, vy: P.vy, x: P.x, y: P.y, seg: P.seg, rope: P.rope } : null, r = hu0.apply(this, arguments);
    if (full && P.knock && rnd(V('5110001', 'prop', lvOf('k5110001')))) { P.vx = s0.vx; P.vy = s0.vy; P.x = s0.x; P.y = s0.y; P.seg = s0.seg; P.rope = s0.rope; P.knock = 0; }   // 原著：能量滿時有機率不被擊退（Stance）
    if (full && mob && !mob.dead && !P.dead) { var rr = G.atkRange(null), v = G.dmgLine(mob, null, 1, rr, V('5110001', 'damage', lvOf('k5110001')), null).v; G.dmgText(mob.x, mob.y - mob.h - 6, v, 'me', 0); fx('5110001', 'hit/0', mob.x, mob.y - mob.h * 0.5, P.face); SUMHIT = 1; try { G.hitMobs([[mob.id, [v]]], ME()); } finally { SUMHIT = 0; } }   // 身體攻擊
    return r;
  };
  // 藥劑精通：藥水回復量 ×x%、持續型藥水時間 ×y%
  var ui = setInterval(function () { if (!MW.UI || !MW.UI.useItem) return; clearInterval(ui); var u0 = MW.UI.useItem;
    MW.UI.useItem = function (idx) { var me = G.me, it = me && me.inv.use[idx], D = it && MW.ITEMS[it.id], x = me && me.j3 === 'hermit' ? G.passive('alcH') : 0; if (!x || !D || D.scroll) return u0.apply(this, arguments);
      var y = G.passive('alcT'), h0 = D.hp, m0 = D.mp, t0 = D.time; if (D.hp) D.hp = Math.floor(D.hp * x / 100); if (D.mp) D.mp = Math.floor(D.mp * x / 100); if (D.time && y) D.time = Math.floor(D.time * y / 100);
      try { return u0.apply(this, arguments); } finally { D.hp = h0; D.mp = m0; D.time = t0; } }; }, 300);

  // ======================================================================
  // 6. 怪物狀態：毒霧中毒、黑暗、變蝸牛（mw-job3.js 的 j3m 訊息，大家一起套用）
  // ======================================================================
  J3.opx = function (m, op) { var D = MW.MOBS[m.type] || {};
    if (op.dark) m.darkT = G.t + op.dark;
    if (op.poi && !D.boss) { m.poiT = G.t + op.poi[0]; m.poiLv = op.poi[1]; m.poiN = G.t + 1; }
    if (op.doom && !D.boss && op.ty) { m.doomT = G.t + op.doom; m.doomTy = op.ty; m.slowT = G.t + op.doom; m.slowP = -60; } };

  // ======================================================================
  // 7. 毒霧（地上一片霧，持續期間每秒讓霧裡沒中毒的怪有機率中毒）
  // ======================================================================
  var MIST = [];
  function makeMist(l, B) { var P = B ? { x: B.x, y: B.y, face: B.face || 1 } : G.pl, o = { m: G.mapId, x: Math.round(P.x), y: Math.round(P.y), f: P.face, t0: G.t, until: G.t + V('2111003', 'time', l), l: l, own: 1, nx: G.t + 1 }; MIST.push(o); NET.send('j3mist', { m: o.m, x: o.x, y: o.y, f: o.f, d: V('2111003', 'time', l) }); }
  function mistTick() { MIST = MIST.filter(function (o) { return o.until > G.t && o.m === G.mapId; });
    MIST.forEach(function (o) { if (!o.own || G.t < o.nx) return; o.nx = G.t + 1; var lt = [-200, -150], rb = [200, 150], L = [], mk = [];
      Object.keys(G.mobs).forEach(function (k) { var m = G.mobs[k]; if (m.dead || m.poiT > G.t) return; var dx = m.x - o.x, dy = m.y - o.y; if (dx < lt[0] || dx > rb[0] || dy < lt[1] || dy > rb[1] + 20) return; if (!rnd(V('2111003', 'prop', o.l))) return; L.push([m.id, { poi: [V('2111003', 'time', o.l), o.l] }]); mk.push([m.id, [], { poi: [V('2111003', 'time', o.l), o.l], sk: 2111003 }]); });
      if (L.length) { J3.applyOp(L); NET.send('j3m', { m: G.mapId, L: L }); if (MW.SKFX) MW.SKFX.mark(mk, true); } }); }

  // ======================================================================
  // 8. 召喚物：神龍、銀鷹／金鷹、替身、章魚砲台、海鷗
  // ======================================================================
  var SUM = [], sseq = 0;
  MW.J3P = {};   // 替身：怪物的目標（mw-mobai.js tgtPos）
  function summon(sid, l, kind, B) {   // B：電腦隊員（使用者要求：電腦也會召喚）
    var P = B ? { x: B.x, y: B.y, face: B.face || 1, seg: B.seg } : G.pl, own = B ? B.id : ME();
    SUM = SUM.filter(function (s) { if (s.own && s.owner === own && s.sid === sid) { kill(s); return false; } return true; });   // 同一種召喚物只能有一個
    var t = kind === 'gav' ? 12 : V(sid, 'time', l), x = P.x + P.face * (kind === 'pup' ? 80 : kind === 'octo' ? 40 : -30), y = P.y;
    if (kind === 'pup' || kind === 'octo') { var sg = G.groundBelow(x, P.y - 20); if (!sg || Math.abs(sg.y - P.y) > 60) { x = P.x; sg = P.seg; } y = sg ? sg.y : P.y; }
    var s = { id: 'sm' + ME().slice(0, 5) + (++sseq), sid: sid, kind: kind, own: 1, owner: own, bot: B || null, m: G.mapId, x: x, y: y, f: P.face, t0: G.t, until: G.t + t, l: l, nx: G.t + 1, hp: kind === 'pup' ? V(sid, 'x', l) : 0, a: 'summoned', aT: G.t };
    SUM.push(s); if (kind === 'pup') { MW.J3P[s.id] = s; }
    NET.send('j3sum', { m: G.mapId, s: { id: s.id, sid: sid, kind: kind, x: Math.round(x), y: Math.round(y), f: s.f, d: t } });
  }
  function kill(s) { s.dead = G.t; delete MW.J3P[s.id]; if (s.own) NET.send('j3sum', { m: G.mapId, rm: s.id }); }
  function sumTick(dt) {
    var P = G.pl, me = G.me;
    SUM = SUM.filter(function (s) {
      if (s.m !== G.mapId) { delete MW.J3P[s.id]; return false; }
      if (s.dead) return G.t - s.dead < dur(xf(s.sid, 'summon/die')) + 0.05;
      if (G.t > s.until || (s.kind === 'pup' && s.hp <= 0)) { kill(s); return true; }
      // 跟著主人：鷹、龍在主人身後上方飄
      if (s.bot && (s.bot.dead || s.bot.m !== G.mapId)) { kill(s); return true; }
      var O = s.bot ? { x: s.bot.x, y: s.bot.y, face: s.bot.face } : s.owner === ME() ? P : G.others[s.owner];
      if ((s.kind === 'hawk' || s.kind === 'dragon') && O) { var tx = O.x - (O.face || O.f || 1) * 40, ty = O.y - 4 + Math.sin(G.t * 3) * 5;   /* 原著圖的原點在腳下，畫在主人的高度就是在頭上飛 */ s.x += (tx - s.x) * Math.min(1, dt * 4); s.y += (ty - s.y) * Math.min(1, dt * 4); s.f = O.face || O.f || 1; }
      if (!s.own) return true;
      // 攻擊
      if (s.kind === 'pup') { if (G.auth) Object.keys(G.mobs).forEach(function (k) { var m = G.mobs[k]; if (!m.dead && Math.abs(m.x - s.x) < 500 && Math.abs(m.y - s.y) < 250) { m.aggro = s.id; m.aggroT = G.t + 1; } }); return true; }   // 原著：附近的怪物都去打替身
      if (G.t < s.nx) return true;
      var range = s.kind === 'octo' ? 400 : s.kind === 'gav' ? 600 : 350, near = Object.keys(G.mobs).map(function (k) { return G.mobs[k]; }).filter(function (m) { return !m.dead && Math.abs(m.x - s.x) < range && Math.abs(m.y - s.y) < 220; }).sort(function (a, b) { return Math.abs(a.x - s.x) - Math.abs(b.x - s.x); });
      if (!near.length) { s.nx = G.t + 0.3; return true; }
      if (s.kind === 'gav') {   // 海鷗：飛到第一隻怪上空，丟手榴彈爆炸
        var t = near[0]; s.f = t.x > s.x ? 1 : -1; s.x += Math.max(-300 * dt, Math.min(300 * dt, t.x - s.x)); s.y += Math.max(-300 * dt, Math.min(300 * dt, t.y - 90 - s.y));
        if (Math.abs(t.x - s.x) < 20 && Math.abs(t.y - 90 - s.y) < 20) { s.a = 'attack1'; s.aT = G.t; NET.send('j3sa', { m: G.mapId, id: s.id, f: s.f });
          var area = near.filter(function (m) { return Math.abs(m.x - t.x) < 120 && Math.abs(m.y - t.y) < 100; }).slice(0, 6); setTimeout(function () { sumHit(s, area); }, 400); s.until = G.t + 0.6; s.nx = G.t + 99; }
        return true; }
      var tg = s.kind === 'octo' || s.kind === 'dragon' ? near.slice(0, 1) : near.slice(0, 1);
      s.f = tg[0].x > s.x ? 1 : -1; s.a = 'attack1'; s.aT = G.t; s.nx = G.t + Math.max(1.5, dur(xf(s.sid, 'summon/attack1')) + 0.6); NET.send('j3sa', { m: G.mapId, id: s.id, f: s.f });
      setTimeout(function () { sumHit(s, tg); }, 300);
      return true;
    });
    if (MW.J3P) Object.keys(MW.J3P).forEach(function (k) { if (!SUM.some(function (s) { return s.id === k && !s.dead; })) delete MW.J3P[k]; });
  }
  function sumHit(s, mobs) { if (s.bot) { var out = null; MW.BOTB.withMe(s.bot, function () { out = sumHit0(s, mobs); }); if (out && out.length) { if (G.auth) G.hitMobs(out, s.bot.id); else NET.send('mh', { m: G.mapId, L: out, b: s.bot.id }); } return; } var L0 = sumHit0(s, mobs); if (L0.length) { SUMHIT = 1; try { G.hitMobs(L0, ME()); } finally { SUMHIT = 0; } } }
  function sumHit0(s, mobs) {
    var L = [], l = s.l, S = s.kind === 'dragon' ? { id: 'k2311006', sid: '2311006', o: 2311006, magic: true, mad: F('2311006', 'mad'), mst: F('2311006', 'mastery') } : null, r = G.atkRange(S), pct = s.kind === 'dragon' ? 100 : V(s.sid, 'pad', l);
    mobs.forEach(function (m) { if (!G.mobs[m.id] || m.dead) return; var v = G.dmgLine(m, S, l, r, pct, null).v, st = null;
      if ((s.kind === 'hawk') && rnd(V(s.sid, 'prop', l))) st = { stn: 2, sk: +s.sid };
      L.push(st ? [m.id, [v], st] : [m.id, [v]]); G.dmgText(m.x, m.y - m.h - 6, v, s.bot ? 'other' : 'me', 0); fx(s.sid, 'hit/0', m.x, m.y - m.h * 0.5, s.f); });
    return L;
  }

  // ======================================================================
  // 9. 時空門
  // ======================================================================
  var DOORS = {};   // owner → {field, fx, fy, town, until}
  function openDoor(l) {
    var M = MW.MSMAP && MW.MSMAP.data[G.mapId], info = M && M.info || {}, town = info.returnMap;
    if (info.town || !town || town === 999999999 || !MW.MAPS[String(town)]) { G.sys('這裡不能使用「時空門」'); G.me.mp += SK3.k2311002.mp(l); FAIL = 1; return; }
    var P = G.pl, d = { owner: ME(), field: G.mapId, fx: Math.round(P.x), fy: Math.round(P.y), town: String(town), until: Date.now() + V('2311002', 'time', l) * 1000 };
    DOORS[d.owner] = d; sendDoor(d); G.sys('開啟了通往「' + ((MW.MAPS[d.town] || {}).n || '村莊') + '」的時空門', 'exp');
  }
  function sendDoor(d) { var p = MW.QUEST && MW.QUEST.party; if (!p) return; p.mem.forEach(function (m) { if (m[0] !== ME() && !/^bot:/.test(m[0])) NET.send('j3door', d, m[0]); }); }
  function townSpot(town) { var D = MW.MSMAP && MW.MSMAP.data[town]; if (!D || !D.life) return null; var t6 = (D.life.portals || []).filter(function (p) { return p[1] === 6; })[0]; return t6 ? [t6[4], t6[5]] : (MW.MAPS[town] || {}).spawnAt; }
  var pend = null;
  function doorTick() {
    var now = Date.now(); Object.keys(DOORS).forEach(function (k) { if (DOORS[k].until < now) delete DOORS[k]; });
    var M = G.map; if (!M) return; M.portals = (M.portals || []).filter(function (p) { return !p.j3door; });
    Object.keys(DOORS).forEach(function (k) { var d = DOORS[k];
      if (d.field === G.mapId) M.portals.push({ id: '__door' + k, x: d.fx, y: d.fy, to: d.town, tp: '__doorT', hid: 1, j3door: k });
      if (d.town === G.mapId) { var sp = townSpot(d.town); if (sp) { d.tx = sp[0]; d.ty = sp[1]; M.portals.push({ id: '__doorT' + k, x: sp[0], y: sp[1], to: d.field, tp: '__doorF', hid: 1, j3door: k }); } } });
    if (pend && G.mapId === pend.m && MW.MSMAP.data[G.mapId] && MW.MSMAP.data[G.mapId]._ok) { if (pend.door) { var sp2 = townSpot(pend.m); if (sp2) { pend.x = sp2[0]; pend.y = sp2[1]; } } if (pend.x != null) { var P = G.pl; P.x = pend.x; P.y = pend.y - 2; P.vx = P.vy = 0; P.seg = null; } pend = null; }
  }
  var em0 = G.enterMap;
  G.enterMap = function (id, portal) { if (portal === '__doorT' || portal === '__doorF') { var d = null; Object.keys(DOORS).forEach(function (k) { var x = DOORS[k]; if ((portal === '__doorT' && x.town === String(id) && x.field === G.mapId) || (portal === '__doorF' && x.field === String(id) && x.town === G.mapId)) d = x; });
      if (d) { if (portal === '__doorF') pend = { m: d.field, x: d.fx, y: d.fy }; else { var sp = townSpot(d.town); pend = sp ? { m: d.town, x: sp[0], y: sp[1] } : null; if (!sp) pend = { m: d.town, door: 1 }; } } return em0.call(this, id); }
    return em0.apply(this, arguments); };

  // ======================================================================
  // 10. 網路：別人的召喚物、毒霧、時空門
  // ======================================================================
  var hk = setInterval(function () { if (!NET || !NET.on) return; clearInterval(hk);
    NET.on('j3sum', function (d, from) { if (!d || d.m !== G.mapId) return; if (d.rm) { SUM.forEach(function (s) { if (s.id === d.rm && !s.dead) { s.dead = G.t; delete MW.J3P[s.id]; } }); return; }
      var s = d.s; if (!s || SUM.some(function (x) { return x.id === s.id; })) return; SUM.push({ id: s.id, sid: s.sid, kind: s.kind, own: 0, owner: from, m: G.mapId, x: s.x, y: s.y, f: s.f, t0: G.t, until: G.t + s.d, a: 'summoned', aT: G.t, hp: 1 }); if (s.kind === 'pup') MW.J3P[s.id] = SUM[SUM.length - 1]; });
    NET.on('j3sa', function (d) { if (!d || d.m !== G.mapId) return; SUM.forEach(function (s) { if (s.id === d.id) { s.a = 'attack1'; s.aT = G.t; s.f = d.f; } }); });
    NET.on('j3mist', function (d) { if (d && d.m === G.mapId) MIST.push({ m: d.m, x: d.x, y: d.y, f: d.f, t0: G.t, until: G.t + d.d, own: 0 }); });
    NET.on('j3door', function (d) { if (d && d.owner) DOORS[d.owner] = d; });
  }, 100);

  // ======================================================================
  // 11. 每一格：計時、鬥氣歸零、二段跳落地、能量
  // ======================================================================
  var last = 0, energyLoaded = 0;
  setInterval(function () {
    var me = G.me, P = G.pl; if (!me || !P) return; var now = G.t, dt = Math.min(0.1, Math.max(0, now - (last || now))); last = now;
    if (P.seg || P.rope) P.fj = 0;
    if (!hasB('k1111002')) me.combo = 1;
    if (me.j3 === 'marauder' && !energyLoaded) { energyLoaded = 1; var sc = document.createElement('script'); sc.src = 'mw-ms-sk-ec.js?v=1'; document.head.appendChild(sc); }
    if (me.enT && me.enT < G.t && !hasB('k5110001b')) { me.enT = 0; me.energy = 0; }
    sumTick(dt); mistTick(); doorTick();
    // 替身：怪物攻擊替身時扣 HP（簡化：每秒附近每隻正在攻擊的怪扣一次牠的攻擊力）
    SUM.forEach(function (s) { if (s.kind !== 'pup' || !s.own || s.dead) return; s.hT = (s.hT || 0) + dt; if (s.hT < 1) return; s.hT = 0; Object.keys(G.mobs).forEach(function (k) { var m = G.mobs[k]; if (!m.dead && m.aggro === s.id && Math.abs(m.x - s.x) < 120 && Math.abs(m.y - s.y) < 80) { s.hp -= Math.max(1, (MW.MOBS[m.type] || {}).atk || 1); s.a = 'hit'; s.aT = G.t; } }); });
  }, 50);

  // ======================================================================
  // 12. 畫面
  // ======================================================================
  function drawSum(c, s) {
    var a = s.dead ? 'die' : s.a, k = 'summon/' + a, seq = xf(s.sid, k), t = G.t - (s.dead || s.aT);
    if (!seq || !frame(seq, t)) { if (a !== 'stand' && a !== 'fly' && !s.dead) { s.a = (s.kind === 'hawk' || s.kind === 'dragon' || s.kind === 'gav') && xf(s.sid, 'summon/fly') ? 'fly' : 'stand'; s.aT = G.t; } seq = xf(s.sid, 'summon/' + s.a) || xf(s.sid, 'summon/stand'); t = G.t - s.aT; if (s.dead) return; }
    drawS(c, seq, t, s.x, s.y, s.f, !s.dead && (s.a === 'stand' || s.a === 'fly'));
  }
  MW.J3D = function (c) {
    // 毒霧（原著 tile：一格一格鋪滿範圍）
    MIST.forEach(function (o) { if (o.m !== G.mapId) return; for (var i = 0; i < 7; i++) { var s = xf('2111003', 'tile/' + i) || xf('2111003', 'tile/0'); if (s) drawS(c, s, G.t - o.t0 + i * 0.13, o.x - 180 + i * 60, o.y, o.f, true, Math.min(1, (o.until - G.t) * 2)); } });
    SUM.forEach(function (s) { if (s.m === G.mapId) drawSum(c, s); });
    FX = FX.filter(function (e) { if (G.t < e.t0) return true; return drawS(c, e.s, G.t - e.t0, e.x, e.y, e.f, false); });
    // 變蝸牛的怪：頭上的狀態圖示
    Object.keys(G.mobs).forEach(function (k) { var m = G.mobs[k]; if (m.doomT > G.t && !m.dead) drawS(c, xf('2311005', 'mob0'), G.t, m.x, m.y - 30, -1, true); });
  };
  // 畫在自己身後：影分身、鬥氣、能量
  MW.J3D.under = function (c) {
    // 時空門（畫在角色後面）
    Object.keys(DOORS).forEach(function (k) { var d = DOORS[k]; if (d.field === G.mapId) drawS(c, xf('2311002', 'mDoor'), G.t, d.fx, d.fy, -1, true); if (d.town === G.mapId && d.tx != null) drawS(c, xf('2311002', 'mDoor'), G.t, d.tx, d.ty, -1, true); });
    var me = G.me, P = G.pl; if (!me || !P || P.dead) return;
    if (hasB('k4111002') && me.j3 === 'hermit') { var an = MW.DOLL && MW.DOLL.actName ? MW.DOLL.actName(P.anim) : 'stand1', s = xf('4111002', 'special/' + an) || xf('4111002', 'special/stand1'); if (s) drawS(c, s, P.at || 0, P.x - P.face * 25, P.y, P.face, true, 0.85); }   // 影子在身後
    var o = orbs(); if (o > 0 && me.j3 === 'crusader') { var st = xf('1111002', 'state'); if (st) for (var i = 0; i < o; i++) { var ang = G.t * 2 + i * Math.PI * 2 / o; drawS(c, st.slice(1), G.t, P.x + Math.cos(ang) * 28, P.y - 40 + Math.sin(ang) * 10, -1, true); } }
    if (energyFull()) { var sp = xf('5110001', 'special'); if (sp) drawS(c, sp, G.t, P.x, P.y, P.face, true); }
    else if (me.j3 === 'marauder' && me.energy > 0) { c.fillStyle = '#000'; c.fillRect(Math.round(P.x - 21), Math.round(P.y + 4), 42, 5); c.fillStyle = '#ffd23c'; c.fillRect(Math.round(P.x - 20), Math.round(P.y + 5), Math.round(40 * me.energy / 10000), 3); }   // 能量量表（累積中）
  };
  // ======================================================================
  // 13. 電腦隊員（使用者要求：條件、狀態類的三轉技能也要用；挑最有效率的）
  // ======================================================================
  // 這招現在能不能用（mw-botbuild.js BB.atk 挑技能時，G.me 已換成電腦隊員）
  function botOk(S) { if (!S) return true; if (S.fin) return orbs() >= comboMax(); if (S.needCharge) return !!charge(); if (S.needEnergy) return energyFull(); if (S.meso || S.mexp) return false; return true; }
  // 打完之後：鬥氣、屬性、能量、影分身、異常狀態、能量吸收、毒霧（G.me 已換成電腦隊員）
  function botPost(b, A, out) {
    var me = G.me, k = A && A.k, S = k && SK3[k], l = k ? lvOf(k) : 0, hit = out.some(function (h) { return h[1].some(function (v) { return v > 0; }); });
    if (me.j3 === 'crusader' && hasB('k1111002')) { if (S && S.fin) me.combo = 1; else if (hit && k !== 'k1111008') me.combo = Math.min(comboMax() + 1, (me.combo || 1) + 1); }
    var ch = charge(); if (S && S.needCharge && ch) dropB(ch.id);
    if (me.j3 === 'marauder' && lvOf('k5110001') && !energyFull() && hit) { me.energy = (me.energy || 0) + V('5110001', 'x', lvOf('k5110001')) * out.length; if (me.energy >= 10000) { me.energy = 0; me.buffs = (me.buffs || []).filter(function (x) { return x.id !== 'k5110001b'; }); me.buffs.push({ id: 'k5110001b', lv: lvOf('k5110001'), until: G.t + V('5110001', 'time', lvOf('k5110001')) }); fx('5110001', 'effect0', b.x, b.y, b.face); } }
    var sp = me.j3 === 'hermit' && bOf('k4111002');
    out.forEach(function (h) { var m = G.mobs[h[0]]; if (!m) return; var st = h[2] || {};
      if (sp) { var kk = (k ? V('4111002', 'y', sp.lv) : V('4111002', 'x', sp.lv)) / 100, add = h[1].filter(function (v) { return v > 0; }).map(function (v) { return Math.max(1, Math.trunc(v * kk)); }); add.forEach(function (v, i) { G.dmgText(m.x, m.y - m.h - 6 - (h[1].length + i) * 24, v, 'other', 0.3 + i * 0.08); }); h[1] = h[1].concat(add); }
      if (S && S.stun && rnd(S.stun.prop(l))) st.stn = S.stun.time(l); if (S && S.freeze) st.frz = S.freeze(l); if (S && S.poison && rnd(S.poison.prop(l))) st.poi = [S.poison.time(l), l];
      if (ch && ch.el === 'I') st.frz = V(ch.id.slice(1), 'y', ch.lv) || 2;
      if (S && S.dark && rnd(S.dark.prop(l))) { J3.applyOp([[m.id, { dark: S.dark.time(l) }]]); NET.send('j3m', { m: G.mapId, L: [[m.id, { dark: S.dark.time(l) }]] }); }
      if (Object.keys(st).length) { st.sk = S ? +S.sid : ch ? +ch.id.slice(1) : 0; h[2] = st; } });
    if (S && S.drain) { var tot = 0; out.forEach(function (h) { h[1].forEach(function (v) { tot += v; }); }); var hp = Math.min(Math.round(tot * S.drain(l) / 100), Math.round(b.hm / 2)); if (hp > 0) { b.hp = Math.min(b.hm, b.hp + hp); G.dmgText(b.x, b.y - 80, hp, 'heal', 0.2); } }
    if (S && S.mist) makeMist(l, b);
    var pk = me.j3 === 'cbandit' && bOf('k4211003'); if (pk && (!k || /^k4211002$|^k4211004$|^k4201005$|^t_dstab$/.test(k))) { var mx = V('4211003', 'x', pk.lv), pr = V('4211003', 'prop', pk.lv), adds = []; out.forEach(function (h) { var m = G.mobs[h[0]]; if (m) h[1].forEach(function (v) { if (v > 0 && rnd(pr)) ppDrop(m, v, mx, b.id, adds); }); }); if (adds.length) NET.send('dr', { m: G.mapId, add: adds }); }   // 偷竊術（電腦）
  }
  // 召喚、魔法變身術：沒有或結束了就放（附近有怪才放；章魚、海鷗照原著冷卻）
  var BSUM = { priest: [['2311006', 'dragon', 600]], ranger3: [['3111005', 'hawk', 600], ['3111002', 'pup', 300]], sniper: [['3211005', 'hawk', 600], ['3211002', 'pup', 300]], outlaw: [['5211001', 'octo', 350], ['5211002', 'gav', 450]] };
  function botSupport(b) {
    var me = b.me, j3 = me && me.j3, cd = (me.cd3 = me.cd3 || {}); if (!j3) return false;
    var near = function (r) { return Object.keys(G.mobs).map(function (k) { return G.mobs[k]; }).filter(function (m) { return !m.dead && Math.abs(m.x - b.x) < r && Math.abs(m.y - b.y) < 200; }); };
    var L = BSUM[j3] || [];
    for (var i = 0; i < L.length; i++) { var sid = L[i][0], kind = L[i][1], k = 'k' + sid, l = (me.skills || {})[k] || 0; if (!l || (cd[k] || 0) > G.t) continue;
      if (SUM.some(function (s) { return s.owner === b.id && s.sid === sid && !s.dead && s.until > G.t; })) continue; if (!near(L[i][2]).length) continue;
      summon(sid, l, kind, b); var ct = V(sid, 'cooltime', l); cd[k] = G.t + Math.max(ct || 0, kind === 'pup' ? V(sid, 'time', l) : 3); return k; }
    if (j3 === 'cbandit' && (me.skills || {}).k4211006 && !((cd.k4211006 || 0) > G.t)) { var l3 = me.skills.k4211006, ms = mesosNear(l3, b, b.id), mm = near(320).length;   // 楓幣炸彈（電腦）：身邊有 5 包以上、或 3 包以上而且有 3 隻以上的怪就引爆
      if (mm && (ms.length >= 5 || (ms.length >= 3 && mm >= 3))) { MW.BOTB.withMe(b, function () { mesoExplode('k4211006', SK3.k4211006, l3, b); }); cd.k4211006 = G.t + 0.8; return 'k4211006'; } }
    if (j3 === 'priest' && (me.skills || {}).k2311005 && !((cd.k2311005 || 0) > G.t)) { var l2 = me.skills.k2311005, T = near(160).filter(function (m) { return !(MW.MOBS[m.type] || {}).boss && !(m.doomT > G.t); }).slice(0, 6);
      if (T.length >= 2) { var snail = MW.MOBSK && MW.MOBSK.key(100100); if (MW.MOBSK && MW.MOBSK.art) MW.MOBSK.art(100100); var Lo = T.filter(function () { return rnd(V('2311005', 'prop', l2)); }).map(function (m) { return [m.id, { doom: V('2311005', 'time', l2), ty: snail }]; }); J3.applyOp(Lo); NET.send('j3m', { m: G.mapId, L: Lo }); cd.k2311005 = G.t + 4; return 'k2311005'; } }
    return false;
  }
  MW.J3.x = { botOk: botOk, botPost: botPost, botSupport: botSupport, XF: XF, DOORS: DOORS, mists: function () { return MIST; }, orbs: orbs, charge: charge, energyFull: energyFull, sums: function () { return SUM; } };
})();
