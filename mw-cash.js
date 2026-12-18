// ==========================================================================
// 原著商城／特殊道具：寵物、寵物裝備、椅子、坐騎、名牌戒指、聊天戒指、勳章、稱號、角色特效、擺攤小幫手、披風特效
//   素材：mw-ms-c0.js（索引與小道具）、mw-ms-cp.js（寵物）、mw-ms-ch*.js（椅子）、mw-ms-cm*.js（坐騎）、mw-ms-ce*.js（披風特效），用到才下載
//   原著圖朝左；畫面朝右時整個翻轉。每格的原點＝腳底，坐騎的 navel 掛點＝騎乘者肚臍位置
// ==========================================================================
(function () {
  var MW = window.MW, S = window.MW_MS, C = MW.CASH = { idx: null, d: {}, ready: false };
  var add0 = window.MW_MS_ADD;
  window.MW_MS_ADD = function (o) { add0(o); if (o.cash) for (var k in o.cash) C.d[k] = o.cash[k]; if (o.cidx) { C.idx = o.cidx; C.ready = true; } };
  var loading = {};
  function bun(b) {
    if (S.bun[b]) return Promise.resolve();
    if (!loading[b]) loading[b] = new Promise(function (r) { var s = document.createElement('script'); s.src = 'mw-ms-' + b + '.js'; s.onload = function () { r(); }; s.onerror = function () { delete loading[b]; r(); }; document.head.appendChild(s); });
    return loading[b];
  }
  C.load = function () { return bun('c0'); };
  C.need = function (id) { if (MW.AV && MW.AV.isFx && MW.AV.isFx(id)) return MW.AV.needId(id); return C.load().then(function () { var x = C.idx && C.idx[id]; return x ? bun(x[3]) : null; }); };
  var IM = {};
  function img(k) { var i = IM[k]; if (!i) { if (!S.img[k]) return null; i = IM[k] = new Image(); i.src = S.img[k]; } return i.complete && i.naturalWidth ? i : null; }
  var asked = {};
  function get(id) { if (!id) return null; var d = C.d[id]; if (!d && !asked[id]) { asked[id] = 1; C.need(id); } return d; }
  // 取第幾格（每格毫秒照原著；loop）
  function frame(seq, t) { var tot = 0, i; for (i = 0; i < seq.length; i++) tot += seq[i][3]; var ms = (t * 1000) % (tot || 1); for (i = 0; i < seq.length; i++) { if (ms < seq[i][3]) return [seq[i], ms / seq[i][3]]; ms -= seq[i][3]; } return [seq[0], 0]; }
  // 畫一格：x,y＝腳底；face 1＝朝右（原著圖朝左，要翻）
  function drawF(c, f, p, x, y, face) {
    var im = img(f[0]); if (!im) return; c.save(); c.translate(x, y); if (face === 1) c.scale(-1, 1); c.imageSmoothingEnabled = false;
    if (f[5]) c.globalAlpha *= (f[5][0] + (f[5][1] - f[5][0]) * p) / 255;
    c.drawImage(im, -f[1], -f[2]); c.restore();
  }
  function drawSeq(c, seq, t, x, y, face) { if (!seq || !seq.length) return null; var fp = frame(seq, t); drawF(c, fp[0], fp[1], x, y, face); return fp[0]; }
  // 選單分類
  C.TABS = [['pet', '寵物'], ['peq', '寵物裝備'], ['chair', '椅子'], ['mount', '坐騎'], ['namering', '名牌戒指'], ['chatring', '聊天戒指'], ['medal', '勳章'], ['title', '稱號'], ['eff', '特效'], ['merch', '擺攤'], ['look', '華麗外觀']];
  // 華麗外觀：特效較誇張的外觀裝備（mw-doll.js 的 AV.FX），從捏角色選單移過來
  function lookSlot(id) { var AV = MW.AV, x = window.MW_MS.idx[id]; if (!x) return null; for (var sl in AV.SLOT) if (AV.SLOT[sl][0] === x[0]) return sl; return null; }
  C.list = function (k) { if (k === 'look') { var g0 = (G().me || {}).g || 'm', IX = window.MW_MS.idx; return (MW.AV && MW.AV.FX || []).filter(function (i) { return IX[i] && (IX[i][2] === 'u' || IX[i][2] === g0); }); } if (!C.idx) return []; var CO = { c: 0, r: 1, a: 2 }; return Object.keys(C.idx).filter(function (i) { return C.idx[i][0] === k; }).sort(function (a, b) { return (CO[C.idx[a][2]] - CO[C.idx[b][2]]) || (a < b ? -1 : 1); }); };
  C.name = function (id) { if (MW.AV && MW.AV.isFx && MW.AV.isFx(id)) return MW.AV.itemName(id); var x = C.idx && C.idx[id]; return x ? x[1] + (x[2] === 'a' ? '（典藏）' : '') : ''; };
  C.fix = function (cs) { cs = cs && typeof cs === 'object' ? cs : {}; var o = {}; ['chair', 'mount', 'namering', 'chatring', 'medal', 'title', 'eff', 'merch', 'peq'].forEach(function (k) { if (typeof cs[k] === 'string' && cs[k].length < 40) o[k] = cs[k]; }); if (cs.ride) o.ride = 1; if (cs.shop) o.shop = 1; return o; };
  // ---------- 寵物（原著寵物：type＝'ms:編號'） ----------
  var PA = { stand: 'stand0', move: 'move', jump: 'jump', sit: 'rest0', hang: 'hang', hungry: 'hungry' };
  C.isPet = function (type) { return typeof type === 'string' && type.indexOf('ms:') === 0; };
  C.drawPet = function (c, type, x, y, face, anim, t, peq) {
    var id = type.slice(3), d = get(id); if (!d) return true;
    var sk = PA[anim] || (anim && d.s[anim] ? anim : 'stand0'), seq = d.s[sk] || (anim === 'hang' && d.s.jump) || d.s.stand0 || d.s.stand1 || d.s[Object.keys(d.s)[0]];
    drawSeq(c, seq, t, x, y + 1, face);
    var e = get(peq); if (e) { var es = e.s[id + '/' + sk] || e.s[id + '/stand0'] || e.s[id + '/stand1']; if (es) drawSeq(c, es, t, x, y + 1, face); }
    return true;
  };
  // ---------- 角色：畫身體之前（椅子、坐騎在後面）；回傳角色要位移多少、用哪個動作 ----------
  var MA = { stand: 'stand1', walk: 'walk1', jump: 'jump', prone: 'prone', sit: 'stand1', alert: 'stand1', hit: 'stand1', climb: 'ladder' };
  C.pre = function (c, o) {
    var cs = o.cs, R = { dx: 0, dy: 0, anim: null }; if (!cs) return R;
    if (cs.mount && cs.ride && o.anim !== 'dead') {
      var m = get(cs.mount); if (!m) return R;
      var ma = o.anim === 'climb' ? (o.rope ? 'rope' : 'ladder') : (MA[o.anim] || 'stand1'), seq = m.s[ma] || m.s.stand1 || m.s[Object.keys(m.s)[0]];
      var f = drawSeq(c, seq, o.t || 0, o.x, o.y + 1, o.face);
      if (o.anim !== 'climb') { var nv = f && f[4] ? f[4] : [0, -Math.round((f ? f[2] : 60) * 0.55)], cn = MW.DOLL.navel(o.look, 'sit', o.g) || [0, -20];
        R.dx = (nv[0] - cn[0]) * (o.face === 1 ? -1 : 1); R.dy = nv[1] - cn[1]; R.anim = /slash|stab|shoot|cast|throw|punch/.test(o.anim) ? o.anim : (m.sa || 'sit'); }
      if (m.ic) R.noCape = 1;
      return R;
    }
    if (cs.chair && o.anim === 'sit') {
      var ch = get(cs.chair); if (!ch) return R;
      var cl = C.idx[cs.chair] && C.idx[cs.chair][2] === 'c', f0 = cl && (ch.s.effect || ch.s[Object.keys(ch.s)[0]] || [])[0], i0 = f0 && img(f0[0]), cy = cl ? (i0 ? f0[2] - i0.naturalHeight : -52) : 0, cdy = 0;   /* 依原著畫面：椅子底部貼齊地面，角色不往上移 */
      Object.keys(ch.s).sort().forEach(function (k) { if (/^effect\d*$/.test(k) || Object.keys(ch.s).length === 1) drawSeq(c, ch.s[k], G().t, o.x, o.y + 1 + cy, o.face); });
      if (cl) R.dy = cdy; else if (ch.bm) { R.dx = ch.bm[0] * (o.face === 1 ? -1 : 1); R.dy = ch.bm[1]; }
      if (ch.sa) R.anim = ch.sa === 'stand1' ? 'stand' : ch.sa;
    }
    return R;
  };
  function G() { return MW.G; }
  // ---------- 角色：畫身體之後（披風特效、角色特效、稱號、擺攤小幫手） ----------
  C.post = function (c, o, R) {
    var cs = o.cs || {}, t = G().t, L = o.look;
    if (L && L.cape) { var cp = get(L.cape); if (cp) Object.keys(cp.s).forEach(function (k) { drawSeq(c, cp.s[k], t, o.x + R.dx, o.y + 1 + R.dy, o.face); }); }
    if (cs.eff) { var e = get(cs.eff); if (e) Object.keys(e.s).forEach(function (k) { drawSeq(c, e.s[k], t, o.x, o.y - 66 + R.dy, o.face); }); }
    if (cs.title) { var ti = get(cs.title); if (ti && ti.sm) { var im = img(ti.sm[0]); if (im) c.drawImage(im, Math.round(o.x - im.width / 2), Math.round(o.y - 92 + R.dy - im.height / 2)); } }
    if (cs.merch && cs.shop) { var mc = get(cs.merch); if (mc) { var sq = mc.s['employee/stand'] || mc.s[Object.keys(mc.s)[0]]; var ef = drawSeq(c, sq, t, o.x - 60 * (o.face || 1), o.y + 1, o.face), sy = o.y - (ef ? ef[2] : 60) - 20;
      c.font = 'bold 11px "Noto Sans TC",sans-serif'; c.textAlign = 'center'; var tx = (o.nm || '玩家') + ' 的商店', w = c.measureText(tx).width + 12; c.fillStyle = 'rgba(255,248,220,.95)'; c.fillRect(o.x - 60 * (o.face || 1) - w / 2, sy, w, 16); c.fillStyle = '#6a3c00'; c.fillText(tx, o.x - 60 * (o.face || 1), sy + 12); } }
  };
  // ---------- 名牌（名牌戒指）、勳章 ----------
  function slice3(c, im, x, y, w, h) { var e = Math.min(8, Math.floor(im.width / 3)); c.drawImage(im, 0, 0, e, im.height, x, y, e, h); c.drawImage(im, e, 0, im.width - 2 * e, im.height, x + e, y, w - 2 * e, h); c.drawImage(im, im.width - e, 0, e, im.height, x + w - e, y, e, h); }
  C.nameTag = function (c, o, txt, x, y, col) {
    var cs = o.cs || {}, done = false;
    var r = get(cs.namering), im = r && r.sm && img(r.sm[0]);
    c.font = 'bold 12px "Noto Sans TC",sans-serif'; c.textAlign = 'center'; var w = c.measureText(txt).width + 14;
    if (im) { var h = Math.max(16, Math.min(22, im.height)); slice3(c, im, Math.round(x - Math.max(w, 24) / 2), y - 1, Math.max(w, 24), h); c.fillStyle = '#222'; c.fillText(txt, x, y + h / 2 + 4); done = true; y += h; }
    var md = get(cs.medal), mi = md && md.sm && img(md.sm[0]);
    if (mi) { if (!done) { c.fillStyle = 'rgba(0,0,0,.62)'; c.fillRect(x - w / 2, y, w, 16); c.fillStyle = col || '#fff'; c.fillText(txt, x, y + 12); done = true; y += 16; } var s = Math.min(1, 120 / mi.width); c.drawImage(mi, Math.round(x - mi.width * s / 2), y + 1, mi.width * s, mi.height * s); }
    return done;
  };
  // ---------- 聊天框（聊天戒指） ----------
  C.bubble = function (c, o, txt, x, y) {
    var r = get((o.cs || {}).chatring), im = r && r.sm && img(r.sm[0]); if (!im) return false;
    c.font = '12px "Noto Sans TC",sans-serif'; var w = Math.max(40, Math.min(190, c.measureText(txt).width + 22)), h = 26, e = Math.min(10, Math.floor(im.width / 3)), eh = Math.min(10, Math.floor(im.height / 3)), X = Math.round(x - w / 2), Y = y;
    var sw = im.width, sh = im.height;
    [[0, 0, e, eh, X, Y, e, eh], [e, 0, sw - 2 * e, eh, X + e, Y, w - 2 * e, eh], [sw - e, 0, e, eh, X + w - e, Y, e, eh],
     [0, eh, e, sh - 2 * eh, X, Y + eh, e, h - 2 * eh], [e, eh, sw - 2 * e, sh - 2 * eh, X + e, Y + eh, w - 2 * e, h - 2 * eh], [sw - e, eh, e, sh - 2 * eh, X + w - e, Y + eh, e, h - 2 * eh],
     [0, sh - eh, e, eh, X, Y + h - eh, e, eh], [e, sh - eh, sw - 2 * e, eh, X + e, Y + h - eh, w - 2 * e, eh], [sw - e, sh - eh, e, eh, X + w - e, Y + h - eh, e, eh]].forEach(function (q) { c.drawImage(im, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]); });
    c.fillStyle = '#222'; c.textAlign = 'center'; c.fillText(txt.slice(0, 22), x, Y + 17); return true;
  };
  // ---------- 視窗 ----------
  var st = { tab: 'pet', i: 0 }, prevRaf = 0;
  function cur(k) { var me = G().me, cs = me.cash || {}; if (k === 'look') { var sl0 = lookSlot(C.list('look')[st.i]); return sl0 && me.look && MW.AV.isFx(me.look[sl0]) ? me.look[sl0] : ''; } return k === 'pet' ? (me.pet && C.isPet(me.pet.type) ? me.pet.type.slice(3) : '') : cs[k] || ''; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
  C.open = function () {
    var host = document.getElementById('winhost'); if (!host) return; MW.UI.st.win = 'cash';
    host.innerHTML = '<div class="win" style="width:min(96vw,560px)"><h3><span>造型道具（原著商城道具）</span><button data-a="close">✕</button></h3><div class="wb" id="cashb">載入中…</div></div>';
    C.load().then(paint);
  };
  function paint() {
    var b = document.getElementById('cashb'); if (!b) return; var me = G().me, L = C.list(st.tab), cv = cur(st.tab), sel = L[st.i] || L[0] || '';
    if (st.i >= L.length) st.i = 0;
    var H = '<div class="tabs">' + C.TABS.map(function (t) { return '<button data-cash="tab" data-t="' + t[0] + '" class="' + (st.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    H += '<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><button class="btn g" data-cash="mv" data-d="-1">◀</button><b style="flex:1;text-align:center">' + esc(C.name(sel)) + '　<small style="opacity:.6">' + (L.indexOf(sel) + 1) + '/' + L.length + '</small></b><button class="btn g" data-cash="mv" data-d="1">▶</button></div>';
    H += '<div style="display:flex;gap:10px;align-items:center"><canvas id="cashpv" width="220" height="150" style="background:radial-gradient(#9fd3ff,#5f9ed8);border-radius:8px;max-width:50%"></canvas><div style="flex:1;font-size:12px;line-height:1.6">' + esc((C.idx[sel] || [])[4] || '') + '<br>目前：' + esc(cv ? C.name(cv) : '無') + '</div></div><div style="margin-top:6px">';
    var acts = { pet: [['use', '帶這隻寵物'], ['back', '換回原本寵物']], peq: [['use', '戴上'], ['off', '拿下']], chair: [['sit', '坐這張椅子'], ['off', '不用椅子']], mount: [['ride', '騎乘'], ['off', '下來']], namering: [['use', '戴上'], ['off', '拿下']], chatring: [['use', '戴上'], ['off', '拿下']], medal: [['use', '戴上'], ['off', '拿下']], title: [['use', '使用'], ['off', '取消']], eff: [['use', '開啟'], ['off', '關閉']], merch: [['shop', '擺攤'], ['off', '收攤']], look: [['wear', '穿上'], ['unwear', '脫下']] }[st.tab];
    H += acts.map(function (a) { return '<button class="btn" data-cash="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div><div class="det" style="margin-top:6px;font-size:11px;opacity:.75">原著英文名稱；名牌與聊天框是用原著的樣本圖拉伸。坐椅子：選好後按「坐這張椅子」，移動就會站起來。</div>';
    b.innerHTML = H; C.need(sel); preview(sel);
  }
  function preview(id) {
    cancelAnimationFrame(prevRaf); var t0 = performance.now();
    (function loop() { var cv = document.getElementById('cashpv'); if (!cv) return; var x = cv.getContext('2d'), t = (performance.now() - t0) / 1000, d = C.d[id]; x.clearRect(0, 0, cv.width, cv.height);
      if (st.tab === 'look' && MW.AV) { var me0 = G().me, L0 = {}, sl1 = lookSlot(id); for (var q0 in me0.look) L0[q0] = me0.look[q0]; if (sl1) L0[sl1] = id; MW.AV.preview(x.canvas, L0, me0.g, t); }
      else if (d) { var k = st.tab, me = G().me;
        if (k === 'pet') drawSeq(x, d.s.move || d.s.stand0, t, 110, 120, 1);
        else if (k === 'peq') { var pid = me.pet && C.isPet(me.pet.type) ? me.pet.type.slice(3) : Object.keys(d.s)[0].split('/')[0], ps = C.d[pid]; if (ps) drawSeq(x, ps.s.stand0, t, 110, 120, 1); else C.need(pid); drawSeq(x, d.s[pid + '/stand0'] || d.s[Object.keys(d.s)[0]], t, 110, 120, 1); }
        else if (k === 'chair' || k === 'merch') Object.keys(d.s).forEach(function (q) { drawSeq(x, d.s[q], t, 110, 115, 1); });
        else if (k === 'mount') { var sq = d.s.stand1 || d.s[Object.keys(d.s)[0]], f = sq && sq[0], sc = f && img(f[0]) ? Math.min(1, 140 / img(f[0]).height, 210 / img(f[0]).width) : 1; x.save(); x.translate(110, 140); x.scale(sc, sc); drawSeq(x, sq, t, 0, 0, 1); x.restore(); }
        else if (k === 'eff') Object.keys(d.s).forEach(function (q) { drawSeq(x, d.s[q], t, 110, 100, 1); });
        else if (k === 'look') {}
        else if (d.sm) { var im = img(d.sm[0]); if (im) { var s = Math.min(2, 200 / im.width); x.drawImage(im, 110 - im.width * s / 2, 75 - im.height * s / 2, im.width * s, im.height * s); } }
      } prevRaf = requestAnimationFrame(loop); })();
  }
  function act(a) {
    var me = G().me, L = C.list(st.tab), id = L[st.i] || L[0]; me.cash = me.cash || {};
    if (a === 'wear' || a === 'unwear') { var sl = lookSlot(id); if (sl && me.look) { me.look[sl] = a === 'wear' ? id : (MW.AV.defLook(me.g)[sl] || ''); MW.AV.need(me.look); } G().save(); paint(); return; }
    if (a === 'off') { delete me.cash[st.tab]; if (st.tab === 'mount') delete me.cash.ride; if (st.tab === 'merch') delete me.cash.shop; }
    else if (st.tab === 'pet') { if (me.pet) { if (!C.isPet(me.pet.type)) me.pet.orig = me.pet.type; me.pet.type = a === 'back' ? (me.pet.orig || 'fox') : 'ms:' + id; } }
    else if (a === 'sit') { me.cash.chair = id; C.need(id); var P = G().pl; if (P.seg && !P.rope && !P.dead) { P.sit = true; P.vx = 0; } MW.UI.close(); }
    else if (a === 'ride') { me.cash.mount = id; me.cash.ride = 1; C.need(id); }
    else if (a === 'shop') { me.cash.merch = id; me.cash.shop = 1; C.need(id); }
    else { me.cash[st.tab] = id; C.need(id); }
    G().save(); paint();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cash]'); if (!t) return; var a = t.getAttribute('data-cash');
    if (a === 'tab') { st.tab = t.getAttribute('data-t'); var L = C.list(st.tab), cv = cur(st.tab); st.i = Math.max(0, L.indexOf(cv)); paint(); }
    else if (a === 'mv') { var n = C.list(st.tab).length; st.i = (st.i + (+t.getAttribute('data-d')) + n) % n; paint(); }
    else act(a);
  });
  // 遊戲的視窗重畫時，造型視窗自己畫
  var hook = setInterval(function () { if (!MW.UI || !MW.UI.render) return; clearInterval(hook); var r0 = MW.UI.render; MW.UI.render = function () { if (MW.UI.st.win === 'cash') { if (!document.getElementById('cashb')) C.open(); return; } return r0.apply(this, arguments); }; }, 200);
  setInterval(function () { C.initUI(); }, 1000);
  // 選單加一個「造型」按鈕（遊戲開始後）
  C.initUI = function () {
    var m = document.getElementById('menu'); if (!m || document.getElementById('mb_cash')) return;
    var b = document.createElement('button'); b.className = 'mb'; b.id = 'mb_cash'; b.textContent = '造型'; b.onclick = function () { if (MW.UI.st.win === 'cash') MW.UI.close(); else C.open(); };
    var set = document.getElementById('mb_set'); m.insertBefore(b, set || null);
  };
})();
