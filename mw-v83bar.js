// ==========================================================================
// 原著 v83 狀態列（UI.wz StatusBar.img）：畫在遊戲畫面最下方
//   等級（Basic.img/LevelNo）、職業、名字、HP／MP／EXP 量表、數字（StatusBar.img/number）
//   聊天：摺起來時最新一行在白色長條裡；「＋」展開紀錄（可捲動、拖上緣調高度），「－」摺起來；Enter 或點長條輸入
//   按鈕：購物商城、選單（GameMenu）、捷徑（ShortCut）、裝備／背包／能力／技能／按鍵設定、快捷欄
//   快捷欄：原著 8 格面板，可以直接點；從背包把消耗、裝飾道具拖進來，或在技能、道具說明按「放入快捷欄」再點一格；
//           從格子拖出去就清掉，拖到別格就交換。可以放技能、藥水、椅子、撿東西、坐下（原著按鍵設定的功能圖示）
//   表情列：畫面最上方一排，同快捷欄的原著外框，放 F1～F7 表情（原著按鍵設定的表情圖示），可摺疊
//   使用者要求：拿掉拍賣、檢舉、怪物圖鑑、聊天室，騰出的空間讓整個介面等比例放大；快捷欄再放大一點
//   位置：原著客戶端寫死在程式裡；這裡的座標參考 Voyage Client（MIT，v83 網頁客戶端）從原著圖量出的數字
//   素材：mw-ms-ui3.js（build_ui3.py 從 UI.wz 產生）
// ==========================================================================
(function () {
  var MW = window.MW, A = window.MW_UI3; if (!A) return;
  var BAR_W = 547, BAR_H = 71, QK = 1.5, EK = 1.25, QW = 151, QH = 80, NAME_W = 209;   // 狀態列：等級名字面板｜聊天＋量表＋按鈕｜右快捷欄，接在一起（照原著，名字、等級在 HP 量表左邊）；快捷欄是狀態列的 1.5 倍
  var GAUGE = { x: 7, y: 37 }, FILLS = { hp: { x: 2, w: 105 }, mp: { x: 110, w: 105 }, exp: { x: 223, w: 115 } }, FILL_Y = 15, FILL_H = 14;
  var CHAT = { x: 84, y: 9, w: 243, h: 18 }, LINE_H = 13, BAND_W = 357, BAND = 'rgba(0,0,0,0.54)', TABS_X = 363;   // 依螢幕寬度在 layout() 重算
  var QI8 = [[7, 8], [42, 8], [77, 8], [112, 8], [7, 41], [42, 41], [77, 41], [112, 41]], ROW8 = [7, 42, 77, 112, 147, 182, 217, 252];
  // 手機按鍵版面：左＝3×3 方向鍵（數字鍵盤排列 7 8 9／4 5 6／1 2 3，5＝中心不能放東西），右＝2×4 快捷欄拉開間隔；都用原著快捷欄的框和按鍵圖拼出來
  var LK = 1.7, LG = 3, RG = 9, RGY = 7;   // 左方向鍵放大倍數、左格距、右快捷欄左右／上下格距（原著 3／1）
  function cells(cols, rows, gx, gy) { var o = []; for (var r = 0; r < rows; r++) for (var cc = 0; cc < cols; cc++) o.push([7 + cc * (32 + gx), 8 + r * (32 + gy)]); return o; }
  var L9 = cells(3, 3, LG, LG), R8 = cells(4, 2, RG, RGY), LPW = 14 + 96 + 2 * LG, LPH = 15 + 96 + 2 * LG, RPW = 14 + 128 + 3 * RG, RPH = 15 + 64 + RGY;
  var QKEY = [42, 82, 71, 73, 29, 83, 79, 81];   // 原著快捷欄的鍵：Shift Ins Home PgUp／Ctrl Del End PgDn（按鍵字圖用掃描碼；綁定在按鍵設定 mw-v83keys.js）
  var EKEY = [59, 60, 61, 62, 63, 64, 65];       // F1～F7
  var ACTS = { 'act:up': ['上', 'up'], 'act:down': ['下', 'down'], 'act:left': ['左', 'left'], 'act:right': ['右', 'right'], 'act:jump': ['跳躍', '53'], 'act:atk': ['攻擊', '52'], 'act:pick': ['撿東西', '50'], 'act:sit': ['坐下', '51'] };
  var HOLD = { 'act:upjump': 'u', 'act:up': 'u', 'act:down': 'd', 'act:left': 'l', 'act:right': 'r', 'act:jump': 'j', 'act:atk': 'atk' };   // 按住才有效的動作
  var COLOR = { chat: '#FFFFFF', sys: '#FFFF00', exp: '#FFF080' };
  var FONT = '12px "PMingLiU","MingLiU","Noto Sans TC","Microsoft JhengHei",Arial,sans-serif';
  var IM = {};
  function im(a) { if (!a) return null; var i = IM[a[0]]; if (!i) { i = IM[a[0]] = new Image(); i.src = a[0]; } return i.complete && i.naturalWidth ? i : null; }
  function draw(c, a, x, y, w, h) { var i = im(a); if (!i) return; if (w != null) c.drawImage(i, x, y, w, h); else c.drawImage(i, x - a[1], y - a[2]); }
  function part(c, a, sx, sy, sw, sh, dx, dy, dw, dh) { var i = im(a); if (i && sw > 0 && sh > 0) c.drawImage(i, sx, sy, sw, sh, dx, dy, dw == null ? sw : dw, dh == null ? sh : dh); }
  function text(c, s, x, y, col) { c.font = FONT; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = col || '#fff'; c.fillText(s, x, y); }
  function seqFrame(s, ms) { var tot = 0; s.forEach(function (f) { tot += f[5]; }); var t = ms % tot; for (var i = 0; i < s.length; i++) { if (t < s[i][5]) return s[i]; t -= s[i][5]; } return s[0]; }
  (function pre(o) { if (Array.isArray(o)) { if (typeof o[0] === 'string') im(o); else o.forEach(pre); } else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { pre(o[k]); }); })(A);

  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !R.draw || !UI || !UI.open || !document.getElementById('hud') || !G.me) return; clearInterval(hook); start(G, R, UI); }, 50);

  function start(G, R, UI) {
    var $ = function (id) { return document.getElementById(id); };
    var st = document.createElement('style');
    st.textContent = '#hud,#menu,#mapinfo,#netinfo,#chatlog,#saved{display:none !important}' +
      '#touch{display:none !important}#msmini{left:0 !important;top:0 !important}' +   /* 小地圖貼齊左上角 */   /* 自己加的手機方向鍵、攻擊、跳躍、快捷鍵全部拿掉，改用左右兩組原著快捷欄 */
      '#chatin.mob{left:8px !important;width:min(70vw,600px) !important;height:34px !important;z-index:20}#chatin.mob input{font-size:16px !important;border:2px solid #4a6a9a !important}' +
      '#chatin{position:fixed !important;display:none;padding:0 !important;margin:0 !important;gap:0 !important;background:none !important;border:none !important;width:auto !important;z-index:3}' +
      '#chatin button{display:none !important}#chatin input{width:100% !important;height:100% !important;padding:0 2px !important;border:none !important;border-radius:0 !important;background:#fff !important;color:#000 !important;font:' + FONT + ' !important;outline:none}' +
      '.qghost{position:fixed;z-index:9999;width:36px;height:36px;pointer-events:none;image-rendering:pixelated;transform:translate(-50%,-50%);opacity:.85}';
    document.head.appendChild(st);
    // 撿東西、坐下（原著按鍵設定的功能圖示）
    Object.keys(ACTS).forEach(function (k) { if (!MW.ITEMS[k]) MW.ITEMS[k] = { n: ACTS[k][0], type: 'act' }; var ic = A.kicon[ACTS[k][1]];
      if (ic) MW.ICON.u[k] = ic[0]; else { var ar = A.arrow[ACTS[k][1]], im0 = new Image(); im0.onload = function () { var cv = document.createElement('canvas'); cv.width = cv.height = 32; var x = cv.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(im0, 0, 0, 32, 31); MW.ICON.u[k] = cv.toDataURL(); }; im0.src = ar[0]; } });   // 方向鍵：原著新手村的鍵盤按鍵圖（Map.wz Obj/guide.img/maple/key）
    // 預設：左邊快捷欄放方向鍵，右邊快捷欄放跳躍、攻擊（玩家可以自己換）
    (function () { var me = G.me, A2 = function (id) { return { t: 'act', id: id }; };
      (me.quickL || []).forEach(function (q, i) { if (q && q.id === 'act:upjump') me.quickL[i] = A2('act:up'); });   // 8 改回單純的「上」
      if (!me.quickL || me.quickL.length !== 9) me.quickL = [null, A2('act:up'), null, A2('act:left'), null, A2('act:right'), null, A2('act:down'), null];   // 3×3：8＝上／跳躍、4＝左、6＝右、2＝下，5 空著
      if (!me.qdef) { me.qdef = 1; var q = me.quick = me.quick || [null, null, null, null, null, null, null, null]; ['act:jump', 'act:atk'].forEach(function (id, n) { var at = q[6 + n] ? q.indexOf(null) : 6 + n; if (at >= 0) q[at] = A2(id); }); } })();
    var S = { U: 1, y: 0, ox: 0, W: 800, H: 600, side: false, chat: 1, chatH: 70, scroll: 0, quick: 1, emo: 1, menu: null, hover: null, down: null, slides: {}, clock: 0, blink: {}, lv: G.me.lv };
    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, String(v)); } catch (e) { return null; } }
    if (ls('mw_quick') === '0') S.quick = 0; if (ls('mw_emo') === '0') S.emo = 0; if (ls('mw_chatst') === '3') S.chat = 3; if (+ls('mw_chath') >= 26) S.chatH = +ls('mw_chath');
    // ---------- 按鈕 ----------
    function B(art, x, y, fn) { return { art: art, x: x, y: y, fn: fn }; }
    function open(w) { if (UI.st.win === w) UI.close(); else UI.open(w); }
    var big = [B(A.bt.BtShop, 577, 36, function () { if (MW.CASH && MW.CASH.open) { if (UI.st.win === 'cash') UI.close(); else MW.CASH.open(); } }),
      B(A.bt.BtMenu, 631, 36, function () { menu('GameMenu', big[1].x); }),
      B(A.bt.BtShort, 685, 36, function () { menu('ShortCut', big[2].x); })];
    var tabs = [B(A.bt.EquipKey, TABS_X, 6, function () { S.blink[0] = 0; open('eq'); }), B(A.bt.InvenKey, TABS_X + 30, 6, function () { S.blink[1] = 0; open('inv'); }),
      B(A.bt.StatKey, TABS_X + 60, 6, function () { S.blink[2] = 0; open('stat'); }), B(A.bt.SkillKey, TABS_X + 90, 6, function () { S.blink[3] = 0; open('skill'); }),
      B(A.bt.KeySet, TABS_X + 120, 6, function () { open('keys'); })];
    var quickBt = B(A.bt.QuickSlot, TABS_X + 150, 6, function () { S.quick = 1; ls('mw_quick', 1); }), quickBtD = B(A.bt.QuickSlotD, TABS_X + 150, 6, function () { S.quick = 0; ls('mw_quick', 0); });
    var maxBt = B(A.btMax, 536, 12, function () { setChat(3); }), minBt = B(A.btMin, 536, 12, function () { setChat(1); });
    var MENU = { GameMenu: ['BtChannel', 'BtGameOpt', 'BtSysOpt', 'BtQuit'], ShortCut: ['BtItem', 'BtEquip', 'BtStat', 'BtSkill', 'BtComm', 'BtQuest'] };
    var ACT = { BtChannel: function () { open('chan'); }, BtGameOpt: function () { open('gameopt'); }, BtSysOpt: function () { open('sysopt'); }, BtQuit: function () { G.save(); try { localStorage.removeItem('mw_resume'); } catch (e) { } if (MW.LOGIN) MW.LOGIN.key = null; location.reload(); },   /* 手動登出：一定回到登入畫面 */
      BtItem: function () { open('inv'); }, BtEquip: function () { open('eq'); }, BtStat: function () { open('stat'); }, BtSkill: function () { open('skill'); },
      BtComm: function () { MW.UL_TAB = MW.QUEST && MW.QUEST.party ? 1 : 0; open('userlist'); }, BtQuest: function () { open('quest'); } };
    // 選單底圖：按鈕數變少時，把原著底圖中間按鈕的部分截掉（上 24＋每顆 26，下面保留原著的尖角）
    function menuH(name) { var bg = A.menu[name].bg, n = MENU[name].length, full = name === 'ShortCut' ? 8 : 4; return bg[4] - Math.max(0, full - n) * 26; }
    function menu(name, bx) { if (S.menu && S.menu.name === name) { S.menu = null; return; } var M = A.menu[name], bg = M.bg, h = menuH(name), x = Math.round(bx + 27 - bg[3] / 2), y = 36 - h;
      S.menu = { name: name, x: x, y: y, h: h, bt: MENU[name].map(function (k, i) { return B(M.bt[k], x + 6, y + 24 + i * 26, function () { S.menu = null; ACT[k](); }); }) }; }
    function setChat(v) { S.chat = v; S.scroll = 0; if (v !== 2) ls('mw_chatst', v); }
    function buttons() { var L = big.concat(tabs, [S.quick ? quickBtD : quickBt, S.chat === 3 ? minBt : maxBt]); if (S.menu) L = L.concat(S.menu.bt); return L; }
    function rect(b) { var n = b.art.normal; return { x: b.x - n[1], y: b.y - n[2], w: n[3], h: n[4] }; }
    function smallB(b) { var n = b.art.normal; return TOUCH && n && n[3] <= 22 && n[4] <= 22; }   // 手機：很小的按鈕畫兩倍大、點到附近也算
    function hitBtn(x, y) { var L = buttons(); for (var i = L.length - 1; i >= 0; i--) { var r = rect(L[i]); if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return L[i]; }
      var best = null, bd = 1e9; L.forEach(function (b) { var sm = smallB(b), tb = TOUCH && tabs.indexOf(b) >= 0; if (!sm && !tb) return; var r = rect(b), dx = Math.abs(x - r.x - r.w / 2), dy = Math.abs(y - r.y - r.h / 2);
        if ((sm ? dx <= r.w + 8 && dy <= r.h + 8 : dx <= r.w / 2 + 2 && dy <= r.h / 2 + 12) && dx + dy < bd) { bd = dx + dy; best = b; } }); return best; }   // 手機：狀態列的小圖示按鈕，點到上下附近也算
    // ---------- 版面（介面單位＝遊戲像素 × U） ----------
    // 下方：左快捷欄（左下角）｜狀態列｜右快捷欄（右下角），剛好接滿整個寬度；狀態列多出來的寬度給聊天長條
    function layout() { var LW = Math.max(LPW * LK, NAME_W), RW = RPW * QK, need = BAR_W + LW + RW;   // 左邊留給原著等級、名字面板（左方向鍵是透明的，疊在上面）
      S.U = Math.max(0.6, Math.min(R.vw / need, 2)); S.W = R.vw / S.U; S.H = R.vh / S.U; S.y = Math.ceil(S.H) - BAR_H;
      S.ox = LW; S.bw = Math.max(BAR_W, S.W - LW - RW); S.sw = S.bw - 190; BAND_W = S.sw; CHAT.x = 84 - NAME_W; CHAT.w = S.sw - 84 - 32 + NAME_W; TABS_X = S.sw + 6;   /* 聊天列照原著從等級面板上方開始 */
      big[0].x = S.sw + 11; big[1].x = S.sw + 65; big[2].x = S.sw + 119; tabs.forEach(function (b, i) { b.x = TABS_X + 30 * i; }); quickBt.x = quickBtD.x = TABS_X + 150; maxBt.x = minBt.x = S.sw - 30;
      var mb = MW.V83MINI && MW.V83MINI.box(); S.nx = mb && mb.x < 10 && mb.y < 10 ? mb.x + mb.w : 0; S.ny = 0; }   /* 表情列接在原著小地圖右邊 */
    function quickBox() { var w = RPW * QK, h = RPH * QK; return { x: S.W - w, y: S.H - h, w: w, h: h }; }
    function leftBox() { var w = LPW * LK, h = LPH * LK; return { x: 0, y: S.H - h, w: w, h: h }; }   // 左方向鍵：左下角
    function bandX() { return -NAME_W; }   // 原著：聊天列和等級名字面板同寬起頭
    function emoBt() { var n = A.bt.QuickSlot.normal; return { x: S.nx + 2, y: 2, w: n[3], h: n[4] }; }   // 表情列接在小地圖右邊
    function emoBox() { var w = 291 * EK, h = 47 * EK, b = emoBt(); return { x: b.x + b.w + 2, y: 0, w: w, h: h }; }
    function panelAt(q, x, y, P, K) { if (x < q.x || y < q.y || x >= q.x + q.w || y >= q.y + q.h) return -1; var lx = (x - q.x) / K, ly = (y - q.y) / K, g = Math.floor((P === L9 ? LG : RG) / 2) + 1;
      for (var i = 0; i < P.length; i++) { var o = P[i]; if (lx >= o[0] - g && lx < o[0] + 32 + g && ly >= o[1] - g && ly < o[1] + 32 + g) return i; } return -2; }
    // 方向鍵：手指的位置換成 3×3 的哪一格（滑出方向鍵外也算最靠近的邊格，像市售十字搖桿；中心 5＝4）
    function padCell(x, y) { var q = leftBox(), K = LK, pitch = 32 + LG, lx = (x - q.x) / K - 7 + LG / 2, ly = (y - q.y) / K - 8 + LG / 2;
      var cx = Math.max(0, Math.min(2, Math.floor(lx / pitch))), cy = Math.max(0, Math.min(2, Math.floor(ly / pitch))); return cy * 3 + cx; }
    // 快捷欄格子：{ arr：哪一組（右 me.quick／左 me.quickL）, i } ，在面板上但不在格子上回傳 -2，不在面板上 -1
    function slotRef(x, y) { var r = S.quick ? panelAt(quickBox(), x, y, R8, QK) : -1; if (r >= 0) return { k: 'R', arr: G.me.quick, i: r }; var l = panelAt(leftBox(), x, y, L9, LK); if (l >= 0 && l !== 4) return { k: 'L', arr: G.me.quickL, i: l }; return r === -2 || l === -2 || l === 4 ? -2 : -1; }
    function slotAt(x, y) { var r = slotRef(x, y); return typeof r === 'object' ? (r.k === 'R' ? r.i : -2) : r; }
    function emoAt(x, y) { var e = emoBox(); if (!S.emo || x < e.x || y < e.y || x >= e.x + e.w || y >= e.y + e.h) return -1; var lx = (x - e.x) / EK; for (var i = 0; i < 7; i++) if (lx >= ROW8[i] - 2 && lx < ROW8[i] + 34) return i; return -2; }
    function logBox() { if (S.chat === 3) return { top: S.y + 2 - S.chatH, h: S.chatH, line: S.y + 2 - LINE_H, rows: Math.floor(S.chatH / LINE_H) }; if (S.chat === 2) return { top: S.y - 21, h: 24, line: S.y - 15, rows: 1 }; return { top: S.y + 6, h: 24, line: S.y + 12, rows: 1 }; }
    // ---------- 量表 ----------
    function slide(k, to) { var s = S.slides[k], at = function (o) { return o.from + (o.to - o.from) * Math.min(1, (S.clock - o.t0) / 700); };
      if (!s) s = S.slides[k] = { from: to, to: to, t0: S.clock }; else if (s.to !== to) s = S.slides[k] = { from: Math.trunc(at(s)), to: to, t0: S.clock }; return Math.trunc(at(s)); }
    function num(c, s, x, y) { var N = A.number; for (var i = 0; i < s.length; i++) { var ch = s[i];
      if (ch === '.') { c.fillStyle = '#fff'; c.fillRect(x, y + 6, 1, 1); x += 2; continue; }
      var g = N[ch === '[' ? 'Lbracket' : ch === ']' ? 'Rbracket' : ch === '/' ? 'slash' : ch === '%' ? 'percent' : ch]; if (g) draw(c, g, x, ch === '[' || ch === ']' ? y - 1 : y, g[3], g[4]); x += (g ? g[3] : 5) + 1; } }
    // ---------- 圖示 ----------
    var QI = {};
    function qIcon(sl) { if (!sl) return null; var u = sl.t === 'skill' ? (MW.ICON.skill && MW.ICON.skill(sl.id)) : (MW.ICON.url && MW.ICON.url(sl.id)); if (!u) return null; var i = QI[u]; if (!i) { i = QI[u] = new Image(); i.src = u; } return i.complete && i.naturalWidth ? i : null; }
    function itemCount(id) { var n = 0, me = G.me; Object.keys(me.inv).forEach(function (t) { (me.inv[t] || []).forEach(function (x) { if (x.id === id) n += x.q || 1; }); }); return n; }
    function count(c, n, x, y) { c.font = 'bold 11px Arial'; c.textBaseline = 'top'; c.textAlign = 'left'; c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText(n, x, y); c.fillStyle = '#fff'; c.fillText(n, x, y); }
    // ---------- 畫 ----------
    var d0 = R.draw;
    R.draw = function (dt) { d0.apply(this, arguments); try { paint(dt || 0); } catch (e) { console.error(e); } };
    function paint(dt) {
      var me = G.me; if (!me || !G.map) return; S.clock += dt * 1000; layout();
      if (me.lv > S.lv && me.lv < 11) S.blink[2] = S.clock || 1; S.lv = me.lv;   // 原著：10 等以下升級時「能力」鍵會閃
      var c = R.cx, U = S.U; c.save(); c.setTransform(R.scale * U, 0, 0, R.scale * U, 0, 0); c.imageSmoothingEnabled = false;
      emoRow(c); namePanel(c, me); clockDraw(c);
      pages(); if (S.quick) { quick(c, quickBox(), G.me.quick, QKEY, R8, QK, 4, 2, RG, RGY); pageDots(c, quickBox()); } padDraw(c, dt);
      holdTick();
      c.save(); c.translate(S.ox, 0); var Y = S.y;
      if (S.chat !== 1) chatLog(c);
      var B2 = A.base.backgrnd2, sw = S.sw;
      part(c, A.base.backgrnd, 0, 0, Math.min(800, S.bw), BAR_H, 0, Y, S.bw, BAR_H);
      // 原著底圖 backgrnd2 拆開：上排聊天長條（左段原樣、中段拉長、右端收邊）；下排只留 HP／MP／EXP 面板（等級、名字面板移到左上）
      part(c, B2, 0, 0, 90, 30, -NAME_W, Y); part(c, B2, 90, 0, 473, 30, 90 - NAME_W, Y, sw - 7 - 90 + NAME_W, 30); part(c, B2, 563, 0, 7, 30, sw - 7, Y); part(c, B2, 209, 30, 361, 41, 0, Y + 30);
      if (S.chat === 1) chatLog(c); else { draw(c, A.base.chatTarget, 1 - NAME_W, Y + 8); text(c, '全體', 5 - NAME_W, Y + 11); }
      var gx = GAUGE.x, gy = Y + GAUGE.y, hm = G.hpMax(), mm = G.mpMax(), need = MW.expNeed(me.lv) || 1;
      draw(c, A.gauge.bar, gx, gy);
      var gw = { hp: slide('hp', FILLS.hp.w - Math.floor(FILLS.hp.w * Math.max(0, me.hp) / Math.max(1, hm))), mp: slide('mp', FILLS.mp.w - Math.floor(FILLS.mp.w * Math.max(0, me.mp) / Math.max(1, mm))),
        exp: FILLS.exp.w - Math.round(FILLS.exp.w * Math.max(0, Math.min(1, me.exp / need))) };
      ['hp', 'mp', 'exp'].forEach(function (k) { var f = FILLS[k], w = Math.max(0, Math.min(f.w, gw[k])); if (w > 0) draw(c, A.gauge.gray, gx + f.x + f.w - w, gy + FILL_Y, w, FILL_H); });
      draw(c, A.gauge.graduation, gx, gy);
      num(c, '[' + Math.max(0, Math.floor(me.hp)) + '/' + hm + ']', gx + 21, gy + 4); num(c, '[' + Math.max(0, Math.floor(me.mp)) + '/' + mm + ']', gx + 133, gy + 4);
      num(c, me.exp + '[' + (me.exp / need * 100).toFixed(2) + '%]', gx + 250, gy + 4);
      buttons().forEach(function (b) { if (S.menu && S.menu.bt.indexOf(b) >= 0) return; btn(c, b, Y); });
      [['EquipKey', 0], ['InvenKey', 1], ['StatKey', 2], ['SkillKey', 3]].forEach(function (k) { var t0 = S.blink[k[1]]; if (!t0) return; if (S.clock - t0 > 90000) { S.blink[k[1]] = 0; return; } var f = seqFrame(A.ani[k[0]], S.clock - t0); draw(c, f, tabs[k[1]].x, Y + 6, f[3], f[4]); });
      if (S.menu) { var M = A.menu[S.menu.name], bg = M.bg, cut = bg[4] - S.menu.h, top = 24 + MENU[S.menu.name].length * 26;
        part(c, bg, 0, 0, bg[3], top, S.menu.x, Y + S.menu.y); part(c, bg, 0, top + cut, bg[3], bg[4] - top - cut, S.menu.x, Y + S.menu.y + top); S.menu.bt.forEach(function (b) { btn(c, b, Y); }); }
      c.restore(); c.restore();
      placeInput(); placeTouch();
    }
    function btn(c, b, Y) { var s = S.down === b && S.hover === b ? 'pressed' : S.hover === b ? 'mouseOver' : 'normal', a = b.art[s] || b.art.normal;
      if (smallB(b)) { var r = rect(b), cx = r.x + r.w / 2, cy = Y + r.y + r.h / 2; c.save(); c.translate(cx, cy); c.scale(2, 2); c.translate(-cx, -cy); draw(c, a, b.x, Y + b.y); c.restore(); } else draw(c, a, b.x, Y + b.y); }
    function chatLog(c) { var b = logBox(), L = G.chat, end = L.length - S.scroll, shown = L.slice(Math.max(0, end - b.rows), end), x0 = bandX();
      c.save(); c.fillStyle = BAND; c.fillRect(x0, b.top, BAND_W - x0, b.h); c.beginPath(); c.rect(x0, b.top, BAND_W - 15 - x0, b.h); c.clip();
      shown.forEach(function (l, i) { text(c, l.t, x0 + 3, b.line - (shown.length - 1 - i) * LINE_H, COLOR[l.cls] || '#fff'); });
      c.restore(); chatScroll(c); }
    // 原著聊天捲軸（Basic.img/VScr5，15 寬，在聊天底的最右邊）：展開時整條；收起時只有上下兩個鈕
    function sbox() { var b = logBox(); return S.chat === 3 ? { x: BAND_W - 15, y: b.top + 1, h: b.h - 2, track: true } : { x: BAND_W - 15, y: S.chat === 2 ? S.y - 21 : S.y + 6, h: 25, track: false }; }
    function maxScroll() { return Math.max(0, G.chat.length - logBox().rows); }
    function chatScroll(c) { var V = window.MW_UI5 && window.MW_UI5.vscr5; if (!V) return; var sb = sbox(), on = maxScroll() > 0, P = on ? V.on : V.off, hold = S.sHold;
      var prev = on ? (hold === -1 ? P.prev1 : P.prev0) : P.prev, next = on ? (hold === 1 ? P.next1 : P.next0) : P.next;
      if (!sb.track) { draw(c, prev, sb.x, sb.y); draw(c, next, sb.x, sb.y + 12); return; }
      draw(c, P.base, sb.x, sb.y + 13, 15, Math.max(0, sb.h - 26)); draw(c, prev, sb.x, sb.y); draw(c, next, sb.x, sb.y + sb.h - 13);
      if (on && sb.h >= 52) draw(c, P.thumb0, sb.x, thumbY(sb)); }
    function thumbY(sb) { var m = maxScroll(); return Math.round(sb.y + 13 + (sb.h - 26 - 25) * (m ? 1 - S.scroll / m : 1)); }
    function sHit(bx, py) { var sb = sbox(); if (bx < sb.x || bx >= sb.x + 15 || py < sb.y || py >= sb.y + sb.h) return null; if (!sb.track) return py < sb.y + 12 ? -1 : 1;
      if (py < sb.y + 13) return -1; if (py >= sb.y + sb.h - 13) return 1; var ty = thumbY(sb); return py >= ty && py < ty + 25 ? 'thumb' : py < ty ? -5 : 5; }
    function scrollBy(n) { S.scroll = Math.max(0, Math.min(maxScroll(), S.scroll - n)); }
    // 用原著快捷欄底圖拼出任意格數的面板：外框四角、四邊拉長，中間黑底，每一格貼原著按鍵圖
    function panel(c, cols, rows, gx, gy) { var b = A.base.quickSlot, W = 14 + cols * 32 + (cols - 1) * gx, H = 15 + rows * 32 + (rows - 1) * gy;
      part(c, b, 0, 0, 7, 8, 0, 0); part(c, b, 144, 0, 7, 8, W - 7, 0); part(c, b, 0, 73, 7, 7, 0, H - 7); part(c, b, 144, 73, 7, 7, W - 7, H - 7);
      part(c, b, 20, 0, 1, 8, 7, 0, W - 14, 8); part(c, b, 20, 73, 1, 7, 7, H - 7, W - 14, 7); part(c, b, 0, 20, 7, 1, 0, 8, 7, H - 15); part(c, b, 144, 20, 7, 1, W - 7, 8, 7, H - 15);
      c.fillStyle = '#111'; c.fillRect(7, 8, W - 14, H - 15); }
    function quick(c, q, sl, keys, P, K, cols, rows, gx, gy) { var base = A.base.quickSlot; sl = sl || [];
      c.save(); c.translate(q.x, q.y); c.scale(K, K); panel(c, cols, rows, gx, gy);
      P.forEach(function (o, i) { var x = o[0], y = o[1], s = sl[i], ic = drag && drag.arr === sl && drag.from === i && drag.on ? null : qIcon(s);
        part(c, base, 7, 8, 32, 32, x, y); if (P === L9 && i === 4) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x, y, 32, 32); return; }   // 5：中心，不能放東西
        if (s && HOLD[s.id] && isHeld(sl, i)) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, 32, 32); }
        if (ic) { c.drawImage(ic, x + Math.round((32 - ic.width) / 2), y + Math.round((32 - ic.height) / 2)); if (s.t !== 'skill' && MW.ITEMS[s.id] && MW.ITEMS[s.id].type !== 'act') count(c, String(itemCount(s.id)), x, y + 21); }
        var k = keys && A.qkey[keys[i]]; if (k) draw(c, k, x + 2, y + 2, k[3], k[4]); });
      c.restore(); }
    // 左方向鍵（使用者要求）：平常全透明，只留 5 號中心的微透明圓圈；手指按著時邊框慢慢淡入，放開慢慢淡出；1、3、7、9 沒放東西就一直全透明
    //   要放東西進來時（拖曳中、指定快捷欄）整組顯示出來
    S.padA = 0;
    function padDraw(c, dt) { var q = leftBox(), sl = G.me.quickL || [], WMc = MW.V83WIN && MW.V83WIN.WM && MW.V83WIN.WM.carry, show = !!(UI.st.assign || (WMc && WMc.moved) || (idrag && idrag.on) || (drag && drag.on) || UI.st.win === 'slots'),
        tgt = show || Object.keys(pad).length ? 1 : 0; S.padA = tgt > S.padA ? Math.min(1, S.padA + dt / 0.15) : Math.max(0, S.padA - dt / 0.35);
      var base = A.base.quickSlot; c.save(); c.translate(q.x, q.y); c.scale(LK, LK);
      L9.forEach(function (o, i) { var x = o[0], y = o[1], s0 = sl[i];
        if (i === 4) { c.globalAlpha = 1; c.beginPath(); c.arc(x + 16, y + 16, 13, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.42)'; c.stroke(); return; }
        if (!s0 && !show) return; var a = S.padA; if (a <= 0.01) return;
        c.globalAlpha = a * 0.45; part(c, base, 7, 8, 32, 32, x, y);
        if (s0 && HOLD[s0.id] && isHeld(sl, i)) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x, y, 32, 32); }
        var ic = drag && drag.arr === sl && drag.from === i && drag.on ? null : qIcon(s0); c.globalAlpha = a * 0.6;
        if (ic) { c.drawImage(ic, x + Math.round((32 - ic.width) / 2), y + Math.round((32 - ic.height) / 2)); if (s0.t !== 'skill' && MW.ITEMS[s0.id] && MW.ITEMS[s0.id].type !== 'act') count(c, String(itemCount(s0.id)), x, y + 21); } });
      c.restore(); }
    // 右快捷欄三頁（使用者要求）：左右滑動換頁；每頁 8 格，me.quick＝目前這一頁
    function pages() { var me = G.me; if (!me.qpages || me.qpages.length !== 3) { me.qpages = [me.quick || [], [null, null, null, null, null, null, null, null], [null, null, null, null, null, null, null, null]]; me.qpage = 0; }
      me.qpage = Math.max(0, Math.min(2, me.qpage | 0)); if (me.quick) me.qpages[me.qpage] = me.quick; else me.quick = me.qpages[me.qpage]; }
    function turnPage(d) { var me = G.me; pages(); me.qpage = (me.qpage + d + 3) % 3; me.quick = me.qpages[me.qpage]; UI.slotDirty = 1; G.snd('click'); G.save && G.save(); }
    function pageDots(c, q) { var n = G.me.qpage | 0; for (var i = 0; i < 3; i++) { c.fillStyle = i === n ? 'rgba(255,255,255,.95)' : 'rgba(150,150,150,.8)'; c.fillRect(Math.round(q.x + q.w / 2 + (i - 1) * 11 - 3), Math.round(q.y + 3), 6, 6); } }
    var rsw = {};   // 在右快捷欄上按下的手指：快速左右滑＝換頁
    // 等級、職業、名字（原著狀態列左段）：原著位置，HP／MP／EXP 量表的左邊
    function namePanel(c, me) { var x = S.ox - NAME_W, y = S.y + 36; part(c, A.base.backgrnd, 0, 0, NAME_W, BAR_H, x, S.y); part(c, A.base.backgrnd2, 0, 36, 209, 35, x, y);
      var lv = String(me.lv), lx = x + (me.lv < 10 ? 50 : me.lv < 100 ? 44 : 38); for (var i = 0; i < lv.length; i++) { var d = A.levelNo[lv[i]]; draw(c, d, lx, y + 11, d[3], d[4]); lx += 11; }
      text(c, G.job().n, x + 87, y + 3); text(c, me.name, x + 87, y + 17); }
    // 原著倒數計時器（Map.wz Obj/etc.img timer＋clock/fontTime）：畫面最上面、表情列右邊（使用者要求的固定位置）；一小時以上顯示時、分。組隊任務設定 MW.V83BAR.clockEnd（圖在 mw-ms-kpq.js）
    function clockDraw(c) { var end = MW.V83BAR && MW.V83BAR.clockEnd, K = window.MW_KPQ && window.MW_KPQ.clock; if (!end || !K) return;
      var left = Math.max(0, Math.ceil((end - Date.now()) / 1000)), hr = left >= 3600, bg = hr ? K.bgh : K.bg, e = S.emo ? emoBox() : emoBt(), bx = Math.round(e.x + e.w + 2), by = 0;   // 使用者要求：固定在最上面、表情列右邊
      draw(c, bg, bx, by, bg[3], bg[4]); function two(n) { return (n < 10 ? '0' : '') + n; } function put(ch, x) { var d = K.d[ch]; if (d) draw(c, d, bx + x, by + 11, d[3], d[4]); return d ? d[3] : 0; }
      if (hr) { var h = two(Math.min(99, Math.floor(left / 3600))), m = two(Math.floor(left / 60) % 60); put(h[0], 98); put(h[1], 124); put(m[0], 176); put(m[1], 202); }
      else { var mm = two(Math.floor(left / 60)), ss = two(left % 60), x = 105; [mm[0], mm[1], 'comma', ss[0], ss[1]].forEach(function (ch) { x += put(ch, x); }); } }
    function emoRow(c) { var b = emoBt(), n = S.emo ? A.bt.QuickSlotD : A.bt.QuickSlot, a = (S.hover === 'emo' ? n.mouseOver : null) || n.normal; draw(c, a, b.x, b.y, a[3], a[4]);
      if (!S.emo) return; var e = emoBox(), base = A.base.quickSlot; c.save(); c.translate(e.x, e.y); c.scale(EK, EK);
      part(c, base, 0, 0, 147, 41, 0, 0); part(c, base, 7, 0, 144, 41, 147, 0); part(c, base, 0, 74, 147, 6, 0, 41); part(c, base, 7, 74, 144, 6, 147, 41);
      for (var i = 0; i < 7; i++) { var ic = A.kicon[String(100 + i)]; if (ic) draw(c, ic, ROW8[i], 8, ic[3], ic[4]); var k = A.qkey[EKEY[i]]; if (k) draw(c, k, ROW8[i] + 2, 10, k[3], k[4]); }
      c.restore(); }
    // ---------- 輸入列、手機按鍵位置 ----------
    function placeInput() { var ci = $('chatin'); if (!ci) return; var vis = ci.style.display !== 'none' && ci.style.display !== '';
      if (vis && S.chat === 1) setChat(2); if (!vis && S.chat === 2) setChat(1);
      var k = R.scale * S.U / R.dpr, mob = vis && TOUCH; ci.classList.toggle('mob', mob);
      if (mob) { var vv = window.visualViewport; ci.style.top = ((vv ? vv.offsetTop : 0) + 6) + 'px'; ci.style.left = '8px'; ci.style.bottom = 'auto'; ci.style.width = ''; ci.style.height = ''; }   // 手機：輸入列放在畫面最上方，不會被鍵盤蓋住
      else { ci.style.left = (S.ox + CHAT.x) * k + 'px'; ci.style.top = (S.y + CHAT.y) * k + 'px'; ci.style.bottom = 'auto'; ci.style.width = CHAT.w * k + 'px'; ci.style.height = CHAT.h * k + 'px'; }
      var inp = $('chatbox'); if (inp) { if (!mob) inp.style.fontSize = Math.max(11, 12 * k) + 'px'; inp.placeholder = mob ? '輸入訊息，按「前往」送出' : ''; } }
    function placeTouch() { }
    var TOUCH = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /[?&]touch=1/.test(location.search);
    // ---------- 按住快捷欄（可以同時按好幾格：例如按住方向鍵再按跳躍、攻擊） ----------
    var holds = {};
    function isHeld(arr, i) { for (var k in holds) if (holds[k].arr === arr && holds[k].i === i) return true; return false; }
    function pressSlot(pid, ref) { var sl = ref.arr[ref.i]; if (!sl) return; holds[pid] = { arr: ref.arr, i: ref.i, sl: sl, t0: Date.now() };
      if (sl.id === 'act:upjump') { var k = upOrJump(); holds[pid].k = k; G.touch[k] = true; return; }   // 上／跳躍：在繩子、傳送點旁邊＝上，其他＝跳躍
      if (HOLD[sl.id]) G.touch[HOLD[sl.id]] = true; else if (sl.t !== 'skill') { if (ref.arr === G.me.quick) holds[pid].pend = 1; else UI.useItemId(sl.id); } }   /* 右快捷欄的道具：放開時才用（滑動換頁、長按拖曳都不會用到） */
    function hk(h) { return h.k || HOLD[h.sl.id]; }
    function upOrJump() { var P = G.pl; if (P.rope) return 'u';
      var nearP = ((G.map && G.map.portals) || []).some(function (p) { return MW.PORTAL ? MW.PORTAL.near(p, P) : Math.abs(p.x - P.x) < 34 && Math.abs(p.y - P.y) < 40; });
      var nearR = (G.ropes || []).some(function (r) { return Math.abs(P.x - r.x) < 16 && P.y > r.y0 + 4 && P.y <= r.y1 + 20; }); return nearP || nearR ? 'u' : 'j'; }
    function releaseSlot(pid) { var h = holds[pid]; if (!h) return; delete holds[pid];
      if (!h.cancel && h.arr === G.me.quick && Date.now() - h.t0 < 250) { if (h.pend) UI.useItemId(h.sl.id); else if (h.sl.t === 'skill' && !h.cast && !G.pl.dead && !G.pl.act) G.useSkill(h.sl.id); }   /* 原著：上一招的動作還沒做完，快速連點不會再出招（以前會打斷重來、特效疊在一起） */   // 點一下：用道具／放技能；長按 0.25 秒以上不用
      var k = hk(h); if (!k) return;
      var still = Object.keys(holds).some(function (p) { return hk(holds[p]) === k; }); if (!still) setTimeout(function () { if (!Object.keys(holds).some(function (p) { return hk(holds[p]) === k; })) G.touch[k] = false; }, Math.max(0, 80 - (Date.now() - h.t0))); }   // 至少按住幾個畫面，快速點一下也有效
    function dropHolds() { holds = {}; pad = {}; Object.keys(HOLD).forEach(function (k) { G.touch[HOLD[k]] = false; }); }
    var pad = {};   // 正在按方向鍵的手指：{ pointerId: 目前那一格 }   // 全部當作放開
    window.addEventListener('blur', dropHolds); document.addEventListener('visibilitychange', function () { if (document.hidden) dropHolds(); });
    function holdTick() { Object.keys(holds).forEach(function (p) { var h = holds[p]; if (h.sl.t === 'skill' && !G.pl.act && !G.pl.dead) { if (h.arr === G.me.quick && (h.cancel || Date.now() - h.t0 < 120)) return; h.cast = 1; G.useSkill(h.sl.id); } }); }   /* 右快捷欄的技能：按住 0.12 秒、手指沒滑動才開始連續施放 */
    function openInput() { var ci = $('chatin'); ci.style.display = 'flex'; if (S.chat === 1) setChat(2); $('chatbox').focus(); }
    // ---------- 點擊、拖曳 ----------
    function toUI(e) { var k = R.dpr / (R.scale * S.U); return { x: e.clientX * k, y: e.clientY * k }; }
    function region(p) { var e = emoBt(); if (p.x >= e.x && p.x < e.x + e.w && p.y >= e.y && p.y < e.y + e.h) return 'emobt';
      var ea = emoAt(p.x, p.y); if (ea >= 0) return 'emo'; if (ea === -2) return 'emopanel';
      var bx = p.x - S.ox, by = p.y - S.y;
      if (S.menu && bx >= S.menu.x && bx < S.menu.x + A.menu[S.menu.name].bg[3] && p.y >= S.y + S.menu.y && p.y < S.y) return 'bar';
      var sa = slotRef(p.x, p.y); if (typeof sa === 'object') return 'slot'; if (sa === -2) return 'quickpanel';
      if (sHit(bx, p.y) != null) return 'cscroll';
      if (by >= 0 && bx >= (by < 30 ? -NAME_W : 0) && bx < S.bw) return 'bar';
      if (S.chat === 3) { var b = logBox(); if (bx >= bandX() && bx < BAND_W && p.y >= b.top - 6 && p.y < S.y) return Math.abs(p.y - b.top) <= 6 ? 'edge' : 'log'; }
      return null; }
    var drag = null, idrag = null;
    window.addEventListener('pointerdown', function (e) { if (e.isPrimary && e.pointerType !== 'mouse') dropHolds();   /* 第一根手指按下＝畫面上沒有別的手指：之前沒收到放開的按鍵一律放開（避免一直往左走） */
      if (e.target !== R.cv || (MW.V83WIN && MW.V83WIN.hit(e))) return; /* 視窗蓋在上面時讓視窗先處理 */ var p = toUI(e), r = region(p); if (!r) { if (S.menu) S.menu = null; return; }
      e.stopImmediatePropagation(); e.preventDefault(); var bx = p.x - S.ox, by = p.y - S.y;
      if (r === 'emobt') { S.emo = S.emo ? 0 : 1; ls('mw_emo', S.emo); G.snd('click'); return; }
      if (r === 'emo') { G.setExpr(MW.AV.EXPR_KEYS[emoAt(p.x, p.y)]); return; }
      var lb = leftBox(); if (!UI.st.assign && p.x >= lb.x && p.x < lb.x + lb.w && p.y >= lb.y && p.y < lb.y + lb.h) { var c0 = padCell(p.x, p.y); pad[e.pointerId] = c0; if (c0 !== 4 && G.me.quickL[c0]) pressSlot(e.pointerId, { k: 'L', arr: G.me.quickL, i: c0 }); return; }   // 方向鍵（含格子之間、中心 5）
      if (r === 'quickpanel' || (r === 'slot' && slotRef(p.x, p.y).k === 'R')) rsw[e.pointerId] = { x: e.clientX, y: e.clientY, t: Date.now() };
      if (r === 'slot') { var ref = slotRef(p.x, p.y); if (UI.st.assign) { ref.arr[ref.i] = UI.st.assign; UI.st.assign = null; UI.slotDirty = 1; G.snd('click'); if (UI.st.win === 'slots') UI.render(); return; }
        if (ref.k === 'L') { pad[e.pointerId] = ref.i; pressSlot(e.pointerId, ref); return; }   // 方向鍵：手指按著可以滑到別格，放開就回到中心
        pressSlot(e.pointerId, ref); if (ref.arr[ref.i] && !HOLD[ref.arr[ref.i].id] && !drag) drag = { pid: e.pointerId, arr: ref.arr, from: ref.i, x: e.clientX, y: e.clientY, on: 0, sl: ref.arr[ref.i], t0: Date.now() }; return; }
      if (r === 'edge') { drag = { edge: 1, y: p.y, h: S.chatH }; return; }
      if (r === 'log') { drag = { log: 1, y: p.y, s: S.scroll }; return; }
      if (r === 'cscroll') { var hs = sHit(p.x - S.ox, p.y); if (hs === 'thumb') { drag = { thumb: 1, y: p.y, s: S.scroll }; return; } scrollBy(hs); if (hs === -1 || hs === 1) { S.sHold = hs; var t0 = setTimeout(function rep() { if (S.sHold !== hs) return; scrollBy(hs); S.sTimer = setTimeout(rep, 80); }, 400); S.sTimer = t0; } G.snd('click'); return; }
      if (r === 'bar') { var b = hitBtn(bx, by); S.down = b; S.hover = b; if (!b && by >= 7 && by < 29 && bx < S.sw - 32) openInput(); } }, true);
    window.addEventListener('pointermove', function (e) {
      var sw = rsw[e.pointerId]; if (sw) { var sdx = e.clientX - sw.x, sdy = e.clientY - sw.y, hq = holds[e.pointerId]; if (hq && !HOLD[hq.sl.id] && Math.hypot(sdx, sdy) > 12) hq.cancel = 1; if (Math.abs(sdx) > 40 && Math.abs(sdx) > Math.abs(sdy) * 1.5) { delete rsw[e.pointerId];
          if (Date.now() - sw.t < 450 && !(drag && drag.on)) { if (holds[e.pointerId]) holds[e.pointerId].cancel = 1; releaseSlot(e.pointerId); if (drag && drag.pid === e.pointerId) drag = null; turnPage(sdx < 0 ? 1 : -1); return; } } }
      if (pad[e.pointerId] != null) { var pq = toUI(e), ci = padCell(pq.x, pq.y); if (ci !== pad[e.pointerId]) { releaseSlot(e.pointerId); pad[e.pointerId] = ci; if (ci !== 4 && G.me.quickL[ci]) pressSlot(e.pointerId, { k: 'L', arr: G.me.quickL, i: ci }); } e.stopImmediatePropagation(); return; }
      var hh = holds[e.pointerId]; if (hh && HOLD[hh.sl.id]) { var rf = slotRef.apply(null, (function (q) { return [q.x, q.y]; })(toUI(e)));   // 手指在方向鍵之間滑動：換成滑到的那一格
        if (typeof rf === 'object' && rf.arr[rf.i] && HOLD[rf.arr[rf.i].id] && (rf.arr !== hh.arr || rf.i !== hh.i)) { releaseSlot(e.pointerId); pressSlot(e.pointerId, rf); } }
      if (drag && drag.edge) { var p = toUI(e); S.chatH = Math.max(26, Math.min(S.y - 40, drag.h + drag.y - p.y)); return; }
      if (drag && drag.thumb) { var p3 = toUI(e), sb3 = sbox(), m3 = maxScroll(); S.scroll = Math.max(0, Math.min(m3, Math.round(drag.s - (p3.y - drag.y) / Math.max(1, sb3.h - 51) * m3))); return; }
      if (drag && drag.log) { var p2 = toUI(e), n = Math.round((p2.y - drag.y) / LINE_H); S.scroll = Math.max(0, Math.min(G.chat.length - logBox().rows, drag.s + n)); return; }
      if (drag && drag.from != null && e.pointerId === drag.pid) { if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 24 && !HOLD[drag.sl.id] && (drag.arr !== G.me.quick || Date.now() - drag.t0 >= 250 || Math.abs(e.clientY - drag.y) > Math.abs(e.clientX - drag.x))) {   /* 右快捷欄：快速左右滑是換頁，按住一下再拖才是搬圖示 */ drag.on = 1; if (holds[drag.pid]) holds[drag.pid].cancel = 1; releaseSlot(drag.pid); drag.g = ghost(qIcon(drag.sl)); }
        if (drag.g) { drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px'; } return; }
      if (e.target !== R.cv) { if (!S.down) S.hover = null; return; } var q = toUI(e), r = region(q), b = r === 'bar' ? hitBtn(q.x - S.ox, q.y - S.y) : null; S.hover = r === 'emobt' ? 'emo' : b; R.cv.style.cursor = curs(b || r === 'emobt' || r === 'emo' || r === 'slot' ? 1 : 0); }, true);
    window.addEventListener('pointerup', function (e) {
      releaseSlot(e.pointerId); delete pad[e.pointerId]; delete rsw[e.pointerId]; S.sHold = 0; clearTimeout(S.sTimer);
      if (drag && (drag.pid == null || drag.pid === e.pointerId)) { var d = drag; drag = null; if (d.edge) { ls('mw_chath', Math.round(S.chatH)); return; } if (d.log || d.thumb) return;
        if (d.from != null && d.on) { if (d.g) d.g.remove(); var p = toUI(e), to = slotRef(p.x, p.y); if (typeof to === 'object') { var t = to.arr[to.i]; to.arr[to.i] = d.arr[d.from]; d.arr[d.from] = t; } else if (to === -1) d.arr[d.from] = null; UI.slotDirty = 1; G.snd('click'); } return; }
      var b = S.down; S.down = null; if (!b) return; var q = toUI(e); if (hitBtn(q.x - S.ox, q.y - S.y) === b) { G.snd('click'); b.fn(); } if (e.pointerType !== 'mouse') S.hover = null; }, true);
    window.addEventListener('pointercancel', function (e) { releaseSlot(e.pointerId); delete pad[e.pointerId]; delete rsw[e.pointerId]; if (drag && drag.g) drag.g.remove(); drag = null; S.down = null; }, true);
    R.cv.addEventListener('wheel', function (e) { var p = toUI(e); if (S.chat !== 3 || region(p) !== 'log') return; e.preventDefault(); S.scroll = Math.max(0, Math.min(G.chat.length - logBox().rows, S.scroll + (e.deltaY < 0 ? 1 : -1))); }, { passive: false });
    function ghost(img) { var g = document.createElement('img'); g.className = 'qghost'; if (img) g.src = img.src; document.body.appendChild(g); return g; }
    // 從背包把消耗、裝飾道具拖到快捷欄（原著）
    document.addEventListener('pointerdown', function (e) { var c = e.target.closest && e.target.closest('#winhost .mscell[data-i],#winhost2 .mscell[data-i]'); if (!c) return; var tab = UI.st.tab; if (tab !== 'use' && tab !== 'setup') return;
      var it = (G.me.inv[tab] || [])[+c.getAttribute('data-i')], D = it && MW.ITEMS[it.id]; if (!D || D.scroll) return; idrag = { id: it.id, x: e.clientX, y: e.clientY, on: 0 }; });
    document.addEventListener('pointermove', function (e) { if (!idrag) return; if (!idrag.on && Math.hypot(e.clientX - idrag.x, e.clientY - idrag.y) > 12) { idrag.on = 1; var g = document.createElement('img'); g.className = 'qghost'; g.src = MW.ICON.url(idrag.id); document.body.appendChild(g); idrag.g = g; }
      if (idrag.g) { idrag.g.style.left = e.clientX + 'px'; idrag.g.style.top = e.clientY + 'px'; } });
    document.addEventListener('pointerup', function (e) { if (!idrag) return; var d = idrag; idrag = null; if (!d.on) return; if (d.g) d.g.remove(); var p = toUI(e), to = slotRef(p.x, p.y);
      if (typeof to === 'object') { to.arr[to.i] = { t: 'item', id: d.id }; UI.slotDirty = 1; G.snd('click'); UI.suppressClick = Date.now(); } });
    // 快捷欄放撿東西、坐下、椅子
    var u0 = UI.useItemId; UI.useItemId = function (id) { var P = G.pl;
      if (id === 'act:pick') { G.pickup(); return true; }
      if (id === 'act:atk') { if (!P.act) G.attack(null); return true; } if (HOLD[id]) return true;   // 鍵盤快捷鍵按到方向、跳躍：用原本的方向鍵、跳躍鍵
      if (id === 'act:sit') { if (P.sit) { P.sit = false; P.chair = null; } else if (P.seg && !P.rope && !P.dead && !P.act) { P.sit = true; P.vx = 0; } return true; }
      var D = MW.ITEMS[id]; if (D && D.chair && MW.CHAIR) { var it = (G.me.inv.setup || []).filter(function (x) { return x.id === id; })[0]; if (it) MW.CHAIR.use(it); return true; }
      return u0.apply(this, arguments); };
    // 按鍵設定視窗（目前用本遊戲的快捷欄設定）多一列：方向、跳躍、攻擊、撿東西、坐下（按了之後點左右任一組快捷欄的格子）
    new MutationObserver(function () { if (UI.st.win !== 'slots') return; var w = $('winhost'), wb = w && w.querySelector('.wb'); if (!wb || wb.querySelector('.v83act')) return;
      var d = document.createElement('div'); d.className = 'v83act'; d.style.cssText = 'margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center';
      d.innerHTML = Object.keys(ACTS).map(function (k) { return '<button class="btn g" data-a="toSlot" data-t="act" data-id="' + k + '"><img src="' + MW.ICON.u[k] + '" style="width:24px;height:24px;vertical-align:middle"> ' + ACTS[k][0] + '</button>'; }).join(''); wb.appendChild(d); }).observe($('winhost'), { childList: true, subtree: true });
    // 原著滑鼠游標（Basic.img/Cursor）
    var CUR = {}; function curs(i) { var f = A.cursor[i] && A.cursor[i][0]; if (!f) return 'auto'; return CUR[i] || (CUR[i] = 'url(' + f[0] + ') ' + f[1] + ' ' + f[2] + ', auto'); }
    var cs = document.createElement('style'); cs.textContent = 'html,body,#ui,#ui *{cursor:' + curs(0) + '}'; document.head.appendChild(cs);
    // 開發者視窗：原著用聊天指令，這裡輸入 /gm（有開啟開發者模式時）
    var box = $('chatbox');
    // 手機鍵盤的「前往／送出」：有些鍵盤送出的 Enter 沒有 code，舊的送出判斷收不到；中文選字中（isComposing）不送
    if (box) box.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.keyCode === 13) && e.code !== 'Enter' && !e.isComposing) { e.preventDefault(); var b2 = document.createElement('button'); b2.setAttribute('data-a', 'chatSend'); $('winhost').appendChild(b2); b2.click(); b2.remove(); } });
    if (box) box.addEventListener('keydown', function (e) { if (e.code === 'Enter' && box.value.trim() === '/gm') { e.stopImmediatePropagation(); box.value = ''; $('chatin').style.display = 'none'; box.blur(); if (ls('mw_gm') === '1') UI.open('gm'); } }, true);
    MW.V83BAR = { hitUI: function (e) { return !!region(toUI(e)); }, S: S, layout: layout, quickBox: quickBox, leftBox: leftBox, emoBox: emoBox, slotAt: slotAt, slotRef: slotRef, toUI: toUI };
  }
})();
