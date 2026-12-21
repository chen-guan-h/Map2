// ==========================================================================
// 組隊任務電腦隊員（假人）
//   隊長在「組隊」視窗加入，職業由隊長選；等級 21（原著墮落城市組隊任務的最低等級），能力照職業固定
//   運算都在隊長的手機：移動、打怪、被怪打、喝藥、撿通行券；位置每秒約 8 次同步給同房間的人
//   預設「自主」：自己判斷要做什麼（第 1 關打鱷魚收通行券換通行證、第 2～4 關去站繩子／平台／木桶、第 5 關打頭目）
//   指令：自主、待命、自主打怪、跟隨護駕、站到第幾個繩子／平台／木桶、丟出通行證；隊伍裡任何人都能接手控制（用自己的方向鍵、攻擊鍵）
//   電腦隊員不拿經驗、不拿道具、不存檔；它打倒的怪，經驗不分給它，也不會減少真人分到的經驗
// ==========================================================================
(function () {
  var MW = window.MW, B = MW.BOT = { list: [], inp: {}, myCtrl: null };
  function G() { return MW.G; } function NET() { return MW.NET; } function Q() { return MW.QUEST; }
  function me() { return NET().me || 'me'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var LV = 21, WALK = 125, JUMP = 555, GRAV = 2000, MAXFALL = 670, CLIMB = 110;
  // 21 級各職業（一轉後照主屬性配點、拿該職業 10 等武器的大約數值）
  var JOB = { sword: { hp: 950, def: 45, atk: [95, 190], rng: 80, cd: 0.8, anim: 'slash', fx: 'slash', wp: 'e1302007' },
    arcane: { hp: 420, def: 20, atk: [110, 200], rng: 300, cd: 0.9, anim: 'cast', fx: 'bolt', wp: 'e1382000' },
    ranger: { hp: 560, def: 30, atk: [90, 175], rng: 380, cd: 0.7, anim: 'shoot', fx: 'arrow', wp: 'e1452002' },
    shade: { hp: 560, def: 30, atk: [85, 170], rng: 320, cd: 0.6, anim: 'throw', fx: 'star', wp: 'e1472000' },
    brawler: { hp: 760, def: 40, atk: [95, 185], rng: 75, cd: 0.7, anim: 'punch', fx: 'slash', wp: 'e1482000' } };
  var MODE = { auto: '自主', wait: '待命', hunt: '自主打怪', follow: '跟隨護駕', spot: '站位', gather: '集合' };
  var seq = 0;
  function isLdr() { var p = Q().party; return !p || p.ldr === me(); }
  function bots() { return B.list; }
  function find(id) { return B.list.filter(function (b) { return b.id === id; })[0]; }
  // 外觀：原著紙娃娃的基本髮型、臉型、衣服隨機搭配
  function randLook(g, j) {
    var I = (window.MW_MS || {}).idx || {}, L = MW.AV.defLook(g);
    function pick(cat) { var ks = Object.keys(I).filter(function (k) { var e = I[k]; return e[0] === cat && e[3] === 'core' && (e[2] === g || e[2] === 'u'); }); return ks.length ? ks[Math.floor(Math.random() * ks.length)] : null; }
    ['hair', 'face'].forEach(function (c) { var v = pick(c); if (v) L[c] = v; });
    L.skin = Math.floor(Math.random() * 3); var F = j && MW.BOTB.pickLook && MW.BOTB.pickLook(j, bots().filter(function (x) { return (x.j2 || x.job) === j; }).map(function (x) { return x.look; })); if (F) { L.hair = F[0]; L.face = F[1]; L.skin = F[2]; } return L;   // 使用者要求：照職業村莊風格搭配、同職業不重複
  }
  function sendRos() { var p = Q().party; if (!p) return; p.mem.forEach(function (m) { if (m[0] !== me() && !/^bot:/.test(m[0])) NET().send('pt', { k: 'ros', p: p }, m[0]); }); }
  B.add = function (job, sv) {   // sv：重登後恢復的電腦隊員（同一個 id、名字、外觀）
    if (!isLdr()) { G().sys('只有隊長可以加入電腦隊員'); return; }
    if (!Q().party) Q().create();
    var p = Q().party; if (p && p.mem.length >= 30 && !sv) { G().sys('隊伍最多 30 人（含電腦隊員）'); return; }   // 使用者要求：隊伍上限 30 人（含電腦隊員）
    var J = MW.JOBS[job], base = MW.BOTB.base(job); if (!J || (!sv && MW.BOTB.jobs(lvNow()).indexOf(job) < 0)) { G().sys('現在還不能選這個職業'); return; }
    var g = MW.BOTB.gender(job), n = bots().filter(function (b) { return (b.j2 || b.job) === job; }).length + 1;   // 使用者要求：一轉法師女、其他男；二轉僧侶、刺客、狂戰士、打手女，其他男
    var P = G().pl, b = { id: sv ? sv.id : 'bot:' + String(me()).slice(0, 6) + ':' + (++seq), n: sv ? sv.n : '電腦' + J.n + n, job: base, j2: base !== job ? job : null, g: g, spd: 1, look: sv && sv.look ? sv.look : randLook(g, job), x: P.x - 30 * (bots().length + 1), y: P.y, vx: 0, vy: 0, seg: null, rope: null, face: 1, anim: 'stand',
      hp: 1, hm: 1, gear: (sv && sv.gear) || {}, bag: (sv && sv.bag) || [], mode: 'auto', cmd: null, ctrl: null, atkT: 0, act: null, actT: 0, inv: 0, cp: 0, pass: 0, need: 0, m: G().mapId, potT: 0, stuck: 0, goal: null };
    b.seg = G().groundBelow(b.x, b.y - 4); if (b.seg) b.y = b.seg.y;
    if (MW.J2 && MW.J2.load) { if (base === 'brawler') MW.J2.load('pirate'); if (b.j2) MW.J2.load(MW.J2.list[b.j2][3]); } scale(b); b.hp = b.hm; B.list.push(b); if (!p.mem.some(function (m) { return m[0] === b.id; })) p.mem.push([b.id, b.n]); sendRos(); G().sys(b.n + '（Lv.' + b.lv + '）' + (sv ? '回到了隊伍' : '加入了隊伍'), 'exp'); MW.UI.render();
  };
  B.rescale = function (b) { b.lv = -1; scale(b); };   // 換裝備後重算（mw-botgear.js）
  B.restore = function (x) { if (!x || find(x.id) || !MW.JOBS[x.j]) return; var m = /:(\d+)$/.exec(x.id); if (m) seq = Math.max(seq, +m[1]); B.add(x.j, x); };   // 使用者要求：重登後隊伍裡的電腦隊員維持同一批
  B.remove = function (id) { var b = find(id); if (!b) return; B.list = B.list.filter(function (x) { return x !== b; }); delete G().others[id]; var p = Q().party; if (p) { p.mem = p.mem.filter(function (m) { return m[0] !== id; }); sendRos(); } NET().send('pt', { k: 'bx', L: [id] }); G().sys(b.n + ' 離開了隊伍'); };
  // ---------- 指令 ----------
  function apply(id, c, i, from) {
    var b = find(id); if (!b) return;
    if (c === 'take') return;   /* 使用者要求取消玩家控制電腦隊員 */ if (c === 'take_') { if (b.ctrl && b.ctrl !== from) { msg(from, '已經有人在控制 ' + b.n); return; } b.ctrl = from; msg(from, '開始控制 ' + b.n + '（方向鍵、跳躍、攻擊都會讓它動；再按一次「交還」恢復電腦控制）'); if (from === me()) B.myCtrl = id; else NET().send('pt', { k: 'bk', b: id, on: 1 }, from); return; }
    if (c === 'rel') { if (b.ctrl === from || isLdr()) { if (b.ctrl && b.ctrl !== me()) NET().send('pt', { k: 'bk', b: id, on: 0 }, b.ctrl); if (b.ctrl === me()) B.myCtrl = null; b.ctrl = null; delete B.inp[id]; msg(from, b.n + ' 回到電腦控制（' + MODE[b.mode] + '）'); } return; }
    if (c === 'pass') { if (b.pass) givePass(b); else if (b.gave) msg(from, b.n + '：通行證已經交給隊長了'); else msg(from, b.n + '：我還沒有通行證（通行券 ' + b.cp + '/' + (b.need || '?') + '）'); return; }
    if (c === 'del') { if (from === me()) B.remove(id); return; }
    if (!MODE[c]) return;
    b.mode = c; b.cmd = c === 'spot' ? i : null; b.who = from; b.goal = null; b.stuck = 0;
    msg(from, b.n + '：' + (c === 'spot' ? '站到第 ' + (i + 1) + ' 個' + spotName() : MODE[c]));
  }
  function msg(to, t) { if (to === me()) G().sys(t, 'exp'); else NET().send('pt', { k: 'bm', t: t }, to); }
  B.cmd = function (id, c, i) { if (isLdr() && find(id)) apply(id, c, i, me()); else if (Q().party) NET().send('pt', { k: 'bc', b: id, c: c, i: i }, Q().party.ldr); if (c === 'rel' && B.myCtrl === id) B.myCtrl = null; MW.UI.render(); };
  // 全體指令：對所有電腦隊員下同一個指令（集合＝走到下指令的人旁邊待命；收集通行證＝回到自主，第 1 關自己打鱷魚收通行券）
  var ALL = [['gather', '全員集合'], ['pass', '全員交出通行證'], ['auto', '出發收集通行證／全員自主'], ['hunt', '全員自主打怪'], ['follow', '全員跟隨護駕'], ['wait', '全員待命']];
  B.cmdAll = function (c) { var p = Q().party; if (!p) return; p.mem.filter(function (m) { return /^bot:/.test(m[0]); }).forEach(function (m) { B.cmd(m[0], c); }); };
  function allHtml() { return botsShown().length ? '<div style="margin:6px 0"><small>全體指令：</small><br>' + ALL.map(function (x) { return '<button class="btn g" data-b="all" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' : ''; }
  function spotName() { var s = G().mapId; return s === 'pq2' ? '繩子' : s === 'pq3' ? '平台' : s === 'pq4' ? '木桶' : '位置'; }
  // 電腦隊員只在隊長的手機上：通行證直接交給隊長（放進隊長的道具欄）
  function givePass(b, n) { var pq = Q().pq(); if (!pq) return; n = n || b.pass || 1; b.pass = 0; if (G().mapId === 'pq1') b.gave = 1; var it = G().mkItem('o4001008'); if (!it) return; it.q = n; G().addItem(it); G().sys(b.n + ' 把通行證交給你' + (n > 1 ? '（' + n + ' 張）' : ''), 'exp'); }
  // ---------- 物理（和玩家一樣：走路、跳、爬繩、下跳、重力） ----------
  function step(b, I, dt) {
    var g = G();
    if (b.dead) { b.anim = 'dead'; return; }
    if (b.inv > 0) b.inv -= dt; if (b.actT > 0) { b.actT -= dt; if (b.actT <= 0) b.act = null; }
    if (b.rope) {
      var R = b.rope; b.vx = b.vy = 0; if (I.u) b.y -= CLIMB * dt; else if (I.d) b.y += CLIMB * dt; b.anim = 'climb'; b.cm = I.u || I.d;
      if (b.y <= R.y0) { var s = g.segAt(R.x, R.y0, 6); if (s) { b.y = s.y; b.seg = s; b.rope = null; } else b.y = R.y0; }
      if (b.y >= R.y1) { b.rope = null; var g2 = g.groundBelow(b.x, b.y - 2); if (g2 && Math.abs(g2.y - b.y) < 6) { b.y = g2.y; b.seg = g2; } }
      if (I.j && (I.l || I.r)) { b.rope = null; b.vy = -300; b.vx = (I.l ? -1 : 1) * 130; b.face = I.l ? -1 : 1; }
      return;
    }
    var onG = !!b.seg;
    if ((I.u || (I.d && onG)) && !b.act) for (var i = 0; i < g.ropes.length; i++) { var r = g.ropes[i]; if (b.wantRope && r !== b.wantRope) continue; if (Math.abs(b.x - r.x) < 16 && ((I.u && b.y > r.y0 + 4 && b.y <= r.y1 + 6) || (I.d && onG && Math.abs(b.y - r.y0) < 6))) { b.rope = r; b.x = r.x; b.seg = null; if (I.d) b.y = r.y0 + 6; else b.y = Math.min(b.y, r.y1 - 1); b.vx = b.vy = 0; b.anim = 'climb'; return; } }
    if (b.knock && (b.seg || b.rope) && b.vy >= 0) b.knock = 0;   // 已經站在地上（例如被傳回隊長旁邊）就不算被打飛
    var dir = b.knock ? 0 : (I.r ? 1 : 0) - (I.l ? 1 : 0); if (dir && !b.act) b.face = dir;
    if (onG) {
      if (b.act) b.vx = 0; else { var tv = dir * WALK * (b.spd || 1), ac = (tv === 0 ? 1000 : 1400) * dt; b.vx += Math.max(-ac, Math.min(ac, tv - b.vx)); }
      if (I.j && !b.jh && !b.act && !b.knock) { b.jh = 1; if (I.d && !b.seg.solid) { b.dropIg = b.seg; b.dropT = 0.35; b.seg = null; b.vy = 30; } else { b.vy = -JUMP; b.seg = null; } }
    } else if (dir) b.vx = Math.max(-WALK * (b.spd || 1), Math.min(WALK * (b.spd || 1), b.vx + dir * 110 * dt));
    if (!I.j) b.jh = 0;
    var py = b.y, px = b.x; b.x += b.vx * dt; b.x = Math.max(20, Math.min(g.map.w - 20, b.x)); var WD = MW.MSMAP.wallX && g.map && g.map.ms && MW.MSMAP.data[g.map.ms], wbx = WD && WD.wall ? MW.MSMAP.wallX(WD, px, py, b.x, b.y, b.seg) : null; if (wbx != null) { b.x = wbx; b.vx = 0; }   /* 原著的牆：電腦隊員也不能穿過（以前會從地圖邊緣跳進牆外的夾層出不來） */
    if (b.dropT > 0) { b.dropT -= dt; if (b.dropT <= 0) b.dropIg = null; }
    if (b.seg) { if (b.x < b.seg.x0 || b.x > b.seg.x1) { var nx = g.segAt(b.x, b.seg.y, 2); if (nx) b.seg = nx; else if (!g.groundBelow(b.x, b.seg.y - 60)) { b.x = px; b.vx = 0; } else { b.seg = null; b.vy = 0; } } else b.y = b.seg.y; }   // 下面什麼都沒有（地圖邊緣）就當成牆，不走出去
    if (!b.seg) {
      var vy0 = b.vy; b.vy = Math.min(MAXFALL, b.vy + GRAV * dt); b.y += (vy0 + b.vy) * 0.5 * dt;   /* 等加速度的精確積分：跳躍最高點照原著約 77 像素（原本的算法每格少算，只跳得到約 72，玩具城第 3 關 76 像素的台階跳不上去） */
      if (b.vy > 0) { g.segs.forEach(function (s) { if (s === b.dropIg) return; if (b.x >= s.x0 && b.x <= s.x1 && py <= s.y + 0.5 && b.y >= s.y && (!b.seg || s.y < b.seg.y)) b.seg = s; }); if (!b.seg) landLine(b, px, py); if (b.seg) { b.y = b.seg.y; b.vy = 0; b.knock = 0; } }
      if (b.y > g.map.h + 200) { var P0 = g.pl; put(b, P0.x - 30, P0.y); }   // 掉出地圖（例如被打飛到地圖外）：回到隊長旁邊
    }
    b.anim = b.act ? b.act : !b.seg ? 'jump' : Math.abs(b.vx) > 1 ? 'walk' : (g.t - (b.hitT || -99) < 4 ? 'alert' : 'stand');
    if (I.atk && !b.act && !b.knock) attack(b);
  }
  // 落地：用原著的踏板線段和這一格的移動路線求交點（斜坡被切成小台階，斜著落下時不會從縫穿過去；同玩家）
  function landLine(b, ox, oy) { var g = G(), D = g.map && g.map.ms && MW.MSMAP.data[g.map.ms]; if (!D) return; var best = null, by = 1e9;
    D.fh.forEach(function (f) { if (f[0] === f[2]) return; var a = f[0] < f[2] ? f : [f[2], f[3], f[0], f[1]]; if (b.x < a[0] - 0.5 || b.x > a[2] + 0.5) return;
      var yl = function (x) { x = Math.max(a[0], Math.min(a[2], x)); return a[1] + (a[3] - a[1]) * (x - a[0]) / (a[2] - a[0]); }, yn = yl(b.x); if (oy > yl(ox) + 0.5 || b.y < yn - 0.01 || yn >= by) return; best = a; by = yn; });
    if (!best) return; g.segs.forEach(function (s) { if (s === b.dropIg || b.x < s.x0 - 2 || b.x > s.x1 + 2 || Math.abs(s.y - by) > 3) return; if (!b.seg || Math.abs(s.y - by) < Math.abs(b.seg.y - by)) b.seg = s; }); }
  function put(b, x, y) { var g = G(), s = g.groundBelow(x, y - 4) || g.segAt(x, y, 6); if (!s || Math.abs(s.y - y) > 40) { x = g.pl.x; s = g.pl.seg || g.groundBelow(x, y - 4); }   // 旁邊沒有地面（例如地圖邊緣）：放在隊長腳下，不要掉到地圖外
    b.x = x; b.y = s ? s.y : y; b.seg = s; b.rope = null; b.vx = b.vy = 0; g.fxAdd('poof', b.x, b.y, 1, 0); }
  // ---------- 攻擊（傷害給負責怪物的人判定；經驗不算電腦隊員） ----------
  // 原著：電腦隊員照職業用一轉的主力攻擊技能（動作、施放特效、飛行物、打中特效都用原著的）
  var SKB = { sword: ['w_power', ['swingO1', 'swingO2', 'swingO3', 'stabO1', 'stabO2']], arcane: ['m_claw', ['swingO1', 'swingO3']], ranger: ['r_double', ['shoot1']], shade: ['t_lucky', ['swingO1', 'swingO2', 'swingO3']], brawler: ['p_flash', null] };
  function botAct(job) { var L = SKB[job][1]; if (!L) { var a = MW.J2 && MW.J2.origAct && MW.J2.origAct(5001001); return a ? 'raw:' + a : JOB[job].anim; } return 'raw:' + L[Math.floor(Math.random() * L.length)]; }
  function botFx(sk, fx, x, y, f, tx, hx, hy, n, hs) { var g = G(), X = MW.MSFX; if (/^p_/.test(sk) && MW.J2 && MW.J2.load) MW.J2.load('pirate'); if (/^k\d/.test(sk) && MW.J2 && MW.J2.load) MW.J2.load(MW.J2.bun(Math.floor(+sk.slice(1) / 10000)));
    if (X && X.add) X.add(sk, 'atk', x, y, f, 0, tx); if (fx === 'arrow' || fx === 'star') { g.fxAdd(fx, x, y, f, 0, tx); if ((n || 2) > 1) g.fxAdd(fx, x, y, f, 0.12, tx); }   // 二連箭、雙飛斬：兩發
    if (hx != null && X && X.hitFx) setTimeout(function () { X.hitFx(sk, hx, hy, f); }, 200); if (hs && X && X.hitFx) hs.forEach(function (h) { setTimeout(function () { X.hitFx(sk, h[0], h[1], f); }, 200); }); }   // 原著：範圍技能每隻打中的怪身上都有打擊特效
  // 傷害照原著公式（電腦隊員的能力值、裝備、技能等級；mw-botbuild.js）
  function attack(b) {
    var g = G(); if (b.atkT > g.t || b.rope || dis(b, 'stun')) return; var seal = dis(b, 'seal'), BA = seal ? basicA(b) : null, rg = BA ? BA.rng : b.rng || 80, m0 = mobsHere().filter(function (m) { var dx = (m.x - b.x) * b.face, dy = Math.abs((m.y - m.h * 0.5) - (b.y - 35)); return dx > -20 && dx < rg && dy < 70 + m.h * 0.4; }).sort(function (a, c) { return Math.abs(a.x - b.x) - Math.abs(c.x - b.x); })[0];
    var A = BA || MW.BOTB.atk(b, m0, function (r2) { return mobsHere().filter(function (m) { var dx = (m.x - b.x) * b.face, dy = Math.abs((m.y - m.h * 0.5) - (b.y - 35)); return dx > -20 && dx < r2 && dy < 70 + m.h * 0.4; }).length; }); if (!A) return;   /* 使用者要求：看射程內有幾隻怪挑技能，怪多時用範圍技能 */   // 中封印：同原著只能用普通攻擊   // 照面前的怪挑技能（屬性弱點）
    b.atkT = g.t + ((A.S ? A.S.delay : A.delay) || JOB[b.job].cd) * (MW.BOTB.boosted(b) ? 14 / 16 : 1);   /* 快速武器：攻速快 2 級 */ b.act = A.anim || botAct(b.job); b.actT = 0.55; b.hitT = g.t; var sk = A.k, n0 = A.S ? A.S.hits || 1 : 1;
    var T = mobsHere().filter(function (m) { var dx = (m.x - b.x) * b.face, dy = Math.abs((m.y - m.h * 0.5) - (b.y - 35)); return dx > -20 && dx < A.rng && dy < 70 + m.h * 0.4; })
      .sort(function (a, c) { return Math.abs(a.x - b.x) - Math.abs(c.x - b.x); }).slice(0, A.mobs), m = T[0]; if (m && A.S && A.S.splash) T = T.concat(mobsHere().filter(function (o) { return o !== m && Math.abs(o.x - m.x) < 100 && Math.abs(o.y - m.y) < 60; }).slice(0, 5));   /* 爆裂箭：打中的那隻周圍一起爆 */
    var tx = m ? m.x : b.x + b.face * A.rng, hx = m ? Math.round(m.x) : null, hy = m ? Math.round(m.y - m.h * 0.5) : null;
    var hs = T.slice(1).map(function (t) { return [Math.round(t.x), Math.round(t.y - t.h * 0.5)]; }); botFx(sk, A.fx, b.x, b.y, b.face, tx, hx, hy, n0, hs); NET().send('pt', { k: 'bf', b: b.id, m: g.mapId, sk: sk, fx: A.fx, a: b.act, x: Math.round(b.x), y: Math.round(b.y), f: b.face, tx: Math.round(tx), hx: hx, hy: hy, n: n0, hs: hs });
    if (MW.LPQ && MW.LPQ.botHit) MW.LPQ.botHit(b, A.rng);   // 玩具城組隊任務：打到面前的箱子
    if (!m) return;
    var out = []; T.forEach(function (t) { var vs = A.basic ? basicHits(b, t) : MW.BOTB.hits(b, t, A); vs.forEach(function (v, j) { g.dmgText(t.x, t.y - t.h - 6 - j * 24, v, v ? 'other' : 'miss', 0.2 + j * 0.08); }); t.hitT = g.t + 0.2; out.push([t.id, vs]); });
    if (MW.J3 && MW.J3.x && MW.J3.x.botPost) MW.BOTB.withMe(b, function () { MW.J3.x.botPost(b, A, out); });   /* 三轉：鬥氣、屬性、能量、影分身、異常狀態（mw-job3b.js） */ if (g.auth) g.hitMobs(out, b.id); else NET().send('mh', { m: g.mapId, L: out, b: b.id });
  }
  // 普通攻擊（同玩家沒選技能時：職業的射程、攻擊力 100%、物理命中；射擊類會爆擊）
  function basicA(b) { return MW.BOTB.withMe(b, function () { var g = G(), J = g.job(), r = J.range || 80; if (r > 150) r += g.passive('rangeAdd') || 0; return { k: null, S: null, l: 0, anim: null, rng: r, fx: J.fx || 'slash', mobs: 1, basic: 1, delay: J.delay, close: J.close }; }); }
  function basicHits(b, m) { return MW.BOTB.withMe(b, function () { var g = G(), J = g.job(), r = g.atkRange(null), crit = (J.range || 0) > 150 && !J.close ? [g.critRate(), g.passive('critD') || 0] : null, v = g.dmgLine(m, null, 0, r, 100, crit).v; if (Math.random() > g.hitChance(MW.MOBS[m.type], false)) v = 0; if (g.gm && g.gm.oneHit) v = m.hp + 1; return [v]; }); }
  // ---------- 被怪物碰到、喝藥、倒下 ----------
  function hurtCheck(b, dt) {
    var g = G(); b.potT -= dt;
    if (b.dead) return;   // 跟玩家一樣：倒下就躺著，換地圖（隊長走到下一張地圖）才會回來
    if (!(b.inv > 0 || g.map.safe)) Object.keys(g.mobs).forEach(function (k) { var m = g.mobs[k]; if (m.dead || b.inv > 0) return; var my = m.y + (m.yo || 0);
      if (Math.abs(m.x - b.x) < m.w * 0.4 + 12 && b.y > my - m.h * 0.85 && b.y - 60 < my) { var d = MW.BOTB.taken(b, MW.MOBS[m.type].atk, false, m); if (b.reflect) { var rf = b.reflect; b.reflect = null; g.dmgText(rf[0].x, rf[0].y - rf[0].h - 6, rf[1], 'other', 0.1); if (g.auth) g.hitMobs([[rf[0].id, [rf[1]]]], b.id); else NET().send('mh', { m: g.mapId, L: [[rf[0].id, [rf[1]]]], b: b.id }); } if (d > 0) hit(b, d, m.x); else { b.inv = 1.5; g.dmgText(b.x, b.y - 80, 0, 'hurt', 0); } } });
    die(b);
    if (b.potT <= 0) { b.potT = 0.5; var pc;
      if (b.lv >= 35) pc = { on: 1, th: potTh(b), id: 'o2000004' };   // 使用者要求：35 等以上固定喝特殊藥水（不看寵物設定）；平常 HP 低於 70% 就喝，打困難的頭目照頭目一下的最大傷害往上調（最高 95%）
      else pc = (g.me.pet && g.me.pet.hp) || { on: 1, th: 50, id: b.lv >= 20 ? 'potO' : 'potR' };   // 35 等以下沒設定寵物喝藥時：照等級（20 等橙色）
      var PD = pc.id && MW.ITEMS[pc.id]; if (pc.on && PD && b.hp / b.hm * 100 < pc.th) b.hp = Math.min(b.hm, b.hp + (PD.hp || 0) + Math.round(b.hm * (PD.hpR || 0) / 100));
      if (g.mapId === '922010900' && b.lv < 40) {   // 40 等以下打阿里沙：狙擊藥丸（命中 +10）、攻擊藥丸（法師魔法藥丸、其他戰士藥丸，+5），
        pill(b, 'c2002008'); pill(b, b.job === 'arcane' ? 'c2002007' : 'c2002006');
      }
      // 使用者要求：到哪裡都會喝萬能藥水；照玩家的反應時間，中了以後過 1～2.5 秒才解掉
      var st = b.me.st, C = MW.ITEMS.c2050004, on = st && C && C.cure ? C.cure.filter(function (n) { return st[n] && st[n].until > Date.now(); }) : [];
      if (!on.length) b.cureAt = 0; else if (!b.cureAt) b.cureAt = g.t + 1 + Math.random() * 1.5; else if (g.t >= b.cureAt) { on.forEach(function (n) { delete st[n]; }); b.cureAt = 0; } }
  }
  // 藥丸：效果快沒了就再吃；已經有效果更好的就不吃（不會被更低的蓋掉）
  function pill(b, key) { var g = G(), D = MW.ITEMS[key], f = D && D.buff && D.buff[0]; if (!f) return; var pb = b.me.pbuffs = (b.me.pbuffs || []).filter(function (x) { return x.until > g.t; });
    if (pb.some(function (x) { return x.f === f && (x.v > D.buff[1] || x.until > g.t + 5); })) return; b.me.pbuffs = pb.filter(function (x) { return x.f !== f; }); b.me.pbuffs.push({ f: f, v: D.buff[1], until: g.t + D.buff[2] }); }
  // 喝藥的 HP%：平常 70%；附近有頭目時，照頭目碰撞（物理）和招式（魔法）打這個電腦隊員一下的最大傷害，喝完前要留得住一下（×1.15）
  function potTh(b) { var th = 70; mobsHere().forEach(function (m) { var D = MW.MOBS[m.type]; if (!D.boss || Math.abs(m.x - b.x) > 700) return; var c = b.thC || (b.thC = {}), k = m.type + ':' + b.lv;
      if (c[k] == null) { var mx = 0; for (var i = 0; i < 40; i++) { mx = Math.max(mx, MW.BOTB.taken(b, D.atk || 0, false, null)); if (D.matk) mx = Math.max(mx, MW.BOTB.taken(b, D.matk, true, null)); } b.reflect = null; c[k] = mx; }
      th = Math.max(th, Math.min(95, Math.ceil(c[k] * 1.15 / b.hm * 100))); }); return th; }
  // 怪物技能造成的異常狀態（mw-mobskill.js；同原著，電腦隊員也會中）
  function dis(b, n) { var s = b.me && b.me.st, d = s && s[n]; return d && d.until > Date.now() ? d : null; }
  function hit(b, d, mx) { var g = G(); b.hp -= d; b.inv = 1.5; b.hitT = g.t; g.dmgText(b.x, b.y - 80, d, 'hurt', 0); if (!b.rope) { b.vy = -230; b.vx = (b.x > mx ? 1 : -1) * 110; b.seg = null; b.knock = 1; b.act = null; } }
  // 電腦隊員的等級：在組隊任務裡＝那個組隊任務的最低等級（血量、攻擊、防禦照 Lv.21 的比例提高），其他地方 Lv.21
  function pqLv(id) { return /^pq\d$/.test(id || '') ? 21 : /^9220(10[1-9]|11[01])\d{2}$/.test(id || '') ? 35 : (+id >= 920010000 && +id <= 920011300 && +id !== 920011200) ? 51 : 0; }   /* 922010000＝出口（旅程的終點）不算 */   // 組隊任務的最低等級：第一次同行 21、次元的裂縫 35、女神之塔 51
  // 使用者要求：不照比例調整，改成照等級穿該等級的原著裝備、推薦配點的能力值與技能（mw-botbuild.js）；等級＝隊長的等級（組隊任務裡＝那個組隊任務的最低等級；二轉至少 30）
  function lvNow() { var g = G(), p = Q().party, L = [(g.me && g.me.lv) || LV]; if (p) p.mem.forEach(function (m) { var o = !/^bot:/.test(m[0]) && m[0] !== me() && g.others[m[0]]; if (o && o.l) L.push(o.l); }); return Math.max(1, Math.round(L.reduce(function (a, b) { return a + b; }, 0) / L.length)); }   // 使用者要求：電腦等級＝隊伍裡（在線）真人玩家等級的平均（取消「同玩家」與組隊任務最低等級）
  function scale(b) { var g = G(), lv = lvNow(); if (b.j2) lv = Math.max(30, lv);
    if (b.lv === lv && b.me) { var h = MW.BOTB.hm(b); if (h !== b.hm) { b.hp = Math.max(1, Math.round(b.hp * h / b.hm)); b.hm = h; } return; }
    var r = b.hm > 1 ? b.hp / b.hm : 1, bf = b.me && b.me.buffs; b.lv = lv; MW.BOTB.curGear = b.gear || null; b.me = MW.BOTB.build(b.j2 || b.job, lv, b.g); MW.BOTB.curGear = null; b.me.name = b.n; b.j3 = b.me.j3 || null; if (bf) b.me.buffs = bf;
    b.hm = MW.BOTB.hm(b); b.hp = Math.max(1, Math.round(b.hm * r)); var A = MW.BOTB.atk(b); b.rng = A ? A.rng : JOB[b.job].rng; b.style = b.job === 'ranger' ? 'archer' : (b.j2 || b.job) === 'shade' || b.j2 === 'assassin' ? 'kite' : '';
    var o = g.others[b.id]; if (o) o.lk = null; MW.AV.preload(MW.BOTB.look(b), b.g); }
  // 原著：倒下變成墓碑，按「確定」後回到這張地圖的回城地圖復活（HP 50）；組隊任務裡倒下等於離開組隊任務。電腦隊員約 3 秒後「按確定」，到那張地圖才會再出現（HP 50）
  function retOf(g) { var M = g.map; return (M && M.ret) || (/^pq/.test(g.mapId) ? '103000000' : g.mapId); }
  function die(b) { if (b.hp > 0 || b.dead) return; var g = G(); b.hp = 0; b.dead = 1; b.deadT = g.t; b.deadRet = retOf(g); b.act = null; b.rope = null; g.sys(b.n + ' 倒下了'); }
  // 怪物的技能／遠距離攻擊打中電腦隊員（mw-mobatk.js 呼叫）：跟玩家一樣扣血、擊退、會倒下
  B.hurt = function (b, d, mx, magic) { var g = G(); if (!b || b.dead || b.inv > 0 || g.map.safe) return false; var v = MW.BOTB.taken(b, d, !!magic, null);   /* 魔法招式照魔法防禦算（同原著） */ if (v <= 0) { b.inv = 1.5; return true; } hit(b, v, mx); die(b); return true;
  }
  // ---------- 撿通行券 ----------
  function pick(b) {
    var g = G(); Object.keys(g.drops).forEach(function (k) { var d = g.drops[k]; if (MW.BOTG && MW.BOTG.want(d)) { if (!d.pending && (d.pop || 0) >= 0.6 && Math.abs(d.x - b.x) < 40 && Math.abs(d.y - b.y) < 40) { delete g.drops[k]; NET().send('dr', { m: g.mapId, rm: [k], by: b.id }); MW.BOTG.got(b, d); } return; }   /* 使用者要求：玩家丟的裝備、卷軸由電腦撿去用（mw-botgear.js） */ if (!d.item || (d.item.id !== 'o4001007' && d.item.id !== 'o4001008' && !(MW.LPQ && MW.LPQ.on() && MW.LPQ.botItem(d.item.id))) || d.pending || (d.pd && !(d.item.id === 'o4001007' && needCp(b, 1))) || (d.pop || 0) < 0.6) return;   // 玩家丟出來的通行券：還沒收齊的電腦隊員也撿
      if (Math.abs(d.x - b.x) > 40 || Math.abs(d.y - b.y) > 40) return; if (d.owner && d.owner !== b.id && !/^(bot:|party:)/.test(d.owner) && g.t - d.t0 < 15 && (g.others[d.owner] || d.owner === me())) return;
      if (g.auth) { delete g.drops[k]; NET().send('dr', { m: g.mapId, rm: [k], by: b.id }); got(b, d); } else { d.pending = g.t; NET().send('pk', { m: g.mapId, id: k, b: b.id }); setTimeout(function () { if (g.drops[k]) g.drops[k].pending = 0; }, 1500); } });
  }
  function nearestBot(d) { var g = G(); return bots().filter(function (x) { return x.mode === 'auto' && !x.dead && !x.away && x.m === g.mapId && !(x.rm && x.rm !== g.mapId) && reachable(x, d.x, d.y); }).sort(function (x, y) { return (Math.abs(x.x - d.x) + Math.abs(x.y - d.y) * 3) - (Math.abs(y.x - d.x) + Math.abs(y.y - d.y) * 3); })[0]; }   // 每張卡片只派最近的電腦隊員去撿
  function needCp(b, self) { return G().mapId === 'pq1' && bots().some(function (x) { return (self || x !== b) && !x.dead && !x.gave && !x.pass && x.need && x.cp < x.need; }); }
  function got(b, d) { if (!d.item) return; if (d.item.id === 'o4001007') { var to = b.gave ? bots().filter(function (x) { return x !== b && !x.dead && !x.gave && !x.pass && x.need && x.cp < x.need; }).sort(function (a, c) { return (a.need - a.cp) - (c.need - c.cp); })[0] : null; (to || b).cp += d.item.q || 1; }   /* 交了通行證的電腦隊員撿到的通行券給還沒收齊的隊友 */ else if (d.item.id === 'o4001008') givePass(b, d.item.q || 1);
    else if (MW.LPQ && MW.LPQ.botItem(d.item.id) && MW.LPQ.botKeep && MW.LPQ.botKeep(b, d.item.id)) { b.carry = b.carry || []; for (var ci = 0; ci < (d.item.q || 1); ci++) b.carry.push(d.item.id); }   // 玩具城第 7、9 關：自己拿去丟到箱子上
    else if (MW.LPQ && MW.LPQ.botItem(d.item.id)) { var it = G().mkItem(d.item.id); if (it) { it.q = d.item.q || 1; G().addItem(it); G().sys(b.n + ' 把' + MW.ITEMS[d.item.id].n + '交給你', 'exp'); } } }   // 玩具城組隊任務：撿到的通行證、鑰匙直接交給隊長
  // ---------- 自主判斷 ----------
  function mobsHere() { var g = G(); return Object.keys(g.mobs).map(function (k) { return g.mobs[k]; }).filter(function (m) { return !m.dead; }); }
  // ---------- 尋路（比照市售遊戲：把地圖的踏板整理成「平台」，平台之間用走下去、下跳、跳上去、跳過缺口、爬繩子連起來，
  //            用最短路徑找路線；走不到就換目標，不瞬移） ----------
  var NV = null;
  function navMap() { var g = G(); if (NV && NV.segs === g.segs) return NV; var S = g.segs, par = S.map(function (_, i) { return i; });
    function f(i) { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }
    var byL = {}; S.forEach(function (s, i) { (byL[s.x0] = byL[s.x0] || []).push(i); });
    S.forEach(function (s, i) { [-1, 0, 1].forEach(function (d) { (byL[s.x1 + d] || []).forEach(function (j) { if (j !== i && Math.abs(S[j].y - s.y) <= 4) par[f(i)] = f(j); }); }); });
    var P = {}, pid = []; S.forEach(function (s, i) { var r = f(i), p = P[r] || (P[r] = { id: r, segs: [], x0: 1e9, x1: -1e9, e: [] }); p.segs.push(s); p.x0 = Math.min(p.x0, s.x0); p.x1 = Math.max(p.x1, s.x1); pid[i] = p; });
    var L = Object.keys(P).map(function (k) { return P[k]; }); S.forEach(function (s, i) { s._p = pid[i]; });
    function yAt(p, x) { x = Math.max(p.x0, Math.min(p.x1, x)); var best = null; p.segs.forEach(function (s) { if (x >= s.x0 - 1 && x <= s.x1 + 1 && (!best || s.y < best.y)) best = s; }); return best ? best.y : p.segs[0].y; }
    function below(x, y, not) { var b = null; S.forEach(function (s) { if (s._p !== not && x >= s.x0 && x <= s.x1 && s.y > y + 1 && (!b || s.y < b.y)) b = s; }); return b; }
    function add(p, q, t, sx, lx, c, o) { if (!q || q === p) return; if ((t === 'jump' || t === 'drop') && p.e.some(function (x) { return x.to === q && x.t === t && Math.abs(x.sx - sx) < 30; })) return; var e = { to: q, t: t, sx: sx, lx: lx, c: c }; for (var k in o || {}) e[k] = o[k]; p.e.push(e); }
    L.forEach(function (p) {
      [[p.x0, -1], [p.x1, 1]].forEach(function (E) { var ex = E[0], d = E[1], y = yAt(p, ex), sg = g.segAt(ex, y, 4);
        if (!(sg && g.wallUp && g.wallUp(sg, ex + d * 3))) { var lb = below(ex + d * 12, y - 2, p); if (lb) add(p, lb._p, 'walk', ex, ex + d * 14, 20 + (lb.y - y) * 0.3, { d: d }); }
        for (var gx = 20; gx <= 90; gx += 10) { var hit = null; S.forEach(function (s) { var x = ex + d * gx; if (!hit && s._p !== p && x >= s.x0 && x <= s.x1 && s.y >= y - 30 && s.y <= y + 40) hit = s; }); if (hit) { add(p, hit._p, 'gap', ex, ex + d * gx, 40 + gx, { d: d }); break; } } });
      var XS = []; for (var x0 = p.x0 + 6; x0 <= p.x1 - 6; x0 += 20) XS.push(x0); XS.push(p.x0 + 2, p.x1 - 2);   // 平台兩端也試（從邊緣起跳，斜跳到旁邊比較高的平台）
      XS.forEach(function (x) { var y = yAt(p, x);
        if (p.segs.some(function (s) { return !s.solid && x >= s.x0 && x <= s.x1; })) { var bd = below(x, y + 2, p); if (bd) add(p, bd._p, 'drop', x, x, 25 + (bd.y - y) * 0.3); }
        S.forEach(function (s) { if (s._p === p || s.y >= y - 6 || s.y < y - 76) return; var mg = s.x1 - s.x0 > 24 ? 10 : 4, tx = Math.max(s.x0 + mg, Math.min(s.x1 - mg, x)); if (Math.abs(tx - x) > 30) tx = Math.max(s.x0 + 4, Math.min(s.x1 - 4, x)), up = y - s.y, reach = WALK * (JUMP + Math.sqrt(Math.max(0, JUMP * JUMP - 2 * GRAV * up))) / GRAV - 6; if (Math.abs(tx - x) > reach) return; add(p, s._p, 'jump', x, tx, 45 + up + Math.abs(tx - x) * 0.5); }); });   // 原著跳躍最高約 77 像素；跳得越高，能往前跳的距離越短
    });
    g.ropes.forEach(function (r) { var bot = below(r.x, r.y1 - 8, null), top = g.segAt(r.x, r.y0, 4), base = new Map();
      if (bot && bot.y - r.y1 <= 76) base.set(bot._p, [r.x, bot.y]);   // 跳起來抓得到（跳躍最高約 77 像素）
      // 繩子旁邊的平台：跳過去抓繩子（原著在空中按上就能抓）
      S.forEach(function (s) { if (s.y < r.y0 + 10 || s.y > r.y1 + 70 || base.has(s._p)) return;   /* 跳躍最高約 77 像素：繩子底端比平台高 70 以內都跳得到 */ var gx = r.x < s.x0 ? s.x0 - r.x : r.x > s.x1 ? r.x - s.x1 : 0; if (gx > 0 && gx <= 60) base.set(s._p, [r.x < s.x0 ? s.x0 + 2 : s.x1 - 2, s.y]); });
      base.forEach(function (v, bp) { var sx = v[0], by = v[1]; if (top) add(bp, top._p, 'rope', sx, r.x, 30 + (r.y1 - r.y0) * 0.6, { r: r, ex: 'top' });
        [-1, 1].forEach(function (d) { var lb = below(r.x + d * 45, r.y0 - 2, null); if (lb && lb._p !== bp && lb.y < by - 10) add(bp, lb._p, 'rope', sx, r.x + d * 45, 40 + (r.y1 - r.y0) * 0.6, { r: r, ex: d }); });
        // 繩子中間旁邊的平台：爬到平台高度往旁邊跳下繩子（原著在繩子上任何高度都能按方向＋跳躍離開）
        S.forEach(function (s) { if (s._p === bp || s.y <= r.y0 + 16 || s.y >= by - 10 || s.y >= r.y1 + 4) return; var d = s.x0 > r.x ? 1 : s.x1 < r.x ? -1 : 0, gx = d > 0 ? s.x0 - r.x : r.x - s.x1; if (!d || gx < 6 || gx > 32) return;   /* 從平台高度跳下繩子只飛得到約 45 像素 */
          add(bp, s._p, 'rope', sx, d > 0 ? s.x0 + 12 : s.x1 - 12, 45 + (by - s.y) * 0.6 + gx, { r: r, ex: d, ey: s.y - 14 }); });
        // 離繩子比較遠的平台：先爬高一點再往旁邊跳下繩子，在空中一路按方向落到平台上（原著跳下繩子是 1.3 倍走路速度、跳一半高）
        S.forEach(function (s) { if (s._p === bp || s.y >= by - 10) return; var d = s.x0 > r.x ? 1 : s.x1 < r.x ? -1 : 0, gx = d > 0 ? s.x0 - r.x : r.x - s.x1; if (!d || gx <= 32 || gx > 320 || s.x1 - s.x0 < 40) return;
          var D = gx + Math.min(30, (s.x1 - s.x0) / 2), t = D / WALK, t1 = (MAXFALL + 300) / GRAV, drop = t <= t1 ? -300 * t + GRAV / 2 * t * t : -300 * t1 + GRAV / 2 * t1 * t1 + MAXFALL * (t - t1), ey = s.y - drop - 3;
          if (ey < r.y0 + 16 || ey > r.y1 - 4) return; add(bp, s._p, 'rope', sx, d > 0 ? s.x0 + D - gx : s.x1 - (D - gx), 60 + (by - ey) * 0.6 + gx, { r: r, ex: d, ey: ey, far: 1 }); }); });
      if (top) { var dn = below(r.x, r.y1 - 2, top._p); if (dn) add(top._p, dn._p, 'down', r.x, r.x, 30 + (r.y1 - r.y0) * 0.5, { r: r }); } });
    // 同一張地圖裡的傳送點（原著：例如墮落城市的屋頂、地下）：走到傳送點按上
    var M = g.map; (M.portals || []).forEach(function (pt) { if (pt.to !== g.mapId || !M.sp || !M.sp[pt.tp]) return; var a = below(pt.x, pt.y - 6, null), d = M.sp[pt.tp], z = below(d[0], d[1] - 6, null); if (a && z) add(a._p, z._p, 'portal', pt.x, d[0], 60, { dx: d[0], dy: z.y }); });
    NV = { segs: S, L: L, yAt: yAt, below: below }; return NV; }
  function platOf(s) { navMap(); return s && s._p; }
  // 走得到嗎（同一個平台，或尋路找得到路線）：走不到的怪、掉在走不到的地方的道具就不去（結果記 3 秒）
  function reachable(b, x, y) { var g = G(); if (!b.seg) return true; var from = platOf(b.seg), s = g.segAt(x, y, 8) || navMap().below(x, y - 10, null); if (!s || !s._p) return false; if (s._p === from) return true;
    var k = Math.round(x / 40) + ':' + Math.round(y / 20), rc = b.rc || (b.rc = {}), c = rc[k]; if (c && c.t > g.t && c.f === from) return c.ok; var ok = !!plan(b, from, b.x, s._p); rc[k] = { t: g.t + 3, ok: ok, f: from }; return ok; }
  function plan(b, from, x, to) { var D = new Map(), PR = new Map(), X = new Map(), open = [from], bad = b.bad || {}, g = G(); D.set(from, 0); X.set(from, x);
    while (open.length) { open.sort(function (a, c) { return D.get(a) - D.get(c); }); var p = open.shift(); if (p === to) break;
      p.e.forEach(function (e) { if (bad[e.t + e.sx + ':' + e.lx] > g.t) return; var c = D.get(p) + Math.abs(X.get(p) - e.sx) + e.c; if (!D.has(e.to) || c < D.get(e.to)) { D.set(e.to, c); X.set(e.to, e.lx); PR.set(e.to, [p, e]); if (open.indexOf(e.to) < 0) open.push(e.to); } }); }
    if (!PR.has(to)) return null; var e0 = null, n = to; while (PR.has(n)) { var pr = PR.get(n); e0 = pr[1]; n = pr[0]; } return { e: e0, c: D.get(to) }; }
  // 走向目標的下一步：目標在別的平台就照路線走；同一個平台用原本的走法
  function route(b, t, dt) {
    var g = G(), I = {}; b.wantRope = b.edge && b.edge.t === 'rope' ? b.edge.r : t.rope || null;   // 要抓的那條繩子（路過別的繩子不要抓錯）
    if (t.rope && b.rope === t.rope) { b.edge = null; return null; }   // 已經在目標繩子上：爬到指定高度
    if (b.rope && b.edge && b.edge.r === b.rope) { var e = b.edge;
      if (e.t === 'down') { I.d = 1; return I; } if (e.ex === 'top') { if (b.y <= e.r.y0 + 2) { I.j = 1; I[(e.to.x0 + e.to.x1) / 2 > b.x ? 'r' : 'l'] = 1; } else I.u = 1; return I; }   /* 爬到頂端還沒上去：往平台那邊跳下繩子 */
      if (e.far && b.y < e.ey - 6) { I.d = 1; return I; }   /* 爬過頭了：往下一點，跳的高度要剛好 */
      if (b.y > (e.ey != null ? e.ey : e.r.y0 + 8)) { I.u = 1; return I; } I.j = 1; I[e.ex > 0 ? 'r' : 'l'] = 1; e.off = g.t; return I; }
    if (b.rope) return null;   // 在繩子上但沒有要走的路線：照原本的走法（爬到目標高度跳下）
    if (!b.seg) { if (b.edge) { var e1 = b.edge; if (e1.t === 'rope' && e1.off && g.t - e1.off < 3) I[e1.lx > b.x ? 'r' : 'l'] = 1; else if (e1.t === 'rope') { I.u = 1; if (Math.abs(e1.r.x - b.x) > 3) I[e1.r.x > b.x ? 'r' : 'l'] = 1; }   /* 剛跳下繩子：一路往落點按方向，不要再抓回繩子 */ if (e1.t === 'gap' || e1.t === 'walk' || (e1.t === 'jump' && Math.abs(e1.lx - b.x) > 3)) I[e1.lx > b.x ? 'r' : 'l'] = 1; if (e1.t === 'jump' && Math.abs(e1.lx - b.x) <= 3) b.vx *= 0.5; } return I; }
    var from = platOf(b.seg);
    if (t.rope) {   // 目標是繩子：走到能抓這條繩子的平台，跳上去抓（爬到目標高度交給原本的走法）
      if (!b.edge || b.edge.r !== t.rope || b.edgeFrom !== from || g.t > (b.replan || 0)) { var best = null, bc = 1e9, bad0 = b.bad || {};
        navMap().L.forEach(function (q) { q.e.forEach(function (e) { if (e.t !== 'rope' || e.r !== t.rope || bad0[e.t + e.sx + ':' + e.lx] > g.t) return; var c, f;
          if (q === from) { c = Math.abs(b.x - e.sx); f = e; } else { var pl2 = plan(b, from, b.x, q); if (!pl2) return; c = pl2.c + Math.abs(e.sx - b.x) * 0.2; f = pl2.e; } if (c < bc) { bc = c; best = f; } }); });
        b.edge = best; b.edgeFrom = from; b.replan = g.t + 1.5; if (!best) return false; } }
    var seg2 = t.rope ? null : (g.segAt(t.x, t.y, 8) || navMap().below(t.x, t.y - 10, null)), to = t.rope ? (function () { var s = navMap().below(t.rope.x, t.rope.y1 - 8, null); return s && s._p; })() : seg2 && seg2._p;
    if (!t.rope && (!to || to === from)) { b.edge = null; return null; }
    if (!t.rope && (!b.edge || b.edgeFrom !== from || g.t > (b.replan || 0))) { var pl = plan(b, from, b.x, to); b.edge = pl && pl.e; b.edgeFrom = from; b.replan = g.t + 1.5; if (!b.edge) return false; }
    var E = b.edge, dx = E.sx - b.x;
    if (Math.abs(dx) > 4) { I[dx > 0 ? 'r' : 'l'] = 1; return I; }
    if (E.t === 'walk') I[E.d > 0 ? 'r' : 'l'] = 1; else if (E.t === 'drop') { if (Math.abs(b.vx) > 15) return I; I.d = 1; I.j = 1; }   /* 先停住再往下跳（走路的慣性會讓人飄過窄平台） */ else if (E.t === 'jump') { I.j = 1; b.vx = Math.max(-WALK, Math.min(WALK, (E.lx - b.x) / 0.42)); if (Math.abs(E.lx - b.x) > 2) I[E.lx > b.x ? 'r' : 'l'] = 1; }   /* 起跳的速度剛好落在目標上 */
    else if (E.t === 'gap') { I.j = 1; I[E.d > 0 ? 'r' : 'l'] = 1; b.vx = E.d * WALK; }   /* 邊走邊跳（同玩家按著方向鍵跳） */
    else if (E.t === 'rope') { I.u = 1; if (Math.abs(E.r.x - b.x) <= 6) { b.x = E.r.x; b.vx = 0; if (b.seg.y - E.r.y1 > 6) I.j = 1; }   /* 站到繩子正下方：停住再往上跳（不然走路的慣性會讓人飄離繩子抓不到） */ else { I.j = 1; I[E.r.x > b.x ? 'r' : 'l'] = 1; } } else if (E.t === 'down') { b.x = E.r.x; I.d = 1; }
    else if (E.t === 'portal') { b.x = E.dx; b.y = E.dy; b.seg = g.segAt(E.dx, E.dy, 3); b.vx = b.vy = 0; b.edge = null; }   // 原著：站在傳送點上按上，移到同地圖另一個傳送點
    return I; }
  // 這條路走不通（卡住太久）：暫時不走這條，重新找路
  // 第 2～4 關：要站位的電腦隊員都站好了嗎（隊長確認答錯時，站好了才換下一組，避免還沒走到就跳過組合）
  B.settled = function () { var g = G(); return bots().filter(function (b) { return b.mode === 'auto' && !b.dead && !b.ctrl; }).every(function (b) { return !b.spotting || !!b.onSpot; }); };
  B._nav = { route: function (b, t) { return route(b, t, 0.016); }, think: function (b) { return think(b, 0.016); }, map: function () { return navMap(); }, plan: function (b, f, x, t) { return plan(b, f, x, t); } };
  function giveUpEdge(b) { var g = G(), e = b.edge; if (e) { (b.bad = b.bad || {})[e.t + e.sx + ':' + e.lx] = g.t + 20; } b.edge = null; b.replan = 0; }
  // 走到目標（同一個平台）：同一層用走的；在繩子上就爬
  function nav(b, t, dt) {
    var I = {}, g = G(), dx = t.x - b.x, dy = t.y - b.y;
    if (t.rope) { if (b.rope === t.rope) { if (b.y > t.y + 6) I.u = 1; else if (b.y < t.y - 6) I.d = 1; return I; }
      if (Math.abs(b.x - t.rope.x) < 12 && (b.seg || b.rope) && b.y > t.rope.y0 && b.y <= t.rope.y1 + 6) { I.u = 1; return I; } dx = t.rope.x - b.x; }
    if (Math.abs(dx) > (t.tol || 10)) I[dx > 0 ? 'r' : 'l'] = 1;
    // 在繩子上：爬到目標的高度（或繩子頂端）就往目標那邊跳下繩子
    if (b.rope) { I.l = I.r = 0; var top = b.y <= b.rope.y0 + 3;
      if (dy < -20 && !top) I.u = 1; else if (dy > 20 && b.y < b.rope.y1 - 3) I.d = 1; else { I.j = 1; I[dx >= 0 ? 'r' : 'l'] = 1; } return I; }
    if (b.seg && !t.rope) {
      // 目標在上面：跳得上去（原著跳躍約 70 像素高）就跳，跳不上去就找一條能爬到那個高度的繩子
      if (dy < -25) {
        if (dy > -68 && Math.abs(dx) < 120) { I.j = 1; if (Math.abs(dx) < 20) I[dx >= 0 ? 'r' : 'l'] = 1; }
        else { var r = g.ropes.filter(function (r) { return r.y1 >= b.y - 6 && r.y1 <= b.y + 40 && r.y0 <= t.y + 30; }).sort(function (a, c) { return Math.abs(a.x - b.x) + Math.abs(a.x - t.x) * 0.5 - Math.abs(c.x - b.x) - Math.abs(c.x - t.x) * 0.5; })[0];
          if (r) { I.l = I.r = 0; if (Math.abs(r.x - b.x) > 8) I[r.x > b.x ? 'r' : 'l'] = 1; else I.u = 1; } else b.noPath = (b.noPath || 0) + 1; } }
      else if (dy > 25 && Math.abs(dx) < 60 && !b.seg.solid) { I.d = 1; I.j = 1; }
    }
    return I;
  }
  function near(b, t) { if (t.rope) return b.rope === t.rope && Math.abs(b.y - t.y) < 10; return Math.abs(b.x - t.x) <= (t.tol || 12) + 2 && Math.abs(b.y - t.y) < 12 && b.seg; }
  function goTo(b, t, dt) { if (near(b, t)) { b.stuck = 0; b.edge = null; return null; } var mv = Math.abs(b.x - (b.lx || 0)) + Math.abs(b.y - (b.ly || 0)); b.lx = b.x; b.ly = b.y; if (mv > 0.5) b.stuck = Math.max(0, b.stuck - dt); else b.stuck += dt;
    if (b.stuck > 3) { b.stuck = 0; giveUpEdge(b); }   // 卡住：換一條路（不瞬移）
    var r = route(b, t, dt); if (r === false) return {}; return r || nav(b, t, dt); }   // 找不到路：原地等（目標改變時再找）
  // 打怪：找最近的怪（優先同一層），走到射程內面向它攻擊
  // 預設自主模式：一般地圖（不是組隊任務、頭目組隊任務、村莊、安全地圖）而且有怪
  function roam() { var g = G(), id = g.mapId, D = MW.MSMAP && MW.MSMAP.data[id], info = (D && D.info) || {}; if (pqLv(id) || /^pq/.test(id || '') || (g.map && g.map.safe) || info.town || (MW.LPQ && MW.LPQ.on()) || (MW.BPQ && MW.BPQ.on && MW.BPQ.on())) return false; return mobsHere().length > 0; }
  function crowd(m) { return mobsHere().filter(function (o) { return o !== m && Math.abs(o.x - m.x) < 160 && Math.abs(o.y - m.y) < 60; }).length; }   // 怪物群：附近有幾隻
  function hunt(b, dt, cx, cr, cy) {
    var J = { rng: b.rng || JOB[b.job].rng }, sk = b.skip || (b.skip = {}), L = mobsHere().filter(function (m) { return (cx == null || Math.abs(m.x - cx) < cr) && (cy == null || Math.abs(m.y - cy) < 160) && !(sk[m.id] > G().t) && (m === b.tgt || reachable(b, m.x, m.y) || (b.rng >= 250 && shootSpot(b, m)) || Math.abs(m.x - b.x) < J.rng * 0.7 && Math.abs(m.y - b.y) < 50); }); if (!L.length) return null;
    var taken = function (m) { return bots().some(function (x) { return x !== b && x.tgt === m; }) ? 500 : 0; };   // 分散打不同的怪
    var bp = b.seg && platOf(b.seg), same = function (m) { var s = G().segAt(m.x, m.y, 6); return bp && s && s._p === bp ? 0 : 600; };   // 同一個平台上的怪優先（不用一直爬上爬下）
    var war = b.job === 'sword', foc = B.focus && !B.focus.dead && L.indexOf(B.focus) >= 0 ? B.focus : null, pri = function (m) { return prio(m) + (war ? -120 * crowd(m) : 0) + (foc ? 0 : war ? taken(m) * 0.3 : taken(m)) - (b.rng >= 400 && !reachable(b, m.x, m.y) ? 3000 : 0); };   // 走不到、只有遠距離打得到的怪（例如玩具城第 7 關對面平台的拉茲鼠）：射程遠的電腦隊員優先負責
    var keep = b.tgt && L.indexOf(b.tgt) >= 0 && ((b.tgtPT || 0) > G().t || (b.edge && G().t - (b.tgtW0 || 0) < 10));   // 每 2 秒重新判斷一次優先目標；正在照路線走過去（爬繩、跳台階）的目標最多跟 10 秒，不要一直換目標來回走
    var m = foc || (keep ? b.tgt : L.sort(function (a, c) { return (same(a) + Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 3 + pri(a)) - (same(c) + Math.abs(c.x - b.x) + Math.abs(c.y - b.y) * 3 + pri(c)); })[0]);
    if (!keep) b.tgtPT = G().t + 2;
    if (m !== b.tgt) { b.tgt = m; b.stuck = 0; b.tgtW0 = G().t; if (war && crowd(m) >= 3) B.say(b, 'war' + b.id, ['衝進去！', '全部交給我！', '一口氣解決牠們！'][Math.floor(Math.random() * 3)], 40); }
    var dx = m.x - b.x, dy = Math.abs(m.y - b.y), want = Math.min(J.rng * 0.7, 200);
    if (b.rng >= 250 && !reachable(b, m.x, m.y)) { var sp = shootSpot(b, m); if (sp) { if (b.seg && Math.abs(b.x - sp.x) < 12 && Math.abs(b.y - sp.y) < 10) { b.face = dx > 0 ? 1 : -1; b.stuck = 0; b.tgtT = G().t; return { atk: 1 }; } return goTo(b, sp, dt) || {}; } }   // 走不到的怪（例如對面的平台）：遠距離職業找打得到的位置
    var ps = b.ps = bossSide(b, m), wrong = ps && dx * ps > 0;   // 使用者要求：打組隊任務頭目時，盡量站在玩家同一邊（走不過去＝被拆散，就不勉強）
    if (b.style === 'archer') { var ar = archer(b, m, dx, dy, dt); if (ar) { if (ar.atk) { b.stuck = 0; b.tgtT = G().t; } return ar; } }   // 弓箭手：保持距離、站有利的位置
    if (b.style === 'kite' && !wrong) { var kt = kite(b, m, dx, dy); if (kt) { b.stuck = 0; b.tgtT = G().t; return kt; } }   // 標賊：左右跳投拉扯
    if (b.seg && dy < 50 && Math.abs(dx) < want && !wrong) { b.stuck = 0; b.tgtT = G().t; if (Math.abs(dx) > 4) b.face = dx > 0 ? 1 : -1; return { atk: 1 }; }
    if (b.tgtT == null || b.tgt !== b.tgtW) { b.tgtW = b.tgt; b.tgtT = G().t; } if (G().t - b.tgtT > 30) { sk[m.id] = G().t + 15; b.tgt = null; b.edge = null; return {}; }   // 30 秒還打不到：這隻先不打，換別隻
    var ax = m.x - (ps ? -ps : dx > 0 ? 1 : -1) * want * 0.6, ay = m.y, mseg = G().segAt(m.x, m.y, 8), mp = mseg && mseg._p;   // 站的位置要在怪物的平台上（窄平台：往後退的點會落到平台外，目標就變成下面的平台）
    if (mp) { ax = Math.max(mp.x0 + 8, Math.min(mp.x1 - 8, ax)); ay = navMap().yAt(mp, ax); }
    var r = goTo(b, { x: ax, y: ay, tol: mp ? Math.min(want * 0.4, Math.max(6, (mp.x1 - mp.x0) / 2 - 8)) : want * 0.4 }, dt);
    if (r && b.seg && !Object.keys(r).length) { b.idle = (b.idle || 0) + dt; if (b.idle > 2) { sk[m.id] = G().t + 10; b.tgt = null; b.idle = 0; } } else b.idle = 0;   // 找不到路、站著不動 2 秒：這隻先不打，換別隻
    return r || {};
  }
  // 頭目在玩家哪一邊：組隊任務地圖、打頭目、玩家活著；那一邊走得到才算（被意外拆散就不勉強）
  function bossSide(b, m) { var g = G(), D = MW.MOBS[m.type], P = g.pl; if (!D || !D.boss || !pqLv(g.mapId) || !P || P.dead) return 0; var d = P.x - m.x, SD = B.side || (B.side = {}), s = SD[m.id] || (d > 0 ? 1 : -1); if (Math.abs(d) > 80) s = d > 0 ? 1 : -1; SD[m.id] = s;   /* 頭目走到玩家身上（80 以內）時維持原來那一邊，不要跟著來回跑 */
    return reachable(b, m.x + s * 120, m.y) ? s : 0; }
  // 遠距離攻擊的站位：跟怪物差不多高、在射程內、走得到的平台位置（例如玩具城第 7 關隔著缺口打對面的拉茲鼠）
  function shootSpot(b, m) { var g = G(), c = b.ssC || (b.ssC = {}); if (c[m.id] && c[m.id].t > g.t) return c[m.id].s; var NV2 = navMap(), R = b.rng * 0.9, best = null, bs = 1e9, mh = m.h || 50, gm = g.groundBelow(m.x, m.y - 5), my0 = gm && gm.y - m.y < 120 ? gm.y : m.y;   /* 怪物跳起來時用牠站的平台算高度 */
    NV2.L.forEach(function (p) { [p.x0 + 8, p.x1 - 8, Math.max(p.x0 + 8, Math.min(p.x1 - 8, m.x))].forEach(function (x) { var y = NV2.yAt(p, x), d = Math.abs(x - m.x); if (d > R || d < 60) return; if (Math.abs((my0 - mh * 0.5) - (y - 35)) > 60 + mh * 0.3) return;
      var sc = d * 0.2 + Math.abs(x - b.x) + Math.abs(y - b.y) * 2; if (sc < bs && reachable(b, x, y)) { bs = sc; best = { x: x, y: y, tol: 8 }; } }); });
    c[m.id] = { t: g.t + 3, s: best }; return best; }
  // 弓箭手（使用者要求）：跟怪物保持距離（110 以內就退開），優先站到有利的位置：怪物少、跟怪物不同平台（怪物走不過來）、比怪物高一點
  function archer(b, m, dx, dy, dt) { var g = G(), R = Math.min(b.rng * 0.85, 330), adx = Math.abs(dx), tw = dx > 0 ? 1 : -1;
    if (b.seg && dy < 50 && adx >= 110 && adx <= R && !(b.ps && dx * b.ps > 0)) { b.face = tw; b.pos = null; return { atk: 1 }; }
    if (!b.pos || b.posM !== m || g.t > b.posT) { b.pos = spot(b, m, R); b.posM = m; b.posT = g.t + 1.2; }
    if (!b.pos) return null; var r = goTo(b, b.pos, dt); if (r) return r; b.face = tw; return dy < 60 && adx <= R ? { atk: 1 } : {}; }
  function spot(b, m, R) { var NV2 = navMap(), best = null, bs = 1e9, L = mobsHere(), ms = G().segAt(m.x, m.y, 8), mp = ms && ms._p;
    NV2.L.forEach(function (p) { [-1, 1].filter(function (sd) { return !b.ps || sd === b.ps; }).forEach(function (sd) { [170, 230, 290].forEach(function (d) { if (d > R) return; var x = m.x + sd * d; if (x < p.x0 + 8 || x > p.x1 - 8) return; var y = NV2.yAt(p, x), h = m.y - y; if (h < -20 || h > 45) return;
      var near = L.filter(function (o) { return Math.abs(o.x - x) < 130 && Math.abs(o.y - y) < 60; }).length, sc = near * 400 + (p === mp ? 150 : 0) - (h > 8 ? 60 : 0) + Math.abs(x - b.x) * 0.6 + Math.abs(y - b.y) * 1.5;
      if (sc < bs && reachable(b, x, y)) { bs = sc; best = { x: x, y: y, tol: 12 }; } }); }); }); return best; }
  // 標賊（使用者要求）：以左右跳投拉扯怪物為主——在地上就起跳（太近往後跳、太遠往前跳、中間左右輪流），在空中面向怪物丟飛鏢；平台邊緣換方向
  function kite(b, m, dx, dy) { var g = G(), adx = Math.abs(dx), R = Math.min(b.rng * 0.8, 280), tw = dx > 0 ? 1 : -1;
    if (dy > 50 || adx > R) return null; if (b.rope) return null;
    if (!b.seg) { b.face = tw; return { atk: 1 }; }
    var d = adx < 130 ? -tw : adx > R - 40 ? tw : (b.kd = -(b.kd || 1)), p = platOf(b.seg), ok = function (d) { var nx = b.x + d * 75; return !p || (nx > p.x0 + 10 && nx < p.x1 - 10); };
    if (!ok(d)) d = ok(-d) ? -d : 0; b.vx = d * WALK * (b.spd || 1); b.face = tw; return { j: 1, atk: 1 }; }
  // ---------- 電腦隊員的團隊合作 ----------
  // 優先目標：隊長正在打的怪、靠近隊長的怪、隊長任務要的怪（要擊倒的、會掉任務道具的）
  var QM = { t: -9, set: {} };
  function questMobs() { var g = G(), QD = MW.QD; if (g.t - QM.t < 3 || !QD || !QD.q || !g.me.q2) return QM.set; QM.t = g.t; var S = {};
    Object.keys(g.me.q2).forEach(function (id) { if (QD.state(id) !== 1) return; (QD.mobProg(id) || []).forEach(function (m) { if (m[1] < m[2]) S['id' + m[0]] = 1; });
      ((QD.q[id] || {}).it1 || []).forEach(function (p) { var k = QD.itemKey(p[0]); if (p[1] > 0 && k && QD.count(p[0]) < p[1]) S['it' + k] = 1; }); });
    var out = {}; Object.keys(MW.MOBS).forEach(function (t) { var D = MW.MOBS[t], T = MW.DROPS[t]; if (S['id' + D.id] || (T && T.items.some(function (d) { return S['it' + d[0]]; }))) out[t] = 1; }); QM.set = out; return out; }
  function prio(m) { var g = G(), P = g.pl, v = 0; if (m.aggro === me() && m.aggroT > g.t) v -= 900; if (Math.abs(m.x - P.x) < 260 && Math.abs(m.y - P.y) < 90) v -= 500; if (questMobs()[m.type]) v -= 300; return v; }
  // 隊員（隊長、其他真人、電腦隊員）
  function members() { var g = G(), P = g.pl, L = [{ k: 'me', x: P.x, y: P.y, hp: g.me.hp, hm: g.hpMax(), dead: P.dead }];
    Object.keys(g.others).forEach(function (id) { var o = g.others[id]; if (o.m !== g.mapId || o.bot || !Q().party || !Q().party.mem.some(function (x) { return x[0] === id; })) return; L.push({ k: id, x: o.x, y: o.y, hp: o.hp, hm: o.hm, hu: 1 }); });
    bots().forEach(function (x) { if (!x.dead && x.m === g.mapId) L.push({ k: x.id, x: x.x, y: x.y, hp: x.hp, hm: x.hm, b: x }); }); return L; }
  function nearXY(b, m, rx, ry) { return Math.abs(m.x - b.x) < rx && Math.abs(m.y - b.y) < ry; }
  // 輔助技能（原著二轉的隊伍技能；照電腦隊員的技能等級）：僧侶＝群體治癒、天使祝福；槍騎兵＝神聖之火、極限防禦；狂戰士＝憤怒之火；巫師＝精神力；刺客、俠盜＝輕功
  //   使用者要求：電腦隊員之間也互相放增益（玩家、電腦隊員身上沒有或快結束就補）；僧侶是輔助型，玩家受傷就補血
  var SUP = { cleric: ['k2301002', 'k2301004'], spearman: ['k1301007', 'k1301006'], fighter: ['k1101006'], fp: ['k2101001'], il: ['k2201001'], assassin: ['k4101004'], bandit: ['k4201003'], priest: ['k2311003'], hermit: ['k4111001'] };   // 三轉：神聖祈禱、楓幣提升
  function castFx(b, k) { var g = G(); b.act = 'raw:alert2'; b.actT = 0.6; b.hitT = g.t; if (MW.J2 && MW.J2.load && b.j2) MW.J2.load(MW.J2.list[b.j2][3]); var X = MW.MSFX; if (!(X && X.add && X.add(k, 'buff', b.x, b.y, b.face))) g.fxAdd('buff', b.x, b.y, 1, 0);
    NET().send('pt', { k: 'bf', b: b.id, m: g.mapId, sb: k, a: b.act, x: Math.round(b.x), y: Math.round(b.y), f: b.face }); }
  function support(b) { var g = G(), L = (SUP[b.j2] || []).concat((b.me && SUP[b.me.j3]) || []); if (b.dead || b.rope || b.ctrl || (b.supT || 0) > g.t || dis(b, 'seal') || dis(b, 'stun')) return null;
    var M = members().filter(function (x) { return !x.dead && nearXY(b, x, 260, 130); });
    for (var i = 0; i < L.length; i++) { var k = L[i], S = MW.SKILLS[k], l = (b.me.skills || {})[k] || 0; if (!S || !l) continue; if (S.t !== 'heal' && l < Math.min(10, S.max || 20)) continue;   // 使用者要求：增益技能不到 10 點不放（時間太短）
      if (S.t === 'heal') { var hurt = M.filter(function (x) { return x.hm && (x.b ? x.hp / x.hm < 0.6 : x.hp < x.hm); }); if (!hurt.length) continue;   // 使用者要求：真人隊員只要沒滿血就補，以補滿為優先
        var M6 = M.filter(function (x) { return x.b === b; }).concat(M.filter(function (x) { return x.b !== b; }).sort(function (x, y) { return ((x.b ? 1 : 0) - (y.b ? 1 : 0)) || (x.hp / (x.hm || 1) - y.hp / (y.hm || 1)); }).slice(0, 5));   // 原著：治癒最多 6 人（自己＋5 名隊員）；真人隊員優先，其次血量最少的
        var V = MW.BOTB.int(b), amt = MW.J2.healAmt(V[0], V[1], V[2], S.hpP(l), Math.max(1, M6.length));   // 原著群體治癒（同玩家的算法）
        M6.forEach(function (x) { if (x.k === 'me') { if (NET().handlers.j2h) NET().handlers.j2h({ hp: amt, n: b.n }); } else if (x.hu) NET().send('j2h', { hp: amt, n: b.n }, x.k); else if (x.b) { x.b.hp = Math.min(x.b.hm, x.b.hp + amt); g.dmgText(x.b.x, x.b.y - 80, amt, 'heal', 0); } });
        castFx(b, k); b.supT = g.t + (S.delay || 0.6) + 0.1; return {}; }   // 一次治癒的動作時間到了就能再補
      var bf = b.bf || (b.bf = {}), lf = Math.min(10, S.dur(l) * 0.25), need = M.filter(function (x) { if (x.k === 'me') return !(g.me.buffs || []).some(function (y) { return y.id === k && y.until > g.t + lf; }); if (x.b) return !MW.BOTB.hasBuff(x.b, k, lf); return !((bf[k + x.k] || 0) > g.t); });
      if (!need.length) continue;
      M.forEach(function (x) { if (x.k === 'me') { if (NET().handlers.j2b) NET().handlers.j2b({ id: k, l: l, n: b.n }); } else if (x.hu) { NET().send('j2b', { id: k, l: l, n: b.n }, x.k); bf[k + x.k] = g.t + S.dur(l) - lf; } else if (x.b) { MW.BOTB.addBuff(x.b, k, l); if (x.b !== b) { var X = MW.MSFX; if (X && X.add) X.add(k, 'aff', x.b.x, x.b.y, x.b.face); } } });
      castFx(b, k); b.supT = g.t + 1.2; return {}; }
    var SL = MW.BOTB.selfBuffs(b);   // 只對自己有效的增益：沒有或快結束就放
    for (var j = 0; j < SL.length; j++) { var k2 = SL[j], S2 = MW.SKILLS[k2], l2 = b.me.skills[k2]; if (l2 < Math.min(10, S2.max || 20)) continue; if (MW.BOTB.hasBuff(b, k2, Math.min(10, S2.dur(l2) * 0.25))) continue; MW.BOTB.addBuff(b, k2, l2); castFx(b, k2); b.supT = g.t + 1.2; return {}; }
    var k3 = MW.J3 && MW.J3.x && MW.J3.x.botSupport ? MW.J3.x.botSupport(b) : false; if (k3) { castFx(b, k3); b.supT = g.t + 1.2; return {}; }   /* 三轉：召喚、魔法變身術 */
    return null; }
  // 有沒有人在打怪（使用者要求：玩家都沒在打怪時不主動招惹怪物，除非怪物攻擊玩家）：6 秒內真人隊員出手、被怪物打到，或有怪物盯上真人隊員
  function humans() { var g = G(), P = Q().party, L = [{ k: me(), x: g.pl.x, y: g.pl.y, f: g.pl.face, g: g.me.g, me: 1 }];
    Object.keys(g.others).forEach(function (id) { var o = g.others[id]; if (o.bot || o.m !== g.mapId || !P || !P.mem.some(function (x) { return x[0] === id; })) return; L.push({ k: id, x: o.x, y: o.y, f: o.f, g: o.g, o: o }); }); return L; }
  function fighting() { var g = G(), t = g.t, H = humans(), ids = {}; if (t - (B.fT || -99) < 10 || t - (g.pl.hurtT || -99) < 8) return true;
    if (t - (B.fT || -99) < 30 && mobsHere().some(function (m) { return m.aggro && /^bot:/.test(m.aggro) && m.aggroT > t; })) return true;   // 打到一半：盯上電腦隊員的怪也打完
    if (H.some(function (h) { ids[h.k] = 1; return h.o && t - (h.o.hitFaceT || -99) < 6; })) return true;
    return mobsHere().some(function (m) { return m.aggro && ids[m.aggro] && m.aggroT > t; }); }
  // 使用者要求：電腦隊員隨時注意真人隊員（隊長自己看得到實際狀態；其他真人用施放時間推算）的隊伍增益，沒了就走過去補（站位關卡、站箱子時不離開）
  function rebuff(b, dt) { var g = G(), L = (SUP[b.j2] || []).concat((b.me && SUP[b.me.j3]) || []); if (b.dead || b.rope || b.ctrl || b.mode === 'wait' || b.mode === 'spot' || (b.supT || 0) > g.t || /^pq[234]$/.test(g.mapId) || g.mapId === '922010800' || dis(b, 'seal') || dis(b, 'stun')) return null;
    // 使用者要求：僧侶的第一任務是保護玩家——真人隊員受傷就馬上過去補血；平常（含組隊任務）都跟在玩家身邊，只打玩家附近的怪
    if (b.j2 === 'cleric' && b.mode === 'auto') { var rk = roam() ? 0.6 : 1, hurt = members().filter(function (x) { return (x.k === 'me' || x.hu) && !x.dead && x.hm && x.hp < x.hm * rk && reachable(b, x.x, x.y); }).sort(function (x, y) { return x.hp / x.hm - y.hp / y.hm; })[0], w0 = hurt || healTgt();
      if (hurt && !nearXY(b, hurt, 200, 100)) { B.say(b, 'hl' + b.id, '我來幫你補血！', 20); return goTo(b, { x: hurt.x, y: hurt.y, tol: 50 }, dt) || {}; } }   // 使用者要求：玩家沒受傷時僧侶照樣去打怪、做關卡的事，受傷就馬上回來補
    for (var i = 0; i < L.length; i++) { var k = L[i], S = MW.SKILLS[k], l = (b.me.skills || {})[k] || 0; if (!S || S.t === 'heal' || l < Math.min(10, S.max || 20)) continue; var lf = Math.min(10, S.dur(l) * 0.25), bf = b.bf || (b.bf = {});
      var w = members().filter(function (x) { if (x.hu && !(x.hp > 0)) { delete bf[k + x.k]; return false; } if (x.dead || !(x.k === 'me' || x.hu) || nearXY(b, x, 240, 120) || !reachable(b, x.x, x.y)) return false; return x.k === 'me' ? !(g.me.buffs || []).some(function (y) { return y.id === k && y.until > g.t + lf; }) : !((bf[k + x.k] || 0) > g.t); })[0];
      if (!w || bots().some(function (o) { return o !== b && o.rbK === k && o.rbT > g.t; })) continue; b.rbK = k; b.rbT = g.t + 1;
      B.say(b, 'rb' + b.id + k, '幫你補「' + S.n + '」！', 30); return goTo(b, { x: w.x, y: w.y, tol: 60 }, dt) || {}; }
    return null; }
  // 僧侶跟著誰：同地圖有兩名以上的真人隊員時優先跟女生玩家，其他情況跟隊長
  function healTgt() { var H = humans(); if (H.length > 1) { var f = H.filter(function (h) { return h.g === 'f'; })[0]; if (f) return f; } return H[0]; }
  // 團隊合作：頭目出現就集中攻擊；隊長或隊員血量危險就集中保護；自己血量低就先退到隊長旁邊；一般地圖跟在隊長身邊、幫忙打隊長在打的怪
  function team(b, dt, md, st) { var g = G(), P = g.pl, au = bots().filter(function (x) { return x.mode === 'auto' && !x.dead && !x.ctrl; }), lead = au[0] === b; var gd = md === 'auto' && MW.BOTG && MW.BOTG.goal(b); if (gd) return goTo(b, gd, dt) || {};   /* 玩家丟的裝備、卷軸：最近的電腦衝過去撿 */
    var boss = g.mapId === 'pq5' ? null : mobsHere().filter(function (m) { return MW.MOBS[m.type].boss; })[0]; B.focus = boss || null;   // 第一次同行第 5 關（使用者要求）：不優先打超級綠水靈，沿著地圖路徑打
    if (boss && lead) B.say(b, 'boss' + boss.id, '頭目出現了！大家集中攻擊「' + MW.MOBS[boss.type].n + '」！', 60);
    if (!P.dead && g.me.hp / g.hpMax() < 0.35) { if (lead) B.say(b, 'pdanger', '隊長血量危險！大家過來保護隊長，先打隊長身邊的怪！', 20);
      var h0 = hunt(b, dt, P.x, 300, P.y); if (h0) return h0; return goTo(b, { x: P.x, y: P.y, tol: 50 }, dt) || {}; }
    var weak = members().filter(function (x) { return x.b && x.b !== b && x.hp / x.hm < 0.3; })[0];
    if (weak && md !== 'wait') { var h1 = hunt(b, dt, weak.x, 220, weak.y); if (h1) return h1; }   // 隊員快倒下：先清掉他身邊的怪
    if (b.hp / b.hm < 0.3) { var mm = mobsHere().filter(function (m) { return nearXY(b, m, 140, 70); })[0];
      if (mm) { B.say(b, 'low' + b.id, '我快撐不住了，先退後喝藥！', 15); var away = mm.x > b.x ? -1 : 1, tx = Math.abs(P.x - mm.x) > 150 ? P.x : b.x + away * 200; return goTo(b, { x: tx, y: Math.abs(P.x - mm.x) > 150 ? P.y : b.y, tol: 30 }, dt) || (away > 0 ? { r: 1 } : { l: 1 }); } }
    if (md === 'auto' && !st && roam()) { var hr = hunt(b, dt, null, 0, null); if (hr) return hr; }   /* 使用者要求（預設自主模式）：一般有怪的地圖，電腦（含僧侶）自由打整張地圖的怪幫玩家賺經驗；補增益、玩家血量低於 60% 補血由 rebuff 處理 */
    if (md === 'auto' && !st && !(MW.LPQ && MW.LPQ.on())) { var bq = !!(MW.BPQ && MW.BPQ.on && MW.BPQ.on() && MW.BPQ.inEvent && MW.BPQ.inEvent(g.mapId)), fg = fighting() || bq;   /* 使用者要求：頭目組隊任務裡電腦隊員自主行動、主動攻擊（整張地圖的怪） */
      if (b.j2 === 'cleric') { var w = healTgt(); if (fg) { var hc = hunt(b, dt, w.x, 300, w.y); if (hc) return hc; }   // 僧侶：一樣去打怪，但只打玩家身邊 300 內的怪，玩家受傷時能馬上補到
        return Math.abs(b.x - w.x) > 60 || Math.abs(b.y - w.y) > 40 ? (goTo(b, { x: w.x - (w.f || 1) * 35, y: w.y, tol: 25 }, dt) || {}) : {}; }
      if (fg) { var h2 = hunt(b, dt, P.x, bq ? 5000 : 450, P.y); if (h2) return h2; }   // 一般地圖：有人在打怪（或怪物攻擊玩家）才在隊長附近幫忙打怪
      var k = bots().indexOf(b), fx = P.x - P.face * (50 + 28 * k); if (Math.abs(b.x - fx) > 60 || Math.abs(b.y - P.y) > 60) return goTo(b, { x: fx, y: P.y, tol: 30 }, dt) || {}; return {}; }
    return null; }
  // 第 2～4 關站位：電腦隊員依序試組合，隊長檢查密碼失敗就換下一組（3 個以上的自主電腦隊員一定試得出來）
  // 組隊任務：原著沒有提示；照使用者要求由一名電腦隊員在聊天回報進度、給隊長建議（不說出答案）。key 相同的話只說一次（gap 秒後可再說）
  var SAID = {};
  B.say = function (b, key, t, gap) { var g = G(); if (SAID[key] != null && (gap == null || g.t - SAID[key] < gap)) return; SAID[key] = g.t; var o = g.others[b.id]; if (o) { o.say = t; o.sayT = g.t; }
    g.chat.push({ t: b.n + '：' + t, cls: 'chat', ts: g.t }); if (g.chat.length > 60) g.chat.shift(); if (MW.UI) MW.UI.chatDirty = 1; NET().send('ch', { n: b.n, t: t }); };
  // 站位密碼關：排法回報（n＝這個站法共幾種、need＝電腦要站幾個位置、ok＝電腦都站好了、key＝目前真人站法）
  B.talkCombo = function (b, P, key, n, need, autos, ok) { var t = P.tries || 0;
    if (P.cbK !== key) { P.cbK = key; P.tries = t = 0; P.cbSeen = 0; }
    if (t > (P.cbSeen || 0)) { P.cbSeen = t; if (n && t >= n) B.say(b, 'all' + key + t, '依照大家現在站的位置，能排的 ' + n + ' 種組合都試過了，答案不在裡面。隊長，請換一個位置站（或離開），我們重新排。');
      else B.say(b, 'w' + key + t, '第 ' + t + ' 次不對。我們換下一種排法（這個站法共 ' + n + ' 種，還剩 ' + Math.max(0, n - t) + ' 種）。'); return; }
    if (need > autos) { B.say(b, 'need' + key, '人數不夠站滿，我們電腦只有 ' + autos + ' 個。隊長，請你也站上去一個位置。', 30); return; }
    if (n && t >= n) return;
    if (ok) B.say(b, 'r' + key + t, '大家都站好了（第 ' + (t + 1) + ' 種排法）。隊長，請去跟 NPC 確認。'); };
  function combos(L, k) { if (!k) return [[]]; var o = []; (function rec(s, cur) { if (cur.length === k) { o.push(cur.slice()); return; } for (var i = s; i < L.length; i++) { cur.push(L[i]); rec(i + 1, cur); cur.pop(); } })(0, []); return o; }
  function inRect(o, a) { return o.x >= a.x0 && o.x <= a.x1 && o.y >= a.y0 && o.y <= a.y1 && (a.rope ? o.a === 'climb' || o.rope : o.a !== 'jump'); }
  function spotTarget(i) {
    var g = G(), pq = Q().pq(); if (!pq || !/^pq[234]$/.test(g.mapId)) return null; var A = Q().areaOf(+g.mapId.slice(2)), a = A[i]; if (!a) return null;
    if (a.rope) { var cx = (a.x0 + a.x1) / 2, r = g.ropes.filter(function (r) { return Math.abs(r.x - cx) < 14; })[0]; return r ? { rope: r, x: r.x, y: Math.max(r.y0 + 8, Math.min(r.y1 - 8, (a.y0 + a.y1) / 2)) } : null; }
    var x = (a.x0 + a.x1) / 2, s = g.segs.filter(function (s) { return x >= s.x0 && x <= s.x1 && s.y >= a.y0 - 2 && s.y <= a.y1 + 2; })[0];
    return { x: x, y: s ? s.y : a.y1 - 3, tol: Math.max(4, (a.x1 - a.x0) / 2 - 6) };
  }
  function think(b, dt) {
    var g = G(), pq = Q().pq(), st = /^pq\d$/.test(g.mapId) && pq ? +g.mapId.slice(2) : 0, md = b.mode;
    if (md === 'wait') return {};
    var sv = support(b); if (sv) return sv;   // 有輔助技能的電腦隊員：補血、隊伍增益
    var rv = rebuff(b, dt); if (rv) return rv;
    if (md === 'auto' && MW.LPQ && MW.LPQ.on()) { var lp = MW.LPQ.botThink(b, dt, { goTo: goTo, combos: combos, bots: bots, reachable: reachable, hunt: hunt }); if (lp) return lp;   // 玩具城組隊任務第 8 關站箱子
      var dl = Object.keys(g.drops).map(function (k) { return g.drops[k]; }).filter(function (d) { return d.item && MW.LPQ.botItem(d.item.id) && !d.pending && !d.pd && reachable(b, d.x, d.y) && (!d.owner || d.owner === b.id || /^(bot:|party:)/.test(d.owner) || g.t - d.t0 > 15) && (nearestBot(d) === b || g.t - d.t0 > 8); })   /* 8 秒還沒人撿：大家都可以去撿 */.sort(function (a, c) { return (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 3) - (Math.abs(c.x - b.x) + Math.abs(c.y - b.y) * 3); })[0];
      if (dl) return goTo(b, { x: dl.x, y: dl.y, tol: 14 }, dt) || {}; }
    if (md === 'spot') { var t0 = spotTarget(b.cmd); return t0 ? (goTo(b, t0, dt) || {}) : {}; }
    if (md === 'gather') { var w0 = b.who === me() ? g.pl : g.others[b.who]; if (!w0 || (w0.m && w0.m !== g.mapId)) return {}; return goTo(b, { x: w0.x + (B.list.indexOf(b) % 2 ? 1 : -1) * (30 + 18 * B.list.indexOf(b)), y: w0.y, tol: 14 }, dt) || {}; }
    if (md === 'follow') { var w = b.who === me() ? g.pl : g.others[b.who]; if (!w || w.m && w.m !== g.mapId) return {};
      var h = hunt(b, dt, w.x, 260); if (h) return h; return Math.abs(w.x - b.x) > 70 || Math.abs(w.y - b.y) > 40 ? (goTo(b, { x: w.x - 40 * (b.face || 1), y: w.y, tol: 40 }, dt) || {}) : {}; }
    // 過關後：走到通往下一關的門旁邊等（玩家走進傳送點時跟著過去）；第 5 關：撿頭目掉的通行證交給隊長
    if (md === 'auto' && st >= 1 && st <= 4 && Q().cleared && Q().cleared(st)) { var NX = (g.map.portals || []).filter(function (p) { return p.id === 'next00'; })[0]; if (NX) return goTo(b, { x: NX.x + (B.list.indexOf(b) - 1) * 26, y: NX.y, tol: 14 }, dt) || {}; }
    if (md === 'auto' && st === 5 && pq) { var dp = Object.keys(g.drops).map(function (k) { return g.drops[k]; }).filter(function (d) { return d.item && d.item.id === 'o4001008' && !d.pending && reachable(b, d.x, d.y) && (!d.owner || d.owner === b.id || !(g.others[d.owner] || d.owner === me()) || g.t - d.t0 > 15); })
        .sort(function (a, c) { return (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 3) - (Math.abs(c.x - b.x) + Math.abs(c.y - b.y) * 3); })[0];
      if (dp) return goTo(b, { x: dp.x, y: dp.y, tol: 14 }, dt) || {}; }
    if (md === 'auto' && st === 1 && pq && (!b.gave || needCp(b))) {   // 交了通行證的電腦隊員繼續撿通行券，給還沒收齊的隊友
      if (b.pass) { givePass(b); return {}; }
      if (!b.role) { var col = Math.max(0, Q().passNeed() - (MW.QD.count ? MW.QD.count(4001008) : 0)), ab = bots().filter(function (x) { return x.mode === 'auto' && !x.dead; }); b.role = ab.indexOf(b) < col ? 'c' : 'h'; if (b.role === 'h') b.gave = 1; }   // 只要 3 張通行證：前 3 個電腦隊員答題，其他的專門打怪撿通行券給他們
      if (!b.gave) {
      if (!b.need) { var QS = Q().QS || [[0, 6]]; b.need = QS[Math.floor(Math.random() * QS.length)][1]; }
      if (b.cp >= b.need) { var NC = (g.map.npcs || []).filter(function (n) { return n[0] === 'o9020001'; })[0];   // 收齊了：走到克羅特那裡回答（原著：通行券要剛好，多的留在身上）
        if (NC && (Math.abs(NC[1] - b.x) > 45 || Math.abs(NC[2] - b.y) > 30)) return goTo(b, { x: NC[1] + (b.x < NC[1] ? -30 : 30), y: NC[2], tol: 14 }, dt) || {};
        b.cp -= b.need; b.pass = 1; g.sys(b.n + ' 答對了克羅特的問題，拿到通行證', 'exp'); givePass(b); return {}; } }
      // 地上有沒人要的通行券：先去撿（同一層、近的優先；被別的電腦隊員鎖定的不搶）
      var dr = Object.keys(g.drops).map(function (k) { return g.drops[k]; }).filter(function (d) { return d.item && d.item.id === 'o4001007' && !d.pending && reachable(b, d.x, d.y) && (!d.owner || d.owner === b.id || /^(bot:|party:)/.test(d.owner) || g.t - d.t0 > 15) && !bots().some(function (x) { return x !== b && !x.dead && x.mode === 'auto' && (x.dr === d.id ? Math.abs(d.x - x.x) + Math.abs(d.y - x.y) * 3 <= Math.abs(d.x - b.x) + Math.abs(d.y - b.y) * 3 : false); }); })   /* 別的電腦隊員比較近才讓給它 */
        .sort(function (a, c) { return (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 3) - (Math.abs(c.x - b.x) + Math.abs(c.y - b.y) * 3); })[0];
      b.dr = dr ? dr.id : null;
      if (dr) { if (b.drG !== dr.id) { b.drG = dr.id; b.stuck = 0; } return goTo(b, { x: dr.x, y: dr.y, tol: 14 }, dt) || {}; }
    }
    if (md === 'auto' && st >= 2 && st <= 4) {
      var A = Q().areaOf(st), P = g.pl, hum = [{ x: P.x, y: P.y, a: P.rope ? 'climb' : P.seg ? 'stand' : 'jump' }].concat(Object.keys(g.others).map(function (k2) { return g.others[k2]; }).filter(function (o) { return !o.bot && o.m === g.mapId; }));
      var occ = A.map(function (a, i) { return hum.some(function (h) { return inRect(h, a); }) ? i : -1; }).filter(function (i) { return i >= 0; });
      var free = A.map(function (a, i) { return i; }).filter(function (i) { return occ.indexOf(i) < 0; }), need = Math.max(0, 3 - occ.length);   // 真人站了幾個位置，電腦就少站幾個（讓位給玩家）
      var autos = bots().filter(function (x) { return x.mode === 'auto' && !x.dead; }), k = autos.indexOf(b), C = combos(free, need), co = C[(pq.tries || 0) % Math.max(1, C.length)] || [];
      if (k === 0) B.talkCombo(b, pq, st + ':' + occ.join(','), C.length, need, autos.length, autos.slice(0, need).every(function (x) { return x.spotting && x.onSpot; }));
      co = C[(pq.tries || 0) % Math.max(1, C.length)] || [];
      if (k >= 0 && k < need) { var t = spotTarget(co[k]); if (!t) return {}; var mv = goTo(b, t, dt); b.spotting = 1; b.onSpot = mv ? 0 : g.t; return mv || {}; }
      b.spotting = 0; var sp = g.map.spawnAt || [100, 100], ex = b.exSpot;   // 多出來的電腦隊員站到入口旁、不在任何密碼區裡的位置（10 人隊伍時很重要：站錯會被算進組合）
      if (!ex || ex.st !== st) { ex = null; for (var oi = 0; oi < 40 && !ex; oi++) { var xx = sp[0] + (oi % 2 ? 1 : -1) * Math.ceil(oi / 2) * 25, gs = g.groundBelow(xx, sp[1] - 30); if (!gs || Math.abs(gs.y - sp[1]) > 40) continue;
          var bad = A.some(function (a) { return xx >= a.x0 - 25 && xx <= a.x1 + 25 && gs.y >= a.y0 - 40 && gs.y <= a.y1 + 40; }) || bots().some(function (x) { return x !== b && x.exSpot && x.exSpot.st === st && Math.abs(x.exSpot.x - xx) < 10; }); if (!bad && reachable(b, xx, gs.y)) ex = { x: xx, y: gs.y, st: st }; }
        b.exSpot = ex || { x: sp[0], y: sp[1], st: st }; ex = b.exSpot; }
      return goTo(b, { x: ex.x, y: ex.y, tol: 8 }, dt) || {};
    }
    var tm = team(b, dt, md, st); if (tm) return tm;   // 保護隊長、頭目集中攻擊、低血量後退；一般地圖跟在隊長身邊幫忙打怪
    var hI = hunt(b, dt); if (hI) return hI;
    // 沒有怪：在附近走走
    if (!b.wan || g.t > b.wanT) { var wp = b.seg && platOf(b.seg); b.wan = b.x + (Math.random() - 0.5) * 300; if (wp) b.wan = Math.max(wp.x0 + 12, Math.min(wp.x1 - 12, b.wan)); b.wanT = g.t + 3 + Math.random() * 3; }   // 只在自己站的平台上走，不要走到平台外掉下去
    return Math.abs(b.wan - b.x) > 15 && b.seg ? (b.wan > b.x ? { r: 1 } : { l: 1 }) : {};
  }
  // ---------- 每一格（隊長的手機） ----------
  var lastBs = 0;
  B.tick = function (dt) {
    var g = G(); if (!g.me || !g.map) return;
    var p = Q().party; if (B.list.length && (!p || p.ldr !== me())) { B.list.forEach(function (b) { delete g.others[b.id]; }); NET().send('pt', { k: 'bx', L: B.list.map(function (b) { return b.id; }) }); B.list = []; B.myCtrl = null; return; }
    B.list.forEach(function (b) {
      if (b.dead && !b.away && (g.t - b.deadT > 3 || b.m !== g.mapId)) { b.away = b.deadRet; g.sys(b.n + ' 回到了「' + ((MW.MAPS[b.away] || {}).n || '城鎮') + '」'); }
      if (b.away) { if (b.away === g.mapId && (b.m !== g.mapId || b.dead)) { b.away = null; b.dead = 0; b.m = g.mapId; scale(b); b.hp = Math.min(b.hm, 50); b.inv = 2; b.tgt = null; b.goal = null; b.cp = 0; b.pass = 0; b.need = 0; b.gave = 0; b.role = null; var sp0 = g.map.spawnAt || [g.pl.x, g.pl.y]; put(b, sp0[0], sp0[1]); g.sys(b.n + ' 復活了'); }
        else { b.m = null; var oa = g.others[b.id] || (g.others[b.id] = { id: b.id, bot: 1, x: b.x, y: b.y, tx: b.x, ty: b.y, f: 1, n: b.n, g: b.g, j: b.j2 || b.job, l: b.lv || LV, hp: b.hp, hm: b.hm, w: MW.BOTB.wp(b) }); oa.m = b.away; oa.a = 'stand'; oa.e = null; oa.seen = g.t; return; } }   // 在別張地圖（回城地圖）等隊長過去
      if (MW.LPQ && MW.LPQ.room && MW.LPQ.room(b, dt, { bots: bots })) return;   // 玩具城第 4 關：在別的黑暗房間
      if (b.m !== g.mapId) { if (b.carry && b.carry.length) { b.carry.forEach(function (id) { var it = g.mkItem(id); if (it) g.addItem(it); }); b.carry = []; } b.carryI = null; b.m = g.mapId; b.tgt = null; b.goal = null; b.cp = 0; b.pass = 0; b.need = 0; b.gave = 0; b.role = null; scale(b); b.hp = Math.max(b.hp, Math.round(b.hm * 0.5)); put(b, g.pl.x - 40 - 25 * B.list.indexOf(b), g.pl.y); }
      if (b.ctrl && b.ctrl !== me() && !NET().peers[b.ctrl]) { b.ctrl = null; delete B.inp[b.id]; }
      if (b.tgt && (b.tgt.dead || !g.mobs[b.tgt.id])) b.tgt = null; if (!b.dead && !b.away) scale(b);   // 組隊任務以外：等級跟著隊長
      if (!b.spdT || g.t > b.spdT) { b.spdT = g.t + 0.5; b.spd = MW.BOTB.spd(b); }   // 輕功
      var I = b.ctrl ? (B.inp[b.id] || {}) : (b.dead ? {} : think(b, dt) || {}); if (dis(b, 'stun')) I = {};   // 昏迷：不能動
      step(b, I, dt); hurtCheck(b, dt); if (!b.ctrl && !b.dead && b.mode !== 'wait' && (!b.gave || needCp(b))) pick(b);
      var o = g.others[b.id] || (g.others[b.id] = { id: b.id, bot: 1 });
      o.m = g.mapId; o.x = o.tx = b.x; o.y = o.ty = b.y; o.f = b.face; o.a = b.anim; o.n = b.n; o.g = b.g; o.j = b.j2 || b.job; o.l = b.lv || LV; o.hp = b.hp; o.hm = b.hm; o.w = MW.BOTB.wp(b); o.seen = g.t; o.c = b.cm ? 1 : 0; o.rp = b.rope && b.rope.kind !== 'ladder' ? 1 : 0; o.e = b.dead ? 'stunned' : (g.t - (b.hitT || -9) < 0.9 && b.inv > 0 ? 'hit' : '');
      o.lk = o.lk || MW.BOTB.look(b); if (b.me && b.me.st) { o.mdis = Object.keys(b.me.st).filter(function (n) { return dis(b, n) && n !== 'slow'; }).map(function (n) { return b.me.st[n].k; }); o.mdisT = g.t; } o.md = b.mode; o.ct = b.ctrl; o.cp = b.cp; o.ps = b.pass; o.ow = me();
      if (b.act) { o.act = b.act; o.actT = g.t - 0.5 + b.actT; }
    });
    if (B.list.length && g.t - lastBs > 0.12) { lastBs = g.t; NET().send('pt', { k: 'bs', L: B.list.map(function (b) { var o = g.others[b.id]; return [b.id, o.m, Math.round(o.x), Math.round(o.y), o.f, o.a, o.n, o.g, o.j, o.l, o.hp, o.hm, o.w, o.c, o.rp, o.e, o.md, o.ct, o.cp, o.ps, b.act ? 1 : 0]; }), lk: g.t - (B.lkT || 0) > 2 ? B.list.map(function (b) { return [b.id, g.others[b.id].lk]; }) : null }); if (g.t - (B.lkT || 0) > 2) B.lkT = g.t; }
  };
  // ---------- 收到的訊息（掛在組隊訊息 pt 上，不用改連線模組） ----------
  function onMsg(d, from) {
    var g = G();
    if (d.k === 'bs') { var L = {}; (d.lk || []).forEach(function (x) { L[x[0]] = x[1]; });
      d.L.forEach(function (q) { var o = g.others[q[0]] || (g.others[q[0]] = { id: q[0], bot: 1, x: q[2], y: q[3] }); o.m = q[1]; o.tx = q[2]; o.ty = q[3]; o.f = q[4]; o.a = q[5]; o.n = q[6]; o.g = q[7]; o.j = q[8]; o.l = q[9]; o.hp = q[10]; o.hm = q[11]; o.w = q[12]; o.c = q[13]; o.rp = q[14]; o.e = q[15]; o.md = q[16]; o.ct = q[17]; o.cp = q[18]; o.ps = q[19]; o.ow = from; o.seen = g.t;
        if (q[20] && o.a) { o.act = o.act || q[5]; } if (L[q[0]]) { var lk = MW.AV.fix(L[q[0]], o.g); if (!o.lk || MW.AV.key(o.lk) !== MW.AV.key(lk)) MW.AV.preload(lk, o.g); o.lk = lk; } });
      if (B.myCtrl && !g.others[B.myCtrl]) B.myCtrl = null; return true; }
    if (d.k === 'bh') { var hp0 = Q().party; if (hp0 && from === hp0.ldr) HS = d; return true; }
    if (d.k === 'bx') { d.L.forEach(function (id) { delete g.others[id]; if (B.myCtrl === id) B.myCtrl = null; }); return true; }
    if (d.k === 'bf') { if (d.m === g.mapId) { if (d.sb) { var X2 = MW.MSFX; if (MW.J2 && MW.J2.load) MW.J2.load(MW.J2.bun(Math.floor(+d.sb.slice(1) / 10000))); if (!(X2 && X2.add && X2.add(d.sb, 'buff', d.x, d.y, d.f))) g.fxAdd('buff', d.x, d.y, 1, 0); } else if (d.sk) botFx(d.sk, d.fx, d.x, d.y, d.f, d.tx, d.hx, d.hy, d.n, d.hs); else g.fxAdd(d.fx, d.x, d.y, d.f, 0, d.tx); var o2 = g.others[d.b]; if (o2) { o2.act = d.a; o2.actT = g.t; } } return true; }
    if (d.k === 'bc') { var p = Q().party; if (p && p.ldr === me() && p.mem.some(function (m) { return m[0] === from; })) apply(d.b, d.c, d.i, from); return true; }
    if (d.k === 'bi') { var b = find(d.b); if (b && b.ctrl === from) B.inp[d.b] = d.in || {}; return true; }
    if (d.k === 'bk') { B.myCtrl = d.on ? d.b : (B.myCtrl === d.b ? null : B.myCtrl); MW.UI.render(); return true; }
    if (d.k === 'bm') { g.sys(d.t, 'exp'); return true; }
    return false;
  }
  // ---------- 視窗：組隊視窗裡的電腦隊員、點電腦隊員出現的指令視窗 ----------
  function botsShown() { var g = G(), p = Q().party; return p ? p.mem.filter(function (m) { return /^bot:/.test(m[0]); }).map(function (m) { return [m[0], m[1], g.others[m[0]] || {}]; }) : []; }
  B.partyHtml = function () {
    var p = Q().party, H = '<div style="margin-top:8px"><b>電腦隊員（Lv.' + lvNow() + '）</b>', L = botsShown();
    H += L.length ? L.map(function (x) { var o = x[2], c = o.ct; return '<div class="row"><div class="f">' + esc(x[1]) + '　<small>HP ' + (o.hp || 0) + '/' + (o.hm || 0) + '・' + (MODE[o.md] || '自主') + (c ? '・' + (c === me() ? '你在控制' : '有人在控制') : '') + '</small></div>' +
      '<button class="btn g" data-b="win" data-id="' + x[0] + '">指令</button></div>'; }).join('') : '<div class="det">目前沒有電腦隊員</div>';
    H += allHtml();
    if (isLdr()) H += '<div style="margin-top:4px"><small>加入電腦隊員（隊伍最多 30 人，含電腦隊員）：</small><br>' + MW.BOTB.jobs(lvNow()).map(function (j) { return '<button class="btn g" data-b="add" data-id="' + j + '">' + MW.JOBS[j].n + '</button>'; }).join('') + '</div>';
    return H + '</div>';
  };
  function botWin() {
    var id = MW.UI.st.bot, o = G().others[id]; if (!o) return '<div class="win"><h3><span>電腦隊員</span><button data-a="close">✕</button></h3><div class="wb">這個電腦隊員已經離開了。</div></div>';
    var mid = G().mapId, nSpot = /^pq[234]$/.test(mid) ? Q().areaOf(+mid.slice(2)).length : 0, mine = B.myCtrl === id;
    var H = '<div class="det">' + esc(o.n) + '（' + (MW.JOBS[o.j] || {}).n + ' Lv.' + o.l + '）　HP ' + o.hp + '/' + o.hm + '<br>目前：' + (MODE[o.md] || '自主') + (o.ct ? '・' + (o.ct === me() ? '你在控制' : '有人在控制') : '') + (mid === 'pq1' ? '<br>通行券 ' + (o.cp || 0) + ' 張' + (o.ps ? '・有通行證' : '') : '') + '</div>';
    H += '<div style="margin:6px 0">' + [['auto', '自主'], ['hunt', '自主打怪'], ['follow', '跟隨護駕'], ['wait', '待命'], ['pass', '丟出通行證']].map(function (x) { return '<button class="btn' + (o.md === x[0] ? '' : ' g') + '" data-b="' + x[0] + '" data-id="' + id + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (nSpot) H += '<div style="margin:6px 0"><small>站到第幾個' + spotName() + '：</small><br>' + Array.apply(null, Array(nSpot)).map(function (_, i) { return '<button class="btn g" data-b="spot" data-i="' + i + '" data-id="' + id + '">' + (i + 1) + '</button>'; }).join('') + '</div>';
    H += allHtml();
    H += (isLdr() && find(id) ? '<button class="btn g" data-b="del" data-id="' + id + '">移除</button>' : '');
    H += '<div class="det" style="margin-top:6px;font-size:11px;opacity:.75">自主：自己判斷要做什麼。自主打怪：只打怪。跟隨護駕：跟在下指令的人旁邊，打他附近的怪。待命：站著不動。</div>';
    return '<div class="win" style="width:min(96vw,420px)"><h3><span>電腦隊員指令</span><button data-a="close">✕</button></h3><div class="wb">' + H + '</div></div>';
  }
  // ---------- 指令視窗：用原著的 NPC 對話視窗（UtilDlgEx：頭像、名字、藍色選項） ----------
  var NID = 9999900;
  function face(id) { MW.NPCS['o' + NID] = MW.NPCS['o' + NID] || { n: '電腦隊員', art: null }; var o = G().others[id]; if (!o) return NID; var n = NID + 1 + Math.max(0, botsShown().map(function (x) { return x[0]; }).indexOf(id)); if (o) MW.NPCS['o' + n] = { n: o.n, look: Object.assign({}, o.lk || {}, { g: o.g }), art: null }; return n; }
  function ask(npc, text) { var QD = MW.QD; if (!QD || !QD.Ctx) return Promise.reject(); if (QD.busy) QD.close(); QD.busy = true; return new QD.Ctx(npc).menu(text).then(function (v) { return v; }, function () { return -1; }); }
  function done() { MW.QD && MW.QD.close(); }
  B.menu = function () { var L = botsShown(), t = '電腦隊員\r\n'; if (!L.length) t += '目前沒有電腦隊員。\r\n';
    L.forEach(function (x, i) { var o = x[2]; t += '#L' + i + '##b' + x[1] + '#k　Lv.' + (o.l || '') + '　HP ' + (o.hp || 0) + '/' + (o.hm || 0) + '・' + (MODE[o.md] || '自主') + (o.ct ? '・' + (o.ct === me() ? '你在控制' : '有人在控制') : '') + '#l\r\n'; });
    if (L.length) t += '#L100##b全體指令#k#l\r\n'; if (isLdr()) t += '#L101##b加入電腦隊員#k#l';
    ask(face(null), t).then(function (v) { if (v >= 0 && v < L.length) return B.talk(L[v][0]); if (v === 100) return allMenu(); if (v === 101) return addMenu(); done(); }); };
  function addMenu() { var J = MW.BOTB.jobs(lvNow()), t = '要加入哪個職業的電腦隊員？（隊伍最多 30 人，含電腦隊員' + (lvNow() >= 30 ? '' : '；Lv.30 以上可以選二轉職業') + '）\r\n';
    J.forEach(function (j, i) { t += '#L' + i + '##b' + MW.JOBS[j].n + '#k#l\r\n'; }); ask(NID, t).then(function (v) { done(); if (v >= 0 && J[v]) B.add(J[v]); }); }
  function allMenu() { var t = '對所有電腦隊員下指令：\r\n'; ALL.forEach(function (x, i) { t += '#L' + i + '##b' + x[1] + '#k#l\r\n'; }); ask(NID, t).then(function (v) { done(); if (v >= 0 && ALL[v]) B.cmdAll(ALL[v][0]); }); }
  B.talk = function (id) { var o = G().others[id]; if (!o) return; var mid = G().mapId, nSpot = /^pq[234]$/.test(mid) ? Q().areaOf(+mid.slice(2)).length : 0, mine = B.myCtrl === id;
    var t = o.n + '（' + (MW.JOBS[o.j] || {}).n + ' Lv.' + o.l + '）　HP ' + o.hp + '/' + o.hm + '\r\n目前：' + (MODE[o.md] || '自主') + (o.ct ? '・' + (o.ct === me() ? '你在控制' : '有人在控制') : '') + (mid === 'pq1' ? '\r\n通行券 ' + (o.cp || 0) + ' 張' + (o.ps ? '・有通行證' : '') : '') + '\r\n';
    var C = [['auto', '自主（自己判斷要做什麼）'], ['hunt', '自主打怪'], ['follow', '跟隨護駕（跟在你旁邊，打你附近的怪）'], ['wait', '待命'], ['pass', '丟出通行證']];
    if (nSpot) C.push(['spot', '站到第幾個' + spotName()]); if (isLdr() && find(id)) C.push(['del', '移除']); C.push(['all', '全體指令']);
    C.forEach(function (x, i) { t += '#L' + i + '##b' + x[1] + '#k#l\r\n'; });
    ask(face(id), t).then(function (v) { var c = C[v]; if (!c) { done(); return; } if (c[0] === 'all') return allMenu();
      if (c[0] === 'spot') { var t2 = '站到第幾個' + spotName() + '？\r\n'; for (var i = 0; i < nSpot; i++) t2 += '#L' + i + '##b' + (i + 1) + '#k#l　'; return ask(face(id), t2).then(function (k) { done(); if (k >= 0) B.cmd(id, 'spot', k); }); }
      done(); B.cmd(id, c[0]); }); };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-b]'); if (!t) return; var a = t.getAttribute('data-b'), id = t.getAttribute('data-id');
    if (a === 'all') B.cmdAll(id); else if (a === 'add') B.add(id); else if (a === 'win') { MW.UI.st.bot = id; MW.UI.st.win = 'botw'; MW.UI.render(); return; }
    else B.cmd(id, a, a === 'spot' ? +t.getAttribute('data-i') : null);
    MW.UI.render();
  });
  // ---------- 隊長斷線交接（使用者選 A：電腦隊員交給新隊長，從原本的位置、狀態繼續打） ----------
  //   隊長每 2 秒把電腦隊員和組隊任務的狀態送給其他真人隊員；隊長斷線時，新隊長（隊伍名單裡下一位真人）照最後一份接手
  var HS = null, TF = ['atkT', 'cureAt', 'deadT', 'hitT', 'posT', 'replan', 'spdT', 'supT', 'tgtPT', 'tgtT', 'tgtW0', 'wanT', 'rxT0'];   // 這些是遊戲時間（每台電腦不同），接手時要換算
  function snapB(b) { var o = {}; Object.keys(b).forEach(function (k) { var v = b[k]; if (v === null || typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') o[k] = v; }); o.look = b.look; if (b.me) { o.buffs = b.me.buffs; o.pbuffs = b.me.pbuffs; o.st = b.me.st; } return o; }
  setInterval(function () { var p = Q().party, g = G(); if (!p || !g || !isLdr() || !B.list.length || Q().humans(p) < 2) return;
    var d = { k: 'bh', gt: g.t, L: B.list.map(snapB), pq: Q().pq ? Q().pq() : null, lpq: MW.LPQ ? MW.LPQ.state() : null, opq: MW.OPQ ? MW.OPQ.state() : null };
    p.mem.forEach(function (m) { if (m[0] !== me() && !/^bot:/.test(m[0])) NET().send('pt', d, m[0]); }); }, 2000);
  B.adopt = function () { var g = G(), dt = HS ? g.t - HS.gt : 0, got = {}; if (!HS) return got;
    [['pq', Q().pq && Q().pq()], ['lpq', MW.LPQ && MW.LPQ.state()], ['opq', MW.OPQ && MW.OPQ.state()]].forEach(function (x) { var S = HS[x[0]], T = x[1]; if (!S || !T) return;
      Object.keys(S).forEach(function (k) { if (k === 'clr' && T.clr) Object.keys(S.clr || {}).forEach(function (s) { T.clr[s] = T.clr[s] || S.clr[s]; }); else if (k !== 'in') T[k] = S[k]; }); });   // 只有隊長知道的答案、箱子狀態也接過來
    (HS.L || []).forEach(function (s) { if (find(s.id)) { got[s.id] = 1; return; } var b = Object.assign({}, s), hp = s.hp; delete b.buffs; delete b.pbuffs; delete b.st;
      b.me = null; b.lv = 0; b.hm = 1; b.seg = null; b.rope = null; b.goal = null; b.ctrl = null; b.act = null; b.vx = 0; b.vy = 0; b.potT = 0; b.stuck = 0; TF.forEach(function (k) { if (typeof b[k] === 'number' && b[k] > 0) b[k] += dt; });
      scale(b); b.hp = Math.max(1, Math.min(b.hm, hp)); var sh = function (L) { return (L || []).map(function (x) { return Object.assign({}, x, typeof x.until === 'number' && x.until < 1e11 ? { until: x.until + dt } : {}); }); };
      if (s.buffs) b.me.buffs = sh(s.buffs); if (s.pbuffs) b.me.pbuffs = sh(s.pbuffs); if (s.st) b.me.st = s.st;
      if (b.m === 'pq1') { b.role = null; if (!b.pass) b.gave = 0; }   // 第 1 關：交給舊隊長的通行證跟著他離開了，重新分工收集
      if (b.m === g.mapId) { b.seg = g.groundBelow(b.x, b.y - 4); if (b.seg) b.y = b.seg.y; } B.list.push(b); got[b.id] = 1; });
    HS = null; return got; };
  // ---------- 掛上遊戲 ----------
  var hook = setInterval(function () {
    var g = G(), N = NET(), U = MW.UI; if (!g || !g.update || !N || !N.handlers || !N.handlers.pt || !N.handlers.mh || !N.handlers.pk || !N.handlers.pg || !U || !U.render || !MW.R || !MW.R.cv || !document.getElementById('mb_party')) return; clearInterval(hook);
    // 組隊訊息：先看是不是電腦隊員的
    var pt0 = N.handlers.pt; N.on('pt', function (d, from) { if (d && d.k && d.k.charAt(0) === 'b' && d.k !== 'busy' && onMsg(d, from)) return; pt0(d, from); });
    // 有沒有人在打怪：自己出手、隊員的攻擊特效（不含增益）
    var at0 = g.attack; g.attack = function () { var r = at0.apply(this, arguments); if (r) B.fT = g.t; return r; };
    var fx0 = N.handlers.fx; N.on('fx', function (d, from) { if (d && d.k !== 'buff' && d.m === g.mapId && Q().party && Q().party.mem.some(function (x) { return x[0] === from; })) B.fT = g.t; return fx0.apply(this, arguments); });
    // 玩家的隊伍增益也加在電腦隊員身上
    var sd0 = N.send; N.send = function (t, d, to) { if (t === 'j2b' && typeof to === 'string' && /^bot:/.test(to)) { var b = find(to); if (b && d) { MW.BOTB.addBuff(b, d.id, d.l); var X = MW.MSFX; if (X && X.add) X.add(d.id, 'aff', b.x, b.y, b.face); } return; } return sd0.apply(this, arguments); };
    // 負責怪物的人：電腦隊員的傷害、撿東西
    var mh0 = N.handlers.mh; N.on('mh', function (d, from) { if (d.b) { if (d.m === g.mapId && g.auth) g.hitMobs(d.L, d.b); return; } mh0(d, from); });
    var pk0 = N.handlers.pk; N.on('pk', function (d, from) { if (!d.b) { pk0(d, from); return; } if (d.m !== g.mapId || !g.auth) return; var dr = g.drops[d.id]; if (!dr) return; delete g.drops[d.id]; N.send('dr', { m: g.mapId, rm: [d.id], by: d.b }); N.send('pg', { d: dr, b: d.b }, from); });
    var pg0 = N.handlers.pg; N.on('pg', function (d, from) { if (d.b) { var b = find(d.b); if (b) got(b, d.d); return; } pg0(d, from); });
    // 經驗（使用者要求）：電腦隊員的傷害也算隊伍的；只有電腦隊員打倒的怪一樣給真人經驗（電腦不拿），任務擊倒數也算；掉落物誰都能撿
    // 經驗（原著 HeavenMS distributeExperience）：隊伍成員造成的傷害合起來算隊伍的經驗，分給同地圖、等級在範圍內的隊員（怪物等級 ±5、出手隊員等級 ±5）：
    //   每人 0.8×自己等級/範圍內隊員等級總和，傷害最高的隊員再加 0.2；2 人以上每人加 5%×人數 的隊伍加成；電腦隊員算隊員（分到的經驗不給任何人）
    //   任務的擊倒數只算有出手的人（原著 dispatchRaiseQuestMobCount）；掉落物歸屬不算電腦隊員
    var km = g.killMob; g.killMob = function (m) { var dmg = m.dmgBy || {}, P = Q().party, D = MW.MOBS[m.type], mine = me(), inP = function (id) { return P && (id === mine || P.mem.some(function (x) { return x[0] === id; })); };
      var pids = Object.keys(dmg).filter(inP), tot = 0; Object.keys(dmg).forEach(function (k) { tot += dmg[k]; });
      if (!P || !pids.length || !tot || !D) { Object.keys(dmg).forEach(function (k) { if (/^bot:/.test(k)) delete dmg[k]; }); return km.apply(this, arguments); }
      var botHit = pids.some(function (k) { return /^bot:/.test(k); }), pd = 0, mvp = null, mx = 0, hit = {}; pids.forEach(function (k) { pd += dmg[k]; hit[k] = 1; if (dmg[k] > mx) { mx = dmg[k]; mvp = k; } });
      var lvOf = function (id) { return id === mine ? g.me.lv : ((g.others[id] || {}).l || 1); }, iv = [[D.lv - 5, D.lv + 5]]; pids.forEach(function (k) { iv.push([lvOf(k) - 5, lvOf(k) + 5]); });
      var mem = P.mem.map(function (x) { return x[0]; }).filter(function (id) { if (id === mine) return !g.pl.dead; var o = g.others[id]; return o && o.m === g.mapId && o.e !== 'stunned'; })
        .filter(function (id) { var l = lvOf(id); return iv.some(function (r) { return l >= r[0] && l <= r[1]; }); });
      var totL = 0; mem.forEach(function (id) { totL += lvOf(id); }); var bonus = mem.length > 1 ? 0.05 * mem.length : 0, pExp = D.exp * pd / tot;
      // 原本的流程（掉落、隊伍外的人的經驗）照跑：電腦隊員的傷害併成一筆不存在的人（掉落物沒有歸屬），隊員的經驗先不給
      var bd = 0; Object.keys(dmg).forEach(function (k) { if (/^bot:/.test(k)) { bd += dmg[k]; delete dmg[k]; } }); if (bd) dmg['party:bots'] = bd;
      var ge = g.gainExp, N0 = NET(), ns = N0.send, r;
      g.gainExp = function (e, f) { if (f) return; return ge.apply(this, arguments); }; N0.send = function (t, d, to) { if (t === 'xp' && (hit[to] || to === 'party:bots')) return; return ns.apply(this, arguments); };
      try { r = km.apply(this, arguments); } finally { g.gainExp = ge; N0.send = ns; }
      mem.forEach(function (id) { if (/^bot:/.test(id)) return; var e = (0.8 * lvOf(id) / totL + (id === mvp ? 0.2 : 0)) * pExp; e = Math.max(1, Math.round(e * (1 + bonus)));
        var qc = hit[id] || botHit ? m.type : null;   // 使用者要求：電腦隊員打的也算任務擊倒數
        if (id === mine) g.gainExp(e, true, qc); else ns.call(N0, 'xp', { e: e, mob: qc }, id); });
      return r; };
    // 主迴圈：控制電腦隊員時，方向鍵送給電腦隊員，自己的角色不動
    var up0 = g.update; g.update = function (dt) {
      var cid = B.myCtrl, keep = null;
      if (cid && g.me && g.map) { var I = g.input(), x = { l: I.l, r: I.r, u: I.u, d: I.d, j: I.j, atk: I.atk };
        if (find(cid)) B.inp[cid] = x; else if (Q().party && (JSON.stringify(x) !== B.lastIn || g.t - (B.lastInT || 0) > 0.25)) { B.lastIn = JSON.stringify(x); B.lastInT = g.t; N.send('pt', { k: 'bi', b: cid, in: x }, Q().party.ldr); }
        keep = [g.keys, g.touch]; g.keys = {}; g.touch = {}; var o = g.others[cid]; g.camFollow = o && o.m === g.mapId ? o : null; }
      else g.camFollow = null;
      try { up0.apply(this, arguments); } finally { if (keep) { g.keys = keep[0]; g.touch = keep[1]; } }
      B.tick(dt);
    };
    // 視窗
    var r0 = U.render; U.render = function () { if (U.st.win === 'botw') { document.getElementById('winhost').innerHTML = botWin(); return; } return r0.apply(this, arguments); };
    // 點畫面上的電腦隊員 → 指令視窗
    MW.R.cv.addEventListener('pointerdown', function (e) {
      var R = MW.R, wx = e.clientX * R.dpr / R.scale + g.cam.x - R.vw / 2, wy = e.clientY * R.dpr / R.scale + g.cam.y - R.vh / 2;
      var hit = Object.keys(g.others).filter(function (k) { var o = g.others[k]; return o.bot && o.m === g.mapId && Math.abs(wx - o.x) < 26 && wy < o.y + 10 && wy > o.y - 80; })[0];
      if (hit && Q().party && Q().party.mem.some(function (m) { return m[0] === hit; })) B.talk(hit);
    });
    // 視窗開著時更新血量、狀態
    setInterval(function () { if (U.st.win === 'botw') U.render(); }, 1000);
  }, 100);
})();
