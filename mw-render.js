// ==========================================================================
// 畫面：遠近背景、地形圖塊、梯子繩子、傳送點、擺設、NPC、怪物、掉落物、角色（含武器）、特效、傷害數字
// ==========================================================================
(function () {
  var MW = window.MW, A = window.MWA, G = MW.G;
  var R = MW.R = { cv: null, cx: null, scale: 1, vw: 800, vh: 480 };
  var TS = 3, T = 16 * TS, CS = 0.44;   // CS：NPC 顯示比例
  MW.BODY_S = 0.37; MW.BODY_W = 1.3;   // 紙娃娃身體比例（加上 2D 大頭，全身約 70 世界像素、2.5 頭身，接近原著）   // Sunny Land 16 像素圖塊放大 3 倍
  R.init = function (cv) { R.cv = cv; R.cx = cv.getContext('2d'); R.resize(); window.addEventListener('resize', R.resize); window.addEventListener('orientationchange', function () { setTimeout(R.resize, 300); setTimeout(R.resize, 1000); }); if (window.visualViewport) visualViewport.addEventListener('resize', R.resize); setTimeout(R.resize, 500); };   // iPhone 轉向時畫面大小會晚一點才更新
  R.resize = function () {
    // 原著畫質：畫布照原著的像素畫（橫向高 600、直向寬 600 遊戲像素，1 個遊戲像素＝1 個畫布像素），再整張放大到螢幕、不做平滑（像素清楚、和原著一樣）
    var w = window.innerWidth, h = window.innerHeight, cw = h > w ? 600 : Math.round(w * 600 / h), ch = h > w ? Math.round(h * 600 / w) : 600;
    // 使用者要求：手機上字體模糊——畫布改用螢幕實際像素畫，遊戲座標不變（R.scale 放大），圖照樣不平滑，文字變清楚
    var S = Math.max(1, Math.min(4, (h > w ? w : h) * (window.devicePixelRatio || 1) / 600));   /* 使用者：不用考慮手機負擔，照螢幕實際像素 */
    R.cv.width = Math.round(cw * S); R.cv.height = Math.round(ch * S); R.cv.style.width = w + 'px'; R.cv.style.height = h + 'px'; var dpr = R.cv.width / w;
    R.scale = R.cv.width / cw;
    R.vh = R.cv.height / R.scale; R.vw = R.cv.width / R.scale; R.dpr = dpr;
  };
  function tile(c, tx, ty, x, y, w, h) { var I = G.img.set; if (!I) return; c.drawImage(I, tx * 16, ty * 16, 16, 16, x, y, w || T, h || T); }
  // ---------- 鏡頭 ----------
  // 原著鏡頭（原著用戶端的跟隨濾波）：瞄準腳底上方 50 像素的點，x、y 各自算；離目標 28 像素以內不動，
  //   超過時落後 (k×d)/(ms×d＋k)（k＝100000）──小移動慢慢跟、遠距離很快追上；最後限制在地圖的鏡頭範圍（VR）內，地圖比畫面窄就置中
  function camera(dt) {
    var P = G.camFollow || G.pl, M = G.map;
    if (M && M.vb) { var F = G.camF; if (!F || F.m !== G.mapId || F.who !== P) F = G.camF = { m: G.mapId, who: P, x: P.x, y: P.y - 50 };
      var ms = Math.min(dt, 0.1) * 1000, K = 100000, ax = function (from, to) { var d = Math.abs(to - from), left = d > 28 ? (K * d) / (ms * d + K) : d; return to < from ? to + left : to - left; };
      F.x = ax(F.x, P.x); F.y = ax(F.y, P.y - 50); var B = M.vb, hw0 = R.vw / 2, hh0 = R.vh / 2;
      G.cam.x = B[2] - B[0] < R.vw ? (B[0] + B[2]) / 2 : Math.max(B[0] + hw0, Math.min(B[2] - hw0, F.x));
      G.cam.y = B[3] - B[1] < R.vh ? (B[1] + B[3]) / 2 : Math.max(B[1] + hh0, Math.min(B[3] - hh0, F.y)); return; }
    var tx = P.x, ty = P.y - 60;   // 控制電腦隊員時鏡頭跟著它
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
  // ---------- 原著分層：角色、怪物、NPC 畫在自己踩的地面（抓著的繩梯）所在的那一層 ----------
  function pageAt(x, y, o) { if (o && o._pgx != null && Math.abs(o._pgx - x) < 4 && Math.abs(o._pgy - y) < 2) return o._pg;
    var best = null, bd = 4; for (var i = 0; i < G.segs.length; i++) { var q = G.segs[i]; if (x < q.x0 - 1 || x > q.x1 + 1) continue; var d = Math.abs(q.y - y); if (d < bd) { bd = d; best = q; } }
    var pg = best && best.l != null ? best.l : (o && o._pg != null ? o._pg : 7); if (o) { o._pg = pg; o._pgx = x; o._pgy = y; } return pg; }   // 在空中：維持原本那層
  function ropePage(x, y) { for (var i = 0; i < G.ropes.length; i++) { var r = G.ropes[i]; if (Math.abs(r.x - x) < 6 && y >= r.y0 - 6 && y <= r.y1 + 30) return r.pg != null ? r.pg : 7; } return null; }
  function drawNpcs(c, l) {
    (G.map.npcs || []).forEach(function (n, i) { var D = MW.NPCS[n[0]]; if (l != null) { var NP = G.map._npg || (G.map._npg = {}); if (NP[i] == null) NP[i] = pageAt(n[1], n[2], null); if (NP[i] !== l) return; }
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
  // 原著怪物每一格的時間（mw-ms-mobt.js，依 Mob.wz 編號）
  function MOBT(D) { var T = window.MW_MOBT; return T && D && T[String(D.id)]; }
  function mobDur(TT, an) { var q = TT && TT[an], t = 0; if (!q) return 300; q.forEach(function (f) { t += f[0]; }); return t; }
  // 倒下的怪物要等原著倒下動畫播完才移除（毫秒）
  G.mobHitMs = function (m) { var D = m && MW.MOBS[m.type], TT = MOBT(D); return TT && TT.hit ? mobDur(TT, 'hit') : 250; };   // 被打退的時間＝被打動作的長度（原著）
  G.mobDieMs = function (m) { var D = m && MW.MOBS[m.type], TT = MOBT(D); return TT && TT.die ? mobDur(TT, 'die') : 700; };
  function drawMobs(c, l) {
    Object.keys(G.mobs).forEach(function (k) {
      var m = G.mobs[k], D = MW.MOBS[m.doomT > G.t && m.doomTy && MW.MOBS[m.doomTy] ? m.doomTy : m.type], art = A.mobs[D.art], I = G.img.mob && G.img.mob[D.art]; if (!I) return;
      if (l != null && (D.fly ? 8 : pageAt(m.x, m.y, m)) !== l) return;   // 原著：會飛的怪物畫在所有層上面
      // 原著：每一格照 Mob.wz 的 delay（沒寫是 100ms）與透明度 a0→a1；被打（hit1）播一次、倒下（die1）播完就消失（不另外淡出）
      var TT = MOBT(D), hitMs = mobDur(TT, 'hit'), an = m.dead ? 'die' : (I.hit && (G.t - (m.hitT || -9)) * 1000 < hitMs ? 'hit' : m.st === 'move' ? 'move' : 'stand'); if (!I[an]) an = 'stand';
      if (m.an !== an) { m.an = an; m.anT = an === 'hit' ? m.hitT : an === 'die' ? (m.deadT || (m.deadT = G.t)) : G.t; }
      var n = art.anims[an].n, seq = TT && TT[an] && TT[an].length === n ? TT[an] : null, ms = (G.t - m.anT) * 1000, fi = 0, al = 1, s = art.scale;
      if (seq) { var tot = 0; seq.forEach(function (f) { tot += f[0]; }); if (an === 'die' && ms >= tot) return; if (an !== 'die' && an !== 'hit') ms = ms % tot; else ms = Math.min(ms, tot - 1);
        for (fi = 0; fi < n; fi++) { if (ms < seq[fi][0]) break; ms -= seq[fi][0]; } fi = Math.min(fi, n - 1); var F = seq[fi]; al = Math.max(0, Math.min(1, (F[1] + (F[2] - F[1]) * Math.min(1, ms / F[0])) / 255)); }
      else { var fp = art.fps ? art.fps[an] || 6 : 8; fi = an === 'die' ? Math.min(n - 1, Math.floor(ms / 1000 * fp)) : Math.floor(ms / 1000 * fp) % n; }
      var face = (m.dir || 1) * (FACE[D.art] || (D.art.indexOf('ms_') === 0 ? -1 : 1)), x = m.x, y = m.y + (m.yo || 0);
      c.save(); c.globalAlpha = al; c.imageSmoothingEnabled = false;
      if (!(MW.MOBATK && MW.MOBATK.draw(c, m, x, y, face))) { c.translate(x, y); c.scale(face, 1); if (!(MW.SKFX && MW.SKFX.tint(c, m, I[an], fi * art.w, art.w, art.h, s))) c.drawImage(I[an], fi * art.w, 0, art.w, art.h, -art.w * s / 2, -art.h * s, art.w * s, art.h * s); }   // 出招：原著攻擊動作（mw-mobatk.js）
      c.restore(); c.imageSmoothingEnabled = true;
      // 原著怪物血條：52×10（黑、白、黑三層框），在身體上方 30px，被打之後出現；有 MobGage 的王改在畫面上方顯示
      if (!m.dead && G.t - (m.hitT || -9) < 5 && !(MW.V83FX && MW.V83FX.gage(D))) { var bx = Math.round(x) - 26, by2 = Math.round(y - m.h) - 30, bw2 = Math.floor(Math.max(0, Math.min(1, m.hp / m.hpMax)) * 46);
        c.fillStyle = '#000'; c.fillRect(bx, by2, 52, 10); c.fillStyle = '#fff'; c.fillRect(bx + 1, by2 + 1, 50, 8); c.fillStyle = '#000'; c.fillRect(bx + 2, by2 + 2, 48, 6); c.fillStyle = '#0f0'; c.fillRect(bx + 3, by2 + 3, bw2, 3); c.fillStyle = '#a00300'; c.fillRect(bx + 3, by2 + 6, bw2, 1); }
    });
  }
  // ---------- 掉落物 ----------
  // 原著（參考 Voyage Client 從原著量出的值）：從怪物的位置拋出 Y = Ys - 400t + 400t²、X 前 0.5 秒走一半、1 秒落地（往下的落差再直線落下）；
  //   道具（楓幣以外）在空中每 0.3 秒轉一圈；落地後上下 3 像素浮動；撿起 0.7 秒飛向撿的人並淡出；過期淡出 1 秒；圖原尺寸（楓幣 Item.wz 0900.img 動畫）
  var X3 = window.MW_FX3, IM3 = {}, FLY = [], dropSndT = 0;
  function im3(k) { var i = IM3[k]; if (!i) { i = IM3[k] = new Image(); i.src = X3.img[k]; } return i.complete && i.naturalWidth ? i : null; }
  var MESO_D = [[80, 80, 80, 80], [80, 80, 80, 80], [200, 200, 200, 200], [4000, 120, 120, 120]];
  function mesoFrame(v, t) { var k = v < 50 ? 0 : v < 100 ? 1 : v < 1000 ? 2 : 3, s = X3 && X3.meso['0900000' + k]; if (!s) return null; var D = MESO_D[k], tot = 0, i; for (i = 0; i < s.length; i++) tot += D[i] || D[D.length - 1]; var ms = (t * 1000) % tot;
    for (i = 0; i < s.length; i++) { var d = D[i] || D[D.length - 1]; if (ms < d) break; ms -= d; } var f = s[Math.min(i, s.length - 1)], im = im3(f[0]); return im ? { im: im, oy: f[2] } : null; }
  // 道具：原著掉在地上的圖 info/iconRaw（mw-ms-iconraw.js，進遊戲後才下載；自訂道具沒有原著圖，維持道具欄圖示）
  var RAW = {}, rawLd = 0;
  function rawImg(id) { var X = window.MW_ICONRAW; if (!X) { if (!rawLd) { rawLd = 1; var sc = document.createElement('script'); sc.src = 'mw-ms-iconraw.js?v=55'; document.head.appendChild(sc); } return null; }
    if (!id) return null; var e = X[id]; if (!e) return false; var r = RAW[id]; if (!r) { r = RAW[id] = { im: new Image(), oy: e[2] }; r.im.src = e[0]; } return r.im.complete && r.im.naturalWidth ? r : null; }
  function dropArt(d, t) { if (d.meso) return mesoFrame(d.meso, t); var r = rawImg(d.item.id); if (r !== false) return r; var ic = MW.ICON.get(d.item.id); return ic ? { im: ic, oy: ic.height } : null; }
  function dropPos(d) { var t = G.t - d.t0, fx = d.fx != null ? d.fx : d.x, fy = d.fy != null ? d.fy : d.y, V = 400, up = fy - d.y, fl = up > 0 ? Math.min(1, ((up < 100 ? Math.floor(Math.sqrt((100 - up) * 2.5)) : 0) + 1) * 0.03 + 0.5) : 1;
    if (t < fl) { var k = Math.min(1, t * 2) + (t > 0.5 ? Math.min(1, (t - 0.5) / (fl - 0.5)) : 0); return { x: fx + (d.x - fx) * k / 2, y: fy - V * t + 400 * t * t, air: 1, ang: d.meso ? 0 : 2 * Math.PI * t / 0.3 }; }
    var yEnd = fy - V * fl + 400 * fl * fl; if (d.y > yEnd) { var y2 = yEnd + V * (t - fl); if (y2 < d.y) return { x: d.x, y: y2, air: 1, ang: d.meso ? 0 : 2 * Math.PI * t / 0.3 }; }
    var land = d.landT || (d.landT = G.t); return { x: d.x, y: Math.trunc(d.y + 3 * Math.sin((G.t - land) * Math.PI)), air: 0, ang: 0 }; }
  function drawArt(c, a, x, y, ang, alpha) { if (!a) return; c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
    if (ang) { c.translate(Math.round(x), Math.round(y - a.oy + a.im.height / 2)); c.rotate(ang); c.drawImage(a.im, Math.round(-a.im.width / 2), Math.round(-a.im.height / 2)); }
    else c.drawImage(a.im, Math.round(x - a.im.width / 2), Math.round(y - a.oy)); c.restore(); }
  function looter(by, x, y) { var me = MW.NET.me || 'me', P = G.pl;
    if (by === me || by === 'me') { var Q = G.pet; if (G.me.pet && Q && Math.hypot(Q.x - x, Q.y - y) < Math.hypot(P.x - x, P.y - y)) return { o: Q, pet: 1 }; return { o: P }; }
    var o = G.others[by]; if (o) { if (o.p && o.px != null && Math.hypot(o.px - x, o.py - y) < Math.hypot(o.x - x, o.y - y)) return { o: { x: o.px, y: o.py }, pet: 1 }; return { o: o }; } return null; }
  function drawDrops(c) {
    if (!X3) return; rawImg('');
    (G.goneQ || []).splice(0).forEach(function (g) { var p = dropPos(g.d), L = g.by ? looter(g.by, p.x, p.y) : null; FLY.push({ d: g.d, t0: G.t, sx: p.x, sy: p.y, L: L, at: G.t - g.d.t0 }); });
    Object.keys(G.drops).forEach(function (k) { var d = G.drops[k];
      if (!d.snd) { d.snd = 1; if (G.t - d.t0 < 0.5 && performance.now() - dropSndT > 300) { dropSndT = performance.now(); G.snd('drop'); } }
      var p = dropPos(d); drawArt(c, dropArt(d, G.t - d.t0), p.x, p.y, p.ang, 1); });
    FLY = FLY.filter(function (f) { var t = G.t - f.t0, a = dropArt(f.d, f.at + t);
      if (!f.L) { if (t >= 1) return false; drawArt(c, a, f.sx, f.sy, 0, 1 - t); return true; }
      if (t >= 0.7) return false; var o = f.L.o, tx = o.x, ty = f.L.pet ? o.y : o.y - 32, k = t / 0.7, ms = t * 1000;
      var x = f.sx + (tx - f.sx) * k, y = f.sy + (ty - f.sy) * k - 40 + (ms - 350) * (ms - 350) * 160 / 490000, al = ms < 420 ? 1 : (255 - (ms - 420) * 192 / 280) / 255;
      drawArt(c, a, x, y, 0, al); return true; });
  }
  // ---------- 角色（自己與其他玩家） ----------
  // 角色：原著做法的分層紙娃娃（mw-doll.js）；圖檔朝右，朝左時整個翻轉
  function drawChar(c, o) {   // o: x,y,face,g,anim,t,name,weapon,alpha,climbMove,look,ex,sf,rope,blinkT
    if (o.anim === 'dead' && drawDead(c, o)) return;
    if (o.anim !== 'dead') { if (TOMBS[o.name || '']) delete TOMBS[o.name || '']; if (ALIVE.m === G.mapId) ALIVE[o.name || ''] = 1; else ALIVE = { m: G.mapId }; }
    var CR = MW.CASH && o.cs ? MW.CASH.pre(c, o) : null, anim0 = o.anim;   // 原著商城道具：椅子、坐騎畫在角色後面
    if (CR && CR.anim) o = Object.assign({}, o, { anim: CR.anim });
    c.save(); c.globalAlpha = o.alpha == null ? 1 : o.alpha; c.translate(o.x + (CR ? CR.dx : 0), o.y + 1 + (CR ? CR.dy : 0));
    var climb = o.anim === 'climb'; c.scale(climb ? 1 : o.face, 1);
    var wid = o.weapon; if (MW.SKFX && MW.SKFX.who) MW.SKFX.who(o);   // 橡木偽裝、飛翔（mw-skfx.js）
    MW.DOLL.draw(c, { g: o.g, anim: o.anim, t: o.t, look: o.look, wid: o.weapon, ex: o.ex, sf: o.sf, climbMove: o.climbMove, rope: o.rope, blinkT: o.blinkT, behind: 1,
      weapon: wid ? function (F, sx, sy, behind) { drawWeapon(c, wid, F, sx, sy, behind); } : null });
    if (MW.SKFX && MW.SKFX.who) MW.SKFX.who(null);
    c.restore();
    if (CR) MW.CASH.post(c, Object.assign({}, o, { anim: anim0 }), CR);
    if (!(CR && MW.CASH.nameTag(c, o, o.name, o.x, o.y + 6, o.me ? '#fff' : '#bde3ff'))) nameTag(c, o.name, o.x, o.y + 6, o.me ? '#fff' : '#bde3ff');
    if (o.say && G.t - o.sayT < 5 && CR && MW.CASH.bubble(c, o, o.say, o.x, o.y - 96)) { }
    else if (o.say && G.t - o.sayT < 5 && MW.V83FX && MW.V83FX.balloon(c, o.say, o.x, o.y)) { }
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
  // 原著墓碑（Effect.wz Tomb.img/fall）：從 600 像素上方 0.88 秒落下；角色變成幽靈（dead 動作）在墓碑上方 20 繞半徑 10 的圓、每 2 秒一圈，剛倒下 2.5 秒淡入
  var TOMBS = {}, ALIVE = {};
  function drawDead(c, o) { if (!X3 || !X3.tomb) return false; var key = o.name || '', T0 = TOMBS[key];
    if (ALIVE.m !== G.mapId) ALIVE = { m: G.mapId };
    if (!T0) T0 = TOMBS[key] = { t0: G.t, x: Math.round(o.x), y: Math.round(o.y), fresh: !!(o.me || ALIVE[key]) };
    var t = G.t - T0.t0, seq = X3.tomb, f = seq[seq.length - 1];
    if (T0.fresh) { var ms = t * 1000; for (var i = 0; i < seq.length; i++) { if (ms < seq[i][3]) { f = seq[i]; break; } ms -= seq[i][3]; } }
    var drop = T0.fresh ? Math.round(600 * Math.max(0, 1 - t / 0.88)) : 0, im = im3(f[0]);
    if (im) c.drawImage(im, T0.x - f[1], T0.y - drop - f[2]);
    var a = 2 * Math.PI * t / 2, gx = Math.round(T0.x - 10 * Math.cos(a)), gy = Math.round(T0.y - 20 - 10 * Math.sin(a));
    c.save(); c.globalAlpha = T0.fresh ? Math.min(1, t / 2.5) : 1; c.translate(gx, gy + 1); c.scale(o.face || 1, 1);
    MW.DOLL.draw(c, { g: o.g, anim: 'dead', t: t, look: o.look, wid: o.weapon, ex: o.ex, blinkT: o.blinkT, behind: 1 }); c.restore();
    nameTag(c, o.name, o.x, o.y + 6, o.me ? '#fff' : '#bde3ff'); return true; }
  // ---------- 特效 ----------
  // 自創的特效（弧線、圓點、火花、光圈、LEVEL UP 字）全部拿掉：原著特效由 mw-msfx.js、mw-ms-fx2.js、mw-v83fx2.js 畫，素材還沒載完就不畫
  function drawFx() { }
  // ---------- 傷害數字（原著 Effect.wz BasicEff：怪物身上紅色 NoRed（爆擊 NoCri＋底圖）、自己被打紫色 NoViolet、補血藍色 NoBlue、MISS） ----------
  //   第一位用大字、其他小字；每位從前一位 3/5 處接著排，高低交錯；不透明 0.4 秒、再 0.6 秒淡出，1 秒內上升 30；同一下多行時每行往上 30
  var SETS = { red: ['NoRed1', 'NoRed0'], crit: ['NoCri1', 'NoCri0'], violet: ['NoViolet1', 'NoViolet0'], blue: ['NoBlue1', 'NoBlue0'] };
  function numLayout(d) { var N = X3.num, set = d.kind === 'crit' ? 'crit' : d.kind === 'hurt' ? 'violet' : d.kind === 'heal' ? 'blue' : 'red', S2 = SETS[set];
    if (d.kind === 'miss' || !d.v) { var mi = (set === 'violet' ? N.NoViolet0 : N.NoRed0).Miss, im = mi && im3(mi[0]); if (!im) return null; return [{ im: im, x: -Math.trunc(im.width / 2), y: -im.height }]; }
    var crit = set === 'crit', gl = [], w = crit ? 30 : 0, ov = 0, s = String(d.v);
    for (var i = 0; i < s.length; i++) { var nd = N[i === 0 ? S2[0] : S2[1]][s[i]], im2 = nd && im3(nd[0]); if (!im2) return null; var x = w - ov;
      gl.push({ im: im2, x: x, y: 57 - (i % 2 === 0 ? 4 : 1) - (d.jit[i] || 0) - im2.height }); w = x + im2.width; ov = Math.trunc((im2.width - nd[1]) * 3 / 5); }
    var ef = crit && N.NoCri1.effect, fi = ef && im3(ef[0]); if (fi) gl.unshift({ im: fi, x: 0, y: 0, clip: Math.min(w, fi.width) });
    gl.forEach(function (g) { g.x -= Math.trunc(w / 2); g.y -= 47; }); return gl; }
  function drawDmg(c) {
    if (!X3) return;
    G.dmg.forEach(function (d) { if (d.t < 0 || d.t >= 1) return;
      if (!d.jit) d.jit = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function () { return Math.floor(Math.random() * 2); });
      if (!d.gl) d.gl = numLayout(d); if (!d.gl) return;
      var onMob = !(d.kind === 'hurt' || d.kind === 'heal'), x = Math.round(d.x), y = Math.round((onMob ? d.y - 9 : d.y + 20) - 30 * (d.line || 0) - 30 * d.t);
      c.save(); c.globalAlpha = d.t <= 0.4 ? 1 : (1 - d.t) / 0.6;
      d.gl.forEach(function (g) { if (g.clip) c.drawImage(g.im, 0, 0, g.clip, g.im.height, x + g.x, y + g.y, g.clip, g.im.height); else c.drawImage(g.im, x + g.x, y + g.y); }); c.restore(); });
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
    if (name) nameTag(c, name, x, y + 2, '#fff');   // 原著：寵物名字跟角色一樣的深色名牌
  }
  // ---------- 一幀 ----------
  R.draw = function (dt) {
    if (!G.map || !R.cx) return; var c = R.cx; camera(dt);
    c.setTransform(R.scale, 0, 0, R.scale, 0, 0); c.imageSmoothingEnabled = false; var MSM = G.map.ms && MW.MSMAP; if (MSM) MSM.back(c, 0); else drawBack(c);
    c.translate(Math.round(-G.cam.x + R.vw / 2), Math.round(-G.cam.y + R.vh / 2));
    var me = G.me, P = G.pl, NET = MW.NET;
    function drawOthers(l) {
    Object.keys(G.others).forEach(function (k) { var o = G.others[k]; if (o.m !== G.mapId) return; if (l != null && (ropePage(o.x, o.y) != null && /ladder|rope/.test(o.a || '') ? ropePage(o.x, o.y) : pageAt(o.x, o.y, o)) !== l) return; o.t = (o.t || 0) + dt; if (o.p && o.px != null) drawPet(c, o.p[0], o.px, o.py, o.p[3], o.p[4], G.t, o.p[5], o.cs && o.cs.peq);
      var anim = o.act && G.t - o.actT < (o.actDur || 0.8) ? o.act : (o.a || 'stand'); if (anim !== o.la) { o.t = 0; o.la = anim; }   // 原著：別人的攻擊動作照他的攻擊速度
      drawChar(c, { x: o.x, y: o.y, face: o.f || 1, g: o.g || 'm', anim: anim, t: o.t, name: o.n || '玩家', weapon: o.w, climbMove: o.c, say: o.say, sayT: o.sayT, look: o.lk, ex: o.e, rope: o.rp, blinkT: G.t, cs: o.cs, nm: o.n, sf: anim === o.act ? (o.actDur || 0.8) / 0.8 : 1, alpha: o.hidden ? 0.5 : 1 }); partyHp(c, o, k); });   // 隱身術：半透明（原著）
    }
    // 隊員血量改用原著的組隊 HP 清單（mw-partyhp.js）；原著頭上沒有血條
    function partyHp(c, o, id) { return; var P = MW.QUEST && MW.QUEST.party; if (!P || !P.mem || !o.hm || o.hidden || !P.mem.some(function (x) { return x[0] === id; })) return;
      var w = 40, x = Math.round(o.x - w / 2), y = Math.round(o.y - 82), k = Math.max(0, Math.min(1, o.hp / o.hm));
      c.fillStyle = '#000'; c.fillRect(x - 1, y - 1, w + 2, 6); c.fillStyle = '#3a3a3a'; c.fillRect(x, y, w, 4); c.fillStyle = k < 0.25 ? '#ff2020' : '#e02828'; c.fillRect(x, y, Math.round(w * k), 4); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x, y, Math.round(w * k), 1);
    }
    function drawMe(l) { if (l != null) { var pg = P.rope ? (P.rope.pg != null ? P.rope.pg : 7) : P.seg ? (P.seg.l != null ? P.seg.l : 7) : (P._pg != null ? P._pg : 7); P._pg = pg; if (pg !== l) return; }
    if (me.pet && !(G.pet.hideT > G.t)) drawPet(c, me.pet.type, G.pet.x, G.pet.y, G.pet.face, G.pet.anim, G.pet.t, me.pet.name, me.cash && me.cash.peq);
    if (P.anim !== P.la) { P.at = 0; P.la = P.anim; }
    if (MW.J3D && MW.J3D.under) MW.J3D.under(c); drawChar(c, { x: P.x, y: P.y, face: P.face, g: me.g, anim: P.anim, t: P.at, name: me.name, weapon: me.eq.weapon ? me.eq.weapon.id : null, alpha: (G.buff('dark') ? 0.5 : 1) * (P.inv > 0 ? (Math.floor(G.t * 12) % 2 ? 0.45 : 1) : 1), climbMove: P.climbMove, me: 1, say: G.mySay, sayT: G.mySayT, look: MW.AV.withEquip(me.look, me.eq), ex: G.exprNow(), sf: P.act ? (P.actDur || 0.8) / 0.8 : 1, rope: P.rope && P.rope.kind !== 'ladder', blinkT: G.t, cs: G.csOut ? G.csOut() : me.cash, nm: me.name });
    }
    if (MSM && window.MW_FHL && window.MW_FHL[G.map.ms]) {   // 原著順序：第 0～7 層各自畫「地圖物件／地形 → 怪物 → NPC、其他玩家、寵物、自己」，之後會飛的怪物、掉落物、傳送點
      for (var ly = 0; ly < 8; ly++) { MSM.world(c, ly); c.imageSmoothingEnabled = true; drawMobs(c, ly); drawNpcs(c, ly); drawOthers(ly); drawMe(ly); }
      drawMobs(c, 8); drawDrops(c); MSM.world(c, 'p'); c.imageSmoothingEnabled = true;
    } else { if (MSM) MSM.world(c); else drawTerrain(c); c.imageSmoothingEnabled = true; drawNpcs(c); drawDrops(c); drawMobs(c); drawOthers(); drawMe(); }
    if (MSM) { c.save(); c.setTransform(R.scale, 0, 0, R.scale, 0, 0); MSM.back(c, 1); c.restore(); }   // 原著前景
    if (MW.MOBATK) MW.MOBATK.fx(c);   // 怪物攻擊球、打中效果
    if (MW.J3D) MW.J3D(c);   // 三轉：召喚物、時空門、毒霧（mw-job3b.js）
    drawFx(c); drawDmg(c);
  };
})();
