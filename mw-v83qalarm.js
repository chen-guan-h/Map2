// ==========================================================================
// 原著 v83 任務提示（Quest Helper，UIWindow.img/QuestAlarm，寬 223）
//   標題「任務提示 (n/5)」、每個任務：粗體任務名＋每一列目標（需要的道具、要打倒的怪物，數字依進度變色）
//   自動登錄（預設開）：進行中的任務一有進度（打倒怪物、拿到道具）就自動加進來；10 分鐘沒有進度、又還沒完成就自動移除
//   按任務名旁的 X：這次登入不再自動登錄這個任務；右上 X：全部清掉並關閉；Q：打開任務視窗；－／□：縮小／展開
//   點兩下任務：打開任務視窗並選到這個任務
//   素材：mw-ms-qalarm.js（tools/build_qalarm.py）；版面數字參考 Voyage Client（MIT）
// ==========================================================================
(function () {
  var MW = window.MW, A = window.MW_QALARM; if (!A) return;
  var hook = setInterval(function () { var G = MW.G, UI = MW.UI; if (!G || !UI || !G.me || !G.map || !MW.V83WIN || !MW.V83WIN.api || !MW.V83BAR || !MW.QD || !MW.QD.count) return; clearInterval(hook); start(G); }, 100);
  function start(G) {
    var X = MW.V83WIN.api, WM = MW.V83WIN.WM, QD = MW.QD, Btn = X.Btn, text = X.text, drawAt = X.drawAt, FONT = X.FONT;
    var W = 223, ROW = 18, MAX = 5, LIFE = 600000, RED = '#ff2020', GREEN = '#336600';
    var BLANK = ['data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 0, 0, 1, 1];
    function pc(have, need) { var p = have * 100 / (need || 1); return p < 33 ? RED : p < 66 ? '#ff3399' : p < 100 ? '#ff9900' : GREEN; }
    // ---------- 狀態（每個角色各自記）----------
    var st = null, excluded = {};
    function key() { return 'mw_qalarm_' + (G.me && G.me.name || ''); }
    function S() { if (st && st.key === key()) return st; var s = null; try { s = JSON.parse(localStorage.getItem(key()) || 'null'); } catch (e) { }
      st = { key: key(), ids: (s && s.ids || []).filter(function (id) { return QD.state(id) === 1; }), auto: s ? s.auto !== false : true, min: s ? !!s.min : false, opened: s ? s.opened !== false : true, autoAt: {} };
      (s && s.autoIds || []).forEach(function (id) { if (st.ids.indexOf(id) >= 0) st.autoAt[id] = Date.now(); }); return st; }
    function save() { var s = S(); try { localStorage.setItem(key(), JSON.stringify({ ids: s.ids, autoIds: Object.keys(s.autoAt), auto: s.auto, min: s.min, opened: s.opened })); } catch (e) { } }
    // ---------- 任務需求 ----------
    function plain(src) { var d = document.createElement('div'); d.innerHTML = QD.fmt ? QD.fmt(src) : src; return d.textContent.trim(); }
    var nameC = {};
    function nm(tag, id) { var k = tag + id; if (!nameC[k]) nameC[k] = plain('#' + tag + id + '#') || '…'; return nameC[k]; }
    function req(id) { var D = QD.q[id] || {}, rows = [];
      (D.it1 || []).forEach(function (p) { if (p[1] > 0) rows.push({ label: nm('t', p[0]), have: Math.min(have(p[0]), p[1]), need: p[1] }); });
      (QD.mobProg(id) || []).forEach(function (m) { rows.push({ label: nm('o', m[0]), have: m[1], need: m[2] }); });
      return rows; }
    // 任務道具＝自己＋同地圖隊伍成員的加總（本遊戲的改動，跟交任務時的算法一樣）；隊員的數量每 4 秒問一次
    var party = {};
    function have(item) { var n = QD.count(item); Object.keys(party).forEach(function (p) { n += party[p][item] || 0; }); return n; }
    setInterval(function () { var peers = QD.peers ? QD.peers() : []; if (!peers.length) { party = {}; return; } if (QD.busy) return;
      var items = []; S().ids.forEach(function (id) { ((QD.q[id] || {}).it1 || []).forEach(function (p) { if (p[1] > 0 && items.indexOf(p[0]) < 0) items.push(p[0]); }); });
      Object.keys(G.me.q2 || {}).forEach(function (id) { if (QD.state(id) === 1) ((QD.q[id] || {}).it1 || []).forEach(function (p) { if (p[1] > 0 && items.indexOf(p[0]) < 0) items.push(p[0]); }); });
      if (!items.length) return; QD.askCounts(items).then(function () { if (QD.busy) return; var P = QD.peerCounts(), o = {}; Object.keys(P).forEach(function (k) { o[k] = P[k]; }); party = o; }); }, 4000);
    function complete(id) { return req(id).every(function (r) { return r.have >= r.need; }); }
    function sig(id) { return req(id).map(function (r) { return r.have; }).join(','); }
    function trackable(id) { var D = QD.q[id]; return !!(D && D.n && !D.auto && req(id).length); }
    // ---------- 加入、移除 ----------
    function track(id, auto) { var s = S(); if (s.ids.indexOf(id) >= 0 || s.ids.length >= MAX || !trackable(id)) return;
      if (auto) { s.ids.push(id); s.autoAt[id] = Date.now(); } else { var at = s.ids.findIndex(function (x) { return s.autoAt[x]; }); s.ids.splice(at < 0 ? s.ids.length : at, 0, id); }
      if (s.min) s.min = false; s.opened = true; save(); openWin(); }
    function remove(id) { var s = S(), i = s.ids.indexOf(id); if (i < 0) return; s.ids.splice(i, 1); delete s.autoAt[id]; save(); }
    MW.QALARM = { track: function (id) { track(String(id), false); }, remove: remove, tracked: function (id) { return S().ids.indexOf(String(id)) >= 0; } };
    // 原著自動登錄：進行中的任務一有進度就登錄；已登錄的有進度就重新計 10 分鐘；完成或放棄就拿掉
    var last = {};
    setInterval(function () { if (!G.me || !G.me.q2) return; var s = S(), now = Date.now();
      Object.keys(G.me.q2).forEach(function (id) { if (QD.state(id) !== 1) return; var g = sig(id), was = last[id]; last[id] = g; if (was == null || was === g) return;
        if (s.ids.indexOf(id) >= 0) { if (s.autoAt[id]) s.autoAt[id] = now; return; }
        if (!s.auto || excluded[id] || complete(id)) return; if (/[1-9]/.test(g)) track(id, true); });
      s.ids.slice().forEach(function (id) { if (QD.state(id) !== 1) { remove(id); return; } if (s.autoAt[id] && now - s.autoAt[id] > LIFE && !complete(id)) remove(id); if (s.autoAt[id] && complete(id)) { delete s.autoAt[id]; save(); } }); }, 500);
    // ---------- 視窗 ----------
    function openWin() { if (find()) return; WM.list.unshift(mk()); }
    function find() { for (var i = 0; i < WM.list.length; i++) if (WM.list[i].name === 'qalarm') return WM.list[i]; return null; }
    function closeAll() { var s = S(); s.ids = []; s.autoAt = {}; s.opened = false; save(); WM.list = WM.list.filter(function (o) { return o.name !== 'qalarm'; }); }
    function entries() { var s = S(); return s.min ? [] : s.ids.filter(function (id) { return QD.state(id) === 1; }).map(function (id) { return { id: id, name: QD.q[id].n, rows: req(id), blue: !!s.autoAt[id] && !complete(id) }; }); }
    function mk() { var o = X.win('qalarm', BLANK, W, 20); o.btns = []; o.defX = function () { return Math.max(0, MW.V83BAR.S.W - W - 10); }; o.defY = function () { return 35; };   // 原著位置：右上角（拖過的話記住位置）
      o.btns.push(Btn(A.q, 5, 4, function () { if (MW.V83WIN.open) MW.V83WIN.open('quest'); }));
      o.btns.push(Btn(A.auto, 140, 4, function () { var s = S(); s.auto = !s.auto; save(); G.sys(s.auto ? '任務自動登錄：開' : '任務自動登錄：關（進行中的任務不會自動加進任務提示）'); }, null, function () { return S().auto; }));
      o.btns.push(Btn(A.min, 190, 4, function () { S().min = true; save(); }, function () { return !S().min; }));
      o.btns.push(Btn(A.max, 190, 4, function () { S().min = false; save(); }, function () { return S().min; }));
      o.btns.push(Btn(A.close2, 203, 4, closeAll));
      if (WM.small && WM.small.touch) { o.btns[1].x = 128; o.btns[2].x = o.btns[3].x = 172; o.btns[4].x = 199; }   // 手機：按鈕畫成兩倍大，拉開間隔避免疊在一起
      o.hits = [];
      o.body = function (c) { var s = S(), L = entries(), rows = L.reduce(function (n, e) { return n + 2 + e.rows.length; }, 0);
        o.h = rows ? 30 + (rows - 1) * ROW : 20;
        if (o.h === 20) drawAt(c, A.backgrndmin, 0, 0);
        else { drawAt(c, A.backgrndmax, 0, 0); for (var y0 = 25; y0 < o.h - 5; y0 += ROW) drawAt(c, A.backgrndcenter, 0, y0, W, Math.min(ROW, o.h - 5 - y0)); drawAt(c, A.backgrndbottom, 0, o.h - 5); }
        text(c, '任務提示 (' + s.ids.length + '/' + MAX + ')', 25, 5, { size: 12 });
        var y = 25; o.hits = [];
        L.forEach(function (e) { c.font = 'bold 12px ' + FONT; var t = fit(c, e.name, 170), tw = c.measureText(t).width;
          text(c, t, 10, y + 3, { bold: 1, color: e.blue ? '#2000ff' : '#000' });
          var cx = Math.min(203, Math.ceil(10 + tw + 4)); X.drawAt(c, A.close2.normal, cx, y + 2);
          var h = { id: e.id, tw: tw, close: { x: cx, y: y + 2 }, top: y }; y += ROW; c.font = '12px ' + FONT;
          e.rows.forEach(function (r) { var hv = String(r.have), nd = '/' + r.need, hw = c.measureText(hv).width, lb = fit(c, r.label, 175 - hw - c.measureText(nd).width), lw = c.measureText(lb).width;
            text(c, lb, 10, y + 3); text(c, hv, lw + 20, y + 3, { color: pc(r.have, r.need) }); text(c, nd, lw + 20 + hw, y + 3); y += ROW; });
          h.bottom = y; o.hits.push(h); y += ROW; });
        // 有可以接的任務時 Q 會閃（原著 BtQ ani）
        if (A.qani && A.qani.length && canStartAny()) { var tot = A.qani.reduce(function (n, f) { return n + f[1]; }, 0), t = Date.now() % tot, f = A.qani[0];
          for (var i = 0; i < A.qani.length; i++) { f = A.qani[i]; t -= f[1]; if (t < 0) break; } drawAt(c, f[0], 5, 4); } };
      function at(lx, ly) { for (var i = 0; i < o.hits.length; i++) { var h = o.hits[i];
        if (lx >= h.close.x - 4 && lx < h.close.x + 18 && ly >= h.close.y - 4 && ly < h.close.y + 18) return { h: h, part: 'close' };
        if (ly >= h.top && ly < h.bottom && lx >= 10 && lx < 200) return { h: h, part: 'row' }; } return null; }
      o.down = function (lx, ly) { var a = at(lx, ly); if (!a) return false;
        if (a.part === 'close') { G.snd('click'); excluded[a.h.id] = 1; remove(a.h.id); G.sys('「' + QD.q[a.h.id].n + '」已從自動登錄排除，重新登入前不會再自動加入', 'sys'); return true; }
        var s = S(); if (s.autoAt[a.h.id]) { delete s.autoAt[a.h.id]; save(); }   // 點任務名：改成手動登錄（不會 10 分鐘後消失）
        return true; };
      o.dbl = function (lx, ly) { var a = at(lx, ly); if (!a || a.part === 'close') return; if (MW.V83WIN.open) MW.V83WIN.open('quest'); var q = find2('quest'); if (q) { q.tab = 1; q.sel = a.h.id; } };
      return o; }
    function find2(n) { for (var i = 0; i < WM.list.length; i++) if (WM.list[i].name === n) return WM.list[i]; return null; }
    function fit(c, t, w) { if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '..').width > w) t = t.slice(0, -1); return t + '..'; }
    var csT = 0, csV = false;
    function canStartAny() { if (Date.now() - csT < 2000) return csV; csT = Date.now(); csV = Object.keys(QD.q).some(function (id) { var D = QD.q[id]; return D && D.s && !D.auto && QD.state(id) === 0 && QD.canStart(id); }); return csV; }
    // 原著：任務提示預設開著（關掉的話記住，之後有新的進度再自動打開）
    if (S().opened) openWin();
    // 一接任務就顯示（使用者要求，跟原著「有進度才登錄」不同）：新接的、還沒排除的任務直接登錄，視窗關著也會再打開；這種登錄不會 10 分鐘後消失
    var seen = null;
    setInterval(function () { var s = S(); if (!G.me || !G.me.q2) return; var now = {}; Object.keys(G.me.q2).forEach(function (id) { if (QD.state(id) === 1) now[id] = 1; });
      if (seen) Object.keys(now).forEach(function (id) { if (!seen[id] && s.auto && !excluded[id] && s.ids.indexOf(id) < 0) { track(id, false); last[id] = sig(id); } });
      seen = now; }, 500);
    // 關掉之後再打開：打開任務視窗（Q 鍵、選單的任務）時，任務提示也一起打開，進行中的任務重新登錄
    function reopen() { var s = S(); s.opened = true; if (s.min) s.min = false; excluded = {};
      Object.keys(G.me.q2 || {}).forEach(function (id) { if (QD.state(id) === 1 && s.ids.indexOf(id) < 0 && s.ids.length < MAX && trackable(id)) s.ids.push(id); }); save(); openWin(); }
    MW.QALARM.reopen = reopen;
    var op0 = MW.V83WIN.open; MW.V83WIN.open = function (n) { var r = op0.apply(this, arguments); if (n === 'quest' && !find()) reopen(); return r; };
    var uo0 = MW.UI.open; MW.UI.open = function (w) { var r = uo0.apply(this, arguments); if (w === 'quest' && !find()) reopen(); return r; };
  }
})();
