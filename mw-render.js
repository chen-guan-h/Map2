// ==========================================================================
// 畫面：遠近背景、地形圖塊、梯子繩子、傳送點、擺設、NPC、怪物、掉落物、角色（含武器）、特效、傷害數字
// ==========================================================================
(function () {
  var MW = window.MW, A = window.MWA, G = MW.G;
  var R = MW.R = { cv: null, cx: null, scale: 1, vw: 800, vh: 480 };
  var TS = 3, T = 16 * TS, CS = 0.44;   // CS：NPC 顯示比例
  MW.BODY_S = 0.37; MW.BODY_W = 1.3;   // 紙娃娃身體比例（加上 2D 大頭，全身約 70 世界像素、2.5 頭身，接近原著）   // Sunny Land 16 像素圖塊放大 3 倍
  R.init = function (cv) { R.cv = cv; R.cx = cv.getContext('2d'); R.resize(); window.addEventListener('resize', R.resize); };
  R.resize = function () {
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = window.innerWidth, h = window.innerHeight;
    R.cv.width = Math.round(w * dpr); R.cv.height = Math.round(h * dpr); R.cv.style.width = w + 'px'; R.cv.style.height = h + 'px';
    R.scale = h > w ? R.cv.width / 600 : R.cv.height / 600;   // 原著 800×600：橫向時畫面高固定 600 世界像素
    R.vh = R.cv.height / R.scale; R.vw = R.cv.width / R.scale; R.dpr = dpr;
  };
  function tile(c, tx, ty, x, y, w, h) { var I = G.img.set; if (!I) return; c.drawImage(I, tx * 16, ty * 16, 16, 16, x, y, w || T, h || T); }
  // ---------- 鏡頭 ----------
  function camera(dt) {
    var P = G.camFollow || G.pl, M = G.map, tx = P.x, ty = P.y - 60;   // 控制電腦隊員時鏡頭跟著它
    G.cam.x += (tx - G.cam.x) * Math.min(1, dt * 6); G.cam.y += (ty - G.cam.y) * Math.min(1, dt * 5);
    var hw = R.vw / 2, hh = R.vh / 2;
    G.cam.x = M.w < R.vw ? M.w / 2 : Math.max(hw, Math.min(M.w - hw, G.cam.x)); G.cam.y = Math.max(M.y0 ? M.y0 + hh : hh - 200, Math.min(M.h - hh, G.cam.y));   // 砍掉上半部的地圖：鏡頭不往上看
  }
  // ---------- 背景 ----------
  function drawBack(c) {
    var M = G.map, W = R.vw, H = R.vh, cx = G.cam.x, cy = G.cam.y;
    var gr = c.createLinearGradient(0, 0, 0, H); if (M.back === 'town') { gr.addColorStop(0, '#7fc8ff'); gr.addColorStop(1, '#d9f3ff'); } else { gr.addColorStop(0, '#5ab3e8'); gr.addColorStop(1, '#bfe9d9'); }
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    var B = G.img.back, Md = G.img.middle;
    if (B) { var s = H / 240 * 1.05, bw = 384 * s, off = -((cx * 0.15) % bw); for (var x = off - bw; x < W + bw; x += bw) c.drawImage(B, x, H - 240 * s + (cy - M.h / 2) * -0.03, bw, 240 * s); }
    if (Md) { var s2 = 2.2, mw = 176 * s2, mh = 368 * s2, off2 = -((cx * 0.45) % mw), y2 = H - mh * 0.78 - (cy - (M.h - 300)) * 0.25; for (var x2 = off2 - mw; x2 < W + mw; x2 += mw) c.drawImage(Md, x2, y2, mw, mh); }
  }
  // ---------- 地形 ----------
  function drawTerrain(c) {
    var M = G.map;
    // 擺設（在地形後面）
    (M.deco || []).forEach(function (d) { var I = G.img.prop && G.img.prop[d[0]]; if (I) c.drawImage(I, d[1] - I.width * d[3] / 2, d[2] - I.height * d[3] + 4, I.width * d[3], I.height * d[3]); });
    // 繩子、梯子
    G.ropes.forEach(function (r) {
      if (r.kind === 'ladder') { for (var y = r.y0 - 6; y < r.y1; y += T) tile(c, 7, 10, r.x - T / 2, y, T, Math.min(T, r.y1 - y)); }
      else { c.strokeStyle = '#8a5a2b'; c.lineWidth = 5; c.beginPath(); c.moveTo(r.x, r.y0 - 8); c.lineTo(r.x, r.y1 - 4); c.stroke(); c.strokeStyle = '#c99257'; c.lineWidth = 2; c.beginPath(); c.moveTo(r.x - 1, r.y0 - 8); c.lineTo(r.x - 1, r.y1 - 4); c.stroke();
        c.fillStyle = '#6b4220'; for (var yy = r.y0; yy < r.y1; yy += 18) c.fillRect(r.x - 3, yy, 6, 3); }
    });
    // 地面（草皮＋土）
    G.segs.forEach(function (s) {
      var x0 = Math.floor(s.x0 / T) * T;
      if (s.solid) {
        for (var x = x0; x < s.x1; x += T) { tile(c, 3, 1, x, s.y - 3); for (var y = s.y - 3 + T; y < M.h + 120; y += T) tile(c, 3, 3, x, y); }
      } else {
        var n = Math.max(2, Math.round((s.x1 - s.x0) / T)), w = (s.x1 - s.x0) / n;
        for (var i = 0; i < n; i++) tile(c, i === 0 ? 15 : i === n - 1 ? 19 : 17, 14, s.x0 + i * w, s.y - 3, w + 1, T);
      }
    });
    // 傳送點
    if (R.portal(c, M.portals)) { } else
    (M.portals || []).forEach(function (p) { var t = G.t * 3; c.save(); c.translate(p.x, p.y - 34); for (var i = 0; i < 3; i++) { c.strokeStyle = 'rgba(' + [120, 200, 255][i % 3] + ',220,255,' + (0.8 - i * 0.2) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 16 + i * 5 + Math.sin(t + i) * 2, 30 + i * 4, 0, 0, Math.PI * 2); c.stroke(); } c.restore();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText('▲', p.x, p.y - 72 + Math.sin(G.t * 4) * 3); });
  }
  // 原著傳送點動畫（6 格）
  var PIM = null;
  R.portal = function (c, L) { var P = A.portal; if (!P) return false; if (!PIM) { PIM = new Image(); PIM.src = P.img; } if (!PIM.complete) return true; var f = Math.floor(G.t * 8) % P.n, s0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false;
    (L || []).forEach(function (p) { c.drawImage(PIM, f * P.w, 0, P.w, P.h, Math.round(p.x - P.w / 2), Math.round(p.y - P.foot), P.w, P.h); }); c.imageSmoothingEnabled = s0; return true; };
  // ---------- NPC ----------
  // 人形 NPC：和玩家同一套紙娃娃，原著 stand1 待機＋偶爾眨眼（每個 NPC 錯開時間）
  function npcDoll(c, D, x, y, t, sc) {
    var L = D.look; if (!D._pl) { D._pl = 1; MW.AV.preload(L, L.g); }
    var bt = t % 4.7; c.save(); c.translate(x, y + 1); c.scale((D.f || -1) * (sc || 1), sc || 1);
    MW.DOLL.draw(c, { g: L.g, anim: 'stand', t: t, look: L, ex: bt < 0.18 ? 'blink' : '', blinkT: bt }); c.restore();
  }
  R.npcPortrait = function (cv, id) { var D = MW.NPCS[id]; if (!D || !D.look || !MW.DOLL.ready) return false; var x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); npcDoll(x, D, cv.width / 2, cv.height - 6, 0, 1.4); return true; };
  function drawNpcs(c) {
    (G.map.npcs || []).forEach(function (n, i) { var D = MW.NPCS[n[0]];
      if (D.look) { npcDoll(c, D, n[1], n[2], G.t + i * 1.37); nameTag(c, D.n, n[1], n[2] + 6, '#ffe27a'); return; }
      var art = A.npcs[D.art], I = G.img.npc && G.img.npc[D.art]; if (!I) return;
      var f = Math.floor(G.t * art.fps) % art.n, s = art.scale || CS; if (n[3]) { c.save(); c.translate(n[1], 0); c.scale(-1, 1); c.drawImage(I, f * art.w, 0, art.w, art.h, -art.foot[0] * s, n[2] - art.foot[1] * s, art.w * s, art.h * s); c.restore(); } else c.drawImage(I, f * art.w, 0, art.w, art.h, n[1] - art.foot[0] * s, n[2] - art.foot[1] * s, art.w * s, art.h * s);   // n[3]＝原著朝向（翻轉）
      nameTag(c, D.n, n[1], n[2] + 6, '#ffe27a'); });
  }
  // 原著名牌：深色底（四角各缺 1px）、12px 字、寬＝字寬＋5、高 16、字在左邊 2px（Voyage 量出的原著數字）
  var TAGF = '12px "PMingLiU","MingLiU","Noto Sans TC",Arial,sans-serif';
  function nameTag(c, t, x, y, col) { c.save(); c.font = TAGF; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; var w = Math.ceil(c.measureText(t).width) + 5, h = 16, l = Math.round(x) - Math.floor(w / 2), T = Math.round(y); c.fillStyle = 'rgba(0,0,0,0.627)'; c.fillRect(l + 1, T, w - 2, 1); c.fillRect(l, T + 1, w, h - 2); c.fillRect(l + 1, T + h - 1, w - 2, 1); c.fillStyle = col || '#fff'; c.fillText(t, l + 2, T + 12); c.restore(); }
  // ---------- 怪物 ----------
  var FACE = { frog: -1, opossum: -1 };
  function drawMobs(c) {
    Object.keys(G.mobs).forEach(function (k) {
      var m = G.mobs[k], D = MW.MOBS[m.type], art = A.mobs[D.art], I = G.img.mob && G.img.mob[D.art]; if (!I) return;
      var an = m.dead ? 'die' : (G.t - (m.hitT || -9) < 0.3 ? 'hit' : m.st === 'move' ? 'move' : 'stand'); if (!I[an]) an = 'stand';
      var n = art.anims[an].n, fp = art.fps ? art.fps[an] || 6 : 8, fi = an === 'die' ? Math.min(n - 1, Math.floor((G.t - (m.deadT || (m.deadT = G.t))) * fp)) : Math.floor(m.t * fp) % n, s = art.scale;
      var face = (m.dir || 1) * (FACE[D.art] || (D.art.indexOf('ms_') === 0 ? -1 : 1)), x = m.x, y = m.y + (m.yo || 0);
      c.save(); c.globalAlpha = m.dead ? Math.max(0, 1 - (G.t - m.deadT) * 1.4) : 1; c.translate(x, y); c.scale(face, 1); c.imageSmoothingEnabled = false;
      c.drawImage(I[an], fi * art.w, 0, art.w, art.h, -art.w * s / 2, -art.h * s, art.w * s, art.h * s); c.restore(); c.imageSmoothingEnabled = true;
      // 原著怪物血條：52×10（黑、白、黑三層框），在身體上方 30px，被打之後出現；有 MobGage 的王改在畫面上方顯示
      if (!m.dead && G.t - (m.hitT || -9) < 5 && !(MW.V83FX && MW.V83FX.gage(D))) { var bx = Math.round(x) - 26, by2 = Math.round(y - m.h) - 30, bw2 = Math.floor(Math.max(0, Math.min(1, m.hp / m.hpMax)) * 46);
        c.fillStyle = '#000'; c.fillRect(bx, by2, 52, 10); c.fillStyle = '#fff'; c.fillRect(bx + 1, by2 + 1, 50, 8); c.fillStyle = '#000'; c.fillRect(bx + 2, by2 + 2, 48, 6); c.fillStyle = '#0f0'; c.fillRect(bx + 3, by2 + 3, bw2, 3); c.fillStyle = '#a00300'; c.fillRect(bx + 3, by2 + 6, bw2, 1); }
    });
  }
  // ---------- 掉落物 ----------
  function drawDrops(c) {
    var me = MW.NET.me || 'me';
    Object.keys(G.drops).forEach(function (k) { var d = G.drops[k], p = d.pop, y = d.y - 14 - Math.sin(Math.min(1, p) * Math.PI) * 50 - Math.sin(G.t * 3 + d.x) * 2, x = d.x;
      var ic = d.meso ? MW.ICON.meso(d.meso) : MW.ICON.get(d.item.id); if (ic) c.drawImage(ic, x - 14, y - 14, 28, 28);
      if (d.owner && d.owner !== me && G.t - d.t0 < 15) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); } });
  }
  // ---------- 角色（自己與其他玩家） ----------
  // 角色：原著做法的分層紙娃娃（mw-doll.js）；圖檔朝右，朝左時整個翻轉
  function drawChar(c, o) {   // o: x,y,face,g,anim,t,name,weapon,alpha,climbMove,look,ex,sf,rope,blinkT
    if (o.anim === 'dead') { drawTomb(c, o.x, o.y); nameTag(c, o.name, o.x, o.y + 6); return; }
    var CR = MW.CASH && o.cs ? MW.CASH.pre(c, o) : null, anim0 = o.anim;   // 原著商城道具：椅子、坐騎畫在角色後面
    if (CR && CR.anim) o = Object.assign({}, o, { anim: CR.anim });
    c.save(); c.globalAlpha = o.alpha == null ? 1 : o.alpha; c.translate(o.x + (CR ? CR.dx : 0), o.y + 1 + (CR ? CR.dy : 0));
    var climb = o.anim === 'climb'; c.scale(climb ? 1 : o.face, 1);
    var wid = o.weapon;
    MW.DOLL.draw(c, { g: o.g, anim: o.anim, t: o.t, look: o.look, wid: o.weapon, ex: o.ex, sf: o.sf, climbMove: o.climbMove, rope: o.rope, blinkT: o.blinkT, behind: 1,
      weapon: wid ? function (F, sx, sy, behind) { drawWeapon(c, wid, F, sx, sy, behind); } : null });
    c.restore();
    if (CR) MW.CASH.post(c, Object.assign({}, o, { anim: anim0 }), CR);
    if (!(CR && MW.CASH.nameTag(c, o, o.name, o.x, o.y + 6, o.me ? '#fff' : '#bde3ff'))) nameTag(c, o.name, o.x, o.y + 6, o.me ? '#fff' : '#bde3ff');
    if (o.say && G.t - o.sayT < 5 && CR && MW.CASH.bubble(c, o, o.say, o.x, o.y - 96)) { }
    else if (o.say && G.t - o.sayT < 5 && MW.V83FX && MW.V83FX.balloon(c, o.say, o.x, o.y)) { }
    else if (o.say && G.t - o.sayT < 5) { c.font = '12px "Noto Sans TC",sans-serif'; var w = Math.min(180, c.measureText(o.say).width + 14); c.fillStyle = 'rgba(255,255,255,.95)'; c.strokeStyle = '#333'; c.lineWidth = 1; c.beginPath(); c.roundRect ? c.roundRect(o.x - w / 2, o.y - 96, w, 22, 6) : c.rect(o.x - w / 2, o.y - 96, w, 22); c.fill(); c.stroke(); c.fillStyle = '#222'; c.textAlign = 'center'; c.fillText(o.say.slice(0, 22), o.x, o.y - 80); }
  }
  // 武器畫在手上（烘焙時記錄了每一格的手與前臂位置）
  function drawWeapon(c, wid, F, sx, sy, behind) {
    var D = MW.ITEMS[wid]; if (!D || !F.hand) return; var wt = D.wt, hx = F.hand[0] * sx, hy = F.hand[1] * sy, fx = F.fore[0] * sx, fy = F.fore[1] * sy;
    var ang = Math.atan2(hy - fy, hx - fx); if (behind !== (wt === 'bow')) return;
    c.save(); c.translate(hx, hy); c.rotate(ang); c.scale(0.62, 0.62);   // 原著武器約為身體的一倍半長
    if (wt === 'sword' || wt === 'any') { c.rotate(-Math.PI / 2.6); c.fillStyle = '#5a3a1e'; c.fillRect(-2, -3, 10, 6); c.fillStyle = '#c9a64a'; c.fillRect(7, -7, 3, 14); var g = c.createLinearGradient(10, 0, 44, 0); g.addColorStop(0, '#e8eef5'); g.addColorStop(1, '#9fb3c8'); c.fillStyle = g; c.beginPath(); c.moveTo(10, -3); c.lineTo(40, -2); c.lineTo(46, 0); c.lineTo(40, 2); c.lineTo(10, 3); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 0.8; c.stroke(); }
    else if (wt === 'staff') { c.rotate(-Math.PI / 2.2); c.fillStyle = '#7a4a24'; c.fillRect(-14, -2, 50, 4); c.fillStyle = '#7fd4ff'; c.beginPath(); c.arc(38, 0, 5, 0, 7); c.fill(); c.strokeStyle = '#2a5c80'; c.stroke(); }
    else if (wt === 'bow') { c.strokeStyle = '#6b3f1d'; c.lineWidth = 3; c.beginPath(); c.arc(4, 0, 22, -1.2, 1.2); c.stroke(); c.strokeStyle = '#eee'; c.lineWidth = 1; c.beginPath(); c.moveTo(4 + 22 * Math.cos(-1.2), 22 * Math.sin(-1.2)); c.lineTo(4 + 22 * Math.cos(1.2), 22 * Math.sin(1.2)); c.stroke(); }
    else if (wt === 'claw') { c.fillStyle = '#8a8f99'; c.fillRect(-2, -5, 10, 10); c.fillStyle = '#d8dde6'; for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(8, i * 4 - 1); c.lineTo(17, i * 5); c.lineTo(8, i * 4 + 1); c.fill(); } }
    else if (wt === 'knuckle') { c.fillStyle = '#7a5230'; c.beginPath(); c.arc(4, 0, 7, 0, 7); c.fill(); c.fillStyle = '#c0c4cc'; for (var j = -1; j <= 1; j++) c.fillRect(8, j * 4 - 1.5, 4, 3); }
    c.restore();
  }
  function drawTomb(c, x, y) { c.fillStyle = '#8d8d96'; c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x - 14, y - 26); c.arc(x, y - 26, 14, Math.PI, 0); c.lineTo(x + 14, y); c.fill(); c.strokeStyle = '#444'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#444'; c.fillRect(x - 2, y - 34, 4, 16); c.fillRect(x - 7, y - 28, 14, 4); }
  // ---------- 特效 ----------
  function drawFx(c) {
    G.fx.forEach(function (f) {
      if (f.t < 0) return; var t = f.t, x = f.x, y = f.y; c.save();
      if (f.k === 'slash' || f.k === 'slashBig' || f.k === 'sweep') { if (t > 0.3) { c.restore(); return; } var big = f.k !== 'slash', r = f.k === 'sweep' ? 70 : big ? 55 : 40; c.translate(x + f.f * 34, y - 40); c.scale(f.f, 1); c.globalAlpha = 1 - t / 0.3; c.strokeStyle = f.k === 'sweep' ? '#9fe0ff' : '#fff6c8'; c.lineWidth = big ? 9 : 6; c.shadowColor = '#ffd36b'; c.shadowBlur = 14; c.beginPath(); c.arc(0, 0, r, -1.3 + t * 3, 0.9 + t * 3); c.stroke(); }
      else if (f.k === 'bolt' || f.k === 'arrow' || f.k === 'star' || f.k === 'rock') {
        var dur = 0.28, p = Math.min(1, t / dur), tx = f.tx != null ? f.tx : x + f.f * 250, px = x + (tx - x) * p, py = y - 42; if (t > dur + 0.15) { c.restore(); return; }
        if (p >= 1) { c.globalAlpha = 1 - (t - dur) / 0.15; c.fillStyle = f.k === 'bolt' ? '#9fd8ff' : '#fff2a8'; c.beginPath(); c.arc(px, py, 16 * (t - dur) / 0.15 + 6, 0, 7); c.fill(); }
        else if (f.k === 'bolt') { var g = c.createRadialGradient(px, py, 0, px, py, 14); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#7fd0ff'); g.addColorStop(1, 'rgba(60,120,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, 14, 0, 7); c.fill(); }
        else if (f.k === 'arrow') { c.translate(px, py); c.scale(f.f, 1); c.strokeStyle = '#7a4a1e'; c.lineWidth = 2; c.beginPath(); c.moveTo(-22, 0); c.lineTo(6, 0); c.stroke(); c.fillStyle = '#ccc'; c.beginPath(); c.moveTo(10, 0); c.lineTo(4, -3); c.lineTo(4, 3); c.fill(); }
        else if (f.k === 'star') { c.translate(px, py); c.rotate(t * 30); c.fillStyle = '#cfd6e0'; for (var i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(9, 2); c.lineTo(0, 4); c.fill(); } }
        else { c.fillStyle = '#8c7a66'; c.beginPath(); c.arc(px, py, 5, 0, 7); c.fill(); }
      }
      else if (f.k === 'fist') { if (t > 0.3) { c.restore(); return; } c.globalAlpha = 1 - t / 0.3; c.fillStyle = '#ffcf6b'; c.translate(x + f.f * 50, y - 40); for (var j = 0; j < 8; j++) { c.rotate(Math.PI / 4); c.fillRect(8 + t * 60, -2, 12, 4); } }
      else if (f.k === 'hit') { if (t > 0.25) { c.restore(); return; } c.globalAlpha = 1 - t / 0.25; c.strokeStyle = '#fff'; c.lineWidth = 3; c.translate(x, y); for (var h = 0; h < 6; h++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(6 + t * 40, 0); c.lineTo(14 + t * 70, 0); c.stroke(); } }
      else if (f.k === 'poof') { var I = G.img.poof, fi = Math.floor(t * 12); if (I && fi < 6) c.drawImage(I, fi * 40, 0, 40, 41, x - 40, y - 70, 80, 82); }
      else if (f.k === 'buff') { if (t > 1) { c.restore(); return; } c.globalAlpha = 1 - t; for (var b = 0; b < 10; b++) { var a = b / 10 * Math.PI * 2 + t * 4; c.fillStyle = b % 2 ? '#bff' : '#ffe680'; c.fillRect(x + Math.cos(a) * 26, y - 10 - t * 80 - b * 4, 4, 4); } }
      else if (f.k === 'levelup') { var al = Math.max(0, 1 - t / 1.6); c.globalAlpha = al; var gg = c.createLinearGradient(x - 30, 0, x + 30, 0); gg.addColorStop(0, 'rgba(255,220,90,0)'); gg.addColorStop(0.5, 'rgba(255,240,170,.9)'); gg.addColorStop(1, 'rgba(255,220,90,0)'); c.fillStyle = gg; c.fillRect(x - 30, y - 320, 60, 320); c.fillStyle = '#fff3a8'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.strokeStyle = '#7a4a00'; c.lineWidth = 4; c.strokeText('LEVEL UP!', x, y - 120 - t * 30); c.fillText('LEVEL UP!', x, y - 120 - t * 30); }
      c.restore();
    });
  }
  // ---------- 傷害數字（多段時往上疊） ----------
  function drawDmg(c) {
    G.dmg.forEach(function (d) { if (d.t < 0) return; var a = d.t < 1 ? 1 : 1 - (d.t - 1) / 0.4, y = d.y - d.t * 40, sc = d.t < 0.08 ? 1.6 - d.t * 7 : 1;
      if (MW.MSFX && MW.MSFX.dmg(c, d, d.x, y, a, sc)) return;   // 原著傷害數字
      c.save(); c.globalAlpha = Math.max(0, a); c.translate(d.x, y); c.scale(sc, sc); c.textAlign = 'center'; c.lineJoin = 'round';
      var txt = d.kind === 'miss' ? 'MISS' : String(d.v), big = d.kind === 'crit';
      c.font = (big ? '900 30px' : '900 24px') + ' "Arial Black",Impact,sans-serif'; c.lineWidth = 6; c.strokeStyle = d.kind === 'hurt' ? '#3a0a4a' : '#4a1d00'; c.strokeText(txt, 0, 0);
      var g = c.createLinearGradient(0, -22, 0, 2); if (d.kind === 'hurt') { g.addColorStop(0, '#f6c6ff'); g.addColorStop(1, '#b24ad6'); } else if (big) { g.addColorStop(0, '#ffe0e0'); g.addColorStop(1, '#ff3a3a'); } else if (d.kind === 'other') { g.addColorStop(0, '#e6f2ff'); g.addColorStop(1, '#7aa8ff'); } else { g.addColorStop(0, '#fff4b0'); g.addColorStop(1, '#ff8a00'); }
      c.fillStyle = g; c.fillText(txt, 0, 0); if (big) { c.fillStyle = '#ffd400'; c.font = '20px sans-serif'; c.fillText('★', -c.measureText(txt).width / 2 - 26, -6); } c.restore(); });
  }
  // ---------- 寵物 ----------
  function drawPet(c, type, x, y, face, anim, t, name, peq) {
    if (MW.CASH && MW.CASH.isPet(type)) { MW.CASH.drawPet(c, type, x, y, face, anim, t, peq); petName(c, name, x, y); return; }
    var art = A.pets && A.pets[(MW.PETS[type] || {}).art || type], I = G.img.pet && G.img.pet[(MW.PETS[type] || {}).art || type]; if (!art || !I) return;
    if (!I[anim]) anim = anim === 'hang' && I.jump ? 'jump' : 'stand'; var fp = (MW.PETS[type] || {}).fps || [6, 12], n = art.anims[anim].n, fi = anim === 'jump' ? (n > 1 ? 1 : 0) : Math.floor(t * (anim === 'move' ? fp[1] : fp[0])) % n, sc = art.scale;
    c.save(); c.translate(x, y + 1); c.scale(face || 1, 1); c.imageSmoothingEnabled = !!art.smooth; c.drawImage(I[anim], fi * art.w, 0, art.w, art.h, -art.w * sc / 2, -art.h * sc, art.w * sc, art.h * sc); c.restore(); c.imageSmoothingEnabled = true;
    petName(c, name, x, y);
  }
  function petName(c, name, x, y) {
    if (name) { c.font = '11px "Noto Sans TC",sans-serif'; c.textAlign = 'center'; var w = c.measureText(name).width + 8; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(x - w / 2, y + 3, w, 14); c.fillStyle = '#7a3e00'; c.fillText(name, x, y + 14); }
  }
  // ---------- 一幀 ----------
  R.draw = function (dt) {
    if (!G.map || !R.cx) return; var c = R.cx; camera(dt);
    c.setTransform(R.scale, 0, 0, R.scale, 0, 0); c.imageSmoothingEnabled = false; var MSM = G.map.ms && MW.MSMAP; if (MSM) MSM.back(c, 0); else drawBack(c);
    c.translate(Math.round(-G.cam.x + R.vw / 2), Math.round(-G.cam.y + R.vh / 2));
    if (MSM) MSM.world(c); else drawTerrain(c); c.imageSmoothingEnabled = true; drawNpcs(c); drawDrops(c); drawMobs(c);
    var me = G.me, P = G.pl, NET = MW.NET;
    Object.keys(G.others).forEach(function (k) { var o = G.others[k]; if (o.m !== G.mapId) return; o.t = (o.t || 0) + dt; if (o.p && o.px != null) drawPet(c, o.p[0], o.px, o.py, o.p[3], o.p[4], G.t, o.p[5], o.cs && o.cs.peq);
      var anim = o.act && G.t - o.actT < 0.5 ? o.act : (o.a || 'stand'); if (anim !== o.la) { o.t = 0; o.la = anim; }
      drawChar(c, { x: o.x, y: o.y, face: o.f || 1, g: o.g || 'm', anim: anim, t: o.t, name: o.n || '玩家', weapon: o.w, climbMove: o.c, say: o.say, sayT: o.sayT, look: o.lk, ex: o.e, rope: o.rp, blinkT: G.t, cs: o.cs, nm: o.n }); });
    if (me.pet) drawPet(c, me.pet.type, G.pet.x, G.pet.y, G.pet.face, G.pet.anim, G.pet.t, me.pet.name, me.cash && me.cash.peq);
    if (P.anim !== P.la) { P.at = 0; P.la = P.anim; }
    drawChar(c, { x: P.x, y: P.y, face: P.face, g: me.g, anim: P.anim, t: P.at, name: me.name, weapon: me.eq.weapon ? me.eq.weapon.id : null, alpha: P.inv > 0 ? (Math.floor(G.t * 12) % 2 ? 0.45 : 1) : 1, climbMove: P.climbMove, me: 1, say: G.mySay, sayT: G.mySayT, look: MW.AV.withEquip(me.look, me.eq), ex: G.exprNow(), sf: P.act ? (P.actDur || 0.8) / 0.8 : 1, rope: P.rope && P.rope.kind !== 'ladder', blinkT: G.t, cs: G.csOut ? G.csOut() : me.cash, nm: me.name });
    if (MSM) { c.save(); c.setTransform(R.scale, 0, 0, R.scale, 0, 0); MSM.back(c, 1); c.restore(); }   // 原著前景
    drawFx(c); drawDmg(c);
  };
})();
