// ==========================================================================
// 原著世界：楓之島＋維多利亞島全部地圖（原著 Map.wz 原尺寸，不裁切；素材在 mw-map-<id>.js，進地圖時才下載）
//   地圖之間照原著傳送點連接；NPC、怪物位置照原著 Map.wz life；NPC 圖 mw-npc-<id>.js、怪物圖 mw-mob-<id>.js 進地圖時才下載
//   畫法照原著：背景依 rx／ry 視差、type 決定平鋪與自動捲動；物件與地形圖塊照原本順序畫（含動畫）
//   走路判定：原著踏板線；斜坡切成每段高低差不超過 2 像素的小平台給遊戲物理用
//   死亡、回村卷軸：照原著回到該地圖的 returnMap
// ==========================================================================
(function () {
  var MW = window.MW, W = window.MW_WORLD || { maps: {}, mobs: {}, npcs: {}, skip: [], swap: {}, taxi: {}, store: [], drops: {} }, MS = MW.MSMAP = { data: {}, env: {} };   // env：原著 environmentChange（組隊任務的 gate）
  window.MW_MAP_ADD = function (o) { MS.data[o.id] = o; };
  // ---------- 移除自製內容：晨光村、嫩葉原野、自製 NPC、自製商店 ----------
  delete MW.MAPS.town; delete MW.MAPS.field1;
  ['chief', 'lily', 'iron', 'mentor', 'keeper'].forEach(function (k) { delete MW.NPCS[k]; });
  delete MW.SHOPS.general; delete MW.SHOPS.arms;
  // 舊存檔、其他模組用的舊地圖代號 → 原著地圖編號
  var AL = MS.alias = { lith: '104000000', henesys: '100000000', ellinia: '101000000', kerning: '103000000', perion: '102000000', sleepy: '105040300', hg1: '104040000', hg2: '104040001',
    mush: '100000005', p1: '102020000', p2: '101030001', p3: '106000002', ant2: '105050100', antc: '105050101' };
  // ---------- 地圖 ----------
  Object.keys(W.maps).forEach(function (id) { var x = W.maps[id]; MW.MAPS[id] = { n: x[0], st: x[1], ms: id, w: 2000, h: 1000, spawnAt: [100, 100], ground: [], plat: [], ropes: [], portals: [], npcs: [], deco: [], spawns: [] }; });
  // ---------- NPC（名稱照原著；自製台詞拿掉，原著對話另外加） ----------
  MW.MWA_npcOk = function (k) { var N = MW.NPCS[k]; return !!(N && window.MWA.npcs[N.art]); };
  W.npcs[9020001] = W.npcs[9020001] || '克羅特'; W.npcs[9020002] = W.npcs[9020002] || '妮拉';   // 原著組隊任務 NPC（Npc.wz 9020001、9020002）
  Object.keys(W.npcs).forEach(function (id) { var k = 'o' + id, N = MW.NPCS[k] || (MW.NPCS[k] = {}); N.n = W.npcs[id]; N.art = 'n' + id; N.say = []; });
  W.store.forEach(function (id) { var N = MW.NPCS['o' + id]; if (N) N.storage = 1; });
  MW.TAXI = {}; Object.keys(W.taxi).forEach(function (id) { var N = MW.NPCS['o' + id]; if (!N) return; N.taxi = id; var T = MW.TAXI[id] = {}; W.taxi[id].forEach(function (x) { T[x[0]] = x[1]; }); });
  window.MW_NPC_ADD = function (art, O) { O.scale = 1; window.MWA.npcs[art] = O; var G = MW.G, im = new Image(); im.src = O.img; if (G && G.img) (G.img.npc = G.img.npc || {})[art] = im; O._im = im; };
  // ---------- 怪物（原著 Mob.wz 數值；掉寶照原著 HeavenMS） ----------
  //   遊戲原本就有的怪物沿用原本的代號（任務、掉寶、組隊任務會用到）
  var OLDK = { 100100: 'frog', 100101: 'opossum', 120100: 'spore', 130101: 'slimeG', 130100: 'stump', 1210102: 'slimeB', 1110100: 'slimeR', 6130101: 'slimeP', 1210100: 'pig', 1210101: 'ribbonpig',
    1110101: 'darkstump', 2230102: 'wildboar', 3210100: 'fireboar', 2230101: 'zombie', 2130100: 'darkaxe', 2230131: 'azombie' };
  var PQK = { 2110200: 'pqHorny', 9300000: 'pqNecki', 9300001: 'pqLig', 9300002: 'pqEye', 9300003: 'pqKing', 1210102: 'slimeB', 1110100: 'slimeR', 6130101: 'slimeP' };
  var POT = { 2000000: 'potR', 2000001: 'potO', 2000002: 'potW', 2000003: 'potB' };
  function itemKey(id) { if (POT[id] && MW.ITEMS[POT[id]]) return POT[id]; var c = ['o' + id, 'c' + id, 'e' + id]; for (var i = 0; i < c.length; i++) if (MW.ITEMS[c[i]]) return c[i]; return null; }
  function mobKey(id) { return OLDK[id] || 'm' + id; }
  MW.MOBACC = MW.MOBACC || {};
  Object.keys(W.mobs).forEach(function (id) { var x = W.mobs[id], k = mobKey(+id);
    if (!MW.MOBS[k]) MW.MOBS[k] = { n: x[0], id: +id, lv: x[1], hp: x[2], exp: x[3], atk: x[4], def: x[5], speed: x[6], ai: 'walk', art: 'ms_' + id, resp: 7, boss: x[10] ? 1 : 0, mp: x[14], matk: x[12], mdef: x[13], undead: x[9], fly: x[11] };
    else { var O = MW.MOBS[k]; O.n = x[0]; if (O.mdef == null) O.mdef = x[13]; if (O.mp == null) O.mp = x[14]; if (O.matk == null) O.matk = x[12]; }   /* 舊版就有的怪（嫩寶、紅寶、菇菇仔等）缺的原著魔防、MP、魔攻補上 */
    MW.MOBACC[id] = [x[7], x[8]]; });
  // 新加的原著怪物：掉寶照原著（遊戲裡有的道具才掉；倍率在遊戲設定裡另外乘）
  // 掉寶全部照原著（HeavenMS v83 掉寶資料）：每隻怪的楓幣與道具、機率；任務道具由任務模組在接了任務時才掉（mw-quest2.js）
  //   怪物卡（怪物圖鑑用）不掉：怪物圖鑑這個系統不做；倍率在遊戲設定裡另外乘
  //   原著任務道具只在接了那個任務時才掉：掉寶資料裡漏標任務編號的，照原著 Quest.wz（Check.img）補上任務編號，交給任務模組處理
  var DROPOK = 0, QTAG = { 4001358: 28248, 4001359: 28248, 4001360: 28248, 4001345: 28170, 4032130: 20707, 4001342: 28175, 4031405: 4207, 4001077: 7301 };
  function mkDrops() { if (DROPOK) return; DROPOK = 1; Object.keys(W.drops || {}).forEach(function (id) { W.drops[id].forEach(function (d) { if (!d[3] && QTAG[d[0]]) d[3] = QTAG[d[0]]; }); });
    Object.keys(W.drops || {}).forEach(function (id) { var T = { meso: [0, 0], mesoP: 0, items: [] };
    W.drops[id].forEach(function (d) { if (d[3]) return; if (d[0] === 0) { T.meso = [d[1], d[2]]; T.mesoP = d[4] / 10000; return; } if (Math.floor(d[0] / 10000) === 238) return; var ik = itemKey(d[0]); if (ik) T.items.push([ik, d[4] / 10000, d[1], d[2]]); });
    MW.DROPS[mobKey(+id)] = T; if (PQK[id] && PQK[id] !== mobKey(+id)) MW.DROPS[PQK[id]] = T; });
    autoDrops(); }
  // 原著沒有掉寶資料的怪物（組隊任務的怪物除外）：照同等級（±3 級）怪物的楓幣，道具優先分配「最少怪物會掉」的冷門道具
  //   裝備 4 件（需求等級在怪物等級 −10～+0，各 0.07%）、卷軸 2 張（各 0.075%）、礦石 2 種（各 0.3%）；依怪物編號固定挑選，每次結果一樣
  function autoDrops() { var cnt = {}; Object.keys(MW.DROPS).forEach(function (k) { (MW.DROPS[k].items || []).forEach(function (i) { cnt[i[0]] = (cnt[i[0]] || 0) + 1; }); });
    Object.keys(MW.MOBS).forEach(function (k) { var D = MW.MOBS[k]; if (!D || !D.id || /^pq/.test(k) || (W.drops && W.drops[String(D.id)]) || (MW.DROPS[k] && MW.DROPS[k].auto === 0)) return;
      var lv = D.lv || 1, peers = Object.keys(MW.MOBS).filter(function (x) { var E = MW.MOBS[x]; return E && W.drops && W.drops[String(E.id)] && Math.abs((E.lv || 0) - lv) <= 3 && MW.DROPS[x] && MW.DROPS[x].mesoP > 0; });
      var mz = peers.length ? [Math.round(peers.reduce(function (a, x) { return a + MW.DROPS[x].meso[0]; }, 0) / peers.length), Math.round(peers.reduce(function (a, x) { return a + MW.DROPS[x].meso[1]; }, 0) / peers.length)] : [lv * 2, lv * 3];
      function h(x) { var v = (+D.id * 131 + 7) ^ 0; for (var i = 0; i < x.length; i++) v = (v * 31 + x.charCodeAt(i)) | 0; return v; }
      function pick(f, n) { return Object.keys(MW.ITEMS).filter(function (x) { var I = MW.ITEMS[x]; return /^[eoc]\d{7}$/.test(x) && I && !I.quest && !I.cash && f(I, x); }).sort(function (a, b) { return (cnt[a] || 0) - (cnt[b] || 0) || h(a) - h(b); }).slice(0, n); }
      var items = [];
      var slots = {}; pick(function (I) { return I.type === 'equip' && I.req && I.req.lv <= lv && I.req.lv >= lv - 10; }, 999).forEach(function (x) { var sl = MW.ITEMS[x].slot; if (items.length < 4 && !slots[sl]) { slots[sl] = 1; items.push([x, 0.07, 1, 1]); } });   // 4 件不同部位
      pick(function (I) { return I.type === 'use' && I.scroll; }, 2).forEach(function (x) { items.push([x, 0.075, 1, 1]); });
      pick(function (I, x) { return I.type === 'etc' && /^o40[12]0/.test(x); }, 2).forEach(function (x) { items.push([x, 0.3, 1, 1]); });
      items.forEach(function (i) { cnt[i[0]] = (cnt[i[0]] || 0) + 1; });
      MW.DROPS[k] = { meso: mz, mesoP: 40, items: items, auto: 1 }; }); }
  // 原著的武器卷軸：依武器種類（rate 100／60／10、dark70／dark30）
  var WSC = { 130: 20430, 131: 20431, 132: 20432, 133: 20433, 137: 20437, 138: 20438, 140: 20440, 141: 20441, 142: 20442, 143: 20443, 144: 20444, 145: 20445, 146: 20446, 147: 20447, 148: 20448, 149: 20449 };
  MW.WSCROLL = function (wid, rate) { var m = /(\d{7})$/.exec(wid || ''), c = m ? Math.floor(+m[1] / 10000) : 130; if (!WSC[c]) c = 130; var k2 = c >= 148;
    var n = { 100: 0, 60: 1, 10: 2, d70: k2 ? 3 : 4, d30: k2 ? 4 : 5 }[rate]; return 'c' + (WSC[c] * 100 + (n || 0)); };
  // 舊存檔裡的自創道具換成原著道具（自創的四種素材沒有對應的原著道具：照商店價格換成楓幣）
  var OLDIT = { scJ60: 'c2040704', scJ10: 'c2040705', scS60: 'c2040707', scS10: 'c2040708', scH60: 'c2040001', scWhite: 'c2049000', scChaos: 'c2049100', pqCoupon: 'o4001007', pqPass: 'o4001008' },
    OLDW = { scW100: 100, scW60: 60, scW10: 10, scD30: 'd30' }, OLDX = { goo: 6, frogLeg: 4, fur: 5, crown: 30 };   // 自創素材已刪除：舊存檔照當初的商店價格換成楓幣
  MW.MIGRATE_ITEMS = function (me) { if (!me || me.mig56) return; var wid = me.eq && me.eq.weapon && me.eq.weapon.id, back = 0;
    function to(id) { return OLDIT[id] || (OLDW[id] ? MW.WSCROLL(wid, OLDW[id]) : null); }
    function fix(L) { if (!L) return L; return L.filter(function (it) { if (!it) return true; if (OLDX[it.id]) { back += OLDX[it.id] * (it.q || 1); return false; } var n = to(it.id); if (n && MW.ITEMS[n]) it.id = n; return true; }); }
    Object.keys(me.inv || {}).forEach(function (t) { me.inv[t] = fix(me.inv[t]); }); if (me.store && Array.isArray(me.store.items)) me.store.items = fix(me.store.items);
    (me.quick || []).forEach(function (q) { if (q && q.id && to(q.id)) q.id = to(q.id); });
    if (back) me.meso = (me.meso || 0) + back; me.mig56 = 1; };
  window.MW_MOB_ADD = function (art, O) { window.MWA.mobs[art] = O; var G = MW.G; O._p = Promise.all(Object.keys(O.anims).map(function (a) { return new Promise(function (r) { var im = new Image(); im.onload = im.onerror = function () { r(); }; im.src = O.anims[a].img;
    if (G && G.img) ((G.img.mob = G.img.mob || {})[art] = G.img.mob[art] || {})[a] = im; }); })); };
  // ---------- 下載 ----------
  var loading = {};
  function script(src) { return new Promise(function (r) { var s = document.createElement('script'); s.src = src; s.onload = s.onerror = function () { r(); }; document.head.appendChild(s); }); }
  function assets(D) { var L = [];
    (D.life.mobs || []).forEach(function (m) { var id = W.swap[m[0]] || m[0], k = MW.MOBS[mobKey(id)], art = k && k.art; if (art && !window.MWA.mobs[art] && /^ms_\d+$/.test(art) && L.indexOf('m' + id) < 0) L.push('m' + id); });
    (D.life.npcs || []).forEach(function (n) { if (W.npcs[n[0]] && !window.MWA.npcs['n' + n[0]] && L.indexOf('n' + n[0]) < 0) L.push('n' + n[0]); });
    return Promise.all(L.map(function (x) { return script((x[0] === 'm' ? 'mw-mob-' : 'mw-npc-') + x.slice(1) + '.js?v=29'); }))
      .then(function () { return Promise.all(Object.keys(window.MWA.mobs).map(function (a) { return window.MWA.mobs[a]._p; })); }); }
  MS.load = function (id) {
    if (MS.data[id] && MS.data[id]._ok) return Promise.resolve();
    if (!loading[id]) loading[id] = (MS.data[id] ? Promise.resolve() : script('mw-map-' + id + '.js?v=' + (/^10300080[0-5]$|^103000890$/.test(id) ? 80 : id === '101000300' ? 83 : 29))).then(function () { var D = MS.data[id]; if (!D) { delete loading[id]; return; }
      return assets(D).then(function () { Object.keys(MW.MAPS).forEach(function (k) { if (MW.MAPS[k].ms === id) build(k, D); }); D._ok = 1;
        return Promise.all(Object.keys(D.img).map(function (k) { var i = img(D, k); return i.decode ? i.decode().catch(function () { }) : null; })); }); });
    return loading[id];
  };
  var IM = {};
  function img(D, k) { var q = D.id + k, i = IM[q]; if (!i) { i = IM[q] = new Image(); i.src = D.img[k]; } return i; }
  function sy(f, x) { return f[1] + (f[3] - f[1]) * (x - f[0]) / ((f[2] - f[0]) || 1); }
  // 原著傳送點種類：2＝看得到的傳送點、7＝看得到的腳本傳送點；其他（隱藏、碰觸、出生點）不畫
  var SHOW = { 2: 1, 7: 1 };
  // 原著隱藏、由任務腳本叫出來的 NPC：本遊戲直接放出來（翻倒的垃圾桶：JM 的情報任務 2214、2215 要交給它）
  var SHOWN = { 1052108: 1 };
  // ---------- 原著地圖資料 → 遊戲地圖 ----------
  function build(id, D) {
    var M = MW.MAPS[id], segs = [];
    M.w = D.w; M.h = D.h + 120; M.y0 = 0;
    // 原著鏡頭範圍：地圖有 VRLeft／VRTop／VRRight／VRBottom 就用它（本遊戲座標的 0～w、0～h）；沒有的話用原著用戶端的預設：
    //   地面最左＋10、最右－10、最高－135、最低＋110（地圖檔沒有 VR 時，座標原點是最左地面－20、最高地面－600）
    (function () { var xs = [], ys = []; D.fh.forEach(function (f) { xs.push(f[0], f[2]); ys.push(f[1], f[3]); }); (D.wall || []).forEach(function (w) { xs.push(w[0]); ys.push(w[1], w[2]); });
      if (!xs.length) { M.vb = [0, 0, D.w, D.h]; return; } var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      M.vb = (x0 === 20 && y0 === 600) ? [x0 + 10, y0 - 135, x1 - 10, y1 + 110] : [0, 0, D.w, D.h]; })();
    var FL = (window.MW_FHL || {})[D.id] || ['', ''];   // 原著：每段地面、每條繩梯所在的層（mw-fhl.js）
    D.fh.forEach(function (f, fi) { var x0 = Math.min(f[0], f[2]), x1 = Math.max(f[0], f[2]), ly = FL[0] ? +FL[0][fi] : 7; if (x1 - x0 < 1) return;
      var dy = Math.abs(f[3] - f[1]), n = Math.max(1, Math.ceil(dy / 2)), w = (x1 - x0) / n;
      for (var i = 0; i < n; i++) { var a = x0 + i * w, b = x0 + (i + 1) * w; segs.push([Math.round(a), Math.round(b), Math.round(sy(f, (a + b) / 2)), ly]); } });
    function below(s) { var cx = (s[0] + s[1]) / 2; return segs.some(function (t) { return t !== s && cx >= t[0] && cx <= t[1] && t[2] > s[2] + 4; }); }
    M.ground = []; M.plat = []; segs.forEach(function (s) { (below(s) ? M.plat : M.ground).push(s); });
    M.ropes = D.rope.map(function (r, ri) { return [r[0], r[1], r[2], r[3] === 'ladder' ? 'ladder' : 'rope', FL[1] ? +FL[1][ri] : 7]; });
    M.spawnAt = [D.spawn[0], D.spawn[1]];
    if (D.bgm) M.bgm = 'bgm-' + D.bgm.split('/').pop().toLowerCase() + '.mp3';
    var I = D.info || {}; M.town = I.town ? 1 : 0; M.safe = M.town; M.fl = +I.fieldLimit || 0;   // 原著 fieldLimit：0x1 不能跳、0x2 不能用移動技能、0x10 不能換頻道／用回村卷軸、0x20000 不能下跳、0x80000 死亡不扣經驗
    M.ret = I.returnMap && I.returnMap !== 999999999 && MW.MAPS[String(I.returnMap)] ? String(I.returnMap) : (M.town ? id : null);
    var L = D.life; M.sp = {};
    L.portals.forEach(function (p) { if (!M.sp[p[0]]) M.sp[p[0]] = [p[4], p[5]]; });
    // 傳送點：通往遊戲裡有的原著地圖（同一張地圖裡的也算）；組隊任務只留同一張地圖裡的（過關照原著由嚮導判定）
    M.portals = L.portals.filter(function (p) { if (p[1] === 0 || (p[6] && p[2] === 999999999)) return false; var same = String(p[2]) === D.id || (p[2] === 999999999 && p[3] && M.sp[p[3]]); return M.pq ? same : (same || (!!MW.MAPS[String(p[2])] && p[2] !== 999999999)); })
      .map(function (p) { var same = String(p[2]) === D.id || p[2] === 999999999; return { id: p[0], x: p[4], y: p[5], to: same ? id : String(p[2]), tp: p[3], hid: SHOW[p[1]] ? 0 : 1, pt: p[1], sc: p[6] || '' }; });
    // 腳本傳送點（原著腳本在 mw-npcscr-*.js）：按上鍵觸發的放進傳送點清單；碰觸觸發的（種類 9、11）另外由任務模組檢查
    M.scp = []; L.portals.forEach(function (p) { if (!p[6] || p[2] !== 999999999) return; var o = { id: p[0], x: p[4], y: p[5], sc: p[6], hid: SHOW[p[1]] ? 0 : 1, pt: p[1] };
      if (p[1] === 9 || p[1] === 3) M.scp.push(o);   /* 原著：11（隱藏腳本傳送點）要按上進入，跟 10 一樣 */ else M.portals.push({ id: p[0], x: p[4], y: p[5], to: '__sc:' + p[6], tp: p[0], hid: o.hid, pt: p[1], sc: p[6] }); });
    if (M.pq) {   // 組隊任務：原著怪物（數量照原著）、原著 NPC（克羅特、妮拉）；第 1～4 關的 next00 傳送點＝原著腳本 kpq0～kpq3（過關後才能進）
      M.spawns = L.mobs.filter(function (x) { return PQK[x[0]]; }).map(function (x) { return [PQK[x[0]], x[1], x[2]]; });
      M.npcs = L.npcs.filter(function (n) { return W.npcs[n[0]] && window.MWA.npcs['n' + n[0]]; }).map(function (n) { return ['o' + n[0], n[1], n[2], n[3]]; });
      L.portals.forEach(function (p) { if (p[0] === 'next00' && M.pq <= 4) M.portals.push({ id: p[0], x: p[4], y: p[5], to: '__sc:kpq' + (M.pq - 1), tp: p[0], hid: 1, pt: p[1], sc: 'kpq' + (M.pq - 1) }); });
      M.safe = 0; return; }
    // 怪物：原著生怪點一點一隻；有 mobTime 的（例如菇菇王）照原著秒數重生
    M.spawns = []; L.mobs.forEach(function (x) { var mid = W.swap[x[0]] || x[0], k = mobKey(mid), D0 = MW.MOBS[k]; if (!D0 || !window.MWA.mobs[D0.art]) return;
      if (x[3] > 0) { var kt = k + '_t' + x[3]; if (!MW.MOBS[kt]) { MW.MOBS[kt] = Object.assign({}, D0, { resp: x[3] }); MW.DROPS[kt] = MW.DROPS[k]; } k = kt; }
      M.spawns.push([k, x[1], x[2]]); });
    M.safe = M.town && !M.spawns.length ? 1 : 0;   // 原著：村莊地圖如果有怪物（例如楓之島的小森林裡）照樣會被碰到
    // NPC：原著位置（隱藏的不放）；n[3]＝朝向
    M.npcs = L.npcs.filter(function (n) { return (!n[4] || SHOWN[n[0]]) && W.npcs[n[0]] && window.MWA.npcs['n' + n[0]]; }).map(function (n) { return ['o' + n[0], n[1], n[2], n[3]]; });
  }
  // ---------- 進地圖 ----------
  var hook = setInterval(function () { var G = MW.G; if (!G || !G.enterMap || !MW.UI) return; clearInterval(hook); var e0 = G.enterMap;
    // 自製任務拿掉（NPC 已經不存在的任務）
    var Q = MW.QUEST; if (Q && Q.LIST) Object.keys(Q.LIST).forEach(function (k) { var q = Q.LIST[k]; if (q.npc && !MW.NPCS[q.npc]) delete Q.LIST[k]; });
    function put(xy) { var P = G.pl; P.x = xy[0]; P.y = xy[1] - 2; P.vx = 0; P.vy = 0; P.seg = null; P.rope = null; G.cam.x = P.x; G.cam.y = P.y - 60; }
    function go(id, portal) { var M = MW.MAPS[id]; if (typeof portal === 'string' && /^#\d+$/.test(portal) && M && MS.data[M.ms]) { var pp = MS.data[M.ms].life.portals[+portal.slice(1)]; portal = pp ? pp[0] : undefined; }   // 原著腳本用傳送點編號
      if (id === G.mapId && M && M.sp && M.sp[portal]) { put(M.sp[portal]); return; }   // 同一張地圖裡的傳送點：直接移過去
      var r = e0(id, portal); if (M && M.sp && portal && M.sp[portal] && !(M.portals || []).some(function (p) { return p.id === portal; })) put(M.sp[portal]);
      if (M && M.ms && MS.data[M.ms] && !M.pq) (M.spawns || []).forEach(function (s, i) { G.spawnT[i] = G.t; });   // 原著：進地圖時怪物已經在
      return r; }
    function real(id) { id = String(id);
      if (id === 'town' || id === 'field1') return /^pq/.test(G.mapId || '') ? '103000000' : (G.me && G.me.lv >= 10 && (!G.mapId || id === 'field1' || !MW.MAPS[G.mapId]) ? '104000000' : '10000');   // 新角色從原著蘑菇村開始；舊存檔在晨光村的角色到維多利亞港
      return AL[id] || id; }
    G.enterMap = function (id, portal) { mkDrops(); if (G.me) MW.MIGRATE_ITEMS(G.me); if (/^__sc:/.test(String(id))) { MW.PSCR_RUN && MW.PSCR_RUN(String(id).slice(5), portal); return; } id = real(id); var M = MW.MAPS[id]; if (!M) return; if (M.ms && !(MS.data[M.ms] && MS.data[M.ms]._ok)) { /* 原著沒有載入提示：畫面黑著等（mw-portal.js） */ MS.load(M.ms).then(function () { if (MS.data[M.ms]) go(id, portal); }); return; } return go(id, portal); };
    // 原著：死亡後回到該地圖的 returnMap，HP 回到 50（MP 不變）、所有增益效果消失；用了護身符則 HP、MP 各補 30%
    G.revive = function () { var me = G.me, M = G.map; me.hp = G.charm ? Math.min(G.hpMax(), me.hp + Math.ceil(G.hpMax() * 0.3)) : Math.min(G.hpMax(), 50); if (G.charm) me.mp = Math.min(G.mpMax(), me.mp + Math.ceil(G.mpMax() * 0.3)); G.charm = 0; me.buffs = []; G.pl.dead = false; G.pl.inv = 2; G.enterMap((M && M.ret) || (/^pq/.test(G.mapId) ? '103000000' : G.mapId)); };
  }, 50);
  // 原著：怪物在整條相連的平台上走動（不是只在一小塊踏板上）；相連且高低差小的踏板合併成活動範圍
  var hook3 = setInterval(function () { var G = MW.G; if (!G || !G.spawnMob) return; clearInterval(hook3); var s0 = G.spawnMob;
    G.spawnMob = function () { var m = s0.apply(this, arguments); if (!m || !G.map || !G.map.ms) return m; var x0 = m.x0 - 15, x1 = m.x1 + 15, y = m.y, go = true;
      while (go) { go = false; G.segs.forEach(function (s) { if (Math.abs(s.y - y) <= 6) { if (s.x1 >= x0 - 2 && s.x0 < x0) { x0 = s.x0; go = true; } if (s.x0 <= x1 + 2 && s.x1 > x1) { x1 = s.x1; go = true; } } }); }
      m.x0 = x0 + 15; m.x1 = x1 - 15; return m; }; }, 50);
  // 原著的牆是一條連起來的線；地圖資料把一面牆切成好幾段，段和段的接縫會被穿過去 → 先把同一面牆接回一整條
  //   正面（-1＝左、1＝右、0＝兩面都擋）：牆頂接著的地面在哪邊，正面就在另一邊；沒有的話看牆底接的地面（正面跟它同一邊）
  function walls(D) { if (D._wm) return D._wm; var by = {}, out = [];
    D.wall.forEach(function (w) { (by[w[0]] = by[w[0]] || []).push([Math.min(w[1], w[2]), Math.max(w[1], w[2])]); });
    function side(x, y) { for (var i = 0; i < D.fh.length; i++) { var f = D.fh[i]; if (f[0] === x && f[1] === y) return Math.sign(f[2] - x); if (f[2] === x && f[3] === y) return Math.sign(f[0] - x); } return 0; }
    Object.keys(by).forEach(function (k) { var x = +k, L = by[k].sort(function (a, b) { return a[0] - b[0]; }), cur = null;
      L.forEach(function (r) { if (cur && r[0] <= cur[1]) cur[1] = Math.max(cur[1], r[1]); else { cur = [r[0], r[1]]; out.push([x, cur]); } }); });
    D._wm = out.map(function (o) { var x = o[0], t = side(x, o[1][0]), b = side(x, o[1][1]); return [x, o[1][0], o[1][1], t ? -t : b]; }); return D._wm; }
  // 原著的牆：走路時不能穿過牆
  var hook2 = setInterval(function () { var G = MW.G; if (!G || !G.update) return; clearInterval(hook2); var u0 = G.update;
    G.update = function (dt) { var P = G.pl, ox = P.x, oy = P.y; u0.apply(this, arguments); var M = G.map, D = M && M.ms && MS.data[M.ms]; if (!D || !P) return;
      // 原著地圖兩側是邊界：不能走出最左、最右的地面（避免從地圖邊緣掉下去）
      if (G.segs.length && G.xr !== G.segs) { G.xr = G.segs; G.xlo = Math.min.apply(null, G.segs.map(function (s) { return s.x0; })); G.xhi = Math.max.apply(null, G.segs.map(function (s) { return s.x1; })); }
      if (P.x < G.xlo + 10) { P.x = G.xlo + 10; P.vx = Math.max(0, P.vx); } else if (P.x > G.xhi - 10) { P.x = G.xhi - 10; P.vx = Math.min(0, P.vx); }
      if (P.rope || P.x === ox) return;
      var bx = MS.wallX(D, ox, oy, P.x, P.y, P.seg); if (bx != null) { P.x = bx; P.vx = 0; } }; G._wh = 1; }, 50);
  // 牆的判定（玩家、電腦隊員共用）：撞到就回傳停下來的 x，沒撞到回傳 null
  MS.wallX = function (D, ox, oy, x, y, seg) { var W = walls(D);
    for (var i = 0; i < W.length; i++) { var w = W[i], wx = w[0], top = w[1], bot = w[2]; if (x === ox || (ox - wx) * (x - wx) > 0) continue;
      // 原著：走在地上只會被「從腳下這層地面往上長」的牆擋住；在空中只會被牆的正面擋住（從背面可以穿過），這一步的起點或終點在牆的高度內就算撞到；剛好站在牆線上（走到牆邊被擋住）往背面跳也算撞到
      var inY = function (v) { return v > top + 1 && v < bot - 1; };
      var hit = seg ? Math.abs(bot - y) <= 3 && top < y - 3 : (inY(y) || inY(oy)) && (!w[3] || Math.sign(ox - wx) === w[3] || ox === wx);
      if (hit && seg && seg.x0 < wx - 2 && seg.x1 > wx + 2) hit = false;
      if (hit) return wx - Math.sign(x - ox); } return null; };
  // 原著：落地是用「這一格移動的路線」和踏板線段求交點；斜坡被切成小台階後，斜著落下可能從台階的縫穿過去 → 用原著的踏板線再檢查一次
  var hook4 = setInterval(function () { var G = MW.G; if (!G || !G._wh) return; clearInterval(hook4); var u1 = G.update, LN = null, LD = null;
    function lines(D) { if (LD === D) return LN; LD = D; LN = D.fh.filter(function (f) { return f[0] !== f[2]; }).map(function (f) { return f[0] < f[2] ? f : [f[2], f[3], f[0], f[1]]; }); return LN; }
    function yl(g, x) { x = Math.max(g[0], Math.min(g[2], x)); return g[1] + (g[3] - g[1]) * (x - g[0]) / (g[2] - g[0]); }
    G.update = function (dt) { var P = G.pl, ox = P && P.x, oy = P && P.y, ws = P && P.seg, r = u1.apply(this, arguments); var M = G.map, D = M && M.ms && MS.data[M.ms];
      if (G.noLand || !D || !P || P.seg || P.rope || P.dead || P.vy < 0 || P.y <= oy) return r;
      var best = null, by = 1e9, di = P.dropIgnore; lines(D).forEach(function (g) { var tl = ws ? 0 : 0.5; if (P.x < g[0] - tl || P.x > g[2] + tl) return;   /* 剛從地面走出邊緣：不能再踩回原本那條 */ var yn = yl(g, P.x);
        if (oy > yl(g, ox) + 0.5 || P.y < yn - 0.01 || yn >= by) return;
        if (di && di.x0 >= g[0] - 1 && di.x1 <= g[2] + 1 && Math.abs(yl(g, (di.x0 + di.x1) / 2) - di.y) <= 2.5) return;   // 正在往下跳穿過的那層
        best = g; by = yn; });
      if (!best) return r; var sg = null, sd = 1e9; G.segs.forEach(function (s) { if (s === di) return; var dx = P.x < s.x0 ? s.x0 - P.x : P.x > s.x1 ? P.x - s.x1 : 0, d = dx * 4 + Math.abs(s.y - by); if (dx <= 2 && Math.abs(s.y - by) <= 3 && d < sd) { sd = d; sg = s; } });
      if (sg) { P.seg = sg; P.y = sg.y; P.vy = 0; if (P.x < sg.x0) P.x = sg.x0; else if (P.x > sg.x1) P.x = sg.x1; } return r; }; }, 50);
  // ---------- 畫 ----------
  function frame(s, t) { var tot = 0, i; for (i = 0; i < s.length; i++) tot += s[i][3]; if (s.length < 2) return [s[0], 0]; var ms = (t * 1000) % tot; for (i = 0; i < s.length; i++) { if (ms < s[i][3]) return [s[i], ms / s[i][3]]; ms -= s[i][3]; } return [s[0], 0]; }
  function envFrame(s, ms, rep) { var a = 0, i, L, tot = 0, m2;
    for (i = 0; i < Math.min(rep, s.length); i++) { if (ms < a + s[i][3]) return [s[i], (ms - a) / s[i][3]]; a += s[i][3]; }
    L = s.slice(rep); if (!L.length) L = s; L.forEach(function (f) { tot += f[3]; }); m2 = (ms - a) % (tot || 1);
    for (i = 0; i < L.length; i++) { if (m2 < L[i][3]) return [L[i], m2 / L[i][3]]; m2 -= L[i][3]; } return [L[0], 0]; }
  function drawS(c, D, s, t, x, y, flip, fp0) { var fp = fp0 || frame(s, t), f = fp[0]; if (!f) return; var im = img(D, f[0]); if (!im.complete) return;
    var al = f.length > 4 ? (f[4] + (f[5] - f[4]) * fp[1]) / 255 : 1;
    if (flip) { c.save(); c.translate(x, y); c.scale(-1, 1); if (al < 1) c.globalAlpha *= al; c.drawImage(im, -f[1], -f[2]); c.restore(); }
    else if (al < 1) { var a0 = c.globalAlpha; c.globalAlpha = a0 * al; c.drawImage(im, x - f[1], y - f[2]); c.globalAlpha = a0; } else c.drawImage(im, x - f[1], y - f[2]); }
  // 背景（螢幕座標）：front＝0 畫在最後面，front＝1 畫在角色前面
  // 原著背景（照原著用戶端的算法）：
  //   一般：畫面位置 = x + (鏡頭左邊＋畫面寬/2)×(100＋rx)/100 − 鏡頭左邊（rx＝−100 黏在地圖上，0 黏在畫面上，中間值是遠景視差）；y 同理用 ry
  //   type 4、6 橫向自動捲動、5、7 直向自動捲動：每秒 rx×5（ry×5）像素；type 1、3、4、6、7 橫向平鋪，2、3、5、6、7 直向平鋪（間隔 cx／cy，0＝圖寬高）
  //   畫面比原著 800×600 大時：越黏在畫面上的背景放得越大（才蓋得滿），黏在地圖上的保持原尺寸
  var HT = { 1: 1, 3: 1, 4: 1, 6: 1, 7: 1 }, VT = { 2: 1, 3: 1, 5: 1, 6: 1, 7: 1 }, HS = { 4: 1, 6: 1 }, VS = { 5: 1, 7: 1 };
  MS.back = function (c, front) {
    var G = MW.G, R = MW.R, D = MS.data[G.map.ms]; if (!D) { c.fillStyle = '#0a0a14'; c.fillRect(0, 0, R.vw, R.vh); return; }
    if (!front) { c.fillStyle = '#000'; c.fillRect(0, 0, R.vw, R.vh); }
    var W = R.vw, H = R.vh, off = D.off || { x: 0, y: 0 }, camL = G.cam.x - W / 2 + off.x, camT = G.cam.y - H / 2 + off.y, t = G.t, k = Math.max(W / 800, H / 600);
    c.imageSmoothingEnabled = false;
    D.bg.forEach(function (b) { if (!!b.fr !== !!front) return; var T = b.t, seq = D.seq[b.s]; if (!seq || !seq[0]) return;
      var still = function (tiled, r) { return tiled ? 1 : Math.max(0, Math.min(1, 1 + r / 100)); }, m = k <= 1 ? 1 : 1 + (k - 1) * Math.min(still(HT[T], b.rx), still(VT[T], b.ry));
      var x = HS[T] ? b.x + t * b.rx * 5 - camL : b.x + (camL + W / 2) * (100 + b.rx) / 100 - camL;
      var y = VS[T] ? b.y + t * b.ry * 5 - camT : b.y + (camT + H / 2) * (100 + b.ry) / 100 - camT;
      x += (m - 1) * b.x; y += (m - 1) * b.y;
      var f0 = seq[0], ox = b.f ? (b.w - f0[1]) : f0[1], oy = f0[2], sx = (b.cx || b.w) * m, sy2 = (b.cy || b.h) * m, xs = [x], ys = [y], i;
      if (HT[T] && sx > 0) { xs = []; for (i = (((x - ox * m) % sx) + sx) % sx - sx + ox * m; i - ox * m < W; i += sx) xs.push(i); if (xs.length > 80) return; }
      if (VT[T] && sy2 > 0) { ys = []; for (i = (((y - oy * m) % sy2) + sy2) % sy2 - sy2 + oy * m; i - oy * m < H; i += sy2) ys.push(i); if (ys.length > 80) return; }
      var a0 = c.globalAlpha; c.globalAlpha = (b.a == null ? 255 : b.a) / 255;
      xs.forEach(function (ax) { ys.forEach(function (ay) { if (m === 1) drawS(c, D, seq, t, Math.round(ax), Math.round(ay), b.f); else { c.save(); c.translate(ax, ay); c.scale(m, m); drawS(c, D, seq, t, 0, 0, b.f); c.restore(); } }); });
      c.globalAlpha = a0; });
  };
  // 物件、地形圖塊（世界座標，只畫畫面內）＋看得到的傳送點
  // 原著：箱子（reactor）畫在離它最近的地面那一層（量到每段地面的中點）
  MS.pageNear = function (x, y) { var G = MW.G, D = MS.data[G.map.ms], FL = D && (window.MW_FHL || {})[D.id]; if (!FL || !FL[0]) return 7; var best = 7, bd = 1e18;
    D.fh.forEach(function (f, i) { if (Math.abs(f[2] - f[0]) < 8) return; var dx = (f[0] + f[2]) / 2 - x, dy = (f[1] + f[3]) / 2 - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = +FL[0][i]; } }); return best; };
  // l＝0～7：只畫那一層（原著一層一層畫，中間插入站在那層的角色、怪物）；l＝'p'：只畫傳送點；不給：全部
  MS.world = function (c, l) {
    var G = MW.G, R = MW.R, D = MS.data[G.map.ms]; if (!D) return; var t = G.t, x0 = G.cam.x - R.vw / 2 - 200, x1 = G.cam.x + R.vw / 2 + 200, y0 = G.cam.y - R.vh / 2 - 200, y1 = G.cam.y + R.vh / 2 + 200;
    c.imageSmoothingEnabled = false;
    if (l !== 'p') for (var i = 0; i < D.dr.length; i++) { var d = D.dr[i]; if (l != null && d[6] !== l) continue; if (d[0] + d[4] < x0 || d[0] - d[4] > x1 || d[1] + d[5] < y0 || d[1] - d[5] > y1) continue;
      if (d[7]) { var t0 = MS.env[D.id + '/' + d[7]]; if (t0 != null) drawS(c, D, D.seq[d[3]], t, d[0], d[1], d[2], envFrame(D.seq[d[3]], (t - t0) * 1000, d[8] || 0)); continue; }   // 原著：有名字的物件平常隱藏，叫出來後先播一次開頭，再從 repeat 那格循環
      drawS(c, D, D.seq[d[3]], t, d[0], d[1], d[2]); }
    if (l != null && l !== 'p') { c.imageSmoothingEnabled = true; return; }
    var PV = (G.map.portals || []).filter(function (p) { return !p.hid; }).concat((G.map.scp || []).filter(function (p) { return !p.hid; }));
    if (!(MW.R.portal && MW.R.portal(c, PV)))
    PV.forEach(function (p) { var tt = G.t * 3; c.save(); c.translate(p.x, p.y - 34); for (var k = 0; k < 3; k++) { c.strokeStyle = 'rgba(' + [120, 200, 255][k % 3] + ',220,255,' + (0.8 - k * 0.2) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 16 + k * 5 + Math.sin(tt + k) * 2, 30 + k * 4, 0, 0, Math.PI * 2); c.stroke(); } c.restore(); });
    c.imageSmoothingEnabled = true;
  };
})();
