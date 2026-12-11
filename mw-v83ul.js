// ==========================================================================
// 原著 v83 好友／組隊視窗（UIWindow.img/UserList 312×389）：好友、組隊兩個分頁（公會、聯盟、黑名單沒有做，分頁按不下去）
//   好友：照原著要對方同意；同一頻道的玩家才找得到、看得到上線（頻道＝房間）；名單存在角色身上，最多 20 人；不限等級
//   組隊：mw-quest.js 的隊伍（原著 6 人；電腦隊員另外算），不限等級；收到邀請跳出確認框
//   位置參考 Voyage Client（MIT）從原著圖量出的數字
// ==========================================================================
(function () {
  var MW = window.MW, A5 = window.MW_UI5; if (!A5 || !A5.ul) return;
  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !UI || !MW.V83WIN || !MW.V83WIN.api || !MW.V83BAR || !MW.QUEST || !MW.QUEST.answer || !MW.NET || !G.me) return; clearInterval(hook); start(G, R, UI); }, 60);
  function start(G, R, UI) {
    var X = MW.V83WIN.api, U5 = A5.ul, Q = MW.QUEST, N = MW.NET, Btn = function (a, x, y, fn, en, vis) { return X.Btn(a, x, y, fn, vis, en); }, drawAt = X.drawAt, text = X.text;
    var TAB_X = [8, 44, 76, 108, 165], TAB_W = [32, 28, 28, 52, 45], ROW = 18, SEL = '#336699', BUD_MAX = 20, GRP = '預設群組';
    var closed = {}, onlineOnly = false;
    function meId() { return N.me || N.self || 'me'; }
    function buds() { var me = G.me; return me.buddies = me.buddies || []; }
    function findByName(nm) { var k = Object.keys(G.others || {}).filter(function (id) { return !/^bot:/.test(id) && G.others[id].n === nm; })[0]; return k || null; }
    function jobN(j) { var J = MW.JOBS[j] || MW.JOBS.beginner; return J ? J.n : ''; }
    function gopt(k) { return !(MW.GAMEOPT && MW.GAMEOPT[k] === false); }
    // ---------- 網路：好友邀請（借用組隊的 pt 訊息，k 以 bud 開頭） ----------
    var h0 = N.handlers.pt; N.on('pt', function (d, from) {
      if (d && d.k === 'budreq') { if (!gopt('friends') || buds().length >= BUD_MAX) { N.send('pt', { k: 'budno', nm: G.me.name }, from); return; }
        if (buds().some(function (b) { return b.name === d.nm; })) { N.send('pt', { k: 'budok', nm: G.me.name }, from); return; }
        X.dialog(d.nm + ' 想加你為好友，要接受嗎？', null, function (ok) { if (ok) { add(d.nm); N.send('pt', { k: 'budok', nm: G.me.name }, from); G.sys('和 ' + d.nm + ' 成為好友了', 'exp'); } else N.send('pt', { k: 'budno', nm: G.me.name }, from); }); return; }
      if (d && d.k === 'budok') { add(d.nm); G.sys('和 ' + d.nm + ' 成為好友了', 'exp'); return; }
      if (d && d.k === 'budno') { G.sys(d.nm + ' 拒絕了好友邀請'); return; }
      if (d && (d.k === 'invack' || d.k === 'busy') && invW[from]) { clearTimeout(invW[from]); delete invW[from]; if (d.k === 'invack') return; }
      if (d && d.k === 'inv') N.send('pt', { k: 'invack' }, from);   // 回報「邀請收到了」
      if (d && d.k === 'inv' && !gopt('partyInvite')) { N.send('pt', { k: 'busy' }, from); return; }
      h0 && h0(d, from);
      // 原著：收到組隊邀請跳出確認框
      if (d && d.k === 'inv' && Q.invitation()) { var iv = Q.invitation(); X.dialog(iv.nm + ' 邀請你加入隊伍，要加入嗎？', null, function (ok) { Q.answer(ok); }); } });
    // 邀請 6 秒沒有回音＝對方連線不通：提示並重新配對
    var invW = {}, inv0 = Q.invite; Q.invite = function (pid) { inv0.apply(this, arguments); if (!pid || /^bot:/.test(pid)) return; clearTimeout(invW[pid]);
      invW[pid] = setTimeout(function () { delete invW[pid]; G.sys('邀請沒有送達，對方的連線不穩，正在重新連線，請稍後再邀請一次。'); N.rejoin && N.rejoin(); }, 6000); };
    function add(nm) { if (buds().some(function (b) { return b.name === nm; })) return; buds().push({ name: nm, group: GRP }); G.save(); }
    // ---------- 視窗 ----------
    function mk() { var o = X.win('userlist', U5.bg, 312, 389); o.btns = []; o.bg = null; o.tab = MW.UL_TAB != null ? MW.UL_TAB : Q.party ? 1 : 0; MW.UL_TAB = null; o.sel = null; o.first = [0, 0];
      o.defX = function () { return Math.max(0, MW.V83BAR.S.W - 312 - 180); }; o.defY = function () { return Math.max(0, Math.min(60, MW.V83BAR.S.H - 71 - 389)); };
      o.btns.push(Btn(window.MW_UI4.basic.close, 292, 8, function () { MW.V83WIN.close('userlist'); }));
      var B = U5.fb, P = U5.pb, t0 = function () { return o.tab === 0; }, t1 = function () { return o.tab === 1; };
      function selBud() { return o.tab === 0 && o.sel && o.sel.b; } function selMem() { return o.tab === 1 && o.sel && o.sel.m; }
      function isLdr() { return Q.party && Q.party.ldr === meId(); }
      // 好友分頁的按鈕
      o.btns.push(Btn(B.BtAddFriend, 5, 81, function () { if (buds().length >= BUD_MAX) { X.notice('好友名單已滿（' + BUD_MAX + ' 人）。'); return; }
        askName('請輸入要加入好友的角色名稱', function (nm) { if (nm === G.me.name) return; var pid = findByName(nm); if (!pid) { X.notice('這個頻道找不到「' + nm + '」。'); return; } N.send('pt', { k: 'budreq', nm: G.me.name }, pid); G.sys('已向 ' + nm + ' 送出好友邀請'); }); }, null, t0));
      o.btns.push(Btn(B.BtAddGroup, 72, 81, function () { }, function () { return false; }, t0));
      o.btns.push(Btn(B.BtShowOnline, 232, 81, function () { onlineOnly = true; }, null, function () { return t0() && !onlineOnly; }));
      o.btns.push(Btn(B.BtShowAll, 232, 81, function () { onlineOnly = false; }, null, function () { return t0() && onlineOnly; }));
      o.btns.push(Btn(B.BtGroupWhisper, 8, 342, function () { }, function () { return false; }, t0));
      o.btns.push(Btn(B.BtChat, 99, 342, function () { }, function () { return false; }, t0));
      o.btns.push(Btn(B.BtWhisper, 254, 342, function () { }, function () { return false; }, t0));
      o.btns.push(Btn(B.BtMod, 8, 363, function () { }, function () { return false; }, t0));
      o.btns.push(Btn(B.BtDelete, 49, 363, function () { var b = selBud(); if (!b) return; X.dialog('要把 ' + b.name + ' 從好友名單刪除嗎？', null, function (ok) { if (!ok) return; var L = buds(), i = L.indexOf(b); if (i >= 0) L.splice(i, 1); o.sel = null; G.save(); }); }, function () { return !!selBud(); }, t0));
      o.btns.push(Btn(B.BtParty, 99, 363, function () { var b = selBud(), pid = b && findByName(b.name); if (pid) Q.invite(pid); }, function () { var b = selBud(); return !!(b && findByName(b.name)); }, t0));
      o.btns.push(Btn(B.BtBlock, 182, 363, function () { }, function () { return false; }, t0));
      o.btns.push(Btn(B.BtMessage, 254, 363, function () { }, function () { return false; }, t0));
      // 組隊分頁的按鈕
      o.btns.push(Btn(P.BtCreate, 13, 356, function () { Q.create(); }, function () { return !Q.party; }, t1));
      o.btns.push(Btn(P.BtSearch, 72, 346, function () { }, function () { return false; }, t1));
      o.btns.push(Btn(P.BtHP, 132, 346, function () { }, function () { return false; }, t1));
      o.btns.push(Btn(P.BtKick, 190, 345, function () { var m = selMem(); if (!m || m[0] === meId()) return; X.dialog('要把 ' + m[1] + ' 踢出隊伍嗎？', null, function (ok) { if (!ok) return; if (/^bot:/.test(m[0]) && MW.BOT) MW.BOT.remove(m[0]); else Q.kick(m[0]); o.sel = null; }); },
        function () { var m = selMem(); return !!(isLdr() && m && m[0] !== meId()); }, t1));
      o.btns.push(Btn(P.BtWhisper, 249, 346, function () { }, function () { return false; }, t1));
      o.btns.push(Btn(P.BtInvite, 72, 366, function () { askName('請輸入要邀請的角色名稱', function (nm) { var pid = findByName(nm); if (!pid) { X.notice('這個頻道找不到「' + nm + '」。'); return; } Q.invite(pid); }); }, function () { return !Q.party || isLdr(); }, t1));
      o.btns.push(Btn(P.BtChangeBoss, 132, 366, function () { }, function () { return false; }, t1));
      o.btns.push(Btn(P.BtWithdraw, 190, 365, function () { if (!Q.party) return; X.dialog(isLdr() ? '要解散隊伍嗎？' : '要離開隊伍嗎？', null, function (ok) { if (ok) { Q.leave(); o.sel = null; } }); }, function () { return !!Q.party; }, t1));
      o.btns.push(Btn(P.BtChat, 249, 366, function () { }, function () { return false; }, t1));
      o.under = function (c) { drawAt(c, o.tab === 0 ? U5.bg3 : U5.bg, 0, 0); };
      // ---------- 清單 ----------
      function model() { var rows = [], y = 0;
        if (o.tab === 0) { var L = buds().slice().sort(function (a, b) { return a.name.localeCompare(b.name); }), on = L.filter(function (b) { return !!findByName(b.name); }), open = !closed[GRP];
          rows.push({ y: y, h: ROW, kind: 'group', label: GRP + '(' + on.length + '/' + L.length + ')', open: open }); y += ROW;
          if (open) { var shown = onlineOnly ? on : L; if (!shown.length) { rows.push({ y: y, h: ROW, kind: 'none' }); y += ROW; }
            for (var i = 0; i < shown.length; i += 2) { for (var k = 0; k < 2 && i + k < shown.length; k++) rows.push({ y: y, h: ROW, x: k * 128, w: 128, kind: 'buddy', b: shown[i + k] }); y += ROW; } }
          return { rows: rows, h: y }; }
        var p = Q.party, mem = p ? p.mem : [], online = [], off = [];
        mem.forEach(function (m) { var o2 = m[0] === meId() ? { m: G.mapId, l: G.me.lv, j: G.me.job } : G.others[m[0]]; if (o2) online.push([m, o2]); else off.push([m, null]); });
        function sect(bar, list, cnt) { rows.push({ y: y, h: 27, kind: 'bar', art: bar, cnt: cnt }); y += 31; rows.push({ y: y, h: 18, kind: 'art', art: U5.p.party5 }); y += 18;
          if (!list.length) { rows.push({ y: y, h: ROW, kind: 'none', art: U5.p.party1 }); y += ROW; }
          list.forEach(function (x) { rows.push({ y: y, h: ROW, kind: 'mem', m: x[0], o: x[1] }); y += ROW; }); rows.push({ y: y, h: 4, kind: 'art', art: U5.p.party2 }); y += 4; }
        var here = online.filter(function (x) { return x[1].m === G.mapId; }).length;
        sect(U5.p.party0, online.sort(function (a, b) { return (b[1].m === G.mapId) - (a[1].m === G.mapId) || (a[0][1] < b[0][1] ? -1 : 1); }), here + '/' + mem.length); y += 10;
        sect(U5.p.party4, off, off.length + '/' + mem.length); return { rows: rows, h: y }; }
      var V = [{ x: 8, y: 113, h: 188 }, { x: 6, y: 53, h: 278 }];
      o.body = function (c) {
        for (var i = 0; i < 5; i++) { var on = i === o.tab, lb = (on ? U5.tabOn : U5.tabOff)[String(i)], lw = lb ? lb[3] : TAB_W[i], fx = TAB_X[i] + 2, fw = lw - 4, T = window.MW_UI4.basic.tab2;
          drawAt(c, T[on ? 'fill1' : 'fill0'], fx, 23, fw, 19); if (i === 0) drawAt(c, T[on ? 'left1' : 'left0'], fx - 4, 23); drawAt(c, T[i === 4 ? (on ? 'right1' : 'right0') : 'middle' + (on ? 1 : i + 1 === o.tab ? 2 : 0)], fx + fw, 23); }
        for (var j = 0; j < 5; j++) { var l2 = (j === o.tab ? U5.tabOn : U5.tabOff)[String(j)]; if (l2) drawAt(c, l2, TAB_X[j], 28); }
        var v = V[o.tab], M = model(), maxS = Math.max(0, Math.ceil((M.h - v.h) / 33)); o.first[o.tab] = Math.min(o.first[o.tab], maxS); var sy = o.first[o.tab] * 33;
        c.save(); c.beginPath(); c.rect(v.x, v.y, 283, v.h); c.clip(); c.translate(v.x, v.y - sy);
        M.rows.forEach(function (r) { var sel = o.sel && ((r.b && o.sel.b === r.b) || (r.m && o.sel.m && o.sel.m[0] === r.m[0]));
          if (r.kind === 'group') { drawAt(c, U5.f[r.open ? 'icon03' : 'icon04'], 5, r.y + 5); text(c, r.label, 14, r.y + 3, { color: '#1A6FB1', bold: true }); var w = X.tw(c, r.label, { bold: true }); for (var x = Math.ceil(w) + 16; x < 261; x += 4) drawAt(c, U5.f.icon02, x, r.y + 9); }
          else if (r.kind === 'none') { if (r.art) drawAt(c, r.art, 0, r.y); text(c, '沒有', r.art ? 25 : 14, r.y + 2, { color: '#000' }); }
          else if (r.kind === 'buddy') { var onl = !!findByName(r.b.name); if (sel) { c.fillStyle = SEL; c.fillRect(r.x, r.y, r.w, ROW); } if (onl) drawAt(c, U5.f.icon00, r.x + 5, r.y + 5); text(c, r.b.name, r.x + 14, r.y + 3, { color: sel ? '#fff' : onl ? '#000' : '#999' }); }
          else if (r.kind === 'bar') { drawAt(c, r.art, 0, r.y); text(c, r.cnt, 261, r.y + 6, { color: '#fff', align: 'right' }); }
          else if (r.kind === 'art') drawAt(c, r.art, 0, r.y);
          else if (r.kind === 'mem') { drawAt(c, U5.p.party1, 0, r.y); if (sel) { c.fillStyle = SEL; c.fillRect(0, r.y, 279, ROW); }
            if (Q.party && r.m[0] === Q.party.ldr) drawAt(c, sel ? U5.p.icon1 : U5.p.icon0, sel ? 1 : 3, sel ? r.y : r.y + 2);
            var cl = sel ? '#fff' : r.o && r.o.m !== G.mapId ? '#909090' : r.o ? '#000' : '#999', jn = /^bot:/.test(r.m[0]) ? '電腦隊員' : jobN(r.o && (r.o.j2 || r.o.j));
            text(c, r.m[1], 25, r.y + 2, { color: cl }); text(c, jn.length > 6 ? jn.slice(0, 5) + '..' : jn, 125, r.y + 2, { color: cl }); text(c, r.o && r.o.l ? String(r.o.l) : '', 245, r.y + 2, { color: cl, align: 'right' }); } });
        c.restore(); o.rows = M.rows; o.sy = sy;
        X.scrollbar(c, window.MW_UI4.basic.vscr4, 290, v.y, v.h, o.first[o.tab], maxS + 1, 1);
        // 電腦隊員（自創，照使用者要求保留）：打開原本的組隊視窗加電腦隊員
        if (o.tab === 1) { c.fillStyle = '#c94a7e'; c.fillRect(8, 333, 54, 18); text(c, '電腦隊員', 35, 335, { align: 'center', color: '#fff', size: 11 }); } };
      o.down = function (lx, ly) {
        if (ly >= 23 && ly < 42) { for (var i = 0; i < 2; i++) if (lx >= TAB_X[i] - 2 && lx < TAB_X[i] + TAB_W[i] + 2) { if (o.tab !== i) { o.tab = i; o.sel = null; G.snd('click'); } return true; } return true; }
        if (o.tab === 1 && lx >= 8 && lx < 62 && ly >= 333 && ly < 351) { if (MW.BOT && MW.BOT.menu) MW.BOT.menu(); else UI.open('party'); return true; }
        var v = V[o.tab]; if (lx >= 290 && lx < 305 && ly >= v.y && ly < v.y + v.h) { var M = model(), maxS = Math.max(0, Math.ceil((M.h - v.h) / 33)); o.first[o.tab] = Math.max(0, Math.min(maxS, Math.round((ly - v.y) / v.h * maxS))); return true; }
        if (lx < v.x || lx >= v.x + 283 || ly < v.y || ly >= v.y + v.h) return false;
        var yy = ly - v.y + o.sy, xx = lx - v.x; (o.rows || []).forEach(function (r) { if (yy < r.y || yy >= r.y + r.h) return; if (r.x != null && (xx < r.x || xx >= r.x + r.w)) return;
          if (r.kind === 'group' && xx < 14) closed[GRP] = !closed[GRP]; else if (r.kind === 'buddy') o.sel = { b: r.b }; else if (r.kind === 'mem') o.sel = { m: r.m }; }); return true; };
      o.wheel = function (d) { o.first[o.tab] = Math.max(0, o.first[o.tab] + d); };
      return o; }
    // 名稱輸入框（原著是 Basic 的輸入對話框）：用視窗管理的對話框加一個輸入欄
    function askName(msg, done) { X.dialog(msg, { def: '', text: 1 }, function (ok, v, s) { var nm = String(s || '').trim(); if (ok && nm) done(nm); }); }
    X.MAKE.userlist = mk;
    // ==================== 角色資訊（原著 UIWindow.img/UserInfo 275×199）：在地圖上連點兩下別的玩家（或自己）打開 ====================
    //   原著的選單：REQ.PARTY 邀請組隊；交易、道具清單、願望清單、家族、人氣、坐騎／寵物／圖鑑資訊這個遊戲沒有，按鈕灰掉
    var UI5 = A5.uinfo, infoId = null;
    function target() { if (infoId === 'self') { var me = G.me; return { self: 1, n: me.name, l: me.lv, jn: G.job().n, lk: MW.AV.withEquip(MW.AV.fix(me.look, me.g), me.eq), g: me.g, fame: me.fame || 0 }; }
      var o = G.others[infoId]; return o ? { id: infoId, bot: /^bot:/.test(infoId), n: o.n, l: o.l, jn: /^bot:/.test(infoId) ? '電腦隊員' : jobN(o.j2 || o.j), lk: o.lk, g: o.g, fame: o.fame || 0 } : null; }
    function mkInfo() { var o = X.win('uinfo', UI5.bg, 275, 199); o.btns = []; o.bg = null;
      o.defX = function () { return 200; }; o.defY = function () { return 60; };
      var no = function () { return false; };
      o.btns.push(X.Btn(window.MW_UI4.basic.close, 275 - 17, 6, function () { MW.V83WIN.close('uinfo'); }));
      o.btns.push(Btn(UI5.BtParty, 149, 23, function () { var t = target(); if (!t || t.self || t.bot) return; if (Q.party && Q.party.ldr !== meId()) { G.sys('只有隊長可以邀請'); return; } Q.invite(t.id); },
        function () { var t = target(); return !!(t && !t.self && !t.bot && (!Q.party || Q.party.ldr === meId())); }));
      o.btns.push(Btn(UI5.BtTrade, 149, 42, function () { }, no)); o.btns.push(Btn(UI5.BtItem, 208, 22, function () { }, no)); o.btns.push(Btn(UI5.BtWish, 208, 41, function () { }, no));
      o.btns.push(Btn(UI5.BtFamily, 105, 23, function () { }, no)); o.btns.push(Btn(UI5.up, 237, 114, function () { }, no)); o.btns.push(Btn(UI5.down, 252, 114, function () { }, no));
      o.btns.push(Btn(UI5.BtTamingShow, 5, 175, function () { }, no)); o.btns.push(Btn(UI5.BtPetShow, 93, 175, function () { }, no)); o.btns.push(Btn(UI5.BtCollectionShow, 145, 175, function () { }, no)); o.btns.push(Btn(UI5.BtExceptionShow, 199, 175, function () { }, no));
      o.under = function (c) { drawAt(c, UI5.bg, 0, 0); };
      o.body = function (c) { var t = target(); if (!t) { MW.V83WIN.close('uinfo'); return; } drawAt(c, UI5.heart, 12, 31);
        text(c, t.n || '', 52, 144, { color: '#fff', align: 'center' }); text(c, String(t.l || ''), 160, 77, { color: '#000' }); text(c, t.jn || '', 160, 95, { color: '#000', size: 11 });
        text(c, String(t.fame), 160, 113, { color: '#000' });
        if (t.lk && MW.DOLL) { c.save(); c.beginPath(); c.rect(7, 26, 91, 118); c.clip(); c.translate(52, 133); c.scale(-1, 1); try { MW.DOLL.draw(c, { g: t.g, anim: 'stand', t: G.t, look: t.lk, behind: 1, blinkT: G.t % 4.3 }); } catch (e) { } c.restore(); } };
      return o; }
    X.MAKE.uinfo = mkInfo;
    MW.V83INFO = function (id) { infoId = id; MW.V83WIN.close('uinfo'); UI.open('uinfo'); };
    // 連點兩下地圖上的玩家（手機：點兩下）
    var lastTap = { t: 0, id: null };
    R.cv.addEventListener('pointerdown', function (e) { if (!G.map || document.getElementById('login')) return;
      var wx = e.clientX * R.dpr / R.scale + G.cam.x - R.vw / 2, wy = e.clientY * R.dpr / R.scale + G.cam.y - R.vh / 2, hit = null;
      function on(x, y) { return Math.abs(wx - x) < 22 && wy > y - 70 && wy < y + 5; }
      Object.keys(G.others || {}).forEach(function (id) { var o = G.others[id]; if (o.m === G.mapId && o.x != null && on(o.x, o.y)) hit = id; });
      if (!hit && G.pl && on(G.pl.x, G.pl.y)) hit = 'self';
      var now = performance.now(); if (hit && lastTap.id === hit && now - lastTap.t < 450) { lastTap = { t: 0, id: null }; MW.V83INFO(hit); return; }
      lastTap = { t: now, id: hit }; });
  }
})();
