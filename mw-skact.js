// ==========================================================================
// 原著技能動作（Character.wz 的組合動作）：一轉、二轉技能照 Skill.wz 的 action 播原著動作
//   組合動作（alert2、darksight、savage、backspin、doubleupper、screw、recovery、fake、backstep、straight、somersault、doublefire）
//   在原著裡是「借用其他動作的某一格」排起來的：每格 [動作, 第幾格, 毫秒（負數＝非攻擊格）, 位移, 旋轉]
//   要用到的 swingOF／stabOF／swingPF 原著圖放在 mw-ms-pf-*.js（身體 pf-body、每個裝備包一份），用到才下載
// ==========================================================================
(function () {
  var MW = window.MW, S = window.MW_MS;
  var COMP = {
    alert2: [['alert', 0, 200], ['alert', 1, 200], ['alert', 2, 200]],
    darksight: [['alert', 0, 100]],
    savage: [['stabO1', 0, -120], ['swingOF', 3, -120], ['proneStab', 0, -120], ['swingO1', 2, 120], ['swingO2', 0, 120], ['stabOF', 2, 120], ['alert', 1, 120], ['swingO3', 2, 120]],
    backspin: [['swingP2', 1, -120], ['swingO2', 1, -120], ['swingO2', 0, -120], ['swingO2', 1, -120, [16, 0]], ['shoot2', 3, 480]],
    doubleupper: [['alert', 0, -300], ['swingOF', 0, -120, [5, 0]], ['swingP2', 1, 120, [4, 0]], ['swingP2', 0, 120, [-3, 0]], ['swingO3', 2, 120, [17, 0]], ['stabO2', 0, 240, [-4, 0]], ['shoot2', 3, 120, [-4, 0]], ['alert', 0, 0]],
    screw: [['stabO2', 1, 600], ['swingP2', 1, 240]],
    recovery: [['alert', 0, 30]],
    fake: [['shoot2', 0, 90], ['stabO1', 0, 720, [2, 0]], ['shoot2', 0, 0]],
    backstep: [['stabO1', 0, 300]],
    straight: [['stabO1', 0, -240], ['stabO1', 1, 360]],
    somersault: [['alert', 0, 0], ['swingPF', 3, 120, [35, 0]], ['swingT2', 0, 120, [-10, -8]], ['swingP2', 1, 120, [-30, -112], 180], ['swingP2', 0, 120, [-13, -115], 180], ['swingP2', 0, 120, [-7, -111], 180],
      ['stabT2', 1, 120, [35, -84], 270], ['swingPF', 3, 120, [35, 0]], ['alert', 0, 0]],
    doublefire: [['shoot2', 0, 90], ['stabO1', 0, 360, [2, 0]], ['shoot2', 0, 0]]
  };
  var FACT = { swingOF: 'pf', stabOF: 'pf', swingPF: 'pf', shootF: 'pf2', stabTF: 'pf2' };   // 三轉用到的 shootF／stabTF 在 mw-ms-pf2-*.js
  // F 動作素材還沒下載好（或這件裝備原著沒有 F 動作）時借用的格
  var FB = { 'swingOF/0': 'swingO1/0', 'swingOF/3': 'swingO1/2', 'stabOF/2': 'stabO1/1', 'swingPF/3': 'swingT1/2', 'shootF/0': 'alert/0', 'shootF/1': 'alert/1', 'shootF/2': 'alert/2', 'stabTF/1': 'stabT1/2' };
  function tot(a) { var t = 0; COMP[a].forEach(function (f) { t += Math.abs(f[2]); }); return t; }
  // 攻擊打中時間：第一個攻擊格（正數毫秒）開始的時候
  function launch(a) { var t = 0, L = COMP[a]; for (var i = 0; i < L.length; i++) { if (L[i][2] > 0) return t; t += Math.abs(L[i][2]); } return t; }
  var K = MW.SKACT = { comp: COMP, tot: tot };
  // ---------- F 動作素材包 ----------
  var PF = {}, got = {}, loading = {}, merged = {}, PFB = { pf: {}, pf2: {} };
  'core cs1 cs2 cs3 cs4 cs5 cs6 cs7 cs8 cs9 h1 h2 h3 h4 q1 q2 q3 q4 q5 q6 q7 q8 w1 x1 x2'.split(' ').forEach(function (b) { PFB.pf[b] = 1; }); 'core cs1 cs2 cs3 cs4 cs5 cs6 cs7 cs8 cs9 h1 h2 h3 h4 hf9 q1 q2 q3 q4 q5 q6 q7 q8 q9 q10 q11 q12 w1 x1 x2'.split(' ').forEach(function (b) { PFB.pf2[b] = 1; });   // 有原著 F 動作的素材包
  function load(n) { if (got[n] || loading[n]) return; loading[n] = 1; var s = document.createElement('script'); s.src = 'mw-ms-' + n + '.js?v=' + (/^pf2/.test(n) ? 1 : 87); s.onerror = function () { loading[n] = 0; }; document.head.appendChild(s); }
  var pose0 = window.MW_MS_POSE;
  window.MW_MS_POSE = function (o) {
    if (!o || !/^pf2?-/.test(o.name)) return pose0 && pose0.apply(this, arguments);
    Object.keys(o.img || {}).forEach(function (k) { S.img[k] = o.img[k]; });
    if (o.skin) Object.keys(o.skin).forEach(function (s) { var B = S.base.skin[s]; if (!B) return; Object.keys(o.skin[s]).forEach(function (p) { B[p] = o.skin[s][p]; }); });
    if (o.specs) Object.keys(o.specs).forEach(function (a) { S.base.specs[a] = o.specs[a]; });
    Object.keys(o.doc || {}).forEach(function (id) { PF[id] = dm(PF[id] || {}, o.doc[id]); delete merged[id]; });
    got[o.name] = 1;
  };
  function dm(a, b) { Object.keys(b).forEach(function (k) { var x = a[k], y = b[k]; if (x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) && !Array.isArray(y)) dm(x, y); else a[k] = y; }); return a; }
  function IDX() { return S.idx || {}; }
  function mergeId(id) {
    var d = S.doc[id]; if (!d || merged[id]) return; var P = PF[id];
    d.L = d.L || [];
    if (P && P.w) Object.keys(P.w).forEach(function (wt) { d.w = d.w || {}; var W = d.w[wt] = d.w[wt] || {}; Object.keys(P.w[wt]).forEach(function (p) { if (W[p] == null || FBD[id + '|' + wt + '|' + p]) { delete FBD[id + '|' + wt + '|' + p]; d.L.push(P.w[wt][p]); W[p] = d.L.length - 1; } }); });
    else if (P) { d.p = d.p || {}; Object.keys(P).forEach(function (p) { if (d.p[p] == null || FBD[id + '||' + p]) { delete FBD[id + '||' + p]; d.L.push(P[p]); d.p[p] = d.L.length - 1; } }); }
    // 原著沒有 F 動作的裝備：借用相近的格（不然這一格會整件消失）
    Object.keys(FB).forEach(function (p) { if (d.p && d.p[p] == null && d.p[FB[p]] != null) { d.p[p] = d.p[FB[p]]; FBD[id + '||' + p] = 1; }
      if (d.w) Object.keys(d.w).forEach(function (wt) { var W = d.w[wt]; if (W[p] == null && W[FB[p]] != null) { W[p] = W[FB[p]]; FBD[id + '|' + wt + '|' + p] = 1; } }); });
    merged[id] = 1;
  }
  function itemsOf(L, wid) { var out = []; if (L) ['hair', 'cap', 'acc', 'eye', 'ear', 'top', 'bottom', 'shoes', 'glove', 'cape', 'shield', 'wp'].forEach(function (k) { if (L[k]) out.push(L[k]); });
    var WA = wid && MW.AV.weaponArt && MW.AV.weaponArt(L, wid); if (WA) out.push(WA[0]); return out; }
  // 這個造型的 F 動作素材都好了嗎（順便下載）
  var FBD = {};   // 借用格（之後素材到了要換成原著格）
  function fReady(L, wid, pre) { pre = pre || 'pf';
    var ok = true; if (!got[pre + '-body']) { load(pre + '-body'); ok = false; }
    itemsOf(L, wid).forEach(function (id) { var x = IDX()[id]; if (!x || !PFB[pre][x[3]]) return; var n = pre + '-' + x[3]; if (!got[n]) { load(n); ok = false; } });
    if (!ok) return false;
    itemsOf(L, wid).forEach(function (id) { if (!S.doc[id]) ok = false; else mergeId(id); });
    // 膚色沒有 F 動作格（理論上都有）時也借用
    Object.keys(S.base.skin).forEach(function (s) { var B = S.base.skin[s]; Object.keys(FB).forEach(function (p) { if (!B[p] && B[FB[p]]) B[p] = B[FB[p]]; }); });
    return ok;
  }
  K.fReady = fReady;
  // ---------- 畫：組合動作換成借用的那一格，套用位移、旋轉 ----------
  var hook = setInterval(function () {
    var DL = MW.DOLL, G = MW.G; if (!DL || !DL.draw || !S || !S.base || !S.base.specs || !G || !G.atkLaunch || !MW.J2) return; clearInterval(hook);
    Object.keys(COMP).forEach(function (a) { S.base.specs[a] = COMP[a].map(function (f) { return Math.abs(f[2]); }); });
    var d0 = DL.draw;
    DL.draw = function (c, o) {
      var a = o && o.anim && o.anim.indexOf('raw:') === 0 ? o.anim.slice(4) : null; if (!a || !COMP[a]) return d0.apply(this, arguments);
      var L = COMP[a], T = tot(a), ms = (o.t || 0) * 1000 * T / Math.max(1, (o.sf || 1) * 800), i;
      ms = Math.min(ms, T - 1); for (i = 0; i < L.length; i++) { var dd = Math.abs(L[i][2]); if (ms < dd) break; ms -= dd; } i = Math.min(i, L.length - 1);
      while (i > 0 && !L[i][2]) i--;   // 0 毫秒的格不會出現
      var f = L[i], ba = f[0], fi = f[1];
      if (FACT[ba] && !fReady(o.look || MW.AV.defLook(o.g || 'm'), o.wid, FACT[ba])) { var fb = FB[ba + '/' + fi].split('/'); ba = fb[0]; fi = +fb[1]; }
      var sp = S.base.specs[ba] || [], t = 0; for (var k = 0; k < fi && k < sp.length; k++) t += sp[k];
      var o2 = Object.assign({}, o, { anim: 'raw:' + ba, t: (t + 1) / 1000, sf: 1 });
      if (!f[3] && !f[4]) return d0.call(this, c, o2);
      c.save(); c.scale(-1, 1); if (f[3]) c.translate(f[3][0], f[3][1]); if (f[4]) c.rotate(f[4] * Math.PI / 180); c.scale(-1, 1);
      try { return d0.call(this, c, o2); } finally { c.restore(); }
    };
    // 組合動作的打中時間（原著：第一個攻擊格）
    var al0 = G.atkLaunch;
    G.atkLaunch = function (anim, sf) { var a = anim && anim.indexOf('raw:') === 0 ? anim.slice(4) : null; if (a && COMP[a]) return launch(a) / 1000 * (sf || 1) * 800 / tot(a); return al0.apply(this, arguments); };
    // ---------- 二轉技能的原著動作（Skill.wz action；沒寫 action 的攻擊用武器的動作、魔法用 swingO1／swingO3） ----------
    var BUFF = ['1101004', '1101005', '1101006', '1101007', '1201004', '1201005', '1201006', '1201007', '1301004', '1301005', '1301006', '1301007', '2101001', '2101003', '2201001', '2201003',
      '2301002', '2301003', '2301004', '3101002', '3101004', '3201002', '3201004', '4101003', '4101004', '4201002', '4201003', '5101006', '5201003'];
    var ACT2 = { 2101004: ['shoot1'], 2101005: ['swingO3'], 2201004: ['swingO1', 'swingO3'], 2201005: ['swingO1', 'swingO3'], 2301005: ['shoot1'],
      3101003: ['swingT1', 'swingT3'], 3201003: ['swingT1', 'swingT3'], 3101005: ['shoot1'], 3201005: ['shoot2'],
      4201004: ['swingO2'], 4201005: ['savage'], 5101002: ['backspin'], 5101003: ['doubleupper'], 5101004: ['screw'], 5101005: ['recovery'], 5201004: ['fake'], 5201006: ['backstep'] };
    BUFF.forEach(function (s) { ACT2[s] = ['alert2']; });
    var SK = MW.J2.skills || {};
    Object.keys(ACT2).forEach(function (sid) { var S2 = SK['k' + sid]; if (!S2) return; var list = ACT2[sid];
      try { Object.defineProperty(S2, 'anim', { configurable: true, get: function () { return 'raw:' + list[Math.floor(Math.random() * list.length)]; }, set: function () { } }); } catch (e) { }
      if (list.length === 1 && COMP[list[0]] && S2.t === 'attack') S2.delay = tot(list[0]) / 1000;   // 組合動作的攻擊：動作長度照原著
    });
    // 一轉海盜：閃拳 straight、半月踢 somersault、雙槍射擊 doublefire 的動作長度也照原著
    Object.keys(MW.SKILLS).forEach(function (k) { var S0 = MW.SKILLS[k], A = { 5001001: 'straight', 5001002: 'somersault', 5001003: 'doublefire' }[S0 && S0.o]; if (A && !S0.sid) S0.delay = tot(A) / 1000; });
    // ---------- 預先載入：自己會用到的組合動作，每一格先畫一次（圖先解碼，第一次出招才不會閃一下） ----------
    var wkey = '', wcv = document.createElement('canvas'); wcv.width = wcv.height = 8;
    setInterval(function () { var m = G.me; if (!m || !G.map) return; var acts = {};
      Object.keys(MW.SKILLS).forEach(function (k) { if (!G.skillLv(k)) return; var a = null; try { a = MW.SKILLS[k].anim; } catch (e) { } if (a && a.indexOf('raw:') === 0 && COMP[a.slice(4)]) acts[a.slice(4)] = 1; });
      var A = Object.keys(acts); if (!A.length) return; var L = MW.AV.withEquip(m.look, m.eq), wid = m.eq.weapon ? m.eq.weapon.id : null;
      var pre = {}; A.forEach(function (a) { COMP[a].forEach(function (f) { if (FACT[f[0]]) pre[FACT[f[0]]] = 1; }); }); var rd = Object.keys(pre).map(function (p) { return fReady(L, wid, p); }).join();
      var key = JSON.stringify(L) + wid + A.join() + rd + (MW.POSE2 && MW.POSE2.ready(L, wid)); if (key === wkey) return; wkey = key;
      var c = wcv.getContext('2d'); A.forEach(function (a) { var t = 0, T = tot(a); COMP[a].forEach(function (f) { var d = Math.abs(f[2]); if (d) try { DL.draw(c, { anim: 'raw:' + a, t: (t + d / 2) / 1000, sf: T / 800, look: L, wid: wid, g: m.g }); } catch (e) { } t += d; }); }); }, 1500);
  }, 50);
})();
