// ==========================================================================
// 原著介面素材：下方狀態列底圖、地圖名稱底框、原著小地圖、裝備道具圖示、技能圖示（素材在 mw-ms-ui.js）
//   視窗、按鈕、分頁、捲軸、小地圖外框等原著圖在 mw-ms-ui2.js／mw-msui2.js
// ==========================================================================
(function () {
  var MW = window.MW, U = window.MW_UI_ART; if (!U) return;
  var ICON = MW.ICON;
  // 技能圖示（遊戲技能 → 原著技能圖示）
  ICON.skill = function (id) { var x = U.skill[id]; return x ? x[0] : ''; };
  // 有原著外觀的裝備：道具圖示改用原著圖示
  var b0 = ICON.build;
  ICON.build = function () { b0.apply(this, arguments); Object.keys(U.item).forEach(function (id) { var im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, Math.round((32 - im.width) / 2), Math.round((32 - im.height) / 2)); ICON.c[id] = c; ICON.u[id] = U.item[id]; }; im.src = U.item[id]; }); };
  // 沒有原著道具欄圖示的道具（多是卷軸）：改用 Item.wz 的原著 info/icon（mw-ms-icon2.js），不再用自己畫的圖
  var i2 = document.createElement('script'); i2.src = 'mw-ms-icon2.js?v=1'; document.head.appendChild(i2);
  var rawT = setInterval(function () { var R = window.MW_ICON2; if (!R || !ICON.u || !Object.keys(ICON.u).length) return; clearInterval(rawT);
    Object.keys(R).forEach(function (id) { if (U.item[id] || !MW.ITEMS[id]) return; var im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, Math.round((32 - im.width) / 2), Math.round((32 - im.height) / 2)); ICON.c[id] = c; ICON.u[id] = R[id]; if (MW.UI) MW.UI.slotDirty = 1; }; im.src = R[id]; }); }, 500);
  // 地圖名稱底框（原著 3 段式底框）＋狀態列底圖
  function title() { return new Promise(function (r) { var L = new Image(), M = new Image(), R = new Image(), n = 0; function ok() { if (++n < 3) return; var c = document.createElement('canvas'); c.width = L.width + M.width + R.width; c.height = L.height; var x = c.getContext('2d'); x.drawImage(L, 0, 0); x.drawImage(M, L.width, 0); x.drawImage(R, L.width + M.width, 0); r([c.toDataURL(), L.width, R.width]); }
    L.onload = M.onload = R.onload = ok; L.src = U.ui.title_left; M.src = U.ui.title_mid; R.src = U.ui.title_right; }); }
  title().then(function (t) {
    var st = document.createElement('style');
    st.textContent = '.hud{background:url(' + U.ui.status + ') 0 0/100% 100% no-repeat !important;border-top:none !important}.hud .nm b,.hud .nm i{color:#1c2433 !important;text-shadow:0 1px 0 #fff8}' +
      '.mapinfo{border:solid transparent;border-width:0 ' + t[1] + 'px 0 ' + t[2] + 'px;border-image:url(' + t[0] + ') 0 ' + t[2] + ' 0 ' + t[1] + ' fill / 0 ' + t[2] + 'px 0 ' + t[1] + 'px stretch;padding:5px 2px;text-shadow:none !important}' +
      '#msmini{position:absolute;left:8px;pointer-events:auto;background:rgba(0,0,0,.55);border:1px solid #c9d3e3;border-radius:4px;padding:2px;image-rendering:pixelated}#msmini.f{background:none;border:none;border-radius:0;padding:0}';
    document.head.appendChild(st);
  });
  // 沒有原著小地圖的地圖（晨光村、嫩葉原野）：用地圖本身的地面、平台、繩梯畫一張簡圖（原著的小地圖是整張地圖縮小）
  function schem(id, M) { var key = '_' + id; if (U.mini[key]) return U.mini[key]; if (!M || !M.ground) return null; var k = 1 / 14, c = document.createElement('canvas'); c.width = Math.round(M.w * k); c.height = Math.round(M.h * k); var x = c.getContext('2d');
    x.fillStyle = 'rgba(20,30,50,.6)'; x.fillRect(0, 0, c.width, c.height); x.lineWidth = 2;
    x.strokeStyle = '#d8e6b0'; (M.ground || []).concat(M.plat || []).forEach(function (q) { x.beginPath(); x.moveTo(q[0] * k, q[2] * k); x.lineTo(q[1] * k, q[2] * k); x.stroke(); });
    x.strokeStyle = '#c9a36b'; x.lineWidth = 1; (M.ropes || []).forEach(function (r) { x.beginPath(); x.moveTo(r[0] * k, r[1] * k); x.lineTo(r[0] * k, r[2] * k); x.stroke(); });
    return (U.mini[key] = { img: c.toDataURL(), w: c.width, h: c.height, sx: k, sy: k }); }
  // 原著小地圖（只在原著地圖顯示；點一下縮小／放大）
  var big = 0, FR = null;   // 預設縮小（手機畫面小，避免擋到按鍵）；點一下放大
  // 原著小地圖外框素材（mw-ms-ui2.js；沒有的話維持簡單外框）
  function frm() { var A = window.MW_UI2; if (!A) return null; if (!FR) { FR = {}; ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se'].forEach(function (k) { FR[k] = Object.assign(new Image(), { src: A['mm_' + k] }); }); }
    for (var k in FR) if (!FR[k].complete || !FR[k].naturalWidth) return null; return FR; }
  setInterval(function () {
    var G = MW.G, M = G && G.map, mi = document.getElementById('mapinfo'); if (!mi) return;
    var cv = document.getElementById('msmini'), I = M && (M.ms ? U.mini[M.ms] : schem(G.mapId, M));
    var chatOpen = (document.getElementById('chatin') || {}).style && document.getElementById('chatin').style.display === 'flex';
    if (!I || chatOpen) { if (cv) cv.style.display = 'none'; return; }   // 打開聊天輸入時先藏起來，避免重疊
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'msmini'; cv.onclick = function () { big = big ? 0 : 1; }; mi.parentNode.appendChild(cv); }
    cv.style.display = ''; cv.style.top = (mi.offsetTop + mi.offsetHeight + 4) + 'px';
    var im = I._im || (I._im = Object.assign(new Image(), { src: I.img })); if (!im.complete) return;
    var k = Math.min(big ? 1 : 0.5, big ? 200 / I.w : 120 / I.w, big ? 150 / I.h : 80 / I.h), F = frm(), mw2 = Math.round(I.w * k), mh2 = Math.round(I.h * k);
    // 原著小地圖外框（UIWindow2 MiniMap）：上方標題列 61、左右 9、下方 9；地圖畫在框裡
    var L = F ? 9 : 0, T = F ? 61 : 0, W = Math.max(mw2 + L * 2, F ? 140 : 0), H = mh2 + T + (F ? 9 : 0), ox = Math.round((W - mw2) / 2);
    cv.width = W; cv.height = H; cv.className = F ? 'f' : ''; cv.style.width = Math.round(W * (big ? 0.85 : 0.65)) + 'px';
    var x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    if (F) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(L, T, W - L * 2, mh2); }
    x.drawImage(im, ox, T, mw2, mh2);
    function dot(px, py, col, r) { x.fillStyle = col; x.beginPath(); x.arc(ox + px * I.sx * k, T + py * I.sy * k, r, 0, 7); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 1; x.stroke(); }
    (M.portals || []).forEach(function (p) { dot(p.x, p.y - 20, '#7fd4ff', 2.5); });
    Object.keys(G.others || {}).forEach(function (k2) { var o = G.others[k2]; if (o.m === G.mapId && o.x != null) dot(o.x, o.y - 20, '#ff6b6b', 2.5); });
    dot(G.pl.x, G.pl.y - 20, '#ffe14a', 3);
    if (F) { var P = F;
      x.drawImage(P.nw, 0, 0); x.drawImage(P.ne, W - P.ne.width, 0); x.drawImage(P.n, P.nw.width, 0, W - P.nw.width - P.ne.width, P.n.height);
      x.drawImage(P.w, 0, P.nw.height, P.w.width, H - P.nw.height - P.sw.height); x.drawImage(P.e, W - P.e.width, P.ne.height, P.e.width, H - P.ne.height - P.se.height);
      x.drawImage(P.sw, 0, H - P.sw.height); x.drawImage(P.se, W - P.se.width, H - P.se.height); x.drawImage(P.s, P.sw.width, H - P.s.height, W - P.sw.width - P.se.width, P.s.height);
      x.font = 'bold 12px sans-serif'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.shadowColor = '#000'; x.shadowBlur = 2; x.fillText(M.n || '', 12, 44); x.shadowBlur = 0; }
  }, 250);
})();
