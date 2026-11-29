// ==========================================================================
// 原著地圖：維多利亞港、弓箭手村、魔法森林、墮落城市、弓箭手村狩獵場 I、II、組隊任務（素材在 mw-map-<id>.js，進地圖時才下載）
//   畫法照原著：背景依 rx／ry 視差、type 決定平鋪與自動捲動；物件與地形圖塊照原本順序畫（含動畫）
//   走路判定：原著踏板線；斜坡切成每段高低差不超過 2 像素的小平台給遊戲物理用
// ==========================================================================
(function () {
  var MW = window.MW, MS = MW.MSMAP = { data: {} };
  window.MW_MAP_ADD = function (o) { MS.data[o.id] = o; };
  // 地圖資料（連接：嫩葉原野 → 維多利亞港 → 弓箭手村 → 魔法森林 → 墮落城市）
  var LIST = [['lith', '維多利亞港'], ['henesys', '弓箭手村'], ['ellinia', '魔法森林'], ['kerning', '墮落城市']];
  LIST.forEach(function (x, i) { MW.MAPS[x[0]] = { n: x[1], ms: x[0], w: 2000, h: 1000, safe: 1, spawnAt: [100, 100], ground: [], plat: [], ropes: [], portals: [], npcs: [], deco: [],
    prev: i ? LIST[i - 1][0] : 'field1', next: LIST[i + 1] ? LIST[i + 1][0] : null }; });
  // 原著狩獵地圖（MapleStory.io 下載的地圖圖；傳送點照原著：弓箭手村 ↔ 狩獵場 I ↔ II；III 已移除）
  [['hg1', '104040000', '弓箭手村狩獵場 I'], ['hg2', '104040001', '弓箭手村狩獵場 II'], ['mush', '100000005', '別人的家']].forEach(function (x) {
    MW.MAPS[x[0]] = { n: x[2], ms: x[1], w: 2000, h: 1000, spawnAt: [100, 100], ground: [], plat: [], ropes: [], portals: [], npcs: [], deco: [], spawns: [] }; });
  // 勇士之部落、周邊練功地圖、螞蟻洞（mw_dl7 下載；地圖不大，連接：勇士之部落 → 西部岩山 I → 野豬的領土 II → 危險峽谷 II → 奇幻村 → 螞蟻洞 II → 菇菇洞穴）
  [['perion', '102000000', '勇士之部落', 1], ['p1', '102020000', '西部岩山 I'], ['p2', '101030001', '野豬的領土 II'], ['p3', '106000002', '危險峽谷 II'], ['sleepy', '105040300', '奇幻村', 1], ['ant2', '105050100', '螞蟻洞 II'], ['antc', '105050101', '菇菇洞穴']].forEach(function (x) {
    MW.MAPS[x[0]] = { n: x[2], ms: x[1], town: x[3] || 0, w: 2000, h: 1000, spawnAt: [100, 100], ground: [], plat: [], ropes: [], portals: [], npcs: [], deco: [], spawns: [] }; });
  // 地圖之間的傳送點（原著的通道有些通往遊戲沒有的地圖，改接成一條路；'西' 表示放在地圖西邊出口）
  var LINK = { perion: [['west00', 'p1', 'east00']], p1: [['east00', 'perion', 'west00'], ['west00', 'p2', 'out00']], p2: [['out00', 'p1', 'west00'], ['西', 'p3', 'out00']],
    p3: [['out00', 'p2', '西'], ['西', 'sleepy', 'west00']], sleepy: [['west00', 'p3', '西'], ['east00', 'ant2', 'west00']], ant2: [['west00', 'sleepy', 'east00'], ['MD00', 'antc', 'out00']], antc: [['out00', 'ant2', 'MD00']] };
  // 計程車司機（原著 NPC 1002007／1012000／1032000／1052016；車資照原著 HeavenMS，初心者 1/10）
  MW.MWA_npcOk = function (k) { var N = MW.NPCS[k]; return !!(N && window.MWA.npcs[N.art]); };
  [['o1002007', 'lith'], ['o1012000', 'henesys'], ['o1032000', 'ellinia'], ['o1052016', 'kerning'], ['o1022001', 'perion']].forEach(function (x) { if (!MW.NPCS[x[0]]) MW.NPCS[x[0]] = { n: '計程車', art: x[0], say: ['要去哪裡呢？我可以載你到維多利亞島上的其他村莊。'] }; MW.NPCS[x[0]].taxi = x[1]; });
  MW.TAXI = { lith: { henesys: 1000, ellinia: 800, kerning: 1000, perion: 1200, sleepy: 1200 }, henesys: { lith: 1000, ellinia: 800, kerning: 1000, perion: 1000, sleepy: 1200 }, ellinia: { lith: 1000, henesys: 1000, kerning: 1000, perion: 1000, sleepy: 1200 },
    kerning: { lith: 1000, henesys: 1000, ellinia: 800, perion: 1000, sleepy: 1200 }, perion: { lith: 1200, henesys: 1000, ellinia: 1000, kerning: 1000, sleepy: 1200 } };
  var MSID = { 100000000: 'henesys', 104040000: 'hg1', 104040001: 'hg2', 100000005: 'mush', 102000000: 'perion', 102020000: 'p1', 101030001: 'p2', 106000002: 'p3', 105050100: 'ant2', 105040300: 'sleepy', 105050101: 'antc' };
  // 原著怪物編號 → 遊戲怪物（沒有原著圖的妖精、活動怪物不放）
  var MOBID = { 1110101: 'darkstump', 2230102: 'wildboar', 3210100: 'fireboar', 2230101: 'zombie', 2130100: 'darkaxe', 2230131: 'azombie', 100100: 'frog', 100101: 'opossum', 120100: 'spore', 130101: 'slimeG', 130100: 'stump', 1210102: 'slimeB', 1110100: 'slimeR', 2110200: 'pqHorny', 9300000: 'pqNecki', 9300001: 'pqLig', 9300002: 'pqEye', 9300003: 'pqKing', 6130101: 'slimeP', 1210100: 'pig', 1210101: 'ribbonpig' };
  // 勇士之部落、螞蟻洞的原著怪物（數值照原著 Mob.wz；掉寶照原著 HeavenMS，裝備先對應遊戲現有道具）
  MW.MOBS.darkstump = { n: '黑木妖', id: 1110101, lv: 10, hp: 250, exp: 18, atk: 65, def: 20, speed: 30, ai: 'walk', art: 'ms_darkstump', resp: 7 };
  MW.DROPS.darkstump = {'meso': [20, 30], 'mesoP': 40.0, 'items': [['potR', 2.0, 1, 1], ['hBand', 0.3, 1, 1], ['tVest', 0.16, 1, 1], ['bPants', 0.16, 1, 1], ['o4010001', 0.9, 1, 1], ['o4020000', 0.9, 1, 1], ['wStaff', 0.07, 1, 1], ['wBlade', 0.07, 1, 1], ['potO', 2.0, 1, 1], ['potB', 2.0, 1, 1], ['wKnuckle', 0.05, 1, 1]]};
  MW.MOBS.wildboar = { n: '野豬', id: 2230102, lv: 25, hp: 550, exp: 42, atk: 90, def: 20, speed: 100, ai: 'walk', art: 'ms_wildboar', resp: 7 };
  MW.DROPS.wildboar = {'meso': [44, 66], 'mesoP': 40.0, 'items': [['potO', 2.0, 1, 1], ['tVest', 0.37, 1, 1], ['bPants', 0.31, 1, 1], ['o4010003', 0.9, 1, 1], ['o4020004', 0.9, 1, 1], ['hBand', 0.52, 1, 1], ['potB', 2.0, 1, 1], ['sBoots', 0.3, 1, 1], ['wBlade', 0.07, 1, 1], ['wStaff', 0.07, 1, 1], ['wBow', 0.31, 1, 1], ['gGlove', 0.1, 1, 1], ['wClaw', 0.14, 1, 1]]};
  MW.MOBS.fireboar = { n: '火焰野豬', id: 3210100, lv: 32, hp: 1000, exp: 60, atk: 110, def: 40, speed: 100, ai: 'walk', art: 'ms_fireboar', resp: 7 };
  MW.DROPS.fireboar = {'meso': [76, 114], 'mesoP': 40.0, 'items': [['potW', 2.0, 1, 1], ['potB', 2.0, 1, 1], ['o4020000', 0.9, 1, 1], ['o4010001', 0.9, 1, 1], ['o4020007', 0.9, 1, 1], ['wBow', 0.1, 1, 1], ['tVest', 0.15, 1, 1], ['bPants', 0.08, 1, 1], ['gGlove', 0.2, 1, 1], ['sBoots', 0.24, 1, 1], ['wClaw', 0.12, 1, 1], ['hBand', 0.3, 1, 1], ['wStaff', 0.21, 1, 1], ['o4010002', 0.9, 1, 1], ['potO', 2.0, 1, 1]]};
  MW.MOBS.zombie = { n: '殭屍菇菇', id: 2230101, lv: 24, hp: 500, exp: 42, atk: 95, def: 20, speed: 100, ai: 'walk', art: 'ms_zombie', resp: 7 };
  MW.DROPS.zombie = {'meso': [44, 66], 'mesoP': 40.0, 'items': [['potO', 2.0, 1, 1], ['scW10', 0.03, 1, 1], ['wBow', 0.05, 1, 1], ['o4010002', 0.9, 1, 1], ['o4020003', 0.9, 1, 1], ['hBand', 0.37, 1, 1], ['potB', 2.0, 1, 1], ['tVest', 0.53, 1, 1], ['bPants', 0.16, 1, 1], ['wStaff', 0.07, 1, 1], ['o4010003', 0.9, 1, 1], ['potW', 2.0, 1, 1], ['gGlove', 0.17, 1, 1], ['wClaw', 0.07, 1, 1], ['wKnuckle', 0.07, 1, 1]]};
  MW.MOBS.darkaxe = { n: '黑斧木妖', id: 2130100, lv: 22, hp: 550, exp: 38, atk: 85, def: 50, speed: 50, ai: 'walk', art: 'ms_darkaxe', resp: 7 };
  MW.DROPS.darkaxe = {'meso': [40, 60], 'mesoP': 40.0, 'items': [['potO', 2.0, 1, 1], ['scW10', 0.06, 1, 1], ['tVest', 0.22, 1, 1], ['bPants', 0.16, 1, 1], ['o4010001', 0.9, 1, 1], ['o4020007', 0.9, 1, 1], ['potB', 2.0, 1, 1], ['wClaw', 0.15, 1, 1], ['sBoots', 0.16, 1, 1], ['hBand', 0.3, 1, 1], ['scW100', 0.03, 1, 1]]};
  MW.MOBS.azombie = { n: '憤怒的殭屍菇菇', id: 2230131, lv: 24, hp: 500, exp: 42, atk: 95, def: 20, speed: 100, ai: 'walk', art: 'ms_azombie', resp: 7 };
  MW.DROPS.azombie = {'meso': [66, 97], 'mesoP': 40.0, 'items': [['potO', 2.0, 1, 1], ['scW10', 0.03, 1, 1], ['wBow', 0.05, 1, 1], ['o4010002', 0.9, 1, 1], ['o4020003', 0.9, 1, 1], ['hBand', 0.3, 1, 1], ['potB', 2.0, 1, 1], ['tVest', 0.46, 1, 1], ['bPants', 0.16, 1, 1], ['wStaff', 0.07, 1, 1], ['o4010003', 0.9, 1, 1], ['potW', 2.0, 1, 1], ['gGlove', 0.1, 1, 1]]};
  if (MW.MOBACC) { var AC = {"1110101":[42,0],"2230102":[50,8],"3210100":[60,10],"2230101":[50,8],"2130100":[45,7],"2230131":[50,8]}; for (var ak in AC) MW.MOBACC[ak] = AC[ak]; }
  if (MW.MAPS.field1 && !MW.MAPS.field1.portals.some(function (p) { return p.to === 'lith'; })) MW.MAPS.field1.portals.push({ id: 'east', x: 3540, y: 960, to: 'lith', tp: 'west' });
  // 分層加倍：怪物高度相差 45 像素以內算同一層；同一個位置左右錯開多放幾隻
  MS.dens = function (L) { var ys = L.map(function (s) { return s[2]; }).sort(function (a, b) { return b - a; }), lay = [];
    ys.forEach(function (y) { if (!lay.length || lay[lay.length - 1] - y > 45) lay.push(y); });
    function k(y) { for (var i = 0; i < lay.length; i++) if (Math.abs(lay[i] - y) <= 45 || i === lay.length - 1) return [1, 3, 5][i] || 1; return 1; }
    var add = []; L.forEach(function (sp) { if ((MW.MOBS[sp[0]] || {}).boss) return; for (var j = 1; j < k(sp[2]); j++) add.push([sp[0], sp[1] + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 22, sp[2]]); }); return L.concat(add); };
  if (MW.MAPS.field1 && !MW.MAPS.field1.densOk) { MW.MAPS.field1.spawns = MS.dens(MW.MAPS.field1.spawns); MW.MAPS.field1.densOk = 1; }
  var loading = {};
  MS.load = function (id) {
    if (MS.data[id]) return Promise.resolve();
    if (!loading[id]) loading[id] = new Promise(function (r) { var s = document.createElement('script'); s.src = 'mw-map-' + id + '.js?v=20'; s.onload = function () { r(); }; s.onerror = function () { delete loading[id]; r(); }; document.head.appendChild(s); })
      .then(function () { var D = MS.data[id]; if (!D) return; Object.keys(MW.MAPS).forEach(function (k) { if (MW.MAPS[k].ms === id) build(k, D); }); var ks = Object.keys(D.img); return Promise.all(ks.map(function (k) { var i = img(D, k); return i.decode ? i.decode().catch(function () { }) : null; })); });
    return loading[id];
  };
  var IM = {};
  function img(D, k) { var q = D.id + k, i = IM[q]; if (!i) { i = IM[q] = new Image(); i.src = D.img[k]; } return i; }
  function sy(f, x) { return f[1] + (f[3] - f[1]) * (x - f[0]) / ((f[2] - f[0]) || 1); }
  // 踏板線 → 遊戲的平台（斜坡切小段）；最下面沒有其他踏板的當地面（不能往下跳）
  function build(id, D) {
    var M = MW.MAPS[id], segs = [];
    M.w = D.w; M.h = D.h + 120;
    D.fh.forEach(function (f) { var x0 = Math.min(f[0], f[2]), x1 = Math.max(f[0], f[2]); if (x1 - x0 < 1) return;
      var dy = Math.abs(f[3] - f[1]), n = Math.max(1, Math.ceil(dy / 2)), w = (x1 - x0) / n;
      for (var i = 0; i < n; i++) { var a = x0 + i * w, b = x0 + (i + 1) * w; segs.push([Math.round(a), Math.round(b) + (i < n - 1 ? 0 : 0), Math.round(sy(f, (a + b) / 2))]); } });
    // 只保留左半邊的地圖（維多利亞港、弓箭手村）：右半邊的地面、繩子拿掉，地圖寬度砍半
    var CUT = { lith: 0.5, henesys: 0.5, kerning: 0.5 }[id], cutX = CUT ? Math.round(D.w * CUT) : 0;
    // 很高的地圖（魔法森林、勇士之部落）改砍高度：上半部的地面、繩子拿掉，只留下半部
    var cutY = { ellinia: 2550, perion: 1300 }[id] || 0; M.y0 = cutY;
    if (cutY) segs = segs.filter(function (s) { return s[2] >= cutY + 20; });
    if (cutX) { segs = segs.filter(function (s) { return s[0] < cutX - 20; }).map(function (s) { return [s[0], Math.min(s[1], cutX), s[2]]; }); M.w = cutX; }
    function below(s) { var cx = (s[0] + s[1]) / 2; return segs.some(function (t) { return t !== s && cx >= t[0] && cx <= t[1] && t[2] > s[2] + 4; }); }
    M.ground = []; M.plat = []; segs.forEach(function (s) { (below(s) ? M.plat : M.ground).push(s); });
    M.ropes = D.rope.filter(function (r) { return (!cutX || r[0] < cutX - 10) && r[2] > cutY + 30; }).map(function (r) { return [r[0], Math.max(r[1], cutY + 20), r[2], r[3] === 'ladder' ? 'ladder' : 'rope']; });
    // 出入口：兩端最低處附近的踏板
    function edge(dir) { var lo = cutY ? D.h - 600 : D.h * 0.45, best = null;
      segs.forEach(function (s) { if (s[2] < lo && segs.some(function (t) { return t[2] >= lo; })) return; var x = dir < 0 ? s[0] + 40 : s[1] - 40; if (s[1] - s[0] < 60) return; if (!best || (dir < 0 ? x < best[0] : x > best[0])) best = [x, s[2]]; });
      return best || [D.spawn[0], D.spawn[1]]; }
    var W = edge(-1), E = edge(1);
    if (id === 'ellinia') { W = [90, 4856]; E = [2690, 4858]; }   // 魔法森林砍高度後：出入口放在最下層地面的兩端
    M.portals = [{ id: 'west', x: W[0], y: W[1], to: M.prev, tp: 'east' }];
    if (M.next) M.portals.push({ id: 'east', x: E[0], y: E[1], to: M.next, tp: 'west' });
    M.spawnAt = [D.spawn[0], D.spawn[1]];
    if (D.spawn[1] < cutY) { var sp0 = { perion: [990, 2474] }[id] || [W[0], W[1]]; M.spawnAt = sp0; }   // 原著出生點在砍掉的上半部
    if (D.bgm) M.bgm = 'bgm-' + D.bgm.split('/').pop().toLowerCase() + '.mp3';
    // 下載的原著地圖：傳送點、怪物、嚮導照原著位置
    if (D.life) { var L = D.life; M.sp = {};
      L.portals.forEach(function (p) { M.sp[p[0]] = [p[4], p[5]]; });
      M.portals = L.portals.filter(function (p) { return p[2] !== 999999999 && (String(p[2]) === D.id || (!M.pq && MSID[p[2]])); })   // 組隊任務只留同一張地圖裡的傳送點（過關照原著由嚮導判定）
        .map(function (p) { return { id: p[0], x: p[4], y: p[5], to: String(p[2]) === D.id ? id : MSID[p[2]], tp: p[3] }; });
      // 菇菇王的家（原著 100000005）：原著出口通往豬的公園 II（遊戲沒有），改回弓箭手村
      if (id === 'mush') L.portals.forEach(function (p) { if (p[0] === 'out00') M.portals.push({ id: 'out00', x: p[4], y: p[5], to: 'henesys', tp: 'mushin' }); });
      M.spawns = L.mobs.filter(function (x) { return MOBID[x[0]]; }).map(function (x) { return [MOBID[x[0]], x[1], x[2]]; });
      // 怪物密集度：所有練功地圖、頭目地圖（含組隊任務第 1、5 關）由下往上數，第 1 層 1 倍、第 2 層 3 倍、第 3 層 5 倍，更上面維持 1 倍（頭目本身只放 1 隻）
      if (!M.pq || M.pq === 1 || M.pq === 5) M.spawns = MS.dens(M.spawns);
      if (M.pq) { var g = L.npcs.filter(function (n) { return n[0] === (M.pq === 6 ? 9020002 : 9020001); })[0]; if (g) M.npcs = [['pqguide', g[1], g[2]]]; }
      M.safe = M.town ? 1 : 0; if (M.town) M.spawns = [];
      // 改接的通道：有原著傳送點就用原著位置，'西' 放在西邊出口
      (LINK[id] || []).forEach(function (k) { var xy = M.sp[k[0]] || W; if ((cutX && xy[0] > cutX - 40) || xy[1] < cutY) xy = W; M.portals = M.portals.filter(function (p) { return p.id !== k[0]; }); M.portals.push({ id: k[0], x: xy[0], y: xy[1], to: k[1], tp: k[2] }); M.sp[k[0]] = [xy[0], xy[1]]; });
      if (cutX) M.portals = M.portals.filter(function (p) { return p.x < cutX - 20; }); if (cutY) M.portals = M.portals.filter(function (p) { return p.y >= cutY; }); }
    // 原著 NPC（mw-ms-npc.js）：放到該城鎮，高度對到下方最近的踏板
    // 原著計程車（Regular Cab）：位置照原著換算；維多利亞港原著在東半邊（已砍掉），移到左半邊。司機圖要用 mw_dl5 下載，沒圖就先不放
    var TX = { lith: ['o1002007', 560, 1129], perion: ['o1022001', 990, 2474], henesys: ['o1012000', 717, 812], ellinia: ['o1032000', 1331, 4510], kerning: ['o1052016', 2300, 1595] }[id];   // 墮落城市原著 4296 在砍掉的右半邊，移到左半邊
    if (TX && MW.MWA_npcOk(TX[0]) && !(MW.MSNPC[id] || []).some(function (q) { return q[0] === TX[0]; })) MW.MSNPC[id] = (MW.MSNPC[id] || []).concat([TX]);
    ((MW.MSNPC || {})[id] || []).forEach(function (n) { if (M.npcs.some(function (q) { return q[0] === n[0]; })) return; if (!MW.MWA_npcOk(n[0])) return; var y = n[2], best = null;
      segs.forEach(function (s) { if (n[1] >= s[0] && n[1] <= s[1] && s[2] >= y - 40 && (!best || s[2] < best)) best = s[2]; }); M.npcs.push([n[0], n[1], best != null ? best : y]); });
    // 弓箭手村：往狩獵場 I 的傳送點（原著在村子西邊；放在西邊出口旁）
    if (id === 'henesys' && MW.MAPS.hg1 && !M.portals.some(function (p) { return p.to === 'hg1'; })) { var w0 = M.portals[0]; M.portals.push({ id: 'west00', x: w0.x + 160, y: w0.y, to: 'hg1', tp: 'east00' }); }
    if (id === 'henesys' && MW.MAPS.mush && !M.portals.some(function (p) { return p.to === 'mush'; })) { var w1 = M.portals[0]; M.portals.push({ id: 'mushin', x: w1.x + 320, y: w1.y, to: 'mush', tp: 'out00' }); }
  }
  // 進原著地圖前先下載素材
  var hook = setInterval(function () { var G = MW.G; if (!G || !G.enterMap) return; clearInterval(hook); var e0 = G.enterMap;
    function put(xy) { var P = G.pl; P.x = xy[0]; P.y = xy[1] - 2; P.vx = 0; P.vy = 0; P.seg = null; P.rope = null; G.cam.x = P.x; G.cam.y = P.y - 60; }
    function go(id, portal) { var M = MW.MAPS[id]; if (id === G.mapId && M && M.sp && M.sp[portal]) { put(M.sp[portal]); return; }   // 同一張地圖裡的傳送點：直接移過去
      var r = e0(id, portal); if (M && M.sp && portal && M.sp[portal] && !(M.portals || []).some(function (p) { return p.id === portal; })) put(M.sp[portal]);
      if (M && M.ms && MS.data[M.ms] && MS.data[M.ms].life && !M.pq) (M.spawns || []).forEach(function (s, i) { G.spawnT[i] = G.t; });   // 原著狩獵地圖：進地圖時怪物已經在
      return r; }
    G.enterMap = function (id, portal) { var M = MW.MAPS[id]; if (M && M.ms && !MS.data[M.ms]) { G.sys && G.sys('地圖載入中…'); MS.load(M.ms).then(function () { if (MS.data[M.ms]) go(id, portal); }); return; } return go(id, portal); }; }, 50);
  // 原著：怪物在整條相連的平台上走動（不是只在一小塊踏板上）；相連且高低差小的踏板合併成活動範圍
  var hook3 = setInterval(function () { var G = MW.G; if (!G || !G.spawnMob) return; clearInterval(hook3); var s0 = G.spawnMob;
    G.spawnMob = function () { var m = s0.apply(this, arguments); if (!m || !G.map || !G.map.ms) return m; var x0 = m.x0 - 15, x1 = m.x1 + 15, y = m.y, go = true;
      while (go) { go = false; G.segs.forEach(function (s) { if (Math.abs(s.y - y) <= 6) { if (s.x1 >= x0 - 2 && s.x0 < x0) { x0 = s.x0; go = true; } if (s.x0 <= x1 + 2 && s.x1 > x1) { x1 = s.x1; go = true; } } }); }
      m.x0 = x0 + 15; m.x1 = x1 - 15; return m; }; }, 50);
  // 原著的牆：走路時不能穿過牆
  var hook2 = setInterval(function () { var G = MW.G; if (!G || !G.update) return; clearInterval(hook2); var u0 = G.update;
    G.update = function (dt) { var P = G.pl, ox = P.x; u0.apply(this, arguments); var M = G.map, D = M && M.ms && MS.data[M.ms]; if (!D || !P) return;
      // 原著地圖兩側是邊界：不能走出最左、最右的地面（避免從地圖邊緣掉下去）
      if (G.segs.length && G.xr !== G.segs) { G.xr = G.segs; G.xlo = Math.min.apply(null, G.segs.map(function (s) { return s.x0; })); G.xhi = Math.max.apply(null, G.segs.map(function (s) { return s.x1; })); }
      if (P.x < G.xlo + 10) { P.x = G.xlo + 10; P.vx = Math.max(0, P.vx); } else if (P.x > G.xhi - 10) { P.x = G.xhi - 10; P.vx = Math.min(0, P.vx); }
      if (P.rope || P.x === ox) return;
      for (var i = 0; i < D.wall.length; i++) { var w = D.wall[i], wx = w[0], top = Math.min(w[1], w[2]), bot = Math.max(w[1], w[2]); if ((ox - wx) * (P.x - wx) > 0) continue;
        // 原著：走在地上只會被「從腳下這層地面往上長」的牆擋住（牆底剛好接在這層地面）；在空中則看腳的位置在不在牆的高度範圍內
        var hit = P.seg ? Math.abs(bot - P.y) <= 3 && top < P.y - 3 : P.y > top + 1 && P.y < bot - 1;
        // 腳下這塊地面本身就橫跨牆的位置（例如弓箭手村計程車旁的階梯下方），表示牆只是上方階梯的邊，不擋路
        if (hit && P.seg && P.seg.x0 < wx - 2 && P.seg.x1 > wx + 2) hit = false;
        if (hit) { P.x = wx - Math.sign(P.x - ox); P.vx = 0; break; } } }; }, 50);
  // ---------- 畫 ----------
  function frame(s, t) { var tot = 0, i; for (i = 0; i < s.length; i++) tot += s[i][3]; if (s.length < 2) return [s[0], 0]; var ms = (t * 1000) % tot; for (i = 0; i < s.length; i++) { if (ms < s[i][3]) return [s[i], ms / s[i][3]]; ms -= s[i][3]; } return [s[0], 0]; }
  function drawS(c, D, s, t, x, y, flip) { var fp = frame(s, t), f = fp[0]; if (!f) return; var im = img(D, f[0]); if (!im.complete) return;
    var al = f.length > 4 ? (f[4] + (f[5] - f[4]) * fp[1]) / 255 : 1;
    if (flip) { c.save(); c.translate(x, y); c.scale(-1, 1); if (al < 1) c.globalAlpha *= al; c.drawImage(im, -f[1], -f[2]); c.restore(); }
    else if (al < 1) { var a0 = c.globalAlpha; c.globalAlpha = a0 * al; c.drawImage(im, x - f[1], y - f[2]); c.globalAlpha = a0; } else c.drawImage(im, x - f[1], y - f[2]); }
  // 背景（螢幕座標）：front＝0 畫在最後面，front＝1 畫在角色前面
  MS.back = function (c, front) {
    var G = MW.G, R = MW.R, D = MS.data[G.map.ms]; if (!D) { c.fillStyle = '#0a0a14'; c.fillRect(0, 0, R.vw, R.vh); return; }
    if (!front) { c.fillStyle = '#000'; c.fillRect(0, 0, R.vw, R.vh); }
    var vw = R.vw, vh = R.vh, camX = G.cam.x - vw / 2, camY = G.cam.y - vh / 2, off = D.off || { x: 0, y: 0 }, t = G.t;
    c.imageSmoothingEnabled = false;
    D.bg.forEach(function (b) { if (!!b.fr !== !!front) return; var T = b.t, rX = [1, 3, 4, 6].indexOf(T) >= 0, rY = [2, 3, 5, 7].indexOf(T) >= 0, sx = b.cx || b.w, sy2 = b.cy || b.h;
      var x = b.x + vw / 2 - (camX + off.x + vw / 2) * b.rx / 100, y = b.y + vh / 2 - (camY + off.y + vh / 2) * b.ry / 100;
      if (T === 4 || T === 6) x = b.x + t * b.rx; if (T === 5 || T === 7) y = b.y + t * b.ry;   // 自動捲動
      var xs = rX ? Math.floor((-x - b.w) / sx) : 0, xe = rX ? Math.ceil((vw - x + b.w) / sx) : 0, ys = rY ? Math.floor((-y - b.h) / sy2) : 0, ye = rY ? Math.ceil((vh - y + b.h) / sy2) : 0;
      if (xe - xs > 60 || ye - ys > 60) return;
      var a0 = c.globalAlpha; c.globalAlpha = (b.a == null ? 255 : b.a) / 255;
      for (var xi = xs; xi <= xe; xi++) for (var yi = ys; yi <= ye; yi++) drawS(c, D, D.seq[b.s], t, Math.round(x + xi * sx), Math.round(y + yi * sy2), b.f);
      c.globalAlpha = a0; });
  };
  // 物件、地形圖塊（世界座標，只畫畫面內）＋傳送點
  MS.world = function (c) {
    var G = MW.G, R = MW.R, D = MS.data[G.map.ms]; if (!D) return; var t = G.t, x0 = G.cam.x - R.vw / 2 - 200, x1 = G.cam.x + R.vw / 2 + 200, y0 = G.cam.y - R.vh / 2 - 200, y1 = G.cam.y + R.vh / 2 + 200;
    c.imageSmoothingEnabled = false;
    for (var i = 0; i < D.dr.length; i++) { var d = D.dr[i]; if (d[0] + d[4] < x0 || d[0] - d[4] > x1 || d[1] + d[5] < y0 || d[1] - d[5] > y1) continue; drawS(c, D, D.seq[d[3]], t, d[0], d[1], d[2]); }
    if (!(MW.R.portal && MW.R.portal(c, G.map.portals)))
    (G.map.portals || []).forEach(function (p) { var tt = G.t * 3; c.save(); c.translate(p.x, p.y - 34); for (var k = 0; k < 3; k++) { c.strokeStyle = 'rgba(' + [120, 200, 255][k % 3] + ',220,255,' + (0.8 - k * 0.2) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 16 + k * 5 + Math.sin(tt + k) * 2, 30 + k * 4, 0, 0, Math.PI * 2); c.stroke(); } c.restore();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText('▲', p.x, p.y - 72 + Math.sin(G.t * 4) * 3); });
    c.imageSmoothingEnabled = true;
  };
})();
