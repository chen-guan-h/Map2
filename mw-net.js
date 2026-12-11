// ==========================================================================
// 連線：Trystero（Nostr 配對、WebRTC 點對點）；一進遊戲自動加入房間 0001，滿 6 人自動改進 0002、0003……
// 網址加 ?net=local 時改用同一台瀏覽器的分頁互連（測試用）
// ==========================================================================
(function () {
  var MW = window.MW = window.MW || {};
  var APP = 'chen-maple-world-v1', MAX = 6;
  var N = MW.NET = { gone: {}, room: null, roomNo: 1, peers: {}, me: null, joinTs: Date.now() + Math.random(), handlers: {}, ready: false, status: '連線中…', mode: 'p2p', acts: {} };
  function rid() { return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6); }
  // ---- 測試用：同一瀏覽器分頁互連（API 和 Trystero 相同）----
  function localJoin(roomId) {
    var self = N.localId || (N.localId = rid()), ch = new BroadcastChannel('mwnet-' + roomId), acts = {}, peers = {}, onJ = null, onL = null, alive = true;
    function post(m) { if (alive) ch.postMessage(m); }
    ch.onmessage = function (e) {
      var m = e.data; if (!m || m.from === self) return;
      if (m.k === 'hb') { var n = !peers[m.from]; peers[m.from] = Date.now(); if (n) { onJ && onJ(m.from); post({ k: 'hb', from: self }); } return; }
      if (m.k === 'bye') { if (peers[m.from]) { delete peers[m.from]; onL && onL(m.from); } return; }
      if (m.to && m.to !== self) return; var a = acts[m.a]; if (a && a.cb) a.cb(m.d, m.from);
    };
    var hb = setInterval(function () { post({ k: 'hb', from: self }); var t = Date.now(); Object.keys(peers).forEach(function (p) { if (t - peers[p] > 4000) { delete peers[p]; onL && onL(p); } }); }, 1000);
    post({ k: 'hb', from: self });
    return {
      selfId: self,
      makeAction: function (name) { var a = acts[name] = { cb: null }; return [function (d, to) { post({ a: name, d: d, from: self, to: typeof to === 'string' ? to : null }); }, function (cb) { a.cb = cb; }]; },
      onPeerJoin: function (f) { onJ = f; Object.keys(peers).forEach(f); }, onPeerLeave: function (f) { onL = f; },
      leave: function () { post({ k: 'bye', from: self }); alive = false; clearInterval(hb); ch.close(); }
    };
  }
  // ---- Trystero（實際上線用）----
  var TRY = null;
  function loadTrystero() { if (TRY) return Promise.resolve(TRY); return import('https://esm.run/trystero@0.25.4').then(function (m) { TRY = m; return m; }); }
  function wrapTry(roomId) {
    var r = TRY.joinRoom({ appId: APP }, roomId);
    return {
      selfId: TRY.selfId,
      // 0.25 版：action.send(data, {target})、action.onMessage = (data, {peerId})；舊版回傳 [send, get]，兩種都接
      makeAction: function (name) { var x = r.makeAction(name);
        if (Array.isArray(x)) return [function (d, to) { return x[0](d, to || null); }, function (cb) { x[1](function (d, pid) { cb(d, typeof pid === 'object' && pid ? pid.peerId : pid); }); }];
        return [function (d, to) { return x.send(d, to ? { target: to } : undefined); }, function (cb) { x.onMessage = function (d, meta) { cb(d, meta && typeof meta === 'object' ? meta.peerId : meta); }; }]; },
      onPeerJoin: function (f) { if (typeof r.onPeerJoin === 'function' && r.onPeerJoin.length) try { r.onPeerJoin(f); return; } catch (e) { } r.onPeerJoin = f; },
      onPeerLeave: function (f) { if (typeof r.onPeerLeave === 'function' && r.onPeerLeave.length) try { r.onPeerLeave(f); return; } catch (e) { } r.onPeerLeave = f; },
      leave: function () { try { r.leave(); } catch (e) { } }
    };
  }
  // 連線訊息種類（二轉的狀態異常 j2s、補血 j2h、隊伍增益 j2b、原著共用特效 fx2、被打 hu 也要在這裡登記才送得出去）
  var ACTS = ['hi', 'st', 'mh', 'ms', 'me', 'dr', 'pk', 'pg', 'xp', 'ch', 'gm', 'fx', 'lv', 'tr', 'pt', 'pq', 'j2s', 'j2h', 'j2b', 'fx2', 'hu', 'ma', 'mah', 'sst'];   // sst：怪物身上的技能狀態特效（mw-skfx.js）   // ma／mah：怪物出招、被怪物招式打中（mw-mobatk.js）
  N.on = function (name, cb) { N.handlers[name] = cb; };
  N.send = function (name, data, to) { var a = N.acts[name]; if (a && N.room) try { a[0](data, to); } catch (e) { } };
  // 遊戲中換頻道（原著：頻道人數已滿就換不過去，留在原本的頻道）
  N.join = function (no) { if (no === N.roomNo && N.room) return; N.back = N.roomNo; N.manual = Date.now(); N.joinTs = Date.now() + Math.random(); join(no); };
  function join(no) {
    if (N.room) { try { N.room.leave(); } catch (e) { } }
    N.peers = {}; N.roomNo = no; var id = 'mw-' + String(no).padStart(4, '0');
    var r = N.mode === 'local' ? localJoin(id) : wrapTry(id); N.room = r; N.me = r.selfId; N.acts = {};
    ACTS.forEach(function (a) { var x = r.makeAction(a); N.acts[a] = x; x[1](function (d, from) {
      if (N.room !== r) return; var lp = N.peers[from]; if (lp) { lp.last = Date.now(); if (a !== 'hi') lp.away = false; }
      if (a === 'hi') { var p = N.peers[from] || (N.peers[from] = { id: from }); p.joinTs = d.joinTs; p.name = d.name; p.seen = Date.now(); p.away = !!d.away; if (d.away) return; if (!d.re) N.send('hi', N.hello(true), from); N.checkFull(); }
      var h = N.handlers[a]; if (h) try { h(d, from); } catch (e) { console.error('net ' + a, e); }
    }); });
    r.onPeerJoin(function (pid) { if (N.room !== r) return; if (N.gone[pid]) { clearTimeout(N.gone[pid]); delete N.gone[pid]; } N.peers[pid] = N.peers[pid] || { id: pid }; N.peers[pid].last = Date.now(); N.send('hi', N.hello(false), pid); N.handlers.join && N.handlers.join(pid); });
    r.onPeerLeave(function (pid) { if (N.room !== r) return; delete N.peers[pid]; clearTimeout(N.gone[pid]);   // 斷線 20 秒內重新連上就當作沒離開（隊伍不解散、組隊任務不被踢出）
      N.gone[pid] = setTimeout(function () { delete N.gone[pid]; if (!N.peers[pid]) N.handlers.leave && N.handlers.leave(pid); }, 20000); });
    N.status = '房間 ' + String(no).padStart(4, '0'); N.ready = true; N.joinedAt = Date.now(); if (N.quiet) N.quiet = false; else { N.alone = 0; N.handlers.room && N.handlers.room(no); }
    setTimeout(N.checkFull, 3500);
  }
  N.hello = function (re) { return { joinTs: N.joinTs, name: (MW.G && MW.G.me && MW.G.me.name) || '', re: !!re }; };
  // 滿 6 人：進房時間最晚的人自己換到下一間
  N.checkFull = function () {
    var L = Object.keys(N.peers).map(function (k) { return N.peers[k]; }).filter(function (p) { return p.joinTs != null; });
    if (L.length + 1 <= MAX) return;
    var all = L.map(function (p) { return p.joinTs; }).concat([N.joinTs]).sort(function (a, b) { return a - b; });
    if (all.indexOf(N.joinTs) < MAX) return;
    var G = MW.G, full = N.roomNo;
    if (N.manual && Date.now() - N.manual < 15000 && N.back) { N.manual = 0; G && G.sys && G.sys('頻道 ' + full + ' 人數已滿，無法移動。'); N.joinTs = Date.now() + Math.random(); var b = N.back; N.back = null; N.ch = b; join(b); N.handlers.chan && N.handlers.chan(b, true); return; }
    G && G.sys && G.sys('頻道 ' + full + ' 人數已滿，移到頻道 ' + (full + 1)); N.joinTs = Date.now() + Math.random(); N.ch = full + 1; join(full + 1); N.handlers.chan && N.handlers.chan(full + 1, false);
  };
  N.start = function () {
    N.mode = /[?&]net=local/.test(location.search) ? 'local' : 'p2p';
    if (N.mode === 'local') { join(N.ch || 1); return Promise.resolve(); }   /* 頻道＝房間（登入時選的頻道） */
    N.status = '連線模組下載中…';
    return loadTrystero().then(function () { join(N.ch || 1); }).catch(function (e) { N.status = '離線（連線模組下載失敗）'; console.error(e); });
  };
  // ---- 斷線自動重連：WebRTC 偶爾會「看得到房間、收不到對方」（手機切背景、網路切換、配對失敗），
  //      商業遊戲靠伺服器心跳＋斷線重連；這裡改成：對方 12 秒沒任何資料、或房間只剩自己、或從背景切回來 → 悄悄重新進同一個房間重新配對 ----
  N.rejoin = function () { if (!N.room || !N.ready) return; N.lastRe = Date.now(); N.quiet = true; join(N.roomNo); };
  var hidAt = 0;
  setInterval(function () { if (!N.room || !N.ready || document.hidden) return; var t = Date.now(), ks = Object.keys(N.peers);
    if (ks.length) { N.alone = 0; N.aloneT = 0; if (ks.some(function (k) { return !N.peers[k].away && t - (N.peers[k].last || t) > 12000; }) && t - (N.lastRe || 0) > 20000) N.rejoin(); return; }
    if (!N.aloneT) N.aloneT = t; var wait = [20000, 40000, 60000][Math.min(N.alone || 0, 2)]; if (t - N.aloneT > wait) { N.alone = (N.alone || 0) + 1; N.aloneT = 0; N.rejoin(); } }, 3000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { hidAt = Date.now(); N.send('hi', { joinTs: N.joinTs, name: N.hello(true).name, re: true, away: 1 }); return; }   // 告訴別人「我切到背景」，別把我當斷線
    if (hidAt && Date.now() - hidAt > 4000) setTimeout(N.rejoin, 300); hidAt = 0; });
  N.count = function () { return Object.keys(N.peers).length + 1; };
})();
