// 怪物技能（照原著：Mob.wz info/skill＋Skill.wz MobSkill.img 數值；用法照 HeavenMS MoveLifeHandler／MobSkill／MapleCharacter.giveDebuff）
//   ‧被惹到（仇恨中）的怪物，每次決定時從自己的技能隨機挑一個：沒在冷卻（interval 秒）、怪物 HP% ≤ 技能 hp、MP ≥ mpCon 才放
//   ‧怪物 MP 每 10 秒回復「怪物等級」點（HeavenMS mobMpRecovery）
//   ‧100～103 自己的物攻／魔攻／物防／魔防提升；110、111 範圍內的怪物都提升（x%，time 秒）
//   ‧120 封印（不能用技能）121 黑暗（命中降低）122 虛弱（不能跳）123 昏迷（不能動、不能攻擊）124 詛咒（經驗值減半）
//     125 中毒（每秒扣 x HP，不會扣到 0）126 緩慢（速度最多 x%）：範圍內的人都中；同一種不重複，同時最多 2 種
//   ‧129 放逐：範圍內的人送到 Mob.wz banMap；131 毒霧：範圍內放一片霧，time 秒，站在裡面會受傷
//   ‧200 召喚：召喚的怪物遊戲裡沒有資料，先不做
//   ‧負責怪物的人（auth）決定並廣播 'mk'，每個人自己判定有沒有被打到（同 mw-mobatk.js）
(function () {
  var SK = {"3000001":[{"s":110,"l":1,"x":115,"mpCon":5,"interval":10,"time":30,"lt":[-300,-200],"rb":[300,200]},{"s":123,"l":1,"mpCon":5,"interval":10,"time":5,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"3000002":[{"s":111,"l":1,"x":115,"mpCon":5,"interval":10,"time":30,"lt":[-300,-200],"rb":[300,200]},{"s":120,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"3230300":[{"s":120,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":124,"l":1,"mpCon":5,"interval":10,"time":60,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"3230301":[{"s":121,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":122,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"3230305":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30}],"4090000":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30}],"4230103":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30}],"4230106":[{"s":103,"l":1,"x":85,"mpCon":5,"interval":40,"time":30}],"5090000":[{"s":129,"l":5,"interval":3,"time":1,"prop":100,"lt":[-200,-150],"rb":[200,50],"count":5}],"5120000":[{"s":101,"l":2,"x":130,"mpCon":5,"interval":40,"time":30}],"5130101":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30},{"s":102,"l":1,"x":85,"mpCon":5,"interval":40,"time":30}],"5130102":[{"s":100,"l":2,"x":130,"mpCon":5,"interval":40,"time":30},{"s":102,"l":2,"x":60,"mpCon":5,"interval":40,"time":30}],"5150000":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30},{"s":102,"l":1,"x":85,"mpCon":5,"interval":40,"time":30}],"7130103":[{"s":131,"l":5,"x":200,"mpCon":5,"interval":15,"time":15,"prop":70,"lt":[-135,-80],"rb":[135,40]}],"8160000":[{"s":123,"l":1,"mpCon":5,"interval":10,"time":5,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"8170000":[{"s":125,"l":1,"x":15,"mpCon":5,"interval":10,"time":60,"prop":50,"lt":[-150,-90],"rb":[0,0]},{"s":124,"l":1,"mpCon":5,"interval":10,"time":60,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":120,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":121,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"9300011":[{"s":100,"l":1,"x":115,"mpCon":5,"interval":40,"time":30}],"9300012":[{"s":120,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":121,"l":1,"mpCon":5,"interval":10,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"9300039":[{"s":126,"l":5,"x":80,"mpCon":5,"interval":50,"time":15,"prop":100,"lt":[-300,-120],"rb":[300,120]},{"s":120,"l":9,"mpCon":5,"interval":50,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]},{"s":121,"l":5,"mpCon":5,"interval":25,"time":30,"prop":50,"lt":[-300,-120],"rb":[300,120]}],"9300045":[{"s":101,"l":1,"x":115,"mpCon":5,"interval":35,"time":30},{"s":103,"l":1,"x":85,"mpCon":5,"interval":40,"time":30}],"9300047":[{"s":101,"l":2,"x":130,"mpCon":5,"interval":40,"time":30},{"s":103,"l":2,"x":60,"mpCon":5,"interval":40,"time":30}]};
  var BAN = { 5090000: { map: '103000100', msg: '五芒星在影子中搖晃，你被帶到了地鐵售票處。' } };   // Mob.wz info/ban
  var DIS = { 120: 'seal', 121: 'darkness', 122: 'weakness', 123: 'stun', 124: 'curse', 125: 'poison', 126: 'slow' };
  var MSG = { 120: '技能被封印，無法使用技能。', 121: '陷入黑暗狀態，命中率降低。', 122: '身體變得虛弱，無法跳躍。', 123: '陷入昏迷狀態，無法移動。', 124: '受到詛咒，獲得的經驗值會減少。', 125: '中毒了，HP 會慢慢減少。' };   // 原著聊天訊息
  var BUF = { 100: 'pad', 110: 'pad', 101: 'mad', 111: 'mad', 102: 'pdd', 103: 'mdd' };
  function G() { return MW.G; } function NET() { return MW.NET; }
  function now() { return Date.now(); }
  function idOf(m) { var D = MW.MOBS[m.type]; return D && D.id; }
  function list(m) { return SK[String(idOf(m))] || null; }
  function box(m, k) { if (!k.lt || !k.rb) return null; var f = m.dir > 0, x = m.x, y = m.y, l = k.lt[0], r = k.rb[0]; if (f) { var t = l; l = -r; r = -t; } return { l: x + l, r: x + r, t: y + k.lt[1], b: y + k.rb[1] }; }
  function inBox(B, x, y) { return B && x + 22 > B.l && x - 22 < B.r && y > B.t && y - 65 < B.b; }
  // ---------- 角色身上的狀態（存在 me.st，解藥會刪掉；時間用真實時間） ----------
  function st() { var me = G().me; if (!me) return {}; if (!me.st || typeof me.st !== 'object') me.st = {}; return me.st; }
  function has(n) { var s = st(), d = s[n]; if (!d) return null; if (!d.until || d.until <= now()) { delete s[n]; return null; } return d; }
  function give(k) { var n = DIS[k.s]; if (!n) return; var s = st(), cnt = 0; Object.keys(DIS).forEach(function (i) { if (has(DIS[i])) cnt++; }); if (has(n) || cnt >= 2) return;
    s[n] = { until: now() + (k.time || 0) * 1000, x: k.x || 0 }; if (MSG[k.s]) G().sys(MSG[k.s]); if (k.s === 123 && G().pl.rope) G().pl.rope = null; }
  var K = MW.MOBSK = { data: SK, has: has, give: give, mist: [] };
  // ---------- 放技能（auth） ----------
  function canUse(m, k) { var D = MW.MOBS[m.type], cd = (m.skCd || {})[k.s + '_' + k.l]; if (cd && cd > G().t) return false; if ((k.mpCon || 0) > (m.mp == null ? D.mp || 0 : m.mp)) return false; if ((m.hp / (m.hpMax || D.hp)) * 100 > (k.hp || 100)) return false; return true; }
  function tick() { var g = G(); if (!g || !g.auth || !g.mobs || !g.me) return;
    var mpT = g.t - (K.mpT || 0) >= 10; if (mpT) K.mpT = g.t;
    Object.keys(g.mobs).forEach(function (id) { var m = g.mobs[id], L = list(m); if (!L || m.dead) return; var D = MW.MOBS[m.type]; if (m.mp == null) m.mp = D.mp || 0; if (mpT) m.mp = Math.min(D.mp || 0, m.mp + (D.lv || 0));
      if (!(m.aggro && m.aggroT > g.t) || m.atk) return; var k = L[Math.floor(Math.random() * L.length)]; if (!canUse(m, k)) return;
      m.mp -= k.mpCon || 0; (m.skCd = m.skCd || {})[k.s + '_' + k.l] = g.t + (k.interval || 0);
      var msg = { m: g.mapId, id: m.id, i: L.indexOf(k), x: Math.round(m.x), y: Math.round(m.y), f: m.dir }; run(msg); NET().send('mk', msg); }); }
  // ---------- 技能效果（每個人都跑） ----------
  function run(d) { var g = G(); if (!g || d.m !== g.mapId) return; var m = g.mobs[d.id]; if (!m || m.dead) return; var L = list(m), k = L && L[d.i]; if (!k) return;
    var pos = { x: d.x, y: d.y, dir: d.f }, B = box(pos, k), P = g.pl;
    if (BUF[k.s]) { var tg = (k.s === 110 || k.s === 111) ? Object.keys(g.mobs).map(function (i) { return g.mobs[i]; }).filter(function (o) { return !o.dead && B && o.x >= B.l && o.x <= B.r && o.y >= B.t && o.y <= B.b; }) : [m];
      tg.forEach(function (o) { (o.mbuf = o.mbuf || {})[BUF[k.s]] = { x: k.x, until: g.t + (k.time || 0) }; }); return; }
    if (k.s === 131) { K.mist.push({ m: g.mapId, mob: m, B: B, until: g.t + (k.time || 0), x: k.x, next: g.t + 1 }); return; }
    if (P.dead || g.map.safe || !inBox(B, P.x, P.y)) return;
    if (k.s === 129) { var bn = BAN[idOf(m)]; if (bn) { g.sys(bn.msg); g.enterMap(bn.map); } return; }
    give(k); }
  // ---------- 接到遊戲裡 ----------
  var h = setInterval(function () { var g = G(), N = NET(); if (!g || !g.hurt || !g.dmgLine || !g.useSkill || !g.gainExp || !g.speedK || !N || !N.on) return; clearInterval(h);
    N.on('mk', function (d) { run(d); });
    var hurt0 = g.hurt; g.hurt = function (atk, fx, magic, mob) { var b = mob && mob.mbuf && mob.mbuf[magic ? 'mad' : 'pad']; if (b && b.until > g.t) atk = atk * b.x / 100; return hurt0.call(this, atk, fx, magic, mob); };   // 攻擊提升
    var dl0 = g.dmgLine; g.dmgLine = function (m, S) { var r = dl0.apply(this, arguments), b = m && m.mbuf && m.mbuf[S && S.magic ? 'mdd' : 'pdd']; if (b && b.until > g.t && r) r.v = Math.max(1, Math.trunc(r.v * b.x / 100)); return r; };   // 防禦提升：受到的傷害變成 x%
    var us0 = g.useSkill; g.useSkill = function () { if (has('seal') || has('stun')) return; return us0.apply(this, arguments); };
    var ex0 = g.gainExp; g.gainExp = function (e, fromMob) { if (fromMob && has('curse')) e = e / 2; return ex0.call(this, e, fromMob); };
    var sk0 = g.speedK; g.speedK = function () { var v = sk0.apply(this, arguments), s = has('slow'); return s ? Math.min(v, (s.x || 80) / 100) : v; };
    if (g.acc) { var ac0 = g.acc; g.acc = function () { var v = ac0.apply(this, arguments); return has('darkness') ? v * 0.5 : v; }; }
    var c2 = MW.ITEMS.c2050002; if (c2 && c2.cure && c2.cure.indexOf('slow') < 0) c2.cure.push('slow');   // 原著萬能療傷藥也解緩慢
    var c4 = MW.ITEMS.c2050004; if (c4 && c4.cure) ['stun', 'slow'].forEach(function (x) { if (c4.cure.indexOf(x) < 0) c4.cure.push(x); });
  }, 100);
  // 輸入：昏迷不能動、不能攻擊；虛弱不能跳（mw-game.js updatePlayer 呼叫）
  K.inp = function (I) { if (has('stun')) { I.l = I.r = I.u = I.d = I.j = I.atk = false; I.q = []; } else if (has('weakness')) I.j = false; };
  setInterval(tick, 1000);
  // 中毒每秒扣 x；毒霧每秒判定一次
  setInterval(function () { var g = G(); if (!g || !g.me || !g.pl) return; var P = g.pl, me = g.me, p = has('poison');
    if (p && !P.dead && me.hp > 1) { var v = Math.min(me.hp - 1, p.x || 1); me.hp -= v; g.dmgText(P.x, P.y - 80, v, 'hurt', 0); }
    K.mist = K.mist.filter(function (s) { if (s.m !== g.mapId || s.until <= g.t) return false; if (!P.dead && !(P.inv > 0) && !g.map.safe && inBox(s.B, P.x, P.y)) g.hurt(s.x, s.mob.x, 1, s.mob); return true; }); }, 1000);
})();
