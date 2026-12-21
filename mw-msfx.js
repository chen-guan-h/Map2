// ==========================================================================
// 原著技能特效、傷害數字、音樂音效（素材：mw-ms-fx.js、bgm-*.mp3、se-*.wav）
//   技能：施放特效（eff）在角色身上、飛行物（ball）飛向目標、命中特效（hit）在怪物身上、增益的持續特效（aff）
//   原著圖朝左；朝右時翻轉。其他玩家的技能也照原著特效顯示（連線訊息多帶技能編號）
// ==========================================================================
(function () {
  var MW = window.MW, F = window.MW_FX; if (!F) return;
  var X = MW.MSFX = { list: [] }, IM = {};
  function img(k) { var i = IM[k]; if (!i) { i = IM[k] = new Image(); i.src = F.img[k]; } return i.complete && i.naturalWidth ? i : null; }
  function dur(s) { var t = 0; s.forEach(function (f) { t += f[3]; }); return t / 1000; }
  function frameAt(s, t) { var ms = t * 1000; for (var i = 0; i < s.length; i++) { if (ms < s[i][3]) return [s[i], ms / s[i][3]]; ms -= s[i][3]; } return null; }
  function drawS(c, s, t, x, y, face) { var fp = frameAt(s, t); if (!fp) return; var f = fp[0], im = img(f[0]); if (!im) return; c.save(); c.translate(x, y); if (face === 1) c.scale(-1, 1); if (f.length > 4) c.globalAlpha *= (f[4] + (f[5] - f[4]) * fp[1]) / 255; c.drawImage(im, -f[1], -f[2]); c.restore(); }
  function G() { return MW.G; }
  var cur = null;   // 正在施放的技能
  // 加特效：k＝遊戲原本的特效種類；有原著特效就改畫原著的
  function add(sk, k, x, y, f, delay, tx, o) {
    var S = F.fx[sk]; if (!S) return false; var t0 = G().t + (delay || 0);
    if (k === 'hit') { if (S.hit) { X.list.push({ s: S.hit, t0: t0, x: x, y: y + 20, f: f }); return true; } return false; }
    if (k === 'aff') { if (S.aff) { X.list.push({ s: S.aff, t0: t0, x: x, y: y, f: f, follow: 1 }); return true; } return false; }   // 隊員收到增益：只畫 affected（原著）
    if (k === 'buff') { if (S.eff) X.list.push({ s: S.eff, t0: t0, x: x, y: y, f: f, follow: 1 }); if (S.aff) X.list.push({ s: S.aff, t0: t0 + (S.eff ? dur(S.eff) : 0), x: x, y: y, f: f, follow: 1 }); return !!(S.eff || S.aff); }
    var any = false; if (S.eff) { X.list.push({ s: S.eff, t0: t0, x: x, y: y, f: f, follow: 1 }); any = true; }
    // 魔法彈：原著從前方 50、腳底上 28 出發，每像素 1.5ms 飛到怪物身上（mw-game.js procAtk 算好放在 o；出手時間已含在 delay）
    if (S.ball) { var sx = o && o.sx != null ? o.sx : x + f * 50, sy = o && o.sy != null ? o.sy : Math.round(y) - 28, ex = tx != null ? tx : x + f * 300, ey = o && o.ty != null ? o.ty : sy;
      X.list.push({ s: S.ball, t0: o ? t0 : G().t + (delay || 0), eff: !!S.eff, x: sx, y: sy, f: f, tx: ex, ty: ey, dur: o && o.dur != null ? o.dur : Math.floor(Math.hypot(ex - sx, ey - sy) * 1.5) / 1000, ball: 1, loop: 1 }); any = true; }
    return any || !!S.hit;
  }
  // ---------- 掛上遊戲 ----------
  var hook = setInterval(function () {
    var g = G(), N = MW.NET; if (!g || !g.attack || !g.fxAdd || !N || !N.handlers || !N.handlers.fx || !MW.R || !MW.R.draw) return; clearInterval(hook);
    var at = g.attack; g.attack = function (sk) { cur = sk && F.fx[sk] ? sk : null; try { return at.apply(this, arguments); } finally { cur = null; } };
    var us = g.useSkill; g.useSkill = function (sk) { cur = F.fx[sk] ? sk : null; try { return us.apply(this, arguments); } finally { cur = null; } };
    // 飛鏢／箭類技能沒有自己的飛行圖（例如雙飛斬）：照原著飛出身上的飛鏢、箭（mw-v83fx2.js 畫）
    var fa = g.fxAdd; g.fxAdd = function (k, x, y, f, delay, tx, o) { if (cur && add(cur, k, x, y, f, delay, tx, o)) { if ((k === 'star' || k === 'arrow' || k === 'rock') && !F.fx[cur].ball) return fa.apply(this, arguments); return; } return fa.apply(this, arguments); };
    // 攻擊打中的時間往後延（mw-game.js procAtk）：延後時還原這次的技能
    var ci = g.ctxs ? g.ctxs.push({ get: function () { return cur; }, set: function (v) { cur = v; } }) - 1 : -1;
    // 別人的攻擊打中時：那個技能的原著打中特效
    X.add = add;   // 電腦隊員用原著技能特效（mw-bot.js）
    X.hitFx = function (sk, x, y, f) { if (sk && F.fx[sk]) add(sk, 'hit', x, y, f, 0); };
    X.hasBall = function (k) { var sk = k && ci >= 0 ? k.c[ci] : null; return !!(sk && F.fx[sk] && F.fx[sk].ball); };
    var sd = N.send; N.send = function (name, d) { if (name === 'fx' && cur && d && typeof d === 'object') d.s = cur; return sd.apply(this, arguments); };
    var hf = N.handlers.fx; N.on('fx', function (d) { cur = d && F.fx[d.s] ? d.s : null; try { hf.apply(this, arguments); } finally { cur = null; } });
    // 畫：在整個畫面畫完後，用世界座標畫特效
    var d0 = MW.R.draw; MW.R.draw = function (dt) { d0.apply(this, arguments); var c = MW.R.cx, R = MW.R; if (!c || !g.map || !X.list.length) return; c.save(); c.setTransform(R.scale, 0, 0, R.scale, 0, 0); c.translate(Math.round(-g.cam.x + R.vw / 2), Math.round(-g.cam.y + R.vh / 2)); c.imageSmoothingEnabled = false;
      X.list = X.list.filter(function (e) { var t = g.t - e.t0; if (t < 0) return true; var D = dur(e.s);
        if (e.ball) { if (t >= e.dur) return false; var p = e.dur ? t / e.dur : 1; drawS(c, e.s, t % D, e.x + (e.tx - e.x) * p, e.y + (e.ty - e.y) * p, e.f); return true; }
        if (t > D) return false; var x2 = e.follow && e.me ? g.pl.x : e.x; drawS(c, e.s, t, x2, e.y, e.f); return true; });
      c.restore(); };
    // 原著音效（有對應的才換；沒有的維持原本的合成音）
    var SE = {}, AU = {};   /* 使用者要求：跳躍、點擊、撿東西全部改走原著 Sound.wz（Game.img Jump、PickUpItem，UI.img BtMouseClick）＋系統音效音量 */   /* 撿東西改走原著 PickUpItem＋系統音效音量（以前固定 60% 音量、不跟設定，比其他音效大聲約 4 倍） */
    var sn = g.snd; g.snd = function (k) { if (g.sfx && SE[k]) { try { var a = AU[k] || (AU[k] = new Audio(SE[k])); a.currentTime = 0; a.volume = 0.6; a.play().catch(function () { }); } catch (e) { } return; } return sn.apply(this, arguments); };
    X.gameIn = function () { if (g.sfx) try { new Audio('se-gamein.wav').play().catch(function () { }); } catch (e) { } };
    setTimeout(X.gameIn, 300);
  }, 100);
  // 背景音樂另外掛：一打開網頁就能播（登入、建角色畫面播原著登入音樂 Title；以前要等進入遊戲才開始，所以登入畫面沒聲音）
  var hookB = setInterval(function () {
    var g = G(); if (!g) return; clearInterval(hookB);
    // 背景音樂：依地圖播放（跟「音效」開關一起開關）
    var bgm = null, now = '', miss = {};
    // 原著：每張地圖有自己的音樂設定，同一首就不會重播（村莊和附近原野多半同一首）；原著音樂檔還沒放進來時，先用原本的音樂
    // 照原著：每張地圖用 Map.wz 設定的音樂（舊的自訂配樂表拿掉；開發者選項存的配樂設定清一次，之後重新設定的仍有效）
    var ORIG = {};
    try { if (!localStorage.getItem('mw_bgm83')) { localStorage.removeItem('mw_bgmset'); localStorage.setItem('mw_bgm83', '1'); } } catch (e) { }
    MW.BGMS = ['bgm-florallife.mp3', 'bgm-abovethetreetops.mp3', 'bgm-whenthemorningcomes.mp3', 'bgm-badguys.mp3', 'bgm-cavabien.mp3', 'bgm-junglebook.mp3', 'bgm-sleepywood.mp3', 'bgm-1.mp3', 'bgm-2.mp3', 'bgm-3.mp3', 'bgm-4.mp3', 'bgm-title.mp3', 'bgm-nightmare.mp3', 'bgm-highlandstar.mp3', 'bgm-ancientmove.mp3'];
    MW.bgmOf = function (m) { var o = ORIG[m]; return o && !miss[o] ? o : (function () { var k = g.mapId; g.mapId = m; var r = want0(); g.mapId = k; return r; })(); };
    function want() { var set = {}; try { set = JSON.parse(localStorage.getItem('mw_bgmset') || '{}'); } catch (e) {} if (set[g.mapId] && !miss[set[g.mapId]]) return set[g.mapId]; var w = want0(); var o = ORIG[g.mapId || '']; return o && !miss[o] ? o : w; }
    function want0() { var m = g.mapId || ''; if (MW.MAPS[m] && MW.MAPS[m].bgm) return MW.MAPS[m].bgm; if (/^pq/.test(m)) return 'bgm-4.mp3'; if (m === 'town') return 'bgm-1.mp3'; if (m === 'field1') return 'bgm-2.mp3'; if (MW.MAPS[m] && MW.MAPS[m].ms) return 'bgm-3.mp3'; return 'bgm-1.mp3'; }
    setInterval(function () { var w = g.sfx ? (g.me && g.mapId ? want() : 'bgm-title.mp3') : ''; if (w === now) return; now = w; if (bgm) { bgm.pause(); bgm = null; } if (!w) return; bgm = new Audio(w); bgm.onerror = function () { miss[w] = 1; now = ''; }; bgm.loop = true; bgm.volume = 0.35; bgm.play().catch(function () { now = ''; }); }, 700);
  }, 50);
  // 傷害數字：原著的數字圖（自己打出的一般傷害）；爆擊、被打、其他玩家維持原本畫法
  var DG = null;
  X.dmg = function (c, d, x, y, a, sc) {
    if (d.kind !== 'me' || !F.dig) return false; DG = DG || F.dig.map(function (u) { var i = new Image(); i.src = u; return i; }); if (!DG.every(function (i) { return i.complete && i.naturalWidth; })) return false;
    var s = String(d.v), w = 0; for (var i = 0; i < s.length; i++) w += DG[+s[i]].width - 6; var px = x - w / 2;
    c.save(); c.globalAlpha = Math.max(0, a); c.imageSmoothingEnabled = false;
    for (var j = 0; j < s.length; j++) { var im = DG[+s[j]], dy = j % 2 ? -3 : 0; c.drawImage(im, Math.round(px), Math.round(y - im.height + dy)); px += im.width - 6; }
    c.restore(); return true;
  };
})();
