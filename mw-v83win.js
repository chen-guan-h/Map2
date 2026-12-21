// ==========================================================================
// 原著 v83 視窗（UI.wz UIWindow.img）：背包（Item）、裝備（Equip）、能力（Stat）、技能（Skill），畫在遊戲畫面上
//   跟狀態列同一個放大倍數；標題列拖曳移動、右上關閉鈕；可以同時開好幾個，點到的跑到最上面；位置會記住
//   操作（原著）：拖曳道具／技能（放到別格、裝備欄、快捷欄、地上）；連點兩下使用、穿上、脫下；
//                 電腦滑鼠停在道具上、手機點一下，顯示原著道具說明框（ToolTip）
//   位置、大小：參考 Voyage Client（MIT，v83 網頁客戶端）從原著圖量出的數字
//   商店（Shop）、倉庫（Trunk）也是原著視窗（第 3 階段）
//   素材：mw-ms-ui4.js（build_ui4.py 從 UI.wz、Skill.wz 產生）、mw-ms-ui5.js（build_ui5.py）
// ==========================================================================
(function () {
  var MW = window.MW, A = window.MW_UI4; if (!A) return;
  var FONT = '"PMingLiU","MingLiU","Noto Sans TC","Microsoft JhengHei",Arial,sans-serif';
  var IM = {};
  function im(a) { if (!a) return null; var i = IM[a[0]]; if (!i) { i = IM[a[0]] = new Image(); i.src = a[0]; } return i.complete && i.naturalWidth ? i : null; }
  function img(u) { if (!u) return null; var i = IM[u]; if (!i) { i = IM[u] = new Image(); i.src = u; } return i.complete && i.naturalWidth ? i : null; }
  function draw(c, a, x, y) { var i = im(a); if (i) c.drawImage(i, x - a[1], y - a[2]); return i; }
  function drawAt(c, a, x, y, w, h) { var i = im(a); if (i) c.drawImage(i, x, y, w == null ? a[3] : w, h == null ? a[4] : h); return i; }
  function text(c, s, x, y, o) { o = o || {}; c.font = (o.bold ? 'bold ' : '') + (o.size || 12) + 'px ' + FONT; c.textBaseline = 'top'; c.textAlign = o.align || 'left'; c.fillStyle = o.color || '#000'; c.fillText(String(s), x, y); }
  function tw(c, s, o) { o = o || {}; c.font = (o.bold ? 'bold ' : '') + (o.size || 12) + 'px ' + FONT; return c.measureText(String(s)).width; }
  (function pre(o) { if (Array.isArray(o)) { if (typeof o[0] === 'string') im(o); } else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { pre(o[k]); }); })(A);
  var JOBCODE = { beginner: 0, sword: 100, arcane: 200, ranger: 300, shade: 400, brawler: 500, fighter: 110, page: 120, spearman: 130, fp: 210, il: 220, cleric: 230, hunter: 310, xbowman: 320, assassin: 410, bandit: 420, infighter: 510, gunslinger: 520 };
  // 原著：穿了商城裝備的那格先顯示商城裝備（脫下時也先脫商城裝備）
  function EQV(k) { return (MW.CEQ && MW.CEQ.get(k)) || (MW.G.me && MW.G.me.eq[k]); }
  var EQ_CELL = { hat: [1, 0], face: [1, 1], ring: [3, 1], eye: [2, 2], ear: [3, 2], cape: [0, 3], top: [1, 3], pendant: [2, 3], weapon: [3, 3], shield: [4, 3], gloves: [0, 4], bottom: [1, 4], shoes: [2, 5] };
  var GREY = { 0: ['int', 'luk'], 1: ['int', 'luk'], 2: ['str', 'dex'], 3: ['int', 'luk'], 4: ['str', 'int'], 5: ['int', 'luk'] };
  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !UI || !UI.open || !MW.V83BAR || !G.me || !document.getElementById('winhost')) return; clearInterval(hook); start(G, R, UI); }, 50);

  function start(G, R, UI) {
    var $ = function (id) { return document.getElementById(id); };
    var BS = MW.V83BAR.S, WM = { list: [], carry: null, press: null, drag: null, mouse: { x: -1, y: -1 }, tapTip: null, last: null, dlg: null };
    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
    // 原著技能圖示（Skill.wz）：沒有圖示的技能補上，快捷欄也一起用
    var sk0 = MW.ICON.skill; MW.ICON.skill = function (id) { var S2 = MW.SKILLS[id], a = S2 && A.sicon[String(S2.o)]; return a ? a[0][0] : (sk0 ? sk0(id) : ''); };
    function sicon(id, off) { var S2 = MW.SKILLS[id], a = S2 && A.sicon[String(S2.o)]; return a ? im(off && a[1] ? a[1] : a[0]) : img(MW.ICON.skill(id)); }
    var POS = {}; try { POS = JSON.parse(ls('mw_v83pos') || '{}') || {}; } catch (e) { POS = {}; }
    // 叫用舊介面的功能（穿裝、脫裝、配點、學技能、衝卷），沿用原本的遊戲邏輯
    function act(a, at) { var b = document.createElement('button'); b.setAttribute('data-a', a); Object.keys(at || {}).forEach(function (k) { b.setAttribute(k, at[k]); }); $('winhost').appendChild(b); b.click(); b.remove(); }
    function ammoKind() { var w = G.me.eq.weapon, W = w && MW.ITEMS[w.id]; return W && { bow: 'bow', xbow: 'xbow', claw: 'claw', gun: 'gun' }[W.wt]; }
    function jobCode() { var me = G.me, k = me.j3 && MW.JOBS[me.j3] ? me.j3 : me.j2 && MW.JOBS[me.j2] ? me.j2 : me.job; return JOBCODE[k] || (MW.JOBS[k] && MW.JOBS[k].id) || 0; }
    function icon(it) { return img(MW.ICON.url(it.id)); }
    function count(c, n, x, y) { var s = String(n); for (var i = 0; i < s.length; i++) { var d = A.basic.itemNo[s[i]]; if (d) { drawAt(c, d, x, y); x += d[3]; } } }
    // ---------- 共用：按鈕、分頁、捲軸 ----------
    function Btn(art, x, y, fn, vis, en) { return { art: art, x: x, y: y, fn: fn, vis: vis, en: en }; }
    function btnRect(b) { var n = b.art.normal || b.art[Object.keys(b.art)[0]]; return { x: b.x - n[1], y: b.y - n[2], w: n[3], h: n[4] }; }
    // 手機：很小的按鈕（關閉 X、技能／能力的 +、地圖的 ±……）畫成兩倍大，點到附近也算
    var TOUCHB = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /[?&]touch=1/.test(location.search);
    function small(b) { var n = b.art.normal || b.art[Object.keys(b.art)[0]]; return TOUCHB && n && n[3] <= 22 && n[4] <= 22; }
    function big2(c, r, fn) { var cx = r.x + r.w / 2, cy = r.y + r.h / 2; c.save(); c.translate(cx, cy); c.scale(2, 2); c.translate(-cx, -cy); fn(); c.restore(); }
    function nearSmall(L, lx, ly, rectOf) { var best = null, bd = 1e9; L.forEach(function (b) { if (!small(b) || (b.vis && !b.vis())) return; var r = rectOf(b), dx = Math.abs(lx - (r.x + r.w / 2)), dy = Math.abs(ly - (r.y + r.h / 2));
      if (dx <= r.w + 8 && dy <= r.h + 8 && dx + dy < bd) { bd = dx + dy; best = b; } }); return best; }
    function drawBtn(c, w, b) { if (b.vis && !b.vis()) return; var dis = b.en && !b.en(), st = dis ? 'disabled' : WM.press && WM.press.btn === b ? 'pressed' : WM.hoverBtn === b ? 'mouseOver' : 'normal', a = b.art[st] || b.art.normal;
      if (small(b)) big2(c, btnRect(b), function () { draw(c, a, b.x, b.y); }); else draw(c, a, b.x, b.y); }
    function hitBtn(w, lx, ly) { for (var i = w.btns.length - 1; i >= 0; i--) { var b = w.btns[i]; if (b.vis && !b.vis()) continue; var r = btnRect(b); if (lx >= r.x && lx < r.x + r.w && ly >= r.y && ly < r.y + r.h) return b; } return nearSmall(w.btns, lx, ly, btnRect); }
    WM.small = { touch: TOUCHB, big2: big2 };
    function tabStrip(c, labels, n, sel, span, y) { var T = A.basic.tab2, rects = [], width = Math.trunc((span - (n - 1) * 8 - 8) / n), rem = span - (width + 8) * n, x = 7;
      drawAt(c, T[sel === 0 ? 'left1' : 'left0'], 3, y);
      for (var i = 0; i < n; i++) { var size = width + (i < rem ? 1 : 0), on = i === sel, last = i === n - 1;
        drawAt(c, T[on ? 'fill1' : 'fill0'], x, y, size, 19); drawAt(c, T[last ? (on ? 'right1' : 'right0') : 'middle' + (on ? 1 : i + 1 === sel ? 2 : 0)], x + size, y);
        var lb = labels[on ? 'on' : 'off'][String(i)]; if (lb) drawAt(c, lb, x + Math.trunc(size / 2) - Math.trunc(lb[3] / 2), y + 11 - Math.trunc(lb[4] / 2));
        rects.push([x, size + 8, y]); x += size + 8; } return rects; }
    function tabAt(rects, lx, ly) { for (var i = 0; i < (rects || []).length; i++) { var r = rects[i]; if (lx >= r[0] && lx < r[0] + r[1] && ly >= r[2] && ly < r[2] + 19) return i; } return -1; }
    function scrollbar(c, V, x, y, h, first, rows, vis) { var on = rows > vis, S = on ? V.on : V.off, a = 12;
      drawAt(c, S.base, x, y + a, 12, h - 2 * a); drawAt(c, on ? S.prev0 : S.prev, x, y); drawAt(c, on ? S.next0 : S.next, x, y + h - a);
      if (on) drawAt(c, S.thumb0, x, y + a + Math.round((h - 2 * a - 12) * first / Math.max(1, rows - vis))); }
    function scrollHit(lx, ly, x, y, h, first, rows, vis) { if (lx < x || lx >= x + 12 || ly < y || ly >= y + h) return null; var max = Math.max(0, rows - vis);
      if (ly < y + 12) return Math.max(0, first - 1); if (ly >= y + h - 12) return Math.min(max, first + 1); return Math.max(0, Math.min(max, Math.round((ly - y - 18) / (h - 36) * max))); }
    function win(name, bg, w, h) { var p = POS[name]; var o = { name: name, bg: bg, w: w || bg[3], h: h || bg[4], x: p ? p[0] : 0, y: p ? p[1] : 60, btns: [] };
      o.btns.push(Btn(A.basic.close, o.w - 17, 6, function () { close(name); })); return o; }
    // ==================== 背包 ====================
    var TABN = MW.TABS.map(function (t) { return t[0]; });
    function mkInv() { var o = win('inv', A.item.bg); o.tab = UI.st.tab && TABN.indexOf(UI.st.tab) >= 0 ? UI.st.tab : 'use'; o.first = 0;
      o.btns.push(Btn(A.item.coin, 7, 266, function () { dropMeso(); }));
      // 原著：每一頁先顯示「整理」（BtGather），整理過後換成「排序」（BtSort）；背包格子開到原著上限 96 格（24 列）
      var I5 = window.MW_UI5 && window.MW_UI5.item; o.sortMode = {};
      if (I5) { o.btns.push(Btn(I5.gather, 146, 12, function () { gatherInv(o.tab); o.sortMode[o.tab] = 1; }, function () { return !o.sortMode[o.tab]; }));
        o.btns.push(Btn(I5.sort, 146, 12, function () { sortInv(o.tab); o.sortMode[o.tab] = 0; }, function () { return !!o.sortMode[o.tab]; })); }
      o.cell = function (k) { var i = k - o.first * 4; if (i < 0 || i >= 24) return null; return { x: 8 + 36 * (i % 4), y: 50 + 34 * Math.floor(i / 4) }; };
      o.slotAt = function (lx, ly) { for (var i = 0; i < 24; i++) { var k = o.first * 4 + i, cc = o.cell(k); if (lx >= cc.x && lx < cc.x + 32 && ly >= cc.y && ly < cc.y + 32) return k; } return -1; };
      o.list = function () { return G.me.inv[o.tab] || []; };
      // 原著：背包是 96 個固定格子，可以留空格；k＝格子，at(k)＝那一格的道具在清單裡的位置
      o.at = function (k) { var m = invSlots(o.tab); return k >= 0 && m[k] != null ? m[k] : -1; };
      o.body = function (c) { var L = o.list(), M = invSlots(o.tab); o.tabs = tabStrip(c, { on: A.item.tabOn, off: A.item.tabOff }, 5, TABN.indexOf(o.tab), 170, 23);
        o.first = Math.max(0, Math.min(o.first, 24 - 6));
        for (var k = o.first * 4; k < o.first * 4 + 24; k++) { var it = M[k] != null ? L[M[k]] : null, cc = o.cell(k); if (!it || (WM.carry && WM.carry.from === o && WM.carry.it === it)) continue;
          var ic = icon(it); if (ic) { draw(c, A.item.shadow, cc.x, cc.y + 32); c.drawImage(ic, cc.x + Math.round((32 - ic.width) / 2), cc.y + 32 - ic.height); }
          if (o.tab !== 'equip' && (it.q || 1) >= 1 && !(o.tab === 'cash' && (it.q || 1) < 2)) count(c, it.q || 1, cc.x, cc.y + 20); }
        if (o.tab === 'use') { var ak = ammoKind(); if (ak) { var cand = L.filter(function (x) { var D = MW.ITEMS[x.id]; return D && D.ammo && D.ammo.k === ak && x.q > 0 && G.me.lv >= D.ammo.lv; }).sort(function (x, y) { return x.pos - y.pos; })[0];
          var ac = cand && o.cell(cand.pos); if (ac) drawAt(c, A.item.active, ac.x - 2, ac.y - 2); } }
        scrollbar(c, A.basic.vscr, 156, 51, 201, o.first, 24, 6);
        text(c, G.me.meso.toLocaleString('en-US'), 135, 268, { align: 'right', size: 11 }); };
      o.down = function (lx, ly) { var t = tabAt(o.tabs, lx, ly); if (t >= 0) { o.tab = TABN[t]; o.first = 0; UI.st.tab = o.tab; G.snd('click'); return true; }
        var s = scrollHit(lx, ly, 156, 51, 201, o.first, 24, 6); if (s !== null) { o.first = s; return true; } return false; };
      o.grab = function (lx, ly) { var k = o.slotAt(lx, ly), i = o.at(k), it = i >= 0 && o.list()[i]; return it ? { kind: 'item', tab: o.tab, i: i, k: k, id: it.id, it: it, from: o } : null; };
      o.dbl = function (lx, ly) { var i = o.at(o.slotAt(lx, ly)), it = i >= 0 && o.list()[i]; if (!it) return; var D = MW.ITEMS[it.id];
        if (o.tab === 'equip') equipAt(i);
        else if (o.tab === 'use' && !D.scroll && !D.ammo) UI.useItem(i);
        else if (D.chair && MW.CHAIR) MW.CHAIR.use(it); };
      o.drop = function (lx, ly, c) { var k = o.slotAt(lx, ly), i = o.at(k);
        if (c.kind === 'eq') { if (o.tab !== 'equip') { o.tab = 'equip'; return; } var e0 = G.me.eq[c.slot]; if (e0) e0.pos = k >= 0 && i < 0 ? k : undefined; act('unequip', { 'data-s': c.slot }); return; }
        if (c.kind !== 'item') return; var L = o.list();
        if (c.tab === 'use' && MW.ITEMS[c.id].scroll && o.tab === 'equip' && i >= 0) { UI.st.scroll = c.i; act('doScroll', { 'data-w': 'inv', 'data-k': String(i) }); return; }
        if (c.tab !== o.tab || k < 0 || L[c.i] !== c.it) return; var it = c.it, other = i >= 0 ? L[i] : null; if (other === it) return;
        if (!other) { it.pos = k; }
        else { var D = MW.ITEMS[it.id], max = G.slotMax(D);
          if (other.id === it.id && D.type !== 'equip' && !D.rech && other.q < max) { var a = Math.min(it.q || 1, max - other.q); other.q += a; it.q = (it.q || 1) - a; if (it.q <= 0) L.splice(L.indexOf(it), 1); }   /* 原著：疊到同樣的道具上會合成一疊 */
          else { var p0 = it.pos; it.pos = k; other.pos = p0; } }
        UI.slotDirty = 1; G.save(); };
      o.tip = function (lx, ly) { var i = o.at(o.slotAt(lx, ly)), it = i >= 0 && o.list()[i]; return it ? { item: it } : null; };
      o.wheel = function (d) { o.first = Math.max(0, Math.min(18, o.first + d)); };
      return o; }
    // 格子：每件道具記住自己在第幾格（it.pos）；沒有格子或重複的（新拿到的），放進第一個空格
    function invSlots(tab) { var L = G.me.inv[tab] || [], used = {}, m = {}, f = 0, nw = [];
      L.forEach(function (it, i) { var p = it.pos; if (typeof p === 'number' && p >= 0 && p < 96 && !used[p]) { used[p] = 1; m[p] = i; } else nw.push(i); });
      nw.forEach(function (i) { while (used[f]) f++; if (f >= 96) return; L[i].pos = f; used[f] = 1; m[f] = i; });
      return m; }
    MW.INVSLOTS = invSlots;
    // 穿上裝備：換下來的那件放回原本那一格（原著），其他脫下的放第一個空格
    function equipAt(i) { var L = G.me.inv.equip, it = L[i]; if (!it) return; invSlots('equip'); var p = it.pos, before = Object.keys(G.me.eq).map(function (k) { return G.me.eq[k]; }).filter(Boolean);
      UI.st.tab = 'equip'; UI.st.sel = { tab: 'equip', i: i }; act('equip'); var back = before.filter(function (x) { return L.indexOf(x) >= 0; }); back.forEach(function (x, n) { if (n === 0 && L.indexOf(it) < 0) x.pos = p; else delete x.pos; }); }
    // 原著：整理＝道具往前補滿空格；排序＝照道具編號排好、同樣的道具合成一疊，再補滿空格
    var POTN = { potR: 2000000, potO: 2000001, potW: 2000002, potB: 2000003 };
    function itemNum(id) { var D = MW.ITEMS[id] || {}; return POTN[id] || +D.o || +D.art || parseInt(String(id).replace(/^\D+/, ''), 10) || 0; }
    function gatherInv(tab) { var L = G.me.inv[tab]; if (!L) return; invSlots(tab); L.slice().sort(function (a, b) { return a.pos - b.pos; }).forEach(function (it, n) { it.pos = n; }); UI.slotDirty = 1; G.snd('click'); G.save(); }
    function sortInv(tab) { var L = G.me.inv[tab]; if (!L) return; invSlots(tab); var S = L.slice().sort(function (a, b) { return itemNum(a.id) - itemNum(b.id) || a.pos - b.pos; }), out = [];
      S.forEach(function (it) { var D = MW.ITEMS[it.id], max = G.slotMax(D); if (D && D.type !== 'equip' && !D.rech) out.forEach(function (x) { if ((it.q || 1) > 0 && x.id === it.id && x.q < max) { var a = Math.min(it.q || 1, max - x.q); x.q += a; it.q = (it.q || 1) - a; } });
        if ((it.q == null ? 1 : it.q) > 0) out.push(it); });
      L.length = 0; out.forEach(function (x, n) { x.pos = n; L.push(x); }); UI.slotDirty = 1; G.snd('click'); G.save(); }
    // ==================== 裝備 ====================
    function mkEq() { var o = win('eq', A.equip.bg);
      o.slotAt = function (lx, ly) { var cc = Math.floor((lx - 5) / 33), r = Math.floor((ly - 35) / 33); for (var k in EQ_CELL) if (EQ_CELL[k][0] === cc && EQ_CELL[k][1] === r) return k; return null; };
      // 原著 PET HP／PET MP 格：把回復 HP／MP 的消耗道具拖進去，寵物就會在 HP／MP 低於「系統設定」的警告值時自動喝（雙擊取消）
      var PCELL = { hp: [4, 6], mp: [4, 5] };
      function petAt(lx, ly) { var cc = Math.floor((lx - 5) / 33), r = Math.floor((ly - 35) / 33); for (var k in PCELL) if (PCELL[k][0] === cc && PCELL[k][1] === r) return k; return null; }
      function petPot(k) { var C = G.me.pet && G.me.pet[k]; return C && C.on && C.id && MW.ITEMS[C.id] ? C.id : null; }
      o.body = function (c) { var me = G.me;
        Object.keys(EQ_CELL).forEach(function (k) { var it = EQV(k), p = EQ_CELL[k], x = 5 + p[0] * 33, y = 35 + p[1] * 33; if (!it || (WM.carry && WM.carry.kind === 'eq' && WM.carry.slot === k)) return; var ic = icon(it); if (ic) c.drawImage(ic, x + Math.round((32 - ic.width) / 2), y + 32 - ic.height); });
        Object.keys(PCELL).forEach(function (k) { var id = petPot(k); if (!id) return; var ic = icon({ id: id }), p = PCELL[k], x = 5 + p[0] * 33, y = 35 + p[1] * 33; if (ic) c.drawImage(ic, x + Math.round((32 - ic.width) / 2), y + 32 - ic.height); });
        // 原著：雙手武器沒有盾牌時盾牌格、穿套服時褲子格是紅的
        c.fillStyle = 'rgba(255,0,0,0.25)'; var two = me.eq.weapon && Math.floor(+String(me.eq.weapon.id).slice(1) / 100000) === 14;
        if (two && !me.eq.shield) c.fillRect(5 + 4 * 33, 35 + 3 * 33, 32, 32); if (me.eq.top && (MW.ITEMS[me.eq.top.id] || {}).set && !me.eq.bottom) c.fillRect(5 + 33, 35 + 4 * 33, 32, 32); };
      o.grab = function (lx, ly) { var k = o.slotAt(lx, ly), it = k && G.me.eq[k]; if (k && MW.CEQ && MW.CEQ.get(k)) return null; return it ? { kind: 'eq', slot: k, id: it.id, it: it, from: o } : null; };
      o.dbl = function (lx, ly) { var pk = petAt(lx, ly); if (pk) { if (petPot(pk)) { G.me.pet[pk].on = 0; G.snd('click'); G.save(); } return; } var k = o.slotAt(lx, ly); if (k && MW.CEQ && MW.CEQ.get(k)) { MW.CEQ.off(k); return; } if (k && G.me.eq[k]) { delete G.me.eq[k].pos; act('unequip', { 'data-s': k }); } };
      o.drop = function (lx, ly, c) { if (c.kind !== 'item') return; var k = o.slotAt(lx, ly), D = MW.ITEMS[c.id], pk = petAt(lx, ly);
        if (pk) { if (c.tab === 'use' && D && D[pk] > 0 && G.me.pet) { G.me.pet[pk] = G.me.pet[pk] || {}; G.me.pet[pk].id = c.id; G.me.pet[pk].on = 1; G.snd('click'); G.save(); } return; }
        if (c.tab === 'use' && D.scroll) { if (k && G.me.eq[k]) { UI.st.scroll = c.i; act('doScroll', { 'data-w': 'eq', 'data-k': k }); } return; }
        if (c.tab === 'equip') equipAt(c.i); };
      o.tip = function (lx, ly) { var pk = petAt(lx, ly), pid = pk && petPot(pk); if (pid) return { item: { id: pid } }; var k = o.slotAt(lx, ly), it = k && EQV(k); return it ? { item: it } : null; };
      return o; }
    // ==================== 能力 ====================
    function mkStat() { var o = win('stat', A.stat.bg); o.detail = false;
      ['str', 'dex', 'int', 'luk'].forEach(function (k, i) { o.btns.push(Btn(A.stat.up, 153, 247 + 18 * i, function () { act('ap', { 'data-k': k }); }, null, function () { return G.me.ap > 0; })); });
      ['hp', 'mp'].forEach(function (k, i) { o.btns.push(Btn(A.stat.up, 153, 117 + 18 * i, function () { }, null, function () { return false; })); });
      o.btns.push(Btn(A.stat.auto, 97, 197, function () { act('apauto'); }, function () { return G.me.job !== 'beginner'; }, function () { return G.me.ap > 0; }));
      o.btns.push(Btn(A.stat.detail, 121, 324, function () { o.detail = !o.detail; }));
      o.extra = function () { return o.detail ? { x: 170, y: 144, w: 177, h: 203 } : null; };
      o.under = function (c) { if (!o.detail) return; drawAt(c, A.stat.bg2, 170, 144);
        var me = G.me, r = G.atkRange(G.job().magic ? { magic: 1 } : null), V = G.statWin ? G.statWin() : [Math.round(r[0]) + ' ~ ' + Math.round(r[1]), G.total('def') + (G.buff ? G.buff('pdd') : 0), G.total('matk'), G.total('mdef'), Math.round(G.acc()), G.total('eva'), 0, Math.round(G.speedK() * 100) + '%', Math.round(G.jumpK() * 100) + '%'];
        V.forEach(function (v, i) { text(c, v, 170 + 77, 144 + 8 + 18 * i); }); };
      o.body = function (c) { var me = G.me, need = MW.expNeed(me.lv) || 1, jc = jobCode(), br = Math.floor(jc / 100);
        text(c, me.name, 61, 33); var jm = A.stat.jobMain[String(br)], js = (A.stat.jobSub[String(br)] || {})[String(jc)];
        if (jm && js) { drawAt(c, jm, 62, 53); text(c, '[', 62, 61, { size: 9, color: '#9c6563' }); drawAt(c, js, 65, 65); text(c, ']', 62 + 4 + js[3], 61, { size: 9, color: '#9c6563' }); } else text(c, G.job().n, 61, 55);
        text(c, me.lv, 61, 79); text(c, '-', 61, 96); text(c, Math.floor(me.hp) + ' / ' + G.hpMax(), 61, 115); text(c, Math.floor(me.mp) + ' / ' + G.mpMax(), 61, 133);
        text(c, me.exp + ' (' + Math.trunc(me.exp / need * 100) + '%)', 61, 151); text(c, me.fame || 0, 61, 169);
        text(c, me.ap, 85, 215, { align: 'right' });
        ['str', 'dex', 'int', 'luk'].forEach(function (k, i) { if ((GREY[br] || []).indexOf(k) >= 0) drawAt(c, A.stat.dis[k.toUpperCase()], 8, 244 + 18 * i);
          var tot = G.total(k), d = tot - me[k]; text(c, d ? tot + ' (' + me[k] + (d > 0 ? '+' : '') + d + ')' : tot, 61, 244 + 18 * i); }); };
      return o; }
    // ==================== 技能 ====================
    function mkSkill() { var o = win('skill', A.skill.bg); o.book = 0; o.first = 0;
      o.books = function () { var me = G.me, b = ['beginner']; if (me.job !== 'beginner') b.push(me.job); if (me.j2 && MW.JOBS[me.j2]) b.push(me.j2); if (me.j3 && MW.JOBS[me.j3]) b.push(me.j3); return b; };
      o.list = function () { var j = o.books()[o.book] || 'beginner'; return Object.keys(MW.SKILLS).filter(function (id) { return MW.SKILLS[id].job === j; }).sort(function (a, b) { return (MW.SKILLS[a].o || 0) - (MW.SKILLS[b].o || 0); }); };
      o.reqOk = function (id) { var rq = MW.SKILLS[id].req || {}; return Object.keys(rq).every(function (k) { return G.skillLv(k) >= rq[k]; }); };
      for (var i = 0; i < 4; i++) (function (i) { o.btns.push(Btn(A.skill.up, 131, 99 + i * 40 + 20, function () { var id = o.list()[o.first + i]; if (id) act('sp', { 'data-id': id }); },
        function () { return !!o.list()[o.first + i]; }, function () { var id = o.list()[o.first + i]; return id && G.me.sp > 0 && o.reqOk(id) && G.skillLv(id) < (MW.SKILLS[id].max || 20); })); })(i);
      o.rowAt = function (lx, ly, iconOnly) { var i = Math.floor((ly - 99) / 40), dy = ly - 99 - i * 40; if (i < 0 || i > 3) return -1; if (iconOnly ? lx < 9 || lx >= 43 || dy < 2 || dy >= 36 : lx < 7 || lx >= 130 || dy >= 38) return -1; return o.first + i < o.list().length ? o.first + i : -1; };
      o.body = function (c) { var B = o.books(); if (o.book >= B.length) o.book = 0; o.tabs = tabStrip(c, { on: A.skill.tabOn, off: A.skill.tabOff }, B.length, o.book, 34 * B.length, 23);
        var bk = A.book[String(JOBCODE[B[o.book]] || MW.JOBS[B[o.book]].id || 0)]; if (bk) drawAt(c, bk, 10, 57); text(c, MW.JOBS[B[o.book]].n, 105, 61, { align: 'center', color: '#fff', size: 11 });
        var L = o.list(); o.first = Math.max(0, Math.min(o.first, L.length - 4));
        for (var i = 0; i < 4; i++) { var id = L[o.first + i]; if (!id) continue; var y = 99 + i * 40, S2 = MW.SKILLS[id], ok = o.reqOk(id);
          drawAt(c, ok ? A.skill.row1 : A.skill.row0, 7, y); var ic = sicon(id, !ok); if (ic && !(WM.carry && WM.carry.kind === 'skill' && WM.carry.id === id)) c.drawImage(ic, 9, y + 2, 32, 32);
          var nm = S2.n; while (nm.length > 1 && tw(c, nm) > 80) nm = nm.slice(0, -1); text(c, nm === S2.n ? nm : nm + '..', 47, y + 3); text(c, G.skillLv(id), 47, y + 21);
          if (i < 3 && L[o.first + i + 1]) drawAt(c, A.skill.line, 7, y + 37); }
        scrollbar(c, A.basic.vscr4, 153, 99, 156, o.first, L.length, 4); text(c, G.me.sp, 110, 267, { align: 'right' }); };
      o.down = function (lx, ly) { var t = tabAt(o.tabs, lx, ly); if (t >= 0) { o.book = t; o.first = 0; G.snd('click'); return true; }
        var s = scrollHit(lx, ly, 153, 99, 156, o.first, o.list().length, 4); if (s !== null) { o.first = s; return true; } return false; };
      o.grab = function (lx, ly) { var r = o.rowAt(lx, ly, true), id = r >= 0 && o.list()[r]; if (!id || G.skillLv(id) <= 0 || MW.SKILLS[id].t === 'passive') return null; return { kind: 'skill', id: id, from: o }; };
      o.dbl = function (lx, ly) { var r = o.rowAt(lx, ly), id = r >= 0 && o.list()[r]; if (id && G.skillLv(id) > 0 && MW.SKILLS[id].t !== 'passive' && !G.pl.act) G.useSkill(id); };
      o.tip = function (lx, ly) { var r = o.rowAt(lx, ly), id = r >= 0 && o.list()[r]; return id ? { skill: id } : null; };
      o.wheel = function (d) { o.first = Math.max(0, Math.min(Math.max(0, o.list().length - 4), o.first + d)); };
      return o; }
    var BAR_H0 = 71;
    var MAKE = { inv: mkInv, eq: mkEq, stat: mkStat, skill: mkSkill };
    // ==================== 商店（UIWindow.img/Shop 463×339）、倉庫（UIWindow.img/Trunk 463×318） ====================
    var A5 = window.MW_UI5 || null, TABN5 = ['equip', 'use', 'setup', 'etc', 'cash'];
    function notice(msg) { dialog(msg, null, function () { }); var d = WM.dlg; d.btns = [Btn(A.basic.ok, 205, d.h - 30, function () { d.done(true); })]; }
    function ask(msg, def, max, done) { dialog(msg, { def: def }, function (ok, v) { if (ok && v >= 1) done(Math.min(v, max)); }); }
    function tabs5(c, labels, n, sel, span, y, fixed) { var T = A.basic.tab2, rects = [], width = fixed ? fixed - 8 : Math.trunc((span - (n - 1) * 8 - 8) / n), rem = fixed ? 0 : span - (width + 8) * n, x = 7;
      drawAt(c, T[sel === 0 ? 'left1' : 'left0'], 3, y);
      for (var i = 0; i < n; i++) { var size = width + (i < rem ? 1 : 0), on = i === sel, last = i === n - 1;
        drawAt(c, T[on ? 'fill1' : 'fill0'], x, y, size, 19); drawAt(c, T[last ? (on ? 'right1' : 'right0') : 'middle' + (on ? 1 : i + 1 === sel ? 2 : 0)], x + size, y);
        var lb = labels[String(i)]; if (lb) { c.globalAlpha = on ? 1 : 0.55; drawAt(c, lb, x + Math.trunc(size / 2) - Math.trunc(lb[3] / 2), y + 11 - Math.trunc(lb[4] / 2)); c.globalAlpha = 1; }
        rects.push([x, size + 8, y]); x += size + 8; } return rects; }
    // 原著 Basic.img/Tab3：倉庫的道具分頁
    function tabs3(c, labels, n, sel, x0, y0, span) { var T = A5.tab3, rects = [], w = Math.trunc((span - (n - 1) * 12 - 12) / n), extra = span - (w + 12) * n, x = 6;
      drawAt(c, T[sel === 0 ? 'left1' : 'left0'], x0, y0);
      for (var i = 0; i < n; i++) { var on = i === sel, last = i === n - 1, x1 = x; x += w + (extra-- > 0 ? 1 : 0);
        drawAt(c, T[on ? 'fill1' : 'fill0'], x0 + x1, y0, x - x1, 21); drawAt(c, T[last ? (on ? 'right1' : 'right0') : 'middle' + (on ? 1 : i + 1 === sel ? 2 : 0)], x0 + x, y0);
        var lb = labels[String(i)]; if (lb) { c.globalAlpha = on ? 1 : 0.55; drawAt(c, lb, x0 + x1 + Math.trunc((x - x1) / 2) - (lb[3] >> 1), y0 + 10 - (lb[4] >> 1) + 2); c.globalAlpha = 1; }
        rects.push([x0 + x1 - 6, x - x1 + 12, y0]); x += 12; } return rects; }
    function fit(c, s, w) { c.font = '12px ' + FONT; if (c.measureText(s).width <= w) return s; while (s && c.measureText(s + '..').width > w) s = s.slice(0, -1); return s + '..'; }
    function rowIcon(c, it, x, y) { var ic = icon(it); if (ic) c.drawImage(ic, x + Math.round((32 - ic.width) / 2), y + 32 - ic.height); }
    // 站著的角色（面向左）、NPC（原著圖原尺寸；flip＝面向右）
    function avatarAt(c, x, y) { var me = G.me; if (!MW.DOLL || !MW.AV) return; var lk = MW.AV.withEquip(MW.AV.fix(me.look, me.g), me.eq);
      c.save(); c.translate(x, y); c.scale(-1, 1); try { MW.DOLL.draw(c, { g: me.g, anim: 'stand', t: G.t, look: lk, behind: 1, blinkT: G.t % 4.3 }); } catch (e) { } c.restore(); }
    function npcAt(c, key, x, y, flip) { var D = MW.NPCS[key]; if (!D) return;
      if (D.look) { c.save(); c.translate(x, y + 1); c.scale((D.f || -1) * (flip ? -1 : 1), 1); try { MW.DOLL.draw(c, { g: D.look.g, anim: 'stand', t: G.t, look: D.look }); } catch (e) { } c.restore(); return; }
      var art = (window.MWA.npcs || {})[D.art], I = G.img.npc && G.img.npc[D.art]; if (!art || !I) return; var f = Math.floor(G.t * (art.fps || 6)) % (art.n || 1);
      c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(I, f * art.w, 0, art.w, art.h, -art.foot[0], -art.foot[1], art.w, art.h); c.restore(); }
    function invTab(D) { return D.type === 'equip' || D.type === 'use' || D.type === 'setup' || D.type === 'cash' ? D.type : 'etc'; }
    function stackable(D) { return D.type !== 'equip' && !D.rech; }
    function sellPrice(it) { var D = MW.ITEMS[it.id]; return D.rech ? (D.price || 0) + Math.ceil((it.q || 0) * (D.unit || 0)) : (D.price || 0); }   // 原著：賣價＝道具資料的 price（飛鏢、子彈另加 數量×unitPrice）
    // ---------- 商店 ----------
    function mkShop(key, npc) { var SH = MW.SHOPS[key], o = win('shop', A5.shop.bg); o.btns = []; o.key = key; o.npc = npc; o.btab = 0; o.tab = 'use'; o.fb = [0, 0]; o.fs = 0; o.selB = -1; o.selS = -1;
      var me = G.me, ROWS = 5;
      o.all = SH.items.filter(function (id) { return MW.ITEMS[id]; });
      o.must = o.all.filter(function (id) { var D = MW.ITEMS[id], q = D.req || {}; if (D.type !== 'equip' || Math.abs(me.lv - (q.lv || 0)) > 5) return false; if (q.job && [].concat(q.job).indexOf(me.job) < 0) return false;
        var gd = Math.floor(+(D.art || String(id).slice(1)) / 1000) % 10; return gd > 1 || (gd === 0) === (me.g !== 'f'); });
      if (o.must.length) o.btab = 1;
      o.goods = function () { return o.btab === 1 ? o.must : o.all; };
      o.price = function (id) { return (SH.price && SH.price[id]) || MW.ITEMS[id].price || 0; };
      o.canRech = o.all.some(function (id) { return MW.ITEMS[id].rech; });
      o.mine = function () { return (me.inv[o.tab] || []).map(function (it, i) { return { it: it, i: i }; }).filter(function (r) { var D = MW.ITEMS[r.it.id]; return D && !D.quest && !D.notSale && o.tab !== 'cash'; })
        .map(function (r) { var D = MW.ITEMS[r.it.id]; r.price = sellPrice(r.it); r.rech = o.canRech && D.rech ? Math.ceil((G.slotMax(D) - (r.it.q || 0)) * (D.unit || 0)) : 0; return r; }); };
      o.btns.push(Btn(A5.shop.exit, 142, 15, function () { closeShop(); }));
      o.btns.push(Btn(A5.shop.buy, 142, 35, function () { o.buy(); }));
      o.btns.push(Btn(A5.shop.sell, 372, 35, function () { o.sell(); }));
      for (var r = 0; r < ROWS; r++) (function (r) { o.btns.push(Btn(A5.shop.rech, 404, 127 + r * 40, function () { o.selS = o.fs + r; o.selB = -1; o.recharge(); }, function () { var x = o.mine()[o.fs + r]; return !!(x && x.rech > 0); })); })(r);
      o.body = function (c) { npcAt(c, o.npc, 56, 76, true); avatarAt(c, 285, 76);
        text(c, me.meso.toLocaleString('en-US'), 447, 65, { align: 'right' });
        c.save(); c.translate(2, 0); o.btabs = tabs5(c, A5.shop.tabBuy, o.must.length ? 2 : 1, o.btab, 222, 95, 50); c.restore();
        c.save(); c.translate(232, 0); o.stabs = tabs5(c, A5.shop.tabSell, 5, TABN5.indexOf(o.tab), 222, 95); c.restore();
        var G0 = o.goods(); o.fb[o.btab] = Math.max(0, Math.min(o.fb[o.btab], G0.length - ROWS)); var fb = o.fb[o.btab];
        for (var i = 0; i < ROWS && fb + i < G0.length; i++) { var id = G0[fb + i], y = 148 + i * 40, D = MW.ITEMS[id];
          if (fb + i === o.selB) drawAt(c, A5.shop.select, 43, y - 21);
          rowIcon(c, { id: id }, 8, y - 19); text(c, fit(c, D.n, 152), 49, y - 19);
          drawAt(c, A5.shop.meso, 49, y - 1); text(c, o.price(id).toLocaleString('en-US') + '楓幣', 64, y + 1); }
        scrollbar(c, A.basic.vscr, 210, 127, 194, fb, G0.length, ROWS);
        var M = o.mine(); o.fs = Math.max(0, Math.min(o.fs, M.length - ROWS));
        for (var j = 0; j < ROWS && o.fs + j < M.length; j++) { var x = M[o.fs + j], yy = 146 + j * 40;
          if (o.fs + j === o.selS) drawAt(c, A5.shop.select, 273, yy - 19);
          rowIcon(c, x.it, 238, yy - 17); if (o.tab !== 'equip') count(c, x.it.q || 1, 236, yy + 1);
          text(c, fit(c, G.itemName(x.it), 152), 279, yy - 17); text(c, x.rech > 0 ? x.price.toLocaleString('en-US') + ' 楓幣 / 充值：' + x.rech : x.price.toLocaleString('en-US') + '楓幣', 279, yy + 1); }
        scrollbar(c, A.basic.vscr, 441, 127, 194, o.fs, M.length, ROWS); };
      o.rowAt = function (lx, ly, left) { var x0 = left ? 6 : 236; if (lx < x0 || lx >= x0 + 162 || ly < 127) return -1; var i = Math.floor((ly - 127) / 40); if (i >= ROWS || (ly - 127) % 40 >= 35) return -1;
        var k = (left ? o.fb[o.btab] : o.fs) + i; return k < (left ? o.goods().length : o.mine().length) ? k : -1; };
      o.down = function (lx, ly) { var t = tabAt(o.btabs, lx - 2, ly); if (t >= 0) { if (t !== o.btab) { o.btab = t; o.selB = -1; G.snd('click'); } return true; }
        t = tabAt(o.stabs, lx - 232, ly); if (t >= 0) { if (TABN5[t] !== o.tab) { o.tab = TABN5[t]; o.fs = 0; o.selS = -1; G.snd('click'); } return true; }
        var s = scrollHit(lx, ly, 210, 127, 194, o.fb[o.btab], o.goods().length, ROWS); if (s !== null) { o.fb[o.btab] = s; return true; }
        s = scrollHit(lx, ly, 441, 127, 194, o.fs, o.mine().length, ROWS); if (s !== null) { o.fs = s; return true; }
        var b = o.rowAt(lx, ly, true); if (b >= 0) { o.selB = b; o.selS = -1; return false; }
        var v = o.rowAt(lx, ly, false); if (v >= 0) { o.selS = v; o.selB = -1; } return false; };
      o.dbl = function (lx, ly) { var b = o.rowAt(lx, ly, true); if (b >= 0 && b === o.selB) { o.buy(); return; } var v = o.rowAt(lx, ly, false); if (v >= 0 && v === o.selS) o.sell(); };
      o.wheel = function (d) { if (WM.mouse.x - o.x < 230) o.fb[o.btab] = Math.max(0, Math.min(o.goods().length - ROWS, o.fb[o.btab] + d)); else o.fs = Math.max(0, Math.min(o.mine().length - ROWS, o.fs + d)); };
      o.tip = function (lx, ly) { var b = o.rowAt(lx, ly, true); if (b >= 0) return { item: { id: o.goods()[b] } }; var v = o.rowAt(lx, ly, false); return v >= 0 ? { item: o.mine()[v].it } : null; };
      o.drop = function (lx, ly, cr) { if (cr.kind === 'item' && cr.tab === o.tab || cr.kind === 'item') { o.tab = cr.tab; var M = o.mine(); for (var i = 0; i < M.length; i++) if (M[i].it === cr.it) { o.selS = i; o.selB = -1; o.sell(); return; } } };
      o.buy = function () { var id = o.goods()[o.selB]; if (!id) return; var D = MW.ITEMS[id], p = o.price(id), lim = D.req && D.req.lv;
        function go(n) { if (p * n > me.meso) { notice('楓幣不足。'); return; } var it = G.mkItem(id); if (D.type !== 'equip') it.q = D.rech ? G.slotMax(D) : n;
          if (!G.addItem(it)) { notice('請確認背包是否有空位。'); return; } me.meso -= p * n; G.snd('buy'); UI.slotDirty = 1; G.save();
          o.tab = invTab(D); var M = o.mine(); for (var i = M.length - 1; i >= 0; i--) if (M[i].it.id === id) { o.selS = i; o.fs = Math.max(0, Math.min(i, Math.max(o.fs, i - ROWS + 1))); break; } }
        if (stackable(D)) ask('要購買幾個？', 1, Math.max(1, Math.min(G.slotMax(D), Math.floor(me.meso / Math.max(1, p)) || 1)), go);
        else dialog('確定要購買嗎？', null, function (ok) { if (ok) go(1); }); };
      o.sell = function () { var r = o.mine()[o.selS]; if (!r) return; var D = MW.ITEMS[r.it.id], it = r.it;
        function go(n) { var L = me.inv[o.tab], k = L.indexOf(it); if (k < 0) return; n = Math.min(n, it.q || 1); me.meso += D.rech ? r.price : r.price * n; if (!D.rech && (it.q || 1) > n) it.q -= n; else L.splice(k, 1);
          G.snd('buy'); UI.slotDirty = 1; G.save(); if (o.selS >= o.mine().length) o.selS = o.mine().length - 1; }
        if (stackable(D) && (it.q || 1) > 1) ask('要賣出幾個？', it.q, it.q, go);
        else dialog('確定要賣出嗎？', null, function (ok) { if (ok) go(1); }); };
      o.recharge = function () { var r = o.mine()[o.selS]; if (!r || !(r.rech > 0)) return; dialog('確定要充值嗎？', null, function (ok) { if (!ok) return; if (me.meso < r.rech) { notice('楓幣不足。'); return; }
        me.meso -= r.rech; r.it.q = G.slotMax(MW.ITEMS[r.it.id]); G.snd('buy'); UI.slotDirty = 1; G.save(); }); };
      return o; }
    function closeShop() { close('shop'); }
    // ---------- 倉庫 ----------
    var TRUNK_PUT = 100, TRUNK_GET = 0;   // 原著倉庫：存放 100 楓幣、取出免費（伺服器預設值；Npc.wz 讀不到 trunkPut／trunkGet）
    function mkTrunk(npc) { var o = win('trunk', A5.trunk.bg); o.btns = []; o.npc = npc; o.tab = 'equip'; o.first = [0, 0]; o.sel = { side: -1, idx: -1 };
      var me = G.me, st = me.store = me.store || { items: [], meso: 0 }; st.slots = 48;   /* 倉庫格子直接開到原著上限 48 格 */
      var L = { rows: 5, y: 87, bar: 210, barY: 88, barH: 197 }, Rr = { rows: 4, y: 127, bar: 441, barY: 127, barH: 158 };
      o.mine = function () { return (me.inv[o.tab] || []).map(function (it, i) { return { it: it, i: i }; }).filter(function (r) { var D = MW.ITEMS[r.it.id]; return D && !D.quest && !D.untrade && o.tab !== 'cash'; }); };
      o.btns.push(Btn(A5.trunk.exit, 154, 15, function () { close('trunk'); }));
      o.btns.push(Btn(A5.trunk.get, 154, 35, function () { o.take(); }));
      o.btns.push(Btn(A5.trunk.sort, 189, 64, function () { st.items.sort(function (a, b) { var x = TABN5.indexOf(invTab(MW.ITEMS[a.id] || {})), y = TABN5.indexOf(invTab(MW.ITEMS[b.id] || {})); return x - y || String(a.id).localeCompare(String(b.id)); }); o.sel = { side: -1, idx: -1 }; G.save(); }));
      o.btns.push(Btn(A5.trunk.put, 384, 15, function () { o.store(); }));
      o.btns.push(Btn(A5.trunk.outCoin, 5, 294, function () { if (st.meso < 1) return; ask('要領出多少楓幣？', st.meso, st.meso, function (v) { st.meso -= v; me.meso += v; G.snd('buy'); G.save(); }); }));
      o.btns.push(Btn(A5.trunk.inCoin, 236, 294, function () { if (me.meso < 1) return; ask('要存入多少楓幣？', me.meso, me.meso, function (v) { me.meso -= v; st.meso += v; G.snd('buy'); G.save(); }); }));
      function row(c, X, top, it) { rowIcon(c, it, X.icon, top + 2); var D = MW.ITEMS[it.id]; if (D && D.type !== 'equip' && (it.q || 1) > 1) count(c, it.q, X.icon - 2, top + 22); text(c, fit(c, G.itemName(it), 141), X.name, top + 2); }
      o.body = function (c) { npcAt(c, o.npc, 53, 76, false); avatarAt(c, 288, 75);
        o.tabs = tabs3(c, A5.trunk.tab, 5, TABN5.indexOf(o.tab), 235, 92, 222);
        o.first[0] = Math.max(0, Math.min(o.first[0], Math.max(st.slots, st.items.length) - L.rows));
        for (var i = 0; i < L.rows; i++) { var k = o.first[0] + i, top = L.y + i * 40, it = st.items[k];
          if (o.sel.side === 0 && k === o.sel.idx) drawAt(c, A5.trunk.select, 43, top); else if (k < st.slots) drawAt(c, A5.trunk.en, 6, top);
          if (it) row(c, { icon: 9, name: 50 }, top, it); }
        scrollbar(c, A.basic.vscr4, L.bar, L.barY, L.barH, o.first[0], Math.max(st.slots, st.items.length), L.rows);
        var M = o.mine(); o.first[1] = Math.max(0, Math.min(o.first[1], M.length - Rr.rows));
        for (var j = 0; j < Rr.rows && o.first[1] + j < M.length; j++) { var t2 = Rr.y + j * 40; if (o.sel.side === 1 && o.first[1] + j === o.sel.idx) drawAt(c, A5.trunk.select, 273, t2); row(c, { icon: 238, name: 279 }, t2, M[o.first[1] + j].it); }
        scrollbar(c, A.basic.vscr4, Rr.bar, Rr.barY, Rr.barH, o.first[1], M.length, Rr.rows);
        text(c, st.meso.toLocaleString('en-US'), 190, 297, { align: 'right' }); text(c, me.meso.toLocaleString('en-US'), 418, 297, { align: 'right' }); };
      o.rowAt = function (lx, ly, side) { var X = side ? Rr : L, h = side ? [236, 398] : [7, 169]; if (lx < h[0] || lx > h[1] || ly < X.y) return -1; var i = Math.floor((ly - X.y) / 40); if (i >= X.rows || (ly - X.y) % 40 >= 35) return -1; return o.first[side] + i; };
      o.down = function (lx, ly) { var t = -1; for (var q = 0; q < (o.tabs || []).length; q++) { var r = o.tabs[q]; if (lx >= r[0] && lx < r[0] + r[1] && ly >= 92 && ly < 113) t = q; }
        if (t >= 0) { if (TABN5[t] !== o.tab) { o.tab = TABN5[t]; o.first[1] = 0; if (o.sel.side === 1) o.sel = { side: -1, idx: -1 }; G.snd('click'); } return true; }
        var cnt = [Math.max(st.slots, st.items.length), o.mine().length];
        for (var side = 0; side < 2; side++) { var X = side ? Rr : L, s = scrollHit(lx, ly, X.bar, X.barY, X.barH, o.first[side], cnt[side], X.rows); if (s !== null) { o.first[side] = s; return true; }
          var rr = o.rowAt(lx, ly, side); if (rr >= 0 && rr < (side ? cnt[1] : st.items.length)) { o.sel = { side: side, idx: rr }; return false; } } return false; };
      o.dbl = function (lx, ly) { for (var side = 0; side < 2; side++) { var r = o.rowAt(lx, ly, side); if (r < 0 || o.sel.side !== side || o.sel.idx !== r) continue; if (side === 0) o.take(); else o.store(); return; } };
      o.wheel = function (d) { var side = WM.mouse.x - o.x < 230 ? 0 : 1, X = side ? Rr : L, n = side ? o.mine().length : Math.max(st.slots, st.items.length); o.first[side] = Math.max(0, Math.min(n - X.rows, o.first[side] + d)); };
      o.tip = function (lx, ly) { var l = o.rowAt(lx, ly, 0); if (l >= 0 && st.items[l]) return { item: st.items[l] }; var r = o.rowAt(lx, ly, 1), M = o.mine(); return r >= 0 && M[r] ? { item: M[r].it } : null; };
      o.drop = function (lx, ly, cr) { if (cr.kind !== 'item') return; o.tab = cr.tab; var M = o.mine(); for (var i = 0; i < M.length; i++) if (M[i].it === cr.it) { o.sel = { side: 1, idx: i }; o.store(); return; } };
      o.take = function () { var it = o.sel.side === 0 ? st.items[o.sel.idx] : null; if (!it) return;
        dialog(TRUNK_GET > 0 ? '取出需要 ' + TRUNK_GET + ' 楓幣，確定要取出嗎？' : '確定要從倉庫取出道具嗎？', null, function (ok) { if (!ok) return; var k = st.items.indexOf(it); if (k < 0) return;
          if (me.meso < TRUNK_GET) { notice('楓幣不足。'); return; } if (!G.addItem(it)) { notice('請確認背包是否有空位。'); return; }
          delete it.pos; st.items.splice(k, 1); me.meso -= TRUNK_GET; o.sel = { side: -1, idx: -1 }; o.tab = invTab(MW.ITEMS[it.id] || {}); G.snd('click'); UI.slotDirty = 1; G.save(); }); };
      o.store = function () { var r = o.sel.side === 1 ? o.mine()[o.sel.idx] : null; if (!r) return; var it = r.it, D = MW.ITEMS[it.id], tab = o.tab;
        function go(n) { if (st.items.length >= st.slots) { notice('倉庫已滿。'); return; } if (me.meso < TRUNK_PUT) { notice('楓幣不足。'); return; } var Lv = me.inv[tab], k = Lv.indexOf(it); if (k < 0) return; n = Math.min(n, it.q || 1);
          var out = it; if (stackable(D) && (it.q || 1) > n) { out = {}; Object.keys(it).forEach(function (kk) { out[kk] = it[kk]; }); out.q = n; it.q -= n; } else Lv.splice(k, 1);
          var same = stackable(D) && st.items.filter(function (x) { return x.id === out.id; })[0]; if (same) same.q = (same.q || 1) + (out.q || 1); else st.items.push(out);
          me.meso -= TRUNK_PUT; o.sel = { side: -1, idx: -1 }; G.snd('click'); UI.slotDirty = 1; G.save(); }
        function conf(n) { dialog(TRUNK_PUT > 0 ? '存放需要 ' + TRUNK_PUT + ' 楓幣，確定要存放嗎？' : '確定要存放道具嗎？', null, function (ok) { if (ok) go(n); }); }
        if (stackable(D) && (it.q || 1) > 1) ask('要存放幾個？', it.q, it.q, conf); else conf(1); };
      return o; }
    function openSpecial(o) { ['shop', 'trunk'].forEach(close); WM.list.push(o); place(o); G.snd('click'); }
    MW.V83WIN_SHOP = function (key, npc) { if (A5 && MW.SHOPS[key]) openSpecial(mkShop(key, npc)); };
    MW.V83WIN_TRUNK = function (npc) { if (A5) openSpecial(mkTrunk(npc)); };
    // 舊的商店、倉庫 DOM 視窗 → 原著視窗
    var r0 = UI.render; UI.render = function () { var S = UI.st, N = S.npc && MW.NPCS[S.npc];
      if (A5 && S.win === 'shop' && S.shop && MW.SHOPS[S.shop]) { var key = S.shop, npc = S.npc || 'o' + String(key).replace(/^s/, ''); S.win = null; S.shop = null; $('winhost').innerHTML = ''; MW.V83WIN_SHOP(key, npc); return; }
      if (A5 && (S.win === 'storage' || S.win === 'npc' && N && N.storage && !N.shop && !N.job && !N.taxi)) { var nk = S.npc; S.win = null; S.storage = 0; S.npc = null; $('winhost').innerHTML = ''; MW.V83WIN_TRUNK(nk); return; }
      return r0.apply(this, arguments); };
    // ---------- 開關 ----------
    function find(n) { for (var i = 0; i < WM.list.length; i++) if (WM.list[i].name === n) return WM.list[i]; return null; }
    function place(o) { var W = BS.W, H = BS.H; if (!POS[o.name] && !o.placed) { o.placed = 1; var def = { stat: 10, skill: 190, eq: W - 175 * 2 - 20, inv: W - 175 - 10, shop: (W - 463) / 2, trunk: (W - 463) / 2 }; o.x = Math.round(o.defX != null ? o.defX() : def[o.name]); o.y = o.defY != null ? o.defY() : o.name === 'shop' ? Math.max(0, Math.round((H - BAR_H0 - 339) / 2)) : 60; }
      o.x = Math.max(-o.w + 40, Math.min(W - 40, o.x)); o.y = Math.max(0, Math.min(H - 40, o.y)); }
    function open(n) { var o = find(n); if (o) { front(o); return; } o = MAKE[n](); place(o); WM.list.push(o); G.snd('click'); }
    function close(n) { WM.list = WM.list.filter(function (o) { return o.name !== n; }); if (WM.tapTip && WM.tapTip.win && WM.tapTip.win.name === n) WM.tapTip = null; }
    function front(o) { WM.list = WM.list.filter(function (x) { return x !== o; }); WM.list.push(o); }
    var o0 = UI.open; UI.open = function (w) { if (MAKE[w] && !UI.st.shop && !UI.st.storage) { if (find(w)) close(w); else open(w); return; } return o0.apply(this, arguments); };
    window.addEventListener('keydown', function (e) { if (e.code !== 'Escape' || UI.st.win || !WM.list.length) return; if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (WM.dlg) { WM.dlg.done(false); return; } close(WM.list[WM.list.length - 1].name); });
    // ---------- 畫 ----------
    var d0 = R.draw;
    R.draw = function (dt) { d0.apply(this, arguments); try { paint(); } catch (e) { console.error(e); } };
    function paint() { if (!G.map || !G.me) return; var c = R.cx, U = BS.U; c.save(); c.setTransform(R.scale * U, 0, 0, R.scale * U, 0, 0); c.imageSmoothingEnabled = false;
      WM.list.forEach(function (o) { place(o); c.save(); c.translate(o.x, o.y); if (o.under) o.under(c); drawAt(c, o.bg, 0, 0); o.body(c); o.btns.forEach(function (b) { drawBtn(c, o, b); }); c.restore(); });
      if (WM.dlg) WM.dlg.draw(c);
      var cr = WM.carry; if (cr && cr.moved) { var ci = cr.img ? cr.img : cr.kind === 'skill' ? img(MW.ICON.skill(cr.id)) : icon(cr.it); if (ci) { c.globalAlpha = 0.6; c.drawImage(ci, WM.mouse.x - 16, WM.mouse.y - 16, 32, 32); c.globalAlpha = 1; } }
      else { var t = WM.tapTip || hoverTip(); WM.tipBox = null; if (t) tooltip(c, t, WM.tipAt || WM.mouse); }
      c.restore(); hideCtl(); }
    // 手機按鍵蓋到視窗、說明框、提示框時先藏起來（不會擋到點選）
    var lastRects = '';
    function hideCtl() { var k = R.scale * BS.U / R.dpr, rs = WM.list.map(function (o) { var ex = o.extra && o.extra(); return [o.x, o.y, o.w + (ex ? ex.x + ex.w - o.w : 0), Math.max(o.h, ex ? ex.y + ex.h : 0)]; });
      if (WM.dlg) rs.push([WM.dlg.x, WM.dlg.y, WM.dlg.w, WM.dlg.h]); if (WM.tipBox) rs.push(WM.tipBox);
      var key = JSON.stringify(rs); if (key === lastRects) return; lastRects = key;
      [].forEach.call(document.querySelectorAll('#touch .ctl'), function (el) { var b = el.getBoundingClientRect(), hit = rs.some(function (r) { return b.right > r[0] * k && b.left < (r[0] + r[2]) * k && b.bottom > r[1] * k && b.top < (r[1] + r[3]) * k; }); el.style.visibility = hit ? 'hidden' : ''; }); }
    function hoverTip() { if (WM.touch || WM.mouse.x < 0) return null; var o = top(WM.mouse.x, WM.mouse.y); if (!o || !o.tip) return null; var t = o.tip(WM.mouse.x - o.x, WM.mouse.y - o.y); WM.tipAt = null; return t; }
    // ---------- 道具說明框（原著 ToolTip） ----------
    var TITLE_C = { 1: '#fff', 2: '#fdf514', 3: '#ff8a18', 4: '#bcbcbc', 5: '#5ca1ff', 6: '#c261ff' }, LABEL = '#fae8cb', ORANGE = '#ff8a18';
    var CAT = { hat: '帽子', face: '臉飾', eye: '眼飾', ear: '耳環', top: '上衣', bottom: '褲／裙', shoes: '鞋子', gloves: '手套', shield: '盾牌', cape: '披風', ring: '戒指', pendant: '墜飾' };
    var WCAT = { sword: '單手劍', axe: '單手斧', blunt: '單手棍', dagger: '短劍', wand: '短杖', staff: '長杖', sword2: '雙手劍', axe2: '雙手斧', blunt2: '雙手棍', spear: '槍', polearm: '矛', bow: '弓', xbow: '弩', claw: '拳套', knuckle: '指虎', gun: '火槍' };
    var SPD = ['最快', '最快', '較快', '較快', '快', '快', '普通', '慢', '慢', '較慢', '較慢', '最慢', '最慢'];
    var STATN = [['str', '力量'], ['dex', '敏捷'], ['int', '智力'], ['luk', '幸運'], ['hpMax', 'HP'], ['mpMax', 'MP'], ['watk', '攻擊力', 1], ['matk', '魔法攻擊力', 1], ['def', '物理防禦力', 1], ['mdef', '魔法防禦力', 1], ['acc', '命中率'], ['eva', '迴避率'], ['speed', '移動速度'], ['jump', '跳躍力']];
    function frame(c, x, y, w, h) { c.fillStyle = 'rgba(0,0,64,0.627)'; c.fillRect(x + 1, y, w - 2, 1); c.fillRect(x, y + 1, w, h - 2); c.fillRect(x + 1, y + h - 1, w - 2, 1);
      c.fillStyle = '#fff'; c.fillRect(x + 1, y + 2, 1, h - 4); c.fillRect(x + w - 2, y + 2, 1, h - 4); c.fillRect(x + 2, y + 1, w - 4, 1); c.fillRect(x + 2, y + h - 2, w - 4, 1); }
    function wrap(c, s, width, size) { var out = [], line = '', x = 0; c.font = (size || 12) + 'px ' + FONT; String(s || '').replace(/\\n/g, '\n').split('').forEach(function (ch) { if (ch === '\n') { out.push(line); line = ''; return; } var w = c.measureText(line + ch).width; if (w > width && line) { out.push(line); line = ch; } else line += ch; }); if (line) out.push(line); return out; }
    function digits(c, set, n, x, y) { String(n).split('').forEach(function (ch) { var d = set[ch]; if (d) { draw(c, d, x, y); x += d[3] + 1; } }); }
    function place2(at, w, h) { var x = at.x + 14, y = at.y + 14; if (x + w > BS.W - 2) x = Math.max(2, at.x - w - 6); if (y + h > BS.H - 2) y = Math.max(2, BS.H - h - 2); WM.tipBox = [x, y, w, h]; return [x, y]; }
    function tooltip(c, t, at) { if (t.skill) return skillTip(c, t.skill, at); var it = t.item, D = MW.ITEMS[it.id]; if (!D) return; if (D.type === 'equip') equipTip(c, it, D, at); else itemTip(c, it, D, at); }
    function equipTip(c, it, D, at) { var me = G.me, req = D.req || {}, base = D.s || {}, s = it.s || base, title = G.itemName(it), rows = [], W = 236;
      var diff = 0; STATN.forEach(function (k) { var d = (s[k[0]] || 0) - (base[k[0]] || 0); diff += k[0] === 'hpMax' || k[0] === 'mpMax' ? Math.trunc(d / 10) : d; });
      var col = it.ok > 0 ? 3 : diff < 0 ? 4 : diff >= 40 ? 2 : diff >= 23 ? 6 : diff >= 6 ? 5 : 1;
      rows.push(['類別：', D.wt ? WCAT[D.wt] || '' : CAT[D.slot] || '']); if (D.wt) rows.push(['攻擊速度：', SPD[D.spd == null ? 6 : D.spd] || '普通']);
      STATN.forEach(function (k) { var v = s[k[0]] || 0; if (v > 0) rows.push([k[1] + '：', k[2] ? ' ' + v : ' +' + v]); });
      if (D.upg) rows.push(['可升級次數：', ' ' + (it.upg == null ? D.upg : it.upg)]);
      var tags = [D.only ? '唯一道具' : '', D.untrade ? '不可交換' : ''].filter(Boolean).join('、'), desc = wrap(c, D.d || '', 208), tagH = tags ? 19 : 0;
      W = Math.max(W, Math.ceil(tw(c, title, { bold: true })) + 30); rows.forEach(function (r) { W = Math.max(W, Math.ceil(tw(c, r[0] + r[1], { size: 11 })) + 30); });
      var H = tagH + 166 + rows.length * 15 + (desc.length ? desc.length * 16 + 4 : 0), p = place2(at, W, H), x = p[0], y = p[1];
      frame(c, x, y, W, H); draw(c, A.tt.dot['0'], x + 10, y + 14); text(c, title, x + 18, y + 9, { bold: true, color: TITLE_C[col] });
      if (tags) text(c, tags, x + W / 2, y + 28, { align: 'center', color: ORANGE });
      var by = y + tagH; c.fillStyle = '#fff'; c.fillRect(x + 10, by + 32, 68, 68); var ic = icon(it); if (ic) c.drawImage(ic, x + 12 + Math.round((64 - ic.width * 2) / 2), by + 98 - ic.height * 2, ic.width * 2, ic.height * 2);
      [['reqLEV', req.lv || 0, me.lv], ['reqSTR', req.str || 0, G.total('str')], ['reqDEX', req.dex || 0, G.total('dex')], ['reqINT', req.int || 0, G.total('int')], ['reqLUK', req.luk || 0, G.total('luk')], ['reqPOP', 0, 0]].forEach(function (q, i) {
        var set = q[1] <= q[2] ? A.tt.can : A.tt.cannot, ry = by + 32 + 12 * i; draw(c, set[q[0]], x + 94, ry); if (q[0] === 'reqPOP') draw(c, A.tt.can.none, x + 144, ry); else digits(c, set, q[1], x + 144, ry); });
      draw(c, A.tt.grow.itemLEV, x + 94, by + 104); draw(c, A.tt.grow.itemEXP, x + 94, by + 116); draw(c, A.tt.grow.none, x + 148, by + 104); draw(c, A.tt.grow.none, x + 148, by + 116);
      var jobs = req.job ? [].concat(req.job) : null; [['beginner', null, 10], ['warrior', 'sword', 52], ['magician', 'arcane', 92], ['bowman', 'ranger', 132], ['thief', 'shade', 171], ['pirate', 'brawler', 197]].forEach(function (j) {
        var ok = j[1] ? !jobs || jobs.indexOf(j[1]) >= 0 : !jobs; draw(c, (ok ? A.tt.can : A.tt.cannot)[j[0]], x + j[2], by + 133); });
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x + 10, by + 152, W - 20, 1);
      rows.forEach(function (r, i) { var ry = by + 158 + 15 * i; draw(c, A.tt.dot['1'], x + 10, ry + 5); text(c, r[0], x + 16, ry, { size: 11, color: LABEL }); text(c, r[1], x + 16 + tw(c, r[0], { size: 11 }), ry, { size: 11, bold: true, color: '#fff' }); });
      desc.forEach(function (l, i) { text(c, l, x + 10, by + 162 + rows.length * 15 + i * 16, { color: '#fff' }); }); }
    function itemTip(c, it, D, at) { var title = G.itemName(it), W = Math.max(290, Math.ceil(tw(c, title, { bold: true })) + 30), desc = wrap(c, D.d || '', W - 115), rl = (D.ammo && D.ammo.lv) || (D.chair && D.chair.lv) || 0;
      var tags = [D.only ? '唯一道具' : '', D.untrade ? '不可交換' : '', D.quest ? '任務道具' : ''].filter(Boolean).join('、'), head = tags ? 19 : 0, top = head + (rl ? 44 : 32);
      var H = Math.max(head + 116 + (rl ? 12 : 0), top + desc.length * 16 + 10), p = place2(at, W, H), x = p[0], y = p[1];
      frame(c, x, y, W, H); draw(c, A.tt.dot['0'], x + 10, y + 14); text(c, title, x + 18, y + 9, { bold: true, color: '#fff' }); if (tags) text(c, tags, x + W / 2, y + 28, { align: 'center', color: ORANGE });
      c.fillStyle = '#fff'; c.fillRect(x + 10, y + head + 32, 68, 68); var ic = icon(it); if (ic) c.drawImage(ic, x + 12 + Math.round((64 - ic.width * 2) / 2), y + head + 98 - ic.height * 2, ic.width * 2, ic.height * 2);
      if (rl) { var set = rl <= G.me.lv ? A.tt.can : A.tt.cannot; draw(c, set.reqLEV, x + 92, y + head + 32); digits(c, set, rl, x + 142, y + head + 32); }
      desc.forEach(function (l, i) { text(c, l, x + 92, y + top + i * 16, { color: '#fff' }); }); }
    function skillInfo(S2, l) { if (l <= 0) return ''; var info = S2.t === 'attack' ? (S2.fix ? '固定傷害 ' + S2.fix(l) : S2.magic ? '魔攻 ' + S2.mad(l) : '傷害 ' + S2.dmg(l) + '%') + ' ×' + S2.hits + ((S2.mobsT ? S2.mobsT(l) : S2.mobs) > 1 ? '，最多 ' + (S2.mobsT ? S2.mobsT(l) : S2.mobs) + ' 隻' : '') + '，MP ' + S2.mp(l) + (S2.hpCon ? '、HP ' + S2.hpCon(l) : '')
        : S2.t === 'buff' || S2.t === 'debuff' || S2.t === 'area' ? '持續 ' + S2.dur(l) + ' 秒，MP ' + S2.mp(l) : S2.t !== 'passive' && S2.mp ? 'MP ' + S2.mp(l) : '被動技能'; return info; }
    function skillTip(c, id, at) { var S2 = MW.SKILLS[id], lv = G.skillLv(id), max = S2.max || 20, desc = wrap(c, S2.d || '', 218), n = Math.max(0, desc.length - 4), lines = [];
      if (lv > 0) lines.push([1, '[目前等級 ' + lv + ']'], [0, skillInfo(S2, lv)]); if (lv < max) lines.push([1, '[下一個等級 ' + (lv + 1) + ']'], [0, skillInfo(S2, lv + 1)]);
      var rq = Object.keys(S2.req || {}), W = 320; lines.forEach(function (l) { W = Math.max(W, Math.ceil(tw(c, l[1], { size: 11 })) + 20); });
      var H = 128 + 16 * n + 15 * lines.length + (rq.length ? 18 + 16 * rq.length : 0), sep = 114 + 16 * n, p = place2(at, W, H), x = p[0], y = p[1];
      frame(c, x, y, W, H); draw(c, A.tt.dot['0'], x + 10, y + 15); text(c, S2.n, x + 18, y + 10, { bold: true, color: '#fff' });
      c.fillStyle = 'rgba(255,255,255,0.627)'; c.fillRect(x + 10, y + 32, 68, 68); var ic = img(MW.ICON.skill(id)); if (ic) c.drawImage(ic, x + 12, y + 34, 64, 64);
      desc.forEach(function (l, i) { text(c, l, x + 87, y + 32 + i * 16, { color: '#fff' }); });
      c.fillStyle = '#fff'; c.fillRect(x + 6, y + sep, W - 12, 1);
      lines.forEach(function (l, i) { var ly = y + sep + 7 + 15 * i; if (l[0]) { draw(c, A.tt.dot['1'], x + 10, ly + 5); text(c, l[1], x + 16, ly, { size: 11, color: LABEL }); } else text(c, l[1], x + 10, ly, { size: 11, color: '#fff' }); });
      if (rq.length) { var r0 = y + sep + 10 + 15 * lines.length; draw(c, A.tt.dot['1'], x + 10, r0 + 5); text(c, '[必要技能]', x + 16, r0, { size: 11, color: LABEL });
        rq.forEach(function (k, i) { text(c, MW.SKILLS[k].n + '　Lv.' + S2.req[k], x + 16, r0 + 16 + 16 * i, { size: 11, color: '#fff' }); }); } }
    // ---------- 提示框（原著 YesNo3：上、中段重複、下；OK／取消） ----------
    function dialog(msg, input, done) { var lines = wrap(R.cx, msg, 234), tiles = Math.max(2, Math.floor(lines.length * 14 / 20) + 1), w = 266, h = input ? 121 + (lines.length - 1) * 14 : 21 + tiles * 20 + 55;
      var d = { x: Math.round((BS.W - w) / 2), y: Math.round((BS.H - h) / 2), w: w, h: h };
      var inp = null; if (input) { inp = document.createElement('input'); inp.type = input.text ? 'text' : 'number'; inp.value = input.def; inp.style.cssText = 'position:fixed;z-index:9;border:none;padding:0 2px;background:#fff;color:#000;font:12px Arial;outline:none'; document.body.appendChild(inp); setTimeout(function () { inp.focus(); inp.select(); }, 0); }
      d.btns = [Btn(A.basic.ok, 155, h - 30, function () { d.done(true); }), Btn(A.basic.cancel, 205, h - 30, function () { d.done(false); })];
      d.done = function (ok) { if (WM.dlg !== d) return; WM.dlg = null; if (inp) inp.remove(); done(ok, inp ? Math.floor(+inp.value) : null, inp ? inp.value : null); };
      d.draw = function (c) { c.save(); c.translate(d.x, d.y); drawAt(c, A.basic.yesno.t, 0, 0); for (var y = 21; y < h - 55; y += 20) drawAt(c, A.basic.yesno.c, 0, y); drawAt(c, A.basic.yesno.s, 0, h - 55);
        if (input) { lines.forEach(function (l, i) { text(c, l, 19, 17 + i * 14, { color: '#fff' }); }); var fy = h - 73; c.fillStyle = '#000'; c.fillRect(18, fy - 1, 228, 17); c.fillStyle = '#fff'; c.fillRect(19, fy, 226, 15);
          var k = R.scale * BS.U / R.dpr; inp.style.left = (d.x + 19) * k + 'px'; inp.style.top = (d.y + fy) * k + 'px'; inp.style.width = 226 * k + 'px'; inp.style.height = 15 * k + 'px'; inp.style.fontSize = 12 * k + 'px'; }
        else { var top = (tiles * 20 - lines.length * 14) / 2 + 24; lines.forEach(function (l, i) { text(c, l, 133, top + i * 14 - 2, { align: 'center', color: '#fff' }); }); }
        d.btns.forEach(function (b) { drawBtn(c, d, b); }); c.restore(); };
      WM.dlg = d; }
    function dropMeso() { var me = G.me; if (me.meso < 10) return; dialog('要丟多少楓幣？（被別人撿走時可能會少一些）', { def: 10 }, function (ok, v) { if (!ok || !(v >= 10)) return; v = Math.min(v, 50000, me.meso); me.meso -= v; toField({ meso: v }); }); }
    function toField(x) { var P = G.pl, sg = G.groundBelow(P.x, P.y - 4), id = 'U' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), dr = { id: id, x: P.x, y: sg ? sg.y : P.y, owner: null, t0: G.t, meso: x.meso, item: x.item, pop: 0, pd: 1 };
      G.drops[id] = dr; if (MW.NET && MW.NET.send) MW.NET.send('dr', { m: G.mapId, add: [{ id: id, x: dr.x, y: dr.y, owner: null, meso: dr.meso, item: dr.item, pd: 1 }] }); }   /* 原著：丟出時只有掉落音效（畫面那邊會播），沒有撿東西的聲音 */   // pd：玩家自己丟的（原著寵物不撿）
    function dropItem(c) { var L = G.me.inv[c.tab], it = L[c.i]; if (!it || it !== c.it) return; var D = MW.ITEMS[it.id], q = it.q || 1;
      function go(n) { if (n <= 0) return; n = Math.min(n, it.q || 1); var out = { id: it.id }; Object.keys(it).forEach(function (k) { out[k] = it[k]; }); out.q = n; delete out.pos;
        if ((it.q || 1) > n) it.q -= n; else L.splice(L.indexOf(it), 1); UI.slotDirty = 1; if (D.untrade || D.quest) { G.sys('「' + D.n + '」丟掉就消失了。'); return; } toField({ item: out }); }
      if (q > 1) dialog('要丟幾個？', { def: q }, function (ok, v) { if (ok) go(v); });
      else dialog((D.untrade || D.quest ? '這個道具丟掉就會消失。' : '') + '確定要丟掉「' + D.n + '」嗎？', null, function (ok) { if (ok) go(1); }); }
    // ---------- 點擊、拖曳 ----------
    function toUI(e) { var k = R.dpr / (R.scale * BS.U); return { x: e.clientX * k, y: e.clientY * k }; }
    function contains(o, x, y) { if (x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h) return true; var ex = o.extra && o.extra(); return !!(ex && x >= o.x + ex.x && x < o.x + ex.x + ex.w && y >= o.y + ex.y && y < o.y + ex.y + ex.h); }
    function top(x, y) { for (var i = WM.list.length - 1; i >= 0; i--) if (contains(WM.list[i], x, y)) return WM.list[i]; return null; }
    function dlgHit(p) { var d = WM.dlg; return d && p.x >= d.x && p.x < d.x + d.w && p.y >= d.y && p.y < d.y + d.h; }
    MW.V83WIN = { api: { act: act, tabStrip: tabStrip, tabAt: tabAt, icon: icon, Btn: Btn, draw: draw, drawAt: drawAt, text: text, tw: tw, win: win, scrollbar: scrollbar, scrollHit: scrollHit, dialog: dialog, notice: notice, MAKE: MAKE, find: find, front: front, place: place, ls: ls, POS: POS, FONT: FONT, img: img, im: im }, hit: function (e) { if (e.target !== R.cv) return false; var p = toUI(e); return !!(WM.dlg || top(p.x, p.y)); }, open: open, close: close, list: function () { return WM.list.map(function (o) { return o.name; }); }, WM: WM };
    window.addEventListener('pointerdown', function (e) { if (e.target !== R.cv) return; var p = toUI(e); WM.touch = e.pointerType !== 'mouse'; WM.mouse = p;
      if (WM.dlg) { e.stopImmediatePropagation(); e.preventDefault(); if (dlgHit(p)) { var b = hitBtn(WM.dlg, p.x - WM.dlg.x, p.y - WM.dlg.y); if (b) WM.press = { btn: b, dlg: 1 }; } return; }
      var o = top(p.x, p.y); if (!o) { WM.tapTip = null; return; } e.stopImmediatePropagation(); e.preventDefault(); front(o); var lx = p.x - o.x, ly = p.y - o.y;
      var b = hitBtn(o, lx, ly); if (b) { if (!b.en || b.en()) WM.press = { btn: b, win: o }; return; }
      if (o.down && o.down(lx, ly)) return;
      if (ly < 20) { WM.drag = { o: o, dx: lx, dy: ly }; return; }
      var g = o.grab && o.grab(lx, ly); WM.press = { win: o, lx: lx, ly: ly, x: p.x, y: p.y, grab: g, t: Date.now() }; if (g) WM.carry = g; }, true);
    window.addEventListener('pointermove', function (e) { var p = toUI(e); WM.mouse = p; if (e.pointerType === 'mouse') WM.touch = false;
      if (WM.drag) { WM.drag.o.x = Math.round(p.x - WM.drag.dx); WM.drag.o.y = Math.round(p.y - WM.drag.dy); return; }
      // 手機：有捲軸的視窗用手指上下滑動來捲（快速滑＝捲動；按住 0.25 秒再拖＝拖道具、技能）
      var pr0 = WM.press; if (pr0 && pr0.win && pr0.win.wheel && WM.touch && !pr0.sc && !(WM.carry && WM.carry.moved)) { var ddx = p.x - pr0.x, ddy = p.y - pr0.y;
        if (Math.abs(ddy) > 7 && Math.abs(ddy) > Math.abs(ddx) && (!WM.carry || Date.now() - pr0.t < 250)) { pr0.sc = { y: p.y, acc: ddy, mx: pr0.x }; WM.carry = null; WM.tapTip = null; WM.last = null; } }
      if (pr0 && pr0.sc) { var sc = pr0.sc, stp = pr0.win.swipeStep || 30; sc.acc += p.y - sc.y; sc.y = p.y; WM.mouse = { x: sc.mx, y: p.y };
        while (sc.acc <= -stp) { sc.acc += stp; pr0.win.wheel(1); } while (sc.acc >= stp) { sc.acc -= stp; pr0.win.wheel(-1); } return; }
      if (WM.carry && WM.press && !WM.carry.moved && Math.hypot(p.x - WM.press.x, p.y - WM.press.y) > 6) { WM.carry.moved = 1; WM.tapTip = null; G.snd('click'); }
      if (e.target === R.cv) { var o = top(p.x, p.y), b = o && hitBtn(o, p.x - o.x, p.y - o.y); WM.hoverBtn = b || (WM.dlg && dlgHit(p) ? hitBtn(WM.dlg, p.x - WM.dlg.x, p.y - WM.dlg.y) : null); } }, true);
    window.addEventListener('pointerup', function (e) { var p = toUI(e), pr = WM.press; WM.press = null; if (pr && pr.sc) { WM.carry = null; return; }
      if (WM.drag) { var d = WM.drag; WM.drag = null; POS[d.o.name] = [d.o.x, d.o.y]; ls('mw_v83pos', JSON.stringify(POS)); return; }
      if (pr && pr.btn) { var o0 = pr.dlg ? WM.dlg : pr.win; if (o0 && hitBtn(o0, p.x - o0.x, p.y - o0.y) === pr.btn) { G.snd('click'); pr.btn.fn(); } return; }
      var c = WM.carry; WM.carry = null;
      if (c && c.moved) { var o = top(p.x, p.y); UI.suppressClick = Date.now();
        if (o) { if (o.drop) o.drop(p.x - o.x, p.y - o.y, c); return; }
        var q = MW.V83BAR.slotRef(p.x, p.y); if (typeof q === 'object') { if (c.kind === 'skill') q.arr[q.i] = { t: 'skill', id: c.id }; else if (c.kind === 'item' && (c.tab === 'use' || c.tab === 'setup') && !MW.ITEMS[c.id].scroll) q.arr[q.i] = { t: 'item', id: c.id }; else if (c.kind === 'bind' && MW.V83KEYS) q.arr[q.i] = MW.V83KEYS.toQuick(c.b); UI.slotDirty = 1; G.snd('click'); return; }
        if (q === -1 && c.kind === 'item' && !(p.y >= BS.y && p.x >= BS.ox && p.x < BS.ox + 756)) dropItem(c); return; }
      if (pr && pr.win) { var now = Date.now(), key = pr.win.name, L = WM.last;   // 點兩下：同一個視窗、兩下相距 16 像素內（手指第二下會有一點偏差）
        if (L && L.key === key && now - L.t < (WM.touch ? 500 : 400) && Math.abs(L.lx - pr.lx) <= 16 && Math.abs(L.ly - pr.ly) <= 16) { WM.last = null; WM.tapTip = null; if (pr.win.dbl) pr.win.dbl(pr.lx, pr.ly); return; }
        WM.last = { key: key, t: now, lx: pr.lx, ly: pr.ly };
        if (WM.touch && pr.win.tip) { var t = pr.win.tip(pr.lx, pr.ly); WM.tapTip = t ? t : null; if (t) WM.tapTip.win = pr.win; WM.tipAt = { x: pr.x, y: pr.y }; } } }, true);
    R.cv.addEventListener('wheel', function (e) { var p = toUI(e), o = top(p.x, p.y); if (!o || !o.wheel) return; e.preventDefault(); e.stopImmediatePropagation(); o.wheel(e.deltaY > 0 ? 1 : -1); }, { passive: false, capture: true });
  }
})();
