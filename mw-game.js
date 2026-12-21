// ==========================================================================
// 楓葉世界（暫名）：遊戲核心
//   楓之谷式物理（走、跳、下跳、梯子繩子、傳送點）、角色與職業、怪物、戰鬥、掉寶、經驗與升級、連線同步
//   怪物與掉寶由「同地圖中最早進房的玩家」負責判定，其他人送出攻擊請求
// ==========================================================================
(function () {
  var MW = window.MW, A = window.MWA, NET = MW.NET;
  var G = MW.G = {
    me: null, map: null, mapId: null, cam: { x: 0, y: 0 }, t: 0, mobs: {}, drops: {}, others: {}, fx: [], dmg: [], proj: [], keys: {}, touch: {},
    rates: { exp: 1, drop: 20, meso: 1, ts: 0 }, gm: { god: 0, oneHit: 0, speed: 0, show: 0 }, img: {}, ready: false, chat: [], sfx: 1, auth: false, authT: 0
  };
  var VIEW_H = 480, TILE = 48;
  var fixT = setInterval(function () { var k = MW.QD && MW.QD.itemKey && MW.QD.itemKey(2022253), D = k && MW.ITEMS[k]; if (!D) return; clearInterval(fixT); if (!D.buff) D.buff = ['jump', 3, 180]; }, 1000);   // 原著蘑菇糖（Item.wz spec）：跳躍 +3、3 分鐘
  var WALK = 125, JUMP = 555, GRAV = 2000, MAXFALL = 670, CLIMB = 100;
  // 原著 Map.wz 的輸送帶（foothold 有 force 的，玩具城一帶）：[x1, y1, x2, y2, force]（原始座標）
  var CONV = {"108000502":[[1017,105,1239,105,-180],[1159,34,1381,34,180],[2068,14,2290,14,180],[-4,39,218,39,-180],[1304,-32,1526,-32,-180]],"108000501":[[1017,105,1239,105,-180],[1159,34,1381,34,180],[2068,14,2290,14,180],[-4,39,218,39,-180],[1304,-32,1526,-32,-180]],"922000020":[[-297,36,-66,36,-180],[-1923,-15,-1692,-15,180],[-397,-196,-166,-196,120],[896,45,1127,45,-120],[-1668,39,-1437,39,-120],[1148,-17,1379,-17,180]],"922000000":[[-1198,93,-967,93,180],[-943,29,-712,29,-180],[-1180,-34,-949,-34,-120],[-932,-93,-701,-93,180],[-658,-119,-427,-119,180],[-309,-87,-78,-87,-180],[882,-80,1113,-80,-120],[1689,-38,1920,-38,180],[1694,-117,1925,-117,-180],[1954,-146,2185,-146,180],[2508,-33,2739,-33,-180],[3049,-105,3280,-105,-180],[3313,-146,3544,-146,-120],[3555,-188,3786,-188,180],[3315,-66,3546,-66,120],[1497,120,1728,120,180],[1302,120,1497,120,180],[1728,120,1850,120,180],[1179,120,1302,120,180],[1850,120,2081,120,180],[2081,120,2199,120,180],[948,120,1179,120,180],[773,120,948,120,180],[543,120,773,120,180],[367,120,543,120,180],[193,120,367,120,180],[16,120,193,120,180],[-210,120,16,120,180],[-327,120,-210,120,180],[2199,120,2430,120,180],[-558,120,-327,120,180]],"922000021":[[-297,36,-66,36,-180],[-1923,-15,-1692,-15,180],[-397,-196,-166,-196,120],[896,45,1127,45,-120],[-1668,39,-1437,39,-120],[1148,-17,1379,-17,180]],"220030000":[[799,-140,1030,-140,180],[796,-46,1027,-46,-180],[-396,-78,-165,-78,120],[-1338,-126,-1107,-126,180]],"220020300":[[174,-180,405,-180,-120],[-1456,-100,-1225,-100,120],[-1178,-139,-947,-139,-180],[-793,-128,-562,-128,120],[-521,-128,-290,-128,-180],[1157,-158,1388,-158,120]],"220020000":[[-354,103,-123,103,180],[-124,-1072,107,-1072,-130],[-94,103,137,103,120],[173,103,404,103,-180],[399,52,630,52,-120]],"220020400":[[-1094,-137,-863,-137,180],[714,-110,945,-110,180],[909,-174,1140,-174,-120]],"220020100":[[471,-144,702,-144,-120],[-228,-158,3,-158,-180],[-1087,-140,-856,-140,180],[-390,-109,-159,-109,120],[1337,-132,1568,-132,-120]],"220020200":[[-1367,-127,-1136,-127,180],[-1536,-196,-1305,-196,180],[-465,-116,-234,-116,120],[-217,-86,14,-86,-180],[7,-135,238,-135,180],[893,-96,1124,-96,120],[1152,-122,1383,-122,-180]],"220000001":[[-14,97,275,97,-150]],"220030100":[[832,-116,1063,-116,-120],[-767,-133,-536,-133,180],[1586,-118,1817,-118,-180]]};
  function conveyor(P) { var L = CONV[G.mapId]; if (!L || !P.seg) return 0; var D = MW.MSMAP && MW.MSMAP.data[G.mapId], o = (D && D.off) || { x: 0, y: 0 };
    for (var i = 0; i < L.length; i++) { var f = L[i], x1 = f[0] - o.x, x2 = f[2] - o.x, y1 = f[1] - o.y, y2 = f[3] - o.y; if (P.x < Math.min(x1, x2) || P.x > Math.max(x1, x2)) continue; var y = x2 === x1 ? y1 : y1 + (y2 - y1) * (P.x - x1) / (x2 - x1); if (Math.abs(P.y - y) < 4) return f[4] / 100; } return 0; }   // 原著爬繩梯每秒 100
  // ---------- 圖片 ----------
  function loadImg(url) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = url; }); }
  G.loadAll = function () {
    var L = [], I = G.img;
    if (MW.DOLL) L.push(MW.DOLL.load());
    ['m', 'f'].forEach(function (g) { var C = A.chars && A.chars[g]; if (!C) return; Object.keys(C.anims).forEach(function (k) { L.push(loadImg(C.anims[k].img).then(function (im) { (I['c' + g] = I['c' + g] || {})[k] = im; })); }); });
    Object.keys(A.npcs).forEach(function (k) { L.push(loadImg(A.npcs[k].img).then(function (im) { (I.npc = I.npc || {})[k] = im; })); });
    Object.keys(A.mobs).forEach(function (k) { Object.keys(A.mobs[k].anims).forEach(function (a) { L.push(loadImg(A.mobs[k].anims[a].img).then(function (im) { ((I.mob = I.mob || {})[k] = I.mob[k] || {})[a] = im; })); }); });
    Object.keys(A.props).forEach(function (k) { L.push(loadImg(A.props[k]).then(function (im) { (I.prop = I.prop || {})[k] = im; })); });
    ['set', 'back', 'middle'].forEach(function (k) { L.push(loadImg(A.tiles[k]).then(function (im) { I[k] = im; })); });
    L.push(loadImg(A.fx.poof.img).then(function (im) { I.poof = im; }));
    Object.keys(A.pets || {}).forEach(function (k) { Object.keys(A.pets[k].anims).forEach(function (a) { L.push(loadImg(A.pets[k].anims[a].img).then(function (im) { ((I.pet = I.pet || {})[k] = I.pet[k] || {})[a] = im; })); }); });
    return Promise.all(L).then(function () { MW.ICON && MW.ICON.build(); });
  };
  // ---------- 存檔 ----------
  var SAVE_KEY = 'mw_save_v1';
  G.newChar = function (name, g, petType, look) {
    var me = { v: 1, name: name, g: g, job: 'beginner', lv: 1, exp: 0, hp: 50, mp: 5, hpMax: 50, mpMax: 5, str: 12, dex: 5, int: 4, luk: 4, ap: 0, sp: 0, skills: {}, quick: [null, null, null, null, null, null, null, null], meso: 0,
      inv: { equip: [], use: [{ id: 'potR', q: 5 }], setup: [], etc: [], cash: [] }, eq: { weapon: G.mkItem('wSword'), top: G.mkItem('tShirt'), bottom: G.mkItem('bPants'), shoes: G.mkItem('sShoes') }, store: { items: [], meso: 0 }, map: 'town' };
    me.pet = G.petDefault(petType || 'fox'); me.pet.chosen = 1; me.look = look || (MW.AV ? MW.AV.defLook(g) : null); return me;
  };
  G.save = function () { if (!G.me) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.me)); G.savedAt = Date.now(); } catch (e) { G.saveErr = 1; } };
  // 舊存檔補齊新欄位（快捷欄 8 格、寵物）
  G.fixSave = function (me) { var q = me.quick || []; if (q.length < 8 || typeof q[0] === 'string' || typeof q[1] === 'string') { var n = [null, null, null, null, null, null, null, null]; q.forEach(function (x, i) { if (x && i < 8) n[i] = typeof x === 'string' ? { t: 'skill', id: x } : x; }); me.quick = n; } if (!me.pet) me.pet = G.petDefault('fox');
    // 改成原著一轉技能：舊技能的點數全部退還，快捷欄上不存在的技能清掉
    if (!me.sk83) { var back = 0; Object.keys(me.skills || {}).forEach(function (k) { if (!MW.SKILLS[k] || MW.SKILLS[k].o == null) { back += me.skills[k]; delete me.skills[k]; } }); me.sp = (me.sp || 0) + back; me.quick = (me.quick || []).map(function (x) { return x && x.t === 'skill' && !MW.SKILLS[x.id] ? null : x; }); me.buffs = []; me.sk83 = 1; }
    return me; };
  G.petDefault = function (type) { return { type: type, name: (MW.PETS[type] || MW.PETS.fox).n, loot: 1, range: 300, hp: { on: 1, th: 50, id: 'potR' }, mp: { on: 1, th: 30, id: 'potB' } }; };
  G.load = function () { try { var s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.name) return s; } catch (e) { } return null; };
  G.exportCode = function () { return 'MW1:' + btoa(unescape(encodeURIComponent(JSON.stringify(G.me)))); };
  G.importCode = function (c) { var s = JSON.parse(decodeURIComponent(escape(atob(String(c).trim().replace(/^MW1:/, ''))))); if (!s || !s.name) throw new Error('存檔碼錯誤'); G.me = s; G.save(); return s; };
  // ---------- 道具 ----------
  G.mkItem = function (id, drop) {
    var D = MW.ITEMS[id]; if (!D) return null;
    if (D.type !== 'equip') return { id: id, q: 1 };
    var s = {}; Object.keys(D.s || {}).forEach(function (k) { var v = D.s[k]; if (drop && v > 0) { var r = Math.max(1, Math.round(v * 0.1)); v = Math.max(0, v + Math.round((Math.random() * 2 - 1) * r)); } s[k] = v; });   // 掉落的裝備屬性會浮動
    return { id: id, s: s, upg: D.upg || 0, ok: 0 };
  };
  G.itemTab = function (id) { var D = MW.ITEMS[id]; return D ? D.type : 'etc'; };
  G.addItem = function (it) {
    var D = MW.ITEMS[it.id]; if (!D) return false; var tab = G.me.inv[D.type] || G.me.inv.etc;
    if (D.type !== 'equip') { var ex = tab.filter(function (x) { return x.id === it.id && x.q < 200; })[0]; if (ex) { ex.q += it.q || 1; return true; } }
    if (tab.length >= 48) { G.sys('背包「' + MW.TABS.filter(function (t) { return t[0] === D.type; })[0][1] + '」已滿'); return false; }
    tab.push(it); return true;
  };
  // 背包放得下嗎：L＝[[道具（編號或 key）, 數量], ...]；裝備一件一格，其他每種最多算一格（照背包 96 格）
  G.roomFor = function (L) { var need = {}, add = {}; L.forEach(function (x) { var k = typeof x[0] === 'number' ? (MW.QD && MW.QD.itemKey(x[0])) : x[0], D = k && MW.ITEMS[k]; if (!D || !(x[1] > 0 || x[1] == null)) return; add[k] = (add[k] || 0) + (x[1] || 1); });   // 原著 canHold：同種道具先疊到現有的堆裡，不夠才佔新格子
    Object.keys(add).forEach(function (k) { var D = MW.ITEMS[k], t = D.type || 'etc', tab = G.me.inv[t] || G.me.inv.etc, n = add[k], max = G.slotMax ? G.slotMax(D) : (D.max || 200), room = 0; if (D.type !== 'equip' && !D.rech) tab.forEach(function (x) { if (x.id === k && (x.q || 1) < max) room += max - (x.q || 1); }); need[t] = (need[t] || 0) + (D.type === 'equip' ? n : Math.ceil(Math.max(0, n - room) / max)); });
    return Object.keys(need).every(function (t) { return 96 - ((G.me.inv[t] || G.me.inv.etc).length) >= need[t]; }); };
  // 組隊任務獎勵（照使用者要求）：從禮物池抽 5 樣不同的；背包放不下就不給，請玩家整理後再找 NPC
  G.pqReward = function (c, pool) { var L = pool.filter(function (x) { return MW.QD && MW.QD.itemKey(x[0]); }).slice().sort(function () { return Math.random() - 0.5; }), seen = {}, pick = [];
    L.forEach(function (x) { if (pick.length < 5 && !seen[x[0]]) { seen[x[0]] = 1; pick.push(x); } });
    if (!G.roomFor(pick)) { c.ok('背包空間不夠放 5 樣獎勵。請把背包整理出空位後，再來跟我說話。'); return false; }
    pick.forEach(function (x) { c.gain(x[0], x[1]); }); return true; };
  G.invFull = function () { if ((G._fullT || 0) > G.t) return; G._fullT = G.t + 2; G.sys('道具欄已滿，無法再撿取道具。'); G.snd('fail'); };
  G.itemName = function (it) { var D = MW.ITEMS[it.id]; return D ? D.n + (it.ok ? ' (+' + it.ok + ')' : '') : it.id; };
  // ---------- 角色數值 ----------
  G.total = function (k) { var me = G.me, v = me[k] || 0; Object.keys(me.eq).forEach(function (s) { var it = me.eq[s]; if (it && it.s && it.s[k]) v += it.s[k]; }); return v; };
  G.skillLv = function (id) { return (G.me.skills && G.me.skills[id]) || 0; };
  G.passive = function (field) { var v = 0, me = G.me; Object.keys(MW.SKILLS).forEach(function (id) { var S = MW.SKILLS[id], l = G.skillLv(id); if (l && S.t === 'passive' && S[field]) v += S[field](l); }); return v; };
  G.buff = function (field) { var v = 0, now = G.t; (G.me.buffs || []).forEach(function (b) { if (b.until > now) { var S = MW.SKILLS[b.id]; if (S && S[field]) v += S[field](b.lv); } }); return v; };
  G.job = function () { return MW.JOBS[G.me.job] || MW.JOBS.beginner; };
  G.atkRange = function (skill) {
    var J = G.job(), me = G.me, main = G.total(J.main), sub = G.total(J.sub), watk = G.total('watk');
    // 原著用戶端的魔法傷害：(3.3×(魔力×熟練度～魔力 之間的亂數)＋(0.058×魔力)²＋INT/2)×技能魔攻%；魔力＝INT＋裝備魔攻（上限 1999）＋增益；熟練度＝(技能熟練度×5＋10)×0.9%
    if (skill && skill.magic) { var lvM = G.skillLv(skill.id) || 1, INT = G.total('int'), mag = Math.min(1999, Math.min(1999, G.total('matk') + INT) + G.buff('matk')), sa = skill.mad ? skill.mad(lvM) : 10, km = ((skill.mst ? skill.mst(lvM) : 0) * 5 + 10) * 0.009;
      var mf = function (x) { return (3.3 * x + Math.pow(0.058 * mag, 2) + INT * 0.5) * sa / 100; }; return [mf(mag * km), mf(mag)]; }
    if (skill && skill.lucky) { var lk = G.total('luk'); return [Math.max(1, lk * 2.5 * watk / 100), Math.max(1, lk * 5 * watk / 100)]; }   // 雙飛斬：LUK×5（熟練度 0.5）
    if (J.sub2) sub += G.total(J.sub2);
    // 原著用戶端（參考 Voyage Client）：主屬性在 主屬性×熟練度～主屬性 之間擲骰，(擲出值×武器係數＋副屬性)×攻擊力/除數（一般 100；弓弩拳套近身揮擊 150、槍近身 200）
    //   熟練度＝(熟練技能值×5＋10)×0.9%；武器沒有對應的熟練技能（例如弓近身揮擊）就是 9%
    if (J.nw) return [1, 1];   // 原著：沒拿武器（海盜以外）傷害 1
    var k = J.k || 4, div = J.div || 100, ms = J.mst != null ? J.mst : (0.1 + G.passive('mastery') / 100) * 0.9; if (J.watk0) watk = J.watk0;
    return [Math.max(1, (main * ms * k + sub) * watk / div), Math.max(1, (main * k + sub) * watk / div)];
  };
  // 原著一下的傷害（Voyage Client physicalHit／magicHit）：擲骰 → 物理：怪物每高 1 級少 1% → 減怪物防禦 50～60%＝基礎 → ×技能% → 爆擊加「(爆擊傷害−100)% × 基礎」
  //   魔法：擲骰（已含技能魔攻%）→ 屬性（弱 ×1.5、強 ×0.5、無效 ×0）→ 減魔防 50～60%；魔法與固定傷害不會爆擊
  G.dmgLine = function (m, S, lv, r, pct, crit) {
    var D = MW.MOBS[m.type], magic = !!(S && S.magic), d = r[0] + Math.random() * (r[1] - r[0]), c = false;
    if (magic) {
      var el = S && MW.SKELEM[S.o || S.sid], ea = el && MW.MOBELEM[D.id], dg = ea ? +((new RegExp(el + '(\\d)').exec(ea) || [])[1] || 0) : 0;
      if (dg === 1) d = 0; else if (dg === 2) d *= 0.5; else if (dg === 3) d = Math.min(199999, d * 1.5);
      d = d * pct / 100 - (D.mdef != null ? D.mdef : D.def) * (0.5 + Math.random() * 0.1);
      if (dg === 1) d = 1;
    } else {
      var over = Math.max(0, (D.lv || 0) - G.me.lv); if (over) d = d * (100 - over) / 100;
      var base = Math.trunc(d - (D.def + (m.disY && m.disT > G.t ? m.disY : 0)) * (0.5 + Math.random() * 0.1));
      d = base * pct / 100;
      if (crit && crit[0] > 0 && crit[1] > 100 && Math.random() * 100 < crit[0]) { c = true; d += (crit[1] - 100) * base / 100; }
    }
    return { v: Math.min(199999, Math.max(1, Math.trunc(d))), c: c };
  };
  // 原著屬性：技能 Skill.wz elemAttr、怪物 Mob.wz info/elemAttr（1 無效、2 抗性、3 弱點）
  MW.SKELEM = { 2101004: 'F', 2101005: 'S', 2201004: 'I', 2201005: 'L', 2301005: 'H' };
  MW.MOBELEM = {"130100":"F3","210100":"L3","1110100":"S1","1110101":"F3","1110130":"S1","1120100":"L3","2130100":"F3","2230101":"H3","2230103":"H2F3","2230104":"S1","2230131":"H3","3000000":"H2L2I3","3110100":"I2F3","3210100":"F2I3","3210200":"F2I3","3210201":"L2I3","3210202":"I2F3","3210450":"I2F2","3230100":"S2","3230101":"H3F3","3230200":"H2","4130102":"H3","4130104":"H3","4230100":"I2F3","4230101":"H3","4230102":"H3","4230105":"F3","4230109":"L2I2F3","4230111":"I2F2","4230122":"F3","4230125":"H3","4230126":"H3","5120000":"I2F2L2H2","5120001":"F2I3","5120002":"L2I3","5120003":"I2F3","5130102":"H3","5150001":"H3","5200001":"I2F3","5200002":"F2I3","5300000":"I2F3","5300001":"H3","5300100":"H3","5400000":"I2F3","6130100":"F2I3","6230400":"L2I2H3","6230500":"L2I1H3","6230600":"I2F3","6230602":"H3","6300100":"I3F2","6400100":"I3F2","7130000":"S1H3","7130010":"H3F3","7130100":"S1","7130101":"S1F2L2","7130103":"H3I2S1","7130300":"H3I2L2","7140000":"I2F3","7160000":"I2F3","8130100":"S1H3","8140200":"H3F3","8140300":"H3","8141000":"F2L3","8141100":"F2L3","8142000":"H3I2F3","8143000":"H3F3I1","8150000":"S1H3","8160000":"L2","8170000":"H3I2","9000001":"S2","9000100":"F2I3","9000201":"H3","9000300":"I2F3","9100005":"H2F3","9100006":"H2F3","9300012":"I2F2L2H2S2","9300014":"I2L2F2H2","9300039":"I2F2L2H2S2","9300040":"F2I3","9300041":"F2I3","9300042":"I2F3","9300043":"L2I3","9300044":"S1H3","9300046":"H2","9300047":"I2F2L2H2","9300048":"F3","9300049":"F3","9300051":"F2I3","9300052":"L2I3","9300053":"I2F3"};
  G.critRate = function () { return G.passive('critP') + G.passive('crit') + G.buff('crit'); };   // 原著一轉只有弓箭手的強力一擊有爆擊
  // 原著用戶端：職業類別 0 初心者 1 劍士 2 法師 3 弓箭手 4 盜賊 5 海盜
  G.cls = function () { return { beginner: 0, sword: 1, arcane: 2, ranger: 3, shade: 4, brawler: 5 }[G.me.job] || 0; };
  // 命中：DEX×0.8＋LUK×0.5（弓箭手、盜賊、海盜 DEX×0.6＋LUK×0.3；打手 DEX×0.9＋LUK×0.3）＋裝備＋被動＋增益
  G.acc = function () { var c = G.cls(), dex = G.total('dex'), luk = G.total('luk'), b = Math.floor(G.me.j2 === 'infighter' ? dex * 0.9 + luk * 0.3 : c >= 3 ? dex * 0.6 + luk * 0.3 : dex * 0.8 + luk * 0.5); return b + G.total('acc') + G.passive('acc') + G.buff('acc'); };
  // 迴避：LUK/2＋DEX/4（打手 DEX×1.5、槍手 DEX/8）＋裝備＋增益
  G.avoid = function () { var dex = G.total('dex'), luk = G.total('luk'), j2 = G.me.j2; return Math.trunc(luk / 2) + (j2 === 'infighter' ? Math.floor(dex * 1.5) : Math.trunc(dex / (j2 === 'gunslinger' ? 8 : 4))) + G.total('eva') + G.passive('eva') + G.buff('eva'); };
  // 打中或打空（原著用戶端，每一下各擲一次，回傳 1 打中、0 打空）：物理＝命中×100/(255＋10×怪物比你高的等級)×(0.7～1.3) 小於怪物迴避就打空；
  //   魔法＝(INT/10＋LUK/10)×5×100/(255＋10×等級差)×(0.5～1.2) 小於怪物迴避就打空
  G.hitChance = function (D, magic) { var A = MW.MOBACC && MW.MOBACC[D.id], eva = Math.min(999, A ? A[1] || 0 : 0); if (!eva) return 1; var over = Math.max(0, (D.lv || 0) - G.me.lv), den = over * 10 + 255;
    if (magic == null ? G.job().magic : magic) { var ma = (Math.floor(G.total('int') / 10) * 2 + Math.floor(G.total('luk') / 10)) * 5 * 100 / den;   /* 使用者要求：法師靠智力撐命中（INT 權重 ×2；原著 INT、LUK 一樣重） */ return ma * (0.5 + Math.random() * 0.7) < eva ? 0 : 1; }
    return Math.min(999, G.acc()) * 100 / den * (0.7 + Math.random() * 0.6) < eva ? 0 : 1; };
  G.speedK = function () { return Math.min(1.4, Math.max(0.8, 1 + (G.buff('speed') + G.total('speed')) / 100)) + (G.gm.speed || 0) / 100; };   // 原著：移動速度 80～140%
  G.jumpK = function () { return Math.min(1.23, Math.max(0.8, 1 + (G.buff('jump') + G.total('jump')) / 100)); };   // 原著：跳躍力 80～123%
  // ---------- 地圖 ----------
  G.enterMap = function (id, portal) {
    var M = MW.MAPS[id]; if (!M) return;
    G.mapId = id; G.map = M; G.me.map = id; G.mobs = {}; G.drops = {}; G.fx = []; G.dmg = []; G.proj = []; G.auth = false; G.authT = 0; G.lastMs = 0; G.spawnT = {}; G.bossT = G.t + 30;
    G.segs = []; (M.ground || []).forEach(function (s) { G.segs.push({ x0: s[0], x1: s[1], y: s[2], solid: 1, l: s[3] }); }); (M.plat || []).forEach(function (s) { G.segs.push({ x0: s[0], x1: s[1], y: s[2], solid: 0, l: s[3] }); });
    G.ropes = (M.ropes || []).map(function (r) { return { x: r[0], y0: r[1], y1: r[2], kind: r[3], pg: r[4] }; });
    var P = G.pl; var sp = M.spawnAt;
    if (portal) { var po = (M.portals || []).filter(function (p) { return p.id === portal; })[0]; if (po) sp = [po.x, po.y]; }
    P.x = sp[0]; P.y = sp[1] - 2; P.vx = 0; P.vy = 0; P.seg = null; P.rope = null; P.dead = false;
    G.cam.x = P.x; G.cam.y = P.y - 60; G.petPlace(); G.save();   /* 原著進地圖不會在聊天欄顯示地圖名稱 */ MW.UI && MW.UI.onMap && MW.UI.onMap();
  };
  G.segAt = function (x, y, tol) { var best = null; G.segs.forEach(function (s) { if (x >= s.x0 && x <= s.x1 && Math.abs(s.y - y) <= (tol || 1)) best = s; }); return best; };
  // 原著：地面（foothold）一段接一段相連，走到這段的盡頭就接到相連的下一段（斜坡、接縫都不會掉下去）；沒有相連的才會掉下去
  G.walkSeg = function (seg, x) { var cur = seg, guard = 0;
    while (cur && (x < cur.x0 || x > cur.x1) && guard++ < 600) { var right = x > cur.x1, ex = right ? cur.x1 : cur.x0, c0 = cur, nb = null;
      for (var i = 0; i < G.segs.length; i++) { var s = G.segs[i]; if (s === c0) continue; var sx = right ? s.x0 : s.x1, d = Math.abs(s.y - c0.y);
        if (Math.abs(sx - ex) <= 1 && d <= 4 && (!nb || d < Math.abs(nb.y - c0.y))) nb = s; }
      cur = nb; }
    return cur || G.segAt(x, seg.y, 2); };
  // 原著：地面盡頭接著往上長的牆（牆底在這層地面上）：走不過去，停在牆邊
  G.wallUp = function (seg, x) { var D = G.map && G.map.ms && MW.MSMAP && MW.MSMAP.data[G.map.ms], W = D && D.wall; if (!W) return false; var ex = x > seg.x1 ? seg.x1 : seg.x0;
    for (var i = 0; i < W.length; i++) { var w = W[i], top = Math.min(w[1], w[2]), bot = Math.max(w[1], w[2]); if (Math.abs(w[0] - ex) <= 1 && Math.abs(bot - seg.y) <= 3 && top < seg.y - 3) return true; } return false; };
  G.groundBelow = function (x, y) { var best = null; G.segs.forEach(function (s) { if (x >= s.x0 && x <= s.x1 && s.y >= y - 1 && (!best || s.y < best.y)) best = s; }); return best; };
  // ---------- 玩家 ----------
  G.pl = { x: 0, y: 0, vx: 0, vy: 0, face: 1, seg: null, rope: null, anim: 'stand', at: 0, act: null, actT: 0, inv: 0, dropIgnore: null, dropT: 0, prone: false, sit: false, dead: false };
  var SLOT_KEYS = G.SLOT_KEYS = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyQ', 'KeyW', 'KeyR', 'KeyT']; G.qHeld = [];
  function input() { var k = G.keys, t = G.touch, o = { l: k.ArrowLeft || t.l, r: k.ArrowRight || t.r, u: k.ArrowUp || t.u, d: k.ArrowDown || t.d, j: k.AltLeft || k.AltRight || k.KeyC || k.Space || t.j, atk: k.KeyX || k.ControlLeft || k.ControlRight || t.atk, pick: k.KeyZ, q: [] }; for (var i = 0; i < 8; i++) o.q[i] = k[SLOT_KEYS[i]] || t['q' + i]; return o; }
  G.input = input;
  function updatePlayer(dt) {
    var P = G.pl, me = G.me, I = input(), sk = G.speedK(); if (MW.MOBSK) MW.MOBSK.inp(I);   // 怪物技能：昏迷、虛弱（mw-mobskill.js）
    if (P.dead) { P.anim = 'dead'; return; }
    if (P.inv > 0) P.inv -= dt;
    if (P.actT > 0) { P.actT -= dt; if (P.actT <= 0) P.act = null; }
    if (P.knock && P.seg) P.knock = 0;
    // 爬繩
    if (P.rope) {
      var R = P.rope; P.vx = 0; P.vy = 0;
      if (I.u) P.y -= CLIMB * dt; else if (I.d) P.y += CLIMB * dt;
      P.anim = 'climb'; P.climbMove = I.u || I.d;
      if (P.y <= R.y0) { var s = G.segAt(R.x, R.y0, 3); if (s) { P.y = s.y; P.seg = s; P.rope = null; } else P.y = R.y0; }
      if (P.y >= R.y1) { P.rope = null; var g2 = G.groundBelow(P.x, P.y - 2); if (g2 && Math.abs(g2.y - P.y) < 6) { P.y = g2.y; P.seg = g2; } }
      if (I.j && (I.l || I.r) && !P.jHeld) { P.offR = P.rope; P.offT = G.t; P.rope = null; P.vy = -JUMP * 0.5; P.vx = (I.l ? -1 : 1) * WALK * G.speedK() * 1.3; G.lastJumpDir = I.l ? -1 : 1; P.face = I.l ? -1 : 1; P.jHeld = 1; G.snd('jump'); }   // 原著：繩上跳要按方向，跳一半高、1.3 倍走路速度
      if (!I.j) P.jHeld = 0; return;
    }
    var onG = !!P.seg;
    // 抓繩：按上（地面在繩子底部）或在繩頂按下
    if (I.u) P.upT = G.t; var au = I.u || (!onG && G.t - (P.upT || -9) < 0.2);   /* 抓繩輔助（參考市售手機遊戲）：空中按上 0.2 秒內碰到繩子都算、上升中也能抓、判定範圍放寬；剛從繩子跳開 0.35 秒內不會再抓回同一條 */
    if ((au || (I.d && onG)) && !P.act) {
      for (var i = 0; i < G.ropes.length; i++) { var r = G.ropes[i]; if (Math.abs(P.x - r.x) < (onG ? 16 : 24) && !(r === P.offR && G.t - P.offT < 0.35) && ((au && P.y > r.y0 + 4 && P.y <= r.y1 + (onG ? 20 : 24)) || (I.d && onG && P.y <= r.y0 + 1 && r.y0 - P.y <= 10))) { P.rope = r; P.x = r.x; P.seg = null; P.sit = false; P.vx = P.vy = 0; if (I.d && onG) P.y = r.y0 + 6; else P.y = Math.min(P.y, r.y1); return; }   /* 原著：地上按上可抓腳上方 20 內的繩底；按下抓腳下 10 內的繩頂 */ }
    }
    // 傳送點
    if (I.u && onG && !P.portalHeld) { var po = (G.map.portals || []).filter(function (p) { return MW.PORTAL ? MW.PORTAL.near(p, P) : Math.abs(p.x - P.x) < 34 && Math.abs(p.y - P.y) < 40; })[0]; if (po) { P.portalHeld = 1; if (!/^__sc:lpq/.test(po.to)) G.snd('portal'); G.enterMap(po.to, po.tp); return; } }
    if (!I.u) P.portalHeld = 0;
    var dir = P.knock ? 0 : (I.r ? 1 : 0) - (I.l ? 1 : 0);
    P.prone = onG && I.d && !dir && !I.j && !P.act;   // 原著：按住下又按左右是走路，不是趴下
    if (dir && !P.act) P.face = dir;
    if (onG) {
      var cvF = conveyor(P); if (cvF && !P.act) { var cmx = WALK * sk, ck = Math.max(1, Math.abs(Math.trunc(cvF))), cby = !dir ? ck : dir * cvF <= 0 ? 0.2 / ck : 2 * ck, cac = dir ? dir * 1400 * cby : cvF * 1400, cbr = 800 * dt; cmx *= cby;   // 原著輸送帶（foothold force）：不按方向會被帶著走，順著走快 2 倍，逆著走只剩 1/5
        if (P.vx > cmx) P.vx = Math.max(cmx, P.vx - cbr); else if (P.vx < -cmx) P.vx = Math.min(-cmx, P.vx + cbr); else if (cac > 0) P.vx = Math.min(cmx, P.vx + cac * dt); else P.vx = Math.max(-cmx, P.vx + cac * dt); } else
      if (P.act) P.vx = 0; else {   /* 原著：地上攻擊、施法時站住（空中攻擊落地也立刻停下） */ var tv = P.prone ? 0 : dir * WALK * sk, ac = (tv === 0 ? 800 : 1400) * dt; P.vx += Math.max(-ac, Math.min(ac, tv - P.vx)); }   // 原著：走路加速 1400、放開煞車 800
      if (dir) P.sit = false;
      // 原著：按住跳躍鍵會一直跳（每次落地再跳）；下跳要每次重新按
      if (I.j && (!P.jHeld || !I.d) && !(P.act && P.act.root) && !P.knock && !(G.map.fl & 1 && !I.d)) {
        var first = !P.jHeld; P.jHeld = 1; P.sit = false;
        if (I.d) { if (first && !P.seg.solid && !(G.map.fl & 0x20000)) { P.dropIgnore = P.seg; P.dropT = 0.45; P.seg = null; P.y -= 1; P.vy = -JUMP * 0.35355339; P.vx = 0; G.snd('jump'); } }   // 下跳：先小跳一下再穿過地面
        else { var J = WALK * sk; if (dir * P.vx < J * 0.8) P.vx += dir * J * 0.8; if (dir * P.vx > J) P.vx = dir * J;   // 原著：起跳時按方向，加上 0.8 倍走路速度（最多到走路速度）
          P.vy = -JUMP * G.jumpK(); P.seg = null; P.y -= 1; G.snd('jump'); G.lastJumpDir = dir || 0; }
      }
    } else {
      // 原著空中：保留起跳時的水平速度；按方向每秒只推 200，而且只推到該方向 8.9（幾乎改不了）；不按就每秒減 1；攻擊中完全不能控制
      var AL = 125 / 140000 * 10000;
      if (dir && !P.act) { if (dir > 0 && P.vx < AL) P.vx = Math.min(AL, P.vx + 200 * dt); else if (dir < 0 && P.vx > -AL) P.vx = Math.max(-AL, P.vx - 200 * dt); }
      else { var dr = (P.vy < MAXFALL ? 1 : 100) * dt; P.vx = P.vx > 0 ? Math.max(0, P.vx - dr) : Math.min(0, P.vx + dr); }
    }
    if (!I.j) P.jHeld = 0;
    // 物理
    var px = P.x, py = P.y;
    P.x += P.vx * dt; P.x = Math.max(20, Math.min(G.map.w - 20, P.x));
    if (P.dropT > 0) { P.dropT -= dt; if (P.dropT <= 0) P.dropIgnore = null; }
    if (P.seg) {
      if (P.x < P.seg.x0 || P.x > P.seg.x1) { var nx = G.walkSeg(P.seg, P.x); if (nx) { P.seg = nx; P.y = nx.y; } else if (G.wallUp(P.seg, P.x)) { P.x = P.x > P.seg.x1 ? P.seg.x1 : P.seg.x0; P.vx = 0; P.y = P.seg.y; } else { P.seg = null; P.vy = 0; } }
      else P.y = P.seg.y;
    }
    if (!P.seg) {
      var vy0 = P.vy; P.vy = Math.min(MAXFALL, P.vy + GRAV * dt); P.y += (vy0 + P.vy) * 0.5 * dt;   /* 等加速度的精確積分：跳躍最高點照原著約 77 像素（原本的算法每格少算，只跳得到約 72，玩具城第 3 關 76 像素的台階跳不上去） */
      if (P.vy > 0) { G.segs.forEach(function (s) { if (s === P.dropIgnore) return; if (P.x >= s.x0 && P.x <= s.x1 && py <= s.y + 0.5 && P.y >= s.y) { if (!P.seg || s.y < P.seg.y) { P.seg = s; } } }); if (P.seg) { P.y = P.seg.y; P.vy = 0; } }
      if (P.y > G.map.h + 200) { var g = G.groundBelow(P.x, 0) || G.segs[0]; P.x = Math.max(g.x0 + 10, Math.min(g.x1 - 10, P.x)); P.y = g.y; P.seg = g; P.vy = 0; }
    }
    // 動作
    if (P.act) P.anim = P.act.anim;
    else if (!P.seg) P.anim = 'jump';
    else if (P.prone) P.anim = 'prone';
    else if (P.sit) P.anim = 'sit';
    else if (Math.abs(P.vx) > 1 || dir) P.anim = 'walk';   // 原著：頂著牆按方向鍵，原地繼續走路的動作
    else P.anim = (G.t - (P.lastHitT || -99) < 4) ? 'alert' : 'stand';
    // 攻擊、技能、撿東西
    if (!P.knock) {
      if (I.atk && !P.act) G.attack(null);
      var Q = me.quick || [];
      for (var qi = 0; qi < 8; qi++) { var sl = Q[qi], pr = I.q[qi]; if (sl && pr) { if (sl.t === 'skill') { if (!P.act) G.useSkill(sl.id); } else if (!G.qHeld[qi] && MW.UI && MW.UI.useItemId) MW.UI.useItemId(sl.id); } G.qHeld[qi] = pr; }
    }
    if (I.pick) G.pickup();
  }
  // ---------- 攻擊 ----------
  G.attack = function (skill) {
    var P = G.pl, me = G.me, J = G.job(); if (P.rope || P.dead) return false;
    var S = skill ? MW.SKILLS[skill] : null, lv = S ? G.skillLv(skill) : 0; if (S) S.id = skill;
    if (S && S.t === 'attack') { var mpc = S.mp(lv), hpc = S.hpCon ? S.hpCon(lv) : 0; if (me.mp < mpc) { G.sys('MP 不足'); return false; } if (hpc && me.hp <= hpc) { G.sys('HP 不足'); return false; } me.mp -= mpc; me.hp -= hpc; }
    me.buffs = (me.buffs || []).filter(function (b) { return !(MW.SKILLS[b.id] && MW.SKILLS[b.id].dark); });   // 攻擊就會現身
    var anim = S ? S.anim : (J.atk || 'slash'), range = S ? (S.rangeT ? S.rangeT(lv) : S.range) : J.range, hits = S ? S.hits : 1, maxMobs = S ? (S.mobsT ? S.mobsT(lv) : S.mobs) : 1, pct = S ? S.dmg(lv) : 100;
    if (range > 150 && !(S && S.magic)) range += G.passive('rangeAdd');   // 亞馬遜之眼、鷹眼：遠程射程增加
    if (me.job === 'beginner' && !S) { anim = 'slash'; range = 70; }
    P.act = { anim: anim, root: P.seg ? 1 : 0 }; P.actT = S ? (S.delay || (S.magic ? 0.8 : J.delay)) : J.delay; P.actDur = P.actT; P.at = 0; P.lastHitT = G.t; P.sit = false; if (P.seg) P.vx = 0;
    // 找目標：面前、同高度附近
    var hd = 0.2; var cand = (S && S.pick ? S.pick(lv) : Object.keys(G.mobs).map(function (k) { return G.mobs[k]; }).filter(function (m) {
      if (m.dead) return false; var dx = (m.x - P.x) * P.face, dy = Math.abs((m.y - m.h * 0.5) - (P.y - 35));
      return dx > -20 && dx < range && dy < 70 + m.h * 0.4;
    })).sort(function (a, b) { return Math.abs(a.x - P.x) - Math.abs(b.x - P.x); }).slice(0, maxMobs);
    var r = G.atkRange(S), crit = range > 150 && !(S && S.magic) && !J.close ? [G.critRate(), G.passive('critD') || 0] : null, out = [];   // 原著：只有射擊（強力一擊、強力投擲）會爆擊
    cand.forEach(function (m) {
      var D = MW.MOBS[m.type], ds = [];
      for (var h = 0; h < hits; h++) {
        var L1 = G.dmgLine(m, S, lv, r, pct, crit), v = L1.v, c = L1.c; if (S && S.fix) { v = S.fix(lv); c = false; } if (Math.random() > G.hitChance(D, !!(S && S.magic))) { v = 0; c = false; }   // 原著：固定傷害技能、命中率
        if (G.gm.oneHit) v = Math.max(v, m.hp + 1);
        ds.push(c ? -v : v);
      }
      out.push([m.id, ds]);
    });
    var fxk = S ? S.fx : (anim === 'shoot' ? 'arrow' : anim === 'throw' ? 'star' : anim === 'cast' ? 'bolt' : 'slash');
    // 原著時間：出手時間＝動作最後一格開始時（依攻速縮放）；飛鏢／箭／子彈、魔法彈飛到才打中；傷害數字每行間隔 120ms
    //   動作要等外層（二轉、武器動作）都設定完才知道，所以下一格才算時間、送出特效、排定打中
    G.atkQ.push({ t0: G.t, out: out, fxk: fxk, anim: anim, face: P.face, x: P.x, y: P.y, range: range, magic: !!(S && S.magic) || fxk === 'bolt', sid: S ? +(S.o || S.sid || 0) : 0, hits: hits, from: (S && S.from) || 0, ctx: G.ctxGet() });
    return true;
  };
  // ---------- 攻擊時間（原著；參考 Voyage Client 從原著量出的值） ----------
  G.atkQ = []; G.hitQ = []; G.ctxs = []; G.laterQ = [];
  G.later = function (at, fn) { G.laterQ.push({ at: at, fn: fn }); };
  G.ctxGet = function () { return { s: G.curSkill, c: G.ctxs.map(function (x) { return x.get(); }) }; };
  G.ctxRun = function (k, fn) { var o = G.ctxGet(); G.curSkill = k.s; G.ctxs.forEach(function (x, i) { x.set(k.c[i]); }); try { fn(); } finally { G.curSkill = o.s; G.ctxs.forEach(function (x, i) { x.set(o.c[i]); }); } };
  var SHOTK = { star: 1, arrow: 1, rock: 1 };
  G.atkLaunch = function (anim, sf) { var B = window.MW_MS && window.MW_MS.base, act = MW.DOLL && MW.DOLL.actName ? MW.DOLL.actName(anim) : anim, fr = B && B.specs && (B.specs[act] || B.specs.swingO1), t = 0; if (!fr) return 0.45 * (sf || 1); for (var i = 0; i < fr.length - 1; i++) t += fr[i]; return t / 1000 * (sf || 1); };
  G.flight = function (dx) { return Math.abs(dx) * 1.5 / 1000; };   // 原著：飛行物每像素 1.5ms
  G.lineGap = function (sid) { return (sid === 3111006 || sid === 3211006) ? 0.06 : 0.12; };
  function shotGap(sid, fxk) { if (sid === 5001003 || sid === 5210000) return 0.24; if (sid === 3111006 || sid === 3211006) return 0.06; return fxk === 'star' ? 0.12 : 0; }
  function procAtk() {
    var P = G.pl;
    G.atkQ.splice(0).forEach(function (a) {
      var sf = P.act ? (P.actDur || 0.8) / 0.8 : 1, anim = P.act ? P.act.anim : a.anim, L = G.atkLaunch(anim, sf), dir = a.face, shot = !!SHOTK[a.fxk];
      var ball = a.magic && MW.MSFX && MW.MSFX.hasBall && MW.MSFX.hasBall(a.ctx);
      var sx = shot ? a.x + dir * a.from : a.x + dir * 50, sy = Math.round(a.y) - 28, list = a.out.map(function (h) { return { h: h, m: G.mobs[h[0]] }; }).filter(function (o) { return o.m; });
      // 每隻怪打中的時間
      list.forEach(function (o, i) { var m = o.m, w = m.w || 40;
        if (shot) { o.ex = dir > 0 ? Math.max(m.x - w / 2, sx) : Math.min(m.x + w / 2, sx); o.ey = Math.max(m.y - m.h, Math.min(m.y, sy)); o.at = L + G.flight(o.ex - sx); }
        else if (ball) { o.ex = m.x; o.ey = m.y - 28; o.at = L + Math.floor(Math.hypot(o.ex - sx, o.ey - sy) * 1.5) / 1000; }
        else o.at = L + (a.magic ? i * 0.05 : Math.min(i * 0.07, 0.28)); });
      var f = list[0], tx = f ? f.ex : a.x + dir * a.range, ty = f ? f.ey : sy;
      if (!f && ball) tx = a.x + dir * 300;
      var o7 = (shot || ball) ? { sx: sx, sy: sy, ty: ty, dur: shot ? G.flight(tx - sx) : Math.floor(Math.hypot(tx - sx, ty - sy) * 1.5) / 1000, n: shot ? Math.max(1, a.hits) : 1, gap: shot ? shotGap(a.sid, a.fxk) : 0 } : null;
      var back = a.t0 - G.t;   // 已經過了一格
      // 原著音效時間：揮擊聲在殘影那一格（遠程在第 2 格、魔法不出聲）；飛行物離手時武器的 Attack2
      var B0 = window.MW_MS && window.MW_MS.base, act0 = MW.DOLL && MW.DOLL.actName ? MW.DOLL.actName(anim) : anim, fr0 = (B0 && B0.specs && (B0.specs[act0] || B0.specs.swingO1)) || [], k0 = shot ? Math.min(1, fr0.length - 1) : (MW.V83FX2 && MW.V83FX2.trailFrame ? MW.V83FX2.trailFrame(anim) : -1), tA = 0;
      if (k0 < 0) k0 = Math.max(0, fr0.length - 1); for (var q = 0; q < k0; q++) tA += fr0[q] / 1000 * sf;
      if (!a.magic) G.later(a.t0 + tA, function () { G.ctxRun(a.ctx, function () { G.snd('swing'); }); });
      if (shot) for (var n = 0; n < o7.n; n++) G.later(a.t0 + L + n * o7.gap, function () { G.snd('shot2'); });
      G.ctxRun(a.ctx, function () {
        G.fxAdd(a.fxk, a.x, a.y, a.face, (shot || ball ? L : 0) + back, tx, o7);
        // 原著：攻擊封包帶著打中的怪、每一下的傷害與攻擊速度；別人那邊照打中時間顯示傷害數字、打中特效、怪物被打
        NET.send('fx', { m: G.mapId, k: a.fxk, a: anim, x: a.x, y: a.y, f: a.face, tx: Math.round(tx), l: (shot || ball) ? Math.round(L * 1000) / 1000 : 0, o: o7, sp: Math.round((P.act ? P.actDur || 0.8 : 0.8) * 1000) / 1000,
          h: list.map(function (o) { return [o.m.id, o.h[1], Math.round((a.t0 + o.at - G.t) * 1000) / 1000]; }), s: a.ctx.s || null, g: G.lineGap(a.sid) });
      });
      // 波及類（爆裂箭、手榴彈）整批在第一隻打中時判定
      var splash = a.ctx.c.some(function (c) { return c && c.S && c.S.splash; });
      var groups = splash && list.length ? [{ at: list[0].at, L: list }] : list.map(function (o) { return { at: o.at, L: [o] }; });
      groups.forEach(function (g) { G.hitQ.push({ at: a.t0 + g.at, L: g.L, ctx: a.ctx, sid: a.sid, face: a.face }); });
    });
    if (G.laterQ.length) G.laterQ = G.laterQ.filter(function (q) { if (G.t < q.at) return true; try { q.fn(); } catch (e) { console.error(e); } return false; });
    if (!G.hitQ.length) return;
    G.hitQ = G.hitQ.filter(function (q) { if (G.t < q.at) return true;
      var gap = G.lineGap(q.sid), out = [];
      q.L.forEach(function (o) { var m = o.m; if (!G.mobs[m.id] || m.dead) return;
        o.h[1].forEach(function (v, i) { G.dmgText(m.x, m.y - m.h - 6, Math.abs(v), v < 0 ? 'crit' : v === 0 ? 'miss' : 'me', i * gap); });
        if (G.pushOK(m, o.h[1])) m.hitT = G.t; out.push(o.h); });
      if (out.length) G.ctxRun(q.ctx, function () { out.forEach(function (h) { var m = G.mobs[h[0]]; if (m) G.fxAdd('hit', m.x, m.y - m.h * 0.5, q.face, 0); }); G.hitMobs(out, NET.me || 'me'); });
      return false; });
  }
  G.useSkill = function (id) {
    var S = MW.SKILLS[id], lv = G.skillLv(id), me = G.me; if (!S || !lv) return;
    if (S.job !== me.job && S.job !== 'beginner') return;
    if (S.t === 'attack') return G.attack(id);
    if (S.t === 'debuff') { var mp2 = S.mp(lv); if (me.mp < mp2) { G.sys('MP 不足'); return; } var P2 = G.pl, tg = Object.keys(G.mobs).map(function (k) { return G.mobs[k]; }).filter(function (m) { return !m.dead && (m.x - P2.x) * P2.face > -20 && Math.abs(m.x - P2.x) < S.range && Math.abs(m.y - P2.y) < 80; }).sort(function (a, b) { return Math.abs(a.x - P2.x) - Math.abs(b.x - P2.x); })[0];
      if (!tg) { G.sys('附近沒有目標'); return; } me.mp -= mp2; tg.disX = S.disX(lv); tg.disY = S.disY(lv); tg.disT = G.t + S.dur(lv); G.pl.act = { anim: S.anim, root: 1 }; G.pl.actT = 0.5; G.snd('buff'); G.sys('「' + S.n + '」：' + MW.MOBS[tg.type].n + ' 攻擊 ' + tg.disX + '、防禦 ' + tg.disY); return; }
    if (S.t === 'buff') { var mpc = S.mp(lv); if (me.mp < mpc) { G.sys('MP 不足'); return; } me.mp -= mpc; me.buffs = (me.buffs || []).filter(function (b) { return b.id !== id && b.until > G.t; }); me.buffs.push({ id: id, lv: lv, until: G.t + S.dur(lv) });
      G.pl.act = { anim: S.anim, root: 1 }; G.pl.actT = 0.5; G.fxAdd('buff', G.pl.x, G.pl.y, 1, 0); G.snd('buff'); G.sys('使用「' + S.n + '」'); }
  };
  // ---------- 怪物（由負責判定的玩家模擬） ----------
  var mobSeq = 0;
  G.spawnMob = function (type, x, y, spawnIdx) {
    var D = MW.MOBS[type], art = A.mobs[D.art], seg = G.segAt(x, y, 3) || G.groundBelow(x, y - 5); if (!seg) return null;
    var id = G.mapId + ':' + (NET.me || 'x').slice(0, 4) + ':' + (++mobSeq);
    var m = { id: id, type: type, x: x, y: seg.y, x0: seg.x0 + 15, x1: seg.x1 - 15, hp: D.hp, hpMax: D.hp, dir: Math.random() < 0.5 ? -1 : 1, st: 'stand', stT: 1 + Math.random() * 2, h: (art.hh || art.h) * art.scale, w: (art.hw || art.w) * art.scale, dmgBy: {}, sp: spawnIdx, t: Math.random() * 3 };
    G.mobs[id] = m; return m;
  };
  function mobAI(m, dt) {
    var D = MW.MOBS[m.type]; if (m.dead) return;
    if (m.air && MW.MOBAI) { MW.MOBAI.fall(m, dt); return; }   // 跳到空中的怪先落地（mw-mobai.js）
    if (m.atk) { m.st = 'stand'; m.knock = 0; return; }   // 原著：出招時站著不動（mw-mobatk.js）
    m.stT -= dt;
    if (m.knock > 0) { m.knock -= dt; if (m.kv == null) m.kv = 130; m.x += m.kdir * m.kv * dt; m.kv = Math.max(0, m.kv - 400 * dt); if (m.knock <= 0) m.kv = null;   /* 原著：被打退從 130 像素/秒開始，每秒減速 400 */ m.x = Math.max(m.x0, Math.min(m.x1, m.x)); m.st = 'hit'; return; }
    var tgt = m.aggro && m.aggroT > G.t ? m.aggro : null, tx = null;
    if (tgt) { if (tgt === (NET.me || 'me')) tx = G.pl.x; else if (G.others[tgt]) tx = G.others[tgt].x; }
    var NMV = (window.MW_MOBPUSH || {})[String(D.id)]; if (NMV && !NMV[1]) { m.st = 'stand'; return; }   // 原著：沒有走路／飛行動作的怪物（例如掛在網上的蜘蛛、假人）不會移動
    if (MW.MOBAI && MW.MOBAI.step(m, dt, D, tgt)) return;   // 原著怪物 AI：走路／跳躍／飛行（mw-mobai.js）
    if (D.ai === 'hop') {
      if (m.hop) { m.hop.t += dt; m.x += m.dir * 70 * dt; m.x = Math.max(m.x0, Math.min(m.x1, m.x)); m.yo = -Math.sin(Math.min(1, m.hop.t / 0.5) * Math.PI) * 40; m.st = 'move'; if (m.hop.t > 0.5) { m.hop = null; m.yo = 0; m.st = 'stand'; m.stT = 1 + Math.random() * 2; } return; }
      if (m.stT <= 0) { if (tx != null) m.dir = tx > m.x ? 1 : -1; else if (Math.random() < 0.4) m.dir = -m.dir; m.hop = { t: 0 }; }
      return;
    }
    if (tx != null) { m.dir = tx > m.x ? 1 : -1; m.st = Math.abs(tx - m.x) > 10 ? 'move' : 'stand'; }
    else if (m.stT <= 0) { m.st = m.st === 'move' ? 'stand' : 'move'; m.stT = 1.5 + Math.random() * 3; if (Math.random() < 0.5) m.dir = -m.dir; }
    if (m.st === 'move') { m.x += m.dir * 125 * Math.max(10, Math.min(140, D.speed)) / 100 * dt;   /* 原著用戶端：怪物走路＝角色走路速度 125 × (100＋speed)%（限 10～140%） */ if (m.x < m.x0) { m.x = m.x0; m.dir = 1; } if (m.x > m.x1) { m.x = m.x1; m.dir = -1; } }
  }
  function authUpdate(dt) {
    // 生怪（原著 HeavenMS MapleMap.respawn）：整張地圖每 10 秒補一次，位置就在生怪點上（不偏移）；
    //   要補到 ceil((0.70＋0.05×min(6, 地圖上人數))×生怪點數) 隻，隨機挑空的生怪點；地圖資料有 mobTime 的（例如頭目）死後要等 mobTime 秒；進地圖時怪物已經在
    var M = G.map, SP = M.spawns || [];
    if (!SP.length) G.respMap = null; else if (G.respMap !== G.mapId) { G.respMap = G.mapId; G.spNext = []; G.spAlive = []; G.respT = G.t + 10; SP.forEach(function (s, i) { G.spawnMob(s[0], s[1], s[2], i); G.spAlive[i] = 1; }); }
    if (SP.length) { var al = {}; Object.keys(G.mobs).forEach(function (k) { var m = G.mobs[k]; if (!m.dead && typeof m.sp === 'number') al[m.sp] = 1; });
      SP.forEach(function (s, i) { var rs = (MW.MOBS[s[0]] || {}).resp || 0; if (G.spAlive[i] && !al[i]) G.spNext[i] = G.t + (rs >= 99999 ? 1e12 : /_t\d+$/.test(s[0]) ? rs : 0); G.spAlive[i] = al[i] ? 1 : 0; });   /* 只出現一次的怪物（組隊任務）不重生 */
      if (G.t >= G.respT && !M.noResp) { G.respT = G.t + 10;   /* 原著：組隊任務的關卡地圖（事件地圖）不自動補怪，只有第一次同行第 1 關、獎勵關會補 */ var np = 1 + Object.keys(G.others).filter(function (k) { return G.others[k].m === G.mapId; }).length, want = Math.ceil((0.7 + 0.05 * Math.min(6, np)) * SP.length) - Object.keys(al).length;
        var ord = SP.map(function (s, i) { return i; }).sort(function () { return Math.random() - 0.5; });
        for (var oi = 0; oi < ord.length && want > 0; oi++) { var i = ord[oi], s = SP[i]; if (al[i] || (G.spNext[i] || 0) > G.t) continue; G.spawnMob(s[0], s[1], s[2], i); G.spAlive[i] = 1; want--; } } }
    if (M.boss && G.t >= G.bossT) { G.bossT = G.t + M.boss[3]; if (!Object.keys(G.mobs).some(function (k) { return G.mobs[k].type === M.boss[0] && !G.mobs[k].dead; })) { G.spawnMob(M.boss[0], M.boss[1], M.boss[2], 'boss'); G.announce('⚠ ' + MW.MOBS[M.boss[0]].n + ' 出現了！'); NET.send('ch', { n: '系統', t: '⚠ ' + MW.MOBS[M.boss[0]].n + ' 出現在「' + M.n + '」！', sys: 1 }); } }
    Object.keys(G.mobs).forEach(function (k) { mobAI(G.mobs[k], dt); });
    // 掉落物過期
    Object.keys(G.drops).forEach(function (k) { if (G.t - G.drops[k].t0 > 150) { G.dropGone(G.drops[k], null); delete G.drops[k]; NET.send('dr', { m: G.mapId, rm: [k] }); } });
    // 同步給同地圖的人（約每秒 8 次）
    if (G.t - G.lastMs > 0.125) { G.lastMs = G.t; NET.send('ms', { m: G.mapId, L: Object.keys(G.mobs).filter(function (k) { return !G.mobs[k].dead; }).map(function (k) { var m = G.mobs[k]; return [m.id, m.type, Math.round(m.x), Math.round(m.y), m.dir, m.st, m.hp, m.yo ? Math.round(m.yo) : 0, m.x0, m.x1, m.sp]; }) }); }
  }
  // 原著：一下傷害達到怪物的 pushed（Mob.wz，沒寫＝1）才會播被打動作並被打退；不能移動的怪物不會被推（mw-fhl.js 的 MW_MOBPUSH）
  G.pushOK = function (m, L) { var P = (window.MW_MOBPUSH || {})[String(MW.MOBS[m.type].id)], mx = 0; (L || []).forEach(function (v) { mx = Math.max(mx, Math.abs(v)); }); return mx > 0 && mx >= (P ? P[0] : 1) ? (P && !P[1] ? 1 : 2) : 0; };
  // 攻擊判定（負責的人執行）：扣血、死亡、掉寶、分經驗
  G.hitMobs = function (list, from) {
    if (!G.auth) { NET.send('mh', { m: G.mapId, L: list }); list.forEach(function (h) { var m = G.mobs[h[0]]; if (m && G.pushOK(m, h[1])) m.hitT = G.t; }); return; }
    list.forEach(function (h) {
      var m = G.mobs[h[0]]; if (!m || m.dead) return; var tot = 0; h[1].forEach(function (v) { tot += Math.abs(v); });
      m.hp -= tot; m.dmgBy[from] = (m.dmgBy[from] || 0) + tot; if (MW.AGGRO) MW.AGGRO.hit(m, from, tot); else { m.aggro = from; m.aggroT = G.t + 180 + Math.random() * 60; } m.aiT = 0;   /* 仇恨照原著：近期累積傷害最高的人（mw-aggro.js） */ if (m.fly) m.fly.has = 0;   /* 原著：被打後 AI 重新決定 */   /* 原著：被打後追 3～4 分鐘 */ var pk = G.pushOK(m, h[1]); if (pk) { m.hitT = G.t; if (pk === 2) { m.knock = G.mobHitMs ? G.mobHitMs(m) / 1000 : 0.25; m.kv = 130; } }
      var ax = from === (NET.me || 'me') ? G.pl.x : (G.others[from] ? G.others[from].x : m.x); m.kdir = m.x > ax ? 1 : -1;
      if (from !== (NET.me || 'me') && !G.others[from]) h[1].forEach(function (v, i) { G.dmgText(m.x, m.y - m.h - 6, Math.abs(v), 'other', i * 0.12); });
      if (m.hp <= 0) G.killMob(m);
    });
  };
  G.killMob = function (m) {
    m.dead = true; m.hp = 0; var D = MW.MOBS[m.type];
    G.fxAdd('poof', m.x, m.y, 1, 0); NET.send('me', { m: G.mapId, die: [m.id] }); G.snd('mobdie');
    // 經驗：依傷害比例分給每位出手的玩家（v83 的做法）
    var tot = 0; Object.keys(m.dmgBy).forEach(function (k) { tot += m.dmgBy[k]; });
    var top = null, topV = 0;
    Object.keys(m.dmgBy).forEach(function (pid) { var share = Math.max(1, Math.round(D.exp * m.dmgBy[pid] / tot)); if (m.dmgBy[pid] > topV) { topV = m.dmgBy[pid]; top = pid; }
      if (pid === (NET.me || 'me')) G.gainExp(share, true, m.type); else NET.send('xp', { e: share, mob: m.type }, pid); });
    // 掉寶（擁有者＝傷害最高的人，15 秒內只有他能撿）
    var T = MW.DROPS[m.type]; if (!T) { setTimeout(function () { delete G.mobs[m.id]; }, G.mobDieMs ? G.mobDieMs(m) + 50 : 700); return; }
    var items = [], R = MW.BPQ && MW.BPQ.inEvent && MW.BPQ.inEvent(G.mapId) ? Object.assign({}, G.rates, { drop: 3 }) : G.rates;   // 使用者要求：頭目組隊任務掉寶 3 倍（其他地方 20 倍）
    var MF = { 3000001: [80, 120], 3000005: [81, 119], 4130103: [423, 2080], 4130104: [172, 258], 4230122: [120, 177], 7130000: [332, 490], 8150000: [2142, 10490], 9300011: [109, 160] }[D.id];   // 原著有掉楓幣、遊戲資料漏掉的怪（HeavenMS drop_data，40%）
    if (MF && !(T.meso && T.meso[1])) { T.meso = MF; T.mesoP = 40; }
    if (Math.random() * 100 < (T.mesoP || 80)) { var mv = Math.round((T.meso[0] + Math.random() * (T.meso[1] - T.meso[0])) * R.meso * (G.mesoUp ? G.mesoUp(m) : 1)); if (mv > 0) items.push({ meso: mv }); }   // 0 楓幣不掉（以前會掉出空的東西，畫面就畫不出來）
    T.items.forEach(function (d) { if (Math.random() * 100 < d[1] * R.drop) { var it = G.mkItem(d[0], true); if (MW.ITEMS[d[0]].type !== 'equip') it.q = d[2] + Math.floor(Math.random() * (d[3] - d[2] + 1)); items.push({ item: it }); } });
    var adds = items.map(function (x, i) { var id = 'd' + (NET.me || 'x').slice(0, 4) + (++mobSeq); var d1 = i + 1, dr = { id: id, x: Math.round(m.x) + (d1 % 2 === 0 ? Math.floor(25 * (d1 + 1) / 2) : -25 * Math.floor(d1 / 2)), y: m.y, fx: Math.round(m.x), fy: Math.round(m.y), owner: top, t0: G.t, meso: x.meso, item: x.item, pop: 0 }; /* 原著：掉落位置左右交錯、每個 25 */ G.drops[id] = dr; return dr; });
    if (adds.length) NET.send('dr', { m: G.mapId, add: adds.map(function (d) { return { id: d.id, x: d.x, y: d.y, fx: d.fx, fy: d.fy, owner: d.owner, meso: d.meso, item: d.item }; }) });
    setTimeout(function () { delete G.mobs[m.id]; }, G.mobDieMs ? G.mobDieMs(m) + 50 : 700);   // 原著：倒下動畫播完才消失
  };
  // ---------- 撿東西 ----------
  G.canPick = function (d) { var me = NET.me || 'me'; return !d.pending && (d.pop || 0) >= 1 && (d.owner === me || !d.owner || G.t - d.t0 > 15 || !G.others[d.owner] && d.owner !== me); };
  G.pickup = function () { var P = G.pl, d = Object.keys(G.drops).map(function (k) { return G.drops[k]; }).filter(function (d) { return Math.abs(d.x - P.x) < 40 && Math.abs(d.y - P.y) < 40 && G.canPick(d); })[0]; if (d) G.pickDrop(d); };
  G.pickDrop = function (d) {
    if (G.pickCd > G.t || !G.canPick(d)) return; var me = NET.me || 'me'; G.pickCd = G.t + 0.12; if (d.item && G.roomFor && !G.roomFor([[d.item.id, d.item.q || 1]])) { G.invFull(); return; }   /* 原著：道具欄滿了撿不起來，東西留在地上 */
    if (G.auth) { G.dropGone(d, me); delete G.drops[d.id]; NET.send('dr', { m: G.mapId, rm: [d.id], by: me }); G.gotDrop(d); }
    else { d.pending = G.t; NET.send('pk', { m: G.mapId, id: d.id }); setTimeout(function () { if (G.drops[d.id]) G.drops[d.id].pending = 0; }, 1500); }
  };
  // 掉落物消失（撿走：飛向撿的人；過期：淡出）交給畫面畫原著的動畫
  G.goneQ = []; G.dropGone = function (d, by) { if (d) G.goneQ.push({ d: d, by: by, t: G.t }); };
  G.gotDrop = function (d) {
    if (d.meso) { G.me.meso += d.meso; G.gain ? G.gain('獲得楓幣 (+' + d.meso + ')') : G.sys('獲得楓幣 (+' + d.meso + ')'); }   // 原著：右下角的獲得訊息
    else if (d.item) { if (G.addItem(d.item)) { var TB = { equip: '裝備', use: '消耗', setup: '裝飾', etc: '其他', cash: '特殊' }, D0 = MW.ITEMS[d.item.id] || {}, tb = TB[D0.type] || '其他', tx = d.item.q > 1 ? '在' + tb + '欄獲得道具 (' + G.itemName(d.item) + ' ' + d.item.q + '個)' : '在' + tb + '欄獲得道具 (' + G.itemName(d.item) + ')'; G.gain ? G.gain(tx) : G.sys(tx); } }
    G.snd('pick'); G.save();
  };
  // ---------- 經驗、升級 ----------
  G.gainExp = function (e, fromMob) {
    var me = G.me; e = Math.max(1, Math.round(e * G.rates.exp)); me.exp += e; if (fromMob) { if (G.gain) G.gain('獲得經驗值 (+' + e + ')'); else G.sys('獲得經驗值 (+' + e + ')', 'exp'); }
    while (me.exp >= MW.expNeed(me.lv)) { me.exp -= MW.expNeed(me.lv); G.levelUp(); }
  };
  G.levelUp = function () {
    var me = G.me, J = G.job(); me.lv++; me.ap += 5; me.sp += me.job === 'beginner' ? (me.lv <= 7 ? 1 : 0) : 3;
    var k70 = me.lv > 70 ? 2 : 1; me.hpMax += k70 * (J.hp[0] + Math.floor(Math.random() * (J.hp[1] - J.hp[0] + 1)) + G.passive('hpUp')); me.mpMax += k70 * (J.mp[0] + Math.floor(Math.random() * (J.mp[1] - J.mp[0] + 1)) + G.passive('mpUp') + Math.floor(G.total('int') / (me.job === 'arcane' ? 20 : 10)));   /* 使用者要求：71 級起每次升級 HP／MP 增加量 ×2 */   // 原著（HeavenMS USE_RANDOMIZE_HPMP_GAIN）：升級時 MP 另外加 INT/10（法師 INT/20）
    me.hp = me.hpMax; me.mp = me.mpMax; G.fxAdd('levelup', G.pl.x, G.pl.y, 1, 0); G.snd('levelup'); G.announce('等級提升！Lv.' + me.lv);
    NET.send('lv', { m: G.mapId, lv: me.lv }); G.save();
  };
  G.hpMax = function () { return G.total('hpMax'); };
  G.mpMax = function () { return G.total('mpMax'); };
  // 被怪物碰到
  function touchCheck() {
    var P = G.pl; if (P.inv > 0 || P.dead || G.map.safe) return;
    Object.keys(G.mobs).forEach(function (k) {
      var m = G.mobs[k]; if (m.dead || P.inv > 0) return; var my = m.y + (m.yo || 0);
      if (G.buff('dark')) return;
      // 原著：怪物的身體框左右各縮 25、上縮 30、下縮 10（不超過中線）才算碰到；角色身體 44×65（趴下 46×31）
      var W = m.w || 40, H = m.h || 40, l = Math.round(m.x - W / 2), r = Math.round(m.x + W / 2), t = Math.round(my - H), bt = Math.round(my), cx = Math.trunc((l + r) / 2), cy = Math.trunc((t + bt) / 2);
      var B = { l: Math.min(l + 25, cx - 1), r: Math.max(r - 25, cx + 1), t: Math.min(t + 30, cy - 1), b: Math.max(bt - 10, cy + 1) }, pr = P.prone, pb = pr ? { l: P.face > 0 ? P.x : P.x - 46, r: P.face > 0 ? P.x + 46 : P.x, t: P.y - 31, b: P.y } : { l: P.x - 22, r: P.x + 22, t: P.y - 65, b: P.y };
      if (Math.max(B.l, pb.l) < Math.min(B.r, pb.r) && Math.max(B.t, pb.t) < Math.min(B.b, pb.b)) G.hurt(Math.max(1, MW.MOBS[m.type].atk + (m.disT > G.t ? m.disX : 0)), m.x, 0, m);
    });
  }
  // 原著用戶端的受傷公式（怪物等級、命中，你的迴避、防禦、能力值、職業；Base.wz 的 StandardPDD 標準防禦）
  var STDPDD = [[0,7,7,7,7,17,17,17,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19],[0,0,0,0,0,0,0,0,0,0,54,54,57,57,57,83,83,83,83,83,106,106,109,109,109,129,129,129,129,129,154,154,154,154,154,179,179,179,179,179,203,203,203,203,203,203,203,208,208,208,261,261,261,261,261,267,267,267,267,267,305,305,305,305,305,308,308,308,308,308,359,359,359,359,359,356,356,356,356,356,382,382,382,382,382,388,388,388,388,388,440,440,440,440,440,446,446,446,446,446,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494,494],[0,0,0,0,0,0,0,0,25,25,31,31,31,40,40,49,49,49,54,54,56,56,56,56,56,60,60,60,64,64,75,75,75,91,91,98,98,98,98,98,99,99,99,99,99,99,99,99,107,107,131,131,131,131,131,134,134,134,142,142,159,159,159,159,159,162,162,162,170,170,184,184,184,184,184,190,190,190,198,198,212,212,212,212,212,218,218,218,226,226,240,240,240,240,240,246,246,246,254,254,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266],[0,0,0,0,0,0,0,0,0,0,32,32,32,32,32,49,49,49,49,49,65,65,65,65,65,80,80,80,80,80,95,95,95,95,95,110,110,110,110,110,125,125,125,125,125,125,125,125,125,125,145,145,145,145,145,148,148,148,148,148,177,177,177,177,177,180,180,180,180,180,206,206,206,206,206,212,212,212,212,212,238,238,238,238,238,244,244,244,244,244,270,270,270,270,270,276,276,276,276,276,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298,298],[0,0,0,0,0,0,0,0,0,0,42,42,42,42,42,60,60,60,60,60,76,76,85,85,85,100,100,100,100,100,115,115,116,116,116,131,131,132,132,132,147,147,147,147,147,147,147,147,147,147,184,184,184,184,184,187,187,187,187,187,220,220,220,220,220,223,223,223,223,223,257,257,257,257,257,263,263,263,263,263,291,291,291,291,291,297,297,297,297,297,325,325,325,325,325,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331,331],[0,0,0,0,0,0,0,0,0,0,24,24,24,24,24,43,43,43,43,43,56,56,56,56,56,69,69,69,69,69,82,82,82,82,82,95,95,95,95,95,108,108,108,108,108,108,108,108,108,108,146,146,146,146,146,149,149,149,149,149,178,178,178,178,178,181,181,181,181,181,207,207,207,207,207,213,213,213,213,213,239,239,239,239,239,245,245,245,245,245,271,271,271,271,271,271,271,271,271,271,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309,309]];
  G.dmgTaken = function (power, magic, m) {
    var D = m ? MW.MOBS[m.type] : null, A = D && MW.MOBACC && MW.MOBACC[D.id], cls = G.cls(), lv = G.me.lv, mobLv = D ? D.lv || 0 : lv, T = G.total;
    var rand = function (a, b) { return a + Math.random() * (b - a); }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    var acc = clamp(A ? A[0] || 0 : 0, 0, 999), avoid = clamp(G.avoid(), 0, 999); if (mobLv > lv) avoid = Math.max(0, avoid - Math.trunc((mobLv - lv) / 2));
    if (magic) { if (A && acc <= rand(avoid * 0.1, avoid)) return 0;
      var mad = clamp(power, 0, 1999), mdd = clamp(T('mdef') + G.buff('mdd'), 0, 1999), dm = rand(mad * 0.75, mad * 0.8) * mad * 0.01 - (T('dex') / 6 + T('str') / 7 + T('luk') / 5 + mdd) * (cls === 2 ? 0.3 : 0.25);
      return Math.trunc(clamp(dm, 1, 199999)); }
    if (A && acc > 0) { var ch = avoid / (acc * 4.5) * 100; if (Math.random() * 100 < (cls === 4 ? clamp(ch, 5, 95) : clamp(ch, 2, 80))) return 0; }
    var pad = clamp(power, 0, 1999), pdd = clamp(T('def') + G.buff('pdd'), 0, 1999), std = (STDPDD[cls] || STDPDD[0])[clamp(lv, 0, 200)] || 0;
    var k = Math.trunc(cls === 1 ? (T('luk') + T('dex')) * 0.25 + T('int') / 9 + T('str') * 2 / 7 : T('luk') * 0.25 + T('int') / 9 + T('dex') * 2 / 7 + T('str') * 0.4);
    var d = rand(pad * 0.8, pad * 0.85) * pad * 0.01 - (k * 0.00125 + 0.28) * pdd;
    if (pdd >= std) d -= (pdd - std) * (k / 900 + lv / 1300 + 0.28) * 0.7;
    else if (mobLv <= lv) d -= (pdd - std) * (lv / 550 + k * 0.00125 + 0.28) * 13 / (lv - mobLv + 13);
    else d -= (pdd - std) * (lv / 550 + k * 0.00125 + 0.28) * 1.3;
    return Math.trunc(clamp(d, 1, 199999)); };
  G.hurt = function (atk, fromX, magic, mob) {
    var P = G.pl, me = G.me; if (G.gm.god) return;
    var d = G.dmgTaken(atk, magic, mob);
    if (d <= 0) { P.inv = 1.5; P.lastHitT = G.t; G.dmgText(P.x, P.y - 80, 0, 'hurt', 0); NET.send('hu', { m: G.mapId, v: 0 }); return; }   // 原著：MISS 不擊退、不閃爍，一樣 1.5 秒內不會再被打
    var guard = G.buff('guard'); if (guard && me.mp > 0) { var toMp = Math.min(me.mp, Math.round(d * guard / 100)); me.mp -= toMp; d -= toMp; }
    me.hp -= d; P.inv = 1.5; P.hurtT = G.t; P.lastHitT = G.t; G.dmgText(P.x, P.y - 80, d, 'hurt', 0); G.snd('hurt'); NET.send('hu', { m: G.mapId, v: d });   /* 原著：別人也看得到你被打的紫色數字 */
    // 原著擊退：往遠離怪物的方向加 270、往上加 270（跟原本的速度疊加，各方向最多 270；爬繩梯往上時不會被打下來）
    var imp = function (v, k) { return k > 0 ? (v < k ? Math.min(v + k, k) : v) : (v > k ? Math.max(v + k, k) : v); };
    if (!(P.rope && P.vy < 0)) { var kd = P.x === fromX ? (P.face > 0 ? -1 : 1) : (P.x > fromX ? 1 : -1); if (P.seg) P.y = Math.floor(P.y - 1); P.vx = imp(P.vx || 0, kd * 270); P.vy = imp(P.vy || 0, -270); P.seg = null; P.rope = null; P.knock = 1; P.act = null; P.prone = false; }
    if (me.hp <= 0) { me.hp = 0; P.dead = true; P.act = null; G.die(); }
  };
  // 原著死亡扣經驗（伺服器 playerDead）：有護身符（5130000、4031283、4140903）就用掉一個不扣；初心者不扣；地圖 fieldLimit 0x80000 不扣；村莊扣 1%；其他 LUK 未滿 50 扣 10%、50 以上扣 5%（不會扣到負的）
  G.die = function () { var me = G.me, need = MW.expNeed(me.lv), loss = 0, ch = ['c5130000', 'o4031283', 'o4140903'].map(function (k) { return Object.keys(me.inv).map(function (t) { return (me.inv[t] || []).find(function (x) { return x.id === k; }); }).filter(Boolean)[0]; }).filter(Boolean)[0];
    if (ch) { G.charm = 1; ch.q = (ch.q || 1) - 1; Object.keys(me.inv).forEach(function (t) { me.inv[t] = (me.inv[t] || []).filter(function (x) { return x !== ch || x.q > 0; }); }); G.sys('使用了護身符，經驗值沒有減少。'); }
    else if (me.job !== 'beginner' && !(G.map.fl & 0x80000)) loss = Math.min(me.exp, Math.floor(G.map.town ? need / 100 : (me.luk || 0) < 50 ? need / 10 : need / 20));
    me.exp = Math.max(0, me.exp - loss); G.sys('你倒下了……' + (loss ? '（損失經驗值 ' + loss + '）' : '')); G.snd('tomb'); G.save();
    G.later(G.t + 2.2, function () { if (G.pl.dead && MW.UI && MW.UI.dead) MW.UI.dead(); }); };   // 原著：墓碑落下、約 2.2 秒後才問要不要回村
  G.revive = function () { var me = G.me; me.hp = Math.round(G.hpMax() * 0.5); me.mp = Math.round(G.mpMax() * 0.5); G.pl.dead = false; G.pl.inv = 2; G.enterMap('town'); };
  // 自然回復
  function regen(dt) {
    var me = G.me, P = G.pl; G.regT = (G.regT || 0) + dt; G.recT = (G.recT || 0) + dt; if (G.recT >= 5) { G.recT = 0; if (!P.dead && G.buff('hpRec')) me.hp = Math.min(G.hpMax(), me.hp + G.buff('hpRec')); }
    var en = G.passive('endure'); if (P.rope && en && !P.dead) { G.endT = (G.endT || 0) + dt; if (G.endT >= en) { G.endT = 0; me.hp = Math.min(G.hpMax(), me.hp + 10 + G.passive('hpRegen')); me.mp = Math.min(G.mpMax(), me.mp + Math.round(3 + me.lv * 0.3)); } }
    // 原著自然回復（用戶端每 10 秒）：HP 只在站著或坐著不動時計時（走動、攻擊就重新算），每次 10，顯示藍色數字；MP 一直計時，每次 3（法師 3＋INT/10），最多 100
    G.regT = 0; if (P.dead) { G.hpRT = G.mpRT = 0; return; }
    var still = P.seg && !P.act && P.x === G.regX && P.y === G.regY && (P.anim === 'stand' || P.anim === 'sit' || P.sit || !P.anim); G.regX = P.x; G.regY = P.y;
    G.hpRT = still ? (G.hpRT || 0) + dt : 0; G.mpRT = (G.mpRT || 0) + dt;
    if (G.hpRT >= 10) { G.hpRT = 0; var hv = Math.min(10 + G.passive('hpRegen'), G.hpMax() - me.hp); if (hv > 0) { me.hp += hv; G.dmgText(P.x, P.y - 80, hv, 'heal', 0); } }
    if (G.mpRT >= 10) { G.mpRT = 0; var mv = Math.min(100, (G.cls() === 2 ? 3 + Math.floor(G.total('int') / 10) : 3) + Math.round(G.passive('mpRegen') + G.passive('mpRec') * me.lv / 10)); me.mp = Math.min(G.mpMax(), me.mp + mv); }
  }
  // ---------- 寵物：跟著主人走、自動範圍撿取、自動吃藥 ----------
  G.pet = { x: 0, y: 0, vx: 0, vy: 0, seg: null, face: 1, anim: 'stand', t: 0, tgt: null, stuck: 0 };
  G.petPlace = function () { var Q = G.pet, P = G.pl; Q.x = P.x - P.face * 40; Q.y = P.y; Q.vx = Q.vy = 0; Q.seg = G.segAt(Q.x, Q.y, 3); if (!Q.seg) { var g = G.groundBelow(Q.x, Q.y - 2); if (g) { Q.y = g.y; Q.seg = g; } } Q.tgt = null; };
  // 原著寵物撿取（擴大移動範圍＋擴大撿取範圍）：主人左右 275 以內、跟寵物同一層的東西；照使用者要求左右範圍 3 倍＝825
  var PET_REACH = 275 * 3;
  function petUpdate(dt) {
    var me = G.me, C = me.pet, Q = G.pet, P = G.pl; Q.t += dt; if (!C || P.dead) return;
    G.petLootT = (G.petLootT || 0) - dt;
    if (C.loot && G.petLootT <= 0) { G.petLootT = 0.25; var best = null, bd = 1e9; Object.keys(G.drops).forEach(function (k) { var d = G.drops[k]; if (!G.canPick(d) || d.pd) return; if (!(Math.abs(d.x - P.x) < PET_REACH && d.y > Q.y - 50 && d.y < Q.y + 10)) return; var dist = Math.abs(d.x - Q.x); if (dist < bd) { bd = dist; best = d; } }); Q.tgt = best ? best.id : null; }
    // 原著寵物（Voyage Client pets.js，用戶端的寵物控制）：
    //   主人抓上繩子／梯子：寵物瞬間到主人身上那個位置一起掛著，跟主人一起爬；主人離開繩子後 0.2 秒，寵物往主人最後一次跳的方向跳下（沒有方向就繼續掛著，等主人下一次跳）
    //   主人離開寵物左右 300、上下 200 以外，而且主人站在地上：寵物出現在主人身邊
    //   跟隨：目標＝主人的 x，離目標 80 以內就停下，超過 80 才走（和角色一樣的走路加速、速度）；主人站在牠正上方的平台上就跳上去
    if (P.rope) { Q.tgt = null; if (!Q.onRope) { Q.onRope = 1; Q.ropeT = 0; if (MW.PETEFF) MW.PETEFF.fire(2, { x: Q.x, y: Q.y }); Q.hideT = G.t + 0.12; } Q.x = P.rope.x; Q.y = P.y; Q.vx = Q.vy = 0; Q.seg = null; Q.anim = 'hang'; Q.stuck = 0; }
    else if (Q.onRope) { Q.ropeT += dt; Q.anim = 'hang'; Q.vx = Q.vy = 0;
      if (Q.ropeT >= 0.2 && G.lastJumpDir) { Q.onRope = 0; Q.vy = -JUMP; Q.vx = G.lastJumpDir * WALK; Q.face = G.lastJumpDir; Q.seg = null; }
      if (!(Math.abs(P.x - Q.x) < 300 && Math.abs(P.y - Q.y) < 200) && P.seg) { Q.onRope = 0; Q.x = P.x; Q.y = P.y - 10; Q.vx = Q.vy = 0; Q.seg = null; if (MW.PETEFF) MW.PETEFF.fire(1); } }
    else {
    var tg = Q.tgt && G.drops[Q.tgt], tx = tg ? tg.x : P.x;
    if (tg && tg.x >= Q.x - 25 && tg.x < Q.x + 25 && tg.y >= Q.y - 50 && tg.y < Q.y + 10) { G.pickDrop(tg); Q.tgt = null; tg = null; tx = P.x; }   // 原著：寵物左右 25、上 50、下 10 以內撿得到
    if ((!(Math.abs(P.x - Q.x) < 300 && Math.abs(P.y - Q.y) < 200) && P.seg) || Q.stuck > 4) { Q.x = P.x; Q.y = P.y - 10; Q.vx = Q.vy = 0; Q.seg = null; Q.stuck = 0; Q.tgt = null; tg = null; if (MW.PETEFF) MW.PETEFF.fire(1); }   /* 原著 PetEff Teleport */
    var dx = tx - Q.x, want = tg ? (Math.abs(dx) > 4 ? Math.sign(dx) : 0) : (Math.abs(dx) < 80 ? 0 : Math.sign(dx));
    if (Q.seg) {
      var tv = want * WALK * (MW.PETCARE ? MW.PETCARE.spd() : 1), ac = (want ? 1400 : 800) * dt; Q.vx += Math.max(-ac, Math.min(ac, tv - Q.vx)); if (want) Q.face = want;
      if (!tg && P.seg && P.seg !== Q.seg && P.y < Q.y - 10 && Q.x >= P.seg.x0 && Q.x <= P.seg.x1) { var jd = Math.round(P.x) === Math.round(Q.x) ? P.face : Math.sign(P.x - Q.x); Q.vy = -JUMP; Q.vx = jd * WALK * 0.8; Q.face = jd; Q.seg = null; }   // 主人在正上方的平台：跳上去
    } else if (want) { var AL = 125 / 140000 * 10000; if (want > 0 && Q.vx < AL) Q.vx = Math.min(AL, Q.vx + 200 * dt); else if (want < 0 && Q.vx > -AL) Q.vx = Math.max(-AL, Q.vx - 200 * dt); }
    var py = Q.y; Q.x += Q.vx * dt;
    if (Q.seg) { if (Q.x < Q.seg.x0 || Q.x > Q.seg.x1) { var n = G.walkSeg(Q.seg, Q.x); if (n) { Q.seg = n; Q.y = n.y; } else { Q.seg = null; Q.vy = 0; } } else Q.y = Q.seg.y; }
    if (!Q.seg) { Q.vy = Math.min(MAXFALL, Q.vy + GRAV * dt); Q.y += Q.vy * dt; if (Q.vy > 0) { G.segs.forEach(function (s) { if (Q.x >= s.x0 && Q.x <= s.x1 && py <= s.y + 0.5 && Q.y >= s.y && (!Q.seg || s.y < Q.seg.y)) Q.seg = s; }); if (Q.seg) { Q.y = Q.seg.y; Q.vy = 0; } } if (Q.y > G.map.h + 200) { Q.stuck = 9; } }
    Q.anim = !Q.seg ? 'jump' : Math.abs(Q.vx) > 5 ? 'move' : (MW.PETCARE && MW.PETCARE.hungry() ? 'hungry' : P.sit || P.prone ? 'sit' : 'stand');   // 原著：飽食度 50 以下站著時是餓的樣子
    if (Q.actT > G.t && Q.seg && Math.abs(Q.vx) < 5 && Q.act) Q.anim = Q.act;   // 寵物指令、吃飼料的原著動作（mw-petcare.js）
    if (want && Q.seg && Math.abs(Q.vx) < 5) Q.stuck += dt; else if (!want || !Q.seg) Q.stuck = Math.max(0, Q.stuck - dt);
    }
    // 自動吃藥
    G.potT = (G.potT || 0) - dt;
    if (G.potT <= 0) { G.potT = 0.5; [['hp', G.hpMax()], ['mp', G.mpMax()]].forEach(function (x) { var c = C[x[0]], al = MW.SYSOPT && MW.SYSOPT[x[0] + 'Alert'], th = al > 0 ? al * 100 : c && c.th; if (c && c.on && c.id && me[x[0]] / x[1] * 100 < th && MW.UI && MW.UI.useItemId) MW.UI.useItemId(c.id, true); }); }
  }
  // ---------- 表情 ----------
  G.setExpr = function (k) { if (!MW.AV || !MW.AV.EXPR[k]) return; G.myExpr = k; G.myExprT = G.t + 5; };   // 原著表情持續約 5 秒
  G.exprNow = function () { var P = G.pl; if (P.dead) return 'stunned'; if (G.myExpr && G.t < G.myExprT) return G.myExpr; if (G.t - (P.hurtT || -9) < 0.9) return 'hurt'; var b = (G.t * 1000) % 4300; return b < 180 ? 'blink' : ''; };
  // ---------- 特效、傷害數字、訊息 ----------
  G.fxAdd = function (k, x, y, f, delay, tx, o) { G.fx.push({ k: k, x: x, y: y, f: f, t: -(delay || 0), tx: tx, o: o }); };
  // 同一下打出的多行（同一格、同一個位置）：每行往上疊（原著每行 30）
  var DL = {}; G.dmgText = function (x, y, v, kind, delay) { if (DL.t !== G.t) DL = { t: G.t }; var k = Math.round(x) + ':' + Math.round(y); DL[k] = DL[k] == null ? 0 : DL[k] + 1; G.dmg.push({ x: x, y: y, v: v, kind: kind, t: -(delay || 0), line: DL[k] }); };
  G.sys = function (t, cls) { G.chat.push({ t: t, cls: cls || 'sys', ts: G.t }); if (G.chat.length > 60) G.chat.shift(); MW.UI && MW.UI.chatDirty && (MW.UI.chatDirty = 1); };
  G.announce = function (t) { MW.UI && MW.UI.banner && MW.UI.banner(t); G.sys(t); };
  // ---------- 音效：只播原著音效（mw-snd.js 接 Sound.wz）；沒有對應的原著音效就不發聲（自製合成音已拿掉） ----------
  G.snd = function () { };
  // ---------- 連線 ----------
  function nearestAuth() {   // 同一張地圖裡最早進房的人負責判定怪物與掉寶
    var mine = NET.joinTs, best = true; Object.keys(G.others).forEach(function (k) { var o = G.others[k]; if (o.m === G.mapId && G.t - o.seen < 5 && NET.peers[k] && NET.peers[k].joinTs != null && NET.peers[k].joinTs < mine) best = false; });
    return best;
  }
  function netSetup() {
    NET.on('st', function (d, from) {
      var o = G.others[from] || (G.others[from] = { id: from, x: d.x, y: d.y, at: 0, rx: d.x, ry: d.y });
      o.m = d.m; o.tx = d.x; o.ty = d.y; o.f = d.f; o.a = d.a; o.n = d.n; o.g = d.g; o.j = d.j; o.j2 = d.j2 || null; o.j3 = d.j3 || null; o.x2 = d.x2 || null; o.fame = d.fa || 0; o.hidden = !!d.hd; o.l = d.l; o.hp = d.hp; o.hm = d.hm; o.w = d.w; o.seen = G.t; o.c = d.c; o.p = d.p; if (d.lk && MW.AV) { var lk = MW.AV.fix(d.lk, d.g); if (!o.lk || MW.AV.key(o.lk) !== MW.AV.key(lk)) MW.AV.preload(lk, d.g); o.lk = lk; } o.rp = d.rp; o.e = typeof d.e === 'string' ? d.e : ''; o.cs = d.cs && MW.CASH ? MW.CASH.fix(d.cs) : null;
      if (o.x == null) { o.x = d.x; o.y = d.y; }
    });
    NET.on('leave', function (pid) { delete G.others[pid]; });
    NET.on('mh', function (d, from) { if (d.m === G.mapId && G.auth) G.hitMobs(d.L, from); });
    NET.on('ms', function (d, from) {
      if (d.m !== G.mapId || G.auth) return; var seen = {};
      d.L.forEach(function (q) { var id = q[0], m = G.mobs[id]; seen[id] = 1; var D = MW.MOBS[q[1]], art = A.mobs[D.art];
        if (!m) m = G.mobs[id] = { id: id, type: q[1], x: q[2], y: q[3], hp: q[6], hpMax: D.hp, h: (art.hh || art.h) * art.scale, w: (art.hw || art.w) * art.scale, dmgBy: {}, t: Math.random() * 3 };
        m.tx = q[2]; m.ty2 = q[3]; m.dir = q[4]; m.st = q[5]; m.hp = q[6]; m.yo = q[7]; m.x0 = q[8]; m.x1 = q[9]; m.sp = q[10]; m.seenT = G.t; });
      Object.keys(G.mobs).forEach(function (k) { if (!seen[k] && !G.mobs[k].dead) delete G.mobs[k]; });
      G.lastRemoteMs = G.t;
    });
    NET.on('me', function (d) { if (d.m !== G.mapId) return; (d.die || []).forEach(function (id) { var m = G.mobs[id]; if (m) { m.dead = true; G.fxAdd('poof', m.x, m.y, 1, 0); setTimeout(function () { delete G.mobs[id]; }, G.mobDieMs ? G.mobDieMs(m) + 50 : 700); } }); });
    NET.on('dr', function (d) { if (d.m !== G.mapId) return; (d.add || []).forEach(function (x) { if (!x || (!x.item && !(x.meso > 0))) return; if (!G.drops[x.id]) { x.t0 = G.t; x.pop = 0; G.drops[x.id] = x; } }); (d.rm || []).forEach(function (id) { if (G.drops[id]) G.dropGone(G.drops[id], d.by || null); delete G.drops[id]; }); });
    NET.on('pk', function (d, from) { if (d.m !== G.mapId || !G.auth) return; var dr = G.drops[d.id]; if (!dr) return; if (dr.owner && dr.owner !== from && G.t - dr.t0 < 15 && (G.others[dr.owner] || dr.owner === NET.me)) return;
      G.dropGone(dr, from); delete G.drops[d.id]; NET.send('dr', { m: G.mapId, rm: [d.id], by: from }); NET.send('pg', { d: dr }, from); });
    NET.on('pg', function (d) { G.gotDrop(d.d); });
    NET.on('hu', function (d, from) { var o = G.others[from]; if (!o || d.m !== G.mapId) return; G.dmgText(o.x, o.y - 80, d.v || 0, 'hurt', 0); o.hitFaceT = G.t; });
    NET.on('xp', function (d) { G.gainExp(d.e, true, d.mob); });
    NET.on('ch', function (d) { G.chat.push({ t: (d.sys ? '' : d.n + '：') + d.t, cls: d.sys ? 'sys' : 'chat', ts: G.t }); MW.UI && (MW.UI.chatDirty = 1); var o = Object.keys(G.others).map(function (k) { return G.others[k]; }).filter(function (o) { return o.n === d.n; })[0]; if (o && !d.sys) { o.say = d.t; o.sayT = G.t; } });
    NET.on('fx', function (d, from) { if (d.m !== G.mapId) return; G.fxFrom = from; try { G.fxAdd(d.k, d.x, d.y, d.f, d.l || 0, d.tx, d.o); } finally { G.fxFrom = null; } var o = G.others[from]; if (o) { o.act = d.a; o.actT = G.t; o.actDur = d.sp || 0.8; }
      (d.h || []).forEach(function (h) { G.later(G.t + Math.max(0, h[2] || 0), function () { var m = G.mobs[h[0]]; if (!m || m.dead) return; if (G.pushOK(m, h[1])) m.hitT = G.t;
        (h[1] || []).forEach(function (v, i) { G.dmgText(m.x, m.y - m.h - 6, Math.abs(v), v < 0 ? 'crit' : v === 0 ? 'miss' : 'other', i * (d.g || 0.12)); });
        if (MW.MSFX && MW.MSFX.hitFx) MW.MSFX.hitFx(d.s, m.x, m.y - m.h * 0.5, d.f); if (MW.SND_HIT) MW.SND_HIT(m, d.s); }); }); });
    NET.on('lv', function (d, from) { var o = G.others[from]; if (o && d.m === G.mapId) G.fxAdd('levelup', o.x, o.y, 1, 0); if (o) G.sys((o.n || '玩家') + ' 升到 Lv.' + d.lv + '！'); });
    NET.on('gm', function (d) { if (d.op) { if (d.m === G.mapId && G.auth) { if (d.op === 'spawn') for (var i = 0; i < (d.n || 1); i++) G.spawnMob(d.type, d.x + (i - (d.n - 1) / 2) * 30, d.y, 'gm'); if (d.op === 'clear') Object.keys(G.mobs).forEach(function (k) { var m = G.mobs[k]; if (!m.dead) { m.dead = true; G.fxAdd('poof', m.x, m.y, 1, 0); NET.send('me', { m: G.mapId, die: [m.id] }); setTimeout(function () { delete G.mobs[m.id]; }, 700); } }); } return; } if (d.ts > G.rates.ts) { G.rates = d; G.sys('房間倍率：經驗 ×' + d.exp + '、掉寶 ×' + d.drop + '、葉幣 ×' + d.meso); } });
    NET.on('hi', function (d, from) { if (G.rates.ts) NET.send('gm', G.rates, from); });
    NET.on('room', function (no) { G.others = {}; G.sys('已連線：房間 ' + String(no).padStart(4, '0')); });
  }
  function netTick() {
    G.stT = (G.stT || 0) + 1; var P = G.pl, me = G.me;
    if (G.t - (G.lastSt || 0) > 0.08) { G.lastSt = G.t; NET.send('st', { m: G.mapId, x: Math.round(P.x), y: Math.round(P.y), f: P.face, a: P.anim, n: me.name, g: me.g, j: me.job, j2: me.j2 || null, j3: me.j3 || null, fa: me.fame || 0, hd: G.buff('dark') ? 1 : 0, x2: MW.V83FX2 && MW.V83FX2.mine ? MW.V83FX2.mine() : null, l: me.lv, hp: me.hp, hm: G.hpMax(), w: me.eq.weapon ? me.eq.weapon.id : null, c: P.climbMove ? 1 : 0, rp: P.rope && P.rope.kind !== 'ladder' ? 1 : 0, lk: MW.AV.withEquip(me.look, me.eq), e: G.exprNow(), cs: (G.csOut ? G.csOut() : me.cash) || null, p: me.pet ? [me.pet.type, Math.round(G.pet.x), Math.round(G.pet.y), G.pet.face, G.pet.anim, me.pet.name, me.pet.plv || 1, me.pet.close || 0, me.pet.full == null ? 100 : me.pet.full] : null }); }
    // 負責人：自己是同地圖最早進房的人
    var a = nearestAuth();
    if (a && !G.auth) { G.auth = true; if (G.lastRemoteMs) { Object.keys(G.mobs).forEach(function (k) { var m = G.mobs[k]; m.x = m.tx != null ? m.tx : m.x; m.dmgBy = m.dmgBy || {}; m.stT = 1; m.st = m.st || 'stand'; if (m.x0 == null) { var s = G.segAt(m.x, m.y, 3); if (s) { m.x0 = s.x0 + 15; m.x1 = s.x1 - 15; } } }); } }
    else if (!a && G.auth) { G.auth = false; }
  }
  // ---------- 主迴圈 ----------
  G.update = function (dt) {
    G.t += dt; if (!G.me || !G.map) return;
    updatePlayer(dt); procAtk(); petUpdate(dt); touchCheck(); regen(dt);
    if (G.auth) authUpdate(dt);
    else Object.keys(G.mobs).forEach(function (k) { var m = G.mobs[k]; if (m.tx != null) m.x += (m.tx - m.x) * Math.min(1, dt * 10); if (m.ty2 != null) m.y += (m.ty2 - m.y) * Math.min(1, dt * 10); });
    Object.keys(G.others).forEach(function (k) { var o = G.others[k]; if (G.t - o.seen > 8) { delete G.others[k]; return; } o.x += (o.tx - o.x) * Math.min(1, dt * 12); o.y += (o.ty - o.y) * Math.min(1, dt * 12); if (o.p) { if (o.px == null) { o.px = o.p[1]; o.py = o.p[2]; } o.px += (o.p[1] - o.px) * Math.min(1, dt * 12); o.py += (o.p[2] - o.py) * Math.min(1, dt * 12); } });
    Object.keys(G.drops).forEach(function (k) { var d = G.drops[k]; d.pop = Math.min(1, (d.pop || 0) + dt); });   // 原著：飛出去 1 秒落地後才撿得到
    G.fx = G.fx.filter(function (f) { f.t += dt; return f.t < 1.6; }); G.dmg = G.dmg.filter(function (d) { d.t += dt; return d.t < 1; });
    G.pl.at += dt; Object.keys(G.mobs).forEach(function (k) { G.mobs[k].t += dt; });
    netTick();
    G.saveT = (G.saveT || 0) + dt; if (G.saveT > 15) { G.saveT = 0; G.save(); }
  };
  G.start = function () { netSetup(); };
})();
