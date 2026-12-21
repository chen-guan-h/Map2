// 怪物技能（照原著：Mob.wz info/skill＋Skill.wz MobSkill.img 數值；用法照 HeavenMS MoveLifeHandler／MobSkill／MapleCharacter.giveDebuff）
//   ‧被惹到（仇恨中）的怪物，每次決定時從自己的技能隨機挑一個：沒在冷卻（interval 秒）、怪物 HP% ≤ 技能 hp、MP ≥ mpCon 才放
//   ‧怪物 MP 每 10 秒回復「怪物等級」點（HeavenMS mobMpRecovery）
//   ‧100～103 自己的物攻／魔攻／物防／魔防提升；110、111 範圍內的怪物都提升（x%，time 秒）
//   ‧120 封印（不能用技能）121 黑暗（命中降低）122 虛弱（不能跳）123 昏迷（不能動、不能攻擊）124 詛咒（經驗值減半）
//     125 中毒（每秒扣 x HP，不會扣到 0）126 緩慢（速度最多 x%）：範圍內的人都中；同一種不重複，同時最多 2 種
//   ‧129 放逐：範圍內的人送到 Mob.wz banMap；131 毒霧：範圍內放一片霧，time 秒，站在裡面會受傷
//   ‧200 召喚：怪物 HP% ≤ 技能 hp 時，在自己的位置叫出 summ 列的怪物；這隻怪叫出來還活著的總數不超過 limit，地圖上怪物 80 隻以內
//   ‧畫面：怪物放技能的動作（Mob.wz skillN，mw-mska-<id>.js）、技能效果 effect、中招的人身上 affected、毒霧 tile（Skill.wz MobSkill.img，mw-ms-mskfx.js）
//   ‧負責怪物的人（auth）決定並廣播 'mk'，每個人自己判定有沒有被打到（同 mw-mobatk.js）
(function () {
  var SK = {"3000001":[{"s":110,"l":1,"x":115,"mpCon":5,"interval":10,"time":30,"lt":[-300,-200],"rb":[300,200]},{"s":123,"l":1,"mpCon":5,"interval":10,"time":5,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"3000002":[{"s":111,"l":1,"x":115,"mpCon":5,"interval":10,"time":30,"lt":[-300,-200],"rb":[300,200]},{"s":120,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"3230300":[{"s":120,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":124,"l":1,"mpCon":5,"interval":10,"time":60,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"3230301":[{"s":121,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":122,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"3230305":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30}],"4090000":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30}],"4230103":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30}],"4230106":[{"s":103,"l":1,"x":85,"mpCon":5,"interval":40,"time":30}],"5090000":[{"s":129,"l":5,"interval":3,"time":1,"prop":100,"lt":[-200,-150],"rb":[200,50],"count":5}],"5120000":[{"s":101,"l":2,"x":130,"mpCon":5,"interval":40,"time":30}],"5130101":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30},{"s":102,"l":1,"x":85,"mpCon":5,"interval":40,"time":30}],"5130102":[{"s":100,"l":2,"x":130,"mpCon":5,"interval":40,"time":30},{"s":102,"l":2,"x":60,"mpCon":5,"interval":40,"time":30}],"5150000":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30},{"s":102,"l":1,"x":85,"mpCon":5,"interval":40,"time":30}],"7130103":[{"s":131,"l":5,"x":200,"mpCon":5,"interval":15,"time":15,"prop":70,"lt":[-135,-80],"rb":[135,40]}],"8160000":[{"s":123,"l":1,"mpCon":5,"interval":10,"time":5,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"8170000":[{"s":125,"l":1,"x":15,"mpCon":5,"interval":10,"time":60,"prop":50,"lt":[-150,-90],"rb":[0,0]},{"s":124,"l":1,"mpCon":5,"interval":10,"time":60,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":120,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":121,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"9300011":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30}],"9300012":[{"s":120,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":121,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"9300039":[{"s":126,"l":5,"x":80,"mpCon":5,"interval":50,"time":15,"prop":100,"lt":[-300,-120],"rb":[300,120]},{"s":120,"l":9,"mpCon":5,"interval":50,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":121,"l":5,"mpCon":5,"interval":25,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"9300045":[{"s":101,"l":1,"x":115,"mpCon":5,"interval":35,"time":30},{"s":103,"l":1,"x":85,"mpCon":5,"interval":40,"time":30}],"9300047":[{"s":101,"l":2,"x":130,"mpCon":5,"interval":40,"time":30},{"s":103,"l":2,"x":60,"mpCon":5,"interval":40,"time":30}]};
  SK['9300054'] = SK['9300045']; SK['9300056'] = SK['9300047'];   // 精靈爸爸叫出來的精靈（Mob.wz info/skill 同女神之塔的精靈）
  SK['9300010'] = [{"s":200,"l":28,"interval":30,"hp":75,"limit":20,"summ":[9300009,9300009]}];
  SK['9300012'] = [{"s":200,"l":29,"interval":30,"hp":75,"limit":30,"summ":[9300015,9300015,9300015,9300015,9300015]},{"s":200,"l":30,"interval":30,"hp":50,"limit":30,"summ":[9300016,9300016,9300016,9300016,9300016]},{"s":200,"l":31,"interval":30,"hp":25,"limit":30,"summ":[9300017,9300017,9300017,9300017,9300017]}].concat(SK['9300012']);
  SK['9300039'] = [{"s":200,"l":49,"interval":45,"hp":75,"limit":30,"summ":[9300055,9300055]},{"s":200,"l":50,"interval":45,"hp":50,"limit":30,"summ":[9300054,9300054]},{"s":200,"l":51,"interval":45,"hp":25,"limit":30,"summ":[9300056,9300056,9300056]}].concat(SK['9300039']);
  // 被召喚的怪物（原著 Mob.wz 數值；HeavenMS 不掉寶）：[名稱, 等級, HP, EXP, 物攻, 物防, 速度, 命中, 迴避, 不死, 魔攻, 魔防, MP, pushed, 屬性]
  var SUMM = { 9300009: ['異次元積木巨人', 40, 6500, 408, 145, 130, 40, 150, 12, 0, 0, 110, 0, 300, 'L2I2F3'], 9300015: ['異次元克羅諾斯', 37, 2750, 82, 117, 90, 80, 135, 22, 1, 0, 120, 30, 0, ''],
    9300016: ['異次元克羅諾斯小隊', 41, 3050, 99, 125, 130, 85, 145, 24, 1, 142, 160, 50, 0, ''], 9300017: ['異次元克羅諾斯大師', 46, 3600, 115, 130, 170, 90, 155, 26, 1, 160, 200, 70, 300, ''],
    9300054: ['女神之塔的月光精靈', 54, 6600, 335, 155, 175, 105, 122, 21, 0, 165, 140, 200, 400, ''], 9300055: ['女神之塔的星光精靈', 53, 6300, 320, 150, 170, 100, 120, 20, 0, 160, 120, 200, 350, 'H2'],
    9300056: ['女神之塔的光芒精靈', 56, 7200, 355, 160, 180, 85, 124, 22, 0, 170, 160, 200, 450, 'I2F2L2H2'] };
  Object.keys(SUMM).forEach(function (id) { var x = SUMM[id], k = 'm' + id; if (MW.MOBS[k]) return;
    MW.MOBS[k] = { n: x[0], id: +id, lv: x[1], hp: x[2], exp: x[3], atk: x[4], def: x[5], speed: x[6], ai: 'walk', art: 'ms_' + id, resp: 1e9, boss: 0, mp: x[12], matk: x[10], mdef: x[11], undead: x[9], fly: 0, summoned: 1 };
    MW.DROPS[k] = { meso: [0, 0], mesoP: 0, items: [], auto: 0 }; (MW.MOBACC = MW.MOBACC || {})[id] = [x[7], x[8]]; if (x[14] && MW.MOBELEM) MW.MOBELEM[id] = x[14];
    if (x[13] !== 1) (window.MW_MOBPUSH = window.MW_MOBPUSH || {})[id] = [x[13], 1]; });
  function script(src) { return new Promise(function (r) { var e = document.createElement('script'); e.src = src; e.onload = e.onerror = function () { r(); }; document.head.appendChild(e); }); }
  var LOADED = {};
  function loadOnce(src) { if (!LOADED[src]) LOADED[src] = script(src); return LOADED[src]; }
  function mobArt(id) { var A = window.MWA && window.MWA.mobs, k = 'ms_' + id; if (A && A[k]) return Promise.resolve(A[k]._p); return loadOnce('mw-mob-' + id + '.js?v=29').then(function () { return A && A[k] && A[k]._p; }); }
  function summon(m, k) { var g = G(); if (!g.auth) return; var alive = Object.keys(g.mobs).filter(function (i) { var o = g.mobs[i]; return !o.dead && o.calledBy === m.id; }).length, total = Object.keys(g.mobs).filter(function (i) { return !g.mobs[i].dead; }).length;
    var n = Math.min(k.summ.length, (k.limit || 0) - alive); if (n < 1 || total >= 80) return false; var L = k.summ.slice().sort(function () { return Math.random() - 0.5; }).slice(0, n), mid = g.mapId;
    Promise.all(L.map(function (id) { return mobArt(id); })).then(function () { if (G().mapId !== mid || m.dead) return; L.forEach(function (id) { var o = g.spawnMob(keyOf(id), m.x, m.y - 5); if (o) { o.calledBy = m.id; o.regenT = g.t; } }); });
    return true; }
  var BAN = { 5090000: { map: '103000100', msg: '五芒星在影子中搖晃，你被帶到了地鐵售票處。' } };   // Mob.wz info/ban
  var DIS = { 120: 'seal', 121: 'darkness', 122: 'weakness', 123: 'stun', 124: 'curse', 125: 'poison', 126: 'slow', 132: 'confuse' };
  var MSG = { 120: '技能被封印，無法使用技能。', 121: '陷入黑暗狀態，命中率降低。', 122: '身體變得虛弱，無法跳躍。', 123: '陷入昏迷狀態，無法移動。', 124: '受到詛咒，獲得的經驗值會減少。', 125: '中毒了，HP 會慢慢減少。' };   // 原著聊天訊息
  var BUF = { 100: 'pad', 110: 'pad', 101: 'mad', 111: 'mad', 102: 'pdd', 103: 'mdd', 112: 'pdd', 113: 'mdd', 140: 'pimm', 141: 'mimm' };
  function G() { return MW.G; } function NET() { return MW.NET; }
  function now() { return Date.now(); }
  function keyOf(id) { if (MW.MOBS['m' + id]) return 'm' + id; for (var k in MW.MOBS) if (MW.MOBS[k].id === +id) return k; return 'm' + id; }   // 原著怪物編號 → 遊戲裡的怪物鍵（早期導入的怪物用舊鍵名，例如綠水靈）
  function idOf(m) { var D = MW.MOBS[m.type]; return D && D.id; }
  function list(m) { return SK[String(idOf(m))] || null; }
  function box(m, k) { if (!k.lt || !k.rb) return null; var f = m.dir > 0, x = m.x, y = m.y, l = k.lt[0], r = k.rb[0]; if (f) { var t = l; l = -r; r = -t; } return { l: x + l, r: x + r, t: y + k.lt[1], b: y + k.rb[1] }; }
  function inBox(B, x, y) { return B && x + 22 > B.l && x - 22 < B.r && y > B.t && y - 65 < B.b; }
  // ---------- 角色身上的狀態（存在 me.st，解藥會刪掉；時間用真實時間） ----------
  function st() { var me = G().me; if (!me) return {}; if (!me.st || typeof me.st !== 'object') me.st = {}; return me.st; }
  function has(n) { var s = st(), d = s[n]; if (!d) return null; if (!d.until || d.until <= now()) { delete s[n]; return null; } return d; }
  function give(k) { var n = DIS[k.s]; if (!n) return; var s = st(), cnt = 0; Object.keys(DIS).forEach(function (i) { if (has(DIS[i])) cnt++; }); if (has(n) || cnt >= 2) return;
    s[n] = { until: now() + (k.time || 0) * 1000, x: k.x || 0, k: k.s + '_' + k.l }; if (MSG[k.s]) G().sys(MSG[k.s]); K.sendDis(); if (k.s === 123 && G().pl.rope) G().pl.rope = null; }
  // 電腦隊員（同原著：範圍內的人都會中；存在電腦隊員自己的 me.st，跟玩家一樣用真實時間）
  function giveTo(me, k) { var n = DIS[k.s]; if (!n || !me) return; if (!me.st || typeof me.st !== 'object') me.st = {}; var s = me.st, t = now(), on = function (x) { return s[x] && s[x].until > t; }, cnt = 0;
    Object.keys(DIS).forEach(function (i) { if (on(DIS[i])) cnt++; }); if (on(n) || cnt >= 2) return; s[n] = { until: t + (k.time || 0) * 1000, x: k.x || 0, k: k.s + '_' + k.l }; }
  var K = MW.MOBSK = { data: SK, act: ACT, key: keyOf, has: has, give: give, giveTo: giveTo, mist: [], art: mobArt, load: loadOnce };
  // ---------- 放技能（auth） ----------
  function canUse(m, k) { var D = MW.MOBS[m.type], cd = (m.skCd || {})[k.s + '_' + k.l]; if (cd && cd > G().t) return false; if ((k.mpCon || 0) > (m.mp == null ? D.mp || 0 : m.mp)) return false; if ((m.hp / (m.hpMax || D.hp)) * 100 > (k.hp || 100)) return false; if (k.s === 200) { var g = G(), al = Object.keys(g.mobs).filter(function (i) { var o = g.mobs[i]; return !o.dead && o.calledBy === m.id; }).length; if (al >= (k.limit || 0)) return false; } return true; }
  function tick() { var g = G(); if (g && g.mobs) need(); if (!g || !g.auth || !g.mobs || !g.me) return;
    var mpT = g.t - (K.mpT || 0) >= 10; if (mpT) K.mpT = g.t;
    Object.keys(g.mobs).forEach(function (id) { var m = g.mobs[id], L = list(m); if (!L || m.dead) return; var D = MW.MOBS[m.type]; if (m.mp == null) m.mp = D.mp || 0; if (mpT) m.mp = Math.min(D.mp || 0, m.mp + (D.lv || 0));
      if (!(m.aggro && m.aggroT > g.t) || m.atk || m.sealT > g.t || m.doomT > g.t) return;   /* 封印術（mw-job3.js）：期間不能放技能 */ var k = L[Math.floor(Math.random() * L.length)]; if (!canUse(m, k)) return;
      m.mp -= k.mpCon || 0; (m.skCd = m.skCd || {})[k.s + '_' + k.l] = g.t + (k.interval || 0);
      var msg = { m: g.mapId, id: m.id, i: L.indexOf(k), x: Math.round(m.x), y: Math.round(m.y), f: m.dir }; run(msg); NET().send('mk', msg); }); }
  // ---------- 技能效果（每個人都跑） ----------
  function run(d) { var g = G(); if (!g || d.m !== g.mapId) return; var m = g.mobs[d.id]; if (!m || m.dead) return; var L = list(m), k = L && L[d.i]; if (!k) return;
    var pos = { x: d.x, y: d.y, dir: d.f }, B = box(pos, k), P = g.pl; FXS.cast(m, k);
    if (k.s === 200) { summon(m, k); return; }
    if (k.s === 114) { Object.keys(g.mobs).forEach(function (i) { var o = g.mobs[i]; if (!o.dead && B && o.x >= B.l && o.x <= B.r && o.y >= B.t && o.y <= B.b) { var mx = o.hpMax || (MW.MOBS[o.type] || {}).hp || o.hp; o.hp = Math.min(mx, o.hp + (k.x || 0)); } }); return; }   // 114 範圍內的怪物回復 x HP
    if (k.s === 127) { var dsp = function (me) { if (me) me.buffs = []; }; if (MW.BOT && MW.BOT.list) MW.BOT.list.forEach(function (b) { if (!b.dead && b.me && (!b.m || b.m === g.mapId) && inBox(B, b.x, b.y)) dsp(b.me); }); if (!P.dead && inBox(B, P.x, P.y)) { dsp(g.me); g.sys('身上的技能效果被解除了。'); } return; }   // 127 解除範圍內的人身上的技能效果
    if (BUF[k.s]) { var tg = (k.s >= 110 && k.s <= 113) ? Object.keys(g.mobs).map(function (i) { return g.mobs[i]; }).filter(function (o) { return !o.dead && B && o.x >= B.l && o.x <= B.r && o.y >= B.t && o.y <= B.b; }) : [m];
      tg.forEach(function (o) { (o.mbuf = o.mbuf || {})[BUF[k.s]] = { x: k.x, until: g.t + (k.time || 0) }; }); return; }
    if (k.s === 131) { K.mist.push({ m: g.mapId, mob: m, B: B, until: g.t + (k.time || 0), x: k.x, next: g.t + 1 }); return; }
    if (DIS[k.s] && !g.map.safe && MW.BOT && MW.BOT.list) MW.BOT.list.forEach(function (b) { if (!b.dead && b.me && (!b.m || b.m === g.mapId) && inBox(B, b.x, b.y)) giveTo(b.me, k); });
    if (P.dead || g.map.safe || !inBox(B, P.x, P.y)) return;
    if (k.s === 129) { var bn = BAN[idOf(m)]; if (bn) { g.sys(bn.msg); g.enterMap(bn.map); } return; }
    give(k); }
  // ---------- 接到遊戲裡 ----------
  var h = setInterval(function () { var g = G(), N = NET(); if (!g || !g.hurt || !g.dmgLine || !g.useSkill || !g.gainExp || !g.speedK || !N || !N.on) return; clearInterval(h);
    N.on('mk', function (d) { run(d); });
    var hurt0 = g.hurt; g.hurt = function (atk, fx, magic, mob) { var b = mob && mob.mbuf && mob.mbuf[magic ? 'mad' : 'pad']; if (b && b.until > g.t) atk = atk * b.x / 100; return hurt0.call(this, atk, fx, magic, mob); };   // 攻擊提升
    var dl0 = g.dmgLine; g.dmgLine = function (m, S) { var r = dl0.apply(this, arguments), b = m && m.mbuf && m.mbuf[S && S.magic ? 'mdd' : 'pdd']; if (b && b.until > g.t && r) r.v = Math.max(1, Math.trunc(r.v * b.x / 100)); var im = m && m.mbuf && m.mbuf[S && S.magic ? 'mimm' : 'pimm']; if (im && im.until > g.t && r && r.v > 0) r.v = 1; return r; };   // 140／141 物理／魔法無效：只打得出 1   // 防禦提升：受到的傷害變成 x%
    var us0 = g.useSkill; g.useSkill = function () { if (has('seal') || has('stun')) return; return us0.apply(this, arguments); };
    var ex0 = g.gainExp; g.gainExp = function (e, fromMob) { if (fromMob && has('curse')) e = e / 2; return ex0.call(this, e, fromMob); };
    var sk0 = g.speedK; g.speedK = function () { var v = sk0.apply(this, arguments), s = has('slow'); return s ? Math.min(v, (s.x || 80) / 100) : v; };
    if (g.acc) { var ac0 = g.acc; g.acc = function () { var v = ac0.apply(this, arguments); return has('darkness') ? v * 0.5 : v; }; }
    var c2 = MW.ITEMS.c2050002; if (c2 && c2.cure && c2.cure.indexOf('slow') < 0) c2.cure.push('slow');   // 原著萬能療傷藥也解緩慢
    var c4 = MW.ITEMS.c2050004; if (c4 && c4.cure) ['stun', 'slow'].forEach(function (x) { if (c4.cure.indexOf(x) < 0) c4.cure.push(x); });
  }, 100);
  // 使用者要求：天空之城（艾德爾）、玩具城（米絲琪）的藥水商店加賣萬能藥水（原著 HeavenMS 商店價 400）
  var hShop = setInterval(function () { var S = MW.SHOPS; if (!S || !MW.ITEMS.c2050004) return; var n = 0;
    ['s2012005', 's2041006'].forEach(function (k) { var Sh = S[k]; if (!Sh || !Sh.items) return; n++; if (Sh.items.indexOf('c2050004') < 0) { var i = Sh.items.indexOf('c2050003'); if (i >= 0) Sh.items.splice(i + 1, 0, 'c2050004'); else { i = Sh.items.indexOf('c2030000'); Sh.items.splice(i >= 0 ? i : Sh.items.length, 0, 'c2050004'); } } (Sh.price = Sh.price || {}).c2050004 = 400; });
    if (n === 2 && (hShop.n = (hShop.n || 0) + 1) > 100) clearInterval(hShop); }, 200);
  // 輸入：昏迷不能動、不能攻擊；虛弱不能跳（mw-game.js updatePlayer 呼叫）
  K.inp = function (I) { if (has('stun')) { I.l = I.r = I.u = I.d = I.j = I.atk = false; I.q = []; } else if (has('weakness')) I.j = false; if (has('confuse')) { var a = I.l; I.l = I.r; I.r = a; a = I.u; I.u = I.d; I.d = a; } };   // 132 混亂：方向鍵左右、上下顛倒

  // ==================== 畫面（原著 Mob.wz skillN 動作、MobSkill.img effect／affected／tile） ====================
  var ACT = {"3000001":{"110_1":[1,0],"123_1":[1,0]},"3000002":{"111_1":[1,0],"120_1":[1,0]},"3230300":{"120_1":[1,0],"124_1":[1,0]},"3230301":{"121_1":[1,0],"122_1":[1,0]},"3230305":{"100_1":[1,0]},"4090000":{"100_1":[1,0]},"4230103":{"100_1":[1,0]},"4230106":{"103_1":[1,0]},"5090000":{"129_5":[1,0]},"5120000":{"101_2":[1,0]},"5130101":{"100_1":[1,0],"102_1":[1,0]},"5130102":{"100_2":[1,0],"102_2":[1,0]},"5150000":{"100_1":[1,0],"102_1":[1,0]},"7130103":{"131_5":[1,900]},"8160000":{"123_1":[1,0]},"8170000":{"125_1":[1,0],"124_1":[2,0],"120_1":[3,0],"121_1":[4,0]},"9300010":{"200_28":[1,0]},"9300011":{"100_1":[1,0]},"9300012":{"200_29":[1,0],"200_30":[1,0],"200_31":[1,0],"120_1":[1,0],"121_1":[1,0]},"9300039":{"200_49":[1,0],"200_50":[1,0],"200_51":[1,0],"126_5":[2,0],"120_9":[3,0],"121_5":[3,0]},"9300045":{"101_1":[1,0],"103_1":[1,0]},"9300047":{"101_2":[1,0],"103_2":[1,0]},"9300054":{"101_1":[1,0],"103_1":[1,0]},"9300056":{"101_2":[1,0],"103_2":[1,0]}};   // Mob.wz info/skill：[動作編號, effectAfter 毫秒]
  var FXD = null, MA = {}, IMC = {}, FL = [];
  window.MW_MSKA_ADD = function (id, o) { MA[id] = o; };
  function im(pool, i) { var k = pool.k + ':' + i, m = IMC[k]; if (!m) { m = IMC[k] = new Image(); m.src = pool.I[i]; } return m.complete && m.naturalWidth ? m : null; }
  function dur(fr) { var t = 0; (fr || []).forEach(function (f) { t += f[3]; }); return t; }
  function frameAt(fr, ms, loop) { if (!fr || !fr.length) return null; var tot = dur(fr); if (loop) ms = ms % tot; else if (ms >= tot) return null; for (var i = 0; i < fr.length; i++) { if (ms < fr[i][3]) { var k = ms / fr[i][3]; return { f: fr[i], al: Math.max(0, Math.min(1, (fr[i][4] + (fr[i][5] - fr[i][4]) * k) / 255)) }; } ms -= fr[i][3]; } return null; }
  function drawFr(c, pool, F, x, y, flip) { var m = im(pool, F.f[0]); if (!m) return; c.save(); c.globalAlpha *= F.al; c.translate(Math.round(x), Math.round(y)); if (flip) c.scale(-1, 1); c.drawImage(m, -F.f[1], -F.f[2]); c.restore(); }
  function need() { var g = G(); if (!g || !g.mobs) return; var any = false;
    Object.keys(g.mobs).forEach(function (i) { var m = g.mobs[i], id = idOf(m), L = SK[String(id)]; if (!L || m.dead) return; any = true; if (!MA[id]) loadOnce('mw-mska-' + id + '.js?v=1');
      L.forEach(function (k) { if (k.s === 200) { loadOnce('mw-ms-snd3s.js?v=1'); k.summ.forEach(function (sid) { mobArt(sid); if (!MW.MOBATK || !MW.MOBATK.has || MW.MOBATK.has[sid]) loadOnce('mw-moba-' + sid + '.js?v=1'); });   /* 沒有攻擊動作的怪不用下載 */ } }); });
    if (any) loadOnce('mw-ms-msksnd.js?v=3');
    if (any && !FXD) loadOnce('mw-ms-mskfx.js?v=3').then(function () { if (window.MW_MSKFX) { FXD = window.MW_MSKFX; FXD.k = 'S'; } }); }
  var FXS = { cast: function (m, k) { var g = G(), id = idOf(m), key = k.s + '_' + k.l, a = (ACT[id] || {})[key] || [1, 0], P = MA[id], fr = P && P.A && P.A[a[0]];
      if (fr) { P.k = P.k || 'A' + id; m.skA = { fr: fr, pool: P, t0: g.t, end: g.t + dur(fr) / 1000 }; m.atk = { a: { fr: [] }, t0: g.t, end: m.skA.end, sk: 1 }; m.st = 'stand'; }
      var SN = MW.SND, se = window.MW_MSKSND && window.MW_MSKSND[id], P0 = g.pl; if (se && se['Skill' + a[0]] && Math.abs(P0.x - m.x) < 900 && Math.abs(P0.y - m.y) < 700) SN.play(se['Skill' + a[0]]);   // 原著放技能的聲音（Sound.wz Mob.img Skill1～4）
      var E = FXD && FXD.S[key]; if (E && E.effect) FL.push({ fr: E.effect, t0: g.t + a[1] / 1000, mob: m, flip: m.dir > 0 }); } };
  // 其他玩家身上的狀態（原著：緩慢以外都會讓別人看到）
  var lastDis = '';
  K.sendDis = function () { var N = NET(), g = G(); if (!N || !g || !g.me) return; var L = []; Object.keys(st()).forEach(function (n) { var d = has(n); if (d && d.k && n !== 'slow') L.push(d.k); }); var j = L.join(','); if (j === lastDis && !K._force) return; lastDis = j; K._force = 0; N.send('ds', { m: g.mapId, L: L }); };
  setInterval(function () { K._force = !!lastDis; K.sendDis(); need(); }, 3000);
  var h3 = setInterval(function () { var g = G(), N = NET(), X = MW.MOBATK; if (!g || !N || !N.on || !X || !X.draw || !X.fx) return; clearInterval(h3);
    N.on('ds', function (d, from) { var o = g.others[from]; if (o && d.m === g.mapId) { o.mdis = d.L || []; o.mdisT = g.t; } });
    var d0 = X.draw; X.draw = function (c, m, x, y, face) { var A = m.skA; if (A && !m.dead && g.t < A.end) { var F = frameAt(A.fr, (g.t - A.t0) * 1000, false); if (F && im(A.pool, F.f[0])) { var al = c.globalAlpha; c.globalAlpha = 1; drawFr(c, A.pool, F, x, y, face < 0); c.globalAlpha = al; return true; } } else if (A) m.skA = null; return d0.apply(this, arguments); };
    var f0 = X.fx; X.fx = function (c) { f0.apply(this, arguments); if (!FXD) return; c.save(); c.globalAlpha = 1;
      K.mist.forEach(function (s) { var E = FXD.S['131_5'], T = E && E.tile; if (!T || !T.length || s.m !== g.mapId) return; var B = s.B, i = 0; for (var x = B.l; x < B.r; x += 60) for (var y = B.t; y < B.b; y += 40) { var fr = T[(i++) % T.length], F = frameAt(fr, (g.t - s.until + 100) * 1000 + i * 137, true); if (F) drawFr(c, FXD, F, x + 30, y + 20, false); } });
      FL = FL.filter(function (e) { if (g.t < e.t0) return true; var F = frameAt(e.fr, (g.t - e.t0) * 1000, false); if (!F || !g.mobs[e.mob.id]) return false; drawFr(c, FXD, F, e.mob.x, e.mob.y + (e.mob.yo || 0), e.flip); return true; });
      function aff(key, x, y, t0) { var E = FXD.S[key]; if (!E || !E.affected) return; var F = frameAt(E.affected, (g.t - t0) * 1000, true); if (F) drawFr(c, FXD, F, x, E.affectedPos === 1 ? y - 65 : y, false); }
      var P = g.pl; if (!P.dead) Object.keys(st()).forEach(function (n) { var d = has(n); if (d && d.k) aff(d.k, P.x, P.y, 0); });
      Object.keys(g.others).forEach(function (i) { var o = g.others[i]; if (o.mdis && g.t - (o.mdisT || 0) < 10) o.mdis.forEach(function (k) { aff(k, o.x, o.y, 0); }); });
      c.restore(); };
  }, 100);
  setInterval(tick, 1000);
  // 中毒每秒扣 x；毒霧每秒判定一次
  setInterval(function () { var g = G(); if (!g || !g.me || !g.pl) return; var P = g.pl, me = g.me, p = has('poison');
    if (p && !P.dead && me.hp > 1) { var v = Math.min(me.hp - 1, p.x || 1); me.hp -= v; g.dmgText(P.x, P.y - 80, v, 'hurt', 0); }
    K.mist = K.mist.filter(function (s) { if (s.m !== g.mapId || s.until <= g.t) return false; if (!P.dead && !(P.inv > 0) && !g.map.safe && inBox(s.B, P.x, P.y)) g.hurt(s.x, s.mob.x, 1, s.mob); return true; }); }, 1000);
})();
