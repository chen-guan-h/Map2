// ==========================================================================
// 原著 v83 視窗（第 3 階段之二）：小地圖（MiniMap）、換頻道（Channel）、遊戲設定（GameOpt）、系統設定（SysOpt）
//   用 mw-v83win.js 的視窗管理（拖曳、最上層、Esc 關閉、位置記住）；素材 mw-ms-ui5.js（build_ui5.py）
//   位置、大小參考 Voyage Client（MIT）從原著圖量出的數字
// ==========================================================================
(function () {
  var MW = window.MW, A5 = window.MW_UI5; if (!A5) return;
  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !UI || !MW.V83WIN || !MW.V83WIN.api || !MW.V83BAR || !G.me) return; clearInterval(hook); start(G, R, UI); }, 60);
  // ---------- 音量（系統設定的 BGM／SOUND）：所有聲音播放時乘上音量 ----------
  var VOL = MW.VOL = { bgm: 0.15, se: 0.15, bgmMute: 0, seMute: 0 };   // 預設 BGM、音效 15%（使用者自己調過才用存的值）
  try { var v0 = JSON.parse(localStorage.getItem('mw_vol') || 'null'); if (v0 && v0.u) Object.keys(VOL).forEach(function (k) { if (v0[k] != null) VOL[k] = v0[k]; }); } catch (e) { }
  // iPhone／iPad 的 Safari 不能用程式改 <audio> 的音量（volume 固定 1），所以聲音改走 Web Audio 的音量節點（BGM、音效各一個）
  var AC = null, GB = null, GS = null, BUF = {};
  function setG() { if (!AC) return; GB.gain.value = VOL.bgmMute ? 0 : VOL.bgm; GS.gain.value = VOL.seMute ? 0 : VOL.se; }
  function ac() { if (AC) return AC; var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { AC = new C(); GB = AC.createGain(); GS = AC.createGain(); GB.connect(AC.destination); GS.connect(AC.destination); setG(); } catch (e) { AC = null; } return AC; }
  function wake() { var C = ac(); if (C && C.state !== 'running' && C.state !== 'closed') { try { var r = C.resume(); if (r && r.catch) r.catch(function () { }); } catch (e) { } } if (!document.hidden) LIVE.forEach(function (a) { if (a.paused && a.loop && a._mwWant) { try { var q = play0.call(a); if (q && q.catch) q.catch(function () { }); } catch (e) { } } }); }   // iOS 接電話／切 App 回來：聲音狀態變成 interrupted，背景音樂也被暫停 → 叫醒
  ['pointerdown', 'touchend', 'keydown'].forEach(function (ev) { window.addEventListener(ev, wake, true); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(wake, 300); }); window.addEventListener('pageshow', function () { setTimeout(wake, 300); }); window.addEventListener('focus', function () { setTimeout(wake, 300); });
  function playBuf(b, vol) { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(GS); s.start(); }
  VOL.playSE = function (u, vol) { var C = ac(); if (!C || C.state !== 'running') return false; var b = BUF[u];
    if (b === undefined) { BUF[u] = null; fetch(u).then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return new Promise(function (res, rej) { C.decodeAudioData(ab, res, rej); }); }).then(function (buf) { BUF[u] = buf; playBuf(buf, vol); }).catch(function () { BUF[u] = 0; }); return true; }
    if (b) { playBuf(b, vol); return true; } return b === null; };
  var LIVE = [];
  function isBgm(a) { return /bgm-[^/]*\.mp3/.test(a.currentSrc || a.src || ''); }
  function factor(a) { return isBgm(a) ? (VOL.bgmMute ? 0 : VOL.bgm) : (VOL.seMute ? 0 : VOL.se); }
  var play0 = HTMLMediaElement.prototype.play, pause0 = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause = function () { this._mwWant = 0; return pause0.apply(this, arguments); };
  HTMLMediaElement.prototype.play = function () { this._mwWant = 1; try { if (isBgm(this) && !this._mwNode && ac()) { try { this._mwNode = AC.createMediaElementSource(this); this._mwNode.connect(GB); } catch (e) { this._mwNode = 0; } }
    if (this._mwNode) { if (this.loop && LIVE.indexOf(this) < 0) LIVE.push(this); return play0.apply(this, arguments); } if (this._mwBase == null || Math.abs(this.volume - this._mwSet) > 1e-3) this._mwBase = this.volume; this._mwSet = Math.min(1, this._mwBase * factor(this)); this.volume = this._mwSet; if (this.loop && LIVE.indexOf(this) < 0) LIVE.push(this); } catch (e) { } return play0.apply(this, arguments); };
  function applyVol() { VOL.u = 1; setG(); LIVE = LIVE.filter(function (a) { return !a.paused || a._mwWant; }); LIVE.forEach(function (a) { if (a._mwBase != null && !a._mwNode) { a._mwSet = Math.min(1, a._mwBase * factor(a)); a.volume = a._mwSet; } }); try { localStorage.setItem('mw_vol', JSON.stringify(VOL)); } catch (e) { } }

  function start(G, R, UI) {
    var X = MW.V83WIN.api, BS = MW.V83BAR.S, Btn = X.Btn, drawAt = X.drawAt, draw = X.draw, text = X.text, tw = X.tw;
    // ==================== 小地圖：0 大（72 標題列＋街道、地圖名、地圖標誌）、1 小（29 標題列）、2 只剩一條（20） ====================
    var MM = { state: 1, x: 0, y: 0 }; try { var m0 = JSON.parse(localStorage.getItem('mw_mm') || 'null'); if (m0) MM.state = m0.state; } catch (e) { }   // 原著：小地圖固定在左上角，不能拖動（舊存檔拖過的位置不再使用）
    function mmSave() { try { localStorage.setItem('mw_mm', JSON.stringify(MM)); } catch (e) { } }
    // 原著 String.wz Map.img 的街道名（英文版對照台版慣用譯名）
    var SC = { V: '維多利亞島', D: '地下城', H: '隱藏地圖', W: '危險地帶', M: '楓之島', N: '鯨魚號', K: '墮落城市地鐵', R: '彩虹村', m: '迷你地城' }, SD = {"M":"10000 1010000 1010100 1010200 1010300 1010400 1020000 20000 2000000 2000001 30000 30001 40000 50000","R":"1000000 1000001 1000003","V":"100000000 100000001 100000100 100000101 100000102 100000103 100000104 100000105 100000200 100000201 100000202 100000203 100000204 100010000 100020000 100030000 100040000 100040001 100040002 100040003 100040004 100040100 100040102 100040103 100050000 101000000 101000001 101000002 101000003 101000004 101000300 101010000 101010100 101010101 101010102 101010103 101020000 101020001 101020002 101020003 101020004 101020005 101020006 101020007 101020008 101020009 101020010 101030000 101030100 101030101 101030102 101030103 101030104 101030105 101030106 101030107 101030108 101030109 101030110 101030111 101030112 101030200 101030300 101030400 101030401 101030402 101030403 101030404 101030405 101030406 101040000 102000000 102000001 102000002 102000003 102000004 102010000 102020000 102020100 102020200 102020300 102030000 102040000 102050000 103000000 103000001 103000002 103000003 103000004 103000005 103000006 103000008 103000100 103010000 103020000 103020100 103020200 103030000 103030100 103030200 104000000 104000001 104000002 104000003 104000004 104000100 104000200 104000300 104000400 104010000 104020000 104030000 104040000 104040001 104040002 106010102 106010103 106010104 106010105 106010106 120000000 120010000","H":"100000002 100000003 100000004 100000005 100000006 100010100 100030001 100040101 100040104 100040105 100040106 100040110 101000200 101030001 101040001 101040002 101040003 102040001 103000800 103000801 103000802 103000803 103000804 103000805 103010001 104010001 104010002 104030001 106000001 106000002 106010101 107000001 107000301 107000401 107000402 107000403 108000100 108000200 108000300 108000400 108000501 108000502","K":"103000101 103000102 103000103 103000104 103000105 103000200 103000201 103000202","D":"105030000 105040000 105040100 105040200 105040201 105040300 105040301 105040302 105040303 105040304 105040305 105040306 105040400 105050000 105050100 105050200 105050300 105050400 105060000 105060100 105070000 105070001 105070002 105070100 105070200 105070300 105070400 105080000 105090000 105090100 105090200 105090300 105090301 105090310 105090311 105090312 105090400 105090500 105090600 105090700 105090800 105090900 107000500 107000501","W":"106000000 106000100 106000101 106000110 106000120 106000130 106000140 106000200 106000300 106010000 106010100 107000000 107000100 107000200 107000300 107000400","N":"120000100 120000101 120000102 120000103 120000104 120000105 120000200 120000201 120000202 120000300 120000301","m":"105050101"}, SM = {};
    Object.keys(SD).forEach(function (c) { SD[c].split(' ').forEach(function (id) { SM[id] = SC[c]; }); });
    function street(id) { return SM[id] || (+id < 2000000 ? '楓之島' : ''); }
    function info() { var D = MW.MSMAP && MW.MSMAP.data && MW.MSMAP.data[G.mapId]; return (D && D.info) || {}; }
    // 原著小地圖圖檔的大小（Map.wz miniMap canvas 寬、高）與它在遊戲用小地圖圖上的位置（mini_dims.py 產生）
    var DIMS = {"101020003":[73,196,-12,-21],"100050000":[110,135,-2,26],"105090000":[185,288,-2,28],"103000103":[259,79,-5,-14],"10000":[112,57,-3,21],"106010102":[99,79,-1,19],"101030105":[129,79,-3,-6],"100040101":[115,100,-1,16],"105070400":[118,182,-24,-29],"104030000":[223,132,-2,18],"104040002":[116,116,-1,2],"102020000":[178,124,-1,18],"103000803":[82,80,-5,-9],"105070200":[89,182,-14,-29],"120000201":[81,49,-3,-9],"105040200":[121,110,-1,23],"101020005":[73,190,-12,-27],"105050400":[216,101,-1,19],"102040000":[201,125,-2,28],"103020200":[206,119,-1,26],"103010001":[88,79,-1,28],"100040100":[134,195,-2,16],"101030000":[146,170,-2,20],"102020300":[117,115,-3,28],"103000102":[129,128,-5,-14],"101010102":[106,161,-2,15],"103000200":[259,79,-5,-14],"103000805":[80,78,-4,-10],"101040002":[137,66,-1,28],"101000200":[76,80,-2,182],"108000100":[149,191,-1,24],"101040000":[250,95,-1,15],"101030108":[107,119,-3,-7],"100040002":[73,196,-12,-29],"105050100":[177,180,-1,19],"101030101":[113,97,-3,2],"101040001":[178,95,-2,17],"104040000":[144,114,-1,27],"106000000":[188,129,-2,28],"105050000":[205,172,-1,23],"1010400":[79,69,-3,-1],"100040003":[73,192,-12,-34],"102010000":[233,76,-1,27],"105090300":[146,227,-8,-17],"100030001":[192,65,-4,23],"108000400":[79,129,-2,28],"104000200":[180,140,-3,8],"105070100":[106,197,-26,-34],"104000300":[129,135,-2,19],"103010000":[291,138,-2,15],"103000101":[259,79,-5,-14],"107000000":[206,83,-4,28],"105030000":[138,216,-1,14],"101020009":[73,192,-12,-12],"106000002":[143,96,-1,27],"103000104":[247,79,-5,-14],"105080000":[143,142,-1,24],"1010200":[84,72,-3,-9],"103000000":[344,125,-3,28],"101020007":[73,192,-12,-34],"102020200":[117,157,-3,14],"101010000":[125,138,-2,9],"107000402":[131,129,-9,-9],"105070000":[205,191,-1,24],"101030106":[129,70,-3,6],"101020001":[73,233,-12,-31],"101030102":[130,116,-3,7],"101000003":[56,63,-3,-9],"101030405":[122,94,-3,16],"100040105":[109,112,-1,16],"102050000":[180,134,-3,28],"108000300":[92,136,-1,15],"103000804":[70,189,-4,-9],"50000":[108,58,-3,51],"104040001":[116,123,-1,-8],"105040302":[93,181,-1,27],"101020008":[73,203,-12,-21],"102030000":[210,137,-1,26],"106000001":[115,114,-1,28],"105050101":[78,121,-6,-11],"1010300":[79,76,-3,-8],"105050300":[216,184,-1,27],"101030107":[109,83,-3,-11],"108000200":[73,226,-12,-15],"100030000":[243,155,-6,-9],"105090700":[164,94,-2,25],"103030100":[150,125,-1,8],"100040106":[109,88,-1,16],"104030001":[161,68,-1,24],"1020000":[73,69,-3,-1],"105090311":[163,154,-2,27],"101020004":[73,196,-12,-57],"101030100":[137,111,-1,28],"104000000":[398,128,-2,24],"101030001":[98,95,-1,27],"103000801":[116,129,-3,-9],"100000005":[66,70,-1,22],"105090600":[134,101,-1,24],"105090310":[169,222,-21,-10],"101030403":[131,137,-1,24],"101010101":[106,164,-2,13],"101030112":[59,129,-3,13],"101010100":[121,111,-2,19],"101030300":[137,119,-1,19],"105040306":[127,133,-2,15],"100000200":[307,74,-1,5],"105040303":[82,218,-1,27],"105040100":[110,141,-1,28],"100010100":[111,88,-1,14],"105040000":[115,223,-1,14],"107000200":[219,71,-3,28],"103000802":[127,88,-5,-9],"108000502":[268,49,-3,-9],"101010103":[69,161,-2,8],"101030104":[161,81,-7,28],"107000001":[213,56,-7,28],"100000100":[366,67,-1,12],"102000000":[211,184,-1,24],"101030109":[129,101,-3,0],"106000100":[155,108,-1,17],"105040305":[133,207,-1,27],"107000401":[147,131,-4,-9],"105090500":[146,94,-3,-7],"104010000":[325,172,-1,14],"1010100":[85,71,-3,-3],"105090100":[179,216,-2,16],"105040304":[83,177,-2,27],"101030111":[59,129,-3,-10],"107000500":[143,155,-1,23],"108000501":[268,49,-3,-9],"2000000":[254,130,-3,24],"101030401":[131,130,-1,15],"106000101":[194,107,-1,17],"120000200":[383,49,-4,-10],"100000006":[54,74,-1,25],"104000100":[214,79,-4,5],"104000400":[106,100,-1,8],"103000800":[149,129,-3,-9],"100010000":[172,97,-1,27],"30000":[96,51,-3,20],"1000000":[175,66,-3,24],"100040102":[78,203,-17,-29],"104010001":[217,87,-1,16],"1010000":[90,68,-3,34],"106000130":[150,107,-3,17],"105060000":[211,217,-1,-13],"106000110":[165,107,-1,17],"105040300":[196,102,-3,21],"101030400":[131,145,-1,15],"105090900":[105,91,-2,16],"101020006":[73,196,-12,-29],"105040301":[73,154,-4,9],"101030402":[132,120,-1,24],"106010101":[80,90,-1,19],"103030000":[195,128,-1,9],"100000003":[251,52,-1,21],"100000202":[240,144,-1,25],"120000100":[269,49,-3,-10],"103000201":[247,79,-5,-14],"101030200":[137,115,-1,27],"107000403":[131,129,-9,-9],"105090400":[112,197,-2,17],"106000120":[150,107,-3,17],"101030404":[131,108,-1,16],"100000004":[105,123,-1,14],"103020100":[167,126,-1,9],"120000301":[56,63,-3,-9],"101030103":[115,92,-4,42],"103030200":[166,126,-1,8],"103000003":[62,72,-6,-9],"103000105":[247,79,-5,-14],"101030406":[133,122,-9,28],"101000300":[138,65,-5,-9],"104010002":[246,100,-1,16],"105060100":[205,176,-1,23],"100000101":[56,69,-3,-9],"106010105":[116,79,-1,17],"105090800":[139,94,-1,24],"101020010":[73,192,-12,-43],"101030110":[59,133,-3,-10],"100040104":[73,207,-12,-29],"106010104":[99,67,-1,22],"107000100":[240,79,-2,28],"103020000":[169,98,-3,27],"106000200":[143,130,-1,16],"100000001":[77,63,-1,20],"100000000":[465,86,-1,10],"101040003":[154,79,-3,24],"104020000":[269,121,-2,24],"102020100":[118,139,-3,14],"106010100":[242,107,-3,15],"107000501":[98,155,-1,23],"102040001":[88,79,-1,28],"100020000":[151,69,-1,18],"100040103":[109,119,-1,19],"100000002":[126,80,-5,14],"105090301":[94,110,-2,28],"100040004":[73,192,-12,-29],"103000202":[247,79,-5,-14],"101000000":[179,321,-2,8],"100040000":[216,166,-3,21],"100000203":[172,164,-1,19],"106000300":[143,143,-2,25],"40000":[96,48,-3,61],"106000140":[167,107,-3,17],"106010103":[105,69,-1,19],"106010106":[127,61,-1,19],"120000000":[378,96,-3,6],"105070002":[89,136,-4,-9],"105070300":[118,182,-24,-29],"100040110":[86,130,-5,-10],"105070001":[244,187,-1,23],"105090312":[154,109,-3,-9],"105090200":[59,157,-6,-20],"105050200":[222,146,-1,24],"101020000":[138,422,-2,16],"106010000":[221,125,-4,8],"100040001":[73,192,-12,-47],"107000300":[242,99,-5,-9],"101020002":[73,233,-12,-50],"120000300":[274,49,-7,-9],"107000400":[226,99,-4,-9]};
    function mini() { var M = G.map, U = window.MW_UI_ART, d = DIMS[G.mapId]; if (!M || !U || !M.ms || !d) return null; var I = U.mini[M.ms]; if (!I) return null; var im = X.img(I.img); if (!im) return null;
      return { I: I, im: im, cw: d[0], ch: d[1], px: d[2], py: d[3], vw: d[0] > 279 ? 210 : d[0], vh: d[1] > 149 ? 112 : d[1] }; }
    var mm = { name: 'mini', w: 120, h: 20, btns: [] };
    mm.btns.push(Btn(A5.mini.min, 0, 6, function () { if (mm.ok) { MM.state = Math.min(2, MM.state + 1); mmSave(); } }, null, function () { return mm.ok && mm.shown !== 2; }));
    mm.btns.push(Btn(A5.mini.max, 0, 6, function () { if (mm.ok) { MM.state = Math.max(0, MM.state - 1); mmSave(); } }, null, function () { return mm.ok && mm.shown !== 0; }));
    mm.btns.push(Btn(A5.mini.map, 0, 6, function () { X.notice('世界地圖還沒有做。'); }));
    function tw2(c, s, bold) { c.font = (bold ? 'bold ' : '') + '12px ' + X.FONT; return Math.ceil(c.measureText(s).width); }
    // 原著：沒有小地圖（或 hideMinimap）的地圖只剩一條，按鈕不能按
    mm.layout = function (c) { var v = mini(), inf = info(); mm.ok = !!v && !+inf.hideMinimap; var st = mm.ok ? MM.state : 2; mm.shown = st; mm.v = mm.ok ? v : null;
      var vw = mm.v ? mm.v.vw : 0, vh = mm.v ? mm.v.vh : 0, nm = (G.map && G.map.n) || '', stn = street(G.mapId), mk = inf.mapMark && A5.mark[inf.mapMark] ? 40 : 0;
      if (st === 0) { mm.w = Math.max(120, Math.max(tw2(c, stn, 1) + 5 + mk, tw2(c, nm, 1) + 5 + mk, vw) + 12); mm.h = vh + 87; mm.top = 72; }
      else if (st === 1) { mm.w = Math.max(vw + 12, 120); mm.h = vh + 43; mm.top = 29; }
      else { mm.barMapW = tw2(c, nm); mm.w = mm.barMapW + 5 + 80 + tw2(c, stn) + 5; mm.h = 20; mm.top = 0; }
      mm.vw = vw; mm.vh = vh; mm.left = Math.floor((mm.w - vw) / 2); mm.mk = mk; mm.nm = nm; mm.stn = stn;
      var bar = st === 2; mm.btns[0].x = mm.w - (bar ? 71 : 69); mm.btns[1].x = mm.w - (bar ? 58 : 56); mm.btns[2].x = mm.w - (bar ? 44 : 42); mm.btns.forEach(function (b) { b.y = bar ? 4 : 6; });
      if (SMB()) { mm.w += 30; mm.btns[2].x += 30; mm.btns[1].x = mm.btns[2].x - 26; mm.btns[0].x = mm.btns[1].x - 28; }   // 手機：－＋畫兩倍大，拉開間隔
      mm.x = 0; mm.y = 0; };
    function nine(c, P, w, h, top, bot) { drawAt(c, P.c, 6, top, w - 12, h - top - bot); drawAt(c, P.nw, 0, 0); drawAt(c, P.n, 6, 0, w - 12, top); drawAt(c, P.ne, w - 6, 0); drawAt(c, P.w, 0, top, 6, h - top - bot); drawAt(c, P.e, w - 6, top, 6, h - top - bot);
      drawAt(c, P.sw, 0, h - bot); drawAt(c, P.s, 6, h - bot, w - 12, bot); drawAt(c, P.se, w - 6, h - bot); }
    // 原著：街道名、地圖名是白色粗體，外圍 8 個方向描一圈 #52759C
    function outl(c, s, x, y) { [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].forEach(function (d) { text(c, s, x + d[0], y + d[1], { color: '#52759C', bold: true }); }); text(c, s, x, y, { color: '#fff', bold: true }); }
    var qmark = { t: -9, k: {} };
    mm.paint = function (c) { var st = mm.shown, w = mm.w, h = mm.h;
      if (st === 2) { drawAt(c, A5.mini.Min.w, 0, 0); drawAt(c, A5.mini.Min.c, 8, 0, w - 12, 20); drawAt(c, A5.mini.Min.e, w - 4, 0); text(c, mm.nm, 6, 3, { color: '#000' }); text(c, mm.stn, (mm.barMapW || 0) + 12, 3, { color: '#000' }); return; }
      var P = st === 0 ? A5.mini.MaxMap : A5.mini.MinMap, v = mm.v;
      // 地圖那一塊是 2/3 透明的黑底，不是外框的淺色中間
      c.save(); if (v) { c.beginPath(); c.rect(0, 0, w, h); c.rect(mm.left, mm.top, v.vw, v.vh); c.clip('evenodd'); } nine(c, P, w, h, st === 0 ? 72 : 29, st === 0 ? 15 : 14); c.restore();
      if (v) { c.fillStyle = 'rgba(0,0,0,0.667)'; c.fillRect(mm.left, mm.top, v.vw, v.vh); }
      drawAt(c, A5.mini.title, 8, 10);
      if (st === 0) { var x0 = mm.mk ? 49 : 9; if (mm.mk) drawAt(c, A5.mark[info().mapMark], 8, 24); outl(c, mm.stn, x0, 28); outl(c, mm.nm, x0, 44); }
      if (!v) return; var I = v.I, P2 = G.pl, k = I.sx;
      // 視野：太大的小地圖只顯示 210×112，以自己為中心、到原著小地圖的邊就停
      var su = Math.max(0, Math.min(v.cw - v.vw, Math.round(P2.x * k - v.px - v.vw / 2))), sv = Math.max(0, Math.min(v.ch - v.vh, Math.round(P2.y * k - v.py - v.vh / 2)));
      var r = v.im.width / I.w; c.drawImage(v.im, (su + v.px) * r, (sv + v.py) * r, v.vw * r, v.vh * r, mm.left, mm.top, v.vw, v.vh);
      c.save(); c.beginPath(); c.rect(mm.left, mm.top, v.vw, v.vh); c.clip();
      function put(a, wx, wy) { if (!a) return; var px = mm.left + Math.floor(wx * k) - v.px - su, py = mm.top + Math.floor(wy * k) - v.py - sv; drawAt(c, a, px - Math.floor(a[3] / 2), py - a[4]); }
      // 原著順序：其他玩家、傳送點、隊友（隊長）、NPC（可交任務、可接任務的另外標）、自己
      var Q = MW.QUEST && MW.QUEST.party, mem = Q ? Q.mem.map(function (m) { return m[0]; }) : [], ldr = Q && Q.ldr, team = [];
      Object.keys(G.others || {}).forEach(function (id) { var o = G.others[id]; if (o.m !== G.mapId || o.x == null) return; if (mem.indexOf(id) >= 0) team.push([id, o]); else put(A5.mm.another, o.x, o.y); });
      (G.map.portals || []).forEach(function (p) { if (p.pt === 2 || p.pt === 7) put(A5.mm.portal, p.x, p.y); });
      team.forEach(function (t) { put(t[0] === ldr ? A5.mm.partymaster : A5.mm.party, t[1].x, t[1].y); });
      if (G.t - qmark.t > 1) { qmark = { t: G.t, k: {} }; (G.map.npcs || []).forEach(function (n) { var id = +String(n[0]).slice(1), R2 = MW.QD && MW.QD.rel ? MW.QD.rel(id) : null;
        qmark.k[n[0]] = R2 && R2.end.some(function (q) { return MW.QD.canEnd(q); }) ? 'end' : R2 && R2.start.length ? 'start' : ''; }); }
      var npcs = G.map.npcs || []; npcs.forEach(function (n) { if (!qmark.k[n[0]]) put(A5.mm.npc, n[1], n[2]); }); npcs.forEach(function (n) { if (qmark.k[n[0]] === 'end') put(A5.mm.endnpc, n[1], n[2]); }); npcs.forEach(function (n) { if (qmark.k[n[0]] === 'start') put(A5.mm.startnpc, n[1], n[2]); });
      put(A5.mm.user, P2.x, P2.y); c.restore(); };
    // 小地圖按鍵（原著 M）：大 → 一條 → 小 → 大
    /* M 鍵：改由按鍵設定（mw-v83keys.js，原著功能 7）處理 */ if (0) window.addEventListener('keydown', function (e) { if (e.code !== 'KeyM' || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return; if (mm.ok) { MM.state = (MM.state + 2) % 3; mmSave(); } });
    // 畫：在視窗之前（視窗可以蓋在小地圖上）
    var d0 = R.draw; R.draw = function () { d0.apply(this, arguments); try { if (!G.map || !G.me || document.getElementById('login')) return; var c = R.cx; c.save(); c.setTransform(R.scale * BS.U, 0, 0, R.scale * BS.U, 0, 0); c.imageSmoothingEnabled = false;
      mm.layout(c); c.translate(mm.x, mm.y); mm.paint(c); mm.btns.forEach(function (b) { if (b.vis && !b.vis()) return; var dis = b.en && !b.en(), a = b.art[dis ? 'disabled' : mmPress === b ? 'pressed' : 'normal'] || b.art.normal, n = b.art.normal; if (SMB() && n[3] <= 22 && n[4] <= 22) MW.V83WIN.WM.small.big2(c, { x: b.x, y: b.y, w: n[3], h: n[4] }, function () { X.draw(c, a, b.x, b.y); }); else X.draw(c, a, b.x, b.y); }); c.restore(); } catch (err) { console.error(err); } };
    MW.V83MINI = { cycle: function () { if (mm.ok) { MM.state = (MM.state + 2) % 3; mmSave(); } }, box: function () { return { x: mm.x, y: mm.y, w: mm.w, h: mm.h }; } };
    // 小地圖的點擊：按鈕；其他地方拖曳移動
    var mmPress = null, mmDrag = null;
    function toUI(e) { var k = R.dpr / (R.scale * BS.U); return { x: e.clientX * k, y: e.clientY * k }; }
    function inMM(p) { return p.x >= mm.x && p.x < mm.x + mm.w && p.y >= mm.y && p.y < mm.y + mm.h; }
    function SMB() { var W = MW.V83WIN && MW.V83WIN.WM; return !!(W && W.small && W.small.touch); }
    function mmBtn(p) { for (var i = 0; i < mm.btns.length; i++) { var b = mm.btns[i], n = b.art.normal; if (p.x - mm.x >= b.x && p.x - mm.x < b.x + n[3] && p.y - mm.y >= b.y && p.y - mm.y < b.y + n[4]) return b; }
      if (!SMB()) return null; var best = null, bd = 1e9; mm.btns.forEach(function (b) { var n = b.art.normal, dx = Math.abs(p.x - mm.x - b.x - n[3] / 2), dy = Math.abs(p.y - mm.y - b.y - n[4] / 2); if (n[3] <= 22 && dx <= n[3] + 6 && dy <= n[4] + 10 && dx + dy < bd) { bd = dx + dy; best = b; } }); return best; }   // 手機：點到附近也算
    window.addEventListener('pointerdown', function (e) { if (e.target !== R.cv || document.getElementById('login')) return; var p = toUI(e); if (!inMM(p) || MW.V83WIN.hit(e)) return; e.stopImmediatePropagation(); e.preventDefault();
      var b = mmBtn(p); if (b) { if (!b.en || b.en()) mmPress = b; return; } }, true);
    window.addEventListener('pointermove', function (e) { if (!mmDrag) return; var p = toUI(e); MM.x = Math.round(p.x - mmDrag.dx); MM.y = Math.round(p.y - mmDrag.dy); }, true);
    window.addEventListener('pointerup', function (e) { if (mmDrag) { mmDrag = null; mmSave(); return; } var b = mmPress; mmPress = null; if (b && mmBtn(toUI(e)) === b) { G.snd('click'); b.fn(); } }, true);
    // 舊的小地圖（DOM）藏起來
    var st0 = document.createElement('style'); st0.textContent = '#msmini{display:none !important}'; document.head.appendChild(st0);

    // ==================== 換頻道（原著 Channel：436 寬；一排 6 個頻道） ====================
    var CH_N = 20;
    function mkChan() { var o = X.win('chan', A5.chan.t, 436, 143); o.btns = []; o.pick = (MW.NET.ch || 1) - 1;
      var rows = Math.ceil(CH_N / 6); o.tiles = Math.max(2, Math.ceil((65 + rows * 22 - 2 - 67) / 10)); o.h = 67 + o.tiles * 10 + 36; o.bg = null;
      o.defX = function () { return (BS.W - 436) / 2; }; o.defY = function () { return Math.max(0, (BS.H - 71 - o.h) / 2); };
      var by = o.h - 36 + 9; o.btns.push(Btn(A5.chan.cancel, 436 - 16 - 47, by, function () { closeW('chan'); })); o.btns.push(Btn(A5.chan.change, 436 - 16 - 47 - 6 - 91, by, function () { go(); }));
      function go() { var n = o.pick + 1; closeW('chan'); if (n === (MW.NET.ch || 1)) return; if (G.map && G.map.fl & 0x10) { G.sys('這裡無法更換頻道。'); return; } MW.NET.ch = n; try { if (MW.NET.join && MW.NET.ready) MW.NET.join(n); } catch (e) { console.warn(e); } G.others = {}; G.sys('換到頻道 ' + n, 'exp'); MW.CHAN_RELOAD && MW.CHAN_RELOAD(); try { if (MW.LOGIN && MW.LOGIN.acc) localStorage.setItem('mw_lastch', String(n)); } catch (e) { } }
      o.cellAt = function (lx, ly) { var cc = Math.floor((lx - 6) / 71), r = Math.floor((ly - 65) / 22); if (cc < 0 || cc >= 6 || r < 0 || (lx - 6) % 71 >= 68 || (ly - 65) % 22 >= 20) return -1; var i = r * 6 + cc; return i < CH_N ? i : -1; };
      o.under = function (c) { drawAt(c, A5.chan.t, 0, 0); for (var i = 0; i < o.tiles; i++) drawAt(c, A5.chan.c, 0, 67 + i * 10); drawAt(c, A5.chan.s, 0, o.h - 36); drawAt(c, A5.chan.world0, 13, 30); };
      o.body = function (c) { var cur = (MW.NET.ch || 1) - 1; for (var i = 0; i < CH_N; i++) { var x = 6 + (i % 6) * 71, y = 65 + Math.floor(i / 6) * 22;
        drawAt(c, i === cur ? A5.chan.channel2 : i === o.pick ? A5.chan.channel1 : A5.chan.channel0, x, y); var lb = A5.chan.ch[String(i)]; if (lb) drawAt(c, lb, x + 8, y + 5); } };
      o.down = function (lx, ly) { var i = o.cellAt(lx, ly); if (i >= 0) { o.pick = i; return false; } return false; };
      o.dbl = function (lx, ly) { var i = o.cellAt(lx, ly); if (i >= 0) { o.pick = i; go(); } };
      return o; }
    // ==================== 遊戲設定（原著 GameOpt 158×284：12 個「允許」） ====================
    var GROWS = ['whisper', 'friends', 'chatInvite', 'tradeRequest', 'partyInvite', 'partySearch', 'gameInvite', 'guildChat', 'guildInvite', 'allianceTournament', 'allianceInvite', 'familyInvite'];
    var GOPT = MW.GAMEOPT = {}; try { GOPT = MW.GAMEOPT = JSON.parse(localStorage.getItem('mw_gameopt') || '{}') || {}; } catch (e) { }
    function gsave() { try { localStorage.setItem('mw_gameopt', JSON.stringify(GOPT)); } catch (e) { } }
    function mkGame() { var o = X.win('gameopt', A5.opt.game); o.btns = []; var before = JSON.stringify(GOPT);
      o.defX = function () { return Math.min(BS.W - 160, 470); }; o.defY = function () { return 70; };
      o.btns.push(Btn(A5.opt.ok, 34, 262, function () { closeW('gameopt'); })); o.btns.push(Btn(A5.opt.cancel, 84, 262, function () { var b = JSON.parse(before); Object.keys(GOPT).forEach(function (k) { delete GOPT[k]; }); Object.keys(b).forEach(function (k) { GOPT[k] = b[k]; }); gsave(); closeW('gameopt'); }));
      o.rowAt = function (lx, ly) { if (lx < 88 || lx > 156) return -1; var i = Math.round((ly - 40) / 18.2); return i >= 0 && i < GROWS.length && Math.abs(ly - (40 + i * 18.2)) < 8 ? i : -1; };
      o.body = function (c) { GROWS.forEach(function (k, i) { drawAt(c, A5.opt.check[GOPT[k] === false ? '0' : '1'], 138, Math.round(40 + i * 18.2 - 6)); }); };
      o.down = function (lx, ly) { var i = o.rowAt(lx, ly); if (i < 0) return false; var k = GROWS[i]; GOPT[k] = GOPT[k] === false; gsave(); G.snd('click'); return true; };
      return o; }
    // ==================== 系統設定（原著 SysOpt 299×366：每 30 一列） ====================
    var SOPT = MW.SYSOPT = { hpAlert: 0, mpAlert: 0 }; try { var s0 = JSON.parse(localStorage.getItem('mw_sysopt') || 'null'); if (s0) Object.keys(s0).forEach(function (k) { SOPT[k] = s0[k]; }); } catch (e) { }
    function ssave() { try { localStorage.setItem('mw_sysopt', JSON.stringify(SOPT)); } catch (e) { } }
    var ROWY = function (i) { return 46 + i * 30; }, SLX = 66, SLW = 160, EXTRA = 1;
    // 滑桿：row 列號、get／set 0～1、steps 段數、off 停用
    var SL = [{ row: 0, off: 1, get: function () { return 1; } }, { row: 1, get: function () { return VOL.bgm; }, set: function (v) { VOL.bgm = v; applyVol(); } }, { row: 2, get: function () { return VOL.se; }, set: function (v) { VOL.se = v; applyVol(); } },
      { row: 4, off: 1, get: function () { return 0.5; } }, { row: 5, steps: 19, get: function () { return SOPT.hpAlert / 0.95; }, set: function (v) { SOPT.hpAlert = Math.round(v * 19) * 5 / 100; ssave(); } },
      { row: 6, steps: 19, get: function () { return SOPT.mpAlert / 0.95; }, set: function (v) { SOPT.mpAlert = Math.round(v * 19) * 5 / 100; ssave(); } }];
    function mkSys() { var H = 366 + EXTRA * 30, o = X.win('sysopt', A5.opt.sys, 299, H); o.btns = []; o.bg = null; var before = JSON.stringify([VOL, SOPT]);
      o.defX = function () { return Math.max(0, Math.min(BS.W - 300, 250)); }; o.defY = function () { return Math.max(0, Math.min(60, BS.H - 71 - H)); };
      o.btns.push(Btn(A5.opt.ok, 194, H - 24, function () { closeW('sysopt'); }));
      o.btns.push(Btn(A5.opt.cancel, 244, H - 24, function () { var b = JSON.parse(before); Object.keys(b[0]).forEach(function (k) { VOL[k] = b[0][k]; }); Object.keys(b[1]).forEach(function (k) { SOPT[k] = b[1][k]; }); applyVol(); ssave(); closeW('sysopt'); }));
      // 加在下面的一列（自創，照使用者要求保留）：存檔碼、開發者選項 → 舊的設定視窗
      o.btns.push(Btn(window.MW_UI4.basic.ok, 230, ROWY(10) - 9, function () { UI.open('set'); }));
      o.under = function (c) { var I = X.im(A5.opt.sys); if (!I) return; c.drawImage(I, 0, 0, 299, 331, 0, 0, 299, 331); for (var i = 0; i < EXTRA; i++) c.drawImage(I, 0, ROWY(8) - 14, 299, 30, 0, 331 + i * 30, 299, 30); c.drawImage(I, 0, 331, 299, 35, 0, 331 + EXTRA * 30, 299, 35);
        c.fillStyle = '#c94a7e'; c.fillRect(9, ROWY(10) - 12, 52, 24); text(c, '存檔碼', 35, ROWY(10) - 12, { align: 'center', color: '#fff', size: 11 }); text(c, '開發者', 35, ROWY(10), { align: 'center', color: '#fff', size: 11 });
        text(c, '存檔碼、開發者選項', 70, ROWY(10) - 6, { size: 11 }); };
      o.body = function (c) { SL.forEach(function (s) { var x = SLX, y = ROWY(s.row) + 8, v = Math.max(0, Math.min(1, s.get()));
          drawAt(c, A5.opt.slider.left, x, y); drawAt(c, A5.opt.slider.mid, x + 3, y, SLW - 6, 8); drawAt(c, A5.opt.slider.right, x + SLW - 3, y);
          var dis = s.off || (s.row === 1 && VOL.bgmMute) || (s.row === 2 && VOL.seMute); drawAt(c, A5.opt.slider[dis ? 'thumbDisabled' : o.drag === s ? 'thumbPressed' : 'thumbNormal'], x + Math.round(v * (SLW - 22)), y - 4);
          if (s.steps && v > 0) text(c, Math.round(v * 95) + '%', 236, ROWY(s.row) - 6, { size: 11 }); });
        drawAt(c, A5.opt.check[VOL.bgmMute ? '1' : '0'], 268, ROWY(1) + 4); drawAt(c, A5.opt.check[VOL.seMute ? '1' : '0'], 268, ROWY(2) + 4);
        var fs = !!document.fullscreenElement; drawAt(c, A5.opt.check[fs ? '0' : '1'], 66, ROWY(9) - 11); drawAt(c, A5.opt.check[fs ? '1' : '0'], 66, ROWY(9) + 3); };
      function slAt(lx, ly) { for (var i = 0; i < SL.length; i++) { var s = SL[i]; if (!s.off && lx >= SLX - 4 && lx <= SLX + SLW + 4 && Math.abs(ly - (ROWY(s.row) + 8)) < 10) return s; } return null; }
      function setFrom(s, lx) { var v = Math.max(0, Math.min(1, (lx - SLX - 11) / (SLW - 22))); if (s.steps) v = Math.round(v * s.steps) / s.steps; s.set(v); }
      o.down = function (lx, ly) { var s = slAt(lx, ly); if (s) { o.drag = s; setFrom(s, lx); return true; }
        if (lx >= 262 && lx < 286 && Math.abs(ly - ROWY(1) - 10) < 10) { VOL.bgmMute = VOL.bgmMute ? 0 : 1; applyVol(); return true; }
        if (lx >= 262 && lx < 286 && Math.abs(ly - ROWY(2) - 10) < 10) { VOL.seMute = VOL.seMute ? 0 : 1; applyVol(); return true; }
        if (lx >= 60 && lx < 280 && ly >= ROWY(9) - 14 && ly < ROWY(9) + 16) { var full = ly >= ROWY(9) + 1; try { if (full && !document.fullscreenElement) document.documentElement.requestFullscreen().then(function () { try { screen.orientation.lock('landscape'); } catch (e) { } }).catch(function () { }); else if (!full && document.fullscreenElement) document.exitFullscreen(); } catch (e) { } return true; }
        return false; };
      o.move = function (lx) { if (o.drag) setFrom(o.drag, lx); };
      return o; }
    window.addEventListener('pointermove', function (e) { var o = X.find('sysopt'); if (!o || !o.drag) return; var k = R.dpr / (R.scale * BS.U); o.move(e.clientX * k - o.x); }, true);
    window.addEventListener('pointerup', function () { var o = X.find('sysopt'); if (o) o.drag = null; }, true);
    function closeW(n) { MW.V83WIN.close(n); }
    // ==================== 原著倒下的提示（UIWindow.img/Notice/0：按確定復活，回到附近安全的村莊） ====================
    UI.dead = function () { var I = A5.death; if (!I) return; UI.st.win = 'dead'; var d = { w: 286, h: 146 }; d.x = Math.round((BS.W - d.w) / 2); d.y = Math.round(Math.min(BS.H * 97 / 600, BS.H - 71 - d.h));
      d.btns = [Btn(window.MW_UI4.basic.ok, 124, 115, function () { d.done(true); })];
      d.done = function () { if (MW.V83WIN.WM.dlg !== d) return; MW.V83WIN.WM.dlg = null; UI.st.win = null; X.act('revive'); };
      d.draw = function (c) { c.save(); c.translate(d.x, d.y); drawAt(c, I, 0, 0); var im = X.im(I); if (im) c.drawImage(im, 268, 26, 6, 66, 72, 26, 202, 66);   /* 原著圖上的英文蓋掉，換成中文 */
        text(c, '按下確定就會復活。', 84, 36, { color: '#fff', bold: true }); text(c, '復活後會被送到附近安全的村莊。', 84, 56, { color: '#fff' });
        d.btns.forEach(function (b) { X.draw(c, b.art.normal, b.x, b.y); }); c.restore(); };
      MW.V83WIN.WM.dlg = d; };
    // 原著：換頻道等於重新進入同一張地圖（怪物、掉落物換成新頻道的）
    MW.CHAN_RELOAD = function () { if (!G.mapId || G.pl.dead) return; var P = G.pl, x = P.x, y = P.y, f = P.face; G.enterMap(G.mapId); setTimeout(function () { P.x = x; P.y = y - 2; P.face = f; P.vx = P.vy = 0; P.seg = null; }, 0); };
    var ch0 = MW.NET.handlers.chan; MW.NET.on('chan', function (n, back) { G.others = {}; MW.CHAN_RELOAD(); try { localStorage.setItem('mw_lastch', String(n)); } catch (e) { } if (ch0) ch0(n, back); });
    X.MAKE.chan = mkChan; X.MAKE.gameopt = mkGame; X.MAKE.sysopt = mkSys;
  }
})();
