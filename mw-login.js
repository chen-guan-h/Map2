// ==========================================================================
// 原著 v83 登入流程（UI.wz Login.img＋MapLogin.img 場景）：標題（帳號、密碼）→ 選世界、頻道 → 選角色 → 選種族 → 創角
//   畫面 800×600（原著大小）等比例放進螢幕；換步驟時鏡頭往下捲（原著 MapLogin 場景一步 600 像素）
//   帳號：存在本機（第一次登入自動建立；密碼雜湊後存本機，登入時檢查）；角色每個帳號 3 格（原著預設）
//   世界：一個；頻道 1～20＝連線房間；種族：本遊戲只有冒險家（騎士團、狂狼勇士不能選）；創角不擲骰子（使用者要求）
//   位置、大小：參考 Voyage Client（MIT，v83 網頁客戶端）從原著圖量出的數字
//   素材：mw-ms-login.js（build_login_ui.py）、mw-map-login.js（build_login.py）
// ==========================================================================
(function () {
  var MW = window.MW; var W = 800, H = 600, VIEW_X = 372, VIEW_Y = 308, SLOTS = 3;
  var STEP = { title: 0, world: -600, char: -1200, race: -1800, create: -3000 }, STEP_NO = { title: 0, world: 1, char: 2, race: 3, create: 4 };
  var FONT = '"PMingLiU","MingLiU","Noto Sans TC","Microsoft JhengHei",Arial,sans-serif';
  var L, IM = {};
  function im(a) { if (!a) return null; var i = IM[a[0]]; if (!i) { i = IM[a[0]] = new Image(); i.src = a[0]; } return i.complete && i.naturalWidth ? i : null; }
  function draw(c, a, x, y, alpha) { var i = im(a); if (!i) return; if (alpha != null) c.globalAlpha = alpha; c.drawImage(i, Math.round(x - a[1]), Math.round(y - a[2])); if (alpha != null) c.globalAlpha = 1; }
  function text(c, s, x, y, o) { o = o || {}; c.font = (o.bold ? 'bold ' : '') + (o.size || 12) + 'px ' + FONT; c.textBaseline = 'top'; c.textAlign = o.align || 'left'; c.fillStyle = o.color || '#000'; c.fillText(String(s), x, y); }
  function tw(c, s) { c.font = '12px ' + FONT; return c.measureText(String(s)).width; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function snd(k) { var S = MW.SND, u = S && S.ui && S.ui[k]; if (u && S.play) S.play(u, 0.6); }
  // ---------- 動畫、按鈕 ----------
  function Anim(fr, x, y, loop) { var o = { fr: fr || [], x: x, y: y, loop: loop !== false, t: 0, done: false };
    o.update = function (ms) { if (o.done) return; o.t += ms; var tot = 0; o.fr.forEach(function (f) { tot += f[5] || 100; }); if (!o.loop && o.t >= tot) { o.t = tot - 1; o.done = true; } };
    o.frame = function () { var tot = 0; o.fr.forEach(function (f) { tot += f[5] || 100; }); var t = o.loop ? o.t % Math.max(1, tot) : Math.min(o.t, tot - 1); for (var i = 0; i < o.fr.length; i++) { if (t < (o.fr[i][5] || 100)) return o.fr[i]; t -= o.fr[i][5] || 100; } return o.fr[o.fr.length - 1]; };
    o.draw = function (c, a) { var f = o.frame(); if (f) draw(c, f, o.x, o.y, a); }; o.reset = function () { o.t = 0; o.done = false; }; return o; }
  function Btn(art, x, y, fn) { var b = { art: art || {}, x: x, y: y, fn: fn, en: true, vis: true, t: 0 };
    b.n = function () { var a = b.art.normal; return Array.isArray(a) && Array.isArray(a[0]) ? a[Math.floor(b.t / (a[0][5] || 100)) % a.length] : a; };
    b.rect = function () { var a = b.n(); return a ? { x: b.x - a[1], y: b.y - a[2], w: a[3], h: a[4] } : { x: b.x, y: b.y, w: 0, h: 0 }; };
    b.hit = function (p) { var r = b.rect(); return b.vis && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h; };
    b.draw = function (c) { if (!b.vis) return; var st = !b.en ? 'disabled' : b.down && b.hover ? 'pressed' : b.hover ? 'mouseOver' : 'normal', a = st === 'normal' ? b.n() : b.art[st] || b.n(); if (a) draw(c, a, b.x, b.y); };
    return b; }
  // ---------- 帳號、角色（本機） ----------
  var ACC = 'mw_accounts';
  function accounts() { try { return JSON.parse(ls(ACC) || '{}') || {}; } catch (e) { return {}; } }
  function saveAcc(A) { ls(ACC, JSON.stringify(A)); }
  function hash(s) { if (window.crypto && crypto.subtle && window.TextEncoder) return crypto.subtle.digest('SHA-256', new TextEncoder().encode('mw|' + s)).then(function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); });
    var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Promise.resolve('s' + h); }
  function charLoad(k) { try { var s = JSON.parse(ls(k) || 'null'); return s && s.name ? s : null; } catch (e) { return null; } }

  MW.LOGIN = { run: run };
  // 手機短暫關掉再打開（瀏覽器把分頁重新載入）：30 分鐘內直接回到遊戲，不用重登
  var RES = 'mw_resume', RES_MS = 30 * 60 * 1000;
  function keepResume() { if (!MW.LOGIN.key) return; try { localStorage.setItem(RES, JSON.stringify({ k: MW.LOGIN.key, acc: MW.LOGIN.acc, ch: MW.NET.ch, t: Date.now() })); } catch (e) { } }
  function bindSave(k) { MW.G.save = function () { if (!MW.G.me) return; try { localStorage.setItem(k, JSON.stringify(MW.G.me)); MW.G.savedAt = Date.now(); } catch (e) { MW.G.saveErr = 1; } keepResume(); }; }   // 存到這個帳號的這個角色
  document.addEventListener('visibilitychange', function () { if (document.hidden && MW.LOGIN.key && MW.G.me) MW.G.save(); });
  window.addEventListener('pagehide', function () { if (MW.LOGIN.key && MW.G.me) MW.G.save(); });
  // ---------- 進遊戲前的下載畫面（原著 Login.img/Notice/Loading）：特效、地圖、怪物、技能、音樂下載好才進遊戲 ----------
  //   最多等 30 秒，超過就先進遊戲，剩下的在背景繼續下載
  function LoadBox(done, cancel) { var A = window.MW_LOADING, P = MW.PRELOAD, t0 = performance.now(), max = 0, zeroAt = 0, ended = false, x = Math.round((W - 282) / 2), y = Math.round((H - 144) / 2);
    var d = { t: 0, buttons: [] }; if (cancel) d.buttons.push(Btn(A && A.cancel, x + 109, y + 113, function () { if (ended) return; ended = true; cancel(); }));
    d.enter = function () { }; d.esc = function () { if (d.buttons[0]) d.buttons[0].fn(); };
    d.tick = function () { if (ended) return 1; var left = P && P.left ? P.left() : 0, now = performance.now(); max = Math.max(max, left); if (left) zeroAt = 0; else if (!zeroAt) zeroAt = now;
      if ((zeroAt && now - zeroAt > 300 && now - t0 > 600) || now - t0 > 30000) { ended = true; setTimeout(done, 0); } return max ? (max - left) / max : 1; };
    d.draw = function (c) { var p = d.tick(); if (!A) return; draw(c, A.bg, x, y); var b = A.bar[Math.max(0, Math.min(A.bar.length - 1, Math.round(p * (A.bar.length - 1))))]; if (b) draw(c, b, x + 131, y + 98); d.buttons.forEach(function (bt) { bt.draw(c); }); };
    return d; }
  function loadScreen(done) {   // 30 分鐘內重開：沒有登入畫面，用黑底顯示
    if (!window.MW_LOADING || !MW.PRELOAD) { done(); return; }
    var root = document.createElement('div'); root.style.cssText = 'position:fixed;inset:0;background:#000;z-index:50'; var cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;image-rendering:pixelated'; root.appendChild(cv); document.body.appendChild(root);
    function fit() { var vw = window.innerWidth, vh = window.innerHeight, K = Math.min(vw / W, vh / H); cv.D = K * (window.devicePixelRatio || 1); cv.width = Math.round(W * cv.D); cv.height = Math.round(H * cv.D); cv.style.left = Math.round((vw - W * K) / 2) + 'px'; cv.style.top = Math.round((vh - H * K) / 2) + 'px'; cv.style.width = W * K + 'px'; cv.style.height = H * K + 'px'; }
    fit(); window.addEventListener('resize', fit); var c = cv.getContext('2d'), fin = false;
    var d = LoadBox(function () { fin = true; window.removeEventListener('resize', fit); root.remove(); done(); });
    (function loop() { if (fin) return; c.setTransform(cv.D || 1, 0, 0, cv.D || 1, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); d.draw(c); requestAnimationFrame(loop); })(); }
  function resume(opt) { var r = null; try { r = JSON.parse(localStorage.getItem(RES) || 'null'); } catch (e) { } if (!r || !r.k || Date.now() - (r.t || 0) > RES_MS) return false;
    var me = charLoad(r.k); if (!me) return false; MW.LOGIN.key = r.k; MW.LOGIN.acc = r.acc; MW.NET.ch = r.ch || 1; bindSave(r.k);
    var s = document.createElement('script'); s.src = 'mw-ms-snd.js?v=30'; document.head.appendChild(s); var tt = document.getElementById('title'); if (tt) tt.style.display = 'none';
    if (MW.PRELOAD) { MW.PRELOAD.common(); MW.PRELOAD.forChar(me); } loadScreen(function () { opt.start(me); }); return true; }
  function run(opt) {
    if (resume(opt)) return;
    L = window.MW_LOGIN; var MS = MW.MSMAP;
    var s = document.createElement('script'); s.src = 'mw-ms-snd.js?v=30'; document.head.appendChild(s);   // 介面音效
    var sc = document.createElement('script'); sc.src = 'mw-map-login.js?v=42'; sc.onload = function () { begin(opt); if (MW.PRELOAD) MW.PRELOAD.common(); }; document.head.appendChild(sc);   // 登入畫面出來後，背景先下載進遊戲要用的資料
  }
  function begin(opt) {
    var D = MW.MSMAP.data.login, G = MW.G, t0 = performance.now();
    var tt = document.getElementById('title'); if (tt) tt.style.display = 'none';
    var root = document.createElement('div'); root.id = 'login'; root.style.cssText = 'position:fixed;inset:0;background:#000;z-index:50;overflow:hidden;touch-action:none';
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;image-rendering:pixelated'; root.appendChild(cv); document.body.appendChild(root);
    // 手機：登入畫面第一次點畫面就切成橫向全螢幕（瀏覽器規定要使用者點擊才能切）
    root.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && !document.fullscreenElement && MW.UI && MW.UI.fullscreen) MW.UI.fullscreen(); }, true);
    var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    var S = { camY: 0, camT: 0, pan: null, step: 0, scr: null, dlg: [], mouse: { x: -1, y: -1 }, fields: [], acc: null, accId: '', ch: 0, clock: 0 };
    // ---------- 版面：800×600 等比例縮放、置中 ----------
    var K = 1, OX = 0, OY = 0;
    function fit() { var vw = window.innerWidth, vh = window.innerHeight; K = Math.min(vw / W, vh / H); OX = Math.round((vw - W * K) / 2); OY = Math.round((vh - H * K) / 2); cv.D = K * (window.devicePixelRatio || 1); cv.width = Math.round(W * cv.D); cv.height = Math.round(H * cv.D);   /* 照手機實際像素畫，字才清楚 */
      cv.style.left = OX + 'px'; cv.style.top = OY + 'px'; cv.style.width = W * K + 'px'; cv.style.height = H * K + 'px'; S.fields.forEach(place); }
    window.addEventListener('resize', fit); fit();
    // ---------- 文字輸入框 ----------
    function field(x, y, w, h, o) { var e = document.createElement('input'); e.type = o.pw ? 'password' : 'text'; e.maxLength = o.max || 12; e.autocomplete = 'off'; e.spellcheck = false;
      e.style.cssText = 'position:absolute;background:transparent;border:none;outline:none;padding:0 2px;color:' + (o.color || '#fff') + ';caret-color:' + (o.color || '#fff') + ';font-family:' + FONT;
      var f = { el: e, x: x, y: y, w: w, h: h }; root.appendChild(e); S.fields.push(f); place(f); return f; }
    function place(f) { f.el.style.left = OX + f.x * K + 'px'; f.el.style.top = OY + f.y * K + 'px'; f.el.style.width = f.w * K + 'px'; f.el.style.height = f.h * K + 'px'; f.el.style.fontSize = Math.max(12, 12 * K) + 'px'; }
    function clearFields() { S.fields.forEach(function (f) { f.el.remove(); }); S.fields = []; }
    // ---------- 場景（原著 MapLogin.img） ----------
    function frame(s, t) { var tot = 0, i; for (i = 0; i < s.length; i++) tot += s[i][3]; if (s.length < 2) return [s[0], 0]; var ms = (t * 1000) % tot; for (i = 0; i < s.length; i++) { if (ms < s[i][3]) return [s[i], ms / s[i][3]]; ms -= s[i][3]; } return [s[0], 0]; }
    var SIM = {}; function simg(k) { var i = SIM[k]; if (!i) { i = SIM[k] = new Image(); i.src = D.img[k]; } return i; }
    function drawS(s, t, x, y, flip) { var fp = frame(s, t), f = fp[0]; if (!f) return; var i = simg(f[0]); if (!i.complete) return; var al = f.length > 4 ? (f[4] + (f[5] - f[4]) * fp[1]) / 255 : 1;
      c.save(); c.globalAlpha *= al; if (flip) { c.translate(x, y); c.scale(-1, 1); c.drawImage(i, -f[1], -f[2]); } else c.drawImage(i, Math.round(x - f[1]), Math.round(y - f[2])); c.restore(); }
    function scene(layerMax, layerMin, front) { var t = S.clock / 1000, cx = W / 2 - VIEW_X, cy = S.camY - VIEW_Y + H / 2, left = cx - W / 2, top = cy - H / 2;
      if (layerMin === 0 && !front) D.bg.forEach(function (b) { if (b.fr) return; back(b, t, cx, cy); });
      if (front) { D.bg.forEach(function (b) { if (b.fr) back(b, t, cx, cy); }); return; }
      D.dr.forEach(function (d) { if (d[6] < layerMin || d[6] > layerMax) return; var x = d[0] + D.off.x - left, y = d[1] + D.off.y - top; if (y + d[5] < 0 || y - d[5] > H) return; drawS(D.seq[d[3]], t, x, y, d[2]); }); }
    function back(b, t, cx, cy) { var T = b.t, rX = [1, 3, 4, 6].indexOf(T) >= 0, rY = [2, 3, 5, 7].indexOf(T) >= 0, sx = b.cx || b.w, sy = b.cy || b.h;
      var x = b.x + W / 2 + cx * b.rx / 100, y = b.y + H / 2 + cy * b.ry / 100;   // rx／ry＝-100 跟著場景捲動，0 固定在畫面上
      if (T === 4 || T === 6) x = b.x + t * b.rx; if (T === 5 || T === 7) y = b.y + t * b.ry;
      var xs = rX ? Math.floor((-x - b.w) / sx) : 0, xe = rX ? Math.ceil((W - x + b.w) / sx) : 0, ys = rY ? Math.floor((-y - b.h) / sy) : 0, ye = rY ? Math.ceil((H - y + b.h) / sy) : 0;
      if (xe - xs > 60 || ye - ys > 60) return; c.save(); c.globalAlpha = (b.a == null ? 255 : b.a) / 255;
      for (var xi = xs; xi <= xe; xi++) for (var yi = ys; yi <= ye; yi++) drawS(D.seq[b.s], t, Math.round(x + xi * sx), Math.round(y + yi * sy), b.f); c.restore(); }
    // ---------- 步驟切換（鏡頭往下捲） ----------
    function setScreen(scr, step, camY) { camY = camY == null ? STEP[step] : camY; var leaving = S.scr; S.scr = scr; S.dlg = []; clearFields();
      if (S.step !== STEP_NO[step] || camY !== S.camT) { S.pan = { from: S.camY, to: camY, t: 0, ms: Math.abs(STEP_NO[step] - S.step) * 300 + 500, leaving: leaving, ly: S.camT }; snd('ScrollUp'); }
      S.step = STEP_NO[step]; S.camT = camY; if (scr.fields) scr.fields(); }
    // 左上：步驟牌子（從左邊滑進來）、目前世界、返回鈕
    function chrome(stepNo, opt) { var o = { t0: performance.now(), step: L['Common/step'][stepNo - 1], world: opt.world, back: opt.back ? Btn(L['Common/BtStart'], 0, 425, opt.back) : null };
      o.draw = function (c) { var k = Math.min(1, (performance.now() - o.t0) / 300); draw(c, o.step, -149 * (1 - k), 33);
        if (o.world) { var k2 = Math.min(1, (performance.now() - o.t0) / 400), x = -149 * (1 - k2); draw(c, L['Common/selectWorld'], x, 96); text(c, 'SCANIA', x + 100, 110, { color: '#D3CCBD', align: 'center', size: 9 }); text(c, 'CH.' + (S.ch + 1), x + 100, 125, { color: '#D3CCBD', align: 'center', size: 9 }); }
        if (o.back) o.back.draw(c); };
      o.buttons = o.back ? [o.back] : []; return o; }
    // ---------- 提示框（原著 Login.img/Notice） ----------
    function notice(msg, yesno, err) { return new Promise(function (res) { var x = 219, y = 170, d = { t: 0, buttons: [] };
      function close(v) { S.dlg.splice(S.dlg.indexOf(d), 1); res(v); }
      if (yesno) d.buttons.push(Btn(L['Notice/BtYes'], x + 116, y + 150, function () { close(true); }), Btn(L['Notice/BtNo'], x + 196, y + 150, function () { close(false); }));
      else d.buttons.push(Btn(L['Notice/BtYes'], x + 196, y + 150, function () { close(true); }));
      d.enter = function () { d.buttons[0].fn(); }; d.esc = function () { close(false); };
      d.draw = function (c) { var k = Math.min(1, d.t / 150); c.save(); c.globalAlpha = k; c.translate(Math.round(20 * (1 - k)), Math.round(-20 * (1 - k)));
        draw(c, L['Notice/backgrnd'][err ? 1 : 0], x, y);
        var lines = []; String(msg).split('\n').forEach(function (p) { var line = ''; p.split('').forEach(function (ch) { if (tw(c, line + ch) > 215 && line) { lines.push(line); line = ch; } else line += ch; }); lines.push(line); });
        var top = y + 21 + Math.round((109 - lines.length * 15) / 2); lines.forEach(function (l, i) { text(c, l, x + 121, top + i * 15, { color: '#5a3200' }); });
        d.buttons.forEach(function (b) { b.draw(c); }); c.restore(); };
      snd('DlgNotice'); S.dlg.push(d); }); }
    // ==================== 標題（帳號、密碼） ====================
    var REM_PW = '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022';
    function title() { var sx = 325, sy = 211, saveId = ls('mw_saveid') !== '0', id, pw, sent = false;
      function submit() { if (sent || S.pan || S.dlg.length) return; var u = id.el.value.trim(), p = pw.el.value;
        if (u.length < 4 || u.length > 12) { notice('帳號請輸入 4～12 個字。').then(function () { id.el.focus(); }); return; }
        if (p.length < 4 || p.length > 12) { notice('密碼請輸入 4～12 個字。').then(function () { pw.el.focus(); }); return; }
        var rem = null; try { rem = JSON.parse(ls('mw_rem') || 'null'); } catch (e) { }
        var hp = p === REM_PW && rem && rem.u === u.toLowerCase() ? Promise.resolve(rem.h) : hash(u.toLowerCase() + '|' + p);   // 記住的密碼：直接用存下來的雜湊
        sent = true; hp.then(function (h) { var A = accounts(), key = u.toLowerCase(), a = A[key];
          if (a && a.pw !== h) { sent = false; notice('密碼錯誤。', false, true).then(function () { pw.el.focus(); }); return; }
          var isNew = !a; if (!a) { a = A[key] = { id: u, pw: h, chars: [], n: 0 }; }
          // 舊版的單一存檔：第一個登入的帳號接手（原本的角色不會不見）
          if (!ls('mw_legacy_done')) { var old = charLoad('mw_save_v1'); if (old) { var k = 'mw_c_' + key + '_' + (++a.n); ls(k, JSON.stringify(old)); a.chars.push(k); } ls('mw_legacy_done', '1'); }
          saveAcc(A); ls('mw_saveid', saveId ? '1' : '0'); ls('mw_user', saveId ? u : ''); ls('mw_rem', saveId ? JSON.stringify({ u: key, h: h }) : null); S.acc = key; S.accId = u;
          (isNew ? notice('已建立新帳號「' + u + '」。\n帳號、密碼存在這台裝置上。') : Promise.resolve()).then(world); }); }
      var bt = [Btn(L['Title/BtLogin'], sx + 270, sy + 12, submit), Btn(L['Title/BtLoginIDSave'], sx + 91, sy + 93, function () { saveId = !saveId; }),
        Btn(L['Title/BtLoginIDLost'], sx + 184, sy + 93, function () { notice('帳號存在這台裝置上：用過的帳號會自動記住（勾選「記住帳號」）。'); }),
        Btn(L['Title/BtPasswdLost'], sx + 283, sy + 93, function () { notice('密碼只存在這台裝置上，無法找回。'); }),
        Btn(L['Title/BtNew'], sx + 70, sy + 137, function () { notice('第一次用新的帳號、密碼登入，就會自動建立帳號。'); }),
        Btn(L['Title/BtHomePage'], sx + 171, sy + 137, function () { notice('目前沒有官方網站。'); }),
        Btn(L['Title/BtQuit'], sx + 271, sy + 137, function () { notice('直接關掉這個網頁就可以離開遊戲。'); })];
      setScreen({ buttons: bt, ui: 3, enter: submit,
        fields: function () { id = field(sx + 116, sy + 24, 145, 22, {}); pw = field(sx + 116, sy + 53, 145, 22, { pw: 1 }); if (saveId) { id.el.value = ls('mw_user') || ''; var rm = null; try { rm = JSON.parse(ls('mw_rem') || 'null'); } catch (e) { } if (rm && id.el.value && rm.u === id.el.value.toLowerCase()) pw.el.value = REM_PW; }   // 預設記住帳號密碼：下次只要按登入
          [id, pw].forEach(function (f) { f.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); submit(); } }); }); },
        draw: function (c) { bt.forEach(function (b) { b.draw(c); }); draw(c, L['Title/check'][saveId ? 1 : 0], sx + 73, sy + 93); } }, 'title'); }
    // ==================== 選世界、頻道 ====================
    function world() { var tabX = 232, tabY = 96, roll = { x: 158, y: 79 }, win = { x: roll.x + 38, y: roll.y + 141 }, open = false, scroll = null, closing = false, ch = -1, lastClick = 0;
      var sel = Anim(L['WorldSelect/channel/chSelect'], 0, 0, false);
      var tag = Btn(L['WorldSelect/BtWorld/0'], tabX, tabY, function () { if (open) return; open = true; closing = false; scroll = Anim(L['WorldSelect/scroll'][0], roll.x, roll.y, false); snd('RollDown'); tag.en = false; });
      var blanks = []; for (var i = 1; i < 15; i++) blanks.push(Btn(L['WorldSelect/BtWorld/e'], tabX + i * 27, tabY, null));
      blanks.forEach(function (b) { b.en = false; b.art = { normal: b.art.normal, disabled: b.art.normal }; });
      var chs = []; for (var j = 0; j < 20; j++) (function (j) { var b = Btn(L['WorldSelect/channel/' + j], win.x + 35 + (j % 4) * 94, win.y + 57 + Math.floor(j / 4) * 32, function () {
        snd('WorldSelect'); if (ch === j && performance.now() - lastClick < 400) go(); if (ch !== j) sel.reset(); ch = j; lastClick = performance.now(); }); chs.push(b); })(j);
      function go() { if (!ready() || ch < 0) return; S.ch = ch; chars(); }
      function ready() { return open && scroll && scroll.done && !closing; }
      var goBtn = Btn(L['WorldSelect/BtGoworld'], win.x + 315, win.y + 215, go);
      var nav = chrome(1, { back: function () { notice('要回到標題畫面嗎？', true).then(function (v) { if (v) title(); }); } });
      setScreen({ over: nav.draw, enter: go, esc: function () { if (open) { open = false; closing = true; scroll = Anim(L['WorldSelect/scroll'][1], roll.x, roll.y, false); snd('RollUp'); tag.en = true; ch = -1; } },
        get buttons() { return [tag].concat(nav.buttons, ready() ? chs.concat([goBtn]) : []); },
        update: function (ms) { sel.update(ms); goBtn.t += ms; if (scroll && S.camY === S.camT) { scroll.update(ms); if (closing && scroll.done) { scroll = null; closing = false; } } },
        draw: function (c) { blanks.forEach(function (b) { b.draw(c); }); if (scroll) scroll.draw(c); tag.draw(c);
          if (ready()) { draw(c, L['WorldSelect/chBackgrn'], win.x + L['WorldSelect/chBackgrn'][1], win.y + L['WorldSelect/chBackgrn'][2]); draw(c, L['WorldSelect/world/0'], win.x + 12, win.y + 3);
            chs.forEach(function (b) { b.draw(c); var g = im(L['WorldSelect/channel/chgauge']); if (g) c.drawImage(g, 0, 0, 7, 8, b.x + 7, b.y + 17, 7, 8); });
            if (ch >= 0) { sel.x = chs[ch].x + 20; sel.y = chs[ch].y + 7; sel.draw(c); } goBtn.draw(c); }
          } }, 'world'); }
    // ==================== 選角色 ====================
    function chars() { var A = accounts(), a = A[S.acc], list = a.chars.map(function (k) { return { k: k, me: charLoad(k) }; }).filter(function (x) { return x.me; }), sel = -1, last = ls('mw_last_' + S.acc), lastClick = 0;
      list.forEach(function (x, i) { if (x.k === last) sel = i; MW.AV && MW.AV.need(MW.AV.fix(x.me.look, x.me.g)); });
      if (MW.PRELOAD) MW.PRELOAD.forChar(sel >= 0 ? list[sel].me : list[0] && list[0].me);   // 背景先下載這個角色要用的地圖、怪物、技能特效
      var beam = Anim(L['CharSelect/effect'][1], 0, 0, false), spark = Anim(L['CharSelect/effect'][0], 0, 0), panel = null, shadow = Anim(L['CharSelect/character'][0], 0, 0), ghost = Anim(L['CharSelect/character'][1], 0, 0);
      function placeX(i) { return 252 + 125 * i; } var footY = 370;
      function choose(i) { snd('CharSelect'); if (i === sel) return; sel = i; if (MW.PRELOAD && i >= 0 && list[i]) MW.PRELOAD.forChar(list[i].me); beam.reset(); spark.reset(); panel = i >= 0 ? { a: Anim(L['CharSelect/scroll/0'], 0, 0, false), t: 0, rolled: false } : null; refresh(); }
      var bSel = Btn(L['CharSelect/BtSelect'], 576, 149, function () { start(); }), bNew = Btn(L['CharSelect/BtNew'], 576, 185, function () { if (list.length >= SLOTS) { notice('角色已經滿了，無法再建立。'); return; } race(); }),
        bDel = Btn(L['CharSelect/BtDelete'], 576, 234, function () { if (sel < 0) return; var x = list[sel]; notice('確定要刪除「' + x.me.name + '」嗎？\n刪除後無法復原。', true).then(function (v) { if (!v) return;
          var A2 = accounts(); A2[S.acc].chars = A2[S.acc].chars.filter(function (k) { return k !== x.k; }); saveAcc(A2); ls(x.k, null); list.splice(sel, 1); sel = -1; panel = null; refresh(); }); });
      function refresh() { bSel.en = bDel.en = sel >= 0; } refresh(); if (sel >= 0) { panel = { a: Anim(L['CharSelect/scroll/0'], 0, 0, false), t: 0, rolled: false }; }
      function start() { if (sel < 0) return; var x = list[sel]; ls('mw_last_' + S.acc, x.k); snd('GameIn'); enter(x.k, x.me); }
      var nav = chrome(2, { world: 1, back: world });
      setScreen({ over: nav.draw, buttons: [bSel, bNew, bDel].concat(nav.buttons), enter: start, esc: function () { notice('要回到標題畫面嗎？', true).then(function (v) { if (v) title(); }); },
        tap: function (p) { for (var i = 0; i < SLOTS; i++) { if (i >= list.length) continue; var x = placeX(i); if (p.x > x - 30 && p.x < x + 30 && p.y > footY - 80 && p.y < footY + 4) { if (sel === i && performance.now() - lastClick < 400) start(); choose(i); lastClick = performance.now(); return true; } } return false; },
        update: function (ms) { beam.update(ms); spark.update(ms); shadow.update(ms); ghost.update(ms); if (panel && S.camY === S.camT) { if (!panel.rolled) { panel.rolled = true; snd('RollDown'); } panel.a.update(ms); if (panel.a.done) panel.t += ms; } },
        draw: function (c) { [bSel, bNew, bDel].forEach(function (b) { b.draw(c); });
          for (var i = 0; i < SLOTS; i++) { var x = placeX(i);
            if (i >= list.length) { shadow.x = ghost.x = x; shadow.y = ghost.y = footY; shadow.draw(c); ghost.draw(c); continue; }
            var me = list[i].me;
            if (i === sel) { beam.x = 260 + 125 * i; beam.y = 0; beam.draw(c); }
            avatar(c, me, x, footY, i === sel);
            if (i === sel) { spark.x = 260 + 125 * i; spark.y = 0; spark.draw(c); }
            nameTag(c, me.name, x, footY + 2, i === sel); }
          if (panel && sel >= 0) { var px = 152 + 130 * sel, py = 160; panel.a.x = px; panel.a.y = py; if (!panel.a.done) panel.a.draw(c); else charInfo(c, list[sel].me, px, py, Math.min(1, panel.t / 200)); }
          } }, 'char'); }
    function nameTag(c, s, x, y, on) { var n = L['CharSelect/nameTag'][on ? 1 : 0], w0 = tw(c, s), w = w0 < 41 ? 58 : w0 + 18, left = Math.round(x - w / 2), l = im(n[0]), m = im(n[1]), r = im(n[2]);
      if (l && m && r) { c.drawImage(l, left, y); for (var mx = l.width; mx < w - r.width; mx += m.width) c.drawImage(m, left + mx, y); c.drawImage(r, left + w - r.width, y); }
      text(c, s, left + Math.floor((w - w0) / 2) - 1, y + 2, { color: on ? '#fff' : '#999999' }); }
    function charInfo(c, me, x, y, al) { c.save(); c.globalAlpha = al; var bg = L['CharSelect/charInfo']; draw(c, bg, x + bg[1], y + bg[2]);
      var t = function (v, dx, dy) { text(c, v, x + dx, y + dy); }; t((MW.JOBS[me.j2 && MW.JOBS[me.j2] ? me.j2 : me.job] || MW.JOBS.beginner).n, 46, 1); t(me.lv, 46, 19); t(me.fame || 0, 136, 19);
      t(me.str, 46, 37); t(me.int, 136, 37); t(me.dex, 46, 55); t(me.luk, 136, 55); t('沒有排名資料', 36, 99); c.restore(); }
    function avatar(c, me, x, y, walk) { if (!MW.DOLL || !MW.AV) return; var lk = MW.AV.withEquip(MW.AV.fix(me.look, me.g), me.eq);
      c.save(); c.translate(x, y); c.scale(-1, 1); try { MW.DOLL.draw(c, { g: me.g, anim: walk ? 'walk' : 'stand', t: S.clock / 1000, look: lk, behind: 1, blinkT: (S.clock / 1000) % 4.3 }); } catch (e) { } c.restore(); }
    // ==================== 選種族（本遊戲只有冒險家） ====================
    function race() { var spots = { knight: { x: 104, y: 59 }, normal: { x: 293, y: 59 }, aran: { x: 511, y: 60 } }, lastClick = 0;
      var on = Anim(L['RaceSelect/normal/OnAnimation'], spots.normal.x, spots.normal.y), txt = L['RaceSelect/normal/text'];
      var bk = Btn(L['RaceSelect/knight/BtKnight'], spots.knight.x, spots.knight.y, null), ba = Btn(L['RaceSelect/aran/BtAran'], spots.aran.x, spots.aran.y, null); bk.en = ba.en = false;
      bk.art = { normal: bk.art.normal, disabled: bk.art.normal }; ba.art = { normal: ba.art.normal, disabled: ba.art.normal };
      var bn = Btn(L['RaceSelect/normal/BtNormal'], spots.normal.x, spots.normal.y, function () { snd('RaceSelect'); if (performance.now() - lastClick < 400) create(); lastClick = performance.now(); });
      var go = Btn(L['RaceSelect/BtSelect'], 566, 416, function () { create(); }), nav = chrome(3, { world: 1, back: chars });
      setScreen({ over: nav.draw, buttons: [bn, go].concat(nav.buttons), enter: create, esc: chars, update: function (ms) { on.update(ms); },
        draw: function (c) { var tg = L['RaceSelect/textGL']; if (tg) draw(c, Array.isArray(tg[0]) ? tg[0] : tg, 408, 51);
          c.save(); c.globalAlpha = 0.45; bk.draw(c); ba.draw(c); c.restore(); bn.draw(c); on.draw(c); if (txt) draw(c, Array.isArray(txt[0]) ? txt[0] : txt, 118, 291); go.draw(c); } }, 'race'); }
    // ==================== 創角（原著 Etc.wz MakeCharInfo 的選項；不擲骰子） ====================
    var MCI = { m: [[20000, 20001, 20002], [30030, 30020, 30000], [0, 7, 3, 2], [0, 1, 2, 3], [1040002, 1040006, 1040010], [1060002, 1060006], [1072001, 1072005, 1072037, 1072038], [1302000, 1322005, 1312004]],
      f: [[21000, 21001, 21002], [31000, 31040, 31050], [0, 7, 3, 2], [0, 1, 2, 3], [1041002, 1041006, 1041010, 1041011], [1061002, 1061008], [1072001, 1072005, 1072037, 1072038], [1302000, 1322005, 1312004]] };
    var HCOL = { 0: '黑色', 7: '褐色', 3: '金色', 2: '橘色' }, SKIN = { 0: '淺色', 1: '晒黑', 2: '黝黑', 3: '白皙' };
    function create() { if (MW.PRELOAD) MW.PRELOAD.forChar({ job: 'beginner' });   // 新角色：先下載起點地圖
      var B = { x: 481, y: 95 }, name = '', g = 'm', pick = { m: [0, 0, 0, 0, 0, 0, 0, 0], f: [0, 0, 0, 0, 0, 0, 0, 0] };
      ['m', 'f'].forEach(function (k) { MCI[k].forEach(function (l, r) { pick[k][r] = Math.floor(Math.random() * l.length); }); });
      function val(r) { return MCI[g][r][pick[g][r]]; }
      function look() { var L0 = MW.AV.fix(MW.AV.defLook(g), g); L0.face = String(val(0)); L0.hair = String(val(1) + val(2)); L0.skin = val(3); return MW.AV.fix(L0, g); }
      function eq() { var o = {}; [['top', 4], ['bottom', 5], ['shoes', 6], ['weapon', 7]].forEach(function (p) { var id = 'e' + val(p[1]); if (MW.ITEMS[id]) o[p[0]] = MW.G.mkItem(id); }); return o; }
      function optName(r) { if (r === 8) return g === 'f' ? '女' : '男'; var v = val(r); if (r === 2) return HCOL[v] || v; if (r === 3) return SKIN[v] || v;
        if (r >= 4) { var D0 = MW.ITEMS['e' + v]; return D0 ? D0.n : v; } return (MW.AV.itemName && MW.AV.itemName(String(r === 1 ? v + val(2) : v))) || v; }
      var cur = null; function rebuild() { var me = { g: g, look: look(), eq: eq() }; cur = me; MW.AV.need(me.look); }
      rebuild(); var nav;
      function prev(c) { if (cur) avatar(c, cur, 394, 339, false); }
      function nameBoard() { var f; nav = chrome(3, { world: 1, back: race });
        function check() { var n = f.el.value.trim(); if (n.length < 2 || n.length > 12) { notice('角色名稱請輸入 2～12 個字。').then(function () { f.el.focus(); }); return; }
          if (/[<>&"'\s]/.test(n)) { notice('名稱不能有空白或特殊符號。').then(function () { f.el.focus(); }); return; }
          var used = Object.keys(accounts()).some(function (k) { return (accounts()[k].chars || []).some(function (ck) { var x = charLoad(ck); return x && x.name === n; }); }); if (used) { notice('這個名稱已經有人使用了。').then(function () { f.el.focus(); }); return; }
          name = n; setBoard(); }
        var yes = Btn(L['NewChar/BtYes'], B.x + 27, B.y + 178, check), no = Btn(L['NewChar/BtNo'], B.x + 101, B.y + 178, race);
        setScreen({ over: nav.draw, buttons: [yes, no].concat(nav.buttons), enter: check, esc: race,
          fields: function () { f = field(B.x + 36, B.y + 105, 120, 20, { color: '#fff', max: 12 }); f.el.value = name; f.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); check(); } }); setTimeout(function () { f.el.focus(); }, 600); },
          draw: function (c) { draw(c, L['NewChar/charName'], B.x + L['NewChar/charName'][1], B.y + L['NewChar/charName'][2]); yes.draw(c); no.draw(c); prev(c); } }, 'create'); }
      function setBoard() { var rowY = function (i) { return B.y + 106 + i * 18; }, arrows = [];
        for (var r = 0; r < 9; r++) (function (r) { function step(d) { if (r === 8) g = g === 'm' ? 'f' : 'm'; else { var n = MCI[g][r].length; pick[g][r] = (pick[g][r] + d + n) % n; } rebuild(); }
          arrows.push(Btn(L['NewChar/BtLeft'], B.x + 68, rowY(r), function () { step(-1); }), Btn(L['NewChar/BtRight'], B.x + 196, rowY(r), function () { step(1); })); })(r);
        var yes = Btn(L['NewChar/BtYes'], B.x + 37, B.y + 330, function () { var A = accounts(), a = A[S.acc]; if (a.chars.length >= SLOTS) { notice('角色已經滿了，無法再建立。'); return; }
            var me = MW.G.newChar(name, g, null, look()); me.eq = eq(); var k = 'mw_c_' + S.acc + '_' + (++a.n); a.chars.push(k); saveAcc(A); ls(k, JSON.stringify(me)); ls('mw_last_' + S.acc, k); chars(); }),
          no = Btn(L['NewChar/BtNo'], B.x + 111, B.y + 330, nameBoard);
        setScreen({ over: nav.draw, buttons: arrows.concat([yes, no], nav.buttons), enter: function () { yes.fn(); }, esc: nameBoard,
          draw: function (c) { draw(c, L['NewChar/charSet'], B.x + L['NewChar/charSet'][1], B.y + L['NewChar/charSet'][2]);
            for (var r = 0; r < 9; r++) { var lb = L['NewChar/avatarSel'][r]; lb = lb && (Array.isArray(lb[0]) ? lb[0] : lb); if (lb) draw(c, lb, B.x + 11, rowY(r)); text(c, optName(r), B.x + 139, B.y + 107 + r * 18, { align: 'center' }); }
            arrows.concat([yes, no]).forEach(function (b) { b.draw(c); }); prev(c); } }, 'create'); }
      nameBoard(); }
    // ==================== 進遊戲 ====================
    function enter(k, me) { MW.LOGIN.key = k; MW.LOGIN.acc = S.acc; MW.NET.ch = S.ch + 1;
      if (MW.PRELOAD) { MW.PRELOAD.common(); MW.PRELOAD.forChar(me); }
      if (S.loading) return; var d = S.loading = LoadBox(function () { S.dlg.splice(S.dlg.indexOf(d), 1); S.loading = null;
        bindSave(k); keepResume(); stopped = true; window.removeEventListener('resize', fit); root.remove(); opt.start(me); },
        function () { S.dlg.splice(S.dlg.indexOf(d), 1); S.loading = null; MW.LOGIN.key = null; }); S.dlg.push(d); }
    // ---------- 輸入 ----------
    function pos(e) { return { x: (e.clientX - OX) / K, y: (e.clientY - OY) / K }; }
    function top() { return S.dlg[S.dlg.length - 1] || S.scr; }
    function buttons() { return S.pan && !S.dlg.length ? [] : (top() && top().buttons) || []; }
    cv.addEventListener('pointermove', function (e) { S.mouse = pos(e); var any = false, over = null; buttons().forEach(function (b) { b.hover = b.en && b.hit(S.mouse); if (b.hover) over = b; }); if (over && over !== S.over) snd('BtMouseOver'); S.over = over; cv.style.cursor = over ? 'pointer' : 'default'; });
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); S.mouse = pos(e); var hit = false; buttons().forEach(function (b) { b.down = b.en && b.hit(S.mouse); b.hover = b.down; if (b.down) hit = true; });
      if (!hit && !S.pan && !S.dlg.length && S.scr && S.scr.tap) S.scr.tap(S.mouse); });
    window.addEventListener('pointerup', function (e) { if (stopped) return; S.mouse = pos(e); var tg = null; buttons().forEach(function (b) { if (b.down && b.en && b.hit(S.mouse)) tg = b; b.down = false; }); if (tg && tg.fn) { snd('BtMouseClick'); tg.fn(); } if (e.pointerType !== 'mouse') buttons().forEach(function (b) { b.hover = false; }); });
    window.addEventListener('keydown', function (e) { if (stopped) return; var t = top(); if (!t) return; if (e.key === 'Enter' && t.enter && !(document.activeElement && document.activeElement.tagName === 'INPUT')) { e.preventDefault(); t.enter(); } else if (e.key === 'Escape' && t.esc) { e.preventDefault(); t.esc(); } });
    // ---------- 迴圈 ----------
    var stopped = false, lt = performance.now();
    function loop(now) { if (stopped) return; var ms = Math.min(50, now - lt); lt = now; S.clock += ms;
      if (S.pan) { var p = S.pan; p.t += ms; var k = Math.min(1, p.t / p.ms); S.camY = p.from + (p.to - p.from) * (1.5 * k * k * k - 4 * k * k + 3.5 * k); if (k >= 1) { S.camY = S.camT; S.pan = null; } }
      S.dlg.forEach(function (d) { d.t += ms; }); if (S.scr && S.scr.update) S.scr.update(ms); (S.scr && S.scr.buttons || []).forEach(function (b) { b.t += ms; });
      S.fields.forEach(function (f) { f.el.style.visibility = S.pan || S.dlg.length ? 'hidden' : ''; });
      c.setTransform(cv.D || 1, 0, 0, cv.D || 1, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); var ui = (S.scr && S.scr.ui) || 7;
      scene(ui, 0, false);
      if (S.pan && S.pan.leaving && S.pan.leaving.draw) { c.save(); c.translate(0, Math.round(S.pan.ly - S.camY)); S.pan.leaving.draw(c); c.restore(); }
      if (S.scr && S.scr.draw) { c.save(); c.translate(0, Math.round(S.camT - S.camY)); S.scr.draw(c); c.restore(); }
      if (ui < 7) scene(7, ui + 1, false); scene(7, 0, true);
      draw(c, L['Common/frame'], 400, 300); text(c, 'Ver. 0.83', 645, 10, { bold: true, align: 'right', size: 12 });
      if (S.scr && S.scr.over) S.scr.over(c);   // 步驟牌子、目前世界、返回鈕蓋在書框上（原著）
      S.dlg.forEach(function (d) { d.draw(c); });
      requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
    title();
  }
})();
