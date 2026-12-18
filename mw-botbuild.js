// ==========================================================================
// 電腦隊員的職業、裝備、能力值、技能（照使用者要求）
//   職業：一轉 5 種；Lv.30 以上多出原著二轉 12 種（隊長選）
//   性別：一轉法師女、其他男；二轉僧侶、刺客、狂戰士、打手女，其他男
//   裝備：照等級穿原著裝備（帽子、衣服、褲子、鞋子、手套、武器，劍士系加盾牌），外觀跟著變
//   能力值：推薦配點（副屬性點到裝備需求、命中夠用，其餘點主屬性；劍士 DEX＝等級＋15、法師 LUK＝等級＋3、盜賊 DEX 25、打手 DEX＝等級（至少 20））
//   技能：推薦配點順序；傷害、被打的傷害都用玩家同一套原著公式（G.atkRange、G.dmgLine、G.dmgTaken）
// ==========================================================================
(function () {
  var MW = window.MW, BB = MW.BOTB = {};
  function G() { return MW.G; }
  var J1 = ['sword', 'arcane', 'ranger', 'shade', 'brawler'], J2L = ['fighter', 'page', 'spearman', 'fp', 'il', 'cleric', 'hunter', 'xbowman', 'assassin', 'bandit', 'infighter', 'gunslinger'];
  var FEM = { arcane: 1, cleric: 1, assassin: 1, fighter: 1, infighter: 1 };
  BB.jobs = function (lv) { return lv >= 30 ? J1.concat(J2L) : J1.slice(); };
  BB.base = function (j) { var J = MW.JOBS[j]; return J && J.p ? J.p : j; };
  BB.gender = function (j) { return FEM[j] ? 'f' : 'm'; };
  var MAGE = ['wand', 'staff'], WT = { sword: ['sword'], fighter: ['sword'], page: ['sword'], spearman: ['spear'], arcane: MAGE, fp: MAGE, il: MAGE, cleric: MAGE, ranger: ['bow'], hunter: ['bow'], xbowman: ['xbow'],
    shade: ['claw'], assassin: ['claw'], bandit: ['dagger'], brawler: ['knuckle'], infighter: ['knuckle'], gunslinger: ['gun'] };
  var SHIELD = { sword: 1, fighter: 1, page: 1 };
  // 配點：[主屬性, 副屬性, 副屬性最少, 其他可點的屬性]
  function plan(j, lv) { var b = BB.base(j);
    if (b === 'sword') return ['str', 'dex', lv + 15, []]; if (b === 'arcane') return ['int', 'luk', lv + 3, []]; if (b === 'ranger') return ['dex', 'str', 4, []];
    if (b === 'shade') return ['luk', 'dex', 25, j === 'bandit' ? ['str'] : []]; if (j === 'gunslinger') return ['dex', 'str', 4, []]; return ['str', 'dex', Math.max(20, lv), []]; }
  // 技能推薦配點順序 [技能, 點到幾級]（二轉的隊伍增益先點 1 級，電腦隊員之間才放得出來）
  var SKL = {
    sword: [['w_power', 1], ['w_slash', 1], ['w_power', 20], ['w_slash', 20], ['w_hprec', 5], ['w_maxhp', 10], ['w_endure', 3], ['w_iron', 20], ['w_hprec', 16], ['w_endure', 8]],
    arcane: [['m_bolt', 1], ['m_claw', 20], ['m_guard', 20], ['m_mprec', 5], ['m_maxmp', 10], ['m_armor', 20], ['m_bolt', 20], ['m_mprec', 16]],
    ranger: [['r_blow', 1], ['r_double', 20], ['r_crit', 20], ['r_amazon', 3], ['r_eye', 8], ['r_focus', 20], ['r_amazon', 16], ['r_blow', 20]],
    shade: [['t_lucky', 20], ['t_nimble', 3], ['t_keen', 8], ['t_nimble', 20], ['t_disorder', 3], ['t_dark', 20], ['t_dstab', 20]],
    bandit1: [['t_dstab', 20], ['t_nimble', 3], ['t_keen', 8], ['t_nimble', 20], ['t_disorder', 3], ['t_dark', 20], ['t_lucky', 20]],
    brawler: [['p_flash', 20], ['p_bullet', 20], ['p_kick', 20], ['p_dash', 10], ['p_double', 20]],
    gun1: [['p_double', 20], ['p_bullet', 20], ['p_dash', 10], ['p_kick', 20], ['p_flash', 20]],
    fighter: [['k1101006', 1], ['k1100000', 20], ['k1101004', 20], ['k1101006', 20], ['k1100002', 30], ['k1101007', 30]],
    page: [['k1200000', 20], ['k1201004', 20], ['k1200002', 30], ['k1201006', 20], ['k1201007', 30]],
    spearman: [['k1301006', 3], ['k1301007', 1], ['k1300000', 20], ['k1301004', 20], ['k1301007', 30], ['k1301006', 20], ['k1300002', 30]],
    fp: [['k2100000', 3], ['k2101001', 1], ['k2101004', 30], ['k2101001', 20], ['k2101005', 30], ['k2100000', 20], ['k2101002', 20], ['k2101003', 20]],
    il: [['k2200000', 3], ['k2201001', 1], ['k2201004', 30], ['k2201001', 20], ['k2201005', 30], ['k2200000', 20], ['k2201002', 20], ['k2201003', 20]],
    cleric: [['k2301002', 5], ['k2301003', 5], ['k2301004', 1], ['k2301002', 30], ['k2301004', 20], ['k2301005', 30], ['k2300000', 20], ['k2301001', 20], ['k2301003', 20]],
    hunter: [['k3100000', 20], ['k3101002', 20], ['k3101005', 30], ['k3100001', 30], ['k3101004', 20], ['k3101003', 20]],
    xbowman: [['k3200000', 20], ['k3201002', 20], ['k3201005', 30], ['k3200001', 30], ['k3201004', 20], ['k3201003', 20]],
    assassin: [['k4101004', 1], ['k4100000', 20], ['k4101003', 20], ['k4100001', 30], ['k4101004', 20], ['k4100002', 3], ['k4101005', 30], ['k4100002', 20]],
    bandit: [['k4201003', 1], ['k4200000', 20], ['k4201002', 20], ['k4201005', 30], ['k4201003', 20], ['k4200001', 20], ['k4201004', 30]],
    infighter: [['k5100001', 20], ['k5101006', 20], ['k5101003', 20], ['k5101004', 20], ['k5100000', 10], ['k5101002', 20], ['k5101005', 10]],
    gunslinger: [['k5200000', 20], ['k5201003', 20], ['k5201001', 20], ['k5201002', 20], ['k5201004', 20], ['k5201005', 10], ['k5201006', 20]] };
  // 攻擊用的技能（依序：學了、武器對就用）
  var ATK = { sword: ['w_power'], fighter: ['w_power'], page: ['w_power'], spearman: ['w_power'], arcane: ['m_claw', 'm_bolt'], fp: ['k2101004', 'm_claw'], il: ['k2201004', 'm_claw'], cleric: ['k2301005', 'm_claw'],
    ranger: ['r_double', 'r_blow'], hunter: ['k3101005', 'r_double'], xbowman: ['k3201005', 'r_double'], shade: ['t_lucky'], assassin: ['t_lucky'], bandit: ['k4201005', 't_dstab'],
    brawler: ['p_flash'], infighter: ['k5101003', 'p_flash'], gunslinger: ['k5201001', 'p_double'] };
  // 武器動作（技能本身沒有指定原著動作時）
  var WACT = { sword: ['swingO1', 'swingO2', 'swingO3', 'stabO1', 'stabO2'], spear: ['swingT2', 'swingP1', 'swingP2', 'stabT1', 'stabT2'], wand: ['swingO1', 'swingO3'], staff: ['swingO1', 'swingO3'],
    bow: ['shoot1'], xbow: ['shoot2'], claw: ['swingO1', 'swingO2', 'swingO3'], dagger: ['swingO1', 'swingO2', 'swingO3', 'stabO1', 'stabO2'], gun: ['shoot2'] };
  BB.ranged = function (j) { var w = (WT[j] || [])[0]; return w === 'bow' || w === 'xbow' || w === 'claw' || w === 'gun' || MAGE.indexOf(w) >= 0; };
  // ---------- 裝備 ----------
  function pickGear(j, lv, g) { var I = MW.ITEMS, X = (window.MW_MS || {}).idx || {}, b = BB.base(j), P = plan(j, lv), ok = [P[0], P[1]].concat(P[3]), best = {};
    Object.keys(I).forEach(function (k) { var D = I[k]; if (!/^e/.test(k) || D.type !== 'equip' || !D.req || !D.art || !X[D.art]) return; var r = D.req, sl = D.slot;
      if ((r.lv || 0) > lv || (r.job && r.job !== b)) return; if (X[D.art][2] === (g === 'm' ? 'f' : 'm')) return;   var gc = /^10[456]([01])/.exec(String(D.art)); if (gc && gc[1] !== (g === 'm' ? '0' : '1')) return;   // 原著：衣服、褲子、套服 1040／1060／1050 男用、1041／1061／1051 女用
      if (['str', 'dex', 'int', 'luk'].some(function (s) { return (r[s] || 0) > 4 && ok.indexOf(s) < 0; })) return;   // 要點到配點以外的屬性才能穿的不穿
      if (sl === 'weapon') { if ((WT[j] || []).indexOf(D.wt) < 0) return; } else if (['hat', 'top', 'bottom', 'shoes', 'gloves'].indexOf(sl) < 0 && !(sl === 'shield' && SHIELD[j])) return;
      var s = D.s || {}, sc = (r.lv || 0) * 1000 + (s.watk || 0) * 3 + (s.matk || 0) * 3 + (s.def || 0) + (s[P[0]] || 0) * 2 + (r.job ? 1 : 0);
      if (!best[sl] || sc > best[sl][1]) best[sl] = [k, sc]; });
    var eq = {}; Object.keys(best).forEach(function (sl) { eq[sl] = { id: best[sl][0], s: Object.assign({}, I[best[sl][0]].s || {}) }; });
    if (eq.top && /^e105/.test(eq.top.id)) delete eq.bottom;   // 套服：不穿褲子
    return eq; }
  // 箭矢、飛鏢、子彈的攻擊力（原著：飛鏢 Lv.10 起，照等級換比較好的；箭矢用青銅箭矢；子彈照等級）
  function ammo(j, lv) { var w = (WT[j] || [])[0]; if (w === 'claw') return Math.min(27, 15 + 2 * Math.floor(Math.max(0, lv - 10) / 10)); if (w === 'bow' || w === 'xbow') return 1; if (w === 'gun') return lv >= 70 ? 16 : lv >= 50 ? 14 : lv >= 30 ? 12 : 10; return 0; }
  // ---------- 技能點數 ----------
  function alloc(list, sp, S) { (list || []).forEach(function (e) { var k = e[0]; if (!MW.SKILLS[k]) return;
    (function up(k, to) { var D = MW.SKILLS[k]; if (!D) return; to = Math.min(to, D.max || 20); Object.keys(D.req || {}).forEach(function (r) { if ((S[r] || 0) < D.req[r]) up(r, D.req[r]); });
      while (sp.n > 0 && (S[k] || 0) < to && Object.keys(D.req || {}).every(function (r) { return (S[r] || 0) >= D.req[r]; })) { S[k] = (S[k] || 0) + 1; sp.n--; } })(k, e[1]); }); }
  // ---------- 建立：等級 → 能力值、裝備、技能、HP ----------
  BB.build = function (j, lv, g) {
    var b = BB.base(j), j2 = b !== j ? j : null; if (j2) lv = Math.max(30, lv); lv = Math.max(1, lv);
    var J = MW.JOBS[b], rq = b === 'arcane' ? 8 : 10, eq = pickGear(j, lv, g), P = plan(j, lv), st = { str: 4, dex: 4, int: 4, luk: 4 }, need = {};
    Object.keys(eq).forEach(function (sl) { var r = MW.ITEMS[eq[sl].id].req || {}; ['str', 'dex', 'int', 'luk'].forEach(function (s) { need[s] = Math.max(need[s] || 0, r[s] || 0); }); });
    st[P[1]] = Math.max(4, P[2], need[P[1]] || 0); P[3].forEach(function (s) { st[s] = Math.max(4, need[s] || 0); });
    var pool = 25 + 5 * (lv - 1); st[P[0]] = Math.max(4, pool - Object.keys(st).filter(function (s) { return s !== P[0]; }).reduce(function (a, s) { return a + st[s]; }, 0));
    var me = { name: '', job: b, j2: j2, lv: lv, str: st.str, dex: st.dex, int: st.int, luk: st.luk, eq: eq, skills: {}, buffs: [], cds: {}, inv: {}, hpMax: 50, mpMax: 5, hp: 1, mp: 1 };
    // 一級一級升上來：轉職、技能點數、HP（原著每級平均值；最大 HP 增加的被動技能照當時的等級算）
    var sp1 = { n: 0 }, sp2 = { n: 0 }, L1 = SKL[j === 'bandit' ? 'bandit1' : j === 'gunslinger' ? 'gun1' : b], avg = function (a) { return a ? (a[0] + a[1]) / 2 : 0; }, hp = 50;
    for (var L = 2; L <= lv; L++) {
      if (L < rq) { hp += 14; continue; }
      if (L === rq) { hp += 14 + avg(J.jobHp); sp1.n += 1; } else if (!j2 || L < 30) { sp1.n += 3; } else if (L === 30) { sp2.n += 1; hp += b === 'arcane' ? 0 : 325; } else sp2.n += 3;
      if (L > rq) { me.skills = me.skills || {}; var up = 0; Object.keys(me.skills).forEach(function (k) { var S = MW.SKILLS[k]; if (S && S.t === 'passive' && S.hpUp) up += S.hpUp(me.skills[k]); }); hp += avg(J.hp) + up; }
      alloc(L1, sp1, me.skills); if (j2) alloc(SKL[j2], sp2, me.skills); }
    me.hpMax = Math.round(hp); me.mpMax = 100 + lv * 10; me.hp = me.hpMax; me.mp = me.mpMax; me.ammo = ammo(j, lv);
    return me; };
  // 暫時把 G.me 換成電腦隊員，用玩家同一套原著公式算
  function withMe(b, fn) { var g = G(), o = g.me, ap = g._ammoPad; g.me = b.me; g._ammoPad = b.me.ammo || 0; try { return fn(); } finally { g.me = o; g._ammoPad = ap; } }
  BB.withMe = withMe;
  BB.hm = function (b) { return withMe(b, function () { return Math.max(1, G().hpMax()); }); };
  BB.spd = function (b) { return withMe(b, function () { return 1 + (G().buff('speed') || 0) / 100; }); };
  // 這次攻擊用的技能
  BB.atk = function (b) { var j = b.j2 || b.job, L = ATK[j] || ATK[b.job]; return withMe(b, function () {
    for (var i = 0; i < L.length; i++) { var k = L[i], S = MW.SKILLS[k], l = b.me.skills[k] || 0; if (!S || !l || (S.w && !S.w())) continue;
      var w = (WT[j] || [])[0], an = S.anim && S.anim.indexOf('raw:') === 0 ? S.anim : WACT[w] ? 'raw:' + WACT[w][Math.floor(Math.random() * WACT[w].length)] : null;
      var rng = S.rangeT ? S.rangeT(l) || S.range : S.range || 80; if (k === 't_lucky' && b.me.skills.t_keen) rng += MW.SKILLS.t_keen.rangeAdd(b.me.skills.t_keen) || 0;
      return { k: k, S: Object.assign({ id: k }, S), l: l, anim: an, rng: rng, fx: S.fx || 'slash', mobs: S.mobs || 1, pierce: !!S.pierce }; }
    return null; }); };
  // 一次攻擊打中一隻怪的每一下傷害（0＝打空）
  BB.hits = function (b, m, A) { return withMe(b, function () { var g = G(), S = A.S, l = A.l, D = MW.MOBS[m.type], r = g.atkRange(S), pct = S.dmg ? S.dmg(l) : 100, crit = (A.rng > 150 && !S.magic) ? [g.critRate(), g.passive('critD') || 0] : null, n = S.hitsT ? +S.hitsT(l) || S.hits || 1 : S.hits || 1, out = [];
    for (var i = 0; i < n; i++) { var v = g.dmgLine(m, S, l, r, pct, crit).v; if (Math.random() > g.hitChance(D, !!S.magic)) v = 0; if (g.gm && g.gm.oneHit) v = m.hp + 1; out.push(v); } return out; }); };
  BB.taken = function (b, power, magic, mob) { return withMe(b, function () { return G().dmgTaken(power, magic, mob); }); };
  BB.int = function (b) { return withMe(b, function () { var g = G(); return [g.total('int'), g.total('luk'), Math.min(1999, g.total('matk') + g.total('int'))]; }); };
  // 外觀：穿上的裝備蓋過基本服裝
  BB.look = function (b) { var eq = b.me.eq, L = MW.AV.withEquip(b.look, eq); if (!eq.bottom && eq.top && /^e105/.test(eq.top.id)) L.bottom = ''; return MW.AV.fix(L, b.g); };
  BB.wp = function (b) { return b.me.eq.weapon ? b.me.eq.weapon.id : ''; };
  // 增益：加在電腦隊員身上（原著持續時間）
  BB.addBuff = function (b, id, l) { var S = MW.SKILLS[id], g = G(); if (!S || !S.dur) return; b.me.buffs = (b.me.buffs || []).filter(function (x) { return x.id !== id && x.until > g.t; }); b.me.buffs.push({ id: id, lv: l, until: g.t + S.dur(l) }); };
  BB.hasBuff = function (b, id, left) { var g = G(); return (b.me.buffs || []).some(function (x) { return x.id === id && x.until > g.t + (left || 0); }); };
})();
