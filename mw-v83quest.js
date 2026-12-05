// ==========================================================================
// 原著 v83 任務視窗（UIWindow.img/Quest）：清單 245×396（可接／進行中／已完成 三個分頁，每列 22，13 列），
//   選一個任務時右邊接上說明欄 305×396（任務名、等級、開始的 NPC、原著說明文字、進度；進行中可以放棄）
//   任務資料：mw-quest2.js（MW.QD，原著 Quest.wz）；位置參考 Voyage Client（MIT）量出的數字
// ==========================================================================
(function () {
  var MW = window.MW, A5 = window.MW_UI5; if (!A5 || !A5.quest) return;
  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !UI || !MW.V83WIN || !MW.V83WIN.api || !MW.V83BAR || !MW.QD || !G.me) return; clearInterval(hook); start(G, R, UI); }, 60);
  function start(G, R, UI) {
    var X = MW.V83WIN.api, QD = MW.QD, Q5 = A5.quest, Btn = X.Btn, drawAt = X.drawAt, text = X.text, FONT = X.FONT;
    var ROWY = 50, ROWH = 22, ROWS = 13, DX = 244, DT = { x: 18, y: 127, w: 263, h: 237 };
    function ids(tab) { var me = G.me, S = me.q2 || {};
      return Object.keys(QD.q).filter(function (id) { var D = QD.q[id], s = S[id] ? S[id].s : 0; if (!D || !D.n) return false;
        if (tab === 0) return !s && !D.auto && D.s && QD.canStart(id); return s === tab; })
        .sort(function (a, b) { return ((QD.q[a].lv || [])[0] || 0) - ((QD.q[b].lv || [])[0] || 0) || a - b; }); }
    function npcName(n) { var N = MW.NPCS['o' + n]; return N ? N.n : ''; }
    // 原著標記文字 → 畫在畫布上的片段（借用 NPC 對話框的格式化，再讀回顏色、粗體、道具圖）
    var scratch = document.createElement('div');
    function runs(src) { scratch.innerHTML = QD.fmt ? QD.fmt(src) : String(src || ''); var out = [];
      (function walk(n, col, bold) { for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { out.push({ t: c.data, col: col, b: bold }); continue; }
        if (c.tagName === 'BR') { out.push({ br: 1 }); continue; } if (c.tagName === 'IMG') { out.push({ img: c.getAttribute('src') }); continue; }
        var st = c.getAttribute && c.getAttribute('style') || '', m = /color:([^;]+)/.exec(st); walk(c, m ? m[1] : col, bold || /font-weight:700/.test(st)); } })(scratch, null, false);
      return out; }
    function layout(c, src, w, base) { var L = [], line = [], x = 0, h = 18;
      function nl() { L.push({ r: line, h: h }); line = []; x = 0; h = 18; }
      runs(src).forEach(function (r) { if (r.br) { nl(); return; } if (r.img) { if (x + 34 > w) nl(); line.push({ img: r.img, x: x }); x += 34; h = 34; return; }
        c.font = (r.b ? 'bold ' : '') + '12px ' + FONT; var s = '';
        for (var i = 0; i < r.t.length; i++) { var ch = r.t[i], ww = c.measureText(s + ch).width; if (x + ww > w && (s || x)) { if (s) line.push({ t: s, x: x, col: r.col || base, b: r.b }); nl(); s = ch === ' ' ? '' : ch; } else s += ch; }
        if (s) { line.push({ t: s, x: x, col: r.col || base, b: r.b }); x += c.measureText(s).width; } });
      if (line.length) nl(); var y = 0; L.forEach(function (l) { l.y = y; y += l.h; }); return { lines: L, h: y }; }
    function drawLaid(c, lay, x0, y0) { lay.lines.forEach(function (l) { l.r.forEach(function (r) { if (r.img) { var im = X.img(r.img); if (im) c.drawImage(im, x0 + r.x, y0 + l.y + l.h - im.height); return; }
      text(c, r.t, x0 + r.x, y0 + l.y + l.h - 15, { color: r.col, bold: r.b }); }); }); }
    function mkQuest() { var o = X.win('quest', Q5.backgrnd); o.tab = 1; o.first = 0; o.sel = null; o.dfirst = 0;
      o.defX = function () { return 168; }; o.defY = function () { return Math.max(0, Math.min(100, MW.V83BAR.S.H - 71 - 396)); };
      if (!ids(1).length) o.tab = 0;
      o.btns.push(Btn(Q5.giveup, DX + 242, 372, function () { var id = o.sel; if (!id || QD.state(id) !== 1) return;
        X.dialog('確定要放棄這個任務嗎？', null, function (ok) { if (!ok) return; delete G.me.q2[id]; QD.dirty = 1; G.save(); G.sys('放棄了任務「' + QD.q[id].n + '」'); o.sel = null; }); }, function () { return o.sel && o.tab === 1; }));
      o.btns.push(Btn(Q5.hide, DX + 305 - 17, 6, function () { o.sel = null; }, function () { return !!o.sel; }));
      o.extra = function () { return o.sel ? { x: DX, y: 0, w: 305, h: 396 } : null; };
      o.under = function (c) { if (!o.sel) return; var id = o.sel, D = QD.q[id]; if (!D) { o.sel = null; return; }
        c.save(); c.translate(DX, 0); drawAt(c, Q5.backgrnd2, 0, 0);
        c.fillStyle = '#d9f7c6'; c.beginPath(); c.arc(24, 47, 4, 0, 7); c.fill(); c.fillStyle = '#4dbb2b'; c.beginPath(); c.arc(24, 47, 3, 0, 7); c.fill();
        var nm = D.n; c.font = 'bold 12px ' + FONT; while (c.measureText(nm).width > 150 && nm.length > 1) nm = nm.slice(0, -1); if (nm !== D.n) nm += '..';
        text(c, nm, 35, 40, { color: '#fff', bold: true });
        var lv = D.lv || [], ll = o.tab === 2 ? '' : (lv[0] ? lv[0] + ' 級以上' : '') + (lv[1] ? ' ' + lv[1] + ' 級以下' : ''); if (!ll && o.tab !== 2) ll = '沒有等級限制';
        if (ll) text(c, ll, 23, 60, { color: '#fff' });
        // 開始任務的 NPC（原著圖，站在 242,100）
        var N = MW.NPCS['o' + D.s], art = N && (window.MWA.npcs || {})[N.art], I = N && G.img.npc && G.img.npc[N.art];
        if (art && I) { var f = Math.floor(G.t * (art.fps || 6)) % (art.n || 1), s = Math.min(1, 90 / art.h); c.drawImage(I, f * art.w, 0, art.w, art.h, Math.round(242 - art.foot[0] * s), Math.round(100 - art.foot[1] * s), art.w * s, art.h * s); }
        // 說明：原著 QuestInfo（可接 0、進行中 1、完成 2；進行中的說明本身就有打怪數量）
        var src = ((D.i || [])[o.tab] || (D.i || [])[0] || '');
        if (o.lay == null || o.layKey !== id + ':' + o.tab + ':' + src) { o.lay = layout(c, src, DT.w, o.tab === 1 ? '#000' : '#666'); o.layKey = id + ':' + o.tab + ':' + src; o.dfirst = 0; }
        c.save(); c.beginPath(); c.rect(DT.x, DT.y, DT.w, DT.h); c.clip(); drawLaid(c, o.lay, DT.x, DT.y - o.dfirst * 8); c.restore();
        X.scrollbar(c, window.MW_UI4.basic.vscr, 285, DT.y, DT.h, o.dfirst, Math.ceil(o.lay.h / 8), Math.floor(DT.h / 8));
        c.restore(); };
      o.body = function (c) { o.tabs = X.tabStrip(c, { on: Q5.tabOn, off: Q5.tabOff }, 3, o.tab, 200, 24); var L = ids(o.tab); o.first = Math.max(0, Math.min(o.first, L.length - ROWS));
        if (o.sel && L.indexOf(o.sel) < 0) o.sel = null;
        var fr = Math.floor(G.t * 6.7);
        for (var i = 0; i < ROWS && o.first + i < L.length; i++) { var id = L[o.first + i], D = QD.q[id], y = ROWY + i * ROWH;
          if (id === o.sel) { c.fillStyle = '#396093'; c.fillRect(28, y + 1, 194, 19); }
          var ic = o.tab === 0 ? Q5.icon0 : o.tab === 2 ? Q5.icon4 : (QD.canEnd(id) ? Q5.icon3[String(fr % 7)] : Q5.icon2[String(fr % 8)]); drawAt(c, ic, 11, y + (o.tab === 1 ? 4 : 2));
          var low = o.tab === 0 && D.lv && (D.lv[0] || 0) + 20 <= G.me.lv; c.save(); c.beginPath(); c.rect(28, y, 198, ROWH); c.clip();
          text(c, D.n, 30, y + 3, { color: id === o.sel ? '#fff' : low ? '#b2b2b2' : '#000', size: low ? 11 : 12 }); c.restore(); }
        if (!L.length) { var n = Q5['notice' + o.tab]; drawAt(c, n, ((210 - n[3]) >> 1) - 2, ((309 - n[4]) >> 1) + 50); }
        X.scrollbar(c, window.MW_UI4.basic.vscr, 229, 46, 324, o.first, L.length, ROWS); };
      o.down = function (lx, ly) { if (lx >= 245) { if (!o.sel) return true; var dl = lx - DX, s = X.scrollHit(dl, ly, 285, DT.y, DT.h, o.dfirst, Math.ceil((o.lay ? o.lay.h : 0) / 8), Math.floor(DT.h / 8)); if (s !== null) o.dfirst = s; return true; }
        var t = X.tabAt(o.tabs, lx, ly); if (t >= 0) { if (t !== o.tab) { o.tab = t; o.first = 0; o.sel = null; G.snd('click'); } return true; }
        var L = ids(o.tab), s2 = X.scrollHit(lx, ly, 229, 46, 324, o.first, L.length, ROWS); if (s2 !== null) { o.first = s2; return true; }
        var r = Math.floor((ly - ROWY) / ROWH); if (lx >= 8 && lx < 226 && r >= 0 && r < ROWS && L[o.first + r]) { o.sel = L[o.first + r]; G.snd('click'); return true; } return false; };
      o.wheel = function (d) { if (WM().mouse.x - o.x >= 245 && o.sel) o.dfirst = Math.max(0, Math.min(Math.max(0, Math.ceil(o.lay.h / 8) - Math.floor(DT.h / 8)), o.dfirst + d * 2)); else o.first = Math.max(0, Math.min(Math.max(0, ids(o.tab).length - ROWS), o.first + d)); };
      return o; }
    function WM() { return MW.V83WIN.WM; }
    X.MAKE.quest = mkQuest;
  }
})();
