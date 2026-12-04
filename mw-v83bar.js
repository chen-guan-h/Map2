// ==========================================================================
// 原著 v83 狀態列（UI.wz StatusBar.img）：畫在遊戲畫面最下方 71 像素，跟遊戲同一個像素比例
//   等級（Basic.img/LevelNo）、職業、名字、HP／MP／EXP 量表（gauge/bar＋灰色未滿部分＋刻度）、數字（StatusBar.img/number）
//   聊天：縮小時最新一行在白色長條裡；Enter 打開輸入列；「＋」展開聊天紀錄（半透明黑底）
//   按鈕：購物商城、拍賣、選單（GameMenu）、捷徑（ShortCut）、裝備／背包／能力／技能／按鍵設定、快捷欄
//   位置：原著客戶端寫死在程式裡；這裡的座標參考 Voyage Client（MIT，v83 網頁客戶端）從原著圖量出的數字
//   素材：mw-ms-ui3.js（build_ui3.py 從 UI.wz 產生）
// ==========================================================================
(function () {
  var MW = window.MW, A = window.MW_UI3; if (!A) return;
  var BAR_W = 800, BAR_H = 71, QUICK_W = 151, QUICK_X = 153;
  var GAUGE = { x: 216, y: 37 }, FILLS = { hp: { x: 2, w: 105 }, mp: { x: 110, w: 105 }, exp: { x: 223, w: 115 } }, FILL_Y = 15, FILL_H = 14;
  var CHAT = { x: 84, y: 9, w: 430, h: 18 }, LINE_H = 13, CHAT_H = 70, BAND_W = 566, BAND = 'rgba(0,0,0,0.54)';
  var NOTICE = { x: 571, y: 7 }, MEMO = { x: 596, y: 11 }, TABS_X = 614;
  var QUICK_ICONS = [[7, 8], [42, 8], [77, 8], [112, 8], [7, 41], [42, 41], [77, 41], [112, 41]];
  var QKEY = [30, 31, 32, 33, 16, 17, 19, 20];   // 本遊戲的快捷鍵 A S D F Q W R T（原著按鍵字圖用掃描碼）
  var COLOR = { chat: '#FFFFFF', sys: '#FFFF00', exp: '#FFF080' };
  var FONT = '12px "PMingLiU","MingLiU","Noto Sans TC","Microsoft JhengHei",Arial,sans-serif';
  var IM = {};
  function im(a) { if (!a) return null; var i = IM[a[0]]; if (!i) { i = IM[a[0]] = new Image(); i.src = a[0]; } return i.complete && i.naturalWidth ? i : null; }
  function draw(c, a, x, y, w, h) { var i = im(a); if (!i) return; if (w != null) c.drawImage(i, x, y, w, h); else c.drawImage(i, x - a[1], y - a[2]); }
  function text(c, s, x, y, col) { c.font = FONT; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = col || '#fff'; c.fillText(s, x, y); }
  function seqFrame(s, ms) { var tot = 0; s.forEach(function (f) { tot += f[5]; }); var t = ms % tot; for (var i = 0; i < s.length; i++) { if (t < s[i][5]) return s[i]; t -= s[i][5]; } return s[0]; }
  // 先把圖載起來
  (function pre(o) { if (Array.isArray(o)) { if (typeof o[0] === 'string') im(o); else o.forEach(pre); } else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { pre(o[k]); }); })(A);

  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !R.draw || !UI || !UI.open || !document.getElementById('hud') || !G.me) return; clearInterval(hook); start(G, R, UI); }, 50);

  function start(G, R, UI) {
    var NET = MW.NET, $ = function (id) { return document.getElementById(id); };
    // ---------- 拿掉原創的狀態列、右上選單、左上地圖名稱、聊天紀錄（改成原著狀態列） ----------
    var st = document.createElement('style');
    st.textContent = '#hud,#menu,#mapinfo,#netinfo,#chatlog,#saved{display:none !important}' +
      '#chatin{position:fixed !important;display:none;padding:0 !important;margin:0 !important;gap:0 !important;background:none !important;border:none !important;width:auto !important;z-index:3}' +
      '#chatin button{display:none !important}#chatin input{width:100% !important;height:100% !important;padding:0 2px !important;border:none !important;border-radius:0 !important;background:#fff !important;color:#000 !important;font:' + FONT + ' !important;outline:none}';
    document.head.appendChild(st);
    var S = { y: 0, ox: 0, side: false, chat: 1, quick: 1, menu: null, hover: null, down: null, gray: {}, slides: {}, clock: 0, blink: {}, lv: G.me.lv };
    try { var q0 = localStorage.getItem('mw_quick'); if (q0 === '0') S.quick = 0; var c0 = localStorage.getItem('mw_chatst'); if (c0 === '3') S.chat = 3; } catch (e) { }
    // ---------- 按鈕 ----------
    function B(art, x, y, fn) { return { art: art, x: x, y: y, fn: fn }; }
    function notYet() { G.sys('目前還沒有開放這個功能。'); }
    function open(w) { if (UI.st.win === w) UI.close(); else UI.open(w); }
    var big = [B(A.bt.BtShop, 577, 36, function () { if (MW.CASH && MW.CASH.open) { if (UI.st.win === 'cash') UI.close(); else MW.CASH.open(); } else notYet(); }),
      B(A.bt.BtNPT, 631, 36, notYet),
      B(A.bt.BtMenu, 685, 36, function () { menu('GameMenu', 685); }),
      B(A.bt.BtShort, 739, 36, function () { menu('ShortCut', 739); })];
    var tabs = [B(A.bt.EquipKey, TABS_X, 6, function () { S.blink[0] = 0; open('eq'); }), B(A.bt.InvenKey, TABS_X + 30, 6, function () { S.blink[1] = 0; open('inv'); }),
      B(A.bt.StatKey, TABS_X + 60, 6, function () { S.blink[2] = 0; open('stat'); }), B(A.bt.SkillKey, TABS_X + 90, 6, function () { S.blink[3] = 0; open('skill'); }),
      B(A.bt.KeySet, TABS_X + 120, 6, function () { open('slots'); })];
    var quickBt = B(A.bt.QuickSlot, TABS_X + 150, 6, function () { setQuick(1); }), quickBtD = B(A.bt.QuickSlotD, TABS_X + 150, 6, function () { setQuick(0); });
    var claim = B(A.bt.BtClaim, NOTICE.x, NOTICE.y, notYet);
    var maxBt = B(A.btMax, 536, 12, function () { setChat(3); }), minBt = B(A.btMin, 536, 12, function () { setChat(1); });
    var MENU = { GameMenu: ['BtChannel', 'BtGameOpt', 'BtSysOpt', 'BtQuit'], ShortCut: ['BtItem', 'BtEquip', 'BtStat', 'BtSkill', 'BtComm', 'BtQuest', 'BtMobbook', 'BtMessenger'] };
    var ACT = { BtChannel: function () { open('who'); }, BtGameOpt: function () { open('set'); }, BtSysOpt: function () { open('set'); },
      BtQuit: function () { G.save(); location.reload(); },
      BtItem: function () { open('inv'); }, BtEquip: function () { open('eq'); }, BtStat: function () { open('stat'); }, BtSkill: function () { open('skill'); },
      BtComm: function () { open('party'); }, BtQuest: function () { open('quest'); }, BtMobbook: notYet, BtMessenger: notYet };
    function menu(name, bx) { if (S.menu && S.menu.name === name) { S.menu = null; return; } var M = A.menu[name], bg = M.bg, x = Math.round(bx + 27 - bg[3] / 2), y = 36 - bg[4];
      S.menu = { name: name, x: x, y: y, bt: MENU[name].map(function (k, i) { return B(M.bt[k], x + 6, y + 24 + i * 26, function () { S.menu = null; ACT[k](); }); }) }; G.snd('click'); }
    function setQuick(v) { S.quick = v; try { localStorage.setItem('mw_quick', String(v)); } catch (e) { } }
    function setChat(v) { S.chat = v; if (v !== 2) try { localStorage.setItem('mw_chatst', String(v)); } catch (e) { } }
    function buttons() { var L = big.concat(tabs, [S.quick ? quickBtD : quickBt, claim, S.chat === 3 ? minBt : maxBt]); if (S.menu) L = L.concat(S.menu.bt); return L; }
    function btnRect(b) { var n = b.art.normal; return { x: b.x - n[1], y: b.y - n[2], w: n[3], h: n[4] }; }
    function hitBtn(x, y) { var L = buttons(); for (var i = L.length - 1; i >= 0; i--) { var r = btnRect(L[i]); if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return L[i]; } return null; }
    // ---------- 版面 ----------
    function layout() { S.y = Math.ceil(R.vh) - BAR_H; S.side = R.vw >= BAR_W + 2 * QUICK_X - QUICK_W; var mid = (R.vw - BAR_W) / 2; S.ox = Math.floor(S.side ? Math.min(mid, R.vw - BAR_W - 2 * QUICK_X + QUICK_W) : mid); }
    function quickPos() { return S.side ? { x: BAR_W + QUICK_X - QUICK_W, y: S.y + BAR_H - 80 } : { x: BAR_W - QUICK_X, y: S.y - 80 }; }
    function logBox() { if (S.chat === 3) return { top: S.y + 2 - CHAT_H, h: CHAT_H, line: S.y + 2 - LINE_H, rows: Math.floor(CHAT_H / LINE_H) }; if (S.chat === 2) return { top: S.y - 21, h: 24, line: S.y - 15, rows: 1 }; return { top: S.y + 6, h: 24, line: S.y + 12, rows: 1 }; }
    // ---------- 量表：HP／MP 灰色部分 0.7 秒滑到新的位置 ----------
    function slide(k, to) { var s = S.slides[k], at = function (o) { return o.from + (o.to - o.from) * Math.min(1, (S.clock - o.t0) / 700); };
      if (!s) s = S.slides[k] = { from: to, to: to, t0: S.clock }; else if (s.to !== to) s = S.slides[k] = { from: Math.trunc(at(s)), to: to, t0: S.clock }; return Math.trunc(at(s)); }
    function num(c, s, x, y) { var N = A.number; for (var i = 0; i < s.length; i++) { var ch = s[i];
      if (ch === '.') { c.fillStyle = '#fff'; c.fillRect(x, y + 6, 1, 1); x += 2; continue; }
      var g = N[ch === '[' ? 'Lbracket' : ch === ']' ? 'Rbracket' : ch === '/' ? 'slash' : ch === '%' ? 'percent' : ch]; if (g) draw(c, g, x, ch === '[' || ch === ']' ? y - 1 : y, g[3], g[4]); x += (g ? g[3] : 5) + 1; } }
    // ---------- 快捷欄圖示 ----------
    var QI = {};
    function qIcon(sl) { if (!sl) return null; var u = sl.t === 'skill' ? (MW.ICON.skill && MW.ICON.skill(sl.id)) : (MW.ICON.url && MW.ICON.url(sl.id)); if (!u) return null; var i = QI[u]; if (!i) { i = QI[u] = new Image(); i.src = u; } return i.complete && i.naturalWidth ? i : null; }
    function itemCount(id) { var n = 0, me = G.me; Object.keys(me.inv).forEach(function (t) { (me.inv[t] || []).forEach(function (x) { if (x.id === id) n += x.q || 1; }); }); return n; }
    // ---------- 畫 ----------
    var d0 = R.draw;
    R.draw = function (dt) { d0.apply(this, arguments); try { paint(dt || 0); } catch (e) { console.error(e); } };
    function paint(dt) {
      var me = G.me; if (!me || !G.map) return; S.clock += dt * 1000; layout();
      if (me.lv > S.lv && me.lv < 11) S.blink[2] = S.clock || 1; S.lv = me.lv;   // 原著：10 等以下升級時「能力」鍵會閃
      var c = R.cx, Y = S.y; c.save(); c.setTransform(R.scale, 0, 0, R.scale, 0, 0); c.imageSmoothingEnabled = false; c.translate(S.ox, 0);
      if (S.chat !== 1) chatLog(c);
      draw(c, A.base.backgrnd, 0, Y); draw(c, A.base.backgrnd2, 0, Y);
      if (S.chat === 1) chatLog(c); else { draw(c, A.base.chatTarget, 1, Y + 8); text(c, '全體', 5, Y + 11); }
      draw(c, A.base.box, NOTICE.x, Y + NOTICE.y); draw(c, A.base.iconMemo, MEMO.x, Y + MEMO.y);
      // 等級、職業、名字
      var lv = String(me.lv), lx = me.lv < 10 ? 50 : me.lv < 100 ? 44 : 38; for (var i = 0; i < lv.length; i++) { draw(c, A.levelNo[lv[i]], lx, Y + 47, A.levelNo[lv[i]][3], A.levelNo[lv[i]][4]); lx += 11; }
      text(c, G.job().n, 87, Y + 39); text(c, me.name, 87, Y + 53);
      // 量表
      var gx = GAUGE.x, gy = Y + GAUGE.y, hm = G.hpMax(), mm = G.mpMax(), need = MW.expNeed(me.lv) || 1;
      draw(c, A.gauge.bar, gx, gy);
      var gw = { hp: slide('hp', FILLS.hp.w - Math.floor(FILLS.hp.w * Math.max(0, me.hp) / Math.max(1, hm))), mp: slide('mp', FILLS.mp.w - Math.floor(FILLS.mp.w * Math.max(0, me.mp) / Math.max(1, mm))),
        exp: FILLS.exp.w - Math.round(FILLS.exp.w * Math.max(0, Math.min(1, me.exp / need))) };
      ['hp', 'mp', 'exp'].forEach(function (k) { var f = FILLS[k], w = Math.max(0, Math.min(f.w, gw[k])); if (w > 0) draw(c, A.gauge.gray, gx + f.x + f.w - w, gy + FILL_Y, w, FILL_H); });
      draw(c, A.gauge.graduation, gx, gy);
      num(c, '[' + Math.max(0, Math.floor(me.hp)) + '/' + hm + ']', gx + 21, gy + 4); num(c, '[' + Math.max(0, Math.floor(me.mp)) + '/' + mm + ']', gx + 133, gy + 4);
      num(c, me.exp + '[' + (me.exp / need * 100).toFixed(2) + '%]', gx + 250, gy + 4);
      // 按鈕
      buttons().forEach(function (b) { if (S.menu && S.menu.bt.indexOf(b) >= 0) return; btn(c, b, Y); });
      [['EquipKey', 0], ['InvenKey', 1], ['StatKey', 2], ['SkillKey', 3]].forEach(function (k) { var t0 = S.blink[k[1]]; if (!t0) return; if (S.clock - t0 > 90000) { S.blink[k[1]] = 0; return; } var f = seqFrame(A.ani[k[0]], S.clock - t0); draw(c, f, tabs[k[1]].x, Y + 6, f[3], f[4]); });
      if (S.quick) quick(c);
      if (S.menu) { var M = A.menu[S.menu.name]; draw(c, M.bg, S.menu.x, Y + S.menu.y, M.bg[3], M.bg[4]); S.menu.bt.forEach(function (b) { btn(c, b, Y); }); }
      c.restore();
      placeInput();
      var tc = $('touch'); if (tc) tc.style.visibility = S.menu ? 'hidden' : '';   // 選單打開時，手機按鍵先收起來（不然會蓋住選單）
    }
    function btn(c, b, Y) { var s = S.down === b && S.hover === b ? 'pressed' : S.hover === b ? 'mouseOver' : 'normal', a = b.art[s] || b.art.normal; draw(c, a, b.x, Y + b.y); }
    function chatLog(c) { var b = logBox(), L = G.chat.slice(-b.rows);
      c.save(); c.fillStyle = BAND; c.fillRect(0, b.top, BAND_W, b.h); c.beginPath(); c.rect(0, b.top, BAND_W, b.h); c.clip();
      L.forEach(function (l, i) { text(c, l.t, 3, b.line - (L.length - 1 - i) * LINE_H, COLOR[l.cls] || '#fff'); }); c.restore(); }
    function quick(c) { var p = quickPos(); draw(c, A.base.quickSlot, p.x, p.y, A.base.quickSlot[3], A.base.quickSlot[4]); var q = G.me.quick || [];
      QUICK_ICONS.forEach(function (o, i) { var x = p.x + o[0], y = p.y + o[1], sl = q[i], ic = qIcon(sl);
        if (ic) { c.drawImage(ic, x + Math.round((32 - ic.width) / 2), y + Math.round((32 - ic.height) / 2)); if (sl.t !== 'skill') { var n = String(itemCount(sl.id)); c.font = 'bold 11px Arial'; c.textBaseline = 'top'; c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText(n, x, y + 21); c.fillStyle = '#fff'; c.fillText(n, x, y + 21); } }
        draw(c, A.qkey[QKEY[i]], x + 2, y + 2, A.qkey[QKEY[i]] && A.qkey[QKEY[i]][3], A.qkey[QKEY[i]] && A.qkey[QKEY[i]][4]); }); }
    // ---------- 輸入列放在白色長條上 ----------
    function placeInput() { var ci = $('chatin'); if (!ci) return; var vis = ci.style.display !== 'none' && ci.style.display !== '';
      if (vis && S.chat === 1) setChat(2); if (!vis && S.chat === 2) setChat(1);
      var k = R.scale / R.dpr, x = (S.ox + CHAT.x) * k, y = (S.y + CHAT.y) * k; ci.style.left = x + 'px'; ci.style.top = y + 'px'; ci.style.bottom = 'auto'; ci.style.width = CHAT.w * k + 'px'; ci.style.height = CHAT.h * k + 'px';
      var inp = $('chatbox'); if (inp) { inp.style.fontSize = Math.max(10, 12 * k) + 'px'; inp.placeholder = ''; } }
    function openInput() { var ci = $('chatin'); ci.style.display = 'flex'; setChat(S.chat === 3 ? 3 : 2); $('chatbox').focus(); }
    // ---------- 點擊 ----------
    function toBar(e) { return { x: e.clientX * R.dpr / R.scale - S.ox, y: e.clientY * R.dpr / R.scale }; }
    function onBar(p) { if (p.y >= S.y && p.x >= 0 && p.x < BAR_W) return true; if (S.menu) { var M = A.menu[S.menu.name]; if (p.x >= S.menu.x && p.x < S.menu.x + M.bg[3] && p.y >= S.y + S.menu.y && p.y < S.y) return true; }
      if (S.quick) { var q = quickPos(); if (p.x >= q.x && p.x < q.x + QUICK_W && p.y >= q.y && p.y < q.y + 80) return true; } return false; }
    function local(p) { return { x: p.x, y: p.y - S.y }; }
    window.addEventListener('pointerdown', function (e) { if (e.target !== R.cv) return; var p = toBar(e); if (!onBar(p)) { if (S.menu) S.menu = null; return; }
      e.stopImmediatePropagation(); e.preventDefault(); var l = local(p), b = hitBtn(l.x, l.y); S.down = b; S.hover = b;
      if (!b && l.y >= 7 && l.y < 29 && l.x < 530) openInput(); }, true);
    window.addEventListener('pointermove', function (e) { if (e.target !== R.cv) { if (!S.down) S.hover = null; return; } var p = toBar(e), l = local(p), b = onBar(p) ? hitBtn(l.x, l.y) : null;
      S.hover = b; R.cv.style.cursor = curs(b ? 1 : 0); }, true);
    window.addEventListener('pointerup', function (e) { var b = S.down; S.down = null; if (!b || e.target !== R.cv) return; var p = toBar(e), l = local(p); if (hitBtn(l.x, l.y) === b) { G.snd('click'); b.fn(); } if (e.pointerType !== 'mouse') S.hover = null; }, true);
    // 原著滑鼠游標（Basic.img/Cursor）
    var CUR = {}; function curs(i) { var f = A.cursor[i] && A.cursor[i][0]; if (!f) return 'auto'; return CUR[i] || (CUR[i] = 'url(' + f[0] + ') ' + f[1] + ' ' + f[2] + ', auto'); }
    var cs = document.createElement('style'); cs.textContent = 'html,body,#ui,#ui *{cursor:' + curs(0) + '}'; document.head.appendChild(cs);
    // 開發者視窗：原著用聊天指令，這裡輸入 /gm（有開啟開發者模式時）
    var box = $('chatbox'); if (box) box.addEventListener('keydown', function (e) { if (e.code === 'Enter' && box.value.trim() === '/gm') { e.stopImmediatePropagation(); box.value = ''; $('chatin').style.display = 'none'; box.blur(); var ok = false; try { ok = localStorage.getItem('mw_gm') === '1'; } catch (x) { } if (ok) UI.open('gm'); } }, true);
    MW.V83BAR = { S: S, open: openInput, layout: layout, quickPos: quickPos };
  }
})();
