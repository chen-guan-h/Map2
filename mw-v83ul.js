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
    // ---------- 原著邀請泡泡（UIWindow.img/FadeYesNo，Voyage Client 量出的行為）：狀態列上方、尾巴對著通知框的筆（x 603）；
    //   淡入 1 秒、最多停 3 分鐘、按 O 接受／X 或時間到＝拒絕、淡出 1 秒；多個時往上疊（每個高 5）；新的組隊邀請取代舊的（好友邀請不取代）；出現時播 UI/Invite
    var FD = {"bg":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMMAAAAsCAYAAADYbQz9AAAFLklEQVR42u1d7XWbMBS95LDAW4GO4IyQjtCOkIzQjtAV4hUyQjJCPEKywh1B/WFoFSwJSUiA8bvnuEmBCle8+76FGlxCAHRQKPaNTwC0DzQjEhz6T9f/XaHYI9iT4dR/CACtRYQfAxGMMWoZFLtG0zSfvdLvALwA4ECGA4CDMeYBAH4eT1lUU9y4rrV9DKdQsJAcEaCcf0qe8PUKv2uaZnCZ3u4s96jLJQIc86DYueCPP67zngPj075hvPe1aZOphe9/vwy/dr38SzuYCmNM9/N4AjMEmmoh9i/80RqY0f80fjhWcUPuf7/AGNM1TdMB6O5UoSuuCZ+ntxrDCgDc6fQqFGcoGRQKJYNCoWRQKJQMCkUIrSus1vQotGjGmDzoOXHKCYlhViqX65JBSXAjtQJxCL99jFNCXbGy9O87LK+WW5WSSCFaa8w59/dpd8dxBgpOrDUZGe0a5W4qN0qGsTaUhPOSWI2ViGtTxpQ51WA3p/KqwiwrsKypbWK0Cm+UDGP3YCz0vvM5TnCMr50ihZHXpvAuTuixoAXgQsEQr9BNokfDzm2fZblnwoRGRUY2MzKh8TGHY4XD3A23MYcCpGsgA0eaOuR6BNuEw65B6vnIWyVzMnZMZt5/FQllkU6/wlaAsSHDRsiQos0TSCCeaRGPkNGTWWQFcePiIsyFu1nruUJ2uCHi6Za1Hqb41ltskgySkPdmnFsRwy8WExtWWNHBhPEW8EkinkeN7+K0jARECIr0Hd4MypV9WgKud7v5AlAgYNyGq8oKAr683UgamnXdn4vHPxJcEV7mhCNiT5nQhtt1k6Tamo5S+mnmtetFDvMX8pT5PgyEhBf+rqXeaS/5lEQ3O5CPaTcbLzBxeW1yoSGUeZeZPm9sbpYpJdl6Wbrgf9VXhGE99TIO+nxzUqDWgkUb9ZgeL3DCY2JefT8h67CjxhR7gbE4JpGpLh2LiIH4eGcv8if7zzJ1uXYRIjCvRjbPrsvM6tlOqu4Sq0Vclch6AbHXGkAc655ZvPC9rJvEJX0srivoW0kmSe4Cfkkov8+fFgZJy9VaztrrIwLXbzT3KdESCaScMSW1AIa4NtWCT8f7zgxXBy03sp4BJXuBik7oyj49Ixp+4GmPnjOmJN5/0lMvYwFCbW+TfU/0TJasZ9DLk4GO5rdMGnBry41SFOnUtVJhzChxZTUDGY4wpnoCthHCtdUryYjtNmP/55IdjRXcPa7Vi8FpYavwqBkkgKs/wi4jL/94Q5387SLtupRJ3bJKmCFzwpA5EW6NMaVoF5OkBsIXg0ggKJaiGaLtxgwX9nJqJcxZt1RTErGNSMwV0pxmbkkYUzLvX97jlVA9ThBePvfld26uFc4mQwVnMr1SUpwQRcoMTNGHkdemjJl6/3ppUAb5So/gr5v7iJw5AufNSgTAI4AHY0z3feZbuP0ztkBWtrjcbMyOr5Acm24mYpb0LU0Gl2p+f34c9ml4A3C866874fyOerw+HgpRMd0ysHT7AabepZ56fj8kELj73OiIccU6IELL8rNfTyD+pjlZVvDtT+hrvD8/wtrO6mRvVnLC/40bdOcexdXh29PR+fYbDwEGi2BvZaV7uil2ATHGdPdPR+8FlktE355uje72qdjBu08OQ8x7/3S8cNdGscHJIgOnUqtDDKFQ4Iq2sUXTNA9fLIQA73++EOFluFah2DM6AL8AvBpjPg6/nj+MMR8AXvvjk95Oo3Oo2BkhfgwuU6pFUDIo9kiIh/7nQAZ1jRQ3HVQnZ0T/Ai5+k7rL27JCAAAAAElFTkSuQmCC","i1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAAOCAYAAAAfSC3RAAAA0klEQVR42o1S2xHCIBBcHBq4FrAE00JKsJZYAikhLWgJtBBLkBLcEvADUCAY3RmG4bi9x96p87I+UIAAHAdT2kZZPRpoApCWNIXKyc3KtGQtibDBrOLdBKkydiHYhUanpx5Kn1FWj2ARurgifP2zCLrqqSwvx78oMOlAAsY+IbnUt6SlxPf49slG5sOGaGv1eImqmiXAew9JMY2JpehRVu9mVYszBTBnJ2FuR7QLodvNcBwMyThbfipvF+CwNwL+muNm9iI4LSEKIfIfsexZdpb8BdxtiNjt+gvfAAAAAElFTkSuQmCC","i5":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABF0lEQVR42pXUYZmEIBAG4G98tsBeBDcCRjgiDBGsYAYjuBGYCFSQCBrhNgL3Q91VBHX5pQKvwwxA3PUDEs3WqsQX7XbUKSKXEGbG7ZXocKtomPkQoR9C4IAih+iKzkMhSi8ti9A5WuQQZy2erbmcbAohhOVFVwRnLYApydpsk+18ArgD4S9M0DqKo6aNwHnJQxjl8hJibIGK05nzJHq0gBc4y9CK88k+QuAFYWhAZvx8y0KZAVD8BhasVrmqidlM3MGKQY8WwZbQLQDIu4K7qrmG09HMwPKM+34PfKoGQFdm+lMMRtG4Pr1F6Lfrh/UhncB5AzargWaErUtwZ6GffkxCqVMfo7UCuJui2UGvCMpdJRs8gQDAPyW8nH5R/OkeAAAAAElFTkSuQmCC","BtOKnormal":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAWUlEQVR42mNkgID/DMQBRkYGBob/7969I0q1kJAQAxMDiYAFXUCwQgiF/74D1XYmbIrfd7yDK0Q3gGQnkawBI5Tw+UFISIiBjsF67949vAqVlJTgfiApaQAAakMdFZs8sv0AAAAASUVORK5CYII=","BtOKpressed":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAWUlEQVR42mNkgID/DMQBRkYGBob/7969I0q1kJAQAxMDiYAFXUCwQgiF/74D1XYmbIrfd7yDK0Q3gGQnkawBI5Tw+UFISIiBjsF67949vAqVlJTgfiApaQAAakMdFZs8sv0AAAAASUVORK5CYII=","BtOKmouseOver":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAU0lEQVR42mNkgID/DMQBRkYGBob/////J1I1IwMTA4mABUNkFiMqPw3VdiasitP+IxSiGUCyk0jWgBlKePzAyMjIQMdgPXv2LF6FxsbGcD+QlDQALYAZFfLFcUEAAAAASUVORK5CYII=","BtCancelnormal":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAZElEQVR42mNkgID/DMQBRkYGBob/7969I0q1kJAQAxMDiQBFg2CFEINghRBOPgMDAwOGk9AVvO94h99JyAqQ2VidhG4Dum1Y/QAzGWY6QT9QPVhZYIx79+7hVaikpAR3EklJAwBa9iJ/7B3bMAAAAABJRU5ErkJggg==","BtCancelpressed":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAdklEQVR42pWS0Q2AIAxEH4YF6ky6ArM4giswg7vJCPhBMAUB9SUkNLkr1xRDIvINY4DovQdARIZq5xw2FyJynxFWi5djBSDsZ2qyzUUNMOkXtLAlLgwZLajFTUPuXN+bBh2jnqMYuhfhU6Q3HnvoEUJIq/77NS6Ltifl6yLC3AAAAABJRU5ErkJggg==","BtCancelmouseOver":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAXUlEQVR42mNkgID/DMQBRkYGBob/////J1I1IwMTA4kAVcMsRgjGxWdgYMB0EpoChrT/BJyEpACFjdVJ6Dag24bVDzCTYaYT9AO1g5UFxjh79ixehcbGxnAnkZQ0AMkkHX9q95KdAAAAAElFTkSuQmCC"}, FIM = {}, BAL = [];
    function fim(k) { var i = FIM[k]; if (!i) { i = FIM[k] = new Image(); i.src = FD[k]; } return i.complete && i.naturalWidth ? i : null; }
    function balloon(kind, nm, done) { var now = performance.now(); if (kind === 'party') BAL.forEach(function (b) { if (b.kind === 'party' && !b.closing) { b.closing = now; b.done(false); } });
      BAL.push({ kind: kind, nm: nm, done: done, shown: null, dl: now + 180000, closing: null, clicked: null }); var S0 = MW.SND, u = S0 && ((S0.ui && S0.ui.Invite) || (S0.game && S0.game.Invite)); if (u && S0.play) S0.play(u); }
    function bpos(i) { var BS = MW.V83BAR.S; return { x: (BS.ox || 0) + (BS.sw ? BS.sw + 37 : 603) + 13 - 195, y: BS.y - 44 - 5 * i }; }   // 原著 x 603（商城按鈕 577 右邊 26）
    var d1 = R.draw; R.draw = function () { d1.apply(this, arguments); if (!BAL.length) return; try { var c = R.cx, BS = MW.V83BAR.S, now = performance.now(); c.save(); c.setTransform(R.scale * BS.U, 0, 0, R.scale * BS.U, 0, 0); c.imageSmoothingEnabled = false;
      BAL = BAL.filter(function (b) { return !(b.closing && now - b.closing >= 1000); });
      BAL.forEach(function (b, i) { if (b.shown === null) b.shown = now; if (!b.closing && now - b.shown >= 1000 && (b.clicked || now >= b.dl)) { b.closing = now; b.done(b.clicked === 'ok'); }
        var p = bpos(i), a = b.closing ? Math.max(0, 1 - (now - b.closing) / 1000) : Math.min(1, (now - b.shown) / 1000), bg = fim('bg'), ic = fim(b.kind === 'party' ? 'i5' : 'i1'), tx = b.kind === 'party' ? 27 : 25, ty = b.kind === 'party' ? 7 : 5;
        c.globalAlpha = a; if (bg) c.drawImage(bg, p.x, p.y); if (ic) c.drawImage(ic, p.x + 6, p.y + ((37 - ic.height) >> 1));
        text(c, b.kind === 'party' ? '組隊邀請' : '好友邀請', p.x + tx, p.y + ty, { color: '#fff', size: 12 }); text(c, "來自 '" + b.nm + "'", p.x + tx, p.y + ty + 13, { color: '#fff', size: 12 });
        var ok = fim('BtOK' + (b.clicked === 'ok' ? 'pressed' : 'normal')), no = fim('BtCancel' + (b.clicked === 'x' ? 'pressed' : 'normal')); if (ok) c.drawImage(ok, p.x + 177, p.y + 6); if (no) c.drawImage(no, p.x + 177, p.y + 20); });
      c.restore(); } catch (err) { console.error(err); } };
    window.addEventListener('pointerdown', function (e) { if (!BAL.length || e.target !== R.cv) return; var BS = MW.V83BAR.S, k = R.dpr / (R.scale * BS.U), x = e.clientX * k, y = e.clientY * k, now = performance.now(), hit = false;
      for (var i = BAL.length - 1; i >= 0; i--) { var b = BAL[i], p = bpos(i); if (x < p.x || x > p.x + 195 || y < p.y || y > p.y + 44) continue; hit = true;   // 疊在上面（後來的）先接
        if (!b.clicked && !b.closing && now - b.shown >= 1000 && x >= p.x + 160) b.clicked = y < p.y + 19 ? 'ok' : 'x'; break; }   // O／X（手機：右邊一整條都算，上半 O、下半 X）
      if (hit) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    // ---------- 使用者要求：好友、隊員互相傳送（用原著的確認對話框）：傳送到他身邊、或把他傳送到自己的地圖 ----------
    //   組隊任務的地圖、搭船中的地圖不能傳進傳出（組隊任務是隊伍專用的場地；船程由時間表控制）
    function noTp(id) { id = String(id || ''); var M = MW.MAPS[id]; return !M || M.pq != null || /^pq\d|^1030008|^9220[01]|^92001|^20009/.test(id) || (MW.LPQ && MW.LPQ.on()) && id === G.mapId || (MW.OPQ && MW.OPQ.on()) && id === G.mapId || !!(Q.pq && Q.pq()) && id === G.mapId; }
    function goPos(m, x, y) { var P = G.pl; function put() { P.x = x; P.y = y - 4; P.vx = 0; P.vy = 0; var sg = G.groundBelow && G.groundBelow(x, y - 30); if (sg) { P.y = sg.y; } G.snd('portal'); }
      if (G.mapId === m) { put(); return; } G.enterMap(m); var n = 0, h = setInterval(function () { var M = MW.MAPS[m], ms = M && M.ms; if (G.mapId === m && (!ms || (MW.MSMAP.data[ms] && MW.MSMAP.data[ms]._ok)) && G.pl) { clearInterval(h); setTimeout(put, 200); } else if (++n > 200) clearInterval(h); }, 100); }
    function tpAsk(pid, nm) { var o = pid && G.others[pid]; if (!o || !o.m) { X.notice('現在找不到「' + nm + '」（不在線上或不在這個頻道）。'); return; } if (G.pl && G.pl.dead) return;
      X.dialog('要傳送到 ' + nm + ' 身邊嗎？', null, function (ok) {
        if (ok) { if (noTp(o.m) || noTp(G.mapId)) { X.notice('組隊任務或搭船中的地圖不能傳送。'); return; } goPos(o.m, Math.round(o.x), Math.round(o.y)); G.sys('傳送到 ' + nm + ' 身邊', 'exp'); return; }
        X.dialog('要把 ' + nm + ' 傳送到你的地圖嗎？', null, function (ok2) { if (!ok2) return; if (noTp(o.m) || noTp(G.mapId)) { X.notice('組隊任務或搭船中的地圖不能傳送。'); return; }
          if (/^bot:/.test(pid)) { var b = MW.BOT && MW.BOT.list.filter(function (x) { return x.id === pid; })[0]; if (!b) { X.notice('只有隊長可以把電腦隊員傳送過來。'); return; } b.m = G.mapId; b.x = G.pl.x; b.y = G.pl.y; b.seg = null; b.vx = b.vy = 0; b.goal = null; G.sys('把 ' + nm + ' 傳送過來了', 'exp'); return; }
          N.send('pt', { k: 'tpme', m: G.mapId, x: Math.round(G.pl.x), y: Math.round(G.pl.y), nm: G.me.name }, pid); G.sys('把 ' + nm + ' 傳送到你的地圖', 'exp'); }); }); }
    MW.V83UL = { balloon: balloon, tp: tpAsk };
    var h0 = N.handlers.pt; N.on('pt', function (d, from) {
      if (d && d.k === 'budreq') { if (!gopt('friends') || buds().length >= BUD_MAX) { N.send('pt', { k: 'budno', nm: G.me.name }, from); return; }
        if (buds().some(function (b) { return b.name === d.nm; })) { N.send('pt', { k: 'budok', nm: G.me.name }, from); return; }
        balloon('buddy', d.nm, function (ok) { if (ok) { add(d.nm); N.send('pt', { k: 'budok', nm: G.me.name }, from); G.sys('和 ' + d.nm + ' 成為好友了', 'exp'); } else N.send('pt', { k: 'budno', nm: G.me.name }, from); }); return; }
      if (d && d.k === 'tpme') { var ok3 = buds().some(function (b) { return b.name === d.nm; }) || (Q.party && Q.party.mem.some(function (m) { return m[0] === from; })); if (!ok3 || (G.pl && G.pl.dead) || noTp(d.m) || noTp(G.mapId)) return; goPos(d.m, d.x, d.y); G.sys(d.nm + ' 把你傳送到他身邊', 'exp'); return; }
      if (d && d.k === 'budok') { add(d.nm); G.sys('和 ' + d.nm + ' 成為好友了', 'exp'); return; }
      if (d && d.k === 'budno') { G.sys(d.nm + ' 拒絕了好友邀請'); return; }
      if (d && (d.k === 'invack' || d.k === 'busy') && invW[from]) { clearTimeout(invW[from]); delete invW[from]; if (d.k === 'invack') return; }
      if (d && d.k === 'inv') N.send('pt', { k: 'invack' }, from);   // 回報「邀請收到了」
      if (d && d.k === 'inv' && !gopt('partyInvite')) { N.send('pt', { k: 'busy' }, from); return; }
      h0 && h0(d, from);
      // 原著：收到組隊邀請跳出確認框
      if (d && d.k === 'inv' && Q.invitation()) { var iv = Q.invitation(); balloon('party', iv.nm, function (ok) { Q.answer(ok); }); } });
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
      o.btns.push(Btn(P.BtHP, 132, 346, function () { if (MW.PARTYHP) MW.PARTYHP.toggle(); }, function () { return !!MW.PARTYHP; }, t1));   // HP MARK：原著組隊 HP 清單開關（mw-partyhp.js）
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
            var cl = sel ? '#fff' : r.o && r.o.m !== G.mapId ? '#909090' : r.o ? '#000' : '#999', jn = /^bot:/.test(r.m[0]) ? '電腦隊員' : jobN(r.o && (r.o.j3 || r.o.j2 || r.o.j));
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
          if (r.kind === 'group' && xx < 14) closed[GRP] = !closed[GRP]; else if (r.kind === 'buddy') { if (o.sel && o.sel.b === r.b) tpAsk(findByName(r.b.name), r.b.name); o.sel = { b: r.b }; } else if (r.kind === 'mem') { if (o.sel && o.sel.m && o.sel.m[0] === r.m[0] && r.m[0] !== meId()) tpAsk(r.m[0], r.m[1]); o.sel = { m: r.m }; } }); return true; };   // 使用者要求：已選取的好友／隊員再點一次＝傳送
      o.wheel = function (d) { o.first[o.tab] = Math.max(0, o.first[o.tab] + d); };
      return o; }
    // 名稱輸入框（原著是 Basic 的輸入對話框）：用視窗管理的對話框加一個輸入欄
    function askName(msg, done) { X.dialog(msg, { def: '', text: 1 }, function (ok, v, s) { var nm = String(s || '').trim(); if (ok && nm) done(nm); }); }
    X.MAKE.userlist = mk;
    // ==================== 角色資訊（原著 UIWindow.img/UserInfo 275×199）：在地圖上連點兩下別的玩家（或自己）打開 ====================
    //   原著的選單：REQ.PARTY 邀請組隊；交易、道具清單、願望清單、家族、人氣、坐騎／寵物／圖鑑資訊這個遊戲沒有，按鈕灰掉
    var UI5 = A5.uinfo, infoId = null;
    function target() { if (infoId === 'self') { var me = G.me; var pt = MW.PETCARE ? MW.PETCARE.pet() : me.pet; return { self: 1, n: me.name, l: me.lv, jn: G.job().n, lk: MW.AV.withEquip(MW.AV.fix(me.look, me.g), me.eq), g: me.g, fame: me.fame || 0, pet: pt && /^ms:/.test(pt.type || '') ? { type: pt.type, name: pt.name, lv: pt.plv || 1, cl: pt.close || 0, fu: pt.full == null ? 100 : pt.full, peq: me.cash && me.cash.peq } : null }; }
      var o = G.others[infoId]; return o ? { id: infoId, bot: /^bot:/.test(infoId), n: o.n, l: o.l, jn: /^bot:/.test(infoId) ? '電腦隊員' : jobN(o.j3 || o.j2 || o.j), lk: o.lk, g: o.g, fame: o.fame || 0, pet: o.p && /^ms:/.test(o.p[0] || '') ? { type: o.p[0], name: o.p[5], lv: o.p[6] || 1, cl: o.p[7] || 0, fu: o.p[8] == null ? 100 : o.p[8], peq: o.cs && o.cs.peq } : null } : null; }
    function mkInfo() { var o = X.win('uinfo', UI5.bg, 275, 199); o.btns = []; o.bg = null; o.panel = (function () { var t = target(); return t && t.pet ? 'pet' : 'none'; })();   // 原著：帶著寵物時一打開就是 PET INFO
      function pn() { return o.panel === 'none'; } function pp() { return o.panel === 'pet'; } function setP(x) { o.panel = x; o.h = x === 'pet' ? 399 : 199; }   setP(o.panel);
      o.defX = function () { return 200; }; o.defY = function () { return 60; };
      var no = function () { return false; };
      o.btns.push(X.Btn(window.MW_UI4.basic.close, 275 - 17, 6, function () { MW.V83WIN.close('uinfo'); }));
      o.btns.push(Btn(UI5.BtParty, 149, 23, function () { var t = target(); if (!t || t.self || t.bot) return; if (Q.party && Q.party.ldr !== meId()) { G.sys('只有隊長可以邀請'); return; } Q.invite(t.id); },
        function () { var t = target(); return !!(t && !t.self && !t.bot && (!Q.party || Q.party.ldr === meId())); }));
      o.btns.push(Btn(UI5.BtTrade, 149, 42, function () { }, no)); o.btns.push(Btn(UI5.BtItem, 208, 22, function () { }, no)); o.btns.push(Btn(UI5.BtWish, 208, 41, function () { }, no));
      o.btns.push(Btn(UI5.BtFamily, 105, 23, function () { }, no)); o.btns.push(Btn(UI5.up, 237, 114, function () { }, no)); o.btns.push(Btn(UI5.down, 252, 114, function () { }, no));
      [[175, pn], [379, pp]].forEach(function (B) { var y = B[0], v = B[1];   // 下面一排按鈕（原著：打開寵物資訊時移到 374 的下緣）
        o.btns.push(Btn(UI5.BtTamingShow, 5, y, function () { }, no, v)); o.btns.push(Btn(UI5.BtCollectionShow, 145, y, function () { }, no, v)); });
      o.btns.push(Btn(UI5.BtPetShow, 93, 175, function () { setP('pet'); }, function () { var t = target(); return !!(t && t.pet); }, pn));
      o.btns.push(Btn(UI5.BtPetHide || UI5.BtPetShow, 93, 379, function () { setP('none'); }, null, pp)); o.btns.push(Btn(UI5.BtExceptionShow, 199, 175, function () { }, no, pn)); o.btns.push(Btn(UI5.BtExceptionShow, 199, 379, function () { }, no, pp));
      o.under = function (c) { drawAt(c, pp() && UI5.bg2 ? UI5.bg2 : UI5.bg, 0, 0); };
      o.body = function (c) { var t = target(); if (!t) { MW.V83WIN.close('uinfo'); return; } drawAt(c, UI5.heart, 12, 31);
        text(c, t.n || '', 52, 144, { color: '#fff', align: 'center' }); text(c, String(t.l || ''), 160, 77, { color: '#000' }); text(c, t.jn || '', 160, 95, { color: '#000', size: 11 });
        text(c, String(t.fame), 160, 113, { color: '#000' });
        if (pp()) petInfo(c, t);
        if (t.lk && MW.DOLL) { c.save(); c.beginPath(); c.rect(7, 26, 91, 118); c.clip(); c.translate(52, 133); c.scale(-1, 1); try { MW.DOLL.draw(c, { g: t.g, anim: 'stand', t: G.t, look: t.lk, behind: 1, blinkT: G.t % 4.3 }); } catch (e) { } c.restore(); } };
      return o; }
    // 原著 PET INFO（UserInfo/backgrnd2 275×399，位置照 Voyage 用戶端）：寵物站在 (53,299)、名字白色粗體 (53,306)；寵物裝備每列 38 從 (105,215)；
    //   名稱 (57,331)、等級 (57,349)、親密度 (190,331)、飽食度 (190,349)
    function petInfo(c, t) { var p = t.pet; if (!p) { text(c, '沒有帶寵物。', 52, 253, { align: 'center', color: '#555' }); return; }
      try { if (MW.CASH) MW.CASH.drawPet(c, p.type, 53, 299, 1, 'stand', G.t, p.peq); } catch (e) { }
      if (UI5.crown) drawAt(c, UI5.crown, 53 - UI5.crown[1], 214 - UI5.crown[2]);
      text(c, p.name || '', 53, 306, { color: '#fff', bold: true, align: 'center' });
      if (p.peq) { var D = MW.ITEMS[p.peq], ic = D && X.icon({ id: p.peq }); if (ic) c.drawImage(ic, 105 + 2, 215 + 2, 32, 32); text(c, D ? D.n : '', 145, 215 + 2); if (UI5.ReqLv) drawAt(c, UI5.ReqLv, 145, 215 + 22); text(c, String((D && D.req && D.req.lv) || 0), 145 + 36, 215 + 20); }
      var sp = String(p.type).slice(3), nm = window.MW_PET_DATA && MW_PET_DATA[sp] ? MW_PET_DATA[sp][0] : (p.name || '');
      text(c, nm, 57, 331); text(c, String(p.lv), 57, 349); text(c, String(p.cl), 190, 331); text(c, String(p.fu), 190, 349); }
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
