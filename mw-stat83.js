// ==========================================================================
// 能力值視窗（詳細）照原著 v83 用戶端（參考 Voyage Client statWindow / statAttack）
//   攻擊：照武器種類（劍 4.0、斧／鈍器／短杖／長杖 3.2～4.4、雙手劍 4.6、雙手斧／鈍器 3.4～4.8、槍／矛 3.0～5.0、
//         弓 3.4、弩 3.6、拳套 3.6、指虎 4.8、火槍 3.6；盜賊拿短劍 3.6），主屬性×熟練度～主屬性，
//         (主屬性×倍率＋副屬性)×攻擊力/100；攻擊力＝裝備＋增益＋背包第一疊箭矢／飛鏢／子彈
//         拳套、盜賊短劍：主屬性 LUK、副屬性 STR＋DEX；弓、弩、火槍：主屬性 DEX、副屬性 STR；其他：STR、DEX
//         （所以點 LUK 拳套的攻擊範圍會跟著變大；之前顯示的是拳套近身揮擊的算法）
//   物理防禦：裝備（盾牌照盾牌熟練度）；魔力：INT＋裝備魔攻；魔法防禦：INT＋裝備魔防
//   命中：DEX×0.8＋LUK×0.5（弓箭手、盜賊、海盜 DEX×0.6＋LUK×0.3；打手 DEX×0.9＋LUK×0.3）＋裝備＋被動
//   迴避：LUK/2＋DEX/4（打手 DEX×1.5、槍手 DEX/8）＋裝備＋被動；手技：DEX＋LUK＋INT＋裝備
//   增益另外加在括號裡（原著格式）
// ==========================================================================
(function () {
  var MW = window.MW;
  var MULT = { 30: [4, 4], 31: [3.2, 4.4], 32: [3.2, 4.4], 37: [3.2, 4.4], 38: [3.2, 4.4], 40: [4.6, 4.6], 41: [3.4, 4.8], 42: [3.4, 4.8], 43: [3, 5], 44: [3, 5], 45: [3.4, 3.4], 46: [3.6, 3.6], 47: [3.6, 3.6], 48: [4.8, 4.8], 49: [3.6, 3.6] };
  var AK = { 45: 'bow', 46: 'xbow', 47: 'claw', 49: 'gun' };
  var hook = setInterval(function () {
    var G = MW.G; if (!G || !G.atkRange || !G.acc || !G.avoid || !G.cls) return; clearInterval(hook);
    function wid() { var w = G.me.eq && G.me.eq.weapon; return w ? +String(w.id).replace(/\D/g, '') : 0; }
    function ammoPad(k) { var me = G.me, L = (me.inv && me.inv.use) || [], O = L.map(function (x, i) { return i; }).sort(function (a, b) { return (L[a].pos == null ? 999 : L[a].pos) - (L[b].pos == null ? 999 : L[b].pos) || a - b; });
      for (var j = 0; j < O.length; j++) { var D = MW.ITEMS[L[O[j]].id]; if (D && D.ammo && D.ammo.k === k && me.lv >= (D.ammo.lv || 0)) return D.ammo.pad || 0; } return 0; }
    G.statAttack = function () {
      var id = wid(), cat = Math.floor(id / 10000) % 100, thief = G.cls() === 4, mult = MULT[cat], T = G.total, main = T('str'), other = T('dex');
      if (cat === 33) mult = thief ? [3.6, 3.6] : [4, 4];
      if (!mult) { var r = G.atkRange(null); return [Math.round(r[0]), Math.round(r[1])]; }   // 沒拿武器：照遊戲本來的算法（海盜空手、其他 1）
      if (cat === 45 || cat === 46 || cat === 49) { main = T('dex'); other = T('str'); } else if (cat === 47 || (cat === 33 && thief)) { main = T('luk'); other = T('str') + T('dex'); }
      var m = (0.1 + (G.passive('mastery') || 0) / 100) * 0.9, ap = G._ammoPad; G._ammoPad = 0;
      var pad = G.total('watk') + (G.buff('watk') || 0) + (AK[cat] ? ammoPad(AK[cat]) : 0); G._ammoPad = ap; pad = Math.max(0, Math.min(1999, pad));
      var cl = function (v) { return Math.max(1, Math.min(199999, Math.trunc(v))); };
      return [cl((main * m * mult[0] + other) * pad / 100), cl((main * mult[1] + other) * pad / 100)];
    };
    G.statWin = function () {
      var T = G.total, INT = T('int'), cap = function (v, m) { return Math.max(0, Math.min(m, Math.round(v))); }, b = function (k) { return Math.round(G.buff(k) || 0); };
      var fmt = function (v, x) { return x > 0 ? v + ' (+' + x + ')' : String(v); }, a = G.statAttack();
      return [a[0] + ' ~ ' + a[1], fmt(cap(T('def'), 1999), b('pdd')), fmt(cap(INT + T('matk'), 1999), b('matk')), fmt(cap(INT + T('mdef'), 1999), b('mdd')),
        fmt(cap(G.acc() - b('acc'), 999), b('acc')), fmt(cap(G.avoid() - b('eva'), 999), b('eva')), fmt(T('dex') + T('luk') + INT + T('hands'), 0),
        Math.round(G.speedK() * 100) + '%', Math.round(G.jumpK() * 100) + '%'];
    };
  }, 200);
})();
