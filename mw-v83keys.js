// ==========================================================================
// 原著 v83 按鍵設定（UIWindow.img/KeyConfig 629×373）：鍵盤上每個鍵可以綁技能、道具、視窗、動作、表情
//   預設按鍵照原著伺服器（GameConstants DEFAULT_KEY／TYPE／ACTION）；右下快捷欄＝Shift Ins Home PgUp／Ctrl Del End PgDn 這 8 個鍵
//   綁定：type 1 技能、2 道具、4 視窗、5 動作（50 撿、51 坐、52 攻擊、53 跳、54 跟 NPC 說話）、6 表情（100～106）、9 方向（本遊戲手機用）
//   位置參考 Voyage Client（MIT）從原著圖量出的數字
// ==========================================================================
(function () {
  var MW = window.MW, A5 = window.MW_UI5; if (!A5 || !A5.keys) return;
  var CODE = { Escape: 1, Digit1: 2, Digit2: 3, Digit3: 4, Digit4: 5, Digit5: 6, Digit6: 7, Digit7: 8, Digit8: 9, Digit9: 10, Digit0: 11, Minus: 12, Equal: 13, KeyQ: 16, KeyW: 17, KeyE: 18, KeyR: 19, KeyT: 20, KeyY: 21, KeyU: 22, KeyI: 23, KeyO: 24, KeyP: 25,
    BracketLeft: 26, BracketRight: 27, ControlLeft: 29, ControlRight: 29, KeyA: 30, KeyS: 31, KeyD: 32, KeyF: 33, KeyG: 34, KeyH: 35, KeyJ: 36, KeyK: 37, KeyL: 38, Semicolon: 39, Quote: 40, Backquote: 41, ShiftLeft: 42, Backslash: 43, KeyZ: 44, KeyX: 45,
    KeyC: 46, KeyV: 47, KeyB: 48, KeyN: 49, KeyM: 50, Comma: 51, Period: 52, Slash: 53, ShiftRight: 42, AltLeft: 56, AltRight: 56, Space: 57, F1: 59, F2: 60, F3: 61, F4: 62, F5: 63, F6: 64, F7: 65, F8: 66, F9: 67, F10: 68, F11: 87, F12: 88,
    Home: 71, PageUp: 73, End: 79, PageDown: 81, Insert: 82, Delete: 83 };
  var CAPS = { 59: [82, 27], 60: [116, 27], 61: [150, 27], 62: [184, 27], 63: [226, 27], 64: [260, 27], 65: [294, 27], 66: [328, 27], 67: [370, 27], 68: [404, 27], 87: [438, 27], 88: [472, 27],
    41: [14, 66], 2: [48, 66], 3: [82, 66], 4: [116, 66], 5: [150, 66], 6: [184, 66], 7: [218, 66], 8: [252, 66], 9: [286, 66], 10: [320, 66], 11: [354, 66], 12: [388, 66], 13: [422, 66], 82: [514, 66], 71: [548, 66], 73: [582, 66],
    16: [64, 99], 17: [98, 99], 18: [132, 99], 19: [166, 99], 20: [200, 99], 21: [234, 99], 22: [268, 99], 23: [302, 99], 24: [336, 99], 25: [370, 99], 26: [404, 99], 27: [438, 99], 43: [472, 99], 83: [514, 99], 79: [548, 99], 81: [582, 99],
    30: [81, 132], 31: [115, 132], 32: [149, 132], 33: [183, 132], 34: [217, 132], 35: [251, 132], 36: [285, 132], 37: [319, 132], 38: [353, 132], 39: [387, 132], 40: [421, 132],
    42: [38, 165], 44: [98, 165], 45: [132, 165], 46: [166, 165], 47: [200, 165], 48: [234, 165], 49: [268, 165], 50: [302, 165], 51: [336, 165], 52: [370, 165], 54: [457, 165],
    29: [22, 198], 56: [122, 198], 57: [233, 198], 90: [348, 198], 89: [461, 198] };
  var TWIN = { 54: 42, 89: 29, 90: 56 };
  var DK = [18, 65, 2, 23, 3, 4, 5, 6, 16, 17, 19, 25, 26, 27, 31, 34, 35, 37, 38, 40, 43, 44, 45, 46, 50, 56, 59, 60, 61, 62, 63, 64, 57, 48, 29, 7, 24, 33, 41, 39];
  var DT = [4, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 4, 4, 5, 6, 6, 6, 6, 6, 6, 5, 4, 5, 4, 4, 4, 4, 4];
  var DA = [0, 106, 10, 1, 12, 13, 18, 24, 8, 5, 4, 19, 14, 15, 2, 17, 11, 3, 20, 16, 9, 50, 51, 6, 7, 53, 100, 101, 102, 103, 104, 105, 54, 22, 52, 21, 25, 26, 23, 27];
  var QK = MW.QUICKKEYS = [42, 82, 71, 73, 29, 83, 79, 81];   // 原著快捷欄：Shift Ins Home PgUp／Ctrl Del End PgDn
  var FUNCS = []; for (var f = 0; f < 28; f++) FUNCS.push([4, f]); [50, 51, 52, 53, 54].forEach(function (a) { FUNCS.push([5, a]); }); [100, 101, 102, 103, 104, 105, 106].forEach(function (a) { FUNCS.push([6, a]); });
  var FN_NAME = { 0: '裝備', 1: '背包', 2: '能力', 3: '技能', 4: '好友', 5: '世界地圖', 6: '聊天室', 7: '小地圖', 8: '任務', 9: '按鍵設定', 10: '一般聊天', 11: '悄悄話', 12: '組隊聊天', 13: '好友聊天', 14: '選單', 15: '快捷欄',
    16: '聊天視窗', 17: '公會', 18: '公會聊天', 19: '組隊', 20: '任務提示', 21: '配偶聊天', 22: '怪物圖鑑', 23: '購物商城', 24: '聯盟聊天', 25: '找組隊', 26: '家族', 27: '勳章', 50: '撿東西', 51: '坐下', 52: '攻擊', 53: '跳躍', 54: 'NPC 對話' };
  function defMap() { var m = {}; DK.forEach(function (k, i) { m[k] = { type: DT[i], action: DA[i] }; }); m[79] = { type: 5, action: 53 };   /* 手機：右下快捷欄 End 也放跳躍（Alt 沒有在快捷欄上） */ return m; }
  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !UI || !UI.useItemId || !MW.V83WIN || !MW.V83WIN.api || !MW.V83BAR || !G.me || !window.MW_UI3) return; clearInterval(hook); start(G, R, UI); }, 60);
  function start(G, R, UI) {
    var X = MW.V83WIN.api, A3 = window.MW_UI3, K5 = A5.keys, Btn = X.Btn, drawAt = X.drawAt;
    // ---------- 視窗、表情功能也可以放到快捷欄（原著按鍵設定的功能圖示） ----------
    FUNCS.forEach(function (fn) { var id = (fn[0] === 6 ? 'face:' : 'fn:') + fn[1]; if (fn[0] === 5) return; if (!MW.ITEMS[id]) MW.ITEMS[id] = { n: fn[0] === 6 ? '表情 ' + (fn[1] - 99) : FN_NAME[fn[1]] || '功能', type: 'act' }; var ic = A3.kicon[String(fn[1])]; if (ic) MW.ICON.u[id] = ic[0]; });
    var ACT2 = { 50: 'act:pick', 51: 'act:sit', 52: 'act:atk', 53: 'act:jump' }, ACT2R = { 'act:pick': 50, 'act:sit': 51, 'act:atk': 52, 'act:jump': 53 };
    function toQuick(b) { if (!b) return null; if (b.type === 1) return { t: 'skill', id: b.action }; if (b.type === 2) return { t: 'item', id: b.action };
      if (b.type === 5) return ACT2[b.action] ? { t: 'act', id: ACT2[b.action] } : { t: 'act', id: 'fn:' + b.action }; if (b.type === 4) return { t: 'act', id: 'fn:' + b.action }; if (b.type === 6) return { t: 'act', id: 'face:' + b.action }; if (b.type === 9) return { t: 'act', id: b.action }; return null; }
    function fromQuick(q) { if (!q) return null; if (q.t === 'skill') return { type: 1, action: q.id }; if (q.t === 'item') return { type: 2, action: q.id }; var id = q.id;
      if (ACT2R[id]) return { type: 5, action: ACT2R[id] }; if (/^fn:/.test(id)) { var n = +id.slice(3); return { type: n >= 50 ? 5 : 4, action: n }; } if (/^face:/.test(id)) return { type: 6, action: +id.slice(5) }; return { type: 9, action: id }; }
    // ---------- 按鍵表：存在角色身上；第一次用的時候照原著預設，原本快捷欄的東西搬到原著快捷欄的鍵上 ----------
    function km() { var me = G.me; if (!me.keymap) { me.keymap = defMap(); var q = me.quick || []; q.forEach(function (x, i) { var b = fromQuick(x); if (b && !me.keymap[QK[i]] && !(b.type === 5 && hasBind(me.keymap, b))) me.keymap[QK[i]] = b; }); } return me.keymap; }
    function hasBind(m, b) { return Object.keys(m).some(function (k) { return m[k] && m[k].type === b.type && m[k].action === b.action; }); }
    // 右下快捷欄（v83bar 的 me.quick）＝原著快捷欄 8 個鍵：兩邊互相同步（拖到快捷欄＝綁到那個鍵）
    var lastQ = null;
    setInterval(function () { var me = G.me; if (!me) return; var m = km(), q = me.quick = me.quick || [null, null, null, null, null, null, null, null];
      for (var i = 0; i < 8; i++) { var cur = JSON.stringify(q[i] || null); if (lastQ && cur !== lastQ[i]) { var b = fromQuick(q[i]); if (b) m[QK[i]] = b; else delete m[QK[i]]; } else { var w = toQuick(m[QK[i]]); if (JSON.stringify(w) !== cur) q[i] = w; } }
      lastQ = q.map(function (x) { return JSON.stringify(x || null); }); }, 120);
    MW.V83KEYS = { reset: function () { lastQ = null; }, toQuick: toQuick };
    // ---------- 功能 ----------
    function openW(w) { if (UI.st.win === w) UI.close(); else UI.open(w); }
    function runFn(a) { var B = MW.V83BAR.S;
      if (a === 4 || a === 19) { MW.UL_TAB = a === 4 ? 0 : 1; openW('userlist'); return; }
      if ([6, 22, 25, 26, 27].indexOf(a) >= 0) return;   /* 聊天室、怪物圖鑑、找組隊、家族、勳章：使用者說不做 */
      var W = { 0: 'eq', 1: 'inv', 2: 'stat', 3: 'skill', 8: 'quest', 9: 'keys' }[a];
      if (W) { openW(W); return; }
      if (a === 7) { if (MW.V83MINI && MW.V83MINI.cycle) MW.V83MINI.cycle(); return; }
      if (a === 15) { B.quick = B.quick ? 0 : 1; return; }
      if (a === 23) { if (MW.CASH && MW.CASH.open) MW.CASH.open(); return; }
      if ([10, 11, 12, 13, 16, 18, 21, 24].indexOf(a) >= 0) { pass('Enter'); return; }
      G.sys('「' + (FN_NAME[a] || '這個功能') + '」還沒有做。'); }
    function face(a) { var k = MW.AV && MW.AV.EXPR_KEYS && MW.AV.EXPR_KEYS[a - 100]; if (k && G.setExpr) G.setExpr(k); }
    var passing = false;
    function pass(code) { passing = true; try { window.dispatchEvent(new KeyboardEvent('keydown', { code: code, key: code })); window.dispatchEvent(new KeyboardEvent('keyup', { code: code, key: code })); } finally { passing = false; } }
    var u0 = UI.useItemId; UI.useItemId = function (id) { if (typeof id === 'string') { if (/^fn:/.test(id)) { var n = +id.slice(3); if (n === 54) pass('KeyN'); else runFn(n); return true; } if (/^face:/.test(id)) { face(+id.slice(5)); return true; } } return u0.apply(this, arguments); };
    // ---------- 鍵盤 ----------
    var held = {}, PASS = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, Enter: 1, NumpadEnter: 1, Escape: 1, Tab: 1 };
    function typing() { var a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); }
    window.addEventListener('keydown', function (e) { if (passing || typing() || PASS[e.code] || !G.map || document.getElementById('login')) return; var sc = CODE[e.code]; if (sc == null) return;
      e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return; var b = km()[sc]; if (!b) return; held[sc] = b;
      if (b.type === 5) { if (b.action === 52) G.touch.atk = 1; else if (b.action === 53) G.touch.j = 1; else if (b.action === 50) { G.pickup(); held[sc].t = G.t; } else if (b.action === 51) UI.useItemId('act:sit'); else if (b.action === 54) pass('KeyN'); return; }
      if (b.type === 1) { if (!G.pl.act) G.useSkill(b.action); return; }
      if (b.type === 2) { UI.useItemId(b.action); return; }
      if (b.type === 4) { runFn(b.action); return; } if (b.type === 6) { face(b.action); return; }
      if (b.type === 9) { var d = { 'act:up': 'u', 'act:down': 'd', 'act:left': 'l', 'act:right': 'r' }[b.action]; if (d) G.touch[d] = 1; } }, true);
    window.addEventListener('keyup', function (e) { if (passing) return; var sc = CODE[e.code]; if (sc == null || PASS[e.code]) return; var b = held[sc]; delete held[sc]; e.stopImmediatePropagation();
      if (!b) return; if (b.type === 5 && b.action === 52) G.touch.atk = 0; if (b.type === 5 && b.action === 53) G.touch.j = 0;
      if (b.type === 9) { var d = { 'act:up': 'u', 'act:down': 'd', 'act:left': 'l', 'act:right': 'r' }[b.action]; if (d) G.touch[d] = 0; } }, true);
    window.addEventListener('blur', function () { held = {}; });
    // 按住技能鍵：一直放（原著）；按住撿東西鍵：一直撿
    setInterval(function () { if (!G.pl) return; Object.keys(held).forEach(function (sc) { var b = held[sc]; if (b.type === 1 && !G.pl.act) G.useSkill(b.action); if (b.type === 5 && b.action === 50 && G.t - (b.t || 0) > 0.15) { b.t = G.t; G.pickup(); } }); }, 40);

    // ==================== 按鍵設定視窗 ====================
    function iconOf(b) { if (!b) return null; if (b.type === 1) return X.img(MW.ICON.skill && MW.ICON.skill(b.action)); if (b.type === 2) return X.icon({ id: b.action });
      if (b.type === 4 || b.type === 5 || b.type === 6) return X.im(A3.kicon[String(b.action)]); if (b.type === 9) return X.img(MW.ICON.u[b.action]); return null; }
    function cnt(id) { var n = 0; ['use', 'setup', 'etc', 'cash'].forEach(function (t) { (G.me.inv[t] || []).forEach(function (x) { if (x.id === id) n += x.q || 1; }); }); return n; }
    function capAt(lx, ly) { for (var s in CAPS) { var p = CAPS[s]; if (lx >= p[0] && lx < p[0] + 32 && ly >= p[1] && ly < p[1] + 32) return TWIN[s] || +s; } return null; }
    function palAt(lx, ly) { var c = Math.floor((lx - 9) / 34), r = Math.floor((ly - 267) / 34); if (c < 0 || c >= 18 || r < 0 || r >= 3 || (lx - 9) % 34 >= 32 || (ly - 267) % 34 >= 32) return -1; return r * 18 + c; }
    function notice(n, done) { var d = { x: Math.round((MW.V83BAR.S.W - 266) / 2), y: Math.round((MW.V83BAR.S.H - 85) / 2), w: 266, h: 85 };
      d.btns = [Btn(K5.ok, 160, 55, function () { d.done(true); }), Btn(window.MW_UI4.basic.cancel, 210, 55, function () { d.done(false); })];
      d.done = function (ok) { if (MW.V83WIN.WM.dlg !== d) return; MW.V83WIN.WM.dlg = null; done(ok); };
      d.draw = function (c) { c.save(); c.translate(d.x, d.y); drawAt(c, K5.notice[String(n)], 0, 0); var I = X.im(K5.notice[String(n)]); if (I) c.drawImage(I, 232, 12, 12, 18, 40, 12, 192, 18);   /* 原著圖上的英文用旁邊的底色蓋掉，換成中文 */
        var T = ['要恢復成預設的按鍵嗎？', '要清除所有按鍵嗎？', '要儲存修改嗎？'][n]; X.text(c, T, 44, 14, { color: '#fff' }); d.btns.forEach(function (b) { X.draw(c, b.art.normal, b.x, b.y); }); c.restore(); };
      MW.V83WIN.WM.dlg = d; }
    function mkKeys() { var o = X.win('keys', K5.bg, 629, 373); o.btns = []; o.draft = JSON.parse(JSON.stringify(km())); o.pick = null;
      o.defX = function () { return Math.max(0, (MW.V83BAR.S.W - 629) / 2); }; o.defY = function () { return Math.max(0, (MW.V83BAR.S.H - 71 - 373) / 2); };
      function save() { G.me.keymap = o.draft; lastQ = null; G.save(); MW.V83WIN.close('keys'); }
      o.btns.push(Btn(K5.close, 606, 7, function () { MW.V83WIN.close('keys'); }));
      o.btns.push(Btn(K5.ok, 8, 236, save));
      o.btns.push(Btn(window.MW_UI4.basic.cancel, 58, 236, function () { MW.V83WIN.close('keys'); }));
      o.btns.push(Btn(K5.def, 112, 236, function () { notice(0, function (ok) { if (ok) { o.draft = defMap(); o.pick = null; } }); }));
      o.btns.push(Btn(K5.del, 177, 236, function () { notice(1, function (ok) { if (ok) { o.draft = {}; o.pick = null; } }); }));
      function used(fn) { return Object.keys(o.draft).some(function (k) { var b = o.draft[k]; return b && b.type === fn[0] && b.action === fn[1]; }); }
      function palFn(i) { var fn = FUNCS[i]; return fn && A3.kicon[String(fn[1])] && !used(fn) ? fn : null; }
      o.body = function (c) { var car = MW.V83WIN.WM.carry;
        Object.keys(CAPS).forEach(function (s) { var p = CAPS[s], sc = TWIN[s] || +s, b = o.draft[sc];
          if (b && !(car && car.moved && car.fromSc === sc)) { var ic = iconOf(b); if (ic) c.drawImage(ic, p[0] + Math.round((32 - ic.width) / 2), p[1] + Math.round((32 - ic.height) / 2)); if (b.type === 2) X.text(c, String(cnt(b.action)), p[0] + 1, p[1] + 21, { size: 10, color: '#fff' }); }
          var lb = b && K5.key[String(sc)]; if (lb) drawAt(c, lb, p[0] + (sc === 42 ? 2 : sc === 57 ? 0 : 4), p[1] + 4);
          if (o.pick && o.pick.fromSc === sc) { c.strokeStyle = '#ff0'; c.lineWidth = 1; c.strokeRect(p[0] + 0.5, p[1] + 0.5, 31, 31); } });
        FUNCS.forEach(function (fn, i) { var g = palFn(i); if (!g) return; var x = 9 + (i % 18) * 34, y = 267 + Math.floor(i / 18) * 34; drawAt(c, A3.kicon[String(g[1])], x, y);
          if (o.pick && o.pick.pal === i) { c.strokeStyle = '#ff0'; c.strokeRect(x + 0.5, y + 0.5, 31, 31); } }); };
      function place(sc, b, fromSc) { if (fromSc != null && fromSc !== sc) { var old = o.draft[sc]; delete o.draft[fromSc]; if (old && fromSc != null) o.draft[fromSc] = old; }   /* 拖到別的鍵：兩個鍵互換 */
        Object.keys(o.draft).forEach(function (k) { var v = o.draft[k]; if (+k !== sc && +k !== fromSc && v && v.type === b.type && v.action === b.action && QK.indexOf(+k) < 0) delete o.draft[k]; });   /* 一個功能只在一個鍵上（快捷欄的鍵除外，手機要用） */
        o.draft[sc] = { type: b.type, action: b.action }; G.snd('click'); }
      // 點一下選、再點鍵放上去（手機）；或直接拖曳
      o.down = function (lx, ly) { var sc = capAt(lx, ly), pi = palAt(lx, ly);
        if (o.pick && sc != null && (o.pick.fromSc == null || o.pick.fromSc !== sc)) { place(sc, o.pick.b, o.pick.fromSc); o.pick = null; return true; }
        if (sc != null && o.draft[sc]) { o.pick = { b: o.draft[sc], fromSc: sc }; return false; }
        if (pi >= 0 && palFn(pi)) { var fn = palFn(pi); o.pick = { b: { type: fn[0], action: fn[1] }, pal: pi }; return false; }
        if (o.pick && o.pick.fromSc != null && ly >= 260) { delete o.draft[o.pick.fromSc]; o.pick = null; return true; }   /* 點到下面的功能區：拿掉 */
        o.pick = null; return false; };
      o.grab = function (lx, ly) { var sc = capAt(lx, ly), pi = palAt(lx, ly);
        if (sc != null && o.draft[sc]) return { kind: 'bind', b: o.draft[sc], fromSc: sc, img: iconOf(o.draft[sc]), from: o };
        var fn = pi >= 0 && palFn(pi); return fn ? { kind: 'bind', b: { type: fn[0], action: fn[1] }, img: X.im(A3.kicon[String(fn[1])]), from: o } : null; };
      o.drop = function (lx, ly, c) { var sc = capAt(lx, ly), b = c.kind === 'bind' ? c.b : c.kind === 'skill' ? { type: 1, action: c.id } : c.kind === 'item' && /use|setup|cash/.test(c.tab) && !MW.ITEMS[c.id].scroll ? { type: 2, action: c.id } : null;
        if (!b) return; o.pick = null; if (sc == null) { if (c.fromSc != null) delete o.draft[c.fromSc]; return; } place(sc, b, c.fromSc); };
      return o; }
    X.MAKE.keys = mkKeys;
  }
})();
