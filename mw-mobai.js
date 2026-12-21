// 怪物 AI（照原著用戶端的怪物控制，對照 Voyage-Client map.js 的 aiWalk／aiJump／planFlyPath）
//   每 90 毫秒做一次決定（原著 MOB_STEP），移動每一格畫面都算
//   走路怪：沒人打牠時每 1～3 秒決定往左、往右或站著（機會一樣）；追人時每 0.72～1.2 秒決定一次，
//           只有原本站著或離目標左右 100 以上才轉向目標；走到平台邊 20 停下
//   會跳的怪（有 jump 和 move 動作）：沒人打牠時每次決定有 1/5 跳一下；追人時目標在上面另一個平台、
//           而且自己在那個平台的左右範圍內，每一步有 1/3 跳；走到平台邊會跳
//   會飛的怪：在地圖的平台上方飛來飛去（平台上方 50～下方 9 的點）；追人時飛到目標左右 120、上下 40 內的點
//   速度：走路＝125 ×（100＋speed）%，追擊動作用 chaseSpeed，飛行＝200 ×（100＋flySpeed）%（都限 10～140%）
//   資料：tools/build_mobai.py 從 Mob.wz 產生 {id:[旗標(1 飛 2 跳 4 追擊動作), flySpeed, chaseSpeed]}
(function () {
  var DAT = {"210100":[2,0,0],"1210100":[2,0,0],"1210101":[2,0,0],"1210102":[2,0,0],"1210103":[2,0,0],"2220100":[2,0,0],"2230100":[2,0,0],"2230101":[2,0,0],"2230102":[2,0,0],"2230131":[2,0,0],"2300100":[1,5,0],"3000005":[2,0,0],"3110101":[2,0,0],"3210100":[2,0,0],"3210200":[2,0,0],"3210201":[2,0,0],"3210202":[2,0,0],"3210203":[2,0,0],"3210206":[1,-35,0],"3210800":[2,0,0],"3230100":[2,0,0],"3230101":[2,0,0],"3230103":[2,0,0],"3230200":[2,0,0],"3230302":[2,0,0],"3230303":[1,-25,0],"3230304":[1,-10,0],"3230307":[1,-10,0],"3230308":[1,-20,0],"4090000":[2,0,0],"4230100":[2,0,0],"4230101":[2,0,0],"4230102":[2,0,0],"4230103":[2,0,0],"4230106":[2,0,0],"4230125":[2,0,0],"4230126":[2,0,0],"4230400":[2,0,0],"5120000":[2,0,0],"5120001":[2,0,0],"5120002":[2,0,0],"5120003":[2,0,0],"5300100":[1,10,0],"6130101":[2,0,0],"6230100":[2,0,0],"6300005":[2,0,0],"7130000":[2,0,0],"8150000":[1,10,0],"9000001":[2,0,0],"9000100":[2,0,0],"9000101":[2,0,0],"9000200":[2,0,0],"9000201":[2,0,0],"9000300":[2,0,0],"9000301":[2,0,0],"9300007":[2,0,0],"9300012":[2,0,0],"9300040":[2,0,0],"9300041":[2,0,0],"9300042":[2,0,0],"9300044":[2,0,0],"9300045":[2,0,0],"9300046":[2,0,0],"9300047":[2,0,0],"9300050":[1,-40,0],"9300051":[2,0,0],"9300052":[2,0,0],"9300053":[2,0,0],"9300171":[2,0,0]};
  var STEP = 0.09, WALK = 125, JUMP = 555, GRAV = 2000, MAXF = 670;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function aiSteps(b, s) { return Math.floor((b + rnd(s)) / 90); }
  function clampS(v) { return Math.max(10, Math.min(140, v)); }
  function info(D) { return DAT[String(D.id)] || [0, 0, 0]; }
  function G() { return MW.G; }
  // 原著怪物在整條相連的地面上走（mw-msmap.js 同樣的合併法：相連、高低差 6 以內的踏板算同一條）
  function grp(s) { if (!s) return null; if (s._grp) return s._grp; var g = G(), x0 = s.x0, x1 = s.x1, y = s.y, go = true;
    while (go) { go = false; g.segs.forEach(function (q) { if (Math.abs(q.y - y) <= 6) { if (q.x1 >= x0 - 2 && q.x0 < x0) { x0 = q.x0; go = true; } if (q.x0 <= x1 + 2 && q.x1 > x1) { x1 = q.x1; go = true; } } }); }
    return (s._grp = { x0: x0, x1: x1, y: y }); }
  function segOf(x, y) { var g = G(); return grp(g.segAt(x, y, 3)); }
  function walkSpeed(m, D) { var I = info(D), base = D.speed;   // D.speed 已是 100＋speed
    if (m.chase && (I[0] & 4)) base = 100 + I[2]; return WALK * clampS(base) / 100; }
  function tgtPos(id) { var g = G(); if (!id) return null; if (MW.J3P && MW.J3P[id]) { var q = MW.J3P[id]; return { x: q.x, y: q.y, seg: segOf(q.x, q.y) }; }   /* 三轉替身術 */ if (id === ((MW.NET && MW.NET.me) || 'me')) return { x: g.pl.x, y: g.pl.y, seg: grp(g.pl.seg) }; var o = g.others[id]; return o ? { x: o.x, y: o.y, seg: segOf(o.x, o.y) } : null; }
  function lim(s) { var a = s.x0 + 20, b = s.x1 - 20; if (b < a) { a = b = (s.x0 + s.x1) / 2; } return [a, b]; }
  function setSeg(m, s) { s = grp(s); m.seg = s; m.x0 = s.x0 + 15; m.x1 = s.x1 - 15; if (m.x1 < m.x0) m.x0 = m.x1 = (s.x0 + s.x1) / 2; }
  function bounds() { var g = G(), B = g._mobB; if (B && B.map === g.mapId) return B; var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; g.segs.forEach(function (s) { x0 = Math.min(x0, s.x0); x1 = Math.max(x1, s.x1); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); }); return (g._mobB = { map: g.mapId, x0: x0, x1: x1, y0: y0 - 200, y1: y1 + 20 }); }
  function jumpNow(m, D) { if (m.air) return; var v = walkSpeed(m, D); m.air = 1; m.y -= 1; m.vy = -JUMP; m.vx = m.dir && m.want ? m.dir * v : 0; m.jumpY = Math.round(m.y + 1); m.st = 'move'; }
  // 空中：重力 2000、最快落下 670；只能落在自己原本平台和目前平台合起來的左右範圍內（原著 jumpRange）
  function fall(m, dt) {
    var g = G(), ny; m.vy = Math.min(MAXF, (m.vy || 0) + GRAV * dt); ny = m.y + m.vy * dt; m.x += (m.vx || 0) * dt;
    var h = m.home || m.seg, c = m.seg || h; if (h && c) { var a = Math.min(h.x0, c.x0) + 20, b = Math.max(h.x1, c.x1) - 20; if (b > a) m.x = Math.max(a, Math.min(b, m.x)); }
    if (m.vy > 0) { var best = null; g.segs.forEach(function (s) { if (m.x >= s.x0 && m.x <= s.x1 && s.y >= m.y - 1 && s.y <= ny && (!best || s.y < best.y)) best = s; }); if (best) { m.y = best.y; m.air = 0; m.vy = 0; m.vx = (m.vx || 0) / 2; setSeg(m, best); if (m.jumped && Math.round(m.y) === m.jumpY) { m.dir = -m.dir; } m.jumped = 0; return; } }
    m.y = ny; var B = bounds(); if (m.y > B.y1 + 400) { var s = m.home || m.seg; if (s) { m.y = s.y; m.x = (s.x0 + s.x1) / 2; m.air = 0; m.vy = 0; setSeg(m, s); } }
  }
  function walkDecide(m, t) {
    if (!t) { m.aiT = aiSteps(1000, 2000); var d = rnd(3) - 1; m.want = d !== 0; if (d) m.dir = d; m.chase = 0; return; }
    m.aiT = aiSteps(800, 400); m.chase = 1;
    if (!m.want || Math.abs(Math.trunc(m.x - t.x)) > 99) { m.dir = m.x <= t.x ? 1 : -1; } m.want = true;
  }
  function stepWalk(m, D, t, canJump) {
    if (canJump) {
      if (!t) { if (m.aiT < 1) { if (rnd(5) === 0) { m.jumped = 1; jumpNow(m, D); } else walkDecide(m, null); } m.aiT--; return; }
      var ts = t.seg; if (ts && ts !== m.seg && t.y < m.y && m.x > ts.x0 && m.x < ts.x1 && rnd(3) === 0) { m.want = false; m.aiT = 0; m.jumped = 1; jumpNow(m, D); m.aiT--; return; }
    }
    if (m.aiT < 1) walkDecide(m, t); m.aiT--;
  }
  function moveWalk(m, D, dt, canJump) {
    var s = m.seg; if (!s) return; var L = lim(s), v1 = m.want ? m.dir * walkSpeed(m, D) : 0;
    m.vx = v1; var nx = m.x + v1 * dt;
    if (v1 && (nx < L[0] || nx > L[1])) { m.x = Math.max(L[0], Math.min(L[1], nx)); if (canJump && !m.air) { m.jumped = 1; jumpNow(m, D); return; } m.dir = nx < L[0] ? 1 : -1; if (m.chase) m.aiT = Math.min(m.aiT, 1); return; }
    m.x = nx; m.st = v1 ? 'move' : 'stand';
  }
  // ---------- 會飛的怪 ----------
  function stepFly(m, D, t) {
    var F = m.fly || (m.fly = { has: 0, tx: 0, ty: 0, counter: 0, seg: null, chase: null }), I = info(D), max = 200 * clampS(100 + I[1]) / 100, g = G();
    if (m.aggro !== F.chase) { F.chase = m.aggro; F.has = 0; F.counter = 0; F.seg = null; }
    if (F.has) {
      m.inX = Math.abs(Math.trunc(F.tx - m.x)) >= 10 ? (F.tx >= m.x ? 1 : -1) : 0;
      if (Math.abs(Math.trunc(F.ty - m.y)) < 10) m.inY = 0; else if (F.ty < m.y) { m.inY = -1; m.vy = -max; } else m.inY = 1;
      var ix = Math.trunc(m.x), iy = Math.trunc(m.y);
      if (ix >= F.tx - 11 && ix < F.tx + 11 && iy >= F.ty - 11 && iy < F.ty + 11) F.has = 0;
      else if (t && !(t.x >= F.tx - 150 && t.x < F.tx + 150 && t.y >= F.ty - 150 && t.y < F.ty + 150)) F.has = 0;
    }
    if (!F.has && t) {
      if (F.counter === 0) F.counter = rnd(60) + 60;
      F.tx = Math.trunc(t.x) + rnd(240) - 120; F.ty = Math.trunc(t.y) + rnd(80) - 40; F.counter--; F.has = 1;
      if (F.counter <= 0) { m.aggro = null; m.aggroT = 0; F.chase = null; }
    } else if (!F.has && g.segs.length) {
      if (F.counter <= 0 || !F.seg) { F.seg = g.segs[rnd(g.segs.length)]; F.counter = (F.seg.x1 - F.seg.x0 + 40 + rnd(200)) >> 3; }
      var s = F.seg; F.tx = Math.trunc(s.x0 + rnd(Math.max(1, Math.trunc(s.x1 - s.x0)))); F.ty = Math.trunc(s.y + rnd(60) - 50); F.counter--; F.has = 1;
    }
    m.flyMax = max;
  }
  function moveFly(m, dt) {
    m.vx = m.vx || 0; m.vy = m.vy || 0; if (!isFinite(m.y)) m.y = 0;
    var max = m.flyMax || 200, inX = m.inX || 0, inY = m.inY || 0;
    if (inX) { m.vx = (m.vx || 0) + inX * 1200 * dt; if (Math.abs(m.vx) > max) m.vx = inX * max; m.dir = inX; }
    else { var b = 1000 * dt; m.vx = Math.abs(m.vx || 0) <= b ? 0 : (m.vx - Math.sign(m.vx) * b); }
    if (inY === 0) { var tv = 0.3 * max, d = 1200 * dt; m.vy = (m.vy || 0) < tv ? Math.min(tv, m.vy + d) : Math.max(tv, m.vy - d); }   // 在目標點 10 以內：慢慢下沉 0.3 倍速度（盤旋）
    else if (inY > 0) m.vy = Math.min(max, (m.vy || 0) + 1200 * dt);
    m.x += m.vx * dt; m.y += m.vy * dt;
    var B = bounds(); if (m.x < B.x0) { m.x = B.x0; if (m.fly) m.fly.has = 0; } if (m.x > B.x1) { m.x = B.x1; if (m.fly) m.fly.has = 0; } if (m.y < B.y0) { m.y = B.y0; if (m.fly) m.fly.has = 0; } if (m.y > B.y1) { m.y = B.y1; if (m.fly) m.fly.has = 0; }
    m.st = 'move'; m.yo = 0;
  }
  MW.MOBAI = { dat: DAT,
    fall: fall,
    // 回傳 true＝已處理（mw-game.js mobAI 的走路／跳躍改由這裡做）
    step: function (m, dt, D, tgt) {
      var I = info(D), fly = !!(I[0] & 1) || !!D.fly, canJump = !!(I[0] & 2) && !fly, g = G();
      if (!m.seg) { var s0 = grp(g.segAt(m.x, m.y, 3) || g.groundBelow(m.x, m.y - 5)); if (s0) { m.seg = s0; if (!m.home) m.home = s0; } }
      if (!m.home) m.home = m.seg;
      if (fly && !m.flyInit) { m.flyInit = 1; var B = bounds(); m.x0 = B.x0; m.x1 = B.x1; m.y -= 30; }
      var t = tgtPos(tgt); if (t && m.flee) t = { x: m.x + (m.x >= t.x ? 200 : -200), y: t.y, seg: m.seg }; if (!t) m.chase = 0;   /* m.flee：往目標的反方向走（頭目組隊任務的特殊召喚） */
      m.aiAcc = (m.aiAcc || 0) + dt; if (m.aiT == null) m.aiT = 0;
      while (m.aiAcc >= STEP) { m.aiAcc -= STEP; if (fly) stepFly(m, D, t); else if (!m.air) stepWalk(m, D, t, canJump); }
      if (fly) { moveFly(m, dt); return true; }
      if (m.air) { fall(m, dt); return true; }
      moveWalk(m, D, dt, canJump); return true;
    }
  };
})();
