// ==========================================================================
// 介面：HUD、手機按鍵、聊天、視窗（背包、裝備、能力、技能、商店、NPC、轉職、倉庫、設定）、道具圖示、開發者選項
// ==========================================================================
(function () {
  var MW = window.MW, G = MW.G, NET = MW.NET, A = window.MWA;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  // ======================= 道具圖示（程式繪製） =======================
  var ICON = MW.ICON = { c: {}, u: {} };
  function cv(n) { var c = document.createElement('canvas'); c.width = c.height = n || 32; return c; }
  function ol(x) { x.strokeStyle = '#2a1a10'; x.lineWidth = 1.5; x.stroke(); }
  var COL = { hCap: '#4caf50', hBand: '#d33', tShirt: '#f2f2f2', tVest: '#8a5a2b', bPants: '#3d6fd6', sShoes: '#c9b28a', sBoots: '#6b3f1d', gGlove: '#c9a064' };
  function drawIcon(x, id) {
    var D = MW.ITEMS[id]; if (!D) return;
    x.lineJoin = 'round';
    if (D.type === 'use' && !D.scroll) {   // 藥水瓶
      var c = id === 'potR' ? '#e8323c' : id === 'potO' ? '#ff9a1f' : id === 'potB' ? '#3c6cf0' : '#f4f4f8';
      x.beginPath(); x.moveTo(12, 6); x.lineTo(20, 6); x.lineTo(20, 12); x.quadraticCurveTo(27, 16, 26, 22); x.quadraticCurveTo(25, 29, 16, 29); x.quadraticCurveTo(7, 29, 6, 22); x.quadraticCurveTo(5, 16, 12, 12); x.closePath();
      x.fillStyle = 'rgba(220,240,255,.55)'; x.fill(); ol(x);
      x.beginPath(); x.moveTo(7, 19); x.quadraticCurveTo(16, 17, 25, 19); x.quadraticCurveTo(25, 28, 16, 28); x.quadraticCurveTo(7, 28, 7, 19); x.fillStyle = c; x.fill();
      x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(10, 15, 2, 6); x.fillStyle = '#9a6b3c'; x.fillRect(11, 3, 10, 4); x.strokeRect(11, 3, 10, 4);
    } else if (D.scroll) {   // 卷軸
      var S = D.scroll, c2 = S.chaos ? '#b04ad6' : S.white ? '#ffffff' : S.boom ? '#3a3a46' : S.for === 'hat' ? '#5cb85c' : '#e9c46a';
      x.fillStyle = '#f4e6c4'; x.fillRect(7, 8, 18, 17); x.strokeStyle = '#2a1a10'; x.lineWidth = 1.5; x.strokeRect(7, 8, 18, 17);
      x.fillStyle = c2; x.fillRect(5, 5, 22, 5); x.strokeRect(5, 5, 22, 5); x.fillRect(5, 23, 22, 5); x.strokeRect(5, 23, 22, 5);
      x.fillStyle = '#8a6a3a'; for (var i = 0; i < 3; i++) x.fillRect(10, 12 + i * 4, 12 - i * 3, 1.5);
      x.fillStyle = '#c33'; x.font = 'bold 8px sans-serif'; x.textAlign = 'center'; x.fillText(S.rate + '%', 16, 21);
    } else if (D.type === 'etc') {
      { x.beginPath(); x.moveTo(6, 24); x.lineTo(9, 10); x.lineTo(13, 18); x.lineTo(16, 7); x.lineTo(19, 18); x.lineTo(23, 10); x.lineTo(26, 24); x.closePath(); x.fillStyle = '#ffd34d'; x.fill(); ol(x); x.fillStyle = '#b04ad6'; x.beginPath(); x.arc(16, 20, 2.5, 0, 7); x.fill(); }
    } else if (D.slot === 'weapon') {
      x.save(); x.translate(16, 16); x.rotate(-Math.PI / 4);
      if (D.wt === 'sword') { var bl = id === 'wBlade' ? '#dfe7f0' : '#d8b98a'; x.fillStyle = bl; x.beginPath(); x.moveTo(-3, -4); x.lineTo(3, -4); x.lineTo(3, -14); x.lineTo(0, -17); x.lineTo(-3, -14); x.closePath(); x.fill(); ol(x); x.fillStyle = '#c9a64a'; x.fillRect(-7, -4, 14, 3); x.strokeRect(-7, -4, 14, 3); x.fillStyle = '#5a3a1e'; x.fillRect(-2, -1, 4, 10); x.strokeRect(-2, -1, 4, 10); }
      else if (D.wt === 'staff') { x.fillStyle = '#7a4a24'; x.fillRect(-2, -10, 4, 24); x.strokeRect(-2, -10, 4, 24); x.fillStyle = '#7fd4ff'; x.beginPath(); x.arc(0, -12, 5, 0, 7); x.fill(); ol(x); }
      else if (D.wt === 'bow') { x.rotate(Math.PI / 4); x.strokeStyle = '#2a1a10'; x.lineWidth = 4.5; x.beginPath(); x.arc(-4, 0, 13, -1.2, 1.2); x.stroke(); x.strokeStyle = '#9b5a28'; x.lineWidth = 2.5; x.stroke(); x.strokeStyle = '#eee'; x.lineWidth = 1; x.beginPath(); x.moveTo(-4 + 13 * Math.cos(1.2), 13 * Math.sin(-1.2)); x.lineTo(-4 + 13 * Math.cos(1.2), 13 * Math.sin(1.2)); x.stroke(); }
      else if (D.wt === 'claw') { x.fillStyle = '#8a8f99'; x.fillRect(-6, -2, 12, 10); x.strokeRect(-6, -2, 12, 10); x.fillStyle = '#e1e6ee'; for (var k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(k * 4 - 1.5, -2); x.lineTo(k * 4, -13); x.lineTo(k * 4 + 1.5, -2); x.fill(); ol(x); } }
      else { x.fillStyle = '#7a5230'; x.beginPath(); x.ellipse(0, 2, 9, 7, 0, 0, 7); x.fill(); ol(x); x.fillStyle = '#c0c4cc'; for (var q = -1; q <= 1; q++) { x.beginPath(); x.arc(q * 5, -4, 2.6, 0, 7); x.fill(); ol(x); } }
      x.restore();
    } else {
      var col = COL[id] || '#999'; x.fillStyle = col;
      if (D.slot === 'hat') { x.beginPath(); x.moveTo(5, 22); x.quadraticCurveTo(6, 8, 16, 8); x.quadraticCurveTo(26, 8, 27, 22); x.closePath(); x.fill(); ol(x); x.fillRect(3, 21, 26, 4); x.strokeRect(3, 21, 26, 4); }
      else if (D.slot === 'top') { x.beginPath(); x.moveTo(10, 6); x.lineTo(22, 6); x.lineTo(29, 12); x.lineTo(25, 16); x.lineTo(23, 14); x.lineTo(23, 28); x.lineTo(9, 28); x.lineTo(9, 14); x.lineTo(7, 16); x.lineTo(3, 12); x.closePath(); x.fill(); ol(x); }
      else if (D.slot === 'bottom') { x.beginPath(); x.moveTo(8, 6); x.lineTo(24, 6); x.lineTo(26, 27); x.lineTo(18, 27); x.lineTo(16, 14); x.lineTo(14, 27); x.lineTo(6, 27); x.closePath(); x.fill(); ol(x); }
      else if (D.slot === 'shoes') { x.beginPath(); x.moveTo(6, 10); x.lineTo(14, 10); x.lineTo(15, 19); x.lineTo(27, 22); x.lineTo(27, 27); x.lineTo(5, 27); x.closePath(); x.fill(); ol(x); }
      else { x.beginPath(); x.moveTo(9, 28); x.lineTo(9, 14); x.lineTo(11, 6); x.lineTo(13, 13); x.lineTo(15, 5); x.lineTo(17, 13); x.lineTo(19, 6); x.lineTo(21, 14); x.lineTo(25, 11); x.lineTo(23, 20); x.lineTo(22, 28); x.closePath(); x.fill(); ol(x); }
    }
  }
  ICON.build = function () { Object.keys(MW.ITEMS).forEach(function (id) { var c = cv(32); drawIcon(c.getContext('2d'), id); ICON.c[id] = c; try { ICON.u[id] = c.toDataURL(); } catch (e) { } }); ['s', 'm', 'l', 'b'].forEach(function (k) { ICON.c['$' + k] = mesoCv(k); }); };
  ICON.get = function (id) { return ICON.c[id]; };
  ICON.url = function (id) { return ICON.u[id] || ''; };
  function mesoCv(k) {
    var c = cv(32), x = c.getContext('2d'), n = k === 's' ? 1 : k === 'm' ? 2 : 4, col = k === 's' ? '#d99a4e' : '#ffd23f';
    if (k === 'b') { x.beginPath(); x.moveTo(9, 12); x.quadraticCurveTo(3, 28, 16, 28); x.quadraticCurveTo(29, 28, 23, 12); x.closePath(); x.fillStyle = '#b07a3a'; x.fill(); ol(x); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(16, 21, 4, 0, 7); x.fill(); ol(x); x.fillStyle = '#7a4a1e'; x.fillRect(11, 9, 10, 4); return c; }
    for (var i = 0; i < n; i++) { var cx = 16 + (i % 2 ? 5 : -3) * (n > 1 ? 1 : 0), cy = 22 - i * 3; x.beginPath(); x.ellipse(cx, cy, 8, 6, 0, 0, 7); x.fillStyle = col; x.fill(); ol(x); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(cx - 3, cy - 3, 3, 2); }
    return c;
  }
  ICON.meso = function (v) { return ICON.c['$' + (v < 50 ? 's' : v < 100 ? 'm' : v < 1000 ? 'l' : 'b')]; };

  // ======================= 介面主體 =======================
  var UI = MW.UI = { st: { win: null, tab: 'equip', sel: null, npc: null, scroll: null, shopTab: 'buy' }, chatDirty: 1 };
  var CSS = '\
#ui{position:fixed;inset:0;pointer-events:none;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;color:#fff;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\
#ui *{box-sizing:border-box}#ui button,#ui input,#ui select{font-family:inherit}\
.hud{position:absolute;left:0;right:0;bottom:0;pointer-events:auto;background:linear-gradient(#3b4a66,#232c3e);border-top:2px solid #8ea4c8;padding:4px 8px calc(4px + env(safe-area-inset-bottom)) 8px;display:flex;align-items:center;gap:8px;font-size:12px}\
.hud .lv{font:900 18px "Arial Black",sans-serif;color:#ffd84a;text-shadow:0 1px 0 #6a4a00;white-space:nowrap}\
.hud .nm{line-height:1.15;min-width:64px;max-width:110px;overflow:hidden;white-space:nowrap}.hud .nm b{display:block;font-size:12px}.hud .nm i{font-style:normal;color:#b8c8e6;font-size:11px}\
.bar{position:relative;height:14px;flex:1;background:#111a;border:1px solid #0008;border-radius:3px;overflow:hidden;min-width:60px}.bar i{position:absolute;left:0;top:0;bottom:0}.bar span{position:absolute;inset:0;text-align:center;font-size:10px;line-height:13px;text-shadow:0 0 2px #000,0 0 2px #000}\
.bar.hp i{background:linear-gradient(#ff8a8a,#d11)}.bar.mp i{background:linear-gradient(#8ab8ff,#1747d6)}\
.xp{position:absolute;left:0;right:0;bottom:100%;height:7px;background:#0009;pointer-events:none}.xp i{display:block;height:100%;background:linear-gradient(#fff6a0,#e8b000)}.xp span{position:absolute;right:6px;top:-14px;font-size:10px;text-shadow:0 0 2px #000}\
.menu{position:absolute;top:calc(6px + env(safe-area-inset-top));right:6px;display:flex;gap:4px;pointer-events:auto;flex-wrap:wrap;justify-content:flex-end;max-width:70%}\
.mb{position:relative;background:linear-gradient(#5d7096,#34425e);border:1px solid #a9bbdc;color:#fff;border-radius:6px;padding:5px 8px;font-size:12px;cursor:pointer}.mb em{position:absolute;top:-5px;right:-5px;background:#e33;border-radius:8px;font-style:normal;font-size:10px;padding:0 4px}\
.mapinfo{position:absolute;top:calc(6px + env(safe-area-inset-top));left:8px;font-size:12px;text-shadow:0 0 3px #000,0 0 3px #000;pointer-events:auto}.mapinfo b{font-size:14px;color:#fff6c0}\
.netinfo{position:absolute;top:52px;left:8px;font:11px monospace;background:#000a;padding:4px 6px;border-radius:4px;white-space:pre}\
.chat{position:absolute;left:6px;bottom:44px;width:min(60vw,380px);font-size:12px;pointer-events:none}.chat div{text-shadow:0 0 2px #000,0 0 3px #000;line-height:1.35}.chat .sys{color:#fff3a0}.chat .exp{color:#c5f5a0}.chat .chat{color:#fff;position:static;width:auto}\
.chatin{position:absolute;left:6px;bottom:44px;display:none;gap:4px;pointer-events:auto;width:min(80vw,420px)}.chatin input{flex:1;padding:6px;border-radius:5px;border:1px solid #8ea4c8;background:#fff;color:#111;font-size:14px}\
.banner{position:absolute;top:18%;left:50%;transform:translateX(-50%);font-size:18px;font-weight:700;color:#fff6c0;text-shadow:0 0 4px #000,0 0 8px #000;opacity:0;transition:opacity .4s;white-space:nowrap}\
.ctl{position:absolute;pointer-events:auto;touch-action:none;transform:translate(-50%,50%)}\
.dpad{border-radius:50%}.dpad::before{content:"";position:absolute;left:-45%;right:-45%;top:-50%;bottom:-8%;border-radius:45%}.dpad b{position:absolute;width:34%;height:34%;background:#2b3a55cc;border:2px solid #fff8;display:flex;align-items:center;justify-content:center;font-size:20px;color:#fff;border-radius:8px}.dpad b.on{background:#ffd84acc;color:#3a2400}.dpad .u{left:33%;top:0}.dpad .d{left:33%;bottom:0}.dpad .l{left:0;top:33%}.dpad .r{right:0;top:33%}.dpad .c{left:33%;top:33%;background:#2b3a5588;border-radius:4px}\
.tb{border-radius:50%;border:2px solid #fff8;background:#2b3a55cc;color:#fff;font-size:13px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.1;overflow:hidden}.tb.on{background:#ffd84acc;color:#3a2400}.tb img{width:58%}.tb small{font-size:10px;opacity:.8}.tb.empty{border-style:dashed;opacity:.6}\
.editing .ctl{outline:2px dashed #ffd84a}.editing .ctl.pick{outline:3px solid #ff5050}\
.editbar{position:absolute;left:50%;top:8px;transform:translateX(-50%);pointer-events:auto;background:#28324aee;border:2px solid #b8c8e6;border-radius:10px;padding:6px 10px;font-size:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;max-width:96vw;z-index:5}.editbar input[type=range]{width:90px}\
.touch .chat{top:calc(66px + env(safe-area-inset-top));bottom:auto!important;width:min(42vw,340px)}.touch .chatin{top:calc(60px + env(safe-area-inset-top));bottom:auto}\
.saved{position:absolute;top:calc(48px + env(safe-area-inset-top));left:8px;font-size:11px;color:#c5f5a0;text-shadow:0 0 3px #000;opacity:0;transition:opacity .5s}\
.rotate{position:absolute;inset:0;background:#1c2436f2;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;pointer-events:auto;font-size:18px;z-index:9;text-align:center}\
.slots{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.slot{background:#1b2338;border:1px solid #56658a;border-radius:6px;padding:4px;text-align:center;min-height:64px;font-size:12px}.slot.hi{outline:2px solid #ffd84a}.slot img{width:30px}.slot u{display:block;text-decoration:none;color:#ffd84a;font-weight:700}\
.win{position:absolute;left:50%;top:50%;transform:translate(-50%,-52%);width:min(94vw,440px);max-height:min(82vh,560px);display:flex;flex-direction:column;pointer-events:auto;background:linear-gradient(#41527a,#28324a);border:2px solid #b8c8e6;border-radius:10px;box-shadow:0 6px 24px #0009;font-size:13px}\
.win h3{margin:0;padding:6px 10px;font-size:14px;background:linear-gradient(#6b80aa,#46587e);border-radius:8px 8px 0 0;display:flex;justify-content:space-between;align-items:center}.win h3 button{background:#c33;border:1px solid #fff8;color:#fff;border-radius:4px;width:26px;height:24px}\
.wb{padding:8px 10px;overflow:auto}.tabs{display:flex;gap:3px;margin-bottom:6px}.tabs button{flex:1;padding:5px 0;border:1px solid #8ea4c8;background:#2b3754;color:#cfdaf0;border-radius:5px 5px 0 0;font-size:12px}.tabs button.on{background:#f0f4ff;color:#223}\
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:3px}.cell{position:relative;aspect-ratio:1;background:#1b2338;border:1px solid #56658a;border-radius:4px;display:flex;align-items:center;justify-content:center}.cell img{width:80%;image-rendering:auto}.cell em{position:absolute;right:2px;bottom:0;font-style:normal;font-size:10px;text-shadow:0 0 2px #000}.cell.sel{outline:2px solid #ffd84a}\
.det{margin-top:8px;background:#1b2338;border:1px solid #56658a;border-radius:6px;padding:6px 8px;line-height:1.5}.det b{color:#ffd84a}.det .bad{color:#ff8080}.det .gd{color:#9fe09f}\
.btn{background:linear-gradient(#ffe48a,#e0a820);color:#3a2400;border:1px solid #7a5a00;border-radius:5px;padding:5px 10px;font-weight:700;margin:3px 3px 0 0;font-size:12px}.btn.g{background:linear-gradient(#e6ecf8,#a9b6d0);color:#223;border-color:#556}.btn.r{background:linear-gradient(#ff9a9a,#d33);color:#fff;border-color:#700}\
.row{display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid #fff1}.row .f{flex:1}.row img{width:30px;height:30px}\
.say{background:#fff;color:#222;border-radius:8px;padding:10px;margin-bottom:6px;line-height:1.6}.npcimg{float:left;margin:0 8px 4px 0;height:90px}\
.gm h4{margin:10px 0 4px;color:#ffd84a;font-size:13px;border-bottom:1px solid #fff3}.gm input,.gm select,.win input.t{padding:4px;border-radius:4px;border:1px solid #8ea4c8;background:#fff;color:#111;width:70px;font-size:13px}.gm select{width:auto;max-width:180px}.gm label{margin-right:10px;white-space:nowrap}\
.modal{position:absolute;inset:0;background:#0007;display:flex;align-items:center;justify-content:center;pointer-events:auto}\
.near{position:absolute;left:50%;bottom:120px;transform:translateX(-50%);pointer-events:auto}\
';
  var touchUI = false;
  UI.init = function () {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var R = document.createElement('div'); R.id = 'ui'; document.body.appendChild(R);
    R.innerHTML = '<div class="mapinfo" id="mapinfo"></div><div class="netinfo" id="netinfo" style="display:none"></div><div class="menu" id="menu"></div>' +
      '<div class="chat" id="chatlog"></div><div class="chatin" id="chatin"><input id="chatbox" maxlength="70" placeholder="輸入訊息，Enter 送出"><button class="btn" data-a="chatSend">送出</button></div>' +
      '<div class="banner" id="banner"></div><div class="near" id="near"></div>' +
      '<div id="touch"></div><div id="winhost"></div><div id="winhost2"></div><div class="saved" id="saved">✓ 已自動存檔</div><div class="rotate" id="rotate"><div>⟳<br>請把手機轉成橫向</div><button class="btn" data-a="fs">切換全螢幕橫向</button></div>' +
      '<div class="hud" id="hud"><div class="xp" id="xp"><i></i><span></span></div><div class="lv" id="hlv"></div><div class="nm" id="hnm"></div><div class="bar hp" id="hhp"><i></i><span></span></div><div class="bar mp" id="hmp"><i></i><span></span></div><button class="mb" data-a="chat">聊天</button></div>';
    var M = [['inv', '背包', 'I'], ['eq', '裝備', 'E'], ['stat', '能力', 'U'], ['skill', '技能', 'K'], ['slots', '快捷欄', 'O'], ['pet', '寵物', 'P'], ['emo', '表情', 'F1'], ['set', '設定', '']];
    $('menu').innerHTML = M.map(function (m) { return '<button class="mb" data-a="open" data-w="' + m[0] + '" id="mb_' + m[0] + '">' + m[1] + (m[2] ? '<small style="opacity:.6"> ' + m[2] + '</small>' : '') + '</button>'; }).join('') + (lsGet('mw_gm') === '1' ? '<button class="mb" data-a="open" data-w="gm" style="background:linear-gradient(#a33,#611)">開發者</button>' : '');
    R.addEventListener('click', onClick);
    R.addEventListener('change', onChange);
    touchUI = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /[?&]touch=1/.test(location.search);
    if (touchUI) { R.classList.add('touch'); buildTouch(); }
    window.addEventListener('resize', function () { UI.checkRotate(); if (touchUI) placeCtl(); }); UI.checkRotate();
    keyboard();
    // 點 NPC：在所有介面之前先判斷（只要點的不是介面按鈕、視窗），一點就對話；萬一手機沒送 pointerdown，用 click 補一次
    var tapT = 0;
    function npcTap(e) { if (!G.map || !MW.R || !MW.R.cv || document.getElementById('login')) return;
      var why = e.target !== MW.R.cv ? '點到的不是遊戲畫面而是 ' + elName(e.target) : MW.V83WIN && MW.V83WIN.hit && MW.V83WIN.hit(e) ? '點到視窗' : MW.V83BAR && MW.V83BAR.hitUI && MW.V83BAR.hitUI(e) ? '點到下方介面' : '';
      if (why) { if (e.type === 'pointerdown' && e.target !== MW.R.cv) diag(e, why); return; }
      if (e.pointerType === 'mouse' && e.type !== 'dblclick') return;   // 原著：滑鼠要點兩下 NPC 才對話（手機一點就對話）
      if (Date.now() - tapT < 400) return; var r = canvasTap(e); if (r) tapT = Date.now(); diag(e, r ? '→ 跟 ' + MW.NPCS[r].n + ' 對話' : '沒點到 NPC'); }
    window.addEventListener('pointerdown', npcTap, true); window.addEventListener('click', npcTap, true); window.addEventListener('dblclick', function (e) { npcTap({ type: 'dblclick', pointerType: 'mouse', target: e.target, clientX: e.clientX, clientY: e.clientY }); }, true);
    $('mapinfo').addEventListener('click', function () { UI.open('who'); });
    UI.onMap();
  };
  // ---------- 鍵盤 ----------
  function keyboard() {
    var FK = { F1: 0, F2: 1, F3: 2, F4: 3, F5: 4, F6: 5, F7: 6 };
    var block = { F1: 1, F2: 1, F3: 1, F4: 1, F5: 1, F6: 1, F7: 1, ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, Space: 1, AltLeft: 1, AltRight: 1 };
    window.addEventListener('keydown', function (e) {
      var typing = document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
      if (typing) { if (e.code === 'Enter' && document.activeElement.id === 'chatbox') { sendChat(); } if (e.code === 'Escape') document.activeElement.blur(); return; }
      if (block[e.code]) e.preventDefault();
      if (!e.repeat) {
        if (FK[e.code] != null) { G.setExpr(MW.AV.EXPR_KEYS[FK[e.code]]); return; }
        if (e.code === 'Enter') { openChat(); e.preventDefault(); return; }
        if (e.code === 'Escape') { UI.close(); return; }
        var w = { KeyI: 'inv', KeyE: 'eq', KeyU: 'stat', KeyK: 'skill', KeyO: 'slots', KeyP: 'pet' }[e.code]; if (w) { UI.st.win === w ? UI.close() : UI.open(w); return; }
      }
      G.keys[e.code] = 1;
    });
    window.addEventListener('keyup', function (e) { G.keys[e.code] = 0; }, true);   // 捕獲階段：其他畫面（例如購物商城）吃掉按鍵時，放開方向鍵也一定收得到
    // 切到別的程式、鎖螢幕、來電：所有按住的鍵、手機按鍵都當作放開（避免角色一直往同一邊走）
    function resetInput() { G.keys = {}; var t = G.touch || {}; ['l', 'r', 'u', 'd', 'j', 'atk', '_u'].forEach(function (k) { t[k] = false; }); G.touch = t; }
    UI.resetInput = resetInput;
    // 手機：切到別的程式回來會離開全螢幕；再點一下畫面就自動回到橫向全螢幕
    var fsT = 0; window.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || !touchUI || document.fullscreenElement || Date.now() - fsT < 3000) return; fsT = Date.now(); UI.fullscreen(); }, true);
    window.addEventListener('blur', resetInput); document.addEventListener('visibilitychange', function () { if (document.hidden) resetInput(); }); window.addEventListener('pagehide', resetInput);
  }
  function anyMoveKey() { var k = G.keys; return k.ArrowLeft || k.ArrowRight; }
  // ---------- 手機按鍵：十字鍵、攻擊、跳躍、快捷欄（位置、大小、透明度可自訂） ----------
  var SLOT_LAB = ['A', 'S', 'D', 'F', 'Q', 'W', 'R', 'T'];
  var DEF_LAYOUT = { op: 0.8, n: 4, b: { dpad: { ax: 'l', dx: 100, dy: 125, s: 156 }, atk: { ax: 'r', dx: 72, dy: 100, s: 86 }, j: { ax: 'r', dx: 172, dy: 82, s: 64 },
    q0: { ax: 'r', dx: 165, dy: 160, s: 56 }, q1: { ax: 'r', dx: 70, dy: 200, s: 56 }, q2: { ax: 'r', dx: 250, dy: 110, s: 54 }, q3: { ax: 'r', dx: 150, dy: 235, s: 54 },
    q4: { ax: 'r', dx: 250, dy: 185, s: 52 }, q5: { ax: 'r', dx: 230, dy: 255, s: 52 }, q6: { ax: 'r', dx: 60, dy: 280, s: 52 }, q7: { ax: 'r', dx: 320, dy: 150, s: 52 } } };
  function loadLayout() { var L = null; try { L = JSON.parse(lsGet('mw_layout') || 'null'); } catch (e) { } L = L || {}; var D = JSON.parse(JSON.stringify(DEF_LAYOUT)); if (L.b) Object.keys(L.b).forEach(function (k) { D.b[k] = L.b[k]; }); if (L.op != null) D.op = L.op; if (L.n != null) D.n = L.n; return D; }
  var LAY = null, editing = false, pickId = null;
  function placeCtl() {
    Object.keys(LAY.b).forEach(function (k) { var el = $('c_' + k); if (!el) return; var b = LAY.b[k], vis = !/^q/.test(k) || +k.slice(1) < LAY.n;
      el.style.display = vis ? '' : 'none'; el.style.width = el.style.height = b.s + 'px'; el.style.left = (b.ax === 'l' ? b.dx : innerWidth - b.dx) + 'px'; el.style.bottom = b.dy + 'px'; el.style.opacity = LAY.op; });
  }
  function buildTouch() {
    LAY = loadLayout(); var T = $('touch'), h = '<div class="ctl dpad" id="c_dpad"><b class="u">▲</b><b class="l">◀</b><b class="c"></b><b class="r">▶</b><b class="d">▼</b></div>' +
      '<div class="ctl tb" id="c_atk" data-k="atk">攻擊</div><div class="ctl tb" id="c_j" data-k="j">跳躍</div>';
    for (var i = 0; i < 8; i++) h += '<div class="ctl tb" id="c_q' + i + '" data-k="q' + i + '"></div>';
    T.innerHTML = h; placeCtl(); UI.slotDirty = 1;
    var pad = $('c_dpad'), pid = null, arms = { u: pad.querySelector('.u'), d: pad.querySelector('.d'), l: pad.querySelector('.l'), r: pad.querySelector('.r') };
    function setPad(e) { var r = pad.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5, t = G.touch;
      // 手機觸控（參考市售手機遊戲）：判定範圍比圖示大（上、左、右各往外多約一半；圖示不變），手指滑出範圍也繼續算；
      //   左右以水平距離為主，往上要明顯往上才算（避免按左右時手指偏上就誤觸「上」）；下面不加大，避免誤趴下、誤下跳
      var up = dy < -0.17 && -dy >= Math.abs(dx); t.u = up; t.l = !up && dx < -0.17; t.r = !up && dx > 0.17; t.d = dy > 0.17 && dy > Math.abs(dx) * 0.45;   /* 使用者要求：拿掉左上、右上（7、9）斜角，那塊空間以 45 度線平分給上、左、右；下面與左下、右下（1、3）不變 */
      Object.keys(arms).forEach(function (k) { arms[k].classList.toggle('on', !!t[k]); });
      if (t.u && !t._u) { var n = nearNpc(); if (n && !nearPortalOrRope()) UI.talk(n[0]); } t._u = t.u; }
    function endPad() { pid = null; var t = G.touch; t.l = t.r = t.u = t.d = t._u = false; Object.keys(arms).forEach(function (k) { arms[k].classList.remove('on'); }); }
    // 拖曳（按鍵配置模式）
    var drag = null;
    function startDrag(el, k, e) { pickId = k; drag = { k: k, x: e.clientX, y: e.clientY, b: JSON.parse(JSON.stringify(LAY.b[k])) }; Array.prototype.forEach.call(document.querySelectorAll('.ctl'), function (x) { x.classList.toggle('pick', x === el); }); editBar(); }
    function moveDrag(e) { if (!drag) return; var b = LAY.b[drag.k], nx = (drag.b.ax === 'l' ? drag.b.dx : innerWidth - drag.b.dx) + e.clientX - drag.x, ny = drag.b.dy - (e.clientY - drag.y);
      nx = Math.max(20, Math.min(innerWidth - 20, nx)); ny = Math.max(10, Math.min(innerHeight - 30, ny)); b.ax = nx < innerWidth / 2 ? 'l' : 'r'; b.dx = b.ax === 'l' ? nx : innerWidth - nx; b.dy = ny; placeCtl(); }
    pad.addEventListener('pointerdown', function (e) { e.preventDefault(); pad.setPointerCapture(e.pointerId); if (editing) { startDrag(pad, 'dpad', e); return; } pid = e.pointerId; setPad(e); });
    pad.addEventListener('pointermove', function (e) { if (editing) moveDrag(e); else if (e.pointerId === pid) setPad(e); });
    pad.addEventListener('pointerup', function () { drag = null; endPad(); }); pad.addEventListener('pointercancel', function () { drag = null; endPad(); });
    Array.prototype.forEach.call(T.querySelectorAll('.tb'), function (b) {
      var k = b.getAttribute('data-k');
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.setPointerCapture(e.pointerId); if (editing) { startDrag(b, k, e); return; }
        if (/^q/.test(k) && !(G.me.quick || [])[+k.slice(1)]) { UI.open('slots'); return; }
        b.classList.add('on'); G.touch[k] = true; });
      b.addEventListener('pointermove', function (e) { if (editing) moveDrag(e); });
      function up() { drag = null; b.classList.remove('on'); G.touch[k] = false; }
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function slotHtml(i) { var sl = (G.me.quick || [])[i]; if (!sl) return '<span style="font-size:20px">＋</span><small>' + SLOT_LAB[i] + '</small>';
    if (sl.t === 'skill') { var S = MW.SKILLS[sl.id], si = ICON.skill && ICON.skill(sl.id); return (si ? '<img src="' + si + '">' : (S ? S.n : '?')) + '<small>' + SLOT_LAB[i] + '</small>'; }
    var c = 0; G.me.inv.use.forEach(function (x) { if (x.id === sl.id) c += x.q; }); return '<img src="' + ICON.url(sl.id) + '"><small>' + c + '</small>'; }
  function refreshSlots() { for (var i = 0; i < 8; i++) { var b = $('c_q' + i); if (!b) continue; var h = slotHtml(i); if (b._h !== h) { b._h = h; b.innerHTML = h; b.classList.toggle('empty', !(G.me.quick || [])[i]); } } }
  // 按鍵配置模式
  UI.editLayout = function (on) { if (!touchUI) { G.sys('按鍵配置只在手機上有'); return; } editing = on; pickId = null; document.getElementById('ui').classList.toggle('editing', on); var eb = $('editbar'); if (eb) eb.remove(); if (on) { UI.close(); editBar(); } else { lsSet('mw_layout', JSON.stringify(LAY)); Array.prototype.forEach.call(document.querySelectorAll('.ctl'), function (x) { x.classList.remove('pick'); }); G.sys('按鍵配置已儲存'); } };
  function editBar() {
    var eb = $('editbar'); if (!eb) { eb = document.createElement('div'); eb.className = 'editbar'; eb.id = 'editbar'; $('ui').appendChild(eb); }
    var b = pickId ? LAY.b[pickId] : null;
    eb.innerHTML = '<b>拖曳按鍵調整位置</b>' + (b ? '<label>大小 <input type="range" min="36" max="200" value="' + b.s + '" id="ebS"></label>' : '<small>（點一下按鍵可調大小）</small>') +
      '<label>透明度 <input type="range" min="20" max="100" value="' + Math.round(LAY.op * 100) + '" id="ebO"></label><label>快捷欄 <select id="ebN">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return '<option' + (n === LAY.n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select> 格</label>' +
      '<button class="btn g" id="ebR">還原預設</button><button class="btn" id="ebD">完成</button>';
    if (b) $('ebS').oninput = function () { b.s = +this.value; placeCtl(); };
    $('ebO').oninput = function () { LAY.op = this.value / 100; placeCtl(); };
    $('ebN').onchange = function () { LAY.n = +this.value; placeCtl(); };
    $('ebR').onclick = function () { LAY = JSON.parse(JSON.stringify(DEF_LAYOUT)); pickId = null; placeCtl(); editBar(); };
    $('ebD').onclick = function () { UI.editLayout(false); };
  }
  // 全螢幕＋鎖定橫向（Android Chrome 支援；iPhone 要「加入主畫面」）
  UI.fullscreen = function () { var d = document.documentElement, rq = d.requestFullscreen || d.webkitRequestFullscreen; var p = null; try { p = rq && rq.call(d, { navigationUI: 'hide' }); } catch (e) { }
    function lock() { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(function () { }); } catch (e) { } }
    if (p && p.then) p.then(lock).catch(function () { }); else lock(); };
  UI.checkRotate = function () { var r = $('rotate'); if (!r) return; r.style.display = touchUI && innerHeight > innerWidth ? 'flex' : 'none'; };
  // ---------- NPC ----------
  function nearNpc() { var P = G.pl, best = null; ((G.map && G.map.npcs) || []).forEach(function (n) { if (Math.abs(n[1] - P.x) < 70 && Math.abs(n[2] - P.y) < 50) best = n; }); return best; }
  UI.upTalk = function () { var n = nearNpc(); if (n && !nearPortalOrRope()) { UI.talk(n[0]); return true; } return false; };   // 手機方向鍵「上」：在 NPC 旁邊就對話（跟鍵盤上鍵一樣）
  function nearPortalOrRope() { var P = G.pl; return ((G.map && G.map.portals) || []).some(function (p) { return MW.PORTAL ? MW.PORTAL.near(p, P) : Math.abs(p.x - P.x) < 34 && Math.abs(p.y - P.y) < 40; }) || G.ropes.some(function (r) { return Math.abs(P.x - r.x) < 16 && P.y > r.y0 + 4 && P.y <= r.y1 + 6; }); }
  function canvasTap(e) {
    var R = MW.R, wx = e.clientX * R.dpr / R.scale + G.cam.x - R.vw / 2, wy = e.clientY * R.dpr / R.scale + G.cam.y - R.vh / 2;
    var best = null, bd = 1e9; (G.map.npcs || []).forEach(function (n) { var N = MW.NPCS[n[0]], art = N && (N.look ? {} : A.npcs[N.art]); if (!art) return; var h = N.look ? 80 : art.h * (art.scale || 0.5), w = N.look ? 44 : art.w * (art.scale || 0.5), dx = Math.abs(wx - n[1]);
      if (dx < w / 2 + 24 && wy < n[2] + 75 && wy > n[2] - h - 12 && dx < bd) { bd = dx; best = n; } });   // 手指點：範圍放寬（含名牌、名牌下面的「Click」提示），只找最近的一位
    UI._tapW = [Math.round(wx), Math.round(wy)];
    if (best) { UI.talk(best[0]); return best[0]; } return false;
  }
  // 開發者診斷：開發者模式下，點遊戲畫面時在聊天欄顯示一行（點到哪裡、最近的 NPC 在哪、結果），找出點不到 NPC 的原因
  function elName(el) { return el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '') : '?'; }
  function diag(e, res) { return;   // 診斷已取消
    if (lsGet('mw_gm') !== '1') return; try { var R = MW.R, wx = Math.round(e.clientX * R.dpr / R.scale + G.cam.x - R.vw / 2), wy = Math.round(e.clientY * R.dpr / R.scale + G.cam.y - R.vh / 2), nb = null, bd = 1e9;
    (G.map.npcs || []).forEach(function (n) { var d = Math.abs(n[1] - wx) + Math.abs(n[2] - 40 - wy); if (d < bd) { bd = d; nb = n; } });
    G.sys('[診斷] ' + res + (MW.QD && MW.QD.busy ? '（對話中）' : '') + '｜任務 ' + (MW.QD ? Object.keys(MW.QD.q).length : 0) + ' 個｜' + e.type + ' 點(' + wx + ',' + wy + ')' + (nb ? ' 最近 ' + MW.NPCS[nb[0]].n + '(' + nb[1] + ',' + nb[2] + ')' : '')); } catch (x) { } }   // 結果放最前面（聊天欄太窄會截掉後面）
  UI.diag = null;
  // ---------- 依道具 id 使用（快捷欄、寵物自動吃藥共用） ----------
  UI.useItemId = function (id, silent) { var i = G.me.inv.use.findIndex(function (x) { return x.id === id; }); if (i < 0) { if (!silent) G.sys('「' + (MW.ITEMS[id] || { n: id }).n + '」用完了'); return false; } var D = MW.ITEMS[id]; if (D.scroll) return false; UI.useItem(i); return true; };
  UI.useItem = function (idx) {
    var me = G.me, it = me.inv.use[idx]; if (!it) return; var D = MW.ITEMS[it.id];
    if (D.scroll) { if (!MW.UI2 || !MW.UI2.bg_inv) { UI.st.scroll = idx; UI.open('scroll'); return; }
      // 原著：用卷軸後游標變成卷軸，再點背包或身上要衝的裝備
      UI.st.scroll = idx; UI.st.scrollMode = 1; UI.st.scrConf = null; UI.st.tab = 'equip'; UI.st.sel = null; UI.st.multi = null; UI.open('inv'); G.sys('請點要使用「' + D.n + '」的裝備（背包或身上的裝備）'); return; }
    if (G.pl.dead) return;
    if (D.hp) me.hp = Math.min(G.hpMax(), me.hp + D.hp); if (D.mp) me.mp = Math.min(G.mpMax(), me.mp + D.mp);
    it.q--; if (it.q <= 0) me.inv.use.splice(idx, 1); G.snd('pick'); UI.slotDirty = 1; if (UI.st.win === 'inv') UI.render();
  };
  // ---------- 聊天 ----------
  function openChat() { var c = $('chatin'); c.style.display = 'flex'; $('chatlog').style.bottom = '84px'; $('chatbox').focus(); }
  function closeChat() { $('chatin').style.display = 'none'; $('chatlog').style.bottom = '44px'; $('chatbox').blur(); }
  function sendChat() { var t = $('chatbox').value.trim(); $('chatbox').value = ''; closeChat(); if (!t) return; G.chat.push({ t: G.me.name + '：' + t, cls: 'chat', ts: G.t }); UI.chatDirty = 1; G.mySay = t; G.mySayT = G.t; NET.send('ch', { n: G.me.name, t: t }); }
  UI.banner = function (t) { var b = $('banner'); if (!b) return; b.textContent = t; b.style.opacity = 1; clearTimeout(UI._bt); UI._bt = setTimeout(function () { b.style.opacity = 0; }, 2600); };
  UI.dead = function () { $('winhost').innerHTML = '<div class="modal"><div class="win" style="position:static;transform:none;width:280px"><h3>你倒下了</h3><div class="wb" style="text-align:center"><p>回到晨光村復活？</p><button class="btn" data-a="revive">復活</button></div></div></div>'; UI.st.win = 'dead'; };
  UI.onMap = function () { var M = G.map; if (!M || !$('mapinfo')) return; UI.mapDirty = 1; };
  // ---------- 每幀更新 HUD ----------
  var hudT = 0, fpsN = 0, fpsT = 0, fps = 0;
  UI.tick = function (dt) {
    fpsN++; fpsT += dt; if (fpsT >= 1) { fps = fpsN; fpsN = 0; fpsT = 0; }
    hudT += dt; if (hudT < 0.1) return; hudT = 0;
    var me = G.me, hm = G.hpMax(), mm = G.mpMax(), need = MW.expNeed(me.lv);
    $('hlv').textContent = 'Lv.' + me.lv; $('hnm').innerHTML = '<b>' + esc(me.name) + '</b><i>' + G.job().n + '</i>';
    setBar('hhp', me.hp, hm, 'HP'); setBar('hmp', me.mp, mm, 'MP');
    $('xp').firstChild.style.width = Math.min(100, me.exp / need * 100) + '%'; $('xp').lastChild.textContent = 'EXP ' + me.exp + ' / ' + need + ' (' + (me.exp / need * 100).toFixed(2) + '%)';
    var rate = G.rates.exp !== 1 || G.rates.drop !== 20 || G.rates.meso !== 1 ? ' · 倍率 經驗×' + G.rates.exp + ' 掉寶×' + G.rates.drop : '';
    $('mapinfo').innerHTML = '<b>' + esc(G.map ? G.map.n : '') + '</b><br>' + esc(NET.ready ? NET.status + ' · ' + NET.count() + '/6 人' : NET.status) + esc(rate);
    var badge = function (id, v) { var b = $('mb_' + id); if (!b) return; var e = b.querySelector('em'); if (v && !e) { e = document.createElement('em'); b.appendChild(e); } if (e) { if (v) e.textContent = v; else e.remove(); } };
    badge('stat', me.ap || 0); badge('skill', me.sp || 0);
    if (UI.chatDirty) { UI.chatDirty = 0; UI.chatShown = G.chat.slice(-7); }
    var open = $('chatin').style.display === 'flex';
    $('chatlog').innerHTML = (UI.chatShown || []).filter(function (c) { return open || G.t - c.ts < 25; }).map(function (c) { return '<div class="' + c.cls + '">' + esc(c.t) + '</div>'; }).join('');
    var ni = $('netinfo'); if (G.gm.show) { ni.style.display = 'block'; ni.textContent = '模式 ' + NET.mode + ' · 房間 ' + NET.roomNo + ' · 我 ' + String(NET.me).slice(0, 6) + '\n同房 ' + Object.keys(NET.peers).length + ' 人 · 同圖 ' + Object.keys(G.others).filter(function (k) { return G.others[k].m === G.mapId; }).length + ' 人 · 判定者 ' + (G.auth ? '是我' : '別人') + '\n怪物 ' + Object.keys(G.mobs).length + ' · 掉落 ' + Object.keys(G.drops).length + ' · FPS ' + fps + '\n倍率 經驗×' + G.rates.exp + ' 掉寶×' + G.rates.drop + ' 葉幣×' + G.rates.meso; } else ni.style.display = 'none';
    var n = nearNpc(), nr = $('near'); var want = '';   /* 原著沒有「與 NPC 對話」按鈕 */ if (nr.getAttribute('data-n') !== want) { nr.setAttribute('data-n', want); nr.innerHTML = want ? '<button class="btn" data-a="talk" data-n="' + want + '">與 ' + esc(MW.NPCS[want].n) + ' 對話' + (touchUI ? '' : '（↑）') + '</button>' : ''; }
    if (touchUI) refreshSlots();
    if (G.savedAt && G.savedAt !== UI._sa && Date.now() - (UI._saShow || 0) > 12000) { UI._sa = G.savedAt; UI._saShow = Date.now(); var sv = $('saved'); sv.style.opacity = 1; setTimeout(function () { sv.style.opacity = 0; }, 1500); }
  };
  function setBar(id, v, m, lab) { var b = $(id); b.firstChild.style.width = Math.max(0, Math.min(100, v / m * 100)) + '%'; b.lastChild.textContent = lab + ' ' + Math.max(0, Math.round(v)) + ' / ' + m; }

  // ======================= 視窗 =======================
  UI.open = function (w, o) { var S0 = UI.st; if ((w === 'inv' || w === 'eq') && (S0.win === 'inv' || S0.win === 'eq') && S0.win !== w) { if (S0.win2 === w) S0.win2 = null; else S0.win2 = w; G.snd('click'); UI.render(); return; } if (w === S0.win2) S0.win2 = null; if (w !== 'inv' && w !== 'eq') S0.win2 = null; UI.st.win = w; if (o) Object.keys(o).forEach(function (k) { UI.st[k] = o[k]; }); if (w === 'inv' && UI.st.sel && UI.st.sel.tab !== UI.st.tab) UI.st.sel = null; G.snd('click'); UI.render(); };
  UI.close = function () { if (UI.st.win === 'dead') return; UI.st.scrollMode = 0; UI.st.scrConf = null; UI.st.multi = null; UI.st.win = null; UI.st.sel = null; UI.st.npc = null; UI.st.shop = null; UI.st.storage = 0; $('winhost').innerHTML = ''; if (UI.st.win2) { UI.st.win = UI.st.win2; UI.st.win2 = null; UI.render(); } };
  UI.talk = function (id) { var D = MW.NPCS[id]; if (!D) return; UI.st.shop = null; UI.st.storage = 0; UI.open('npc', { npc: id, step: 0 }); };
  // 原著視窗：整張原著底圖（固定大小，依螢幕縮放），內容用絕對位置疊上去
  function msWin(kind, W, H, cx, inner, side) { var A = MW.UI2, av = innerHeight - 76, k = Math.max(0.75, Math.min(1.35, av / H, (innerWidth - 16) / (W + 190)));   // 上方選單與下方狀態列之間置中
    return '<div class="win mswin" data-k="' + kind + '" style="width:' + (W + (side ? 190 : 0)) + 'px;height:' + H + 'px;top:' + (44 + av / 2) + 'px;transform:translate(-50%,-50%) scale(' + k + ')"><div class="msbg" style="width:' + W + 'px;height:' + H + 'px;background-image:url(' + A['bg_' + kind] + ')">' +
      '<button class="msx" data-a="close" style="left:' + cx + 'px;top:6px"></button>' + inner + '</div>' + (side ? '<div class="msside det">' + side + '</div>' : '') + '</div>'; }
  function at(x, y, w, h) { return 'left:' + x + 'px;top:' + y + 'px' + (w ? ';width:' + w + 'px' : '') + (h ? ';height:' + h + 'px' : ''); }
  function win(title, body, wide) { return '<div class="win"' + (wide ? ' style="width:min(96vw,520px)"' : '') + '><h3><span>' + title + '</span><button data-a="close">✕</button></h3><div class="wb">' + body + '</div></div>'; }
  function stline(s) { var N = { watk: '物理攻擊', matk: '魔法攻擊', def: '防禦', str: 'STR', dex: 'DEX', int: 'INT', luk: 'LUK', hpMax: 'HP', mpMax: 'MP', speed: '移動速度', jump: '跳躍力', mdef: '魔法防禦', acc: '命中', eva: '迴避' }; return Object.keys(s || {}).filter(function (k) { return s[k]; }).map(function (k) { return (N[k] || k) + ' +' + s[k]; }).join('、'); }
  function itemDet(it, where) {
    var D = MW.ITEMS[it.id], h = '<b>' + esc(G.itemName(it)) + '</b>';
    if (D.type === 'equip') {
      var me = G.me, req = D.req || {}, okLv = me.lv >= (req.lv || 0), okJob = !req.job || req.job === me.job || (Array.isArray(req.job) && req.job.indexOf(me.job) >= 0);
      h += '<br>部位：' + (MW.SLOTS.filter(function (s) { return s[0] === D.slot; })[0] || ['', ''])[1] + (D.wt ? '　類型：' + ({ sword: '單手劍', axe: '單手斧', blunt: '單手棍', dagger: '短劍', wand: '短杖', staff: '長杖', sword2: '雙手劍', axe2: '雙手斧', blunt2: '雙手棍', spear: '槍', polearm: '矛', bow: '弓', xbow: '弩', claw: '拳套', knuckle: '指虎', gun: '火槍', any: '武器' }[D.wt] || '武器') : '');
      h += '<br><span class="' + (okLv ? '' : 'bad') + '">需求等級 ' + (req.lv || 0) + '</span>' + (req.job ? '　<span class="' + (okJob ? '' : 'bad') + '">需求職業 ' + [].concat(req.job).map(function (j) { return MW.JOBS[j].n; }).join('、') + '</span>' : '') + ['str', 'dex', 'int', 'luk'].filter(function (k) { return req[k]; }).map(function (k) { return '　<span class="' + (G.total(k) >= req[k] ? '' : 'bad') + '">需求 ' + k.toUpperCase() + ' ' + req[k] + '</span>'; }).join('');
      h += '<br>' + (stline(it.s) || '無屬性') + '<br>可衝次數：' + (it.upg || 0) + (it.fail ? '　（失敗 ' + it.fail + ' 次）' : '');
    } else { if (D.d) h += '<br>' + esc(D.d); if (it.q > 1) h += '<br>數量：' + it.q; }
    if (D.price) h += '<br><span style="opacity:.7">賣價 ' + sellPrice(it.id) + ' 葉幣</span>';
    return h;
  }
  function canScroll(it) { var sc = G.me.inv.use[UI.st.scroll]; if (!sc || !it) return false; var F = MW.ITEMS[sc.id].scroll, D = MW.ITEMS[it.id]; if (!F || !D || D.type !== 'equip') return false; if (F.for !== 'any' && D.slot !== F.for) return false; if (F.wt && String(D.art || '').slice(0, 3) !== String(F.wt)) return false; return F.white ? (it.fail || 0) > 0 : (it.upg || 0) > 0; }
  function scrSide() { var S = UI.st, sc = G.me.inv.use[S.scroll]; if (!sc) return ''; var SD = MW.ITEMS[sc.id], c = S.scrConf, it = c ? (c.w === 'eq' ? G.me.eq[c.k] : G.me.inv.equip[c.k]) : null;
    var h = '<b style="color:#ffd84a">使用卷軸中</b><br>' + esc(SD.n) + '（成功率 ' + SD.scroll.rate + '%）<br>' + esc(SD.d || '') + '<br>';
    if (it) h += '<br>要對「' + esc(G.itemName(it)) + '」使用嗎？<br><small>' + stline(it.s) + '　可衝 ' + (it.upg || 0) + '</small><br><button class="btn" data-a="scrOk">確定</button><button class="btn g" data-a="scrNo">取消</button>';
    else h += '<br>請點一件可以衝的裝備（亮的格子）。<br>' + (UI.st.win === 'inv' ? '<button class="btn g" data-a="open" data-w="eq">改點身上的裝備</button>' : '<button class="btn g" data-a="open" data-w="inv">改點背包的裝備</button>') + '<button class="btn g" data-a="scrEnd">不用了</button>';
    return h; }
  // 原著裝備欄的 CASH 分頁：穿在身上的造型（點數商城、捏角色）裝備，可以脫下
  var CSL = [['cap', '帽子'], ['acc', '臉飾'], ['eye', '眼飾'], ['ear', '耳環'], ['top', '上衣'], ['bottom', '褲裙'], ['shoes', '鞋子'], ['glove', '手套'], ['cape', '披風'], ['shield', '盾牌'], ['wp', '武器']];
  function cashSide() { var L = G.me.look || {}, D0 = MW.AV.defLook(G.me.g || L.g || 'm'), IX = (window.MW_MS || {}).idx || {}, rows = CSL.filter(function (c) { return L[c[0]] && L[c[0]] !== D0[c[0]]; });
    return '<div style="margin-top:6px"><b>造型裝備（CASH）</b>' + (rows.length ? rows.map(function (c) { var nm = (IX[L[c[0]]] || [])[1] || L[c[0]]; return '<div class="row"><div class="f"><small>' + c[1] + '</small> ' + esc(nm) + '</div><button class="btn g" data-a="cashOff" data-s="' + c[0] + '">脫下</button></div>'; }).join('') : '<br><small>沒有穿造型裝備</small>') + '</div>'; }
  function sellPrice(id) { var D = MW.ITEMS[id]; return D.type === 'etc' ? D.price : Math.max(1, Math.floor(D.price / 2)); }
  UI.render = function () {
    var S = UI.st, me = G.me, w = S.win, H = '';
    if (!w) { (UI._host || $('winhost')).innerHTML = ''; return; }
    if (w === 'inv' && MW.UI2 && MW.UI2.bg_inv) {
      // 原著背包（ITEM INVENTORY）：分頁 EQUIP／USE／ETC／SET-UP／CASH、4×6 格、下方楓幣
      var tab = me.inv[S.tab] || [], A2 = MW.UI2, TI = { equip: 0, use: 1, etc: 2, setup: 3, cash: 4 }, rows = Math.max(6, Math.ceil(tab.length / 4)), sc = Math.max(0, Math.min(S.invSc || 0, rows - 6)); S.invSc = sc;
      var I2 = MW.TABS.map(function (t) { var n = TI[t[0]], on = S.tab === t[0]; return '<img class="mst" data-a="tab" data-t="' + t[0] + '" src="' + A2[(on ? 'itab_on_' : 'itab_off_') + n] + '" style="' + at(9 + 31 * n, on ? 26 : 28) + '" title="' + t[1] + '">'; }).join('');
      for (var i = 0; i < 24; i++) { var ii = i + sc * 4, it = tab[ii], x = 10 + (i % 4) * 36, y = 51 + Math.floor(i / 4) * 35;
        var scm = S.scrollMode && S.tab === 'equip' && it ? (canScroll(it) ? ' scok' : ' scno') : '', mul = S.multi && S.multi[S.tab + ':' + ii] ? ' msel' : '';
        I2 += '<div class="mscell' + scm + mul + (S.sel && S.sel.tab === S.tab && S.sel.i === ii ? ' sel' : '') + '" style="' + at(x, y, 33, 33) + '"' + (it ? ' data-a="sel" data-i="' + ii + '"' : '') + '>' + (it ? '<img class="shd" src="' + A2.ishadow + '"><img class="ic" src="' + ICON.url(it.id) + '">' + (it.q > 1 ? '<em>' + it.q + '</em>' : '') : '') + '</div>'; }
      I2 += '<button class="msvs up" data-a="invsc" data-d="-1" style="' + at(152, 51) + '"></button><div class="msvt" style="' + at(152, 63, 11, 183) + '"><i style="top:' + Math.round(sc / Math.max(1, rows - 6) * 157) + 'px"></i></div><button class="msvs dn" data-a="invsc" data-d="1" style="' + at(152, 246) + '"></button>';
      I2 += '<div class="msnum" style="' + at(49, 270, 79) + '">' + me.meso.toLocaleString() + '</div>';
      var sel = S.sel && S.sel.tab === S.tab ? tab[S.sel.i] : null, side = '';
      if (sel) { var D = MW.ITEMS[sel.id]; side = itemDet(sel) + '<br>';
        if (D.type === 'equip') side += '<button class="btn" data-a="equip">穿上</button>';
        if (D.chair) side += '<button class="btn" data-a="chair">坐下</button>';
        if (D.type === 'use') side += '<button class="btn" data-a="use">' + (D.scroll ? '使用卷軸' : '使用') + '</button>' + (D.scroll ? '' : '<button class="btn g" data-a="toSlot" data-t="item" data-id="' + sel.id + '">放到快捷欄' + slotsOf('item', sel.id) + '</button>');
        if (S.shop) side += '<button class="btn g" data-a="sell">賣出' + (sel.q > 1 ? ' 1 個' : '') + '</button>' + (sel.q > 1 ? '<button class="btn g" data-a="sellAll">全部賣出</button>' : '');
        if (S.storage) side += '<button class="btn g" data-a="deposit">存入倉庫</button>';
        side += '<button class="btn r" data-a="discard">丟棄</button>'; }
      else if (S.shop || S.storage) side = S.shop ? '商店開啟中：點道具可賣出' : '倉庫開啟中：點道具可存入';
      // 商店開啟中：多選賣出
      if (S.shop && !S.scrollMode) { if (S.multi) { var ks = Object.keys(S.multi), tot = 0; ks.forEach(function (k) { var q = k.split(':'), x = me.inv[q[0]][+q[1]]; if (x) tot += sellPrice(x.id) * (x.q || 1); });
          side = '<b>多選賣出</b><br>已選 ' + ks.length + ' 件，共 ' + tot.toLocaleString() + ' 葉幣<br>點格子選取／取消<br><button class="btn" data-a="mSell">賣出選取的道具</button><button class="btn g" data-a="mAll">全選這一頁</button><button class="btn g" data-a="mOff">結束多選</button>'; }
        else side += '<br><button class="btn g" data-a="mOn">多選賣出</button>'; }
      if (S.scrollMode) side = scrSide();
      H = msWin('inv', 172, 335, 150, I2, side);
    } else if (w === 'inv') {
      var tab = me.inv[S.tab] || [];
      H = '<div class="tabs">' + MW.TABS.map(function (t) { return '<button data-a="tab" data-t="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div class="grid">';
      for (var i = 0; i < Math.max(24, Math.ceil((tab.length + 1) / 6) * 6); i++) { var it = tab[i]; H += '<div class="cell' + (S.sel && S.sel.tab === S.tab && S.sel.i === i ? ' sel' : '') + '"' + (it ? ' data-a="sel" data-i="' + i + '"' : '') + '>' + (it ? '<img src="' + ICON.url(it.id) + '">' + (it.q > 1 ? '<em>' + it.q + '</em>' : '') : '') + '</div>'; }
      H += '</div><div style="margin-top:6px;display:flex;align-items:center;gap:4px"><img src="' + (ICON.c.$l ? ICON.c.$l.toDataURL() : '') + '" width="20"> ' + me.meso.toLocaleString() + ' 葉幣' + (S.shop ? '　<span style="color:#ffd84a">（商店開啟中：可賣出）</span>' : '') + (S.storage ? '　<span style="color:#ffd84a">（倉庫開啟中：可存入）</span>' : '') + '</div>';
      var sel = S.sel && S.sel.tab === S.tab ? tab[S.sel.i] : null;
      if (sel) {
        var D = MW.ITEMS[sel.id]; H += '<div class="det">' + itemDet(sel) + '<br>';
        if (D.type === 'equip') H += '<button class="btn" data-a="equip">穿上</button>';
        if (D.chair) H += '<button class="btn" data-a="chair">坐下</button>';
        if (D.type === 'use') H += '<button class="btn" data-a="use">' + (D.scroll ? '使用卷軸' : '使用') + '</button>' + (D.scroll ? '' : '<button class="btn g" data-a="toSlot" data-t="item" data-id="' + sel.id + '">放到快捷欄' + slotsOf('item', sel.id) + '</button>');
        if (S.shop) H += '<button class="btn g" data-a="sell">賣出' + (sel.q > 1 ? ' 1 個' : '') + '</button>' + (sel.q > 1 ? '<button class="btn g" data-a="sellAll">全部賣出</button>' : '');
        if (S.storage) H += '<button class="btn g" data-a="deposit">存入倉庫</button>';
        H += '<button class="btn r" data-a="discard">丟棄</button></div>';
      }
      H = win('背包', H);
    } else if (w === 'eq' && MW.UI2 && MW.UI2.bg_eq) {
      // 原著裝備欄（EQUIPMENT INVENTORY）：帽子 CAP、上衣 CLOTHES、褲裙 PANTS、鞋子 SHOES、手套 GLOVES、武器 WEAPON 放在原著格子
      var POS = { hat: [1, 0], top: [1, 3], bottom: [1, 4], shoes: [2, 5], gloves: [0, 4], weapon: [3, 3], face: [1, 1], eye: [1, 2], ear: [3, 2], cape: [0, 3], shield: [4, 3], ring: [3, 1], pendant: [2, 3] }, E2 = '', esel = S.eqSel && me.eq[S.eqSel] ? me.eq[S.eqSel] : null;
      MW.SLOTS.forEach(function (sl) { var it = me.eq[sl[0]], q = POS[sl[0]]; if (!q || !it) return; E2 += '<div class="mscell eqc' + (S.scrollMode ? (canScroll(it) ? ' scok' : ' scno') : '') + (S.eqSel === sl[0] ? ' sel' : '') + '" data-a="eqsel" data-s="' + sl[0] + '" style="' + at(10 + q[0] * 33, 27 + q[1] * 33, 32, 32) + '"><img class="ic" src="' + ICON.url(it.id) + '"></div>'; });
      var eside = S.scrollMode ? scrSide() : esel ? itemDet(esel) + '<br><button class="btn g" data-a="unequip" data-s="' + S.eqSel + '">脫下</button>' : '';
      if (!S.scrollMode) eside += cashSide();
      H = msWin('eq', 184, 290, 162, E2, eside);
    } else if (w === 'eq') {
      H = MW.SLOTS.map(function (s) { var it = me.eq[s[0]]; return '<div class="row"><div style="width:44px;color:#b8c8e6">' + s[1] + '</div>' + (it ? '<img src="' + ICON.url(it.id) + '"><div class="f">' + esc(G.itemName(it)) + '<br><small>' + stline(it.s) + '　可衝 ' + (it.upg || 0) + '</small></div><button class="btn g" data-a="unequip" data-s="' + s[0] + '">脫下</button>' : '<div class="f" style="opacity:.5">（空）</div>') + '</div>'; }).join('');
      H = win('裝備', H);
    } else if (w === 'gift') {
      var J4 = MW.JOBS[me.job] || {}, WL = Object.keys(MW.ITEMS).filter(function (k) { var D4 = MW.ITEMS[k], rq = D4.req || {}; return D4.slot === 'weapon' && (rq.lv || 0) >= 8 && (rq.lv || 0) <= 10 && ([].concat(rq.job || []).indexOf(me.job) >= 0 || (!rq.job && D4.wt === J4.wt)); });
      H = me.giftPend ? '<div class="say">轉職禮物：選一種 10 等以下的武器送你 10 把，再送這種武器的攻擊卷軸 10% ×30。</div>' + WL.map(function (k) { var D4 = MW.ITEMS[k]; return '<button class="btn" data-a="gift" data-id="' + k + '">' + D4.n + '（Lv.' + ((D4.req || {}).lv || 0) + '，攻擊 ' + (D4.s.watk || 0) + (D4.s.matk ? '、魔攻 ' + D4.s.matk : '') + '）×10</button>'; }).join('') : '禮物已經領過了。';
      H = win('轉職禮物', H + '<button class="btn g" data-a="close">之後再領</button>');
    } else if (w === 'stat' && MW.UI2 && MW.UI2.bg_stat) {
      // 原著能力值（CHARACTER STAT）：NAME、CLASS、GUILD、FAME、DAMAGE、HP、MP、AP、STR、DEX、INT、LUK（數值位置照原著）
      var r2 = G.atkRange(G.job().magic ? { magic: 1 } : null), V = [[esc(me.name), 32], [G.job().n, 50], ['-', 68], ['0', 86], [Math.round(r2[0]) + ' ~ ' + Math.round(r2[1]), 104], [me.hp + ' / ' + G.hpMax(), 122], [me.mp + ' / ' + G.mpMax(), 140]], T2 = '';
      V.forEach(function (v) { T2 += '<div class="msv" style="' + at(72, v[1], 120) + '">' + v[0] + '</div>'; });
      T2 += '<div class="msv ap" style="' + at(73, 181, 22) + '">' + me.ap + '</div>';
      ['str', 'dex', 'int', 'luk'].forEach(function (k, i) { var b2 = G.total(k) - me[k]; T2 += '<div class="msv" style="' + at(72, 210 + i * 18, 110) + '">' + me[k] + (b2 ? ' <span style="color:#3a8a1a">(+' + b2 + ')</span>' : '') + '</div>' + (me.ap > 0 ? '<button class="btn msup" data-a="ap" data-k="' + k + '" style="position:absolute;' + at(187, 208 + i * 18) + ';width:12px;height:12px"></button>' : ''); });
      T2 += '<button class="msdet" data-a="statdet" style="' + at(132, 288) + '"></button>' + (me.ap > 0 ? '<button class="msauto" data-a="apauto" style="' + at(128, 162) + '"></button>' : '');
      // 自動配點（原著 AUTO-ASSIGN）：轉職後全部加到主屬性；初心者先選要轉的職業，先補足轉職條件再加主屬性
      var side2 = (S.statDet ? '<b>詳細能力值</b><br>防禦 ' + (G.total('def') + G.buff('pdd')) + '<br>命中 ' + Math.round(G.acc()) + '<br>爆擊率 ' + G.critRate() + '%<br>移動速度 ' + Math.round(G.speedK() * 100) + '%<br>跳躍力 ' + Math.round(G.jumpK() * 100) + '%<br>' : '') +
        (S.autoPick && me.ap > 0 ? '<b>自動配點：要轉哪個職業？</b><br>' + ['sword', 'arcane', 'ranger', 'shade', 'brawler'].map(function (j) { return '<button class="btn" data-a="apauto2" data-j="' + j + '">' + MW.JOBS[j].n + '</button>'; }).join('') + '<br>' : '') +
        '<button class="btn g" data-a="apreset">返還能力點數</button>';
      H = msWin('stat', 212, 318, 190, T2, side2);
    } else if (w === 'stat') {
      var r = G.atkRange(G.job().magic ? { magic: 1 } : null);
      H = '<div class="row"><div class="f">名字</div><b>' + esc(me.name) + '</b></div><div class="row"><div class="f">職業</div>' + G.job().n + '</div><div class="row"><div class="f">等級</div>' + me.lv + '</div>' +
        '<div class="row"><div class="f">HP / MP</div>' + me.hp + '/' + G.hpMax() + '　' + me.mp + '/' + G.mpMax() + '</div>' +
        '<div class="row"><div class="f">攻擊力</div>' + Math.round(r[0]) + ' ~ ' + Math.round(r[1]) + '</div><div class="row"><div class="f">防禦</div>' + G.total('def') + '</div><div class="row"><div class="f">爆擊率</div>' + G.critRate() + '%</div><div class="row"><div class="f">移動速度</div>' + Math.round(G.speedK() * 100) + '%</div>' +
        '<div class="row"><div class="f"><b style="color:#ffd84a">能力點數 AP：' + me.ap + '</b></div></div>' +
        ['str', 'dex', 'int', 'luk'].map(function (k) { var main = G.job().main === k && me.job !== 'beginner'; return '<div class="row"><div class="f">' + k.toUpperCase() + (main ? ' <small style="color:#ffd84a">主屬性</small>' : '') + '</div><span>' + me[k] + (G.total(k) - me[k] ? ' <small class="gd" style="color:#9fe09f">(+' + (G.total(k) - me[k]) + ')</small>' : '') + '</span>' + (me.ap > 0 ? '<button class="btn" data-a="ap" data-k="' + k + '">＋</button>' : '') + '</div>'; }).join('');
      H = win('能力值', H);
    } else if (w === 'skill') {
      var jobs = ['beginner']; if (me.job !== 'beginner') jobs.push(me.job); if (me.j2 && MW.JOBS[me.j2]) jobs.push(me.j2);
      H = '<div style="margin-bottom:6px"><b style="color:#ffd84a">技能點數 SP：' + me.sp + '</b> <button class="btn g" data-a="spreset" style="font-size:11px;padding:2px 4px">返還技能點數</button>　<small>學會的攻擊、增益技能可以放到任一格快捷欄</small></div>' + jobs.map(function (j) { return '<div style="margin:6px 0 2px;color:#b8c8e6">' + MW.JOBS[j].n + '</div>' + Object.keys(MW.SKILLS).filter(function (id) { return MW.SKILLS[id].job === j; }).map(function (id) { var S2 = MW.SKILLS[id], l = G.skillLv(id);
        var l1 = Math.max(1, l), info = S2.t === 'attack' ? (S2.fix ? '固定傷害 ' + S2.fix(l1) : S2.magic ? '魔攻 ' + S2.mad(l1) : '傷害 ' + S2.dmg(l1) + '%') + '×' + S2.hits + ((S2.mobsT ? S2.mobsT(l1) : S2.mobs) > 1 ? '，最多 ' + (S2.mobsT ? S2.mobsT(l1) : S2.mobs) + ' 隻' : '') + '，MP ' + S2.mp(l1) + (S2.hpCon ? '、HP ' + S2.hpCon(l1) : '') : S2.t === 'buff' || S2.t === 'debuff' || S2.t === 'area' ? '持續 ' + S2.dur(l1) + ' 秒，MP ' + S2.mp(l1) : S2.t !== 'passive' && S2.mp ? 'MP ' + S2.mp(l1) : '被動';
        if (S2.req) info += '；先學 ' + Object.keys(S2.req).map(function (k) { return MW.SKILLS[k].n + ' Lv.' + S2.req[k]; }).join('、');
        var q = me.quick || []; var si2 = ICON.skill && ICON.skill(id); return '<div class="row">' + (si2 ? '<img src="' + si2 + '" style="width:32px;height:32px;margin-right:6px;image-rendering:pixelated">' : '') + '<div class="f"><b>' + S2.n + '</b> Lv.' + l + '/' + S2.max + '<br><small>' + esc(S2.d) + '（' + info + '）</small></div>' + (me.sp > 0 && l < S2.max ? '<button class="btn" data-a="sp" data-id="' + id + '">＋</button>' : '') +
          (l && S2.t !== 'passive' ? '<button class="btn g" data-a="toSlot" data-t="skill" data-id="' + id + '">放到快捷欄' + slotsOf('skill', id) + '</button>' : '') + '</div>'; }).join(''); }).join('');
      H = win('技能', H);
    } else if (w === 'npc') {
      var N = MW.NPCS[S.npc], art = A.npcs[N.art];
      H = '<div class="say"><canvas class="npcimg" id="npcimg" width="' + (N.look ? 90 : art.w) + '" height="' + (N.look ? 120 : art.h) + '"></canvas><b>' + N.n + '</b><br>' + N.say.map(esc).join('<br>') + '<div style="clear:both"></div></div>' + (MW.QUEST ? MW.QUEST.npcHtml(S.npc) : '');
      if (N.shop) H += '<button class="btn" data-a="shop" data-s="' + N.shop + '">看看商品</button>';
      if (N.storage) H += '<button class="btn" data-a="storage">打開倉庫</button>';
      if (N.job) H += jobPanel(N);
      if (N.job && me.giftPend) H += '<button class="btn" data-a="open" data-w="gift">領取轉職禮物</button>';
      if (N.taxi) { var TF = MW.TAXI[N.taxi] || {}; H += '<div class="say">計程車（原著：初心者車資打 1 折）</div>' + Object.keys(TF).map(function (to) { var fee = me.job === 'beginner' ? TF[to] / 10 : TF[to]; return '<button class="btn" data-a="taxi" data-to="' + to + '" data-fee="' + fee + '">' + MW.MAPS[to].n + '（' + fee + ' 葉幣）</button>'; }).join(''); }
      H += '<button class="btn g" data-a="close">離開</button>';
      H = win(N.n, H);
    } else if (w === 'shop') {
      var SH = MW.SHOPS[S.shop];
      H = '<div style="margin-bottom:4px">持有 ' + me.meso.toLocaleString() + ' 葉幣　<button class="btn g" data-a="open" data-w="inv">打開背包賣東西</button></div>' + SH.items.map(function (id) { var D = MW.ITEMS[id]; return '<div class="row"><img src="' + ICON.url(id) + '"><div class="f">' + D.n + '<br><small>' + (D.type === 'equip' ? stline(D.s) + (D.req && D.req.lv ? '　Lv.' + D.req.lv : '') + (D.req && D.req.job ? '　' + [].concat(D.req.job).map(function (j) { return MW.JOBS[j].n; }).join('、') : '') : esc(D.d || '')) + '</small></div><span style="color:#ffd84a">' + ((SH.price && SH.price[id]) || D.price) + '</span><button class="btn" data-a="buy" data-id="' + id + '" data-n="1">買</button>' + (D.type !== 'equip' && !D.rech ? '<button class="btn" data-a="buy" data-id="' + id + '" data-n="10">×10</button>' : '') + ((D.max || 0) >= 1000 && !D.rech ? '<button class="btn" data-a="buy" data-id="' + id + '" data-n="100">×100</button>' : '') + '</div>'; }).join('');
      var RC = me.inv.use.map(function (x, i) { var D = MW.ITEMS[x.id]; return D && D.rech && x.q < G.slotMax(D) ? '<div class="row"><img src="' + ICON.url(x.id) + '"><div class="f">' + D.n + '<br><small>' + x.q + ' / ' + G.slotMax(D) + '</small></div><span style="color:#ffd84a">' + Math.ceil((G.slotMax(D) - x.q) * (D.unit || 0)) + '</span><button class="btn" data-a="rech" data-i="' + i + '">充值</button></div>' : ''; }).join('');
      if (RC) H += '<div style="margin-top:6px;color:#ffd84a">充值飛鏢、子彈</div>' + RC;   // 原著：商店可以充值飛鏢、子彈
      H = win(SH.n, H);
    } else if (w === 'storage') {
      var st = me.store; H = '<div>倉庫葉幣：' + st.meso.toLocaleString() + '　<input class="t" id="stm" type="number" min="1" placeholder="數量"><button class="btn g" data-a="stMeso" data-d="1">存</button><button class="btn g" data-a="stMeso" data-d="-1">領</button></div><div style="margin:6px 0">存放中的道具（' + st.items.length + '/24）：<button class="btn g" data-a="open" data-w="inv">打開背包存入</button></div>' +
        (st.items.map(function (it, i) { return '<div class="row"><img src="' + ICON.url(it.id) + '"><div class="f">' + esc(G.itemName(it)) + (it.q > 1 ? ' ×' + it.q : '') + '</div><button class="btn" data-a="withdraw" data-i="' + i + '">取出</button></div>'; }).join('') || '<div style="opacity:.6">（空）</div>');
      H = win('倉庫', H);
    } else if (w === 'scroll') {
      var sc = me.inv.use[S.scroll]; if (!sc) { UI.close(); return; } var SD = MW.ITEMS[sc.id], F = SD.scroll, L = [];
      Object.keys(me.eq).forEach(function (s) { var it = me.eq[s]; if (it) L.push(['eq', s, it]); }); me.inv.equip.forEach(function (it, i) { L.push(['inv', i, it]); });
      L = L.filter(function (x) { return F.for === 'any' || MW.ITEMS[x[2].id].slot === F.for; });
      H = '<div class="det" style="margin:0 0 6px">' + itemDet(sc) + '</div>選擇要使用卷軸的裝備：' + (L.map(function (x) { var it = x[2], can = F.white ? (it.fail || 0) > 0 : (it.upg || 0) > 0; return '<div class="row"><img src="' + ICON.url(it.id) + '"><div class="f">' + esc(G.itemName(it)) + (x[0] === 'eq' ? ' <small>(穿戴中)</small>' : '') + '<br><small>' + stline(it.s) + '　可衝 ' + (it.upg || 0) + '</small></div>' + (can ? '<button class="btn" data-a="doScroll" data-w="' + x[0] + '" data-k="' + x[1] + '">使用</button>' : '<small style="opacity:.6">' + (F.white ? '沒有失敗次數' : '已無可衝次數') + '</small>') + '</div>'; }).join('') || '<div style="opacity:.6">沒有可用的裝備</div>');
      H = win('使用卷軸', H);
    } else if (w === 'set') {
      H = '<div class="row"><div class="f">音效</div><button class="btn g" data-a="sfx">' + (G.sfx ? '開' : '關') + '</button></div>' +
        '<div class="row"><div class="f">全螢幕橫向</div><button class="btn g" data-a="fs">切換</button></div>' + (touchUI ? '<div class="row"><div class="f">按鍵配置（位置、大小、透明度、快捷欄格數）</div><button class="btn g" data-a="layout">調整</button></div>' : '') +
        '<div class="row"><div class="f">存檔</div><small>自動存在這支手機的瀏覽器（每 15 秒與重要動作後）</small></div>' +
        '<div class="row"><div class="f">房間</div>' + esc(NET.status) + '（' + NET.count() + '/6）</div>' +
        '<div style="margin-top:8px">存檔碼（換手機或備份用）：</div><button class="btn g" data-a="export">產生存檔碼</button><button class="btn g" data-a="importShow">輸入存檔碼</button><div id="codebox"></div>' +
        '<div style="margin-top:10px"><b>操作</b><br><small>← → 移動　↑ 爬繩／進傳送點／對話　↓ 趴下（＋跳躍＝下跳）<br>Alt／C／空白 跳躍　Ctrl／X 攻擊　A S D F Q W R T 快捷欄　Z 撿取<br>I 背包　E 裝備　U 能力　K 技能　O 快捷欄　P 寵物　F1～F7 表情　Enter 聊天</small></div>' +
        '<div style="margin-top:12px;border-top:1px solid #fff3;padding-top:8px">開發者選項：<input class="t" id="gmpass" type="password" placeholder="密碼" style="width:110px"><button class="btn r" data-a="gmUnlock">開啟</button></div>';
      H = win('設定', H);
    } else if (w === 'who') {
      var L2 = [[me.name, me.lv, G.job().n, G.map.n + '（我）']].concat(Object.keys(G.others).map(function (k) { var o = G.others[k]; return [o.n || '玩家', o.l || 1, (MW.JOBS[o.j3] || MW.JOBS[o.j2] || MW.JOBS[o.j] || MW.JOBS.beginner).n, (MW.MAPS[o.m] || { n: '?' }).n]; }));
      H = win('房間 ' + String(NET.roomNo).padStart(4, '0') + ' 的玩家（' + NET.count() + '/6）', L2.map(function (p) { return '<div class="row"><div class="f"><b>' + esc(p[0]) + '</b> Lv.' + p[1] + '　' + p[2] + '</div><small>' + esc(p[3]) + '</small></div>'; }).join(''));
    } else if (w === 'slots') {
      var A2 = S.assign, q = me.quick || [];
      H = (A2 ? '<div class="det" style="margin:0 0 8px">選一格放「' + esc(A2.t === 'skill' ? MW.SKILLS[A2.id].n : MW.ITEMS[A2.id].n) + '」<button class="btn g" data-a="assignCancel">取消</button></div>' : '<div style="margin-bottom:6px"><small>點一格可清除；下方點「放入」再選格子。電腦按鍵：A S D F Q W R T。手機畫面上顯示幾格可在「設定 → 按鍵配置」調整。</small></div>') +
        '<div class="slots">' + q.map(function (sl, i) { return '<div class="slot' + (A2 ? ' hi' : '') + '" data-a="slotPick" data-i="' + i + '"><u>' + SLOT_LAB[i] + '</u>' + (sl ? (sl.t === 'skill' ? esc(MW.SKILLS[sl.id].n) : '<img src="' + ICON.url(sl.id) + '"><br>' + esc(MW.ITEMS[sl.id].n)) : '<span style="opacity:.5">（空）</span>') + '</div>'; }).join('') + '</div>' +
        '<div style="margin:10px 0 4px;color:#b8c8e6">可放入的技能</div>' + (Object.keys(MW.SKILLS).filter(function (id) { var K = MW.SKILLS[id]; return K.t !== 'passive' && G.skillLv(id) && (K.job === me.job || K.job === 'beginner' || (me.j2 && K.job === me.j2) || (me.j3 && K.job === me.j3)); }).map(function (id) { return '<div class="row"><div class="f">' + MW.SKILLS[id].n + slotsOf('skill', id) + '</div><button class="btn g" data-a="toSlot" data-t="skill" data-id="' + id + '">放入</button></div>'; }).join('') || '<small style="opacity:.6">還沒有學會攻擊或增益技能</small>') +
        '<div style="margin:10px 0 4px;color:#b8c8e6">可放入的道具</div>' + (uniq(me.inv.use.filter(function (x) { return !MW.ITEMS[x.id].scroll; }).map(function (x) { return x.id; })).map(function (id) { return '<div class="row"><img src="' + ICON.url(id) + '"><div class="f">' + MW.ITEMS[id].n + slotsOf('item', id) + '</div><button class="btn g" data-a="toSlot" data-t="item" data-id="' + id + '">放入</button></div>'; }).join('') || '<small style="opacity:.6">背包沒有藥水</small>');
      H = win('快捷欄設定', H);
    } else if (w === 'pet') {
      var C = me.pet, pots = function (k) { return Object.keys(MW.ITEMS).filter(function (id) { return MW.ITEMS[id][k]; }); };
      var potSel = function (k) { return '<select data-c="pet" data-f="' + k + '.id">' + pots(k).map(function (id) { var c = 0; me.inv.use.forEach(function (x) { if (x.id === id) c += x.q; }); return '<option value="' + id + '"' + (C[k].id === id ? ' selected' : '') + '>' + MW.ITEMS[id].n + '（' + c + '）</option>'; }).join('') + '</select>'; };
      var thSel = function (k) { return '<select data-c="pet" data-f="' + k + '.th">' + [10, 20, 30, 40, 50, 60, 70, 80, 90].map(function (v) { return '<option value="' + v + '"' + (C[k].th === v ? ' selected' : '') + '>' + v + '%</option>'; }).join('') + '</select>'; };
      var onB = function (f, on) { return '<button class="btn ' + (on ? '' : 'g') + '" data-a="petTog" data-f="' + f + '">' + (on ? '開' : '關') + '</button>'; };
      H = '<div class="row"><div class="f">種類</div>' + esc(MW.CASH && MW.CASH.isPet(C.type) ? MW.CASH.name(C.type.slice(3)) + '（原著寵物，不會到期）' : (MW.PETS[C.type] || MW.PETS.fox).n) + '</div>' + 
        '<div class="row"><div class="f">名字</div><input class="t" id="petName" maxlength="8" value="' + esc(C.name) + '" style="width:110px"><button class="btn g" data-a="petName">改名</button></div>' +
        '<div class="row"><div class="f">自動撿取</div>' + onB('loot', C.loot) + '</div>' +
        '<div class="row"><div class="f">撿取範圍</div>原著擴大撿取範圍的 3 倍（左右 825）</div>' +
        '<div class="row"><div class="f">自動 HP 藥水</div>' + onB('hp.on', C.hp.on) + '</div><div class="row"><div class="f">　HP 低於</div>' + thSel('hp') + potSel('hp') + '</div>' +
        '<div class="row"><div class="f">自動 MP 藥水</div>' + onB('mp.on', C.mp.on) + '</div><div class="row"><div class="f">　MP 低於</div>' + thSel('mp') + potSel('mp') + '</div>' +
        '<small style="opacity:.75">寵物會跑去撿範圍內你能撿的東西；藥水用完時不會自動購買。</small>';
      H = win('寵物', H);
    } else if (w === 'emo') {
      H = win('表情（電腦按 F1～F7）', '<div class="slots">' + MW.AV.EXPR_KEYS.map(function (k, i) { return '<div class="slot" data-a="emo" data-k="' + k + '"><u>' + (i < 7 ? 'F' + (i + 1) : '　') + '</u><canvas class="emoc" data-k="' + k + '" width="64" height="64"></canvas><br>' + MW.AV.EXPR[k][0] + '</div>'; }).join('') + '</div>');
    } else if (w === 'gm') H = win('開發者選項', gmPanel(), 1);
    (UI._host || $('winhost')).innerHTML = H;
    if (w === 'emo') Array.prototype.forEach.call(document.querySelectorAll('.emoc'), function (cv) { var k = cv.getAttribute('data-k'), x = cv.getContext('2d'); (function tryDraw(n) { var im = MW.AV.get(me.look, k, 'front', me.g); if (im) { var sc = Math.min(64 / im.width, 64 / im.height); x.drawImage(im, (64 - im.width * sc) / 2, (64 - im.height * sc) / 2, im.width * sc, im.height * sc); } else if (n < 20) setTimeout(function () { tryDraw(n + 1); }, 100); })(0); });
    if (w === 'npc') { var c = $('npcimg'), N2 = MW.NPCS[S.npc], im = G.img.npc && G.img.npc[N2.art]; if (c && N2.look) MW.R.npcPortrait(c, S.npc); else if (c && im) c.getContext('2d').drawImage(im, 0, 0, A.npcs[N2.art].w, A.npcs[N2.art].h, 0, 0, A.npcs[N2.art].w, A.npcs[N2.art].h); }
  };
  // 原著：背包和裝備欄可以同時打開（第二個視窗畫在 winhost2）
  var rnd0 = UI.render; UI.render = function () { rnd0.apply(this, arguments); var S = UI.st, h2 = $('winhost2'); if (!h2) return; if (S.win2 && (S.win === 'inv' || S.win === 'eq') && S.win2 !== S.win) { var w = S.win; S.win = S.win2; UI._host = h2; try { rnd0.apply(this, arguments); } finally { S.win = w; UI._host = null; } } else { S.win2 = null; h2.innerHTML = ''; } };
  // ---------- 轉職 ----------
  // 原著轉職：各職業的轉職教官；條件照原著（等級＋能力值）
  function jobPanel(N) {
    var me = G.me, L = N.job === true ? ['sword', 'arcane', 'ranger', 'shade', 'brawler'] : N.job;
    if (me.job !== 'beginner') return '<div class="det" style="margin:0 0 6px">你已經是「' + G.job().n + '」了。繼續努力吧！</div>';
    return '<div class="det" style="margin:0 0 6px">' + L.map(function (j) { var J = MW.JOBS[j], st = J.stat || ['str', 0], ok = me.lv >= J.req && me[st[0]] >= st[1]; return '<div class="row"><div class="f"><b>成為' + J.n + '</b><br><small>需要 Lv.' + J.req + '、' + st[0].toUpperCase() + ' ' + st[1] + ' 以上（目前 Lv.' + me.lv + '、' + st[0].toUpperCase() + ' ' + me[st[0]] + '）</small></div>' + (ok ? '<button class="btn" data-a="job" data-j="' + j + '">轉職</button>' : '<small class="bad" style="color:#ff8080">條件不足</small>') + '</div>'; }).join('') + '</div>';
  }
  var JOB_WEAPON = { sword: 'wBlade', arcane: 'wStaff', ranger: 'wBow', shade: 'wClaw', brawler: 'wKnuckle' };
  function doJob(j) {
    var me = G.me, J = MW.JOBS[j], st = J.stat || ['str', 0]; if (me.job !== 'beginner' || me.lv < J.req || me[st[0]] < st[1]) return;
    function rnd(a) { return a[0] + Math.floor(Math.random() * (a[1] - a[0] + 1)); }   // 原著：轉職加 HP／MP（劍士 HP 200～250、法師 MP 100～150、其他 HP 100～150＋MP 25～50）、SP＋1
    var late = Math.max(0, me.lv - J.req) * 3;   // 原著：超過轉職等級才轉職，多出來的每一級補 3 點 SP
    me.job = j; me.sp += 1 + late; if (late) G.sys('超過轉職等級 ' + (me.lv - J.req) + ' 級，補給你 ' + late + ' 點技能點數', 'exp'); me.hpMax += rnd(J.jobHp || [0, 0]); me.mpMax += rnd(J.jobMp || [0, 0]); me.hp = G.hpMax(); me.mp = G.mpMax();
    var w = G.mkItem(JOB_WEAPON[j]); if (w) G.addItem(w); me.giftPend = 1; setTimeout(function () { UI.open('gift'); }, 600);
    G.fxAdd('levelup', G.pl.x, G.pl.y, 1, 0); G.snd('levelup'); G.announce('轉職成功！你現在是「' + J.n + '」'); G.sys('職業武器已放進背包，記得穿上'); NET.send('ch', { n: '系統', t: me.name + ' 轉職為「' + J.n + '」！', sys: 1 }); G.save();
  }
  UI.doJob = doJob;   // 原著轉職教官的對話（mw-npcscr-vic.js）用
  // ---------- 卷軸（衝裝備） ----------
  function doScroll(where, key) {
    var me = G.me, S = UI.st, sc = me.inv.use[S.scroll]; if (!sc) return; var F = MW.ITEMS[sc.id].scroll;
    var it = where === 'eq' ? me.eq[key] : me.inv.equip[+key]; if (!it) return;
    if (!canScroll(it)) return;   // 原著：卷軸不適用這件裝備（或沒有可衝次數）就不能用（道具放回原處）
    if (F.white ? !(it.fail > 0) : !(it.upg > 0)) return;
    sc.q--; if (sc.q <= 0) { me.inv.use.splice(S.scroll, 1); }
    var ok = Math.random() * 100 < F.rate, msg;
    if (F.white) { if (ok) { it.upg++; it.fail--; msg = '白色卷軸成功：可衝次數 +1'; } else { msg = '白色卷軸失敗'; if (F.boom && Math.random() * 100 < F.boom) { if (where === 'eq') me.eq[key] = null; else me.inv.equip.splice(+key, 1); msg = '卷軸失敗，裝備損毀了！'; } } }
    else if (ok) {
      if (F.chaos) { var ch = []; Object.keys(it.s).forEach(function (k) { if (it.s[k] > 0) { var d = Math.floor(Math.random() * 11) - 5; it.s[k] = Math.max(0, it.s[k] + d); ch.push(k + (d >= 0 ? '+' : '') + d); } }); msg = '混沌卷軸成功：' + ch.join('、'); }
      else { Object.keys(F.add).forEach(function (k) { it.s[k] = (it.s[k] || 0) + F.add[k]; }); /* 原著：卷軸上寫的能力全部加上 */ msg = '卷軸成功！' + stline(F.add).split('、').slice(0, 2).join('、'); }
      it.upg--; it.ok = (it.ok || 0) + 1;
    } else {
      it.upg--; it.fail = (it.fail || 0) + 1; msg = '卷軸失敗……';
      if (F.boom && Math.random() * 100 < F.boom) { if (where === 'eq') me.eq[key] = null; else me.inv.equip.splice(+key, 1); msg = '卷軸失敗，裝備損毀了！'; }
    }
    G.snd(ok ? 'encOk' : 'encNo'); if (MW.FX2 && MW.FX2.ready()) MW.FX2.mine(ok ? 'encOk' : 'encNo'); G.save();   /* 原著：只有特效、音效（全地圖看得到），沒有文字訊息 */
    if (!me.inv.use[S.scroll] || me.inv.use[S.scroll].id !== sc.id) { UI.st.sel = null; }
    UI.render();
  }
  // ---------- 開發者選項 ----------
  try { localStorage.removeItem('mw_bgmset'); } catch (e) { }   // 配樂一律原著：清掉舊的自訂配樂設定
  function gmPanel() {
    var R = G.rates, me = G.me;
    var opt = function (o, sel) { return Object.keys(o).map(function (k) { return '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(o[k].n) + '</option>'; }).join(''); };
    return '<div class="gm"><small style="opacity:.75">倍率會同步給同房間所有人（含之後進房的人）；其他功能只影響自己。召喚／清怪由該地圖的判定者執行。</small>' +
      '<h4>傳送地圖</h4><select id="gmMap">' + opt(MW.MAPS, G.mapId) + '</select><button class="btn g" data-a="gmMap">傳送</button>' +
      '<h4>遊戲倍率（最高 1000 倍）</h4><label>經驗 ×<input id="gmExp" type="number" step="1" min="0.1" max="1000" value="' + R.exp + '"></label><label>掉寶 ×<input id="gmDrop" readonly title="掉寶固定 100 倍" type="number" step="1" min="0" max="1000" value="' + R.drop + '"></label><label>葉幣 ×<input id="gmMeso" type="number" step="1" min="0" max="1000" value="' + R.meso + '"></label><br>' +
      '<button class="btn" data-a="gmRates">套用到全房間</button>' + [1, 10, 100, 1000].map(function (v) { return '<button class="btn g" data-a="gmPreset" data-v="' + v + '">全部 ×' + v + '</button>'; }).join('') +
      '<h4>角色</h4><label>等級 <input id="gmLv" type="number" min="1" max="200" value="' + me.lv + '"></label><button class="btn g" data-a="gmLv">設定</button>　<label>葉幣 <input id="gmMs" type="number" value="10000"></label><button class="btn g" data-a="gmMeso">給予</button><br>' +
      '<button class="btn g" data-a="gmAp">AP +10</button><button class="btn g" data-a="gmSp">SP +10</button><button class="btn g" data-a="gmHeal">全回復</button><label>職業 <select id="gmJob">' + opt(MW.JOBS, me.job) + '</select></label><button class="btn g" data-a="gmJob">設定職業</button>' +
      '<h4>道具</h4><select id="gmItem">' + opt(MW.ITEMS) + '</select> <label>數量 <input id="gmQ" type="number" min="1" value="1" style="width:56px"></label><button class="btn g" data-a="gmItem">給予</button>' +
      '<h4>開關</h4>' + [['god', '無敵'], ['oneHit', '一擊必殺'], ['allSk', '全技能滿級（換職業即可測試該職業全部技能）'], ['show', '顯示網路資訊']].map(function (x) { return '<button class="btn ' + (G.gm[x[0]] ? '' : 'g') + '" data-a="gmTog" data-k="' + x[0] + '">' + x[1] + '：' + (G.gm[x[0]] ? '開' : '關') + '</button>'; }).join('') +
      '<label>移速加成 <select id="gmSpd">' + [0, 30, 60, 100].map(function (v) { return '<option' + (G.gm.speed === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select>%</label>' +
      '<h4>怪物</h4><select id="gmMob">' + opt(MW.MOBS) + '</select> <label>數量 <input id="gmMn" type="number" min="1" max="20" value="3" style="width:56px"></label><button class="btn g" data-a="gmSpawn">在身邊召喚</button><button class="btn r" data-a="gmClear">清除本圖怪物</button>' +
      '<h4>其他</h4><button class="btn g" data-a="gmBoss">頭目立刻出現</button><button class="btn r" data-a="gmLock">隱藏開發者按鈕</button></div>';
  }
  function num(id, d) { var v = parseFloat(($(id) || {}).value); return isFinite(v) ? v : d; }
  // GM 設定等級／職業：HP、MP 照原著的升級路線重算（Lv 1：50／5；轉職前用初心者的成長，轉職時加原著轉職 HP／MP，二轉 Lv30 再加；升級加 HP 的被動技能、INT 加 MP 都算）
  function gmHpMp() { var me = G.me, J = MW.JOBS[me.job] || {}, B = MW.JOBS.beginner, beg = me.job === 'beginner', rq = beg ? 999 : (J.req || 10), mage = me.job === 'arcane', hp = 50, mp = 5, up = G.passive('hpUp') || 0, upm = G.passive('mpUp') || 0, avg = function (a) { return a ? (a[0] + a[1]) / 2 : 0; };
    for (var L = 2; L <= me.lv; L++) { var JJ = L <= rq ? B : J, k70 = L > 70 ? 2 : 1; hp += k70 * (avg(JJ.hp) + (L > rq ? up : 0)); mp += k70 * (avg(JJ.mp) + (L > rq ? upm : 0) + Math.floor((me.int || 4) * L / me.lv / (mage ? 20 : 10)));
      if (L === rq) { hp += avg(J.jobHp); mp += avg(J.jobMp); } if ((L === 30 && me.j2) || (L === 70 && me.j3)) { if (mage) mp += 475; else if (me.job === 'sword') hp += 325; else { hp += 325; mp += 175; } } }
    me.hpMax = Math.round(hp); me.mpMax = Math.round(mp); me.hp = G.hpMax(); me.mp = G.mpMax(); }
  var GM = {
    gmRates: function () { G.rates = { exp: Math.max(0.1, Math.min(1000, num('gmExp', 1))), drop: 20, meso: Math.max(0, Math.min(1000, num('gmMeso', 1))), ts: Date.now() }; NET.send('gm', G.rates); G.sys('已套用倍率：經驗 ×' + G.rates.exp + '、掉寶 ×' + G.rates.drop + '、葉幣 ×' + G.rates.meso + '（全房間）'); },
    gmPreset: function (b) { var v = b.getAttribute('data-v'); $('gmExp').value = $('gmMeso').value = v; GM.gmRates(); },
    gmLv: function () { var me = G.me, n = Math.max(1, Math.min(200, Math.round(num('gmLv', me.lv)))); if (n > me.lv) { while (me.lv < n) G.levelUp(); } else { me.lv = n; } me.exp = 0; gmHpMp(); G.sys('等級設為 ' + n + '（HP／MP 依原著升級路線重算）'); },
    gmMeso: function () { G.me.meso += Math.round(num('gmMs', 0)); G.sys('葉幣 → ' + G.me.meso); },
    gmAp: function () { G.me.ap += 10; }, gmSp: function () { G.me.sp += 10; },
    gmHeal: function () { G.me.hp = G.hpMax(); G.me.mp = G.mpMax(); },
    gmJob: function () { var v = $('gmJob').value, J = MW.JOBS[v]; if (J && J.p2) { G.me.job = J.p; G.me.j2 = J.p2; G.me.j3 = v; } else if (J && J.p) { G.me.job = J.p; G.me.j2 = v; G.me.j3 = null; } else { G.me.job = v; G.me.j2 = null; G.me.j3 = null; } gmHpMp(); G.sys('職業設為 ' + G.job().n + '（HP／MP 依原著升級路線重算）'); },
    gmItem: function () { var id = $('gmItem').value, q = Math.max(1, Math.round(num('gmQ', 1))), D = MW.ITEMS[id]; if (D.type === 'equip') { for (var i = 0; i < Math.min(q, 20); i++) G.addItem(G.mkItem(id)); } else { var it = G.mkItem(id); it.q = q; G.addItem(it); } G.sys('獲得「' + D.n + '」×' + q); },
    gmTog: function (b) { var k = b.getAttribute('data-k'); G.gm[k] = G.gm[k] ? 0 : 1;
      if (k === 'allSk' && !G.skillLv.gmAll) { var sl0 = G.skillLv; G.skillLv = function (id) { var S = MW.SKILLS[id], me = G.me;   /* 開發者：目前職業（含新手、一轉、二轉）的技能全部當作滿級，不用 SP */
        if (G.gm.allSk && S && me && (S.job === 'beginner' || S.job === me.job || S.job === me.j2 || (me.j3 && S.job === me.j3))) return S.max || 20; return sl0.apply(this, arguments); }; G.skillLv.gmAll = 1; } },
    gmMap: function () { G.enterMap($('gmMap').value); },
    gmSpawn: function () { var t = $('gmMob').value, n = Math.max(1, Math.min(20, Math.round(num('gmMn', 1)))), P = G.pl; if (G.map.safe) { G.sys('村莊裡不能召喚怪物'); return; }
      if (G.auth) { for (var i = 0; i < n; i++) G.spawnMob(t, P.x + (i - (n - 1) / 2) * 30 + P.face * 80, P.y, 'gm'); } else NET.send('gm', { op: 'spawn', m: G.mapId, type: t, x: P.x + P.face * 80, y: P.y, n: n }); G.sys('召喚 ' + MW.MOBS[t].n + ' ×' + n); },
    gmClear: function () { if (G.auth) Object.keys(G.mobs).forEach(function (k) { var m = G.mobs[k]; if (!m.dead) { m.dead = true; G.fxAdd('poof', m.x, m.y, 1, 0); NET.send('me', { m: G.mapId, die: [m.id] }); setTimeout(function () { delete G.mobs[m.id]; }, 700); } }); else NET.send('gm', { op: 'clear', m: G.mapId }); },
    gmBoss: function () { if (!G.map.boss) { G.sys('這張地圖沒有頭目'); return; } if (G.auth) G.bossT = G.t; else G.sys('你不是這張地圖的判定者，改用「召喚」叫出頭目'); },
    gmLock: function () { lsSet('mw_gm', '0'); location.reload(); }
  };
  // ---------- 點擊處理 ----------
  function onChange(e) { var t = e.target; if (t.id === 'gmSpd') { G.gm.speed = +t.value; }
    if (t.getAttribute('data-bgm')) { var set = {}; try { set = JSON.parse(localStorage.getItem('mw_bgmset') || '{}'); } catch (e2) {} if (t.value) set[t.getAttribute('data-bgm')] = t.value; else delete set[t.getAttribute('data-bgm')]; try { localStorage.setItem('mw_bgmset', JSON.stringify(set)); } catch (e3) {} }
    if (t.getAttribute('data-c') === 'pet') { var f = t.getAttribute('data-f').split('.'), o = f.length > 1 ? G.me.pet[f[0]] : G.me.pet, v = t.value; o[f[f.length - 1]] = /^\d+$/.test(v) ? +v : v; G.save(); } }
  function slotsOf(t, id) { var L = []; (G.me.quick || []).forEach(function (x, i) { if (x && x.t === t && x.id === id) L.push(SLOT_LAB[i]); }); return L.length ? '<small style="color:#ffd84a">（' + L.join('、') + '）</small>' : ''; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), S = UI.st, me = G.me;
    if (UI.suppressClick && Date.now() - UI.suppressClick < 350 && (a === 'sel' || a === 'eqsel')) return;   // 剛拖曳完卷軸
    if (GM[a]) { if (lsGet('mw_gm') !== '1') return; GM[a](b); G.snd('click'); G.save(); UI.render(); return; }
    switch (a) {
      case 'close': if (b.closest('#winhost2')) { S.win2 = null; S.scrollMode = 0; UI.render(); return; } UI.close(); return;
      case 'open': UI.open(b.getAttribute('data-w')); return;
      case 'chat': $('chatin').style.display === 'flex' ? closeChat() : openChat(); return;
      case 'chatSend': sendChat(); return;
      case 'talk': UI.talk(b.getAttribute('data-n')); return;
      case 'revive': $('winhost').innerHTML = ''; UI.st.win = null; G.revive(); return;
      case 'tab': S.tab = b.getAttribute('data-t'); S.sel = null; S.invSc = 0; break;
      case 'sel': { var si = +b.getAttribute('data-i');
        if (S.scrollMode && S.tab === 'equip') { if (canScroll(me.inv.equip[si])) { S.scrollMode = 0; S.scrConf = null; doScroll('inv', si); return; } else { G.sys('這件裝備不能用這張卷軸'); G.snd('fail'); } break; }
        if (S.multi) { var mk = S.tab + ':' + si; if (S.multi[mk]) delete S.multi[mk]; else S.multi[mk] = 1; G.snd('click'); break; }
        S.sel = { tab: S.tab, i: si }; G.snd('click'); break; }
      case 'cashOff': { var cs = b.getAttribute('data-s'), D0 = MW.AV.defLook(me.g || (me.look || {}).g || 'm'); me.look[cs] = D0[cs] || ''; G.sys('脫下造型裝備'); G.snd('click'); G.save(); break; }
      case 'scrOk': { var cf = S.scrConf; S.scrollMode = 0; S.scrConf = null; if (cf) doScroll(cf.w, cf.k); return; }
      case 'scrNo': S.scrConf = null; break;
      case 'scrEnd': S.scrollMode = 0; S.scrConf = null; break;
      case 'mOn': S.multi = {}; S.sel = null; break;
      case 'mOff': S.multi = null; break;
      case 'mAll': me.inv[S.tab].forEach(function (x, i) { S.multi[S.tab + ':' + i] = 1; }); break;
      case 'mSell': { var ks = Object.keys(S.multi || {}), got = 0, n = 0; ks.map(function (k) { var q = k.split(':'); return [q[0], +q[1]]; }).sort(function (a, c) { return c[1] - a[1]; }).forEach(function (q) { var x = me.inv[q[0]][q[1]]; if (!x) return; got += sellPrice(x.id) * (x.q || 1); me.inv[q[0]].splice(q[1], 1); n++; });
        me.meso += got; S.multi = {}; if (n) { G.sys('賣出 ' + n + ' 件，得到 ' + got.toLocaleString() + ' 葉幣'); G.snd('pick'); G.save(); } break; }
      case 'equip': equip(me.inv.equip[S.sel.i], S.sel.i); break;
      case 'unequip': { var s = b.getAttribute('data-s'), it = me.eq[s]; if (it && G.addItem(it)) { me.eq[s] = null; S.eqSel = null; G.snd('click'); } break; }
      case 'rech': { var ri = me.inv.use[+b.getAttribute('data-i')], RD = ri && MW.ITEMS[ri.id]; if (!RD || !RD.rech) break; var rc = Math.ceil((G.slotMax(RD) - ri.q) * (RD.unit || 0)); if (me.meso < rc) { G.sys('葉幣不足'); G.snd('fail'); break; } me.meso -= rc; ri.q = G.slotMax(RD); G.snd('buy'); G.sys('充值「' + RD.n + '」'); break; }
      case 'chair': if (MW.CHAIR) MW.CHAIR.use((me.inv[S.sel.tab] || [])[S.sel.i]); break;
      case 'use': UI.useItem(S.sel.i); if (UI.st.win !== 'inv') return; if (!me.inv.use[S.sel.i]) S.sel = null; break;
      case 'discard': { var tb = me.inv[S.tab], x = tb[S.sel.i]; if (!x) break; if (S.confirm !== x) { S.confirm = x; G.sys('再按一次「丟棄」確定丟掉「' + G.itemName(x) + '」'); return; } tb.splice(S.sel.i, 1); S.sel = null; S.confirm = null; break; }
      case 'sell': case 'sellAll': { var tb2 = me.inv[S.tab], y = tb2[S.sel.i]; if (!y) break; var n = a === 'sellAll' ? (y.q || 1) : 1; me.meso += sellPrice(y.id) * n; if (y.q > n) y.q -= n; else { tb2.splice(S.sel.i, 1); S.sel = null; } G.snd('pick'); break; }
      case 'deposit': { var tb3 = me.inv[S.tab], z = tb3[S.sel.i]; if (!z) break; if (me.store.items.length >= 24) { G.sys('倉庫已滿'); break; } tb3.splice(S.sel.i, 1); me.store.items.push(z); S.sel = null; G.snd('click'); break; }
      case 'withdraw': { var i2 = +b.getAttribute('data-i'), w2 = me.store.items[i2]; if (w2 && G.addItem(w2)) me.store.items.splice(i2, 1); break; }
      case 'stMeso': { var d = +b.getAttribute('data-d'), v = Math.max(0, Math.floor(num('stm', 0))); if (d > 0) v = Math.min(v, me.meso); else v = Math.min(v, me.store.meso); me.meso -= v * d; me.store.meso += v * d; break; }
      case 'invsc': S.invSc = (S.invSc || 0) + (+b.getAttribute('data-d')); break;
      case 'eqsel': { var es = b.getAttribute('data-s'); if (S.scrollMode) { if (canScroll(me.eq[es])) { S.scrollMode = 0; S.scrConf = null; doScroll('eq', es); return; } else { G.sys('這件裝備不能用這張卷軸'); G.snd('fail'); } break; } S.eqSel = S.eqSel === es ? null : es; break; }
      case 'statdet': S.statDet = !S.statDet; break;
      case 'apauto': if (me.job === 'beginner') S.autoPick = !S.autoPick; else { var mk = G.job().main; me[mk] += me.ap; if (mk === 'int') me.mpMax += me.ap; me.ap = 0; G.sys('能力點數已全部加到 ' + mk.toUpperCase()); } break;
      case 'apauto2': { var J3 = MW.JOBS[b.getAttribute('data-j')], st3 = J3.stat, need = Math.max(0, st3[1] - me[st3[0]]), put = Math.min(need, me.ap); me[st3[0]] += put; me.ap -= put; if (st3[0] === 'int') me.mpMax += put; me[J3.main] += me.ap; if (J3.main === 'int') me.mpMax += me.ap; me.ap = 0; S.autoPick = false; G.sys('已依「' + J3.n + '」自動配點'); break; }
      case 'apreset': { var BASE = { str: 12, dex: 5, int: 4, luk: 4 }, back = 0; Object.keys(BASE).forEach(function (k) { var d = Math.max(0, me[k] - BASE[k]); back += d; if (k === 'int') me.mpMax = Math.max(5, me.mpMax - d); me[k] = BASE[k]; }); me.ap += back; me.mp = Math.min(me.mp, G.mpMax()); G.sys('已返還能力點數 ' + back + ' 點'); break; }
      case 'spreset': { var back2 = 0; Object.keys(me.skills || {}).forEach(function (k) { back2 += me.skills[k]; }); me.skills = {}; me.sp += back2; me.buffs = []; me.quick = (me.quick || []).map(function (x) { return x && x.t === 'skill' ? null : x; }); UI.slotDirty = 1; G.sys('已返還技能點數 ' + back2 + ' 點'); break; }
      case 'ap': { var k = b.getAttribute('data-k'); if (me.ap > 0) { me.ap--; me[k]++; if (k === 'int') me.mpMax += 1; } break; }
      case 'sp': { var id = b.getAttribute('data-id'), Sk = MW.SKILLS[id], rq = Sk.req || {}, bad = Object.keys(rq).filter(function (k) { return G.skillLv(k) < rq[k]; }); if (bad.length) { G.sys('要先把「' + bad.map(function (k) { return MW.SKILLS[k].n + '」學到 Lv.' + rq[k]; }).join('、「')); break; } if (me.sp > 0 && G.skillLv(id) < Sk.max) { me.sp--; me.skills[id] = G.skillLv(id) + 1; } break; }
      case 'toSlot': S.assign = { t: b.getAttribute('data-t'), id: b.getAttribute('data-id') }; S.win = 'slots'; break;
      case 'assignCancel': S.assign = null; break;
      case 'slotPick': { var si = +b.getAttribute('data-i'); if (S.assign) { me.quick[si] = S.assign; S.assign = null; } else me.quick[si] = null; UI.slotDirty = 1; G.snd('click'); break; }
      case 'petTog': { var pf = b.getAttribute('data-f').split('.'), o = pf.length > 1 ? me.pet[pf[0]] : me.pet, kk = pf[pf.length - 1]; o[kk] = o[kk] ? 0 : 1; break; }
      case 'petPick': { var nk = b.getAttribute('data-k'); if (MW.PETS[nk] && !me.pet.chosen) { var keep = me.pet; me.pet = G.petDefault(nk); ['loot', 'range', 'hp', 'mp'].forEach(function (f) { me.pet[f] = keep[f]; }); me.pet.chosen = 1; G.petPlace(); G.sys('寵物換成「' + MW.PETS[nk].n + '」'); } break; }
      case 'petName': { var pn = ($('petName').value || '').trim().slice(0, 8); if (pn) me.pet.name = pn; break; }
      case 'emo': G.setExpr(b.getAttribute('data-k')); UI.close(); return;
      case 'fs': UI.fullscreen(); return;
      case 'layout': UI.editLayout(true); return;
      case 'shop': S.shop = b.getAttribute('data-s'); S.win = 'shop'; break;
      case 'storage': S.storage = 1; S.win = 'storage'; break;
      case 'buy': { var bid = b.getAttribute('data-id'), bn = +b.getAttribute('data-n'), D = MW.ITEMS[bid], SHP = MW.SHOPS[S.shop] || {}, cost = ((SHP.price && SHP.price[bid]) || D.price) * bn; if (me.meso < cost) { G.sys('葉幣不足'); G.snd('fail'); return; } var it2 = G.mkItem(bid); if (D.type !== 'equip') it2.q = D.rech ? G.slotMax(D) * bn : bn; /* 原著：飛鏢、子彈一次買一整組 */ if (G.addItem(it2)) { me.meso -= cost; G.sys('購買「' + D.n + '」×' + bn); G.snd('pick'); } break; }
      case 'job': doJob(b.getAttribute('data-j')); break;
      case 'gift': { if (!me.giftPend) break; var gid = b.getAttribute('data-id'), ok = 0; for (var gi = 0; gi < 10; gi++) { var gw = G.mkItem(gid); if (gw && G.addItem(gw)) ok++; } var sc = G.mkItem(MW.WSCROLL(gid, 10)); sc.q = 30;   /* 原著：這把武器種類的攻擊卷軸 10% */ G.addItem(sc); me.giftPend = 0; G.sys('已收到 ' + MW.ITEMS[gid].n + ' ×' + ok + '、武器攻擊卷軸 10% ×30' + (ok < 10 ? '（裝備欄滿了，少了 ' + (10 - ok) + ' 把）' : '')); if (MW.giveOrig) MW.giveOrig([5150001], '轉職禮物'); G.save(); break; }
      case 'taxi': { var fee2 = +b.getAttribute('data-fee'); if (me.meso < fee2) { G.sys('葉幣不夠'); break; } me.meso -= fee2; UI.close(); G.enterMap(b.getAttribute('data-to')); G.sys('搭計程車到了' + MW.MAPS[b.getAttribute('data-to')].n); return; }
      case 'doScroll': doScroll(b.getAttribute('data-w'), b.getAttribute('data-k')); return;
      case 'sfx': G.sfx = G.sfx ? 0 : 1; lsSet('mw_sfx', G.sfx); break;
      case 'export': $('codebox').innerHTML = '<textarea style="width:100%;height:70px;font-size:11px" readonly>' + esc(G.exportCode()) + '</textarea><small>長按全選後複製，存到別的地方</small>'; return;
      case 'importShow': $('codebox').innerHTML = '<textarea id="impc" style="width:100%;height:70px;font-size:11px" placeholder="貼上 MW1: 開頭的存檔碼"></textarea><button class="btn r" data-a="importDo">讀取（會覆蓋目前角色）</button>'; return;
      case 'importDo': try { G.importCode($('impc').value); location.reload(); } catch (er) { G.sys('存檔碼錯誤'); } return;
      case 'gmUnlock': if (($('gmpass') || {}).value === MW.GM_PASS) { lsSet('mw_gm', '1'); UI.init2Menu(); UI.open('gm'); } else { G.sys('密碼錯誤'); G.snd('fail'); } return;
    }
    G.save(); UI.render();
  }
  UI.init2Menu = function () { if (document.querySelector('[data-w="gm"]')) return; var b = document.createElement('button'); b.className = 'mb'; b.setAttribute('data-a', 'open'); b.setAttribute('data-w', 'gm'); b.style.background = 'linear-gradient(#a33,#611)'; b.textContent = '開發者'; $('menu').appendChild(b); };
  function equip(it, idx) {
    if (!it) return; var me = G.me, D = MW.ITEMS[it.id], req = D.req || {};
    if (me.lv < (req.lv || 0)) { G.sys('等級不足'); G.snd('fail'); return; }
    if (req.job && [].concat(req.job).indexOf(me.job) < 0) { G.sys('職業不符'); G.snd('fail'); return; }
    if (['str', 'dex', 'int', 'luk'].some(function (k) { return req[k] && G.total(k) < req[k]; })) { G.sys('能力值不足'); G.snd('fail'); return; }   // 原著：STR／DEX／INT／LUK 需求
    // 原著：雙手武器（14x）不能拿盾牌
    var two = function (x) { return x && Math.floor(+String(x.id).slice(1) / 100000) === 14; };
    var off2 = D.slot === 'shield' && two(me.eq.weapon) ? 'weapon' : (D.slot === 'weapon' && two(it) && me.eq.shield ? 'shield' : null);
    if (off2) { if (me.inv.equip.length >= 96) { G.sys('背包滿了'); G.snd('fail'); return; } me.inv.equip.push(me.eq[off2]); me.eq[off2] = null; }
    var old = me.eq[D.slot]; me.inv.equip.splice(idx, 1); me.eq[D.slot] = it; if (old) me.inv.equip.splice(idx, 0, old);
    // 原著：套服（長袍）佔上衣＋褲子，穿套服就脫褲子，穿褲子就脫套服
    var off = D.set ? 'bottom' : (D.slot === 'bottom' && me.eq.top && (MW.ITEMS[me.eq.top.id] || {}).set ? 'top' : null); if (off && me.eq[off]) { if (me.inv.equip.length >= 96) { G.sys('背包滿了，無法換下' + (off === 'top' ? '套服' : '褲子')); } else { me.inv.equip.push(me.eq[off]); me.eq[off] = null; } }
    UI.st.sel = null; G.snd('click'); G.sys('穿上「' + G.itemName(it) + '」');
  }
  G.sfx = lsGet('mw_sfx') === '0' ? 0 : 1;
  // ---------- 原著：視窗可以拖曳標題列移動（每種視窗記住自己的位置） ----------
  var dragHook = setInterval(function () { if (!$('winhost')) return; clearInterval(dragHook); var css = document.createElement('style'); css.textContent = '.mswin .mscell.scok{box-shadow:inset 0 0 0 2px #ffe14a;background:rgba(255,225,74,.18)}.mswin .mscell.scno{opacity:.35}.mswin .mscell.msel{box-shadow:inset 0 0 0 2px #4af;background:rgba(68,170,255,.25)}.mswin .mscell.msel:after{content:"✓";position:absolute;right:1px;top:-2px;color:#4af;font:bold 13px sans-serif;text-shadow:0 0 2px #000}#winhost .win h3,#winhost .mswin .msbg:before,#winhost2 .mswin .msbg:before{cursor:move;touch-action:none}#winhost .mswin .msbg:before,#winhost2 .mswin .msbg:before{content:"";position:absolute;left:0;right:22px;top:0;height:22px}' +
      '.say.npco{max-height:62vh;overflow:auto}.say.npco *:not(button):not(canvas){background:none!important;background-image:none!important;color:#222!important;border:0!important;border-image:none!important;box-shadow:none!important;text-shadow:none!important}.say.npco *:not(button):not(canvas):before,.say.npco *:not(button):not(canvas):after{display:none!important}.say.npco>div,.say.npco .det{padding:2px 0!important;margin:4px 0!important}.say.npco .opt{display:block;width:auto;min-width:0;height:auto;margin:2px 0;padding:3px 4px;background:none!important;border:0!important;box-shadow:none!important;color:#1b4fd6!important;font-weight:bold;text-align:left;text-shadow:none!important;font-size:15px;line-height:1.4}.say.npco .opt:before{content:"▸ ";color:#1b4fd6}.say.npco .opt:active{background:#dfe8ff!important}.btn.endchat{float:left}' +
      '.mswin .mscell{touch-action:none}.mswin img{-webkit-user-drag:none;user-select:none;-webkit-user-select:none}.scrghost{position:fixed;z-index:9999;width:40px;height:40px;pointer-events:none;image-rendering:pixelated;transform:translate(-50%,-50%) rotate(-12deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}';
    document.head.appendChild(css);
    UI.wpos = {}; try { UI.wpos = JSON.parse(lsGet('mw_wpos') || '{}') || {}; } catch (e) {}
    var host = $('winhost'), host2 = $('winhost2'); function key() { return UI.st.win || ''; }
    function kOf(el, i) { return el.getAttribute('data-k') || (i ? UI.st.win2 : UI.st.win) || ''; }
    function apply() { [host, host2].forEach(function (hh, i) { var el = hh && hh.firstElementChild; if (!el || !el.classList.contains('win')) return; var k = kOf(el, i), p = UI.wpos[k]; if (!p && UI.st.win2 && (k === 'inv' || k === 'eq')) p = [Math.round((k === 'inv' ? -0.2 : 0.2) * innerWidth), 0]; el.style.translate = p ? p[0] + 'px ' + p[1] + 'px' : ''; if (!i && UI.st.win === 'npc') npcOrig(el); }); }
    // 原著 NPC 對話框：所有內容在同一個白色對話框裡，選項是藍色文字（原著 #L 選項），下面只有「結束對話」
    function npcOrig(el) { var wb = el.querySelector('.wb'); if (!wb || wb.getAttribute('data-orig')) return; wb.setAttribute('data-orig', '1'); var box = wb.querySelector('.say'); if (!box) return;
      var cl = [].slice.call(wb.querySelectorAll(':scope > [data-a="close"]')).pop();
      [].slice.call(wb.children).forEach(function (ch) { if (ch !== box && ch !== cl) box.appendChild(ch); });
      box.classList.add('npco'); [].slice.call(box.querySelectorAll('button')).forEach(function (b) { b.classList.add('opt'); });
      if (cl) { cl.textContent = '結束對話'; cl.classList.add('endchat'); } }
    new MutationObserver(apply).observe(host, { childList: true }); new MutationObserver(apply).observe(host2, { childList: true });
    var drag = null;
    function dragStart(e) { var w = e.target.closest && e.target.closest('.win'); if (!w || e.target.closest('button,input,select,textarea,[data-a],[data-q],[data-b]')) return;
      var r = w.getBoundingClientRect(), bar = e.target.closest('h3') || (w.classList.contains('mswin') && e.clientY - r.top < 26 * (r.height / w.offsetHeight || 1)); if (!bar) return;
      var k = kOf(w, w.parentNode === host2 ? 1 : 0), p = UI.wpos[k] || (w.style.translate ? w.style.translate.split(' ').map(parseFloat) : [0, 0]); drag = { k: k, x: e.clientX, y: e.clientY, p0: [p[0] || 0, p[1] || 0], el: w, h: w.parentNode }; try { drag.h.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }
    host.addEventListener('pointerdown', dragStart); host2.addEventListener('pointerdown', dragStart);
    document.addEventListener('pointermove', function (e) { if (!drag) return; var p = [drag.p0[0] + e.clientX - drag.x, drag.p0[1] + e.clientY - drag.y];
      p[0] = Math.max(-innerWidth * 0.6, Math.min(innerWidth * 0.6, p[0])); p[1] = Math.max(-innerHeight * 0.6, Math.min(innerHeight * 0.6, p[1])); UI.wpos[drag.k] = p; drag.el.style.translate = p[0] + 'px ' + p[1] + 'px'; });
    function end() { if (!drag) return; drag = null; try { localStorage.setItem('mw_wpos', JSON.stringify(UI.wpos)); } catch (e) {} }
    host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end); host2.addEventListener('pointerup', end); host2.addEventListener('pointercancel', end);
    // 原著衝卷：背包和裝備欄同時打開，從背包「消耗」分頁把卷軸拖到裝備欄的裝備上，放開立刻衝卷（不詢問）
    var sd = null, ghost = null;
    function scrDown(e) { var c = e.target.closest && e.target.closest('.mscell[data-i]'); if (!c || (UI.st.win !== 'inv' && UI.st.win2 !== 'inv') || UI.st.tab !== 'use' || UI.st.multi) return;
      var i = +c.getAttribute('data-i'), it = G.me.inv.use[i]; if (!it || !MW.ITEMS[it.id].scroll) return; sd = { i: i, x: e.clientX, y: e.clientY, on: 0, src: ICON.url(it.id) }; e.preventDefault(); }   // 不要讓瀏覽器開始拖曳圖片
    host.addEventListener('pointerdown', scrDown); host2.addEventListener('pointerdown', scrDown);
    document.addEventListener('pointermove', function (e) { if (!sd) return;
      if (!sd.on && Math.hypot(e.clientX - sd.x, e.clientY - sd.y) > 10) { sd.on = 1; var S = UI.st; S.scroll = sd.i; S.scrollMode = 1; S.scrConf = null; S.sel = null; UI.render(); if (S.win !== 'eq' && S.win2 !== 'eq') G.sys('打開「裝備」視窗，把卷軸拖到要衝的裝備上');
        ghost = document.createElement('img'); ghost.className = 'scrghost'; ghost.src = sd.src; document.body.appendChild(ghost); }
      if (sd.on && ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; e.preventDefault(); } }, { passive: false });
    document.addEventListener('pointerup', function (e) { if (!sd) return; var d = sd; sd = null; if (!d.on) return; if (ghost) { ghost.remove(); ghost = null; }
      var el = document.elementFromPoint(e.clientX, e.clientY), c = el && el.closest && el.closest('.mscell'), S = UI.st, it = null, w = null, k = null;
      if (c && c.hasAttribute('data-s')) { w = 'eq'; k = c.getAttribute('data-s'); it = G.me.eq[k]; }
      S.scrollMode = 0; S.scrConf = null; UI.suppressClick = Date.now();
      if (it && canScroll(it)) { doScroll(w, k); return; } if (it) { G.sys('這件裝備不能用這張卷軸'); G.snd('fail'); }
      UI.render(); });
  }, 100);
})();
