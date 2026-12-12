// ==========================================================================
// 連線（s90 改版）：雙通道
//   1. 直連：Trystero（Nostr 配對、WebRTC 點對點），延遲最低
//   2. 轉送：公用 MQTT 伺服器（WebSocket＋TLS，走 443 類的一般網路，跟市售手機網頁遊戲連伺服器一樣，4G／5G、公司網路都通）
//   對方直連 6 秒沒收到東西 → 自動改走轉送；直連恢復就切回來。同一則訊息兩邊都收到只處理一次（序號去重）
// 身分固定：每個角色在這支手機有固定連線代號（關掉再開、切背景回來還是同一個人，隊伍與組隊任務不會斷）
// 一進遊戲自動加入房間 0001，滿 6 人自動改進 0002、0003……；網址加 ?net=local 時改用同一台瀏覽器的分頁互連（測試用）
// ==========================================================================
(function () {
  var MW = window.MW = window.MW || {};
  var APP = 'chen-maple-world-v1', MAX = 6, RTC_FRESH = 6000, LEAVE_MS = 25000, AWAY_MS = 180000;
  var BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  var ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];
  var RELAY_GAP = { st: 200, ms: 250 };   // 走轉送時的最短間隔（毫秒）：位置、怪物狀態不用每 0.08 秒送一次
  var N = MW.NET = { gone: {}, room: null, roomNo: 1, peers: {}, me: null, joinTs: Date.now() + Math.random(), handlers: {}, ready: false, status: '連線中…', mode: 'p2p', acts: {}, via: {} };
  function rid() { return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6); }
  function Q(k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : null; }
  // 固定身分：同一支手機的同一個角色永遠用同一個代號（市售遊戲：帳號登入後伺服器認得你，斷線重連回到原本的位置）
  function stableId() { var k = MW.LOGIN && MW.LOGIN.key; if (!k) return N.me || rid();
    try { var s = localStorage.getItem('mw_nid_' + k); if (!s) { s = rid(); localStorage.setItem('mw_nid_' + k, s); } return s; } catch (e) { return N.me || rid(); } }

  // ---------- 直連 A：同一瀏覽器分頁互連（測試用，介面同 Trystero）----------
  function localJoin(roomId, tag) {
    var self = rid(), ch = new BroadcastChannel((tag || 'mwnet-') + roomId), cb = null, alive = true;
    ch.onmessage = function (e) { var m = e.data; if (!m || m.from === self || (m.to && m.to !== self)) return; cb && cb(m.d, m.from); };
    return { selfId: self, send: function (d, to) { if (alive) ch.postMessage({ d: d, from: self, to: to || null }); }, onMsg: function (f) { cb = f; }, leave: function () { alive = false; ch.close(); } };
  }
  // ---------- 直連 B：Trystero（實際上線用）----------
  var TRY = null;
  function loadTrystero() { if (TRY) return Promise.resolve(TRY); return import('https://esm.run/trystero@0.25.4').then(function (m) { TRY = m; return m; }); }
  function tryJoin(roomId) {
    var r = TRY.joinRoom({ appId: APP, rtcConfig: { iceServers: ICE } }, roomId), x = r.makeAction('e'), cb = null, send;
    if (Array.isArray(x)) { send = function (d, to) { return x[0](d, to || null); }; x[1](function (d, pid) { cb && cb(d, typeof pid === 'object' && pid ? pid.peerId : pid); }); }
    else { send = function (d, to) { return x.send(d, to ? { target: to } : undefined); }; x.onMessage = function (d, meta) { cb && cb(d, meta && typeof meta === 'object' ? meta.peerId : meta); }; }
    return { selfId: TRY.selfId, send: send, onMsg: function (f) { cb = f; }, leave: function () { try { r.leave(); } catch (e) { } } };
  }
  // ---------- 轉送：迷你 MQTT 3.1.1 用戶端（WebSocket，QoS 0）----------
  var te = new TextEncoder(), td = new TextDecoder();
  function vlen(n) { var o = []; do { var b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 128; o.push(b); } while (n > 0); return o; }
  function str(s) { var b = te.encode(s); return [b.length >> 8, b.length & 255].concat(Array.from(b)); }
  function pkt(type, body) { var a = new Uint8Array(1 + vlen(body.length).length + body.length), h = [type].concat(vlen(body.length)); a.set(h, 0); a.set(body, h.length); return a; }
  function Mq(url, onMsg, onUp) {
    var M = { url: url, up: false, ws: null, subs: {}, pid: 1, fail: 0, timer: null, dead: false };
    function raw(a) { try { if (M.ws && M.ws.readyState === 1) M.ws.send(a); } catch (e) { } }
    function sub(t) { M.pid = M.pid % 65000 + 1; raw(pkt(0x82, [M.pid >> 8, M.pid & 255].concat(str(t), [0]))); }
    M.sub = function (t) { M.subs[t] = 1; if (M.up) sub(t); };
    M.unsub = function (t) { delete M.subs[t]; if (!M.up) return; M.pid = M.pid % 65000 + 1; raw(pkt(0xA2, [M.pid >> 8, M.pid & 255].concat(str(t)))); };
    M.pub = function (t, s) { if (!M.up) return false; var p = te.encode(s), h = str(t), b = new Uint8Array(h.length + p.length); b.set(h, 0); b.set(p, h.length); raw(pkt(0x30, b)); return true; };
    M.connect = function () {
      if (M.dead) return; clearTimeout(M.timer); var ws; try { ws = new WebSocket(url, ['mqtt']); } catch (e) { return retry(); }
      M.ws = ws; ws.binaryType = 'arraybuffer'; var buf = new Uint8Array(0);
      ws.onopen = function () { var cid = 'mw' + rid(); raw(pkt(0x10, str('MQTT').concat([4, 2, 0, 45], str(cid)))); };   // 清除工作階段，心跳 45 秒
      ws.onmessage = function (e) { var a = new Uint8Array(e.data), n = new Uint8Array(buf.length + a.length); n.set(buf, 0); n.set(a, buf.length); buf = n;
        for (;;) { if (buf.length < 2) break; var len = 0, mul = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; len += (b & 127) * mul; mul *= 128; } while (b & 128);
          if (buf.length < i + len) break; var buf0 = buf[0], type = buf0 >> 4, body = buf.subarray(i, i + len); buf = buf.slice(i + len);
          if (type === 2) { if (body[1] === 0) { M.up = true; M.fail = 0; Object.keys(M.subs).forEach(sub); onUp && onUp(M); } else ws.close(); }
          else if (type === 3) { var tl = (body[0] << 8) | body[1], qos = (buf0 >> 1) & 3; try { onMsg(td.decode(body.subarray(2, 2 + tl)), td.decode(body.subarray(2 + tl + (qos ? 2 : 0)))); } catch (er) { } } } };
      ws.onclose = ws.onerror = function () { if (M.ws !== ws) return; M.ws = null; M.up = false; retry(); };
    };
    function retry() { if (M.dead) return; M.fail++; clearTimeout(M.timer); M.timer = setTimeout(M.connect, Math.min(15000, 1000 * Math.pow(2, Math.min(M.fail, 4)))); }
    M.ping = function () { raw(new Uint8Array([0xC0, 0])); };
    M.kick = function () { if (!M.ws || M.ws.readyState > 1) { M.fail = 0; M.connect(); } };   // 切回前景：斷了就馬上重連，不等倒數
    M.close = function () { M.dead = true; clearTimeout(M.timer); try { M.ws && M.ws.close(); } catch (e) { } };
    return M;
  }
  // ---------- 轉送層：同時連 2 台公用伺服器（一台掛了另一台撐著）；本機測試可用 ?relay=bc（分頁）或 ?relay=ws://… ----------
  var RL = { list: [], topic: null };
  function relayStart() {
    var opt = Q('relay'); if (opt === 'off') return;
    function onMsg(topic, s) { if (topic !== RL.topic) return; var m; try { m = JSON.parse(s); } catch (e) { return; } recv(m, 'rl'); }
    if (opt === 'bc') { var ch = new BroadcastChannel('mwrelay'); RL.list.push({ up: true, sub: function () { }, unsub: function () { }, pub: function (t, s) { ch.postMessage([t, s]); return true; }, kick: function () { }, ping: function () { } }); ch.onmessage = function (e) { onMsg(e.data[0], e.data[1]); }; return; }
    var urls = opt ? opt.split(',') : BROKERS.slice(0, 2);
    urls.forEach(function (u) { var m = Mq(u, onMsg, function () { if (RL.topic) m.sub(RL.topic); N.send('hi', N.hello(true)); }); RL.list.push(m); m.connect(); });
    if (!opt) setTimeout(function () { if (!RL.list.some(function (m) { return m.up; })) { var m3 = Mq(BROKERS[2], onMsg, function () { if (RL.topic) m3.sub(RL.topic); }); RL.list.push(m3); m3.connect(); } }, 8000);   // 兩台都連不上 → 再試第三台
    setInterval(function () { RL.list.forEach(function (m) { m.ping(); }); }, 20000);
  }
  function relayRoom(t) { RL.list.forEach(function (m) { if (RL.topic) m.unsub(RL.topic); m.sub(t); }); RL.topic = t; }
  function relayUp() { return RL.list.some(function (m) { return m.up; }); }
  function relayPub(env) { if (!RL.topic) return false; var s = JSON.stringify(env), ok = false; RL.list.forEach(function (m) { if (m.up && m.pub(RL.topic, s)) ok = true; }); return ok; }

  // ---------- 訊息：信封 {f 寄件人, s 序號, a 種類, d 內容, t 收件人} ----------
  var seq = 0, seen = {}, byeAt = {}, lastRelay = {}, rtcOf = {}, last = { rtc: {}, rl: {} };
  function fresh(id) { return last.rtc[id] && Date.now() - last.rtc[id] < RTC_FRESH; }
  N.on = function (name, cb) { N.handlers[name] = cb; };
  N.send = function (name, data, to) {
    if (!N.ready) return; var env = { f: N.me, s: ++seq, a: name, d: data }, now = Date.now(); if (to) env.t = to;
    var R = N.room;
    if (to) { if (R && rtcOf[to] && fresh(to)) { try { R.send(env, rtcOf[to]); } catch (e) { } } else relayPub(env); return; }
    if (R) try { R.send(env); } catch (e) { }
    var needRelay = Object.keys(N.peers).some(function (k) { return !fresh(k); }) || (!Object.keys(N.peers).length && name === 'hi');
    if (!needRelay) return; var gap = RELAY_GAP[name]; if (gap && now - (lastRelay[name] || 0) < gap) return; lastRelay[name] = now; relayPub(env);
  };
  function recv(m, via, rtcPeer) {
    if (!m || !m.f || m.f === N.me || (m.t && m.t !== N.me)) return;
    if (m.r !== undefined && m.r !== N.roomNo) return;
    var now = Date.now(), id = m.f; last[via][id] = now; if (via === 'rtc' && rtcPeer) rtcOf[id] = rtcPeer;
    var sk = id + ':' + m.s; if (seen[sk]) return; seen[sk] = now;
    if (m.a === 'bye') { byeAt[id] = now; dropPeer(id, true); return; }
    if (byeAt[id] && now - byeAt[id] < 3000) return;   // 剛說再見的人：關頁面時晚到的訊息不要讓他「復活」
    var p = N.peers[id], isNew = !p; if (!p) { p = N.peers[id] = { id: id }; if (N.gone[id]) { clearTimeout(N.gone[id]); delete N.gone[id]; } }
    p.last = now; if (m.a !== 'hi') p.away = false; N.via[id] = fresh(id) ? '直連' : '轉送';
    if (isNew) { N.send('hi', N.hello(false), id); N.handlers.join && N.handlers.join(id); }
    if (m.a === 'hi') { var d = m.d || {}; p.joinTs = d.joinTs; p.name = d.name; p.seen = now; p.away = !!d.away; if (d.away) return; if (!d.re) N.send('hi', N.hello(true), id); N.checkFull(); }
    var h = N.handlers[m.a]; if (h) try { h(m.d, id); } catch (e) { console.error('net ' + m.a, e); }
  }
  function dropPeer(id, now) { if (!N.peers[id] && !N.gone[id]) return; delete N.peers[id]; delete rtcOf[id]; clearTimeout(N.gone[id]); delete N.gone[id]; delete N.via[id]; N.handlers.leave && N.handlers.leave(id); }
  // 房間：直連進同名房間、轉送訂閱同名主題
  function join(no) {
    if (N.room) { try { N.room.leave(); } catch (e) { } }
    Object.keys(N.peers).forEach(function (k) { N.handlers.leave && N.handlers.leave(k); });
    N.peers = {}; rtcOf = {}; N.via = {}; N.roomNo = no; var id = 'mw-' + String(no).padStart(4, '0');
    attachRtc();
    relayRoom('cmw/' + APP + '/' + id);
    N.status = '房間 ' + String(no).padStart(4, '0'); N.ready = true; N.joinedAt = Date.now(); if (N.quiet) N.quiet = false; else { N.alone = 0; N.handlers.room && N.handlers.room(no); }
    N.send('hi', N.hello(false)); setTimeout(N.checkFull, 3500);
  }
  N.hello = function (re) { return { joinTs: N.joinTs, name: (MW.G && MW.G.me && MW.G.me.name) || '', re: !!re }; };
  // 遊戲中換頻道（原著：頻道人數已滿就換不過去，留在原本的頻道）
  N.join = function (no) { if (no === N.roomNo && N.ready) return; N.back = N.roomNo; N.manual = Date.now(); N.joinTs = Date.now() + Math.random(); join(no); };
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
    N.mode = /[?&]net=local/.test(location.search) ? 'local' : 'p2p'; N.me = stableId(); N.self = N.me;
    relayStart();
    if (N.mode === 'local' || Q('nortc')) { join(N.ch || 1); return Promise.resolve(); }   /* 頻道＝房間（登入時選的頻道） */
    join(N.ch || 1); N.status = '房間 ' + String(N.ch || 1).padStart(4, '0') + '（轉送）';   // 先用轉送進房，直連模組下載好再補上
    return loadTrystero().then(function () { N.rejoin(); N.status = '房間 ' + String(N.roomNo).padStart(4, '0'); }).catch(function (e) { console.error(e); });
  };
  // 直連（重新）配對：只換直連那一條路，人物、隊伍都不動（轉送一直在）
  function attachRtc() { var r = N.room; if (r) { try { r.leave(); } catch (e) { } } rtcOf = {}; last.rtc = {};
    var id = 'mw-' + String(N.roomNo).padStart(4, '0'); r = null; if (!Q('nortc')) { if (N.mode === 'local') r = localJoin(id); else if (TRY) try { r = tryJoin(id); } catch (e) { r = null; } }
    N.room = r; if (r) r.onMsg(function (d, pid) { if (N.room === r) recv(d, 'rtc', pid); }); }
  // 舊版介面（邀請沒送達時也會呼叫）
  N.rejoin = function () { if (!N.ready) return; N.lastRe = Date.now(); attachRtc(); N.send('hi', N.hello(true)); };
  // 心跳：每 2 秒打招呼（兩條路都走），對方 25 秒（切背景 3 分鐘）完全沒消息才算離開
  setInterval(function () { if (!N.ready) return; var t = Date.now();
    if (!document.hidden) { N.send('hi', N.hello(true)); if (Object.keys(N.peers).every(fresh)) relayPub({ f: N.me, s: ++seq, a: 'hi', d: N.hello(true) }); }   /* 轉送也固定打招呼：只連得上轉送的新玩家才找得到我 */
    Object.keys(N.peers).forEach(function (k) { var p = N.peers[k]; if (t - (p.last || t) > (p.away ? AWAY_MS : LEAVE_MS)) dropPeer(k); else N.via[k] = fresh(k) ? '直連' : '轉送'; });
    Object.keys(seen).forEach(function (k) { if (t - seen[k] > 30000) delete seen[k]; });
    // 有人只收得到轉送超過 30 秒 → 重建直連一次（最多每分鐘一次）
    if (N.room && Object.keys(N.peers).some(function (k) { return !fresh(k) && !N.peers[k].away; }) && t - (N.lastRe || N.joinedAt || t) > 60000) N.rejoin();
  }, 2000);
  document.addEventListener('visibilitychange', function () {
    if (N.closing) return; if (document.hidden) { N.send('hi', { joinTs: N.joinTs, name: N.hello(true).name, re: true, away: 1 }); return; }   // 告訴別人「我切到背景」，別把我當斷線
    RL.list.forEach(function (m) { m.kick(); }); N.send('hi', N.hello(true)); });   // 切回前景：轉送斷了馬上重連、立刻打招呼
  window.addEventListener('pagehide', function () { if (!N.ready) return; N.closing = true; N.send('bye', {}); relayPub({ f: N.me, s: ++seq, a: 'bye', d: {} }); });   // 關掉頁面：通知大家馬上移除我（不用等 25 秒）
  window.addEventListener('pageshow', function (e) { if (e.persisted) { N.closing = false; RL.list.forEach(function (m) { m.kick(); }); N.send('hi', N.hello(false)); } });   // 從返回快取回來
  window.addEventListener('online', function () { RL.list.forEach(function (m) { m.kick(); }); });
  N.count = function () { return Object.keys(N.peers).length + 1; };
  N._stableId = stableId; N._rl = RL;   // 測試用
})();
