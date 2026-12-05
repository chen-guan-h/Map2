// ==========================================================================
// 原著 v83 攻擊特效（第 4 階段之二）：近戰武器殘影（Character.wz/Afterimage）、飛鏢／箭／子彈的飛行圖（Item.wz bullet）、
//   怪物名牌（被打後 5 秒：Basic.img/ShowLevel 等級字＋名字；比你高 20 級以上紅、低 20 級以上黃、其他白）
//   素材：mw-ms-aft.js（build_after.py，進遊戲後才載入）、mw-ms-ui5.js；數字參考 Voyage Client（MIT）
//   這個檔要放在 mw-v83bar.js 之前載入：畫在遊戲畫面上、介面之下
// ==========================================================================
(function () {
  var MW = window.MW;
  var hook = setInterval(function () { var G = MW.G, R = MW.R; if (!G || !R || !R.draw || !G.fxAdd || !G.me) return; clearInterval(hook); start(G, R); }, 60);
  function start(G, R) {
    var AF = null, IM = {}, LIST = [];
    (function load() { var s = document.createElement('script'); s.src = 'mw-ms-aft.js?v=53'; s.onload = function () { AF = window.MW_AFT; }; document.head.appendChild(s); })();
    function img(k) { var i = IM[k]; if (!i) { i = IM[k] = new Image(); i.src = AF.img[k]; } return i.complete && i.naturalWidth ? i : null; }
    function seqDur(s) { var t = 0; s.forEach(function (f) { t += f[3]; }); return t / 1000; }
    function frameAt(s, t) { var ms = t * 1000; for (var i = 0; i < s.length; i++) { if (ms < s[i][3]) return s[i]; ms -= s[i][3]; } return null; }
    // 誰放的：自己或同地圖的別人（用位置找）
    function who(x, y) { var P = G.pl, fo = G.fxFrom && G.others && G.others[G.fxFrom]; if (fo) return { id: G.fxFrom, wid: fo.w, o: fo };   // 連線收到的：就是送來的那個人 if (Math.abs(x - P.x) < 3 && Math.abs(y - P.y) < 3) return { self: 1, wid: G.me.eq.weapon && G.me.eq.weapon.id, x: P.x, y: P.y };
      var best = null; Object.keys(G.others || {}).forEach(function (k) { var o = G.others[k]; if (o.m === G.mapId && Math.abs((o.x || 0) - x) < 40 && Math.abs((o.y || 0) - y) < 40) best = { id: k, wid: o.w, o: o }; }); return best; }
    function wart(wid) { var D = wid && MW.ITEMS[wid]; return D ? String(D.art || String(wid).slice(1)) : ''; }
    // 殘影等級：武器精通技能的等級 ÷ 2（原著 Afterimage 依精通分 0、1、2…）
    var MAST = { 130: ['1100000', '1200000'], 140: ['1100000', '1200000'], 131: ['1100001'], 141: ['1100001'], 132: ['1200001'], 142: ['1200001'], 133: ['4200000'], 143: ['1300000'], 144: ['1300001'], 145: ['3100000'], 146: ['3200000'], 148: ['5100001'], 149: ['5200000'] };
    function mastLv(wid) { var cat = Math.floor(+wart(wid) / 10000), L = MAST[cat] || [], best = 0, me = G.me;
      Object.keys(me.skills || {}).forEach(function (k) { var S = MW.SKILLS[k]; if (S && L.indexOf(String(S.sid || k)) >= 0) best = Math.max(best, me.skills[k] || 0); }); return Math.floor(best / 2); }
    function actOf(anim) { try { return MW.DOLL && MW.DOLL.actName ? MW.DOLL.actName(anim) : anim; } catch (e) { return anim; } }
    function specs(act) { var B = window.MW_MS && window.MW_MS.base; return B && B.specs && B.specs[act]; }
    // ---------- 接在 fxAdd：近戰 → 殘影；飛鏢／箭／子彈 → 原著飛行圖 ----------
    var MELEE = { slash: 1, slashBig: 1, sweep: 1, fist: 1 }, SHOT = { star: 1, arrow: 1, rock: 1 };
    var fa = G.fxAdd; G.fxAdd = function (k, x, y, f, delay, tx, o) { var r = fa.apply(this, arguments);
      if (AF && (MELEE[k] || SHOT[k])) { var w = who(x, y);
        if (MELEE[k] && w) LIST.push({ kind: 'trail', w: w, t0: G.t + (delay || 0), f: f, x: x, y: y });
        // 原著飛行：從腳底上 28、每像素 1.5ms；一次多支時依技能間隔出手、終點上下每支差 14（mw-game.js procAtk 算好放在 o）
        if (SHOT[k]) { var T = tx != null ? tx : x + f * 400, sy = o && o.sy != null ? o.sy : Math.round(y) - 28, sx = o && o.sx != null ? o.sx : x, ty = o && o.ty != null ? o.ty : sy, n = (o && o.n) || 1, dur = o && o.dur != null ? o.dur : Math.abs(T - sx) * 1.5 / 1000;
          for (var i = 0; i < n; i++) LIST.push({ kind: 'shot', w: w, t0: G.t + (delay || 0) + i * ((o && o.gap) || 0), f: f, sx: sx, sy: sy, tx: T, ty: ty + 7 - 7 * n + 14 * i, dur: dur }); }
        G.fx = G.fx.filter(function (e) { return !(MELEE[e.k] || SHOT[e.k]); }); }   // 自創的弧線、圓點拿掉
      return r; };
    function ammoSeq(w) { var B = AF.bul, wid = w && w.wid, cat = Math.floor(+wart(wid) / 10000);
      var kind = cat === 145 ? 'bow' : cat === 146 ? 'xbow' : cat === 147 ? 'claw' : cat === 149 ? 'gun' : '';
      if (w && !w.self && w.o && w.o.x2 && w.o.x2[1] && B[w.o.x2[1]]) return B[w.o.x2[1]];   // 別的玩家：連線帶來正在用的飛鏢／箭／子彈
      if (w && w.self) { var L = (G.me.inv.use || []).slice().sort(function (a, b) { return (a.pos == null ? 999 : a.pos) - (b.pos == null ? 999 : b.pos); });
        for (var i = 0; i < L.length; i++) { var D = MW.ITEMS[L[i].id]; if (D && D.ammo && B[L[i].id] && (!kind || D.ammo.k === kind || (kind === 'claw' && D.ammo.k === 'star'))) return B[L[i].id]; } }
      return B[{ bow: 'c2060000', xbow: 'c2061000', claw: 'c2070000', gun: 'c2330000' }[kind] || 'c2070000']; }
    function drawSeq(c, s, t, x, y, flip) { var fr = frameAt(s, t); if (!fr) return false; var im = img(fr[0]); if (!im) return true; c.save(); c.translate(Math.round(x), Math.round(y)); if (flip) c.scale(-1, 1); c.drawImage(im, -fr[1], -fr[2]); c.restore(); return true; }
    function world(c) { LIST = LIST.filter(function (e) { var t = G.t - e.t0; if (t < 0) return true;
        if (e.kind === 'trail') {
          if (!e.seq) { var P = G.pl, o = e.w.o, anim = e.w.self ? (P.act && P.act.anim) || P.anim : o && o.a, act = actOf(anim), nm = AF.wa[wart(e.w.wid)], set = nm && AF.aft[nm], lv = e.w.self ? mastLv(e.w.wid) : (o && o.x2 ? +o.x2[0] || 0 : 0);   // 別的玩家：連線帶來的精通等級
            var L = set && (set[String(lv)] || set[String(Math.min(lv, Object.keys(set).length - 1))] || set['0']), A = L && L[act]; if (!A) return false;
            var k = Math.min.apply(null, Object.keys(A).map(Number)), sp = specs(act) || [], st = 0; for (var i = 0; i < k && i < sp.length; i++) st += sp[i];
            e.seq = A[String(k)]; e.t0 += st / 1000 * (e.w.self ? (P.sf || 1) : 1); e.dur = seqDur(e.seq); return true; }
          if (t > e.dur) return false; var X = e.w.self ? G.pl.x : e.w.o ? e.w.o.x : e.x, Y = e.w.self ? G.pl.y : e.w.o ? e.w.o.y : e.y, F = e.w.self ? G.pl.face : e.f;
          drawSeq(c, e.seq, t, X, Y, F === 1); return true; }
        if (e.kind === 'shot') { if (t >= e.dur) return false; if (!e.seq) e.seq = ammoSeq(e.w); if (!e.seq) return false;
          var p = e.dur ? t / e.dur : 1, px = e.sx + (e.tx - e.sx) * p, py = e.sy + (e.ty - e.sy) * p, loop = seqDur(e.seq) || 1; drawSeq(c, e.seq, t % loop, px, py, e.tx > e.sx); return true; }
        return false; });
      mobTags(c); }
    // ---------- 怪物名牌 ----------
    var MC = ['#ffffff', '#ffff20', '#be3c03'], TF = '12px "PMingLiU","MingLiU","Noto Sans TC",Arial,sans-serif';
    function mobTags(c) { var SL = window.MW_UI5 && window.MW_UI5.showlv, me = G.me; if (!SL) return;
      Object.keys(G.mobs || {}).forEach(function (k) { var m = G.mobs[k], D = MW.MOBS[m.type]; if (!D || m.dead || G.t - (m.hitT || -9) > 5 || G.t < (m.hitT || 0) - 1) return;
        if (MW.SYSOPT && MW.SYSOPT.mobInfo === 0) return;
        var lv = D.lv || 0, set = lv >= me.lv + 20 ? 2 : lv <= me.lv - 20 ? 1 : 0, id = +D.id || 0, ser = Math.floor(id / 100000), withLv = !(D.boss || (Math.floor(id / 1000000) === 9 && ser !== 94 && ser !== 96));
        var parts = withLv ? [SL[set].left].concat(String(lv).split('').map(function (d) { return SL[set][d]; }), [SL.br]) : [], ims = parts.map(function (a) { return a && MW.V83WIN && MW.V83WIN.api.im(a); });
        if (ims.some(function (i) { return !i; })) return;
        c.save(); c.font = TF; var nw = Math.ceil(c.measureText(D.n).width), lw = ims.length ? ims.reduce(function (s, i) { return s + i.width; }, 0) + 1 : 0, w = lw + nw + 5, h = 16, x = Math.round(m.x) - Math.floor(w / 2), y = Math.round(m.y) + 2;
        c.fillStyle = 'rgba(0,0,0,0.667)'; c.fillRect(x + lw + 1, y, w - lw - 2, 1); c.fillRect(x + lw, y + 1, w - lw, h - 2); c.fillRect(x + lw + 1, y + h - 1, w - lw - 2, 1);
        var xx = x; ims.forEach(function (i) { c.drawImage(i, xx, y + 2); xx += i.width; }); c.fillStyle = MC[set]; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(D.n, x + lw + 2, y + 13); c.restore(); }); }
    // 自己這一下的殘影從第幾格開始（原著揮擊聲在這一格）；沒有殘影：-1
    function trailFrame(anim) { if (!AF) return -1; var wid = G.me.eq.weapon && G.me.eq.weapon.id, nm = AF.wa[wart(wid)], set = nm && AF.aft[nm], lv = mastLv(wid);
      var L = set && (set[String(lv)] || set['0']), A = L && L[actOf(anim)]; if (!A) return -1; return Math.min.apply(null, Object.keys(A).map(Number)); }
    // 連線送給別人：[武器精通的殘影等級, 正在用的飛鏢／箭／子彈]
    var MC0 = null, MCT = -9;
    function mine() { if (G.t - MCT < 1 && MC0) return MC0; MCT = G.t; MC0 = mine0(); return MC0; }
    function mine0() { var wid = G.me.eq.weapon && G.me.eq.weapon.id, am = null, cat = Math.floor(+wart(wid) / 10000), kind = cat === 145 ? 'bow' : cat === 146 ? 'xbow' : cat === 147 ? 'claw' : cat === 149 ? 'gun' : '';
      if (kind) { var L = (G.me.inv.use || []).slice().sort(function (a, b) { return (a.pos == null ? 999 : a.pos) - (b.pos == null ? 999 : b.pos); });
        for (var i = 0; i < L.length; i++) { var D = MW.ITEMS[L[i].id]; if (D && D.ammo && (D.ammo.k === kind || (kind === 'claw' && D.ammo.k === 'star'))) { am = L[i].id; break; } } }
      return [mastLv(wid), am]; }
    MW.V83FX2 = { list: function () { return LIST; }, trailFrame: trailFrame, mine: mine };
    var d0 = R.draw; R.draw = function () { d0.apply(this, arguments); try { if (!G.map || document.getElementById('login')) return; var c = R.cx; c.save(); c.setTransform(R.scale, 0, 0, R.scale, 0, 0); c.translate(Math.round(-G.cam.x + R.vw / 2), Math.round(-G.cam.y + R.vh / 2)); c.imageSmoothingEnabled = false; world(c); c.restore(); } catch (e) { console.error(e); } };
  }
})();
