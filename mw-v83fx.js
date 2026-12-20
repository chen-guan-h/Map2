// ==========================================================================
// 原著 v83 畫面特效（第 4 階段之一）：右下角獲得訊息、右上角增益圖示、王的血條（MobGage）、聊天泡泡（ChatBalloon）、
//   拿掉自創的橫幅與自創特效（怪物消失的煙、打中的火花、自創增益光圈、自創魔法彈）
//   數字、位置參考 Voyage Client（MIT）從原著量出的值；素材 mw-ms-ui5.js（UI.wz）
// ==========================================================================
(function () {
  var MW = window.MW, A5 = window.MW_UI5; if (!A5) return;
  var FONT = '"PMingLiU","MingLiU","Noto Sans TC",Arial,sans-serif';
  var hook = setInterval(function () { var G = MW.G, R = MW.R, UI = MW.UI; if (!G || !R || !UI || !G.fxAdd || !MW.V83BAR || !MW.V83BAR.S || !MW.V83WIN || !MW.V83WIN.api) return; clearInterval(hook); start(G, R, UI); }, 60);
  // 有原著 MobGage 的王（Mob.wz info/hpTagColor、hpTagBgcolor）
  var TAG = { 6130101: [1, 5], 6300005: [1, 5], 8130100: [1, 5] };
  function start(G, R, UI) {
    var BS = MW.V83BAR.S, X = MW.V83WIN.api, drawAt = X.drawAt;
    // ---------- 右下角獲得訊息：5 秒後 1 秒淡出，最多 7 行，每行 16 ----------
    var GAINS = [], LIFE = 5, FADE = 1;
    G.gain = function (t, col) { GAINS.push({ t: t, col: col || '#fff', at: performance.now() }); if (GAINS.length > 7) GAINS.shift(); };
    // 自創的大字橫幅不用了（原著升級、轉職只有特效）
    UI.banner = function () { };
    // ---------- 自創特效拿掉：怪物消失的煙、打中的火花（原著普通攻擊沒有）、自創增益光圈、自創魔法彈 ----------
    var BAN = { poof: 1, hit: 1, buff: 1, bolt: 1 };
    var fa = G.fxAdd; G.fxAdd = function () { var r = fa.apply(this, arguments); if (G.fx && G.fx.length) G.fx = G.fx.filter(function (f) { return !BAN[f.k]; }); return r; };
    // ---------- 聊天泡泡（UI.wz ChatBalloon.img/0：九宮格＋箭頭；字 12px 黑色、每行 14、寬 89 換行、置中） ----------
    var BL = A5.balloon, meas = document.createElement('canvas').getContext('2d');
    function lines(t, max) { meas.font = '12px ' + FONT; var out = [], line = ''; String(t).split('').forEach(function (ch) { if (line && meas.measureText(line + ch).width > max) { out.push(line); line = ''; } line += ch; }); if (line) out.push(line); return out; }
    MW.V83FX = {
      gains: function () { return GAINS; },
      gage: function (D) { return !!(D && TAG[D.id]); },
      balloon: function (c, txt, x, y) { if (!BL || !BL.c) return false; var L = lines(txt, 89); meas.font = '12px ' + FONT; var W = Math.max(30, Math.ceil(Math.max.apply(null, L.map(function (l) { return meas.measureText(l).width; }))) - 2), H = L.length * 14;
        var cx = Math.round(x), x0 = cx - Math.round(W / 2), y0 = Math.round(y - 86 - H - 6);
        function p(k, dx, dy, w, h) { var a = BL[k]; if (!a) return; var im = X.im(a); if (im) c.drawImage(im, dx, dy, w == null ? a[3] : w, h == null ? a[4] : h); }
        p('c', x0, y0, W, H); p('n', x0, y0 - BL.n[2], W, null); p('s', x0, y0 + H - BL.s[2], W, null); p('w', x0 - BL.w[1], y0, null, H); p('e', x0 + W - BL.e[1], y0, null, H);
        p('nw', x0 - BL.nw[1], y0 - BL.nw[2]); p('ne', x0 + W - BL.ne[1], y0 - BL.ne[2]); p('sw', x0 - BL.sw[1], y0 + H - BL.sw[2]); p('se', x0 + W - BL.se[1], y0 + H - BL.se[2]);
        p('arrow', cx + 1 - BL.arrow[1], y0 + H - BL.arrow[2]);
        c.save(); c.font = '12px ' + FONT; c.fillStyle = '#000'; c.textAlign = 'center'; c.textBaseline = 'top'; L.forEach(function (l, i) { c.fillText(l, cx, y0 + i * 14 + 1); }); c.restore(); return true; }
    };
    // ---------- 畫在介面層（UI 單位） ----------
    function boss() { var best = null; Object.keys(G.mobs || {}).forEach(function (k) { var m = G.mobs[k], D = MW.MOBS[m.type]; if (!m.dead && D && TAG[D.id] && m.hitT) best = best || { m: m, D: D }; }); return best; }
    function drawGage(c, b) { var Gg = A5.gage; if (!Gg) return; drawAt(c, Gg.backgrnd, 4, 4); var ic = Gg.mob[String(b.D.id)]; if (ic) drawAt(c, ic, 9, 10);
      var x = 42, y = 12, w = Math.round(BS.W) - x - 12, l = Gg.backgrnd2, r = Gg.backgrnd4; drawAt(c, l, x, y); drawAt(c, Gg.backgrnd3, x + l[3], y, w - l[3] - r[3], 20); drawAt(c, r, x + w - r[3], y);
      var tg = TAG[b.D.id], fg = Gg.g[String(tg[0])], bg = Gg.g[String(tg[1])], inner = w - l[3] - r[3], k = Math.max(0, Math.min(1, b.m.hp / b.m.hpMax)), n = Math.round(inner * k);
      drawAt(c, (n > 0 ? fg : bg)['0'], x + 3, y + 4); if (n > 0) drawAt(c, fg['1'], x + l[3], y + 4, n, 12); if (n < inner) drawAt(c, bg['1'], x + l[3] + n, y + 4, inner - n, 12); }
    function drawBuffs(c, top) { var me = G.me, now = G.t, L = (me.buffs || []).filter(function (b) { return b.until > now; }), right = Math.round(BS.W) - 3, n = L.length;
      L.forEach(function (b, i) { var x = right - 32 * (n - i), y = top, S = MW.SKILLS[b.id], ic = X.img(MW.ICON.skill && (MW.ICON.skill(b.id) || MW.ICON.skill(S && S.sid || b.id)));   /* 用技能的 key 找圖示（二轉技能、別人放的增益也有圖示） */ if (!ic) return;
        var left = b.until - now, total = Math.max(0.001, b.dur || (b.dur = left)); c.save(); if (left <= 3) c.globalAlpha = Math.floor(now * 2) % 2 ? 64 / 255 : 210 / 255;
        c.drawImage(ic, x + Math.trunc((32 - ic.width) / 2), y + Math.trunc((32 - ic.height) / 2)); var st = Math.max(0, Math.min(15, Math.floor(left / (total / 16)))); if (A5.cool) drawAt(c, A5.cool[String(st)], x, y); c.restore(); }); }
    function drawGains(c) { if (!GAINS.length) return; var now = performance.now(); GAINS = GAINS.filter(function (g) { return now - g.at < (LIFE + FADE) * 1000; });
      var qb = BS.quick && MW.V83BAR.quickBox ? MW.V83BAR.quickBox() : null, base = (qb ? qb.y : BS.y) - 34, xr = Math.round(BS.W) - 8;
      c.save(); c.font = '12px ' + FONT; c.textAlign = 'right'; c.textBaseline = 'top';
      GAINS.forEach(function (g, i) { var age = (now - g.at) / 1000, k = GAINS.length - 1 - i, y = base - k * 16; c.globalAlpha = age < LIFE ? 1 : Math.max(0, 1 - (age - LIFE) / FADE);
        c.fillStyle = 'rgba(0,0,0,0.85)'; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { c.fillText(g.t, xr + d[0], y + d[1]); }); c.fillStyle = g.col; c.fillText(g.t, xr, y); }); c.restore(); }
    // 畫在小地圖之前（R.draw 一路包下來，最後包的最先畫完；這裡要在視窗之下、遊戲畫面之上）
    var d0 = R.draw; R.draw = function () { d0.apply(this, arguments); try { if (!G.map || !G.me || document.getElementById('login')) return; var c = R.cx; c.save(); c.setTransform(R.scale * BS.U, 0, 0, R.scale * BS.U, 0, 0); c.imageSmoothingEnabled = false;
      var b = boss(); if (b) drawGage(c, b); drawBuffs(c, b ? 65 : 23); drawGains(c); c.restore(); } catch (e) { console.error(e); } };
  }
})();
