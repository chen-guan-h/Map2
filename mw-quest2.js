// ==========================================================================
// 原著任務與 NPC 對話（Quest.wz：Check 接取／完成條件、Act 獎勵、Say 對話、QuestInfo 任務說明；NPC 對話照原著 HeavenMS／Cosmic 腳本）
//   任務資料：mw-q-<區域>.js（MW_Q_ADD）；NPC 腳本：mw-npcscr-<區域>.js（MW_NPCSCR_ADD）
//   遊戲保留的調整：
//     任務經驗：30 等以下 3 倍、70 等以上 10 倍、中間線性增加
//     組隊：隊伍所有人的道具加起來夠就能交任務（從隊員背包合計扣除）；一人交任務，全隊每個人都完成並各自拿到完整獎勵
// ==========================================================================
(function () {
  var MW = window.MW, QD = MW.QD = { q: {}, it: {}, dl: {}, scr: {}, qs: {} };   // qs：有原著任務腳本的任務（start／end）
  function G() { return MW.G; } function NET() { return MW.NET; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // ---------- 資料 ----------
  window.MW_Q_ADD = function (o) { var k; for (k in o.q || {}) QD.q[k] = o.q[k]; for (k in o.it || {}) QD.it[k] = o.it[k]; for (k in o.dl || {}) QD.dl[k] = o.dl[k]; regItems(); if (QD.applyHints) QD.applyHints(); };
  window.MW_NPCSCR_ADD = function (o) { for (var k in o) QD.scr[k] = o[k]; };
  window.MW_QSCR_ADD = function (o) { for (var k in o) QD.qs[k] = o[k]; };
  var POT = { 2000000: 'potR', 2000001: 'potO', 2000002: 'potW', 2000003: 'potB' };   // 鞋子卷軸改用原著道具本身
  function itemKey(id) { id = +id; if (POT[id] && MW.ITEMS[POT[id]]) return POT[id]; var c = ['o' + id, 'e' + id, 'c' + id]; for (var i = 0; i < c.length; i++) if (MW.ITEMS[c[i]]) return c[i]; return null; }
  QD.itemKey = itemKey;
  // 遊戲裡沒有的原著道具（任務道具、其他、消耗）：名稱、圖示、說明照原著（Item.wz）
  function regItems() { if (!MW.ITEMS) return; Object.keys(QD.it).forEach(function (id) { if (itemKey(id)) return; var x = QD.it[id], k = 'o' + id;
    MW.ITEMS[k] = { n: x[0], type: x[1], d: x[2] || '', price: x[4] || 0, q2: 1 }; if (x[5]) for (var j in x[5]) MW.ITEMS[k][j] = x[5][j];
    if (x[3]) { window.MW_UI_ART = window.MW_UI_ART || {}; (window.MW_UI_ART.item = window.MW_UI_ART.item || {})[k] = x[3]; } }); }
  function itemName(id) { var k = itemKey(id); return k ? MW.ITEMS[k].n : (QD.it[id] ? QD.it[id][0] : '道具'); }
  function mobName(id) { id = +id; var k = Object.keys(MW.MOBS).filter(function (x) { return MW.MOBS[x].id === id; })[0]; return k ? MW.MOBS[k].n : (MW_WORLD.mobs[id] ? MW_WORLD.mobs[id][0] : (QD.mn || {})[id] || '怪物'); }
  function npcName(id) { var N = MW.NPCS['o' + (+id)]; return N ? N.n : ((window.MW_WORLD.npcs || {})[+id] || 'NPC'); }
  function mapName(id) { if (+id === 60000) id = 2000000; var M = MW.MAPS[String(+id)]; return M ? M.n : '某個地方'; }
  // ---------- 狀態 ----------
  function st() { var me = G().me; return me.q2 || (me.q2 = {}); }   // { id: { s: 1 進行中／2 完成, k: {怪物: 數量}, t: 完成時間 } }
  QD.state = function (id) { var s = st()[id]; return s ? s.s : 0; };
  var JC = { beginner: 0, sword: 100, arcane: 200, ranger: 300, shade: 400, brawler: 500 }, J2C = { fighter: 110, page: 120, spearman: 130, fp: 210, il: 220, cleric: 230, hunter: 310, xbowman: 320, assassin: 410, bandit: 420, infighter: 510, gunslinger: 520 };
  function jobCode() { var me = G().me; return (me.j2 && J2C[me.j2]) || JC[me.job] || 0; }
  QD.jobCode = jobCode;
  function count(id) { var k = itemKey(id), n = 0, me = G().me; if (!k) return 0; ['use', 'etc', 'setup', 'equip'].forEach(function (t) { (me.inv[t] || []).forEach(function (x) { if (x.id === k) n += x.q || 1; }); });
    if (me.eq) Object.keys(me.eq).forEach(function (s) { var x = me.eq[s]; if (x && x.id === k) n++; }); return n; }
  QD.count = count;
  // 任務經驗倍率：30 等以下 3 倍、70 等以上 10 倍、中間線性增加
  QD.expMul = function (lv) { return lv < 30 ? 3 : lv >= 70 ? 10 : 3 + 7 * (lv - 30) / 40; };
  function canStart(id) { var D = QD.q[id], me = G().me, s = st()[id]; if (!D) return false;
    if (s && !(s.s === 2 && D.iv && Date.now() - (s.t || 0) >= D.iv * 60000)) return false;
    if (D.lv && ((D.lv[0] && me.lv < D.lv[0]) || (D.lv[1] && me.lv > D.lv[1]))) return false;
    if (D.job && D.job.length && D.job.indexOf(jobCode()) < 0) return false;
    if (D.pre && !D.pre.every(function (p) { var x = QD.state(p[0]); return p[1] === 2 ? true : p[1] === 1 ? x === 1 : !x; })) return false;   // 照使用者要求：不再要求前置任務「已完成」（漏做一個不會卡住後面）；「進行中」與「不能接過」的條件保留
    if (D.it0 && !D.it0.every(function (p) { return p[0] === 1042003 || (p[1] > 0 ? count(p[0]) >= p[1] : count(p[0]) === 0); })) return false;
    return true; }
  QD.canStart = canStart;
  function mobProg(id) { var D = QD.q[id], S = st()[id] || {}; if (!D) return []; return (D.mob || []).map(function (m) { return [m[0], Math.min(((S.k || {})[m[0]]) || 0, m[1]), m[1]]; }); }
  // 道具合計：自己＋隊員（隊員數量由連線查詢）
  var PC = {};   // 隊員道具數量快取 { peer: { 道具: 數量 } }
  function pooled(id) { var n = count(id); Object.keys(PC).forEach(function (p) { n += (PC[p][id] || 0); }); return n; }
  function endReason(id) { var D = QD.q[id], S = st()[id]; if (!S || S.s !== 1) return 'npc';
    if ((D.it1 || []).some(function (p) { return p[1] > 0 ? pooled(p[0]) < p[1] : count(p[0]) > 0; })) return 'item';   // 數量 0＝身上不能有（例如蘋果要吃完）
    if (mobProg(id).some(function (m) { return m[1] < m[2]; })) return 'mob';
    if (D.mz && (G().me.meso || 0) < D.mz) return 'meso';
    if (D.pre1 && !D.pre1.every(function (p) { return p[1] === 2 || QD.state(p[0]) === p[1]; })) return 'quest';
    return ''; }
  QD.canEnd = function (id) { return endReason(id) === ''; };
  // ---------- 文字格式（原著標記：#b 藍 #r 紅 #g 綠 #d 紫 #k 黑 #e 粗 #n 一般 #h # 角色名 #p NPC #o 怪物 #t／#z 道具 #i／#v 道具圖 #m 地圖 #c 持有數 #L…#l 選項） ----------
  var curQ = null;
  function fmt(s, opt) {
    s = String(s || ''); var out = '', col = '', bold = 0, i = 0, inOpt = false, aft = false;   // aft：選項剛結束，下一個換行不另起空行
    function open() { return '<span style="' + (col ? 'color:' + col + ';' : '') + (bold ? 'font-weight:700;' : '') + '">'; }
    var C = { b: '#0000ff', r: '#ff0000', g: '#00ff00', d: '#51378c', k: '' };   // 原著 NPC 對話顏色
    out = open();
    while (i < s.length) { var ch = s[i];
      if (ch === '\\' && (s[i + 1] === 'n' || s[i + 1] === 'r')) { if (s[i + 1] === 'n') { if (aft) aft = false; else out += '<br>'; } i += 2; continue; }
      if (ch === '\r') { i++; continue; } if (ch === '\n') { if (aft) aft = false; else out += '<br>'; i++; continue; }
      if (ch !== '#') { if (ch !== ' ') aft = false; out += esc(ch); i++; continue; }
      var t = s[i + 1], m;
      if (C.hasOwnProperty(t)) { col = C[t]; out += '</span>' + open(); i += 2; continue; }
      if (t === 'e') { bold = 1; out += '</span>' + open(); i += 2; continue; }
      if (t === 'n') { bold = 0; col = ''; out += '</span>' + open(); i += 2; continue; }
      if (t === 'l') { if (inOpt) { out += '</span></button>' + open(); inOpt = false; aft = true; } i += 2; continue; }
      if ((m = /^#L(\d+)#/.exec(s.slice(i)))) { aft = false; if (inOpt) out += '</span></button>'; out += '</span><button class="q2o" data-o="' + m[1] + '">' + open(); inOpt = true; i += m[0].length; continue; }
      if ((m = /^#h\s*\d*#/.exec(s.slice(i)))) { out += esc(G().me.name); i += m[0].length; continue; }
      if ((m = /^#([poftzimcvaqsxyu])(\d+)(:\d*)?#/.exec(s.slice(i)))) { var id = +m[2], k = m[1], r = '';
        if (k === 'p') r = esc(npcName(id)); else if (k === 'o') r = esc(mobName(id)); else if (k === 't' || k === 'z') r = esc(itemName(id)); else if (k === 'm') r = esc(mapName(id));
        else if (k === 'c') r = String(count(id));
        else if (k === 'i' || k === 'v') { var ik = itemKey(id), u = ik && window.MW_UI_ART && window.MW_UI_ART.item && window.MW_UI_ART.item[ik]; r = u ? '<img class="q2i" src="' + u + '">' : '[' + esc(itemName(id)) + ']'; }
        else if (k === 'a') { var q = String(Math.floor(id / 10)), ix = id % 10, P = QD.q[q] ? mobProg(q) : []; r = P[ix - 1] ? String(P[ix - 1][1]) : (P[ix] ? String(P[ix][1]) : '0'); }
        else if (k === 'y') r = esc(QD.q[id] ? QD.q[id].n : ''); else if (k === 'u') r = ['未開始', '進行中', '已完成'][QD.state(id)];
        else if (k === 'q' || k === 's') { var S = Object.keys(MW.SKILLS).filter(function (x) { return MW.SKILLS[x].o === id || x === 'k' + id; })[0]; r = S ? esc(MW.SKILLS[S].n) : ''; }
        out += r; i += m[0].length; continue; }
      if ((m = /^#[fj][^#]*#/.exec(s.slice(i))) || (m = /^#[WRx]\d*#?/.exec(s.slice(i)))) { i += m[0].length; continue; }
      out += '#'; i++; }
    if (inOpt) out += '</span></button>';
    return out + '</span>';
  }
  QD.fmt = fmt;
  // ---------- 原著 NPC 對話框（UIWindow.img/UtilDlgEx：寬 529，內文區 341，上下 8 邊界，內文高 120～240，超過就捲動） ----------
  var UA = window.MW_UI5 || null, DW = 529, FONT = '"PMingLiU","MingLiU","Noto Sans TC","Microsoft JhengHei",Arial,sans-serif';
  function u(a) { return a ? 'url(' + a[0] + ')' : 'none'; }
  var css = document.createElement('style');
  css.textContent = '#q2dlg{position:fixed;left:0;top:0;width:' + DW + 'px;z-index:60;color:#000;font:12px/18px ' + FONT + ';transform-origin:0 0;user-select:none;-webkit-user-select:none;touch-action:none}' +
    '#q2dlg .q2bt,#q2dlg .q2bm,#q2dlg .q2bs{position:absolute;left:0;width:' + DW + 'px}' +
    '#q2dlg .q2nm{position:absolute;width:121px;height:23px;color:#fff;text-align:center;line-height:23px;white-space:nowrap;overflow:hidden}' +
    '#q2dlg .q2pf{position:absolute;image-rendering:pixelated}' +
    '#q2dlg .q2t{position:absolute;width:341px;box-sizing:border-box;padding:8px;overflow:hidden;word-break:break-all;white-space:normal}' +
    '#q2dlg .q2t.sc{overflow-y:auto;touch-action:pan-y}' +
    '#q2dlg .q2t span{line-height:18px}' +
    '#q2dlg button.q2o{display:block;position:relative;width:100%;text-align:left;border:0;background:none;margin:0;padding:0 0 0 18px;color:inherit;font:inherit;line-height:18px;cursor:pointer}' +
    '#q2dlg button.q2o::before{content:"";position:absolute;left:7px;top:5px;width:6px;height:7px;background:' + u(UA && UA.dlg.dot0) + '}' +
    '#q2dlg button.q2o:hover::before,#q2dlg button.q2o:active::before{background:' + u(UA && UA.dlg.dot1) + '}' +
    '#q2dlg .q2i{vertical-align:bottom;image-rendering:pixelated}' +
    '#q2dlg .q2f button{position:absolute;border:0;padding:0;margin:0;font-size:0;background-color:transparent;background-repeat:no-repeat;cursor:pointer}';
  if (UA) Object.keys(UA.dbt).forEach(function (k) { var B = UA.dbt[k]; css.textContent += '#q2dlg .q2f .' + k + '{width:' + B.normal[3] + 'px;height:' + B.normal[4] + 'px;background-image:' + u(B.normal) + '}' +
    (B.mouseOver ? '#q2dlg .q2f .' + k + ':hover{background-image:' + u(B.mouseOver) + '}' : '') + (B.pressed ? '#q2dlg .q2f .' + k + ':active{background-image:' + u(B.pressed) + '}' : ''); });
  document.head.appendChild(css);
  var dlg = null, END = { end: 1 }, typer = null, pos = null;
  // NPC 頭像：原尺寸（不縮放），沒有原著圖的 NPC 用紙娃娃
  function portrait(cv, npc) { var A = window.MWA.npcs, N = MW.NPCS['o' + npc], art = N && A[N.art], im = art && art._im || (MW.G.img.npc || {})[N && N.art];
    if (N && N.look && MW.R && MW.R.npcPortrait) { cv.width = 90; cv.height = 110; if (MW.R.npcPortrait(cv, 'o' + npc)) return; }
    if (!art || !im) { cv.width = 1; cv.height = 1; return; }
    cv.width = art.w; cv.height = art.h; var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    try { c.drawImage(im, 0, 0, art.w, art.h, 0, 0, art.w, art.h); } catch (e) { } }
  function scaleK() { var R = MW.R, B = MW.V83BAR && MW.V83BAR.S; return R && B && B.U ? R.scale * B.U / R.dpr : 1; }
  // 原著：內文一個字一個字打出來（每字 30ms），點一下就全部出現；第一張圖以後的內容直接出現
  function typeOut(box) { if (typer) { clearInterval(typer.id); typer = null; } var L = [], stop = false;
    (function walk(n) { if (stop) return; for (var c = n.firstChild; c; c = c.nextSibling) { if (stop) return; if (c.nodeType === 1 && (c.tagName === 'IMG' || c.tagName === 'CANVAS')) { stop = true; return; } if (c.nodeType === 1 && c.classList.contains('q2o')) continue; if (c.nodeType === 3) { if (c.data.length) L.push([c, c.data]); } else walk(c); } })(box);
    if (!L.length) return; L.forEach(function (x) { x[0].data = ''; }); var i = 0, k = 0;
    typer = { done: function () { L.forEach(function (x) { x[0].data = x[1]; }); if (typer) clearInterval(typer.id); typer = null; } };
    typer.id = setInterval(function () { var x = L[i]; if (!x) { typer.done(); return; } k++; x[0].data = x[1].slice(0, k); if (k >= x[1].length) { i++; k = 0; } }, 30); }
  // 顯示一頁：btns＝要顯示的按鈕；回傳按下的按鈕或選項
  function page(npc, text, btns) {
    return new Promise(function (res, rej) {
      if (!dlg) { dlg = document.createElement('div'); dlg.id = 'q2dlg'; document.body.appendChild(dlg); }
      dlg.style.display = 'block';
      var menu = /#L\d+#/.test(String(text || '')), pn = btns.indexOf('prev') >= 0 || btns.indexOf('next') >= 0;
      dlg.innerHTML = '<div class="q2bt"></div><div class="q2bm"></div><div class="q2bs"></div><canvas class="q2pf"></canvas><div class="q2nm"></div><div class="q2t">' + fmt(text) + '</div><div class="q2f"></div>';
      var box = dlg.querySelector('.q2t'), cv = dlg.querySelector('.q2pf'), nm = dlg.querySelector('.q2nm');
      // 量內文高度，決定視窗大小
      box.style.height = 'auto'; var textH = box.offsetHeight + (menu ? 24 : 0) + (pn ? 18 : 0), scrolls = textH > 240 && textH - 240 > 8, bodyH = scrolls ? 240 : Math.max(textH, 120), h = bodyH + 86;
      var textY = scrolls ? 22 : 28 + Math.trunc((bodyH - Math.min(textH, bodyH) - 6) / 2);
      if (scrolls) { box.classList.add('sc'); box.style.height = bodyH + 'px'; } else box.style.height = '';
      box.style.left = '157px'; box.style.top = textY + 'px'; dlg.style.height = h + 'px';
      var T = dlg.querySelector('.q2bt'), M = dlg.querySelector('.q2bm'), S = dlg.querySelector('.q2bs');
      if (UA) { T.style.cssText = 'top:0;height:28px;background:' + u(UA.dlg.t); M.style.cssText = 'top:28px;height:' + (h - 86) + 'px;background:' + u(UA.dlg.c) + ' repeat-y'; S.style.cssText = 'top:' + (h - 58) + 'px;height:58px;background:' + u(UA.dlg.s); }
      else dlg.style.background = '#fff';
      portrait(cv, npc); var fh = cv.height > 1 ? cv.height : 0, total = fh + 23, top = bodyH >= total ? Math.trunc((bodyH - total) / 2) + 28 : h - total - 62, barY = bodyH >= total ? top + fh : h - total - 52 + fh;
      cv.style.left = (80 - Math.trunc(cv.width / 2)) + 'px'; cv.style.top = top + 'px';
      nm.textContent = npcName(npc); nm.style.left = '20px'; nm.style.top = barY + 'px'; if (UA) nm.style.background = u(UA.dlg.bar) + ' no-repeat 0 3px';
      // 原著按鈕位置：END CHAT 左下；下一頁／上一頁在內文下緣；OK、是／否、接受／拒絕在右下
      var low = h - 26, mid = h - 77, B = [['end', 'BtClose', 9, low]];
      if (btns.indexOf('prev') >= 0) B.push(['prev', 'BtPrev', DW - 10 - 122, mid]);
      if (btns.indexOf('next') >= 0) B.push(['next', 'BtNext', DW - 10 - 68, mid]);
      else if (btns.indexOf('prev') >= 0 || btns.indexOf('ok') >= 0) B.push(['ok', 'BtOK', DW - 54, low]);
      if (btns.indexOf('yes') >= 0) { B.push(['yes', 'BtYes', DW - 108, low]); B.push(['no', 'BtNo', DW - 54, low]); }
      if (btns.indexOf('acc') >= 0) { B.push(['acc', 'BtQYes', DW - 130, low]); B.push(['dec', 'BtQNo', DW - 65, low]); }
      var lab = { end: '結束對話', prev: '上一頁', next: '下一頁', ok: '確定', yes: '是', no: '否', acc: '接受', dec: '拒絕' };
      dlg.querySelector('.q2f').innerHTML = B.map(function (b) { return '<button class="' + b[1] + '" data-b="' + b[0] + '" title="' + lab[b[0]] + '" style="left:' + b[2] + 'px;top:' + b[3] + 'px"></button>'; }).join('');
      // 位置：畫面中央（拖曳標題列可移動，關掉再開會留在原處）
      var k = scaleK(), vw = window.innerWidth, vh = window.innerHeight; dlg.style.transform = 'scale(' + k + ')';
      var x = pos ? pos[0] - DW * k / 2 : (vw - DW * k) / 2, y = pos ? pos[1] - h * k / 2 : (vh - h * k) / 2;
      x = Math.max(0, Math.min(vw - DW * k, x)); y = Math.max(0, Math.min(vh - h * k, y)); dlg.style.left = Math.round(x) + 'px'; dlg.style.top = Math.round(y) + 'px';
      typeOut(box);
      dlg.onpointerdown = function (e) { if (e.target.closest('button')) return; var r = dlg.getBoundingClientRect();
        if ((e.clientY - r.top) / k < textY) { var sx = e.clientX - r.left, sy = e.clientY - r.top, mv = function (ev) { dlg.style.left = (ev.clientX - sx) + 'px'; dlg.style.top = (ev.clientY - sy) + 'px'; },
          up = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); var r2 = dlg.getBoundingClientRect(); pos = [r2.left + r2.width / 2, r2.top + r2.height / 2]; };
          window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); } };
      dlg.onclick = function (e) { var b = e.target.closest('button'); if (!b) { if (typer) typer.done(); return; } G().snd && G().snd('click'); if (typer) typer.done(); var o = b.getAttribute('data-o'), kk = b.getAttribute('data-b');
        if (o != null) { res(+o); return; } if (kk === 'end') { close(); rej(END); return; } res(kk); };
    });
  }
  function close() { if (typer) { clearInterval(typer.id); typer = null; } if (dlg) { dlg.style.display = 'none'; dlg.innerHTML = ''; } QD.busy = false; }
  QD.close = close;
  // 對話工具（照原著腳本的 sendNext／sendNextPrev／sendPrev／sendOk／sendYesNo／sendAcceptDecline／sendSimple）
  function Ctx(npc) { this.npc = npc; this.hist = []; }
  Ctx.prototype._run = function (t, btns) { var c = this; return page(c.npc, t, btns).then(function (b) {
      if (b === 'prev' && c.hist.length) { var h = c.hist.pop(); return page(c.npc, h[0], h[1]).then(function (b2) { if (b2 === 'next') return c._run(t, btns); return b2; }); }
      if (b === 'next') c.hist.push([t, btns]); else c.hist = []; return b; }); };
  Ctx.prototype.next = function (t) { return this._run(t, this.hist.length ? ['prev', 'next'] : ['next']); };
  Ctx.prototype.nextPrev = function (t) { return this._run(t, ['prev', 'next']); };
  Ctx.prototype.prev = function (t) { var c = this; return this._run(t, ['prev']).then(function () { close(); throw END; }); };
  Ctx.prototype.ok = function (t) { this.hist = []; return page(this.npc, t, ['ok']).then(function () { }); };
  Ctx.prototype.yesNo = function (t) { this.hist = []; return page(this.npc, t, ['no', 'yes']).then(function (b) { return b === 'yes'; }); };
  Ctx.prototype.acceptDecline = function (t) { this.hist = []; return page(this.npc, t, ['dec', 'acc']).then(function (b) { return b === 'acc'; }); };
  Ctx.prototype.menu = function (t) { this.hist = []; return page(this.npc, t, []).then(function (b) { return typeof b === 'number' ? b : -1; }); };
  // 腳本可用的動作
  Ctx.prototype.me = function () { return G().me; };
  Ctx.prototype.lv = function () { return G().me.lv; };
  Ctx.prototype.job = function () { return jobCode(); };
  Ctx.prototype.meso = function (d) { var me = G().me; if (d) { me.meso = (me.meso || 0) + d; G().sys((d > 0 ? '得到' : '花費') + ' 楓幣 ' + Math.abs(d), 'exp'); G().save(); } return me.meso || 0; };
  Ctx.prototype.have = function (id, n) { return count(id) >= (n || 1); };
  Ctx.prototype.gain = function (id, n) { var r = giveItem(id, n); if (r && n > 0) (this.rw = this.rw || { it: [] }).it.push([id, n]); return r; };
  Ctx.prototype.warp = function (m, p) { close(); G().enterMap(String(m), p); };
  Ctx.prototype.qs = function (id) { return QD.state(id); };
  Ctx.prototype.qStart = function (id) { startQ(id, true); };
  Ctx.prototype.qEnd = function (id) { return endQ(id, true); };
  Ctx.prototype.shop = function () { close(); openOld(this.npc, 'shop'); };
  Ctx.prototype.storage = function () { close(); openOld(this.npc, 'storage'); };
  Ctx.prototype.taxi = function () { close(); openOld(this.npc, 'taxi'); };
  Ctx.prototype.hp = function (v) { var me = G().me; if (v != null) me.hp = v; return me.hp; };
  Ctx.prototype.hpMax = function () { return G().hpMax(); };
  Ctx.prototype.gender = function () { return G().me.g === 'f' ? 1 : 0; };
  Ctx.prototype.exp = function (x) { (this.rw = this.rw || { it: [] }).x = (this.rw.x || 0) + x; var me = G().me, e = Math.round(x * QD.expMul(me.lv)); G().gainExp(e / (G().rates ? G().rates.exp : 1), false); G().sys('經驗 +' + e, 'exp'); };
  Ctx.prototype.forceStart = function (id) { st()[id] = { s: 1, k: {} }; G().save(); };
  Ctx.prototype.forceEnd = function (id) { var D = QD.q[id], S = st()[id] || (st()[id] = { s: 1, k: {} }), rw = this.rw || { it: [] }; this.rw = null; partyPeers().forEach(function (p) { qsend({ k: 'fins', q: id, rw: rw }, p); });   // 腳本任務也全隊一起完成、一起領獎勵
    S.s = 2; S.t = Date.now(); G().announce('任務完成「' + D.n + '」'); G().snd && G().snd('questClear'); G().save(); };
  Ctx.prototype.info = function (k) { tuto(k); };
  Ctx.prototype.cnt = function (id) { return count(id); };
  // 原著伺服器自訂的進度旗標（例：二轉 100003～100011），不會出現在任務視窗
  Ctx.prototype.flag = function (id, s) { if (s) st()[id] = { s: s, k: {}, t: Date.now() }; else delete st()[id]; G().save(); };
  QD.Ctx = Ctx;
  // ---------- 道具給與／收回 ----------
  function giveItem(id, n) { var g = G(), k = itemKey(id); if (!k) { regItems(); k = itemKey(id); } if (!k) { g.sys('（' + itemName(id) + '：遊戲裡還沒有這個道具）'); return false; }
    if (n < 0) { takeItem(k, -n); g.sys('交出 ' + MW.ITEMS[k].n + (-n > 1 ? ' ×' + (-n) : ''), 'exp'); return true; }
    var D = MW.ITEMS[k]; if (D.type === 'equip' || /^e/.test(k)) { for (var i = 0; i < n; i++) { var it = g.mkItem(k); if (it) g.addItem(it); } }
    else { var it2 = g.mkItem(k); if (!it2) return false; it2.q = n; g.addItem(it2); }
    g.sys('得到 ' + D.n + (n > 1 ? ' ×' + n : ''), 'exp'); return true; }
  function takeItem(k, n) { var me = G().me; ['etc', 'use', 'setup', 'equip'].forEach(function (t) { var L = me.inv[t] || []; for (var i = L.length - 1; i >= 0 && n > 0; i--) if (L[i].id === k) { var d = Math.min(n, L[i].q || 1); L[i].q = (L[i].q || 1) - d; n -= d; if (L[i].q <= 0) L.splice(i, 1); } }); return n; }
  // 原著獎勵（Act）：經驗、楓幣、名聲、道具（prop＝隨機抽一樣；gender、job 限制）、下一個任務
  function act(A, give) { if (!A) return; var g = G(), me = g.me, L = [];
    if (A.x) { var e = Math.round(A.x * QD.expMul(me.lv)); g.gainExp(e / (g.rates ? g.rates.exp : 1), false); L.push('經驗 ' + e); }
    if (A.m) { me.meso = Math.max(0, (me.meso || 0) + A.m); L.push('楓幣 ' + (A.m > 0 ? '+' : '') + A.m); }
    if (A.f) { me.fame = (me.fame || 0) + A.f; L.push('名聲 +' + A.f); }
    var its = (A.it || []).filter(function (x) { if (x[3] != null && x[3] !== 2 && x[3] !== (me.g === 'f' ? 1 : 0)) return false; if (x[4] > 0) { var jc = jobCode(), ok = false; [[1, 0], [2, 100], [4, 200], [8, 300], [16, 400], [32, 500]].forEach(function (b) { if ((x[4] & b[0]) && Math.floor(b[1] / 100) === Math.floor(jc / 100)) ok = true; }); if (!ok) return false; } return true; });
    var rnd = its.filter(function (x) { return x[2] > 0; }), sel = its.filter(function (x) { return x[2] < 0; }), fix = its.filter(function (x) { return !x[2]; });
    if (sel.length) { var pk = sel.filter(function (x) { return x[0] === QD._pick; })[0] || sel[Math.floor(Math.random() * sel.length)]; fix.push(pk); } QD._pick = null;   // 原著：prop −1＝讓玩家選一樣
    if (rnd.length) { var tot = rnd.reduce(function (a, x) { return a + x[2]; }, 0), r = Math.random() * tot; for (var i = 0; i < rnd.length; i++) { r -= rnd[i][2]; if (r < 0) { fix.push(rnd[i]); break; } } }
    fix.forEach(function (x) { if (x[1] < 0 && give === 'noTake') return; giveItem(x[0], x[1]); if (x[1] > 0) L.push(itemName(x[0]) + (x[1] > 1 ? ' ×' + x[1] : '')); });
    return L; }
  QD.selList = function (A) { var me = G().me; return ((A && A.it) || []).filter(function (x) { if (!(x[2] < 0)) return false; if (x[3] != null && x[3] !== 2 && x[3] !== (me.g === 'f' ? 1 : 0)) return false; if (x[4] > 0) { var jc = jobCode(), ok = false; [[1, 0], [2, 100], [4, 200], [8, 300], [16, 400], [32, 500]].forEach(function (b) { if ((x[4] & b[0]) && Math.floor(b[1] / 100) === Math.floor(jc / 100)) ok = true; }); if (!ok) return false; } return true; }); };
  // ---------- 接任務、交任務 ----------
  function startQ(id, quiet) { var D = QD.q[id]; st()[id] = { s: 1, k: {} }; act(D.a0); if (!quiet) G().sys('接受任務「' + D.n + '」', 'exp'); G().save(); QD.dirty = 1; }
  // 獎勵放得下嗎（原著 canHold）：固定給的、玩家選的一樣、隨機抽的（每一種都要放得下）
  function roomOk(A) { var me = G().me, its = ((A && A.it) || []).filter(function (x) { return x[1] > 0 && (x[3] == null || x[3] === 2 || x[3] === (me.g === 'f' ? 1 : 0)); }); if (!its.length) return true;
    var fix = its.filter(function (x) { return !x[2]; }), oth = its.filter(function (x) { return x[2]; }); return oth.length ? oth.every(function (o) { return G().roomFor(fix.concat([o])); }) : G().roomFor(fix); }
  QD.roomOk = roomOk;
  function endQ(id, quiet, noTake) { var D = QD.q[id], g = G(); if (!quiet && !noTake && !roomOk(D.a1)) { g.sys('請確認道具欄是否有足夠的空間。'); return false; } var S = st()[id] || (st()[id] = { s: 1, k: {} });
    if (!noTake) takePooled(id);
    var L = act(D.a1, 'noTake') || []; S.s = 2; S.t = Date.now();   // 要收回的道具已經在上面（或隊友那邊）扣過
    g.announce('任務完成「' + D.n + '」' + (L.length ? '：' + L.join('、') : '')); g.snd && g.snd('questClear'); MW.FX2 && MW.FX2.ready && MW.FX2.ready() && MW.FX2.mine && MW.FX2.mine('questClear');
    if (D.a1 && D.a1.nx && QD.q[D.a1.nx] && canStart(D.a1.nx)) startQ(D.a1.nx);
    g.save(); QD.dirty = 1; return true; }
  // 隊伍合計扣道具：先扣自己的，不夠的部分依序從隊員扣（送訊息給隊員）
  function takePooled(id) { var D = QD.q[id], need = {}, ask = {};
    (D.it1 || []).forEach(function (p) { if (p[1] > 0) need[p[0]] = p[1]; });
    // 交任務時 Act 裡的負數道具＝原著要收回的數量（通常等於需求）；需求以 Check 為準
    (D.a1 && D.a1.it || []).forEach(function (x) { if (x[1] < 0 && need[x[0]] == null) need[x[0]] = -x[1]; });
    Object.keys(need).forEach(function (iid) { var k = itemKey(iid), n = need[iid]; if (!k) return; var mine = Math.min(count(iid), n); if (mine) takeItem(k, mine); n -= mine;
      Object.keys(PC).forEach(function (p) { if (n <= 0) return; var h = Math.min(PC[p][iid] || 0, n); if (h > 0) { (ask[p] = ask[p] || {})[iid] = h; PC[p][iid] -= h; n -= h; } }); });
    var P = MW.QUEST && MW.QUEST.party; if (P) P.mem.forEach(function (m) { if (m[0] === meId()) return; qsend({ k: 'fin', q: id, take: ask[m[0]] || {} }, m[0]); }); }
  function qsend(d, to) { NET().send('pt', { k: 'q2', q2: d }, to); }   // 走組隊的連線頻道
  function meId() { return (NET() && NET().me) || 'me'; }
  // ---------- 連線：隊員道具查詢、全隊完成 ----------
  function partyPeers() { var P = MW.QUEST && MW.QUEST.party; return P ? P.mem.map(function (m) { return m[0]; }).filter(function (p) { return p !== meId(); }) : []; }
  function askCounts(ids) { PC = {}; var peers = partyPeers(); if (!peers.length || !ids.length) return Promise.resolve();
    peers.forEach(function (p) { qsend({ k: 'cnt', ids: ids }, p); });
    return new Promise(function (r) { var t0 = Date.now(), iv = setInterval(function () { if (Object.keys(PC).length >= peers.length || Date.now() - t0 > 900) { clearInterval(iv); r(); } }, 60); }); }
  function onQ2(d, from) { var g = G(); if (!g || !g.me) return;
    if (d.k === 'cnt') { var c = {}; (d.ids || []).forEach(function (i) { c[i] = count(i); }); qsend({ k: 'cr', c: c }, from); return; }
    if (d.k === 'cr') { PC[from] = d.c || {}; return; }
    if (d.k === 'fins' && QD.q[d.q]) { var rw = d.rw || {}, nm2 = ((g.others || {})[from] || {}).n || '隊友', L2 = []; g.sys(nm2 + ' 交了任務「' + QD.q[d.q].n + '」，全隊一起完成', 'exp');
      if (rw.x) { var e2 = Math.round(rw.x * QD.expMul(g.me.lv)); g.gainExp(e2 / (g.rates ? g.rates.exp : 1), false); L2.push('經驗 ' + e2); }
      (rw.it || []).forEach(function (x) { if (giveItem(x[0], x[1])) L2.push(itemName(x[0]) + (x[1] > 1 ? ' ×' + x[1] : '')); });
      var S2 = st()[d.q] || (st()[d.q] = { s: 1, k: {} }); S2.s = 2; S2.t = Date.now(); g.announce('任務完成「' + QD.q[d.q].n + '」' + (L2.length ? '：' + L2.join('、') : '')); g.save(); QD.dirty = 1; MW.UI && MW.UI.render && MW.UI.render(); return; }
    if (d.k === 'fin' && QD.q[d.q]) { var D = QD.q[d.q]; Object.keys(d.take || {}).forEach(function (i) { var k = itemKey(i); if (k) takeItem(k, d.take[i]); });
      var nm = ((g.others || {})[from] || {}).n || '隊友'; g.sys(nm + ' 交了任務「' + D.n + '」，全隊一起完成', 'exp'); endQ(d.q, false, true); MW.UI && MW.UI.render && MW.UI.render(); } }
  // ---------- 任務流程（原著 Say：0＝接任務、1＝交任務；yes／no／stop／lost／ask） ----------
  function lines(o) { return Object.keys(o || {}).filter(function (k) { return /^\d+$/.test(k); }).sort(function (a, b) { return a - b; }).map(function (k) { return o[k]; }).filter(function (x) { return typeof x === 'string'; }); }
  function seq(c, L, last) { var p = Promise.resolve(), i = 0; L.forEach(function (t, j) { p = p.then(function () { return j === L.length - 1 && last ? last(t) : c.next(t); }); }); return p; }
  function flowStart(c, id) { if (QD.qs[id] && QD.qs[id].start) return QD.qs[id].start(c, id); var D = QD.q[id], S = D.y0 || {}, L = lines(S);
    var ask = S.yes || S.no ? function (t) { return c.acceptDecline(t); } : null;
    if (!L.length) { startQ(id); return Promise.resolve(); }
    if (S.ask) { var j = 0;   // 原著問答：stop[頁].answer 是正確選項（從 1 數），答錯顯示 stop[頁][選項]
      var step = function () { if (j >= L.length - 1) return (ask ? ask(L[j]) : c.ok(L[j]).then(function () { return true; })).then(function (y) { if (y === false) { var N = lines(S.no); return N.length ? seq(c, N, function (t) { return c.ok(t); }) : null; } startQ(id); var Y = lines(S.yes); if (Y.length) return seq(c, Y, function (t) { return c.ok(t); }); });
        var Q = S.stop && S.stop[String(j)]; if (!Q || !Q.answer) { return c.next(L[j++]).then(step); }
        return c.menu(L[j]).then(function (sel) { if (sel !== Q.answer - 1) { var w = Q[String(sel)]; return c.ok(typeof w === 'string' ? w : (w && lines(w)[0]) || '……'); } j++; return step(); }); };
      return step(); }
    return seq(c, L, ask ? function (t) { return ask(t); } : function (t) { return c.ok(t).then(function () { return true; }); }).then(function (yes) {
      if (yes === false) { var N = lines(S.no); return N.length ? seq(c, N, function (t) { return c.ok(t); }) : null; }
      startQ(id); var Y = lines(S.yes); if (Y.length) return seq(c, Y, function (t) { return c.ok(t); }); }); }
  function flowEnd(c, id) { if (QD.qs[id] && QD.qs[id].end && !endReason(id)) return QD.qs[id].end(c, id); var D = QD.q[id], S = D.y1 || {}, r = endReason(id);
    if (r) { var stp = S.stop || {}, t = stp[r === 'meso' ? 'money' : r]; t = t && (typeof t === 'string' ? t : lines(t)[0]); t = t || lines(stp)[0] || (stp['default'] && lines(stp['default'])[0]);
      // 原著：任務道具弄丟了可以再要一次（lost）
      if (r === 'item' && S.lost && D.a0 && (D.a0.it || []).some(function (x) { return x[1] > 0 && count(x[0]) === 0; })) {
        return seq(c, lines(S.lost), function (t2) { return c.ok(t2); }).then(function () { (D.a0.it || []).forEach(function (x) { if (x[1] > 0 && count(x[0]) === 0) giveItem(x[0], x[1]); }); }); }
      return c.ok(t || ('#b' + D.n + '#k 還沒完成。\\n\\n' + progTxt(id))); }
    if (!roomOk(D.a1)) return c.ok('請確認道具欄是否有足夠的空間。');   // 原著：獎勵放不下就不能完成任務
    var L = lines(S);
    if (S.ask) {   // 原著問答：第 0 頁是題目，答錯的選項在 stop 裡
      return c.menu(L[0]).then(function (sel) { var wrong = S.stop && S.stop['0'] && S.stop['0'][String(sel)]; if (wrong) return c.ok(typeof wrong === 'string' ? wrong : lines(wrong)[0]);
        endQ(id); var R = L.slice(1); return R.length ? seq(c, R, function (t) { return c.ok(t); }) : null; }); }
    var SL = QD.selList(D.a1); if (SL.length > 1 && !QD._picked) { var tq = L.length ? L[L.length - 1] + '#b' : '#b'; SL.forEach(function (x, i) { tq += '\\r\\n#L' + i + '##i' + x[0] + '# #t' + x[0] + '##l'; });
      var go = function () { return c.menu(tq).then(function (k) { if (!SL[k]) return; QD._pick = SL[k][0]; QD._picked = 1; return flowEnd(c, id); }).then(function (r) { QD._picked = 0; return r; }, function (e) { QD._picked = 0; throw e; }); };
      return seq(c, L.slice(0, -1)).then(go); }
    if (QD._picked) L = [];
    var after = lines(S.yes);
    if (!L.length) { endQ(id); return after.length ? seq(c, after, function (t) { return c.ok(t); }) : Promise.resolve(); }
    return seq(c, L, after.length ? null : function (t) { return c.ok(t); }).then(function () { endQ(id); if (after.length) return seq(c, after, function (t) { return c.ok(t); }); }); }
  function progTxt(id) { var D = QD.q[id], L = [];
    (D.it1 || []).forEach(function (p) { if (p[1] > 0) L.push('#t' + p[0] + '# ' + Math.min(pooled(p[0]), p[1]) + '/' + p[1]); });
    mobProg(id).forEach(function (m) { L.push('#o' + m[0] + '# ' + m[1] + '/' + m[2]); }); return L.join('\\n'); }
  QD.progTxt = progTxt; QD.mobProg = mobProg; QD.askCounts = function (ids) { return askCounts(ids); }; QD.peerCounts = function () { return PC; }; QD.peers = function () { return partyPeers(); };   // 任務提示視窗用（任務道具＝隊伍成員加總）
  // ---------- 點 NPC ----------
  function rel(npc) { var A = [], B = [];
    Object.keys(QD.q).forEach(function (id) { var D = QD.q[id], s = QD.state(id);
      if (s === 1 && (D.e || D.s) === npc) B.push(id); else if (D.s === npc && canStart(id) && !D.auto) A.push(id); });
    return { start: A, end: B }; }
  QD.rel = rel;
  function oldTalk(key) { return QD._talk0 && QD._talk0(key); }
  function openOld(npc) { oldTalk('o' + npc); }
  function defLine(npc) { var L = QD.dl[npc]; return L && L.length ? L[Math.floor(Math.random() * L.length)] : null; }
  function talk(npc) {
    if (QD.busy) { if (dlg && dlg.style.display !== 'none' && dlg.innerHTML) { if (MW.UI && MW.UI.diag) G().sys('[診斷] 對話框已經開著，這次點擊不處理'); return; } close(); }   // 對話框已經不見了卻還卡著：解除
    var N = MW.NPCS['o' + npc]; if (!N) return;
    var R = rel(npc), scr = QD.scr[npc], c = new Ctx(npc), qs = R.end.concat(R.start);
    var ids = []; R.end.forEach(function (id) { (QD.q[id].it1 || []).forEach(function (p) { if (ids.indexOf(p[0]) < 0) ids.push(p[0]); }); });
    QD.busy = true;
    askCounts(ids).then(function () {
      if (!qs.length) { if (scr) return scr(c); if (N.shop || N.storage || N.taxi || N.job) { close(); oldTalk('o' + npc); return; } var t = defLine(npc); if (t) return c.ok(t); if ((N.say && N.say.length) || (MW.QUEST && MW.QUEST.npcHtml('o' + npc))) { close(); oldTalk('o' + npc); return; } return c.ok('無對話'); }   /* 沒有對話也沒有任務的 NPC：顯示「無對話」 */
      // 原著：NPC 有任務時先列出任務（藍色＝可接、綠色＝可交／進行中），最後一項是一般對話
      var t2 = (defLine(npc) || '有什麼事嗎？') + '\\n\\n'; qs.forEach(function (id, i) { t2 += '#L' + i + '#' + (R.end.indexOf(id) >= 0 ? '#g【進行中】' : '#b【可接】') + QD.q[id].n + '#k#l\\n'; });
      t2 += '#L99#聊天#l';
      return c.menu(t2).then(function (sel) { if (sel === 99) { if (scr) return scr(c); if (N.shop || N.storage || N.taxi || N.job) { close(); oldTalk('o' + npc); return; } var t = defLine(npc); return t ? c.ok(t) : null; }
        var id = qs[sel]; if (!id) return; return R.end.indexOf(id) >= 0 ? flowEnd(c, id) : flowStart(c, id); });
    }).then(function () { close(); MW.UI && MW.UI.st && MW.UI.st.win === 'quest' && MW.UI.render(); }, function (e) { close(); if (e !== END) console.error(e); });
  }
  QD.talk = talk;
  // 召喚袋（原著 Consume 0210）：用了在身邊召喚怪物，每一隻各自擲機率（原著伺服器不限地圖）
  (function hookSack() { var UI = MW.UI, N0 = NET(); if (!UI || !UI.useItem || !G() || !N0 || !N0.handlers.gm) return setTimeout(hookSack, 500); var u0 = UI.useItem;
    var gm0 = N0.handlers.gm; N0.handlers.gm = function (d) { var self = this, args = arguments, D = d && d.op === 'spawn' && MW.MOBS[d.type]; if (D && window.MWA && !window.MWA.mobs[D.art]) { load(D.id).then(function () { if (window.MWA.mobs[D.art]) gm0.apply(self, args); }); return; } return gm0.apply(this, arguments); };   // 別人用召喚袋：怪物圖還沒載入就先載入再生怪
    function load(id) { var A = window.MWA && window.MWA.mobs; if (!A || A['ms_' + id]) return Promise.resolve(); return new Promise(function (r) { var s = document.createElement('script'); s.src = 'mw-mob-' + id + '.js?v=29'; s.onload = s.onerror = function () { r(); }; document.head.appendChild(s); }); }
    function key(id) { return Object.keys(MW.MOBS).filter(function (k) { return MW.MOBS[k].id === id; })[0]; }
    UI.useItem = function (idx) { var g = G(), it = g.me.inv.use[idx], D = it && MW.ITEMS[it.id]; if (!D || !D.summon) return u0.apply(this, arguments);
      if (g.pl.dead) return;   // 原著（伺服器 UseSummonBagHandler）：哪張地圖都能用
      var L = D.summon.filter(function (x) { return Math.random() * 100 < x[1] && key(x[0]); }).map(function (x) { return key(x[0]); });
      it.q--; if (it.q <= 0) g.me.inv.use.splice(idx, 1); UI.slotDirty = 1; if (UI.st.win === 'inv') UI.render(); g.sys('使用了「' + D.n + '」，袋子裡的怪物跑出來了！'); g.snd && g.snd('pick');
      var mid = g.mapId, x = g.pl.x, y = g.pl.y;
      Promise.all(L.map(function (k) { return load(MW.MOBS[k].id); })).then(function () { var g2 = G(); if (g2.mapId !== mid) return;
        L.forEach(function (k, i) { var px = x + (i - (L.length - 1) / 2) * 30; if (g2.auth) g2.spawnMob(k, px, y, 'gm'); else NET().send('gm', { op: 'spawn', m: mid, type: k, x: px, y: y, n: 1 }); }); }); };
  })();
  // 任務資料檔（mw-q-*.js）沒載入成功的話（網路斷掉、檔案沒更新到），NPC 會沒有對話也沒有任務 → 自動重新下載一次；開發者模式會提示
  var QFILES = { 'mw-q-maple.js?v=67': '1021', 'mw-q-vic1.js?v=68': '2000', 'mw-q-vic2.js?v=68': '2040', 'mw-q-oss.js?v=90': '3200' };
  setTimeout(function chk(n) { n = n || 0; var miss = Object.keys(QFILES).filter(function (f) { return !QD.q[QFILES[f]]; }); if (!miss.length) return;
    var g = G(); if (g && g.sys && localStorage.getItem('mw_gm') === '1') g.sys('[診斷] 任務資料沒有載入：' + miss.map(function (f) { return f.split('?')[0]; }).join('、') + (n ? '（重新下載失敗）' : '（重新下載中）'));
    if (n >= 2) return; miss.forEach(function (f) { var s = document.createElement('script'); s.src = f + '&t=' + Date.now(); document.head.appendChild(s); }); setTimeout(function () { chk(n + 1); }, 8000); }, 6000);
  // ---------- 任務記號（NPC 頭上）、任務視窗 ----------
  function mark(npc) { var R = rel(npc); if (R.end.some(function (id) { return QD.canEnd(id); })) return '?'; if (R.start.length) return '!'; if (R.end.length) return '…'; return ''; }
  function logHtml() { var H = '<div class="det" style="margin:6px 0"><b>原著任務</b></div>', on = [], done = [];
    Object.keys(st()).forEach(function (id) { var D = QD.q[id]; if (!D) return; (st()[id].s === 1 ? on : done).push(id); });
    on.forEach(function (id) { var D = QD.q[id], t = (D.i && (D.i[1] || D.i[0])) || ''; H += '<div class="det" style="margin:6px 0"><b>【進行中】' + esc(D.n) + '</b><br><small>' + fmt(t) + '</small>' + (progTxt(id) ? '<br>' + fmt(progTxt(id)) : '') + '<br><small>找 ' + esc(npcName(D.e || D.s)) + ' 交任務' + (QD.canEnd(id) ? '（可以交了）' : '') + '</small></div>'; });
    if (done.length) H += '<div class="det" style="margin:6px 0"><b>已完成 ' + done.length + ' 個</b><br><small>' + done.slice(-30).map(function (id) { return esc(QD.q[id].n); }).join('、') + '</small></div>';
    return H; }
  // ---------- 原著傳送點腳本（pi.*）：按上鍵或碰觸觸發；blockPortal＝這次登入不再觸發 ----------
  var PS = MW.PSCR = {}, blk = {};
  window.MW_PSCR_ADD = function (o) { for (var k in o) PS[k] = o[k]; };
  function Pi(name) { this.name = name; }
  Pi.prototype.qStarted = function (id) { return QD.state(id) === 1; };
  Pi.prototype.qDone = function (id) { return QD.state(id) === 2; };
  Pi.prototype.lv = function () { return G().me.lv; };
  Pi.prototype.job = function () { return jobCode(); };
  Pi.prototype.warp = function (m, p) { G().snd && G().snd('portal'); G().enterMap(String(m), p == null ? undefined : (typeof p === 'number' ? '#' + p : p)); };
  Pi.prototype.msg = function (t) { G().sys(t); };
  Pi.prototype.block = function () { blk[G().mapId + '/' + this.name] = 1; };
  // 原著教學圖（UI.wz tutorial.img）：有圖才顯示
  Pi.prototype.info = function (k) { tuto(k); };
  // 教學圖 2.6MB：第一次用到才下載 mw-tuto.js
  var tutoLd = 0; function tuto(k) { if (window.MW_TUTO) { if (MW_TUTO[k]) showTuto(MW_TUTO[k]); return; } if (tutoLd) return; tutoLd = 1; var sc = document.createElement('script'); sc.src = 'mw-tuto.js?v=31'; sc.onload = function () { if (window.MW_TUTO && MW_TUTO[k]) showTuto(MW_TUTO[k]); }; sc.onerror = function () { tutoLd = 0; }; document.head.appendChild(sc); }
  Pi.prototype.instr = function (t) { MW.UI && MW.UI.banner ? MW.UI.banner(t) : G().sys(t); };
  Pi.prototype.npc = function (id) { talk(id); };
  function showTuto(F) { var el = document.getElementById('q2tuto'); if (!el) { el = document.createElement('div'); el.id = 'q2tuto'; el.style.cssText = 'position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:55;pointer-events:none'; document.body.appendChild(el); }
    var im = document.createElement('img'); im.style.imageRendering = 'pixelated'; el.innerHTML = ''; el.appendChild(im); var i = 0, tot = 0;
    (function step() { if (i >= F.length) { setTimeout(function () { el.innerHTML = ''; }, 2500); return; } im.src = F[i][0]; var d = F[i][3] || 100; i++; setTimeout(step, d); })(); }
  MW.PSCR_RUN = function (sc, name) { var f = PS[sc]; if (!f) { G().sys('（這個入口的原著腳本還沒做）'); return; } try { f(new Pi(name)); } catch (e) { console.error(e); } };
  function touchCheck() { var g = G(), M = g && g.map, P = g && g.pl; if (!M || !M.scp || !P || P.dead) return;
    M.scp.forEach(function (p) { var k = g.mapId + '/' + p.id; if (blk[k] || Math.abs(p.x - P.x) > 30 || Math.abs(p.y - P.y) > 50) return; if (PS[p.sc]) { blk[k] = 1; var r = new Pi(p.id); try { PS[p.sc](r); } catch (e) { console.error(e); } } }); }
  // 原著任務掉落：任務進行中才會掉（Mob 掉落表第 4 欄是任務編號）；機率照原著 × 遊戲掉落倍率
  // 原著靠特殊地圖拿的任務道具 → 改成任務進行中時，由附近的怪物掉落（只有接了任務才會掉）；箱子、花掉的任務道具照原著由 mw-rx.js 的反應物掉
  //   [道具, 最少, 最多, 任務, 機率/1000000]
  var EXTRA = { 9300018: [[4000142, 1, 1, 1018, 1000000]],
    130100: [[4003001, 1, 1, 2030, 200000]], 1110101: [[4003001, 1, 1, 2030, 200000]],
    2110200: [[4031020, 1, 1, 2050, 300000], [4031025, 1, 1, 2052, 300000]], 2230101: [[4031020, 1, 1, 2050, 300000], [4031025, 1, 1, 2052, 300000]],
    3230101: [[4031039, 1, 1, 2055, 150000]], 4230102: [[4031039, 1, 1, 2055, 150000]],
    9001006: [[4031856, 1, 1, 2191, 600000]], 9001005: [[4031857, 1, 1, 2192, 600000]] };   // 海盜二轉測驗場的章魚海盜：強力能量結晶（打手）、強力風之結晶（槍手）
  QD.EXTRA = EXTRA;
  // 這些任務：NPC 對話、任務說明都要告訴玩家「打什麼怪會掉」（接了任務才會掉）
  function hintOf(qid) { var by = {}; Object.keys(EXTRA).forEach(function (mob) { EXTRA[mob].forEach(function (d) { if (String(d[3]) !== String(qid)) return; (by[d[0]] = by[d[0]] || []).push(mob); }); });
    var its = Object.keys(by); if (!its.length) return ''; return its.map(function (it) { return '打倒' + by[it].map(function (m) { return '#o' + m + '#'; }).join('、') + '有機會掉落 #t' + it + '#'; }).join('\n') + '（接了任務才會掉）'; }
  function lastKey(o) { var ks = Object.keys(o || {}).filter(function (k) { return /^\d+$/.test(k) && typeof o[k] === 'string'; }); return ks.length ? ks.sort(function (a, b) { return a - b; }).pop() : null; }
  function addHint(o, h) { var k = o && lastKey(o); if (k != null) o[k] += '\n\n#b' + h + '#k'; }
  function applyHints() { var seen = {}; Object.keys(EXTRA).forEach(function (mob) { EXTRA[mob].forEach(function (d) { var q = String(d[3]), D = QD.q[q]; if (seen[q] || !D || D._hint) return; seen[q] = 1; var h = hintOf(q); if (!h) return; D._hint = 1;
      if (D.i) { if (D.i[1] != null) D.i[1] += '\n\n#b' + h + '#k'; if (D.i[0] != null) D.i[0] += '\n\n#b' + h + '#k'; }
      if (D.y0) addHint(D.y0.yes && lastKey(D.y0.yes) != null ? D.y0.yes : D.y0, h);
      if (D.y1 && D.y1.stop && D.y1.stop.item) addHint(D.y1.stop.item, h); }); }); }
  QD.applyHints = applyHints;
  // 原著「危險！」系列、艾溫：要打的是特殊地圖叫出來的綠菇菇／殭屍菇菇，本遊戲沒有那張地圖 → 打一般的綠菇菇／殭屍菇菇也算
  var KILL_AS = { 9101000: 1110100, 9101001: 2230101 };
  function questDrop(id, mob) { var g = G(), T = ((window.MW_WORLD && MW_WORLD.drops || {})[id] || []).concat(EXTRA[id] || []); if (!T.length || !MW.J2 || !MW.J2.localDrop) return;
    T.forEach(function (d) { if (!d[3] || QD.state(d[3]) !== 1) return; var k = itemKey(d[0]); if (!k) { regItems(); k = itemKey(d[0]); } if (!k) return;
      if (Math.random() >= Math.min(1, d[4] / 1e6 * ((g.rates && g.rates.drop) || 1))) return;
      var dead = Object.keys(g.mobs).map(function (x) { return g.mobs[x]; }).filter(function (m) { return m.type === mob && m.dead; })[0], P = g.pl;
      MW.J2.localDrop(dead ? dead.x : P.x + P.face * 30, dead ? dead.y : P.y, { id: k, q: d[1] + Math.floor(Math.random() * (d[2] - d[1] + 1)) }); }); }
  // ---------- 掛上遊戲 ----------
  var hook = setInterval(function () {
    var g = G(), U = MW.UI, N = NET(), Q = MW.QUEST; if (!g || !g.gainExp || !U || !U.talk || !U.render || !N || !N.handlers || !N.handlers.pt || !Q || !Q.mark) return; clearInterval(hook); regItems();
    QD._talk0 = U.talk; U.talk = function (key) { var m = /^o(\d+)$/.exec(key || ''); if (m && MW.NPCS[key]) { talk(+m[1]); return; } return QD._talk0.apply(this, arguments); };
    var pt0 = N.handlers.pt; N.on('pt', function (d, from) { if (d && d.k === 'q2') { onQ2(d.q2 || {}, from); return; } return pt0 && pt0.apply(this, arguments); }); setInterval(touchCheck, 150);
    // 尤娜的購物問答：原著在購物商城用 1 楓幣買「購物新手指南」→ 本遊戲：任務進行中進入購物商城就拿到
    setInterval(function () { var g2 = G(); if (g2 && g2.inCS && QD.state(8020) === 1 && !count(4031180)) { giveItem(4031180, 1); g2.sys('在購物商城拿到了購物新手指南', 'exp'); } }, 1000);
    // 擊倒怪物：原著任務的擊倒數（只算自己擊倒的）
    var ge = g.gainExp; g.gainExp = function (e, fromMob, mob) { var r = ge.apply(this, arguments); if (mob && MW.MOBS[mob]) { var id = MW.MOBS[mob].id, S = st(), ch = false;
      Object.keys(S).forEach(function (q) { var s = S[q], D = QD.q[q]; if (!D || s.s !== 1 || !D.mob) return; D.mob.forEach(function (m) { if (m[0] !== id && KILL_AS[m[0]] !== id) return; var kid = m[0]; s.k = s.k || {}; var c0 = s.k[kid] || 0; if (c0 < m[1]) { s.k[kid] = c0 + 1; ch = true; g.sys('「' + D.n + '」' + mobName(id) + ' ' + s.k[kid] + '/' + m[1], 'exp'); } }); });
      if (ch) g.save(); questDrop(id, mob); } return r; };
    // 原著任務自訂的 k 開頭任務、舊的二轉考驗（j2）刪掉，改用原著流程
    Object.keys(Q.LIST || {}).forEach(function (k) { if (/^(k\d|j2)/.test(k)) delete Q.LIST[k]; });
    var oq = g.me && g.me.quests; if (oq) Object.keys(oq).forEach(function (k) { if (/^(k\d|j2)/.test(k)) delete oq[k]; });
    var mk = Q.mark; Q.mark = function (npc) { var m = /^o(\d+)$/.exec(npc || ''), r = m ? mark(+m[1]) : ''; return r === '?' ? r : (mk.apply(this, arguments) || r); };
    var r0 = U.render; U.render = function () { var r = r0.apply(this, arguments); if (U.st.win === 'quest') { var h = document.getElementById('winhost'); if (h) h.insertAdjacentHTML('beforeend', logHtml()); } return r; };
  }, 120);
})();
