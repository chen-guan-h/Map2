// ==========================================================================
// 原著購物商城（v83 UI.wz CashShop.img，800×600 全畫面）——第 1 階段：商城本體與點數
//   版面、分頁、子分類、商品格、頁碼、BEST、商城保管箱、背包、預覽角色照原著（位置參考 Voyage Client（MIT）從原著量出的值）
//   商品照原著 Etc.wz Commodity.img（在賣的 2010 項），名稱暫用英文（原著英文版 String.wz）
//   點數（購物商城的點數）：完成任務 +10、嫩葉組隊任務（KPQ）+10、其他組隊任務 +20
//   進商城＝離開地圖（別人看不到你、怪物不會打你），出來時重新進入同一張地圖
//   這個檔要放在最後載入：商城畫面蓋在所有畫面上
// ==========================================================================
(function () {
  var MW = window.MW;
  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !R.draw || !G.update || !UI || !MW.V83WIN || !MW.V83WIN.api || !window.MW_UI4) return; clearInterval(hook); start(G, R, UI); }, 80);
  function start(G, R, UI) {
    var X = MW.V83WIN.api, A4 = window.MW_UI4, FONT = 'Arial,"PMingLiU","Noto Sans TC",sans-serif';
    var D = null, IM = {}, S = { open: false };
    var MAIN = 8, WISH = 9, PER = 10, LX = 275, LY = 95, PAGE_Y = 501, BEST_X = 690, BEST_Y = 157, BEST_ROW = 69, SLOT = 35;
    var TAB_HIT = { 1: [57, 69], 2: [107, 119], 3: [157, 169], 4: [209, 220], 5: [260, 272], 6: [311, 323], 7: [362, 374], 8: [3, 3], 9: [451, 451] };
    var DARK = { 5: 1, 6: 1, 7: 1, 9: 1 }, STK = ['new', 'sale', 'hot', 'event'], STK_OFF = { new: 55, sale: 70, hot: 55, event: 63 };
    var LOCK = { x: 21, y: 349, cols: 6, rows: 2, bar: [228, 347, 67] }, INV = { x: 23, y: 481, cols: 4, rows: 3, bar: [160, 480, 102] };
    var PV = { x: 24, y: 40, w: 212, h: 165, ox: 379, oy: 258, ground: -125, left: -372, right: -172 };
    var ITAB = ['equip', 'use', 'setup', 'etc', 'cash'];
    // 遊戲裡還沒有這個系統的道具：照原著列出但不能買（之後評估開放）
    var NOSYS = { 503: 1, 514: 1, 523: 1, 525: 1, 540: 1, 543: 1, 911: 1, 539: 1, 507: 1, 537: 1, 512: 1, 501: 1, 502: 1, 504: 1, 505: 1, 506: 1, 508: 1, 510: 1, 513: 1, 515: 1, 516: 1, 517: 1, 518: 1, 520: 1, 521: 1, 522: 1, 524: 1, 528: 1, 529: 1, 530: 1, 536: 1, 538: 1, 542: 1, 545: 1, 546: 1, 547: 1, 551: 1, 552: 1, 557: 1, 561: 1, 181: 1, 182: 1, 183: 1, 180: 1, 403: 1 };
    function noSys(id) { var k = Math.floor(id / 10000); if (NOSYS[k]) return true; if (Math.floor(id / 100) === 11120 && id !== 1112000) return true; if (Math.floor(id / 100) === 11128 && id % 10 < 3) return true; return false; }
    function im(a) { if (!a || !D) return null; var k = a[0], i = IM[k]; if (!i) { i = IM[k] = new Image(); i.src = D.img[k]; } return i.complete && i.naturalWidth ? i : null; }
    function put(c, a, x, y, w, h) { var i = im(a); if (i) c.drawImage(i, x, y, w == null ? i.width : w, h == null ? i.height : h); return i; }
    function txt(c, s, x, y, o) { o = o || {}; c.font = (o.bold ? 'bold ' : '') + (o.size || 12) + 'px ' + FONT; c.textBaseline = 'top'; c.textAlign = o.align || 'left'; c.fillStyle = o.color || '#000'; c.fillText(String(s), x, y); }
    function tw(c, s, o) { o = o || {}; c.font = (o.bold ? 'bold ' : '') + (o.size || 12) + 'px ' + FONT; return c.measureText(String(s)).width; }
    function clip(c, s, w) { var t = String(s); if (tw(c, t) <= w) return t; while (t && tw(c, t + '..') > w) t = t.slice(0, -1); return t + '..'; }
    function fmt(n) { return Number(n || 0).toLocaleString('en-US'); }
    function unesc(s) { return String(s || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>'); }
    function anim(node) { if (!node) return null; var L = []; for (var i = 0; node[i] || node[String(i)]; i++) L.push(node[i] || node[String(i)]); if (!L.length) return null; var tot = 0; L.forEach(function (f) { tot += f[3] || 100; }); var t = performance.now() % tot, j = 0; while (j < L.length - 1 && t >= (L[j][3] || 100)) t -= L[j++][3] || 100; return L[j]; }
    function btnArt(b) { var B = b.art; if (!B) return null; if (b.en === false) return B.disabled || B.normal; if (S.press === b) return B.pressed || B.normal; if (S.hover === b) return B.mouseOver || B.normal; return B.normal; }
    function frame0(n) { return n && (n['0'] || n); }
    // ---------- 點數 ----------
    function me() { return G.me; }
    function nx() { return (me() && me().nx) || 0; }
    function gainNx(n, why) { var m = me(); if (!m) return; m.nx = (m.nx || 0) + n; G.sys('獲得購物商城點數 ' + n + ' 點（' + why + '）', 'exp'); G.save(); }
    var an0 = G.announce; G.announce = function (t) { var r = an0.apply(this, arguments); try { var s = String(t); if (/^任務完成「/.test(s)) gainNx(100, '完成任務'); else if (/^組隊任務完成/.test(s)) gainNx(/^pq/.test(G.mapId || '') ? 100 : 200, '完成組隊任務'); else if (/^第二次轉職成功/.test(s)) gainNx(1000, '轉職'); else if (/^轉職成功/.test(s)) gainNx(3000, '一轉'); } catch (e) { } return r; };
    // 每天上線獎勵（自訂）：每天第一次上線 100 點；當天在線滿 15 分鐘再 200 點。一天＝本機時間 00:00～23:59（過 24:00 重新計算，沒領的就沒了）
    //   可以領的時候角色頭上出現原著的燈泡（mw-qalert.js），連點兩下燈泡領取
    function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    function daily() { var m = me(); if (!m) return null; var day = today(), D = m.daily; if (!D || D.d !== day) D = m.daily = { d: day, a: 0, s: 0, b: 0 }; return D; }
    MW.DAILY = { list: function () { var D = daily(), L = []; if (!D) return L; if (!D.a) L.push({ k: 'a', n: '每日上線獎勵', nx: 100 }); if (!D.b && D.s >= 900) L.push({ k: 'b', n: '當天上線滿 15 分鐘獎勵', nx: 200 }); return L; },
      claim: function (k) { var D = daily(); if (!D || D[k] || (k === 'b' && D.s < 900)) return false; D[k] = 1; gainNx(k === 'a' ? 100 : 200, k === 'a' ? '每日上線獎勵' : '當天上線滿 15 分鐘'); return true; } };
    var dlyT = Date.now();
    setInterval(function () { var m = me(); if (!m || !G.pl) { dlyT = Date.now(); return; } var now = Date.now(), dt = Math.min(5, Math.max(0, (now - dlyT) / 1000)); dlyT = now; var D = daily(); D.s += dt; }, 1000);
    // ---------- 資料 ----------
    var loading = null;
    function load() { if (D) return Promise.resolve(); if (!loading) loading = new Promise(function (ok) { var s = document.createElement('script'); s.src = 'mw-ms-cs.js?v=59'; s.onload = function () { D = window.MW_CS; build(); ok(); }; s.onerror = function () { loading = null; ok(); }; document.head.appendChild(s); }); return loading; }
    var SUB = {}, GROUPS = {}, BYSN = {};
    function build() {
      D.cat.forEach(function (c) { (SUB[c[0]] = SUB[c[0]] || [])[c[1]] = unesc(c[2]); });
      D.com.forEach(function (r) { var c = { SN: r[0], id: r[1], n: r[2], price: r[3], period: r[4], pri: r[5], g: r[6], on: r[7] }; BYSN[c.SN] = c;
        if (!c.on || c.SN < 10000000 || c.SN >= 80000000) return; var cat = Math.floor(c.SN / 10000000) % 10, sub = Math.floor(c.SN / 100000) % 100; if (!(SUB[cat] && SUB[cat][sub])) return;
        (GROUPS[cat + ':' + sub] = GROUPS[cat + ':' + sub] || []).push(c); });
      Object.keys(GROUPS).forEach(function (k) { GROUPS[k].sort(function (a, b) { return b.pri - a.pri || a.id - b.id; }); });
    }
    function info(id) { return D && D.it[String(id)]; }
    function isPkg(c) { return Math.floor(c.id / 10000) === 910; }
    function contents(c) { return ((D.pkg[String(c.id)]) || []).map(function (sn) { return BYSN[sn]; }).filter(Boolean); }
    function nameOf(c) { if (isPkg(c)) { var L = contents(c), f = L[0] && info(L[0].id); return f ? unesc(f[0]) + (L.length > 1 ? ' + ' + (L.length - 1) + ' more' : '') : 'Package'; } var x = info(c.id); return x ? unesc(x[0]) : String(c.id); }
    function genderOf(c) { if (c.g === 0 || c.g === 1) return c.g; if (c.g !== 2) return -1; var id = isPkg(c) ? (contents(c).filter(function (x) { return x.id < 2000000; })[0] || {}).id : c.id; if (!id || id >= 2000000) return -1; var g = Math.floor(id / 1000) % 10; return g === 0 || g === 1 ? g : -1; }
    function myG() { return me() && me().g === 'f' ? 1 : 0; }
    function rules(c) { var r = { buy: true, gift: false, wish: true }, g = genderOf(c); if (g >= 0 && g !== myG()) r.buy = r.wish = false; if (!c.price) r.wish = false;
      var ids = isPkg(c) ? contents(c).map(function (x) { return x.id; }) : [c.id]; if (ids.some(noSys)) r.buy = false; if (!c.on) r.buy = false; return r; }
    // ---------- 物品放進背包（原著商城道具）：還沒有的道具定義用原著資料補上 ----------
    var EQSLOT = { 100: 'hat', 101: 'face', 102: 'eye', 103: 'ear', 104: 'top', 105: 'top', 106: 'bottom', 107: 'shoes', 108: 'gloves', 109: 'shield', 110: 'cape', 111: 'ring', 170: 'weapon', 180: 'petequip' };
    function invType(id) { var t = Math.floor(id / 1000000); return t === 1 ? 'equip' : t === 2 ? 'use' : t === 3 ? 'setup' : t === 4 ? 'etc' : 'cash'; }
    function keyOf(id) { var p = ['e', 'c', 'o', 'u', 's'], i; for (i = 0; i < p.length; i++) if (MW.ITEMS[p[i] + id]) return p[i] + id; return (id < 2000000 ? 'e' : id < 3000000 ? 'c' : id < 4000000 ? 's' : id < 5000000 ? 'o' : 'u') + id; }
    function ensureItem(id) { var k = keyOf(id); if (MW.ITEMS[k]) return k; var x = info(id); if (!x) return null; var t = invType(id);
      MW.ITEMS[k] = { n: unesc(x[0]), d: unesc(x[1]), type: t, price: 0, cash: 1, o: id, art: IXof(id) ? String(id) : undefined, slot: t === 'equip' ? (EQSLOT[Math.floor(id / 10000)] || 'cash') : undefined, req: { lv: 0 }, s: {}, upg: 0 };
      if (x[2] && MW.ICON && MW.ICON.c) { var cv = document.createElement('canvas'); cv.width = cv.height = 32; var i2 = new Image(); i2.onload = function () { cv.getContext('2d').drawImage(i2, -x[2][1], 32 - x[2][2]); }; i2.src = D.img[x[2][0]]; MW.ICON.c[k] = cv; }
      return k; }
    function IXof(id) { var I = window.MW_MS && MW_MS.idx; return I && I[String(id)]; }
    // ---------- 穿商城裝備（原著：商城裝備穿在同一格的上面，外觀蓋過一般裝備，能力照一般裝備；裝備欄那格先顯示商城裝備） ----------
    function ceq() { var m = me(); return (m.ceq = m.ceq || {}); }
    function wearCash(it) { var Dd = MW.ITEMS[it.id], id = Dd && (Dd.o || +String(it.id).slice(1)), x = IXof(id), m = me();
      if (!x) { G.sys('這件商城裝備暫時還不能穿。'); return; }
      if ((x[2] === 'm' && m.g === 'f') || (x[2] === 'f' && m.g !== 'f')) { G.sys('性別不符，無法穿戴。'); G.snd && G.snd('fail'); return; }
      var sl = Dd.slot, inv = m.inv.equip, j = inv.indexOf(it); if (j < 0 || !sl) return; var old = ceq()[sl], p = it.pos;
      inv.splice(j, 1); ceq()[sl] = it; delete it.pos; if (old) { old.pos = p; inv.push(old); }
      if (MW.CASH && MW.CASH.need) MW.CASH.need(String(id)); else if (MW.AV && MW.AV.needId) MW.AV.needId(String(id)); G.snd && G.snd('click'); G.save(); }
    function takeOffCash(sl) { var it = ceq()[sl]; if (!it) return false; if (!G.addItem(it)) return true; delete ceq()[sl]; G.snd && G.snd('click'); G.save(); return true; }
    MW.CEQ = { get: function (sl) { var m = me(); return m && m.ceq && m.ceq[sl] || null; }, wear: wearCash, off: takeOffCash };
    // 裝備：背包的「穿上」、裝備欄的「脫下」（mw-ui.js 的按鈕動作）先看是不是商城裝備
    document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('[data-a]'); if (!b || !G.me) return; var a = b.getAttribute('data-a');
      if (a === 'equip') { var sel = UI.st.sel, it = sel && sel.tab === 'equip' && G.me.inv.equip[sel.i], Dd = it && MW.ITEMS[it.id]; if (Dd && Dd.cash) { e.stopImmediatePropagation(); e.preventDefault(); wearCash(it); } }
      else if (a === 'unequip') { var sl = b.getAttribute('data-s'); if (sl && ceq()[sl]) { e.stopImmediatePropagation(); e.preventDefault(); takeOffCash(sl); } } }, true);
    // 外觀：自己的商城裝備蓋過一般裝備（自己畫面與送給別人的外觀都走這裡）
    if (MW.AV && MW.AV.withEquip) { var we = MW.AV.withEquip; MW.AV.withEquip = function (L, eq) { var o = we.apply(this, arguments), m = me();
      if (m && eq === m.eq && m.ceq) Object.keys(m.ceq).forEach(function (sl) { var it = m.ceq[sl], Dd = it && MW.ITEMS[it.id], id = Dd && String(Dd.o || String(it.id).slice(1)), x = id && IXof(id); if (x) o[x[0]] = id; }); return o; }; }
    // 存檔裡已經有的商城道具：讀檔後補上定義（等資料下載完）
    function fixSaved() { var m = me(); if (!m) return; var need = []; Object.keys(m.inv || {}).forEach(function (t) { (m.inv[t] || []).forEach(function (it) { if (it && !MW.ITEMS[it.id] && /^[ecous]\d{7}$/.test(it.id)) need.push(it); }); }); Object.keys(m.ceq || {}).forEach(function (k) { var it = m.ceq[k]; if (it && !MW.ITEMS[it.id]) need.push(it); });
      if (!need.length) return; load().then(function () { need.forEach(function (it) { var k = ensureItem(+it.id.slice(1)); if (k) it.id = k; }); }); }
    setInterval(fixSaved, 3000);
    // ---------- 開關 ----------
    var st = S;
    function locker() { var m = me(); return (m.locker = m.locker || []); }
    function wish() { var m = me(); return (m.wish = m.wish || []); }
    MW.CS_OPEN = function () { if (S.open || !G.me || G.pl.dead) return; S.open = true; S.ready = false; S.tab = 1; S.sub = 0; S.page = 0; S.itab = 5; S.cfirst = 0; S.ifirst = 0; S.csel = null; S.isel = null; S.pvOn = true; S.bd = 0; S.tried = {}; S.dlg = null;
      S.av = { x: -320, vx: 0, right: false, act: 'stand1', t: 0 }; G.inCS = true; var WM = MW.V83WIN && MW.V83WIN.WM; if (WM) { WM.list = []; WM.dlg = null; WM.carry = null; WM.press = null; } if (UI.close) UI.close();   /* 原著：進商城時視窗都關掉 */ var ui = document.getElementById('ui'); if (ui) { S.uiDisp = ui.style.display; ui.style.display = 'none'; } layer.style.display = 'block';
      if (G.snd) G.snd('click'); load().then(function () { S.ready = !!D; }); };
    function closeCS() { if (!S.open) return; S.open = false; G.inCS = false; S.dlg = null; var ui = document.getElementById('ui'); if (ui) ui.style.display = S.uiDisp || ''; layer.style.display = 'none'; G.save(); if (MW.CHAN_RELOAD) MW.CHAN_RELOAD(); }
    if (MW.CASH) MW.CASH.open = MW.CS_OPEN;   // 狀態列的「購物商城」按鈕
    // 商城裡：遊戲停住、不送位置（別人那邊你離開了地圖）
    var up0 = G.update; G.update = function (dt) { if (G.inCS) { G.t += dt; return; } return up0.apply(this, arguments); };
    var NET = MW.NET; if (NET && NET.send) { var ns = NET.send; NET.send = function (k, d) { if (G.inCS && k !== 'pt' && k !== 'ch') return; return ns.apply(this, arguments); }; }
    // ---------- 畫面 ----------
    function view() { var cv = R.cv, k = Math.min(cv.width / 800, cv.height / 600); return { k: k, ox: Math.round((cv.width - 800 * k) / 2), oy: Math.round((cv.height - 600 * k) / 2) }; }
    // 商城畫面要蓋在所有畫面上：之後才包上 R.draw 的模組（小地圖等）也要被蓋住，所以保持在最外層
    var mine = null; function wrapDraw() { var d0 = R.draw; mine = R.draw = function (dt) { if (!S.open) return d0.apply(this, arguments); try { drawCS(dt || 0.016); } catch (e) { console.error(e); } }; }
    wrapDraw(); setInterval(function () { if (R.draw !== mine) wrapDraw(); }, 300);
    function cellAt(i) { return { x: LX + 2 + 206 * (i % 2), y: LY + 2 + 81 * Math.floor(i / 2) }; }
    function list() { if (S.tab === WISH) return wish().map(function (sn) { return BYSN[sn]; }).filter(Boolean); if (S.tab === MAIN) return []; return GROUPS[S.tab + ':' + S.sub] || []; }
    function pages() { return Math.ceil(list().length / PER); }
    function cellItem(i) { return list()[S.page * PER + i] || null; }
    function best() { var L = [], seen = {}, tab = S.tab === WISH || S.tab === MAIN ? 1 : S.tab; Object.keys(GROUPS).forEach(function (k) { if (+k.split(':')[0] !== tab) return; GROUPS[k].forEach(function (c) { if (L.length < 5 && !seen[c.id] && genderOf(c) !== 1 - myG()) { seen[c.id] = 1; L.push(c); } }); }); return L; }
    var BTN = [];
    function B(art, x, y, fn, en) { var b = { art: art, x: x, y: y, fn: fn, en: en !== false }; BTN.push(b); return b; }
    function drawBtn(c, b) { var a = btnArt(b), f = frame0(a); if (f) { var i = put(c, f, b.x, b.y); if (i) { b.w = i.width; b.h = i.height; } } }
    function drawCS(dt) {
      var cv = R.cv, c = R.cx, V = view(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height);
      c.setTransform(V.k, 0, 0, V.k, V.ox, V.oy); c.imageSmoothingEnabled = false; BTN = [];
      if (!S.ready) { txt(c, 'Loading the Cash Shop...', 400, 300, { align: 'center', color: '#fff' }); return; }
      var U = D.ui; put(c, U.Base.backgrnd, 0, 0);
      drawPreview(c, dt); drawTabs(c); drawList(c); drawBest(c); drawLocker(c); drawInv(c);
      [[nx(), 539, '#000'], [0, 553, '#000'], [0, 568, '#ff2020']].forEach(function (v) { txt(c, fmt(v[0]), 474, v[1], { color: v[2], align: 'right' }); });
      var Sx = U.CSStatus; B(Sx.BtCharge, 502, 543, function () { alertBox('完成任務可以得到 10 點，嫩葉組隊任務 10 點，其他組隊任務 20 點。'); }); B(Sx.BtCheck, 543, 543, function () { alertBox('目前點數：' + fmt(nx()) + ' 點'); });
      B(Sx.BtCoupon, 584, 543, null, false); B(Sx.BtExit, 632, 545, function () { confirmBox('確定要離開購物商城嗎？', function (ok) { if (ok) closeCS(); }); });
      B(U.CSItemSearch.BtSearch, 690, 97, null, false);
      var Ch = U.CSChar; B(Ch.BtBuyAvatar, 16, 237, null, false); B(Ch.BtDefaultAvatar, 101, 237, function () { S.tried = {}; }); B(Ch.BtTakeoffAvatar, 187, 237, function () { S.tried = { _off: 1 }; });
      var I = U.CSInventory; [I.BtExEquip, I.BtExConsume, I.BtExInstall, I.BtExEtc, I.BtExTrunk].forEach(function (a, k) { B(a, 176, 453 + 27 * k, null, false); });
      BTN.forEach(function (b) { drawBtn(c, b); });
      if (S.dlg) S.dlg.draw(c);
      if (S.tip && !S.dlg) drawTip(c, S.tip);
    }
    function drawPreview(c, dt) {
      var U = D.ui; put(c, U.Base.Preview[String(S.bd)], PV.x, PV.y);
      var a = S.av, P = G.pl; a.t += dt; var L = (KEY.l ? -1 : 0) + (KEY.r ? 1 : 0); if (L) { a.right = L > 0; a.x = Math.max(PV.left, Math.min(PV.right, a.x + L * 100 * dt)); } var act = L ? 'walk1' : 'stand1'; if (act !== a.act) { a.act = act; a.t = 0; }
      var m = me(), look = MW.AV.withEquip(m.look, m.eq), IX = window.MW_MS && MW_MS.idx;
      if (S.tried._off) { look = Object.assign({}, look); ['cap', 'acc', 'eye', 'ear', 'top', 'bottom', 'shoes', 'glove', 'cape', 'shield', 'wp'].forEach(function (k) { look[k] = ''; }); }
      Object.keys(S.tried).forEach(function (sl) { if (sl !== '_off') { look = Object.assign({}, look); look[sl] = S.tried[sl]; } });
      var x = PV.x + PV.ox + a.x, y = PV.y + PV.oy + PV.ground;
      c.save(); c.beginPath(); c.rect(PV.x, PV.y, PV.w, PV.h); c.clip(); c.translate(Math.round(x), Math.round(y)); c.scale(a.right ? 1 : -1, 1);
      try { MW.DOLL.draw(c, { g: m.g, anim: a.act, t: a.t, look: look, wid: m.eq.weapon ? m.eq.weapon.id : null, blinkT: G.t }); } catch (e) { } c.restore();
      if (S.pvOn) put(c, frame0(U.Base.PreviewOnOff.On), 13, 9); else put(c, frame0(U.Base.PreviewOnOff.Off), 90, 10);
      var T = D.ui.B.Tab4; if (T) { put(c, T[S.bd === 0 ? 'left1' : 'left0'], 141, 11); [151, 188, 225].forEach(function (bx, i) { var on = i === S.bd; put(c, T[on ? 'fill1' : 'fill0'], bx, 11, 25, null); put(c, T[i === 2 ? (on ? 'right1' : 'right0') : 'middle' + (on ? 1 : i + 1 === S.bd ? 2 : 0)], bx + 25, 11); var ic = U.Base.Tab[on ? 'Enable' : 'Disable'][String(i)], ii = im(ic); if (ii) c.drawImage(ii, bx, 11 + 27 - ii.height); }); }
      txt(c, m.name, 225, 268, { align: 'right' }); txt(c, '-', 225, 287, { align: 'right' });
    }
    function drawTabs(c) { var U = D.ui, ti = S.tab === MAIN ? 1 : S.tab === WISH ? 9 : S.tab + 1; put(c, U.CSTab.Tab[String(ti)], 272, 17); S.subHits = [];
      var dark = DARK[S.tab], col = dark ? '#fff' : '#000', hov = dark ? '#000' : '#fff';
      if (S.tab === WISH) { txt(c, 'This is your wish list.', 280, 76, { color: col }); return; }
      var names = SUB[S.tab] || []; if (!names.length) { if (S.tab !== MAIN) txt(c, S.tab === 1 ? 'Recommended Items' : "The item is being prepared. We're sorry for the inconvenience.", 280, 76, { color: col }); return; }
      var x = 280; names.forEach(function (n, i) { if (n === undefined) return; var bold = i === S.sub, w = tw(c, n, { bold: bold }), over = S.mx >= x && S.mx < x + w && S.my >= 76 && S.my < 90; txt(c, n, x, 76, { color: over ? hov : col, bold: bold }); S.subHits.push([i, x, w]); x += w; if (i < names.length - 1) { txt(c, ' |', x, 76, { color: col }); x += tw(c, ' |'); } }); }
    function rawIcon(id) { var x = info(id); return x && x[3]; }
    function drawList(c) {
      var U = D.ui; S.pageHits = []; S.cells = [];
      if (S.tab === MAIN) { put(c, U.PicturePlate[S.sub === 1 ? 'HowToGift' : 'HowTo'], LX + 2, LY + 2); return; }
      var L = list(); if (!L.length) { put(c, U.PicturePlate.NoItem, LX + 2, LY + 83); return; }
      for (var i = 0; i < PER; i++) { var it = cellItem(i); if (!it) continue; var p = cellAt(i), r = rules(it); put(c, U.CSList.Base, p.x, p.y); if (S.sel === i) put(c, U.CSList.ItemIcon, p.x + 4, p.y + 4);
        var ri = rawIcon(isPkg(it) ? it.id : it.id), img = ri && im(ri); if (img) { c.drawImage(img, Math.round(p.x + 7 - ri[1] * 2), Math.round(p.y + 73 - ri[2] * 2), img.width * 2, img.height * 2); }
        txt(c, clip(c, nameOf(it), 112), p.x + 82, p.y + 6);
        var gi = genderOf(it); if (gi >= 0) put(c, U.CSIcon[String(gi)], p.x + 57, p.y + 58);
        if (!it.on) put(c, U.GuideWords['2'], p.x + 79, p.y + 32); else txt(c, fmt(it.price) + ' NX' + (it.n > 1 ? '(' + it.n + ')' : ''), p.x + 78, p.y + 32);
        S.cells.push(B(U.CSList.BtBuy, p.x + 80, p.y + 53, (function (x2) { return function () { buy(x2); }; })(it), r.buy));
        B(U.CSList.BtGift, p.x + 119, p.y + 53, null, false);
        if (S.tab === WISH) B(U.CSList.BtRemove, p.x + 158, p.y + 53, (function (x2) { return function () { var w = wish(), j = w.indexOf(x2.SN); if (j >= 0) w.splice(j, 1); G.save(); }; })(it));
        else B(U.CSList.BtReserve, p.x + 158, p.y + 53, (function (x2) { return function () { var w = wish(); if (w.indexOf(x2.SN) >= 0) { alertBox('已經在願望清單裡了。'); return; } if (w.length >= 10) { alertBox('願望清單最多 10 個。'); return; } w.push(x2.SN); G.save(); alertBox('已加入願望清單。'); }; })(it), r.wish); }
      var n = pages(), grp = Math.floor(S.page / 10), parts = []; if (grp > 0) parts.push(['◀', grp * 10 - 1]); for (var q = grp * 10; q < Math.min(n, grp * 10 + 10); q++) parts.push([String(q + 1), q]); if (n > grp * 10 + 10) parts.push(['▶', grp * 10 + 10]);
      var sep = tw(c, ' |'), tot = parts.reduce(function (a, pp, k) { return a + tw(c, pp[0], { bold: pp[1] === S.page }) + (k < parts.length - 1 ? sep : 0); }, 0), x = Math.round(LX + 4 + 206 - tot / 2);
      parts.forEach(function (pp, k) { var bold = pp[1] === S.page && pp[0] !== '◀' && pp[0] !== '▶', w = tw(c, pp[0], { bold: bold }), over = S.mx >= x && S.mx < x + w && S.my >= PAGE_Y && S.my < PAGE_Y + 14; txt(c, pp[0], x, PAGE_Y, { color: over ? '#000' : '#fff', bold: bold }); S.pageHits.push([pp[1], x, w]); x += w; if (k < parts.length - 1) { txt(c, ' |', x, PAGE_Y, { color: '#fff' }); x += sep; } }); }
    function icon32(c, id, x, y) { var x2 = info(id), a = x2 && x2[2], img = a && im(a); if (img) c.drawImage(img, x - a[1], y + 32 - a[2]); }
    function drawBest(c) { S.bestL = best(); S.bestL.forEach(function (it, i) { var y = BEST_Y + BEST_ROW * i; icon32(c, it.id, BEST_X + 52, y + 2); txt(c, clip(c, nameOf(it), 79), BEST_X + 8, y + 36); txt(c, fmt(it.price) + ' NX', BEST_X + 8, y + 53, { color: '#fff' }); }); }
    function sel(c, x, y, fill) { if (fill) { c.fillStyle = 'rgba(16,48,204,0.25)'; c.fillRect(x, y, 32, 32); } c.strokeStyle = 'rgba(16,48,204,0.67)'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, 30, 30); c.lineWidth = 1; }
    function cnt(c, q, x, y) { if (q > 1) { c.font = '10px ' + FONT; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeText(String(q), x, y); c.fillText(String(q), x, y); c.lineWidth = 1; } }
    function drawLocker(c) { var L = locker(); L.slice(S.cfirst * LOCK.cols, (S.cfirst + LOCK.rows) * LOCK.cols).forEach(function (it, i) { var x = LOCK.x + (i % LOCK.cols) * SLOT, y = LOCK.y + Math.floor(i / LOCK.cols) * SLOT; icon32(c, it.id, x, y); cnt(c, it.q, x, y + 20); if (S.csel === it) sel(c, x, y, false); });
      X.scrollbar(c, A4.basic.vscr, LOCK.bar[0], LOCK.bar[1], LOCK.bar[2], S.cfirst, Math.ceil(L.length / LOCK.cols), LOCK.rows); }
    function drawInv(c) { var T = D.ui.B.Tab5, U = D.ui, y = 454, x = 17; S.itabs = []; if (T) { var left = put(c, T[S.itab === 1 ? 'left1' : 'left0'], x, y); if (left) x += left.width; var w = Math.floor((156 - 6 - 54) / 5);
        for (var i = 0; i < 5; i++) { var on = i + 1 === S.itab, last = i === 4; put(c, T[on ? 'fill1' : 'fill0'], x, y, w, null); put(c, T[last ? (on ? 'right1' : 'right0') : 'middle' + (on ? 1 : i + 2 === S.itab ? 2 : 0)], x + w, y); var lb = U.Base.Tab2[on ? 'Enable' : 'Disable'][String(i)], li = im(lb); if (li) c.drawImage(li, x + Math.trunc((w + 6) / 2) - Math.trunc(li.width / 2), y + 11 - Math.trunc(li.height / 2)); S.itabs.push([x - 6, w + 12, y]); x += w + (last ? 6 : 12); } }
      var inv = me().inv[ITAB[S.itab - 1]] || [], slots = invSlots(inv), first = S.ifirst * INV.cols;
      for (var k = 0; k < INV.cols * INV.rows; k++) { var it = slots[first + k]; if (!it) continue; var xx = INV.x + (k % INV.cols) * SLOT, yy = INV.y + Math.floor(k / INV.cols) * SLOT, Dd = MW.ITEMS[it.id], ic = MW.ICON && MW.ICON.get(it.id); if (ic) c.drawImage(ic, xx, yy); if (S.itab !== 1) cnt(c, it.q, xx, yy + 20); if (!(Dd && Dd.cash)) { c.fillStyle = 'rgba(54,54,54,0.45)'; c.fillRect(xx, yy, 32, 32); } if (S.isel === it) sel(c, xx, yy, true); }
      X.scrollbar(c, A4.basic.vscr, INV.bar[0], INV.bar[1], INV.bar[2], S.ifirst, Math.ceil(96 / INV.cols), INV.rows); }
    function invSlots(inv) { var out = []; inv.forEach(function (it, i) { var p = it.pos != null ? it.pos : i; if (p < 96 && !out[p]) out[p] = it; else out.push(it); }); return out; }
    // ---------- 說明框（滑鼠停在商品上） ----------
    function drawTip(c, t) { var it = t.item; if (!it) return; var L = [nameOf(it)], x = info(it.id); if (x && x[1]) unesc(x[1]).replace(/\\n/g, '\n').split('\n').forEach(function (s) { L.push(s); }); if (it.period) L.push('使用期限：' + it.period + ' 天'); if (noSys(it.id)) L.push('（遊戲裡還沒有這個系統，暫時不能購買）');
      var w = 0; L = L.map(function (s, i) { return clip(c, s, 260); }); L.forEach(function (s) { w = Math.max(w, tw(c, s)); }); var h = L.length * 15 + 8, x0 = Math.min(800 - w - 14, t.x + 12), y0 = Math.min(600 - h - 4, t.y + 12);
      c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(x0, y0, w + 12, h); L.forEach(function (s, i) { txt(c, s, x0 + 6, y0 + 4 + i * 15, { color: i ? '#fff' : '#ffcc00', bold: !i }); }); }
    // ---------- 對話框（原著 CSNotice） ----------
    function wrap(c, s, w) { var out = []; String(s).split('\n').forEach(function (p) { var l = ''; p.split('').forEach(function (ch) { if (l && tw(c, l + ch, { size: 11 }) > w) { out.push(l); l = ''; } l += ch; }); out.push(l); }); return out; }
    function alertBox(msg, cancel, done) { var c = R.cx, L = wrap(c, msg, 236), body = Math.max(30, L.length * 14 + 14), H = 21 + body + 12 + 42, x = Math.round((800 - 266) / 2), y = Math.round((600 - H) / 2), P = D.ui.CSNotice['4'];
      var dl = { x: x, y: y, w: 266, h: H, btns: [], done: function (v) { S.dlg = null; if (done) done(v); } };
      dl.btns.push({ art: D.ui.B.BtOK2, x: x + (cancel ? 150 : 204), y: y + H - 30, fn: function () { dl.done(true); } }); if (cancel) dl.btns.push({ art: D.ui.B.BtCancel2, x: x + 204, y: y + H - 30, fn: function () { dl.done(false); } });
      dl.draw = function (c2) { put(c2, P['0'], x, y); put(c2, P['2'], x, y + 21, 266, body); var e = im(P['4']); if (e) { c2.drawImage(e, 0, 0, 266, 12, x, y + 21 + body, 266, 12); c2.drawImage(e, 0, e.height - 42, 266, 42, x, y + H - 42, 266, 42); }
        var y1 = y + 21 + Math.round((body - L.length * 14) / 2); L.forEach(function (l, i) { txt(c2, l, x + 133, y1 + i * 14, { color: '#fff', size: 11, align: 'center' }); }); dl.btns.forEach(function (b) { drawBtn(c2, b); }); };
      S.dlg = dl; }
    function confirmBox(msg, done) { alertBox(msg, true, done); }
    function buyDialog(it, done) { var n = 1, H = 40 * n + 156, x = Math.round((800 - 286) / 2), y = Math.round((600 - H) / 2), P = D.ui.CSNotice['0'], picked = true;
      var dl = { x: x, y: y, w: 286, h: H, btns: [], done: function (v) { S.dlg = null; done(v); } };
      dl.btns.push({ art: D.ui.B.BtOK2, x: x + 157, y: y + H - 37, fn: function () { if (!picked) { alertBox('請選擇付款方式。'); return; } dl.done(true); } }, { art: D.ui.B.BtCancel2, x: x + 207, y: y + H - 37, fn: function () { dl.done(false); } });
      dl.click = function (lx, ly) { if (lx >= x + 25 && lx < x + 185 && ly >= y + H - 66 && ly < y + H - 51) picked = !picked; };
      dl.draw = function (c) { put(c, P['0'], x, y); put(c, P['1'], x, y + 21); put(c, P['2'], x, y + 21 + 40); put(c, P['3'], x, y + 26 + 40); put(c, P['4'], x, y + H - 111);
        icon32(c, it.id, x + 22, y + 25); txt(c, clip(c, nameOf(it), 200), x + 63, y + 23, { color: '#fff' }); txt(c, fmt(it.price) + ' NX', x + 63, y + 39, { color: '#fff' });
        txt(c, '確定要購買這個道具嗎？', x + 143, y + H - 123, { color: '#fff', align: 'center' });
        var CB = D.ui.B.CheckBox; [[y + H - 95, 2], [y + H - 80, 4], [y + H - 65, 1]].forEach(function (r) { var en = r[1] === 1, on = en && picked, a = CB && (CB[String(en ? (on ? 1 : 0) : 2)] || CB['0']); put(c, a, x + 27, r[0] + 1); });
        dl.btns.forEach(function (b) { drawBtn(c, b); }); };
      S.dlg = dl; }
    // ---------- 購買、保管箱、背包 ----------
    function buy(it) { if (!it) return; if (nx() < it.price) { alertBox('點數不足。'); return; } if (locker().length >= 999) { alertBox('購物商城保管箱已滿。'); return; }
      buyDialog(it, function (ok) { if (!ok) return; var m = me(); if (nx() < it.price) { alertBox('點數不足。'); return; } m.nx -= it.price;
        var L = isPkg(it) ? contents(it) : [it]; L.forEach(function (x) { locker().push({ sn: x.SN, id: x.id, q: x.n || 1, exp: x.period && Math.floor(x.id / 10000) !== 500 ? Date.now() + x.period * 86400000 : 0, t: Date.now() }); });
        G.save(); if (G.snd) G.snd('click'); alertBox('購買完成，道具放在購物商城保管箱。'); }); }
    function takeOut(it) { if (!it) return; var k = ensureItem(it.id); if (!k) return; var obj = G.mkItem ? G.mkItem(k) : { id: k, q: 1 }; if (!obj) obj = { id: k, q: 1 }; obj.q = it.q || 1; if (it.exp) obj.exp = it.exp; obj.sn = it.sn;
      if (!G.addItem(obj)) { alertBox('背包空間不足。'); return; } var L = locker(), j = L.indexOf(it); if (j >= 0) L.splice(j, 1); S.csel = null; S.itab = ITAB.indexOf(MW.ITEMS[k].type) + 1 || 5; G.save(); }
    function putIn(it) { if (!it) return; var Dd = MW.ITEMS[it.id]; if (!Dd || !Dd.cash) return; var inv = me().inv[Dd.type] || [], j = inv.indexOf(it); if (j < 0) return; inv.splice(j, 1); locker().push({ sn: it.sn || 0, id: Dd.o || +String(it.id).slice(1), q: it.q || 1, exp: it.exp || 0, t: Date.now() }); S.isel = null; G.save(); }
    // ---------- 輸入 ----------
    var KEY = {};
    function toCS(e) { var V = view(), d = R.dpr || 1; return { x: (e.clientX * d - V.ox) / V.k, y: (e.clientY * d - V.oy) / V.k }; }
    function inB(b, x, y) { return b.art && x >= b.x && y >= b.y && x < b.x + (b.w || 40) && y < b.y + (b.h || 16); }
    function grid(Gd, x, y) { if (x < Gd.x || y < Gd.y) return -1; var cc = Math.floor((x - Gd.x) / SLOT), rr = Math.floor((y - Gd.y) / SLOT); if (cc >= Gd.cols || rr >= Gd.rows || (x - Gd.x) % SLOT > 31 || (y - Gd.y) % SLOT > 31) return -1; return rr * Gd.cols + cc; }
    var lastClick = { t: 0, k: null };
    function down(x, y) {
      if (S.dlg) { var b0 = S.dlg.btns.filter(function (b) { return inB(b, x, y); })[0]; if (b0) { S.press = b0; return; } if (S.dlg.click) S.dlg.click(x, y); return; }
      var b = BTN.filter(function (q) { return q.en !== false && q.fn && inB(q, x, y); })[0]; if (b) { S.press = b; return; }
      for (var t in TAB_HIT) { var tab = +t, tx = 272 + (tab < S.tab ? TAB_HIT[t][0] : TAB_HIT[t][1]); if (tab !== S.tab && y >= 39 && y < 69 && x >= tx && x < tx + 51) { S.tab = tab; S.sub = 0; S.page = 0; S.sel = null; if (G.snd) G.snd('click'); return; } }
      (S.subHits || []).forEach(function (h) { if (y >= 75 && y < 91 && x >= h[1] && x < h[1] + h[2]) { S.sub = h[0]; S.page = 0; S.sel = null; } });
      (S.pageHits || []).forEach(function (h) { if (y >= PAGE_Y - 1 && y < PAGE_Y + 15 && x >= h[1] && x < h[1] + h[2]) { S.page = h[0]; S.sel = null; } });
      for (var i = 0; i < PER; i++) { var p = cellAt(i), it = cellItem(i); if (it && x >= p.x && x < p.x + 200 && y >= p.y && y < p.y + 80) { S.sel = i; if (x < p.x + 69 && y < p.y + 69) tryOn(it); return; } }
      if (x >= 90 && x < 125 && y >= 10 && y < 31) { S.pvOn = !S.pvOn; return; }
      [151, 188, 225].forEach(function (bx, i) { if (x >= bx - 4 && x < bx + 29 && y >= 11 && y < 39) S.bd = i; });
      var sc = X.scrollHit(x, y, LOCK.bar[0], LOCK.bar[1], LOCK.bar[2], S.cfirst, Math.ceil(locker().length / LOCK.cols), LOCK.rows); if (sc !== null) { S.cfirst = sc; return; }
      var si = X.scrollHit(x, y, INV.bar[0], INV.bar[1], INV.bar[2], S.ifirst, Math.ceil(96 / INV.cols), INV.rows); if (si !== null) { S.ifirst = si; return; }
      var ci = grid(LOCK, x, y); if (ci >= 0) { var itc = locker()[S.cfirst * LOCK.cols + ci] || null; S.csel = itc; dbl('c' + ci, function () { takeOut(itc); }); return; }
      var ii = grid(INV, x, y); if (ii >= 0) { var inv = invSlots(me().inv[ITAB[S.itab - 1]] || []), iti = inv[S.ifirst * INV.cols + ii] || null; S.isel = iti && MW.ITEMS[iti.id] && MW.ITEMS[iti.id].cash ? iti : null; if (S.isel) dbl('i' + ii, function () { putIn(iti); }); return; }
      (S.itabs || []).forEach(function (r, k) { if (x >= r[0] && x < r[0] + r[1] && y >= r[2] && y < r[2] + 21) { S.itab = k + 1; S.ifirst = 0; S.isel = null; } });
    }
    function dbl(k, fn) { var t = performance.now(); if (lastClick.k === k && t - lastClick.t < 400) { lastClick.k = null; fn(); } else lastClick = { k: k, t: t }; }
    function tryOn(it) { if (!S.pvOn) return; var IX = window.MW_MS && MW_MS.idx, x = IX && IX[String(it.id)]; if (x && MW.AV.SLOT[x[0]]) { delete S.tried._off; S.tried[x[0]] = String(it.id); } }
    function upAt(x, y) { var b = S.press; S.press = null; if (b && inB(b, x, y) && b.fn) { if (G.snd) G.snd('click'); b.fn(); } }
    function move(x, y) { S.mx = x; S.my = y; var L = (S.dlg ? S.dlg.btns : BTN); S.hover = L.filter(function (b) { return inB(b, x, y); })[0] || null; S.tip = null;
      if (!S.dlg) { for (var i = 0; i < PER; i++) { var p = cellAt(i), it = cellItem(i); if (it && x >= p.x && x < p.x + 69 && y >= p.y && y < p.y + 69) S.tip = { item: it, x: x, y: y }; } } }
    // 商城蓋住整個畫面：放一層透明的面板接所有點擊（遊戲畫面上其他模組只接畫布上的點擊，就不會被誤觸）
    var layer = document.createElement('div'); layer.id = 'cslayer'; layer.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:9000;touch-action:none;display:none;background:transparent';
    document.body.appendChild(layer);
    function ev(e) { return S.open && S.ready && e.target === layer; }
    var SW = null;   // 手機：手指上下滑動＝捲動（同滾輪）
    window.addEventListener('pointerdown', function (e) { if (!ev(e)) return; e.stopImmediatePropagation(); e.preventDefault(); var p = toCS(e); SW = e.pointerType !== 'mouse' && !S.dlg ? { x: p.x, y: p.y, ly: p.y, acc: 0, on: false } : null; move(p.x, p.y); down(p.x, p.y); }, true);
    window.addEventListener('pointerup', function (e) { if (!ev(e)) return; e.stopImmediatePropagation(); var p = toCS(e), sw = SW; SW = null; if (sw && sw.on) { S.press = null; return; } upAt(p.x, p.y); }, true);
    window.addEventListener('pointermove', function (e) { if (!ev(e)) return; e.stopImmediatePropagation(); var p = toCS(e);
      if (SW) { if (!SW.on && Math.abs(p.y - SW.y) > 8 && Math.abs(p.y - SW.y) > Math.abs(p.x - SW.x)) { SW.on = true; S.press = null; lastClick.k = null; }
        if (SW.on) { SW.acc += p.y - SW.ly; SW.ly = p.y; var pg = SW.x > LX && SW.x < LX + 412; if (pg && SW.n) return;   /* 商品清單是一頁一頁的：滑一次換一頁 */
          while (SW.acc <= -30) { SW.acc += 30; wheelAt(SW.x, SW.y, 1); SW.n = 1; if (pg) break; } while (SW.acc >= 30) { SW.acc -= 30; wheelAt(SW.x, SW.y, -1); SW.n = 1; if (pg) break; } return; } }
      move(p.x, p.y); }, true);
    window.addEventListener('wheel', function (e) { if (!S.open || !S.ready) return; e.stopImmediatePropagation(); wheelAt(S.mx, S.my, e.deltaY > 0 ? 1 : -1); }, { capture: true, passive: true });
    function wheelAt(x, y, d) { var p = { x: x, y: y }, e = { deltaY: d }; if (grid(LOCK, p.x, p.y) >= 0 || (p.x < 250 && p.y > 330 && p.y < 420)) S.cfirst = Math.max(0, Math.min(Math.max(0, Math.ceil(locker().length / LOCK.cols) - LOCK.rows), S.cfirst + (e.deltaY > 0 ? 1 : -1))); else if (p.x < 250 && p.y >= 420) S.ifirst = Math.max(0, Math.min(24 - INV.rows, S.ifirst + (e.deltaY > 0 ? 1 : -1))); else if (p.x > LX && p.x < LX + 412) { var n = pages(); if (n) S.page = Math.max(0, Math.min(n - 1, S.page + (e.deltaY > 0 ? 1 : -1))); } }
    function keyEv(down) { return function (e) { if (!S.open) return; e.stopImmediatePropagation(); var k = e.key; if (k === 'ArrowLeft') KEY.l = down; else if (k === 'ArrowRight') KEY.r = down; else if (down && k === 'Escape') { if (S.dlg) S.dlg.done(false); else confirmBox('確定要離開購物商城嗎？', function (ok) { if (ok) closeCS(); }); } else if (down && k === 'Enter' && S.dlg) { var b = S.dlg.btns[0]; if (b) b.fn(); } }; }
    window.addEventListener('keydown', keyEv(true), true); window.addEventListener('keyup', keyEv(false), true);
    MW.V83CS = { open: MW.CS_OPEN, close: closeCS, st: S, data: function () { return D; }, groups: function () { return GROUPS; }, buy: buy, takeOut: takeOut, putIn: putIn, gain: gainNx, rules: rules };
  }
})();
