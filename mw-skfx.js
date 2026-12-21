// ==========================================================================
// 二轉技能的原著特效（補齊）：
//   ‧怪物身上的狀態特效（Skill.wz 的 mob）：中毒泡泡、昏迷星星、緩速、壓制……持續時間內在怪物頭上循環播放；
//     中毒染綠、冰凍染冰藍並停住（原著把怪物的圖乘上顏色）；同地圖每個人都看得到（連線 sst）
//   ‧第二層施放特效 effect0（例如傷害反擊、神通術、背旋踢）跟 effect 一起播
//   ‧橡木偽裝：變成原著的木桶（Morph.wz 1002：站、走、跳、趴、坐、梯子、繩子），別人也看得到
//   ‧飛翔：持續時間內身上播原著的翅膀（special），結束時播 finish
// ==========================================================================
(function () {
  var MW = window.MW, VER = 99;
  var MOBFX = {}, FX0 = {}, SPEC = {}, FIN = {}, IM = {}, MORPHS = {}, mload = {};
  function F() { return window.MW_FX; }
  function img(k) { var i = IM[k]; if (!i) { var u = (k.charAt(0) === '#' ? (function () { var p = k.slice(1).split('|'), M = MORPHS[p[0]]; return M && M.img[p[1]]; })() : F() && F().img[k]); if (!u) return null; i = IM[k] = new Image(); i.src = u; } return i.complete && i.naturalWidth ? i : null; }
  function dur(s) { var t = 0; s.forEach(function (f) { t += f[3]; }); return t; }
  function at(s, ms, loop) { var T = dur(s); if (!T) return null; if (loop) ms = ms % T; else if (ms >= T) return null; for (var i = 0; i < s.length; i++) { if (ms < s[i][3]) return [s[i], ms / s[i][3]]; ms -= s[i][3]; } return [s[s.length - 1], 1]; }
  function drawF(c, fp, x, y, flip, pre) { if (!fp) return; var f = fp[0], im = img((pre || '') + f[0]); if (!im) return; c.save(); c.translate(Math.round(x), Math.round(y)); if (flip) c.scale(-1, 1);
    if (f.length > 4 && f[4] != null) c.globalAlpha *= Math.max(0, Math.min(1, (f[4] + (f[5] - f[4]) * fp[1]) / 255)); c.drawImage(im, -f[1], -f[2]); c.restore(); }
  // ---------- 素材：攔下技能包裡 job2 沒用到的部分 ----------
  var add0 = window.MW_SK_ADD;
  window.MW_SK_ADD = function (o) {
    var r = add0 && add0.apply(this, arguments), pre = o.b + ':';
    function seq(L) { return L && L.length ? L.map(function (f) { var x = f.slice(); x[0] = pre + x[0]; return x; }) : null; }
    Object.keys(o.sk || {}).forEach(function (sid) { var x = o.sk[sid];
      if (x.mob) MOBFX[sid] = seq(x.mob); if (x.effect0) FX0[sid] = seq(x.effect0); if (x.special) SPEC[sid] = seq(x.special); if (x.finish) FIN[sid] = seq(x.finish); });
    return r;
  };
  window.MW_MORPH_ADD = function (o) { MORPHS[o.id || 1002] = o; };   // 1002 橡木偽裝；1～3 道具變身（mw-ms-morphi.js）
  var K = MW.SKFX = { mobfx: MOBFX, spec: SPEC };
  // 原著狀態染色（Voyage 量出的顏色）：毒霧術綠、冰凍術冰藍
  var TINT = { 2101005: '#5b8f3b', 2201004: '#a9ddfe', 2111006: '#5b8f3b', 2211002: '#a9ddfe', 2211006: '#a9ddfe', 3211003: '#a9ddfe', 5211005: '#a9ddfe' }, FREEZE = { 2201004: 1, 2211002: 1, 2211006: 1, 3211003: 1, 5211005: 1 };   // 三轉：冰風暴、冰雷合擊、寒冰箭、冰凍噴射也會凍住；火毒合擊染毒色
  // ---------- 怪物狀態 ----------
  function G() { return MW.G; }
  function stDur(st) { return st.stn || st.frz || (st.poi && st.poi[0]) || (st.slow && st.slow[1]) || (st.thr && st.thr[2]) || 0; }
  function mark(id, sk, d) { var g = G(), m = g.mobs[id]; if (!m || m.dead || !sk || !(d > 0)) return; m.sts = m.sts || {}; m.sts[sk] = { until: g.t + d, t0: g.t }; if (MW.J2 && MW.J2.load && MW.J2.bun) MW.J2.load(MW.J2.bun(Math.floor(sk / 10000))); }
  K.mark = function (L, send) { var g = G(), out = []; (L || []).forEach(function (h) { var st = h[2]; if (!st || !st.sk) return; var d = stDur(st); if (d > 0) { mark(h[0], st.sk, d); out.push([h[0], st.sk, Math.round(d * 10) / 10]); } });
    if (send && out.length && MW.NET) MW.NET.send('sst', { m: g.mapId, L: out }); };
  var TC = null;
  // 染色畫怪物（mw-render.js drawMobs 呼叫，已經平移、翻轉好）；回傳 true 表示已畫
  K.tint = function (c, m, I, sx, w, h, s) {
    var g = G(); if (!m.sts || m.dead) return false; var col = null, frz = false;
    Object.keys(m.sts).forEach(function (k) { var e = m.sts[k]; if (e.until <= g.t) { delete m.sts[k]; return; } if (TINT[k]) col = TINT[k]; if (FREEZE[k]) frz = true; });
    if (frz) { if (m.fzSx == null) m.fzSx = sx; sx = m.fzSx; } else m.fzSx = null;   // 原著：冰凍時怪物的圖也停住
    if (!col) { if (!frz) return false; c.drawImage(I, sx, 0, w, h, -w * s / 2, -h * s, w * s, h * s); return true; }
    TC = TC || document.createElement('canvas'); if (TC.width < w) TC.width = w; if (TC.height < h) TC.height = h; var t = TC.getContext('2d');
    t.globalCompositeOperation = 'copy'; t.drawImage(I, sx, 0, w, h, 0, 0, w, h); t.globalCompositeOperation = 'multiply'; t.fillStyle = col; t.fillRect(0, 0, w, h);
    t.globalCompositeOperation = 'destination-in'; t.drawImage(I, sx, 0, w, h, 0, 0, w, h); t.globalCompositeOperation = 'source-over';
    c.drawImage(TC, 0, 0, w, h, -w * s / 2, -h * s, w * s, h * s); return true;
  };
  // ---------- 角色：橡木偽裝、飛翔 ----------
  var MORPHK = 'k5101007', WINGK = 'k5201005';
  function sbOf(me) { var g = G(); if (!me || !g.buff) return null; var o = null;
    (me.buffs || []).forEach(function (b) { if (b.until <= g.t) return; if (b.id === MORPHK) (o = o || {}).mo = 1002; if (b.id === WINGK) (o = o || {}).wg = 1; });
    (me.pbuffs || []).forEach(function (x) { if (x.f === 'morph' && x.until > g.t) (o = o || {}).mo = x.v; }); return o; }   // 道具變身（mw-opqitems.js）
  K.sb = function () { return sbOf(G().me); };
  var MACT = { stand: 'stand', alert: 'stand', walk: 'walk', jump: 'jump', prone: 'prone', proneStab: 'prone', sit: 'sit', climb: 'ladder', rope: 'rope', ladder: 'ladder' };
  function drawMorph(c, o, id) {
    var MORPH = MORPHS[id]; if (!MORPH) { var fn = id === 1002 ? 'mw-ms-morph.js' : 'mw-ms-morphi.js'; if (!mload[fn]) { mload[fn] = 1; var s = document.createElement('script'); s.src = fn + '?v=' + VER; document.head.appendChild(s); } return false; }
    var a = MACT[o.anim] || 'stand'; if (o.anim === 'climb' && o.rope) a = 'rope'; var A = MORPH.act[a] || MORPH.act.stand; if (!A) return false;
    var fp = (a === 'ladder' || a === 'rope') && !o.climbMove ? [A[0], 0] : at(A, (o.t || 0) * 1000, true); if (!fp || !img('#' + id + '|' + fp[0][0])) return false;
    c.save(); c.globalAlpha = 1; c.scale(-1, 1); var f = fp[0]; c.drawImage(img('#' + id + '|' + f[0]), -f[1], -f[2]); c.restore(); return true;
  }
  var wingT = {};
  function drawWing(c, o, who) { var S = SPEC["5201005"]; if (!S) return; var fp = at(S, (G().t - (wingT[who] || 0)) * 1000, true); if (!fp) return; c.save(); c.scale(-1, 1); drawF(c, fp, 0, 0, false); c.restore(); }
  // ---------- 接上遊戲 ----------
  var hook = setInterval(function () {
    var g = G(), N = MW.NET, DL = MW.DOLL, R = MW.R; if (!g || !g.hitMobs || !g.useSkill || !N || !N.handlers || !N.handlers.st || !N.handlers.fx || !DL || !DL.draw || !R || !R.draw || !MW.MSFX) return; clearInterval(hook);
    // 打中時帶的狀態（mw-job2.js 標了技能編號 sk）：自己這邊標記並廣播
    var hm = g.hitMobs; g.hitMobs = function (list, from) { var r = hm.apply(this, arguments); if (from === (N.me || 'me')) K.mark(list, true); return r; };
    N.on('sst', function (d) { if (!d || d.m !== g.mapId) return; (d.L || []).forEach(function (x) { mark(x[0], x[1], x[2]); }); });
    // effect0：跟 effect 一起播（自己、別人）
    function fx0(sk, x, y, f, me) { var s = sk && FX0[String(sk).replace(/^k/, '')]; if (s) MW.MSFX.list.push({ s: s, t0: g.t, x: x, y: y, f: f, follow: 1, me: me }); }
    var us = g.useSkill; g.useSkill = function (k) { var P = g.pl, a0 = P.act; var r = us.apply(this, arguments); if (P.act && P.act !== a0) fx0(k, P.x, P.y, P.face, 1); return r; };
    var atk = g.attack; g.attack = function (k) { var r = atk.apply(this, arguments); if (r && k) fx0(k, g.pl.x, g.pl.y, g.pl.face, 1); return r; };
    var hf = N.handlers.fx; N.on('fx', function (d) { var r = hf.apply(this, arguments); if (d && d.s && d.m === g.mapId && d.k !== 'hit') fx0(d.s, d.x, d.y, d.f, 0); return r; });
    // 狀態（變身、翅膀）跟著角色狀態送出
    var sd = N.send; N.send = function (name, d) { if (name === 'st' && d && g.me) d.sb = sbOf(g.me); return sd.apply(this, arguments); };
    var hs = N.handlers.st; N.on('st', function (d, from) { var r = hs.apply(this, arguments); var o = g.others[from]; if (o) { if (d.sb && d.sb.wg && !(o.sb && o.sb.wg)) wingT[from] = g.t; if (!(d.sb && d.sb.wg) && o.sb && o.sb.wg) finish(o.x, o.y, o.f || 1); o.sb = d.sb || null; } return r; });
    // 畫角色：變身時畫木桶；飛翔時加翅膀（角色腳底、已翻轉好的座標）
    var cur = null, d0 = DL.draw;
    DL.draw = function (c, o) { var sb = cur, r = null; if (!(sb && sb.mo && drawMorph(c, o, sb.mo))) r = d0.apply(this, arguments); if (sb && sb.wg) drawWing(c, o, sb.who); return r; };
    var mySb = null, myWing = false;
    var rd = R.draw; R.draw = function () {
      var me = g.me; mySb = sbOf(me); if (mySb && mySb.wg && !myWing) wingT.me = g.t; if (myWing && !(mySb && mySb.wg) && g.pl) finish(g.pl.x, g.pl.y, g.pl.face); myWing = !!(mySb && mySb.wg);
      return rd.apply(this, arguments); };
    // 哪個角色正在畫：自己（render 的 drawChar 帶 me）或別人（照名字找）
    K.who = function (o) { if (o && o.me) { cur = mySb ? Object.assign({ who: 'me' }, mySb) : null; return; } var sb = null; if (o) Object.keys(g.others).some(function (id) { var x = g.others[id]; if (x.n === o.name && x.sb) { sb = Object.assign({ who: id }, x.sb); return true; } }); cur = sb; };
    function finish(x, y, f) { var S = FIN['5201005']; if (S) MW.MSFX.list.push({ s: S, t0: g.t, x: x, y: y, f: f }); }
    // 怪物頭上的狀態特效：畫在整個畫面上（世界座標）
    var rd2 = R.draw; R.draw = function () { var r = rd2.apply(this, arguments); var c = R.cx; if (!c || !g.map) return r;
      c.save(); c.setTransform(R.scale, 0, 0, R.scale, 0, 0); c.translate(Math.round(-g.cam.x + R.vw / 2), Math.round(-g.cam.y + R.vh / 2)); c.imageSmoothingEnabled = false;
      Object.keys(g.mobs).forEach(function (k) { var m = g.mobs[k]; if (!m.sts || m.dead) return;
        Object.keys(m.sts).forEach(function (sk) { var e = m.sts[sk], S = MOBFX[sk]; if (!S || e.until <= g.t) return; var fp = at(S, (g.t - e.t0) * 1000, true); drawF(c, fp, m.x, m.y + (m.yo || 0) - (m.h || 40), false); }); });
      c.restore(); return r; };
  }, 50);
})();
