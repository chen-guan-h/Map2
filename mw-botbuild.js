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
  BB.gender = function (j) { return FEM[j] ? 'f' : 'm'; };   // 使用者要求：外觀照轉職村莊風格（勇士之村原住民野獸風、魔法森林神秘優雅、弓箭手村自然、墮落城市墮落龐克、鯨魚號海上）；髮型、髮色、臉型、眼睛顏色、膚色由我搭配，女角膚色偏白皙；同職業多隻時外觀不重複
  BB.LOOKP = {"sword":[[30790,30560,30440],[7,2,1],[20015,20019,20000],[0,4,2],[1,2,0]],"page":[[30180,30810,30370],[3,7,0],[20020,20018,20003],[0,1,4],[1,0]],"spearman":[[30400,30620,30030],[0,7,2],[20024,20020,20000],[0,4,2],[2,1]],"fighter":[[31710,31170,31700],[1,7,0],[21003,21009,21016],[0,2,4],[0,3,1]],"arcane":[[31150,31580,31520],[6,5,3],[21018,21012,21019],[6,1,5],[3,0]],"fp":[[30120,30460,30300],[1,2,0],[20010,20017,20002],[2,0,4],[0,3]],"il":[[30200,30570,30820],[5,3,0],[20002,20011,20010],[1,5,0],[0,3]],"cleric":[[31590,31790,31570],[3,7,1],[21004,21020,21021],[1,4,5],[3,0]],"ranger":[[30410,30650,30010],[4,7,3],[20001,20014,20012],[3,4,0],[0,1]],"hunter":[[30260,30330,30240],[3,7,2],[20005,20001,20021],[4,3,0],[0,1]],"xbowman":[[30210,30670,30490],[2,7,0],[20011,20013,20005],[0,3,4],[0,1]],"shade":[[30090,30630,30130],[6,4,0],[20016,20023,20009],[2,6,0],[0,3]],"assassin":[[31690,31040,31240],[0,6,1],[21015,21009,21024],[2,6,0],[0,3]],"bandit":[[30610,30040,30700],[4,1,0],[20004,20008,20016],[2,0,6],[0,3,2]],"brawler":[[30360,30550,30140],[5,0,7],[20018,20003,20025],[1,0,5],[1,0,2]],"infighter":[[31720,31680,31360],[5,1,0],[21009,21003,21016],[1,0,2],[0,3,1]],"gunslinger":[[30780,30680,30150],[7,2,0],[20025,20000,20018],[0,1,4],[1,0]]};   // 職業：[髮型, 髮色(個位數), 臉型, 眼睛顏色(百位數), 膚色]
  BB.pickLook = function (j, used) { var Q = BB.LOOKP[j], I = (window.MW_MS || {}).idx || {}; if (!Q) return null; var n = Q.map(function (a) { return a.length; }), N = n.reduce(function (a, b) { return a * b; }, 1), first = null;
    for (var k = 0; k < N; k++) { var d = [], r = k; n.forEach(function (m) { d.push(r % m); r = Math.floor(r / m); }); var sI = d[0], cI = (d[1] + d[0]) % n[1], fI = (d[2] + d[0] + d[1]) % n[2], eI = (d[3] + d[0]) % n[3], kI = (d[4] + d[0]) % n[4];   // 換髮型最快，其他部分跟著錯開（一對一，不會重複）
      var L = [String(Q[0][sI] + Q[1][cI]), String(Q[2][fI] + 100 * Q[3][eI]), Q[4][kI]]; if (!I[L[0]] || !I[L[1]]) continue; if (!first) first = L; if (!(used || []).some(function (u) { return u.hair === L[0] && u.face === L[1] && u.skin === L[2]; })) return L; }
    return first; };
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
  var ATK = { sword: ['w_power', 'w_slash'], fighter: ['w_power', 'w_slash'], page: ['w_power', 'w_slash'], spearman: ['w_power', 'w_slash'], arcane: ['m_claw', 'm_bolt'], fp: ['k2101004', 'm_claw'], il: ['k2201004', 'k2201005', 'm_claw'],   /* 使用者要求：會用範圍技能（群體攻擊、雷電術） */ cleric: ['k2301005', 'm_claw'],
    ranger: ['r_double', 'r_blow'], hunter: ['k3101005', 'r_double'], xbowman: ['k3201005', 'r_double'], shade: ['t_lucky'], assassin: ['t_lucky'], bandit: ['k4201005', 't_dstab'],
    brawler: ['p_flash', 'p_kick'], infighter: ['k5101003', 'k5101004', 'k5101002', 'p_flash', 'p_kick'], gunslinger: ['k5201001', 'k5201002', 'p_double'] };   /* 範圍技能：迴旋踢、螺旋拳、背旋踢、手榴彈 */
  // 三轉（使用者要求第三階段：電腦隊員用三轉技能）：70 級起自動三轉；鬥氣、屬性攻擊、能量、召喚這些要條件或狀態的技能電腦不用
  var J3OF = { fighter: 'crusader', page: 'wknight', spearman: 'dknight', fp: 'fpmage', il: 'ilmage', cleric: 'priest', hunter: 'ranger3', xbowman: 'sniper', assassin: 'hermit', bandit: 'cbandit', infighter: 'marauder', gunslinger: 'outlaw' };
  var SKL3 = { crusader: [['k1111002', 30], ['k1111005', 30], ['k1111003', 30], ['k1111008', 30], ['k1110001', 20], ['k1110000', 20]], wknight: [['k1211003', 30], ['k1211002', 30], ['k1210001', 20], ['k1210000', 20]], dknight: [['k1311001', 30], ['k1311003', 30], ['k1311008', 20], ['k1310000', 20]],
    fpmage: [['k2111002', 30], ['k2110001', 30], ['k2111006', 30], ['k2111005', 20], ['k2111003', 30]], ilmage: [['k2211002', 30], ['k2210001', 30], ['k2211003', 30], ['k2211006', 30], ['k2211005', 20]], priest: [['k2311003', 30], ['k2311004', 30], ['k2311006', 30], ['k2311005', 30], ['k2310000', 20]],
    ranger3: [['k3111004', 30], ['k3110000', 20], ['k3111006', 30], ['k3111002', 5], ['k3111005', 30], ['k3111003', 30]], sniper: [['k3211004', 30], ['k3210000', 20], ['k3211006', 30], ['k3211002', 5], ['k3211005', 30], ['k3211003', 30]], hermit: [['k4111005', 30], ['k4111002', 30], ['k4111001', 20]],
    cbandit: [['k4211004', 30], ['k4211006', 30], ['k4211003', 20], ['k4211002', 30], ['k4210000', 20]], marauder: [['k5110001', 40], ['k5111002', 30], ['k5111004', 20], ['k5110000', 20]], outlaw: [['k5211004', 30], ['k5211005', 30], ['k5210000', 20], ['k5211006', 30], ['k5211001', 30], ['k5211002', 30]] };
  Object.assign(ATK, { crusader: ['k1111005', 'k1111003', 'k1111008', 'w_power', 'w_slash'], wknight: ['k1211002'].concat(ATK.page), dknight: ['k1311001', 'k1311003', 'w_power', 'w_slash'], fpmage: ['k2111002', 'k2111003', 'k2111006'].concat(ATK.fp), ilmage: ['k2211002', 'k2211003', 'k2211006'].concat(ATK.il), priest: ['k2311004'].concat(ATK.cleric),
    ranger3: ['k3111004', 'k3111003', 'k3111006'].concat(ATK.hunter), sniper: ['k3211004', 'k3211003', 'k3211006'].concat(ATK.xbowman), hermit: ['k4111005'].concat(ATK.assassin), cbandit: ['k4211004', 'k4211002'].concat(ATK.bandit), marauder: ['k5111002', 'k5111004'].concat(ATK.infighter), outlaw: ['k5211004', 'k5211005', 'k5210000', 'k5211006'].concat(ATK.gunslinger) });
  BB.J3OF = J3OF;
  // 武器動作（技能本身沒有指定原著動作時）
  var WACT = { sword: ['swingO1', 'swingO2', 'swingO3', 'stabO1', 'stabO2'], spear: ['swingT2', 'swingP1', 'swingP2', 'stabT1', 'stabT2'], wand: ['swingO1', 'swingO3'], staff: ['swingO1', 'swingO3'],
    bow: ['shoot1'], xbow: ['shoot2'], claw: ['swingO1', 'swingO2', 'swingO3'], dagger: ['swingO1', 'swingO2', 'swingO3', 'stabO1', 'stabO2'], gun: ['shoot2'] };
  BB.ranged = function (j) { var w = (WT[j] || [])[0]; return w === 'bow' || w === 'xbow' || w === 'claw' || w === 'gun' || MAGE.indexOf(w) >= 0; };
  // ---------- 裝備 ----------
  // 使用者要求：玩家丟出的裝備交給適合的電腦（mw-botgear.js）——能不能穿、哪件傷害比較高
  BB.usable = function (j, lv, g, id) { var D = MW.ITEMS[id], X = (window.MW_MS || {}).idx || {}, b = BB.base(j), P = plan(j, Math.max(1, Math.min(200, lv))), ok = [P[0], P[1]].concat(P[3]); if (!D || D.type !== 'equip' || !D.req) return false; var r = D.req, sl = D.slot;
    if ((r.lv || 0) > lv || (r.job && [].concat(r.job).indexOf(b) < 0)) return false; if (D.art && X[D.art] && X[D.art][2] === (g === 'm' ? 'f' : 'm')) return false; var gc = /^10[456]([01])/.exec(String(D.art)); if (gc && gc[1] !== (g === 'm' ? '0' : '1')) return false;
    if (['str', 'dex', 'int', 'luk'].some(function (st) { return (r[st] || 0) > 4 && ok.indexOf(st) < 0; })) return false;
    if (sl === 'weapon') return (WT[j] || []).indexOf(D.wt) >= 0; return ['hat', 'top', 'bottom', 'shoes', 'gloves', 'ear', 'cape', 'ring', 'pendant', 'face', 'eye'].indexOf(sl) >= 0 || (sl === 'shield' && !!SHIELD[j]); };
  BB.gscore = function (j, lv, it) { if (!it) return 0; var s = it.s || {}, P = plan(j, Math.max(1, lv)), mg = BB.base(j) === 'arcane';   // 傷害優先：攻擊力（法師魔攻）最重，其次主屬性、副屬性；防禦只用來分高下
    return (mg ? (s.matk || 0) * 4 : (s.watk || 0) * 4) + (s[P[0]] || 0) + (s[P[1]] || 0) * 0.3 + (s.acc || 0) * 0.1 + (s.def || 0) * 0.05 + (s.mdef || 0) * 0.02 + (s.hpMax || 0) * 0.005; };
  BB.mergeGear = function (eq, j, lv, g) { var O = BB.curGear; if (!O) return eq; Object.keys(O).forEach(function (sl) { var it = O[sl]; if (!it || !MW.ITEMS[it.id] || !BB.usable(j, lv, g, it.id)) return; if (!eq[sl] || BB.gscore(j, lv, it) >= BB.gscore(j, lv, eq[sl])) eq[sl] = it; }); return eq; };
  function pickGear(j, lv, g) { var I = MW.ITEMS, X = (window.MW_MS || {}).idx || {}, b = BB.base(j), P = plan(j, lv), ok = [P[0], P[1]].concat(P[3]), best = {};
    Object.keys(I).forEach(function (k) { var D = I[k]; if (!/^e/.test(k) || D.type !== 'equip' || !D.req || !D.art || !X[D.art]) return; var r = D.req, sl = D.slot;
      if ((r.lv || 0) > lv || (r.job && [].concat(r.job).indexOf(b) < 0)) return; if (X[D.art][2] === (g === 'm' ? 'f' : 'm')) return;   var gc = /^10[456]([01])/.exec(String(D.art)); if (gc && gc[1] !== (g === 'm' ? '0' : '1')) return;   // 原著：衣服、褲子、套服 1040／1060／1050 男用、1041／1061／1051 女用
      if (['str', 'dex', 'int', 'luk'].some(function (s) { return (r[s] || 0) > 4 && ok.indexOf(s) < 0; })) return;   // 要點到配點以外的屬性才能穿的不穿
      if (sl === 'weapon') { if ((WT[j] || []).indexOf(D.wt) < 0) return; } else if (['hat', 'top', 'bottom', 'shoes', 'gloves', 'ear'].indexOf(sl) < 0 && !(sl === 'shield' && SHIELD[j])) return;
      var s = D.s || {}, sc = (r.lv || 0) * 1000 + (s.watk || 0) * 3 + (s.matk || 0) * 3 + (s.def || 0) + (s[P[0]] || 0) * 2 + (r.job ? 1 : 0);
      if (!best[sl] || sc > best[sl][1]) best[sl] = [k, sc]; });
    var eq = {}; Object.keys(best).forEach(function (sl) { eq[sl] = { id: best[sl][0], s: Object.assign({}, I[best[sl][0]].s || {}) }; });
    if (eq.top && /^e105/.test(eq.top.id)) delete eq.bottom;   // 套服：不穿褲子
    return eq; }
  // 箭矢、飛鏢、子彈（使用者要求）：一轉固定最基本的一種，二轉、三轉、四轉各上升一階
  //   飛鏢：海星鏢 → 月光鏢 → 木製飛鏢 → 金屬飛鏢；弓：弓專用箭矢 → 青銅箭矢 → 紅色箭矢 → 鑽石箭矢；弩同理；子彈：子彈 → 分裂子彈 → 強力子彈 → 活力子彈
  var AMMO = { claw: [2070000, 2070001, 2070002, 2070003], bow: [2060000, 2060001, 2060003, 2060004], xbow: [2061000, 2061001, 2061003, 2061004], gun: [2330000, 2330001, 2330002, 2330003] };
  function ammo(j) { var w = (WT[j] || [])[0], L = AMMO[w]; if (!L) return [0, null]; var id = L[BB.base(j) !== j ? 1 : 0], D = MW.ITEMS['c' + id]; return [D && D.ammo ? D.ammo.pad : 0, id]; }
  // ---------- 技能點數 ----------
  function alloc(list, sp, S) { (list || []).forEach(function (e) { var k = e[0]; if (!MW.SKILLS[k]) return;
    (function up(k, to) { var D = MW.SKILLS[k]; if (!D) return; to = Math.min(to, D.max || 20); Object.keys(D.req || {}).forEach(function (r) { if ((S[r] || 0) < D.req[r]) up(r, D.req[r]); });
      while (sp.n > 0 && (S[k] || 0) < to && Object.keys(D.req || {}).every(function (r) { return (S[r] || 0) >= D.req[r]; })) { S[k] = (S[k] || 0) + 1; sp.n--; } })(k, e[1]); }); }
  // ---------- 建立：等級 → 能力值、裝備、技能、HP ----------
  BB.build = function (j, lv, g) {
    var b = BB.base(j), j2 = b !== j ? j : null; if (j2) lv = Math.max(30, lv); lv = Math.max(1, lv);
    var J = MW.JOBS[b], rq = b === 'arcane' ? 8 : 10, eq = BB.mergeGear(pickGear(j, lv, g), j, lv, g), P = plan(j, lv), st = { str: 4, dex: 4, int: 4, luk: 4 }, need = {};
    Object.keys(eq).forEach(function (sl) { var r = MW.ITEMS[eq[sl].id].req || {}; ['str', 'dex', 'int', 'luk'].forEach(function (s) { need[s] = Math.max(need[s] || 0, r[s] || 0); }); });
    st[P[1]] = Math.max(4, P[2], need[P[1]] || 0); P[3].forEach(function (s) { st[s] = Math.max(4, need[s] || 0); });
    var pool = 25 + 5 * (lv - 1); st[P[0]] = Math.max(4, pool - Object.keys(st).filter(function (s) { return s !== P[0]; }).reduce(function (a, s) { return a + st[s]; }, 0));
    var j3 = j2 && lv >= 70 && MW.JOBS[J3OF[j2]] ? J3OF[j2] : null, sp3 = { n: 0 };
    var me = { name: '', job: b, j2: j2, j3: j3, lv: lv, str: st.str, dex: st.dex, int: st.int, luk: st.luk, eq: eq, skills: {}, buffs: [], cds: {}, inv: {}, hpMax: 50, mpMax: 5, hp: 1, mp: 1 };
    // 一級一級升上來：轉職、技能點數、HP（原著每級平均值；最大 HP 增加的被動技能照當時的等級算）
    var sp1 = { n: 0 }, sp2 = { n: 0 }, L1 = SKL[j === 'bandit' ? 'bandit1' : j === 'gunslinger' ? 'gun1' : b], avg = function (a) { return a ? (a[0] + a[1]) / 2 : 0; }, hp = 50;
    for (var L = 2; L <= lv; L++) {
      if (L < rq) { hp += 14; continue; }
      if (L === rq) { hp += 14 + avg(J.jobHp); sp1.n += 1; } else if (!j2 || L < 30) { sp1.n += 3; } else if (L === 30) { sp2.n += 1; hp += b === 'arcane' ? 0 : 325; } else if (j3 && L === 70) { sp3.n += 1; hp += b === 'arcane' ? 0 : 325; } else if (j3 && L > 70) sp3.n += 3; else sp2.n += 3;
      if (L > rq) { me.skills = me.skills || {}; var up = 0; Object.keys(me.skills).forEach(function (k) { var S = MW.SKILLS[k]; if (S && S.t === 'passive' && S.hpUp) up += S.hpUp(me.skills[k]); }); hp += (L > 70 ? 2 : 1) * (avg(J.hp) + up); }
      alloc(L1, sp1, me.skills); if (j2) alloc(SKL[j2], sp2, me.skills); if (j3) alloc(SKL3[j3], sp3, me.skills); }
    // 命中要夠：副屬性是 DEX 的（劍士、海盜），DEX 點到打同等級的怪大約九成打得中（原著命中公式；同等級怪物迴避的中位數）
    if (P[1] === 'dex' && P[0] !== 'dex') { var E = evaAt(lv), tgt = Math.ceil(E * 3.3), lim = 0; while (lim++ < 300 && me.str > 4 && withMe({ me: me }, function () { return G().acc(); }) < tgt) { me.dex++; me.str--; } }
    me.hpMax = Math.round(hp); me.mpMax = 100 + lv * 10 + Math.max(0, lv - 70) * 10; me.hp = me.hpMax; me.mp = me.mpMax; var am = ammo(j); me.ammo = am[0]; me.ammoId = am[1];
    return me; };
  var EVA = {}; function evaAt(lv) { if (EVA[lv] != null) return EVA[lv]; var L = Object.keys(MW.MOBS).map(function (k) { return MW.MOBS[k]; }).filter(function (D) { return !D.boss && Math.abs((D.lv || 0) - lv) <= 3 && MW.MOBACC && MW.MOBACC[D.id]; }).map(function (D) { return MW.MOBACC[D.id][1] || 0; }).sort(function (a, c) { return a - c; });
    return (EVA[lv] = L.length ? L[L.length >> 1] : 0); }
  // 暫時把 G.me 換成電腦隊員，用玩家同一套原著公式算
  function withMe(b, fn) { var g = G(), o = g.me, ap = g._ammoPad; g.me = b.me; g._ammoPad = b.me.ammo || 0; try { return fn(); } finally { g.me = o; g._ammoPad = ap; } }
  BB.withMe = withMe;
  BB.hm = function (b) { return withMe(b, function () { return Math.max(1, G().hpMax()); }); };
  BB.spd = function (b) { return withMe(b, function () { return 1 + (G().buff('speed') || 0) / 100; }); };
  // 這次攻擊用的技能
  BB.atk = function (b, mob, cnt) { var j = b.j2 || b.job, L = (b.me && b.me.j3 && ATK[b.me.j3]) || ATK[j] || ATK[b.job]; return withMe(b, function () {
    var best = null, bv = -1;   // 學了的攻擊技能裡，挑一次傷害（期望值）最高的
    for (var i = 0; i < L.length; i++) { var k = L[i], S = MW.SKILLS[k], l = b.me.skills[k] || 0; if (!S || !l || (S.w && !S.w()) || (MW.J3 && MW.J3.x && MW.J3.x.botOk && !MW.J3.x.botOk(S))) continue;   /* 三轉：鬥氣全滿、有屬性、能量滿才用 */
      var Sx = Object.assign({ id: k }, S), r = G().atkRange(Sx), ev = (r[0] + r[1]) / 2 * (S.magic ? 1 : (S.dmg ? S.dmg(l) : 100) / 100) * (S.hitsT ? +S.hitsT(l) || S.hits || 1 : S.hits || 1) / (S.delay || 0.8);
      var el = mob && S.magic && MW.SKELEM[S.o || S.sid], ea = el && MW.MOBELEM[MW.MOBS[mob.type].id], dg = ea ? +((new RegExp(el + '(\\d)').exec(ea) || [])[1] || 0) : 0; if (dg === 1) ev = 0; else if (dg === 2) ev *= 0.5; else if (dg === 3) ev *= 1.5;   // 看怪物的屬性（弱點、抗性、無效）
      if (cnt) { var rg3 = S.rangeT ? S.rangeT(l) || S.range : S.range || 80, nm = cnt(rg3), mx = S.splash ? 6 : S.mobsT ? S.mobsT(l) : S.mobs || 1; ev = nm ? ev * Math.min(nm, mx) : ev * 0.01; }   // 一次期望傷害 × 打得到的怪數（射程內沒有怪的技能幾乎不選）
      if (ev > bv) { bv = ev; best = [k, S, l]; } }
    if (!best) return null; return (function (k, S, l) {
      var w = (WT[j] || [])[0], an = S.anim && S.anim.indexOf('raw:') === 0 ? S.anim : WACT[w] ? 'raw:' + WACT[w][Math.floor(Math.random() * WACT[w].length)] : null;
      var rng = S.rangeT ? S.rangeT(l) || S.range : S.range || 80; if (k === 't_lucky' && b.me.skills.t_keen) rng += MW.SKILLS.t_keen.rangeAdd(b.me.skills.t_keen) || 0;
      return { k: k, S: Object.assign({ id: k }, S), l: l, anim: an, rng: rng, fx: S.fx || 'slash', mobs: S.mobs || 1, pierce: !!S.pierce }; })(best[0], best[1], best[2]); }); };
  // 一次攻擊打中一隻怪的每一下傷害（0＝打空）
  BB.hits = function (b, m, A) { return withMe(b, function () { var g = G(), S = A.S, l = A.l, D = MW.MOBS[m.type], r = g.atkRange(S), pct = S.dmg ? S.dmg(l) : 100, crit = (A.rng > 150 && !S.magic) ? [g.critRate(), g.passive('critD') || 0] : null, n = S.hitsT ? +S.hitsT(l) || S.hits || 1 : S.hits || 1, out = [];
    for (var i = 0; i < n; i++) { var v = g.dmgLine(m, S, l, r, pct, crit).v; if (Math.random() > g.hitChance(D, !!S.magic)) v = 0; if (g.gm && g.gm.oneHit) v = m.hp + 1; out.push(v); } return out; }); };
  // 被打：原著公式；魔心防禦（MP 吸收一部分，電腦隊員不計 MP）、神之保護、傷害反擊（一部分還給怪物）照技能數值減少
  BB.taken = function (b, power, magic, mob) { return withMe(b, function () { var g = G(), v = g.dmgTaken(power, magic, mob); if (v <= 0) return v;
    var gd = g.buff('guard'), iv = g.buff('inv'), pg = magic ? 0 : g.buff('pg'), r = 0; if (pg && mob && !mob.dead) { r = Math.max(1, Math.floor(v * pg / 100)); v -= r; b.reflect = [mob, r]; }
    if (iv) v = Math.floor(v * (100 - iv) / 100); if (gd) v -= Math.round(v * gd / 100); return Math.max(1, v); }); };
  // 只對自己有效的增益（使用者要求：電腦隊員也要用）：快速武器、鐵壁、魔心防禦、魔法盔甲、集中術、衝刺、傷害反擊、神之保護、無形箭
  //   隱身術、橡木偽裝（用了就不能攻擊）、飛翔（只影響下降）不用
  var SELF = { sword: ['w_iron'], arcane: ['m_guard', 'm_armor'], ranger: ['r_focus'], brawler: ['p_dash'],
    fighter: ['k1101004', 'k1101007'], page: ['k1201004', 'k1201007'], spearman: ['k1301004'], cleric: ['k2301003'], hunter: ['k3101002', 'k3101004'], xbowman: ['k3201002', 'k3201004'],
    assassin: ['k4101003'], bandit: ['k4201002'], infighter: ['k5101006'], gunslinger: ['k5201003'], wknight: ['k1211003'], dknight: ['k1311008'], fpmage: ['k2111005'], ilmage: ['k2211005'], crusader: ['k1111002'], hermit: ['k4111002'], cbandit: ['k4211003'] };   /* 三轉：火焰之劍、龍之血、魔力加速 */
  BB.selfBuffs = function (b) { return (SELF[b.job] || []).concat(b.j2 ? SELF[b.j2] || [] : []).concat(b.me && b.me.j3 ? SELF[b.me.j3] || [] : []).filter(function (k) { var S = MW.SKILLS[k]; return S && (b.me.skills[k] || 0) > 0 && withMe(b, function () { return !S.w || S.w(); }); }); };
  BB.boosted = function (b) { var g = G(); return (b.me.buffs || []).some(function (x) { var S = MW.SKILLS[x.id]; return x.until > g.t && S && S.boost; }); };
  BB.int = function (b) { return withMe(b, function () { var g = G(); return [g.total('int'), g.total('luk'), Math.min(1999, g.total('matk') + g.total('int'))]; }); };
  // 外觀：穿上的裝備蓋過基本服裝
  BB.look = function (b) { var eq = b.me.eq, L = MW.AV.withEquip(b.look, eq); if (!eq.bottom && eq.top && /^e105/.test(eq.top.id)) L.bottom = ''; return MW.AV.fix(L, b.g); };
  BB.wp = function (b) { return b.me.eq.weapon ? b.me.eq.weapon.id : ''; };
  // 增益：加在電腦隊員身上（原著持續時間）
  BB.addBuff = function (b, id, l) { var S = MW.SKILLS[id], g = G(); if (!S || !S.dur) return; b.me.buffs = (b.me.buffs || []).filter(function (x) { return x.id !== id && x.until > g.t; }); b.me.buffs.push({ id: id, lv: l, until: g.t + S.dur(l) }); };
  BB.hasBuff = function (b, id, left) { var g = G(); return (b.me.buffs || []).some(function (x) { return x.id === id && x.until > g.t + (left || 0); }); };
})();
