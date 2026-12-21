// ==========================================================================
// 原著怪物攻擊（Mob.wz attackN）：攻擊動作、攻擊範圍、飛行的攻擊球、打中效果、怪物身上的效果、區域攻擊的警告、攻擊聲／被打聲
//   資料：mw-moba-<怪物>.js（進到有這種怪物的地圖才下載）；音效 mw-ms-snd3.js（全部怪物的 Damage／Die／Attack／CharDam）
//   做法照原著（參考 Voyage Client 從原著量出的行為）：
//   ‧只有被惹到的怪物（被打過、仇恨中）才會出招；每次出招後隔 2.5～4.5 秒；挑招：先看面向的那一邊，再看另一邊（noFlip 例外）
//   ‧type 0：以怪物為準的方框（lt/rb），attackAfter 時在框內就被打（jumpAttack 只打站在地上的人）
//   ‧type 1：直接打中瞄準的人（出招時要在 sp 起點 r＋10 以內）
//   ‧type 2：攻擊球從 sp 起點朝目標飛完整個 r，飛行時間 r×600／bulletSpeed（沒寫是 100）毫秒，斜度最多 0.6，碰到身體就被打
//   ‧type 3：從 areaCount 格裡隨機挑 attackCount 格，每格先出現 areaWarning，attackAfter 時在格內被打（只有朝左時出這招）
//   ‧傷害：magic 用 MADamage，否則 PADamage；打中效果 hit（attach 跟著角色；其他在身體隨機一點）；CharDamN 聲
//   ‧負責怪物的人（auth）挑招並廣播 'ma'，每個人自己判定有沒有被打到（同原著每個客戶端自己判定）
// ==========================================================================
(function () {
  var MW = window.MW;
  var IDS = [3000000, 3210800, 3230103, 3230200, 4130102, 4130103, 4130104, 4230101, 4230105, 4230106, 4230114, 4230115, 4230122, 5120000, 5120001, 5120002, 5120003, 5150001,
    5200001, 5200002, 6130100, 6130101, 6130200, 6230300, 6230400, 6230500, 6230600, 6230601, 6230602, 6300005, 6300100, 6400100, 7130000, 7130010, 7130100, 7130101, 7130300,
    7140000, 7160000, 8130100, 8140200, 8140300, 8141000, 8141100, 8142000, 8143000, 8150000, 8160000, 8170000, 9000101, 9300003, 9300010, 9300012];
  var VER = 89, HAS = {}, DATA = {}, LD = {}, FX = [], LANDS = [];
  IDS.forEach(function (i) { HAS[i] = 1; });
  var K = MW.MOBATK = { data: DATA, has: HAS };
  window.MW_MOBA_ADD = function (o) { o.im = []; DATA[o.id] = o; o.at.forEach(function (a, i) { a.index = i; }); };
  function G() { return MW.G; }
  function NET() { return MW.NET; }
  function me() { return (NET() && NET().me) || 'me'; }
  function img(o, i) { var m = o.im[i]; if (!m) { m = o.im[i] = new Image(); m.src = o.I[i]; } return m.complete && m.naturalWidth ? m : null; }
  function mobId(m) { var D = MW.MOBS[m.type]; return D && D.id; }
  function dataOf(m) { var id = mobId(m); return id != null ? DATA[id] : null; }
  function need(id) { if (!HAS[id] || LD[id]) return; LD[id] = 1; var s = document.createElement('script'); s.src = 'mw-moba-' + id + '.js?v=' + VER; document.head.appendChild(s); }
  function dur(fr) { var t = 0; fr.forEach(function (f) { t += f[3]; }); return t; }
  // 動畫在 ms 毫秒時的那一格與透明度；loop=false 播完回傳 null
  function frameAt(fr, ms, loop) { var tot = dur(fr); if (loop) ms = ms % tot; else if (ms >= tot) return null;
    for (var i = 0; i < fr.length; i++) { if (ms < fr[i][3]) break; ms -= fr[i][3]; } i = Math.min(i, fr.length - 1); var f = fr[i], k = Math.min(1, ms / f[3]);
    return { f: f, al: Math.max(0, Math.min(1, (f[4] + (f[5] - f[4]) * k) / 255)) }; }
  function drawFr(c, o, F, x, y, flip, ang) { var im = img(o, F.f[0]); if (!im) return; c.save(); c.globalAlpha *= F.al; c.translate(Math.round(x), Math.round(y)); if (ang) c.rotate(ang); if (flip) c.scale(-1, 1); c.drawImage(im, -F.f[1], -F.f[2]); c.restore(); }
  function body(x, y) { return { l: x - 22, r: x + 22, t: y - 65, b: y }; }
  function meet(a, b) { return a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b; }
  // 原著：射程是從起點往前、每 20 像素一格、越遠越寬（每格高 ±距離/4）的楔形
  function wedge(sx, ex, sy, B) { var x = sx, d = 0; for (var n = 0; n < 200; n++) { if (sx <= ex ? !(x < ex) : !(ex < x)) return false; var s, h;
      if (sx <= ex) { h = Math.trunc((x - sx) / 4); s = { l: x, r: Math.min(x + 20, ex) }; x += 20; } else { h = Math.trunc(d / 4); s = { l: Math.max(x - 20, ex), r: x }; x -= 20; d += 20; }
      s.t = sy - h; s.b = sy + h + 1; if (meet(s, B)) return true; } return false; }
  function box(a, m, f) { var R = a.rng || {}, lt = R.lt || [0, 0], rb = R.rb || [0, 0], x = Math.round(m.x), y = Math.round(m.y);
    return f ? { l: x + lt[0], r: x + rb[0], t: y + lt[1], b: y + rb[1] } : { l: x - rb[0], r: x - lt[0], t: y + lt[1], b: y + rb[1] }; }
  function floorNear(x, y1, y2) { var g = G(), s = g.groundBelow && g.groundBelow(x, y1); return s && s.y <= y2 ? Math.round(s.y) : null; }
  function picks(start, count, most) { var out = []; for (var left = most; left > 0;) { var take = Math.min(left, count), pool = []; for (var i = 0; i < count; i++) pool.push(start + i);
      for (i = 0; i < take; i++) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); left -= take; if (!count) break; } return out; }
  function who(id) { var g = G(); if (id === me()) return g.pl.dead ? null : g.pl; var o = g.others[id]; return o && (!o.m || o.m === g.mapId) ? o : null; }
  // ---------- 挑招（負責怪物的人） ----------
  function pick(m, o, tid) {
    var P = who(tid); if (!P) return null; var B = body(P.x, P.y), f0 = m.dir < 0 ? 1 : 0, noFlip = !!o.noFlip, x = Math.round(m.x), y = Math.round(m.y), ok = [];
    var dark = tid === me() && G().buff('dark');
    o.at.forEach(function (a) { if (a.type == null || !a.rng) return; if (dark && !a.magic) return; var R = a.rng, side = null, data = 0;
      if (a.type === 0) { var L = box(a, m, 1), Rb = box(a, m, 0); side = f0 ? (meet(L, B) ? 1 : !noFlip && meet(Rb, B) ? 0 : null) : (meet(Rb, B) ? 0 : meet(L, B) ? 1 : null); }
      else if (a.type === 1 || a.type === 2) { var spx = (R.sp || [0, 0])[0], sy = y + (R.sp || [0, 0])[1], r = R.r || 0;
        var Lw = function () { return wedge(x + spx, x + spx - r, sy, B); }, Rw = function () { return wedge(x - spx, x - spx + r, sy, B); };
        side = f0 ? (Lw() ? 1 : !noFlip && Rw() ? 0 : null) : (Rw() ? 0 : Lw() ? 1 : null);
        if (side !== null && a.type === 2) { if (!a.ball) side = null; else { var mid = Math.trunc((B.l + B.r) / 2), tx = side ? Math.max(B.r - 10, mid) : Math.min(B.l + 10, mid);
          var ty = sy < B.t + 10 ? B.t + 10 : sy > B.b - 10 ? B.b - 10 : Math.trunc((B.t + B.b) / 2); data = [Math.round(tx), Math.round(ty)]; } } }
      else if (a.type === 3 && (G().t - (m.areaT || -9)) > 2.5) { var st = R.start || 0, cnt = R.areaCount || 0, most = R.attackCount || 0, lt = R.lt || [0, 0], rb = R.rb || [0, 0], w = rb[0] - lt[0], f = 1;
        var span = { l: x + w * st, r: x + w * (st + cnt), t: y + lt[1], b: y + rb[1] };   // 原著：朝左時格子照 start 往右排（朝右時排出來的範圍是反的，打不到人）
        if (meet(span, B)) { data = picks(st, cnt, most).filter(function (k) { return floorNear(x + (k * w + Math.trunc(w / 2)), y - 100, y + 100) !== null; }); if (data.length) side = f; } }
      if (side !== null) ok.push({ a: a, f: noFlip ? 1 : side, data: data }); });
    return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
  }
  K._pick = function (m, tid) { var o = dataOf(m); return o ? pick(m, o, tid) : "nodata"; };
  function tryAttack(m, dt) {
    var g = G(), o = dataOf(m); if (!o || m.dead || m.atk || o.notAttack || m.flee || m.doomT > g.t) return;   /* m.flee：頭目組隊任務特殊召喚逃離中，不停下來出招 */
    if ((m.atkCd = (m.atkCd == null ? 1 : m.atkCd) - dt) > 0) return;
    var tid = m.aggro && m.aggroT > g.t ? m.aggro : null;
    if (!tid && o.first) { var P = g.pl; if (!P.dead && Math.abs(P.x - m.x) < 400 && Math.abs(P.y - m.y) < 200) tid = me(); }
    if (!tid) return;
    var p = pick(m, o, tid); if (!p) { m.atkCd = 0.3; return; }
    m.atkCd = 2.5 + Math.random() * 2;
    var msg = { m: g.mapId, id: m.id, k: p.a.index, f: p.f, tg: tid, d: p.data, x: Math.round(m.x), y: Math.round(m.y) };
    start(msg); NET().send('ma', msg);
  }
  // ---------- 出招（每個人都跑）：動作、效果、要打的位置 ----------
  function start(d) {
    var g = G(); if (d.m !== g.mapId) return; var m = g.mobs[d.id]; if (!m || m.dead) return; var o = dataOf(m); if (!o) { need(mobId(m)); return; }
    var a = o.at[d.k]; if (!a) return; var f = d.f, x = d.x != null ? d.x : Math.round(m.x), y = d.y != null ? d.y : Math.round(m.y);
    m.dir = f ? -1 : 1; m.atk = { a: a, t0: g.t, end: g.t + dur(a.fr) / 1000 }; m.st = 'stand';
    var S = MW.SND, e = S && S.mob && S.mob[o.id]; if (e && e['Attack' + a.n] && near(x, y)) S.play(e['Attack' + a.n]);
    var R = a.rng || {}, at = (a.after || 0) / 1000, sx = x + (f ? 1 : -1) * ((R.sp || [0, 0])[0]), sy = y + ((R.sp || [0, 0])[1]);
    if (a.eff) a.eff.forEach(function (fr) { FX.push({ o: o, fr: fr, t0: g.t + (a.eA || 0) / 1000, mob: m, flip: !f }); });
    if (a.type === 0) LANDS.push({ o: o, a: a, m: m, at: g.t + at, rect: box(a, { x: x, y: y }, f) });
    else if (a.type === 1) { var T = who(d.tg), ok = true;
      if (T) { var B = body(T.x, T.y), mid = Math.trunc((B.l + B.r) / 2), nx = f ? Math.max(B.r - 10, mid) : Math.min(B.l + 10, mid), ny = Math.min(Math.max(sy, B.t), B.b); if (Math.hypot(nx - sx, ny - sy) > Math.abs(R.r || 0) + 10) ok = false; }
      if (ok) LANDS.push({ o: o, a: a, m: m, at: g.t + at, tg: d.tg }); }
    else if (a.type === 2 && a.ball && d.d) { var tx = d.d[0], ty = d.d[1], fwd = f ? sx - tx : tx - sx, dy = ty - sy;
      if (fwd <= 0) { tx = f ? sx - 1 : sx + 1; ty = sy; dy = 0; fwd = 1; }
      if (Math.abs(Math.trunc(dy / fwd)) > 0.6) { ty = Math.trunc(sy + (dy > 0 ? fwd : -fwd) * 0.6); dy = ty - sy; }
      var r = R.r || 0, kk = r / Math.sqrt(fwd * fwd + dy * dy), ex = Math.trunc((tx - sx) * kk + sx), ey = Math.trunc(dy * kk + sy), ms = Math.trunc(r * 600 / (a.bs || 100));
      var ddx = ex - sx, ddy = ey - sy, deg = Math.atan2(-ddy, -ddx) * 180 / Math.PI, flip = deg > 90 || deg < -90;
      LANDS.push({ o: o, a: a, m: m, ball: 1, s: g.t + at, e: g.t + at + ms / 1000, sx: sx, sy: sy, ex: ex, ey: ey, flip: flip, ang: flip ? Math.atan2(ddy, ddx) : Math.atan2(-ddy, -ddx) }); }
    else if (a.type === 3 && d.d && d.d.length) { var lt = R.lt || [0, 0], rb = R.rb || [0, 0], w = rb[0] - lt[0]; m.areaT = g.t;
      d.d.forEach(function (k) { var cx = x + (k * w + Math.trunc(w / 2)) * (f ? 1 : -1), fy = floorNear(cx, y - 100, y + 100); if (fy === null) return;
        var rect = f ? { l: cx + lt[0], r: cx + rb[0], t: fy + lt[1], b: fy + rb[1] } : { l: cx - rb[0], r: cx - lt[0], t: fy + lt[1], b: fy + rb[1] };
        LANDS.push({ o: o, a: a, m: m, at: g.t + at, rect: rect }); if (a.warn) FX.push({ o: o, fr: a.warn, t0: g.t, x: rect.l + Math.trunc(w / 2), y: rect.b }); }); }
  }
  function near(x, y) { var g = G(); return Math.abs(g.pl.x - x) < 900 && Math.abs(g.pl.y - y) < 700; }
  // ---------- 打中 ----------
  function canHurt(m) { var g = G(), P = g.pl; return !P.dead && !(P.inv > 0) && !g.map.safe && m && !m.dead; }
  function hurt(L) {
    var g = G(), P = g.pl, a = L.a, o = L.o, power = a.magic ? (a.mad != null ? a.mad : o.mad) : (a.pad != null ? a.pad : o.pad);
    if (!a.magic && g.buff('dark')) return;
    var m = L.m; if (m.disT > g.t && !a.magic) power += m.disX || 0;
    g.hurt(Math.max(1, power), m.x, a.magic ? 1 : 0, m);
    hitFx(o, a, P, m.x, me()); NET().send('mah', { m: g.mapId, mt: mobId(m), k: a.index, mx: Math.round(m.x) });
    var S = MW.SND, e = S && S.mob && S.mob[o.id]; if (e && e['CharDam' + a.n]) S.play(e['CharDam' + a.n]);
  }
  // 電腦隊員也會被怪物的招式打中（跟玩家一樣扣血、會倒下；mw-bot.js 的 BOT.hurt）
  function pow(L) { var a = L.a, o = L.o, p = a.magic ? (a.mad != null ? a.mad : o.mad) : (a.pad != null ? a.pad : o.pad); if (L.m.disT > G().t && !a.magic) p += L.m.disX || 0; return Math.max(1, p); }
  function botsIn(test) { var B = MW.BOT; if (!B || !B.hurt || !B.list) return []; return B.list.filter(function (b) { return !b.dead && test(body(b.x, b.y), b); }); }
  function hurtBot(L, b) { if (MW.BOT.hurt(b, pow(L), L.m.x, L.a.magic)) hitFx(L.o, L.a, { x: b.x, y: b.y, face: b.face }, L.m.x, null); }
  function hitFx(o, a, P, mx, pid) {
    if (!a.hit) return; var knock = mx > P.x ? -1 : 1;
    if (a.attach) FX.push({ o: o, fr: a.hit, t0: G().t, pid: pid, flip: (P.face || P.f || 1) > 0 });
    else if (a.attachF) FX.push({ o: o, fr: a.hit, t0: G().t, pid: pid, flip: mx > P.x });
    else FX.push({ o: o, fr: a.hit, t0: G().t, x: P.x - 22 + Math.floor(Math.random() * 44), y: P.y - 65 + Math.floor(Math.random() * 65), flip: knock > 0 });
  }
  function step() {
    var g = G(), P = g.pl;
    LANDS = LANDS.filter(function (L) {
      if (!g.mobs[L.m.id] && !L.ball) return false;
      if (L.ball) { if (g.t >= L.e) return false; if (g.t < L.s) return true; if (L.hit) return true;
        var k = (g.t - L.s) / Math.max(0.001, L.e - L.s), bx = L.sx + (L.ex - L.sx) * k, by = L.sy + (L.ey - L.sy) * k, B = body(P.x, P.y);
        if (canHurt(L.m) && bx >= B.l && bx < B.r && by >= B.t && by < B.b) { L.hit = 1; hurt(L); return false; }
        var hb = !L.m.dead && botsIn(function (Q) { return bx >= Q.l && bx < Q.r && by >= Q.t && by < Q.b; })[0]; if (hb) { L.hit = 1; hurtBot(L, hb); return false; } return true; }
      if (g.t < L.at) return true;
      if (L.a.tremble && MW.V83FX && MW.V83FX.shake) MW.V83FX.shake(30);
      if (L.tg == null && L.m && !L.m.dead && !g.map.safe) botsIn(function (Q) { return meet(L.rect, Q) && (L.a.type !== 0 || !L.a.jump); }).forEach(function (b) { hurtBot(L, b); });
      if (!canHurt(L.m)) return false;
      var hit = L.tg != null ? L.tg === me() : (meet(L.rect, body(P.x, P.y)) && (L.a.type !== 0 || !L.a.jump || !!P.seg));
      if (hit) hurt(L); return false; });
    Object.keys(g.mobs).forEach(function (k) { var m = g.mobs[k]; if (m.atk && (g.t >= m.atk.end || m.dead)) m.atk = null; });
  }
  // ---------- 畫 ----------
  // 怪物身體：出招時換成攻擊動作（mw-render.js drawMobs 呼叫）；回傳 true 表示已畫
  K.draw = function (c, m, x, y, face) {
    if (!m.atk || m.dead) return false; var o = dataOf(m); if (!o) return false; var F = frameAt(m.atk.a.fr, (G().t - m.atk.t0) * 1000, false); if (!F || !img(o, F.f[0])) return false;
    var al = c.globalAlpha; c.globalAlpha = 1; drawFr(c, o, F, x, y, face < 0); c.globalAlpha = al; return true;
  };
  // 效果層（攻擊球、打中效果、怪物身上效果、警告）：畫在角色上面
  K.fx = function (c) {
    var g = G(); c.save(); c.globalAlpha = 1;
    LANDS.forEach(function (L) { if (!L.ball || g.t < L.s) return; var k = (g.t - L.s) / Math.max(0.001, L.e - L.s), F = frameAt(L.a.ball, (g.t - L.s) * 1000, true);
      if (F) drawFr(c, L.o, F, L.sx + (L.ex - L.sx) * k, L.sy + (L.ey - L.sy) * k, L.flip, L.ang); });
    FX = FX.filter(function (e) { if (g.t < e.t0) return true; var F = frameAt(e.fr, (g.t - e.t0) * 1000, false); if (!F) return false; var x = e.x, y = e.y, fl = e.flip;
      if (e.mob) { if (!g.mobs[e.mob.id]) return false; x = e.mob.x; y = e.mob.y + (e.mob.yo || 0); }
      if (e.pid) { var P = e.pid === me() ? g.pl : g.others[e.pid]; if (!P) return false; x = P.x; y = P.y; }
      drawFr(c, e.o, F, x, y, fl); return true; });
    c.restore();
  };
  // ---------- 接上遊戲 ----------
  var hook = setInterval(function () {
    var g = G(), N = NET(); if (!g || !g.update || !N || !N.on || !g.hurt || !MW.R || !MW.R.draw) return; clearInterval(hook);
    var up = g.update, chk = 0, sndLd = 0;
    g.update = function (dt) { var r = up.apply(this, arguments); if (!g.me || !g.map) return r;
      if (!sndLd && g.mapId) { sndLd = 1; setTimeout(function () { var s = document.createElement('script'); s.src = 'mw-ms-snd3.js?v=' + VER; document.head.appendChild(s); }, 3000); }
      if ((chk -= dt) <= 0) { chk = 0.5; Object.keys(g.mobs).forEach(function (k) { var id = mobId(g.mobs[k]); if (id != null) need(id); }); (g.map.spawns || []).forEach(function (s) { var D = MW.MOBS[s[0]]; if (D) need(D.id); }); }
      if (K.mapId !== g.mapId) { K.mapId = g.mapId; LANDS = []; FX = []; }
      if (g.auth) Object.keys(g.mobs).forEach(function (k) { tryAttack(g.mobs[k], dt); });
      step(); return r; };
    N.on('ma', function (d) { start(d); });
    N.on('mah', function (d, from) { if (d.m !== g.mapId) return; var D = null; Object.keys(MW.MOBS).some(function (k) { if (MW.MOBS[k].id === d.mt) { D = MW.MOBS[k]; return true; } }); var o = D && DATA[D.id], P = g.others[from]; if (!o || !P) return; var a = o.at[d.k]; if (a) hitFx(o, a, P, d.mx, from); });
  }, 50);
})();
