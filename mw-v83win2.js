// ==========================================================================
// 原著 v83 視窗（第 3 階段之二）：小地圖（MiniMap）、換頻道（Channel）、遊戲設定（GameOpt）、系統設定（SysOpt）
//   用 mw-v83win.js 的視窗管理（拖曳、最上層、Esc 關閉、位置記住）；素材 mw-ms-ui5.js（build_ui5.py）
//   位置、大小參考 Voyage Client（MIT）從原著圖量出的數字
// ==========================================================================
(function () {
  var MW = window.MW, A5 = window.MW_UI5; if (!A5) return;
  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !UI || !MW.V83WIN || !MW.V83WIN.api || !MW.V83BAR || !G.me) return; clearInterval(hook); start(G, R, UI); }, 60);
  // ---------- 音量（系統設定的 BGM／SOUND）：所有聲音播放時乘上音量 ----------
  var VOL = MW.VOL = { bgm: 1, se: 1, bgmMute: 0, seMute: 0 };
  try { var v0 = JSON.parse(localStorage.getItem('mw_vol') || 'null'); if (v0) Object.keys(VOL).forEach(function (k) { if (v0[k] != null) VOL[k] = v0[k]; }); } catch (e) { }
  var LIVE = [];
  function isBgm(a) { return /bgm-[^/]*\.mp3/.test(a.currentSrc || a.src || ''); }
  function factor(a) { return isBgm(a) ? (VOL.bgmMute ? 0 : VOL.bgm) : (VOL.seMute ? 0 : VOL.se); }
  var play0 = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { try { if (this._mwBase == null || Math.abs(this.volume - this._mwSet) > 1e-3) this._mwBase = this.volume; this._mwSet = Math.min(1, this._mwBase * factor(this)); this.volume = this._mwSet; if (this.loop && LIVE.indexOf(this) < 0) LIVE.push(this); } catch (e) { } return play0.apply(this, arguments); };
  function applyVol() { LIVE = LIVE.filter(function (a) { return !a.paused; }); LIVE.forEach(function (a) { if (a._mwBase != null) { a._mwSet = Math.min(1, a._mwBase * factor(a)); a.volume = a._mwSet; } }); try { localStorage.setItem('mw_vol', JSON.stringify(VOL)); } catch (e) { } }

  function start(G, R, UI) {
    var X = MW.V83WIN.api, BS = MW.V83BAR.S, Btn = X.Btn, drawAt = X.drawAt, draw = X.draw, text = X.text, tw = X.tw;
    // ==================== 小地圖：0 大（72 標題列＋街道、地圖名、地圖標誌）、1 小（29 標題列）、2 只剩一條（20） ====================
    var MM = { state: 1, x: 0, y: 0 }; try { var m0 = JSON.parse(localStorage.getItem('mw_mm') || 'null'); if (m0) { MM.state = m0.state; MM.x = m0.x || 0; MM.y = m0.y || 0; } } catch (e) { }
    function mmSave() { try { localStorage.setItem('mw_mm', JSON.stringify(MM)); } catch (e) { } }
    // 原著 String.wz Map.img 的街道名（英文版對照台版慣用譯名）
    var SC = { V: '維多利亞島', D: '地下城', H: '隱藏地圖', W: '危險地帶', M: '楓之島', N: '鯨魚號', K: '墮落城市地鐵', R: '彩虹村', m: '迷你地城' }, SD = {"M":"10000 1010000 1010100 1010200 1010300 1010400 1020000 20000 2000000 2000001 30000 30001 40000 50000","R":"1000000 1000001 1000003","V":"100000000 100000001 100000100 100000101 100000102 100000103 100000104 100000105 100000200 100000201 100000202 100000203 100000204 100010000 100020000 100030000 100040000 100040001 100040002 100040003 100040004 100040100 100040102 100040103 100050000 101000000 101000001 101000002 101000003 101000004 101000300 101010000 101010100 101010101 101010102 101010103 101020000 101020001 101020002 101020003 101020004 101020005 101020006 101020007 101020008 101020009 101020010 101030000 101030100 101030101 101030102 101030103 101030104 101030105 101030106 101030107 101030108 101030109 101030110 101030111 101030112 101030200 101030300 101030400 101030401 101030402 101030403 101030404 101030405 101030406 101040000 102000000 102000001 102000002 102000003 102000004 102010000 102020000 102020100 102020200 102020300 102030000 102040000 102050000 103000000 103000001 103000002 103000003 103000004 103000005 103000006 103000008 103000100 103010000 103020000 103020100 103020200 103030000 103030100 103030200 104000000 104000001 104000002 104000003 104000004 104000100 104000200 104000300 104000400 104010000 104020000 104030000 104040000 104040001 104040002 106010102 106010103 106010104 106010105 106010106 120000000 120010000","H":"100000002 100000003 100000004 100000005 100000006 100010100 100030001 100040101 100040104 100040105 100040106 100040110 101000200 101030001 101040001 101040002 101040003 102040001 103000800 103000801 103000802 103000803 103000804 103000805 103010001 104010001 104010002 104030001 106000001 106000002 106010101 107000001 107000301 107000401 107000402 107000403 108000100 108000200 108000300 108000400 108000501 108000502","K":"103000101 103000102 103000103 103000104 103000105 103000200 103000201 103000202","D":"105030000 105040000 105040100 105040200 105040201 105040300 105040301 105040302 105040303 105040304 105040305 105040306 105040400 105050000 105050100 105050200 105050300 105050400 105060000 105060100 105070000 105070001 105070002 105070100 105070200 105070300 105070400 105080000 105090000 105090100 105090200 105090300 105090301 105090310 105090311 105090312 105090400 105090500 105090600 105090700 105090800 105090900 107000500 107000501","W":"106000000 106000100 106000101 106000110 106000120 106000130 106000140 106000200 106000300 106010000 106010100 107000000 107000100 107000200 107000300 107000400","N":"120000100 120000101 120000102 120000103 120000104 120000105 120000200 120000201 120000202 120000300 120000301","m":"105050101"}, SM = {};
    Object.keys(SD).forEach(function (c) { SD[c].split(' ').forEach(function (id) { SM[id] = SC[c]; }); });
    function street(id) { return SM[id] || (+id < 2000000 ? '楓之島' : ''); }
    function info() { var D = MW.MSMAP && MW.MSMAP.data && MW.MSMAP.data[G.mapId]; return (D && D.info) || {}; }
    function mini() { var M = G.map, U = window.MW_UI_ART; if (!M || !U) return null; var I = M.ms ? U.mini[M.ms] : U.mini['_' + G.mapId]; if (!I) return null; var im = X.img(I.img); return im ? { I: I, im: im } : null; }
    var mm = { name: 'mini', w: 120, h: 20, btns: [], nodrag: 0 };
    mm.btns.push(Btn(A5.mini.min, 0, 6, function () { if (mm.ok) { MM.state = Math.min(2, MM.state + 1); mmSave(); } }, null, function () { return mm.ok && mm.shown !== 2; }));
    mm.btns.push(Btn(A5.mini.max, 0, 6, function () { if (mm.ok) { MM.state = Math.max(0, MM.state - 1); mmSave(); } }, null, function () { return mm.ok && mm.shown !== 0; }));
    mm.btns.push(Btn(A5.mini.map, 0, 6, function () { X.notice('世界地圖還沒有做。'); }));
    mm.layout = function (c) { var v = mini(), inf = info(); mm.ok = !!v && !+inf.hideMinimap; var st = mm.ok ? MM.state : 2; mm.shown = st; mm.v = v;
      var vw = v ? (v.I.w > 279 ? 210 : v.I.w) : 0, vh = v ? (v.I.h > 149 ? 112 : v.I.h) : 0, nm = (G.map && G.map.n) || '', stn = street(G.mapId), mk = inf.mapMark && A5.mark[inf.mapMark] ? 40 : 0;
      c.font = 'bold 12px ' + X.FONT; var sw = c.measureText(stn).width; c.font = '12px ' + X.FONT; var nw = c.measureText(nm).width;
      if (st === 0) { mm.w = Math.max(120, Math.max(sw + 5 + mk, nw + 5 + mk, vw) + 12); mm.h = vh + 87; mm.top = 72; }
      else if (st === 1) { mm.w = Math.max(vw + 12, 120); mm.h = vh + 43; mm.top = 29; }
      else { mm.w = Math.ceil(nw) + 5 + 80 + Math.ceil(sw) + 5; mm.h = 20; mm.top = 0; }
      mm.w = Math.round(mm.w); mm.vw = vw; mm.vh = vh; mm.left = Math.floor((mm.w - vw) / 2); mm.mk = mk; mm.nm = nm; mm.stn = stn;
      var bar = st === 2; mm.btns[0].x = mm.w - (bar ? 71 : 69); mm.btns[1].x = mm.w - (bar ? 58 : 56); mm.btns[2].x = mm.w - (bar ? 44 : 42); mm.btns.forEach(function (b) { b.y = bar ? 4 : 6; });
      mm.x = Math.max(0, Math.min(BS.W - mm.w, MM.x)); mm.y = Math.max(0, Math.min(BS.H - mm.h, MM.y)); };
    function nine(c, P, w, h, top, bot) { drawAt(c, P.nw, 0, 0); drawAt(c, P.n, 6, 0, w - 12, top); drawAt(c, P.ne, w - 6, 0); drawAt(c, P.w, 0, top, 6, h - top - bot); drawAt(c, P.e, w - 6, top, 6, h - top - bot);
      drawAt(c, P.c, 6, top, w - 12, h - top - bot); drawAt(c, P.sw, 0, h - bot); drawAt(c, P.s, 6, h - bot, w - 12, bot); drawAt(c, P.se, w - 6, h - bot); }
    function tag(c, s, x, y, bold) { c.font = (bold ? 'bold ' : '') + '12px ' + X.FONT; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = '#000'; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { c.fillText(s, x + d[0], y + d[1]); }); c.fillStyle = '#fff'; c.fillText(s, x, y); }
    mm.paint = function (c) { var st = mm.shown, w = mm.w, h = mm.h;
      if (st === 2) { drawAt(c, A5.mini.Min.w, 0, 0); drawAt(c, A5.mini.Min.c, 8, 0, w - 12, 20); drawAt(c, A5.mini.Min.e, w - 4, 0); tag(c, mm.nm, 8, 4); tag(c, mm.stn, w - 5 - tw(c, mm.stn, { bold: true }), 4, true); return; }
      var P = st === 0 ? A5.mini.MaxMap : A5.mini.MinMap; nine(c, P, w, h, st === 0 ? 72 : 29, st === 0 ? 15 : 14); drawAt(c, A5.mini.title, 7, 9);
      if (st === 0) { var mk = info().mapMark; if (mm.mk) drawAt(c, A5.mark[mk], 7, 23); tag(c, mm.stn, 7 + mm.mk + 4, 31, true); tag(c, mm.nm, 7 + mm.mk + 4, 48); }
      var v = mm.v; if (!v) return; var I = v.I, x0 = mm.left, y0 = mm.top + 7, P2 = G.pl;
      // 視野：太大的小地圖只顯示 210×112，以自己為中心、到邊就停
      var sx = Math.max(0, Math.min(I.w - mm.vw, Math.round(P2.x * I.sx - mm.vw / 2))), sy = Math.max(0, Math.min(I.h - mm.vh, Math.round(P2.y * I.sy - mm.vh / 2)));
      c.drawImage(v.im, sx * v.im.width / I.w, sy * v.im.height / I.h, mm.vw * v.im.width / I.w, mm.vh * v.im.height / I.h, x0, y0, mm.vw, mm.vh);
      c.save(); c.beginPath(); c.rect(x0, y0, mm.vw, mm.vh); c.clip();
      function mark(a, wx, wy) { var px = x0 + Math.round(wx * I.sx) - sx, py = y0 + Math.round(wy * I.sy) - sy; if (a) drawAt(c, a, px - (a[3] >> 1), py - a[4]); }
      (G.map.portals || []).forEach(function (p) { if (!p.hid) mark(A5.mm.portal, p.x, p.y); });
      (G.map.npcs || []).forEach(function (n) { mark(A5.mm.npc, n[1], n[2]); });
      var Q = MW.QUEST && MW.QUEST.party, mem = Q ? Q.mem.map(function (m) { return m[0]; }) : [];
      Object.keys(G.others || {}).forEach(function (k) { var o = G.others[k]; if (o.m === G.mapId && o.x != null) mark(mem.indexOf(k) >= 0 ? A5.mm.party : A5.mm.another, o.x, o.y); });
      mark(A5.mm.user, P2.x, P2.y); c.restore(); };
    // 小地圖按鍵（原著 M）：大 → 一條 → 小 → 大
    window.addEventListener('keydown', function (e) { if (e.code !== 'KeyM' || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return; if (mm.ok) { MM.state = (MM.state + 2) % 3; mmSave(); } });
    // 畫：在視窗之前（視窗可以蓋在小地圖上）
    var d0 = R.draw; R.draw = function () { d0.apply(this, arguments); try { if (!G.map || !G.me || document.getElementById('login')) return; var c = R.cx; c.save(); c.setTransform(R.scale * BS.U, 0, 0, R.scale * BS.U, 0, 0); c.imageSmoothingEnabled = false;
      mm.layout(c); c.translate(mm.x, mm.y); mm.paint(c); mm.btns.forEach(function (b) { if (b.vis && !b.vis()) return; var dis = b.en && !b.en(); X.draw(c, b.art[dis ? 'disabled' : mmPress === b ? 'pressed' : 'normal'] || b.art.normal, b.x, b.y); }); c.restore(); } catch (err) { console.error(err); } };
    MW.V83MINI = { box: function () { return { x: mm.x, y: mm.y, w: mm.w, h: mm.h }; } };
    // 小地圖的點擊：按鈕；其他地方拖曳移動
    var mmPress = null, mmDrag = null;
    function toUI(e) { var k = R.dpr / (R.scale * BS.U); return { x: e.clientX * k, y: e.clientY * k }; }
    function inMM(p) { return p.x >= mm.x && p.x < mm.x + mm.w && p.y >= mm.y && p.y < mm.y + mm.h; }
    function mmBtn(p) { for (var i = 0; i < mm.btns.length; i++) { var b = mm.btns[i], n = b.art.normal; if (p.x - mm.x >= b.x && p.x - mm.x < b.x + n[3] && p.y - mm.y >= b.y && p.y - mm.y < b.y + n[4]) return b; } return null; }
    window.addEventListener('pointerdown', function (e) { if (e.target !== R.cv || document.getElementById('login')) return; var p = toUI(e); if (!inMM(p) || MW.V83WIN.hit(e)) return; e.stopImmediatePropagation(); e.preventDefault();
      var b = mmBtn(p); if (b) { if (!b.en || b.en()) mmPress = b; return; } mmDrag = { dx: p.x - mm.x, dy: p.y - mm.y }; }, true);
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
      function go() { var n = o.pick + 1; closeW('chan'); if (n === (MW.NET.ch || 1)) return; MW.NET.ch = n; try { if (MW.NET.join && MW.NET.room) MW.NET.join(n); } catch (e) { console.warn(e); } G.others = {}; G.sys('換到頻道 ' + n, 'exp'); try { if (MW.LOGIN && MW.LOGIN.acc) localStorage.setItem('mw_lastch', String(n)); } catch (e) { } }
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
    X.MAKE.chan = mkChan; X.MAKE.gameopt = mkGame; X.MAKE.sysopt = mkSys;
  }
})();
