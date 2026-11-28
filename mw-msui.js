// ==========================================================================
// 原著介面素材：下方狀態列底圖、地圖名稱底框、原著小地圖、裝備道具圖示、技能圖示（素材在 mw-ms-ui.js）
//   原著包裡只有這幾樣介面圖；視窗、按鈕、數值條、字型的原著圖沒有，維持遊戲原本的樣式
// ==========================================================================
(function () {
  var MW = window.MW, U = window.MW_UI_ART; if (!U) return;
  var ICON = MW.ICON;
  // 技能圖示（遊戲技能 → 原著技能圖示）
  ICON.skill = function (id) { var x = U.skill[id]; return x ? x[0] : ''; };
  // 有原著外觀的裝備：道具圖示改用原著圖示
  var b0 = ICON.build;
  ICON.build = function () { b0.apply(this, arguments); Object.keys(U.item).forEach(function (id) { var im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, Math.round((32 - im.width) / 2), Math.round((32 - im.height) / 2)); ICON.c[id] = c; ICON.u[id] = U.item[id]; }; im.src = U.item[id]; }); };
  // 地圖名稱底框（原著 3 段式底框）＋狀態列底圖
  function title() { return new Promise(function (r) { var L = new Image(), M = new Image(), R = new Image(), n = 0; function ok() { if (++n < 3) return; var c = document.createElement('canvas'); c.width = L.width + M.width + R.width; c.height = L.height; var x = c.getContext('2d'); x.drawImage(L, 0, 0); x.drawImage(M, L.width, 0); x.drawImage(R, L.width + M.width, 0); r([c.toDataURL(), L.width, R.width]); }
    L.onload = M.onload = R.onload = ok; L.src = U.ui.title_left; M.src = U.ui.title_mid; R.src = U.ui.title_right; }); }
  title().then(function (t) {
    var st = document.createElement('style');
    st.textContent = '.hud{background:url(' + U.ui.status + ') 0 0/100% 100% no-repeat !important;border-top:none !important}.hud .nm b,.hud .nm i{color:#1c2433 !important;text-shadow:0 1px 0 #fff8}' +
      '.mapinfo{border:solid transparent;border-width:0 ' + t[1] + 'px 0 ' + t[2] + 'px;border-image:url(' + t[0] + ') 0 ' + t[2] + ' 0 ' + t[1] + ' fill / 0 ' + t[2] + 'px 0 ' + t[1] + 'px stretch;padding:5px 2px;text-shadow:none !important}' +
      '#msmini{position:absolute;left:8px;pointer-events:auto;background:rgba(0,0,0,.55);border:1px solid #c9d3e3;border-radius:4px;padding:2px;image-rendering:pixelated}';
    document.head.appendChild(st);
  });
  // 原著小地圖（只在原著地圖顯示；點一下縮小／放大）
  var big = 1;
  setInterval(function () {
    var G = MW.G, M = G && G.map, mi = document.getElementById('mapinfo'); if (!mi) return;
    var cv = document.getElementById('msmini'), I = M && M.ms && U.mini[M.ms];
    if (!I) { if (cv) cv.style.display = 'none'; return; }
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'msmini'; cv.onclick = function () { big = big ? 0 : 1; }; mi.parentNode.appendChild(cv); }
    cv.style.display = ''; cv.style.top = (mi.offsetTop + mi.offsetHeight + 4) + 'px';
    var im = I._im || (I._im = Object.assign(new Image(), { src: I.img })); if (!im.complete) return;
    var k = Math.min(big ? 1 : 0.5, 200 / I.w, 150 / I.h); cv.width = Math.round(I.w * k); cv.height = Math.round(I.h * k);
    var x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, cv.width, cv.height);
    function dot(px, py, col, r) { x.fillStyle = col; x.beginPath(); x.arc(px * I.sx * k, py * I.sy * k, r, 0, 7); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 1; x.stroke(); }
    (M.portals || []).forEach(function (p) { dot(p.x, p.y - 20, '#7fd4ff', 2.5); });
    Object.keys(G.others || {}).forEach(function (k2) { var o = G.others[k2]; if (o.m === G.mapId && o.x != null) dot(o.x, o.y - 20, '#ff6b6b', 2.5); });
    dot(G.pl.x, G.pl.y - 20, '#ffe14a', 3);
  }, 250);
})();
