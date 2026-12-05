// ==========================================================================
// 紙娃娃角色：直接用原著（MapleStory）的分層圖與拼裝規則
//   身體 body／手臂 arm／頭 head／臉 face（每種表情）／頭髮（hairOverHead、hair、hairShade、backHair…）
//   帽子、臉飾、眼飾、衣服、套服、褲子、鞋子、手套都是獨立圖層
//   拼裝：身體當原點，其他圖層用共同的掛點（navel、neck、brow、hand…）對齊；前後順序照原著 zmap
//   帽子遮頭髮照原著 vslot／smap；動作格數與每格毫秒直接用原著資料
//   素材在 mw-ms.js（核心）與 mw-ms-*.js（髮型、臉型、服裝，用到才載入）
// ==========================================================================
(function () {
  var MW = window.MW = window.MW || {}, S = window.MW_MS;
  var D = MW.DOLL = { ready: false };
  var AV = MW.AV = {};
  var B = S.base;
  // 遊戲動作 → 原著動作
  var ACT = { stand: 'stand1', walk: 'walk1', alert: 'alert', hit: 'alert', jump: 'jump', sit: 'sit', prone: 'prone', climb: 'ladder', rope: 'rope', slash: 'swingO1', cast: 'swingT1', shoot: 'shoot1', throw: 'swingO2', punch: 'swingO3', stab: 'stabO1', proneStab: 'proneStab', dead: 'dead' };
  var LOOP = { stand1: 1, walk1: 1, alert: 1, ladder: 1, rope: 1 };
  // 表情（原著 F1～F7 的表情鍵；hurt＝被打、blink＝眨眼）
  AV.EXPR = { smile: ['笑', 'smile'], troubled: ['困擾', 'troubled'], cry: ['哭', 'cry'], angry: ['生氣', 'angry'], bewildered: ['驚訝', 'bewildered'], stunned: ['暈', 'stunned'], wink: ['眨眼', 'wink'], love: ['愛心', 'love'], hurt: ['痛', 'hit'], blink: ['', 'blink'], dizzy: ['暈', 'stunned'], shock: ['驚訝', 'bewildered'], pain: ['痛', 'pain'] };
  AV.EXPR_KEYS = ['hurt', 'smile', 'troubled', 'cry', 'angry', 'bewildered', 'stunned'];   // 原著 F1～F7：被打、笑、困擾、哭、生氣、驚訝、暈（表情編號 1～7）
  // 原著膚色 7 種、染髮 8 色、眼睛顏色
  AV.SKIN = ['白皙', '小麥', '黝黑', '粉白', '灰藍', '淺綠', '雪白'];
  AV.HCOL = [['#2a2422', '黑'], ['#c0392b', '紅'], ['#e67e22', '橘'], ['#e8c54a', '金'], ['#3c9a5b', '綠'], ['#3a6fd8', '藍'], ['#8a4fd0', '紫'], ['#7a4a2a', '棕']];
  AV.ECOL = ['黑', '藍', '紅', '綠', '褐', '青', '紫', '紫晶', '白'];
  // 欄位：帽子、臉飾、眼飾、耳環、衣服（含套服）、褲子、鞋子、手套、披風（含翅膀）、盾牌、武器外觀；hair、face 另有髮型／臉型選單
  AV.SLOT = { cap: ['cap', '帽子'], acc: ['acc', '臉飾'], eye: ['eye', '眼飾'], ear: ['ear', '耳環'], top: ['top', '衣服'], bottom: ['bottom', '褲子'], shoes: ['shoes', '鞋子'], glove: ['glove', '手套'], cape: ['cape', '披風'], shield: ['shield', '盾牌'], wp: ['wp', '武器外觀'] };
  var NONE_OK = { cap: 1, acc: 1, eye: 1, ear: 1, shoes: 1, glove: 1, bottom: 1, cape: 1, shield: 1, wp: 1 };
  var IDX = S.idx;   // [類別, 名稱, 性別, 分包, 1=套服, 收藏 c/a/r, 原著編號, (武器類型)]
  function cat(id) { var x = IDX[id]; return x ? x[0] : null; }
  AV.isLong = function (id) { var x = IDX[id]; return !!(x && x[0] === 'top' && x[4] === 1); };
  AV.itemName = function (id) { var x = IDX[id]; return x ? x[1] + (x[5] === 'a' ? '（典藏）' : '') : ''; };
  function pre(id) { var i = String(id).lastIndexOf(':'); return i < 0 ? '' : String(id).slice(0, i + 1); }
  function nm(id) { return IDX[id] ? IDX[id][6] : +String(id).split(':').pop(); }
  // 道具清單（依性別；中性道具兩邊都有）
  // 特效較誇張的外觀（圖超過 90 像素，或有角色特效／武器特效／背後翅膀圖層）：不在捏角色選單，改在「造型」商城
  AV.FX = ["frieren:1082882", "frieren:1703726", "frieren:1703724", "frieren:1703723", "frieren:1703722", "archive:1006638", "archive:1004295", "archive:1103431", "archive:1103432", "archive:1103766", "archive:1103194", "archive:1103770", "archive:1052414", "archive:1051391", "archive:1709882", "archive:1709883", "archive:1709886", "archive:1709887", "archive:1703909", "archive:1703910", "archive:1703887", "archive:1703888", "archive:1703877", "archive:1703881", "archive:1703882", "archive:1703764", "archive:1703766", "archive:1703767", "archive:1703768", "archive:1703718", "archive:1703483", "archive:1703187", "archive:1702947", "archive:1703137", "archive:1703074", "archive:1703544", "archive:1703552", "archive:1703553", "archive:1703555", "archive:1703530", "archive:1703540", "archive:1703541", "archive:1702949", "archive:1703404", "archive:1703383", "archive:1703409", "archive:1702556", "archive:1702557", "archive:1702894", "archive:1702897", "archive:1703049", "archive:1703051", "archive:1703062", "archive:1703063", "archive:1703156", "archive:1703307", "archive:1703308", "archive:1709867", "archive:1709868", "archive:1709869", "archive:1709870", "archive:1709871", "archive:1709872", "archive:1709873", "archive:1709874", "archive:1709875", "archive:1709876", "archive:1709877", "archive:1709878", "archive:1709879", "archive:1709881", "archive:1709884", "archive:1709885", "archive:1702932", "archive:1702933", "archive:1702630", "archive:1702338", "archive:1709861", "archive:1709829", "archive:1709830", "archive:1709831", "archive:1709832", "archive:1709833", "archive:1709834", "archive:1709835", "archive:1709836", "archive:1709837", "archive:1709838", "archive:1709839", "archive:1709840", "archive:1709841", "archive:1709842", "archive:1709843", "archive:1709844", "archive:1709845", "archive:1709846", "archive:1709847", "archive:1709848", "archive:1709849", "archive:1709850", "archive:1709851", "archive:1709852", "archive:1709854", "archive:1709855", "archive:1709856", "archive:1709857", "archive:1709858", "archive:1709859", "archive:1703838", "archive:1703839", "retail:1702590", "retail:1703387", "retail:1703397", "retail:1703554"];
  var FXS = {}; AV.FX.forEach(function (i) { FXS[i] = 1; }); AV.isFx = function (id) { return !!FXS[id]; };
  var LISTS = {};
  AV.list = function (slot, g) {
    var k = slot + g; if (LISTS[k]) return LISTS[k];
    var o = [], c = slot === 'hair' || slot === 'face' ? slot : AV.SLOT[slot][0];
    Object.keys(IDX).forEach(function (id) { var x = IDX[id]; if (x[0] !== c) return; if (x[2] !== 'u' && x[2] !== g) return; if (FXS[id]) return; o.push(id); });
    var CO = { c: 0, r: 1, a: 2 }; o.sort(function (a, b) { return (CO[IDX[a][5]] - CO[IDX[b][5]]) || (IDX[a][6] - IDX[b][6]); }); return LISTS[k] = o;
  };
  // 髮型＝編號去掉最後一位（最後一位是髮色）；臉型＝編號去掉百位（百位是眼睛顏色）
  function hairStyle(id) { return pre(id) + Math.floor(nm(id) / 10); }
  function faceStyle(id) { var n = nm(id); return pre(id) + (Math.floor(n / 1000) * 1000 + n % 100); }
  function faceCol(id) { return Math.floor(nm(id) / 100) % 10; }
  function hairId(st, c) { return pre(st) + (+st.split(':').pop() * 10 + c); }
  function faceId(st, c) { return pre(st) + (+st.split(':').pop() + c * 100); }
  AV.hairStyles = function (g) { var m = {}, o = []; AV.list('hair', g).forEach(function (id) { var s = hairStyle(id); if (!m[s]) { m[s] = 1; o.push(s); } }); return o; };
  AV.hairColors = function (st) { var o = []; for (var c = 0; c < 10; c++) if (IDX[hairId(st, c)]) o.push(c); return o; };
  AV.faceStyles = function (g) { var m = {}, o = []; AV.list('face', g).forEach(function (id) { var s = faceStyle(id); if (!m[s]) { m[s] = 1; o.push(s); } }); return o; };
  AV.faceColors = function (st) { var o = []; for (var c = 0; c < 10; c++) if (IDX[faceId(st, c)]) o.push(c); return o; };
  AV.defLook = function (g) { return g === 'f' ? { skin: 0, hair: '31000', face: '21001', cap: '', acc: '', eye: '', top: '1047088', bottom: '1067064', shoes: '1077000', glove: '', h: 1, w: 1 } : { skin: 0, hair: '30000', face: '20000', cap: '', acc: '', eye: '', top: '1047088', bottom: '1067077', shoes: '1077000', glove: '', h: 1, w: 1 }; };
  AV.fix = function (L, g) {
    L = L && typeof L === 'object' ? L : {}; var D0 = AV.defLook(g), o = {};
    o.skin = Math.max(0, Math.min(6, Math.floor(+L.skin) || 0));
    o.hair = cat(L.hair) === 'hair' && IDX[L.hair][2] !== (g === 'm' ? 'f' : 'm') ? String(L.hair) : D0.hair;
    o.face = cat(L.face) === 'face' && IDX[L.face][2] !== (g === 'm' ? 'f' : 'm') ? String(L.face) : D0.face;
    Object.keys(AV.SLOT).forEach(function (sl) { var v = L[sl] == null ? (D0[sl] || '') : String(L[sl]); o[sl] = v === '' && (NONE_OK[sl] || !D0[sl]) ? '' : (cat(v) === AV.SLOT[sl][0] ? v : (D0[sl] || '')); });
    o.h = Math.max(0.9, Math.min(1.08, +L.h || 1)); o.w = Math.max(0.88, Math.min(1.15, +L.w || 1));
    return o;
  };
  AV.key = function (L) { return L ? [L.skin, L.hair, L.face, L.cap, L.acc, L.eye, L.ear, L.top, L.bottom, L.shoes, L.glove, L.cape, L.shield, L.wp, L.h, L.w].join('|') : ''; };
  // 身上裝備有外觀（道具的 art＝原著道具編號）就蓋過角色自選的服裝
  var EQ = { hat: 'cap', top: 'top', bottom: 'bottom', shoes: 'shoes', gloves: 'glove' };
  AV.withEquip = function (L, eq) { var o = {}, k; for (k in L) o[k] = L[k]; if (eq) Object.keys(EQ).forEach(function (sl) { var it = eq[sl], d = it && MW.ITEMS && MW.ITEMS[it.id]; if (d && d.art && IDX[d.art]) o[EQ[sl]] = d.art; }); return o; };
  // ---------- 載入（核心一開始就有；髮型、臉型、服裝分包，用到才下載） ----------
  var loading = {};
  function bun(b) {
    if (b === 'core' || S.bun[b]) return Promise.resolve();
    if (!loading[b]) loading[b] = new Promise(function (r) { var s = document.createElement('script'); s.src = 'mw-ms-' + b + '.js'; s.onload = function () { r(); }; s.onerror = function () { delete loading[b]; r(); }; document.head.appendChild(s); });
    return loading[b];
  }
  function ids(L) { var o = [L.hair, L.face]; Object.keys(AV.SLOT).forEach(function (s) { if (L[s]) o.push(L[s]); }); return o.filter(function (i) { return IDX[i]; }); }
  AV.need = function (L) { var bs = {}; ids(L).forEach(function (i) { bs[IDX[i][3]] = 1; }); return Promise.all(Object.keys(bs).map(bun)); };
  AV.needId = function (id) { return IDX[id] ? bun(IDX[id][3]) : Promise.resolve(); };
  AV.preload = function (L) { if (L) AV.need(L); };
  var IM = {};
  function img(k) { var i = IM[k]; if (!i) { if (!S.img[k]) return null; i = IM[k] = new Image(); i.src = S.img[k]; } return i.complete && i.naturalWidth ? i : null; }
  D.load = function () {
    var L = []; Object.keys(S.img).forEach(function (k) { img(k); var i = IM[k]; L.push(i.decode ? i.decode().catch(function () { }) : Promise.resolve()); });
    return Promise.all(L).then(function () { D.ready = true; });
  };
  // ---------- 拼裝（照原著：身體為原點，共同掛點對齊，zmap 排前後） ----------
  var RET = Object.keys(B.orders.retail), MAXO = {};
  function isNum(z) { return typeof z === 'number' || /^-?\d+$/.test(z); }
  function zOrder(z, ord, arc) {
    z = B.alias[z] || z;
    if (!arc) return ord[z] != null ? ord[z] : (typeof z === 'number' ? z : B.assume[z] != null ? B.assume[z] : B.orders.classic[z] != null ? B.orders.classic[z] : 80);
    if (isNum(z)) return +z; if (ord[z] != null) return ord[z];
    if (B.oalias[z]) return ord[B.oalias[z]] != null ? ord[B.oalias[z]] : 80;
    if (B.obound[z]) return B.obound[z].reduce(function (n, k) { return n + (ord[k] != null ? ord[k] : 80); }, 0) / 2;
    var i = RET.indexOf(z); if (i >= 0) { var bf = null, af = null, j; for (j = i - 1; j >= 0; j--) if (ord[RET[j]] != null) { bf = RET[j]; break; } for (j = i + 1; j < RET.length; j++) if (ord[RET[j]] != null) { af = RET[j]; break; }
      var mx = MAXO.a || (MAXO.a = Math.max.apply(null, Object.keys(ord).map(function (k) { return ord[k]; }))); return ((bf ? ord[bf] : 0) + (af ? ord[af] : mx)) / 2; }
    return 80;
  }
  function slots(v) { return (v || '').match(/.{2}/g) || []; }
  var CACHE = {}, NC = 0;
  function compose(L, pose, exp, ef, wp, wt) {
    var ck = AV.key(L) + '#' + pose + '#' + exp + '#' + ef + '#' + wp + wt; if (CACHE[ck]) return CACHE[ck];
    var P = B.skin[L.skin] && B.skin[L.skin][pose] || B.skin[0][pose]; if (!P) return null;
    var layers = [], miss = 0;
    P.b.forEach(function (l, i) { layers.push({ l: l, c: 'B', root: i === 0 }); }); P.h.forEach(function (l) { layers.push({ l: l, c: 'H' }); });
    function doc(id) { var d = S.doc[id]; if (!d && IDX[id]) { miss = 1; AV.needId(id); } return d; }
    var cap = L.cap && doc(L.cap), hatSlots = {}; if (cap) slots(cap.vs).forEach(function (s) { hatSlots[s] = 1; });
    function put(ls, c) { (ls || []).forEach(function (l) { layers.push({ l: l, c: c }); }); }
    function exFrames(d) { var x = d.ex[exp] || d.ex['default']; var f = x && (x.f[exp === 'default' ? 0 : ef] || x.f[0]); if (!f || !f.length) f = d.ex['default'] && d.ex['default'].f[0]; return f; }
    // 臉（背面沒有臉）
    var face = L.face && doc(L.face); if (!face && L.face) face = S.doc[AV.defLook(nm(L.face) < 21000 ? 'm' : 'f').face];
    if (face && P.f) put(exFrames(face), 'F');
    ['acc', 'eye', 'ear'].forEach(function (sl) { if (!L[sl] || !P.f) return; var a = doc(L[sl]); if (!a) return; if (a.ex) put(exFrames(a), 'A'); else if (a.p[pose] != null) put(a.L[a.p[pose]], 'A'); });
    // 頭髮：帽子的 vslot 蓋掉的髮層不畫；沒戴帽子時，帽下專用的短髮層不畫（原著做法）
    var hd = L.hair && doc(L.hair); if (!hd && L.hair) hd = S.doc[AV.defLook(nm(L.hair) < 31000 ? 'm' : 'f').hair];
    if (hd) { var hi = hd.p[pose] != null ? hd.p[pose] : (P.f ? hd.fr : hd.bk), hl = hd.L[hi] || [];
      var hasCap = !!cap || !hl.some(function (l) { return l.z === 'hairOverHead' || l.z === 'backHair'; });   // 只有帽下短髮層的髮型（例如平頭）沒戴帽子也要畫
      var sm = B.smaps[{ a: 'archive', r: 'retail' }[IDX[L.hair] ? IDX[L.hair][5] : 'c'] || 'classic'];
      put(hl.filter(function (l) { if (slots(sm[l.z]).some(function (s) { return hatSlots[s]; })) return false; return hasCap || ['hair', 'backHairBelowCap', 'backHairBelowCapWide', 'backHairBelowCapNarrow'].indexOf(l.z) < 0; }), 'R'); }
    if (cap && cap.p[pose] != null) put(cap.L[cap.p[pose]], 'C');
    ['top', 'bottom', 'shoes', 'glove', 'cape', 'shield'].forEach(function (s) { if (!L[s] || (s === 'bottom' && AV.isLong(L.top))) return; var d = doc(L[s]); if (d && d.p[pose] != null) put(d.L[d.p[pose]], s === 'glove' ? 'G' : 'W'); });
    if (wp && wt) { var wd = doc(wp); if (wd && wd.w[wt] && wd.w[wt][pose] != null) put(wd.L[wd.w[wt][pose]], 'P'); }
    // 掛點對齊
    var anc = {}, placed = [], pend = [];
    layers.forEach(function (x) { if (x.root) { placed.push({ l: x.l, c: x.c, p: [0, 0] }); for (var k in x.l.m) anc[k] = [x.l.m[k][0], x.l.m[k][1]]; } else pend.push(x); });
    for (var pass = 0; pass < 10 && pend.length; pass++) {
      var rem = [], prog = false;
      pend.forEach(function (x) { var sh = null; for (var k in x.l.m) if (anc[k]) { sh = k; break; } if (!sh) { rem.push(x); return; }
        var px = anc[sh][0] - x.l.m[sh][0], py = anc[sh][1] - x.l.m[sh][1]; placed.push({ l: x.l, c: x.c, p: [px, py] }); prog = true;
        for (var k2 in x.l.m) if (!anc[k2]) anc[k2] = [px + x.l.m[k2][0], py + x.l.m[k2][1]]; });
      pend = rem; if (!prog) break;
    }
    pend.forEach(function (x) { if (!Object.keys(x.l.m).length) placed.push({ l: x.l, c: x.c, p: [0, 0] }); });
    var its = [L.hair, L.face, L.cap, L.acc, L.eye, L.ear, L.top, L.bottom, L.shoes, L.glove, L.cape, L.shield, wp].filter(function (i) { return i && IDX[i]; }),
      hasA = its.some(function (i) { return IDX[i][5] === 'a'; }), hasR = its.some(function (i) { return IDX[i][5] === 'r'; }),
      ord = hasA && !hasR ? B.orders.archive : (hasA || hasR) ? B.orders.retail : B.orders.classic;
    placed.forEach(function (x) { x.o = zOrder(x.l.z, ord, hasA); x.x = x.p[0] - x.l.o[0]; x.y = x.p[1] - x.l.o[1]; x.head = 'HFARC'.indexOf(x.c) >= 0; });
    placed.sort(function (a, b) { return b.o - a.o; });
    var arm = placed.filter(function (x) { return x.l.m.hand && x.c === 'B'; })[0];
    var R = { ls: placed, anc: anc, arm: arm ? arm.p : null };
    if (!miss) { if (++NC > 3000) { CACHE = {}; NC = 0; } CACHE[ck] = R; }
    return R;
  }
  // ---------- 取格（每格毫秒照原著；攻擊依武器攻速整體縮放） ----------
  D.frame = function (act, t, sf) {
    var fr = B.specs[act] || B.specs.stand1, tot = 0, i; for (i = 0; i < fr.length; i++) tot += fr[i];
    var ms = t * 1000 / (sf || 1); if (LOOP[act]) ms = ms % tot; else ms = Math.min(ms, tot - 1);
    for (i = 0; i < fr.length; i++) { if (ms < fr[i]) return i; ms -= fr[i]; } return fr.length - 1;
  };
  D.actName = function (anim) { return ACT[anim] || 'stand1'; };
  // 騎坐騎用：角色某動作第一格的肚臍位置（原著朝左座標）
  D.navel = function (L, anim, g) { var C = compose(L || AV.defLook(g || 'm'), D.actName(anim) + '/0', 'default', 0); return C && C.anc.navel; };
  function exFrame(L, e, t) { var d = S.doc[L.face], x = d && d.ex[e]; if (!x || !x.t.length) return 0; var tot = 0; x.t.forEach(function (q) { tot += q[1]; }); var ms = (t * 1000) % tot; for (var i = 0; i < x.t.length; i++) { if (ms < x.t[i][1]) return x.t[i][0]; ms -= x.t[i][1]; } return 0; }
  // ---------- 畫一個角色（呼叫前已平移到腳底、依朝向翻轉；原著圖朝左，這裡翻成朝右）；回傳手的位置給武器用 ----------
  var WT = { sword: '30', staff: '38', bow: '45', claw: '47', knuckle: '48', any: '30' };
  AV.weaponArt = function (L, wid) { var d = wid && MW.ITEMS && MW.ITEMS[wid], wt = d && WT[d.wt]; if (!wt) return null;
    var cand = [L && L.wp, d.art]; for (var i = 0; i < cand.length; i++) { var x = cand[i] && IDX[cand[i]]; if (x && x[7] && x[7].indexOf(wt) >= 0) return [cand[i], wt]; } return null; };
  D.draw = function (c, o) {
    var L = o.look || AV.defLook(o.g || 'm'), WA = AV.weaponArt(L, o.wid);
    var act = D.actName(o.anim); if (o.anim === 'climb' && o.rope) act = 'rope';
    var fi = (act === 'ladder' || act === 'rope') ? (o.climbMove ? D.frame(act, o.t) : 0) : D.frame(act, o.t, o.sf);
    var e = (AV.EXPR[o.ex] || [0, 'default'])[1], ef = 0;
    if (e === 'blink') ef = exFrame(L, 'blink', (o.blinkT || 0) % 0.18); else if (e !== 'default') ef = exFrame(L, e, o.blinkT || 0);
    var C = compose(L, act + '/' + fi, e, ef, WA && WA[0], WA && WA[1]); if (!C) return null;
    if (WA && S.doc[WA[0]]) o = Object.assign({}, o, { weapon: null });   // 有原著武器圖就不畫程式武器
    var w = L.w || 1, h = L.h || 1, nk = C.anc.neck || [0, -31], hx = nk[0] * (w - 1), hy = nk[1] * (h - 1);
    function pt(p) { return p ? [-p[0] * w, p[1] * h] : null; }
    var F = { hand: pt(C.anc.handMove || C.anc.hand), fore: pt(C.arm) };
    if (F.hand && !F.fore) F.fore = [F.hand[0] + 4, F.hand[1] - 8];
    if (o.weapon && o.behind && F.hand) o.weapon(F, 1, 1, true);
    var wDone = !o.weapon || !F.hand;
    var sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; c.save(); c.scale(-1, 1);
    for (var i = 0; i < C.ls.length; i++) {
      var x = C.ls[i], im = img(x.l.i); if (!im) continue;
      if (!wDone && x.o < 55) { wDone = true; c.restore(); o.weapon(F, 1, 1, false); c.save(); c.scale(-1, 1); }
      if (x.head) c.drawImage(im, x.x + hx, x.y + hy);
      else if (w === 1 && h === 1) c.drawImage(im, x.x, x.y);
      else c.drawImage(im, x.x * w, x.y * h, im.width * w, im.height * h);
    }
    c.restore(); c.imageSmoothingEnabled = sm; if (!wDone) o.weapon(F, 1, 1, false);
    return F;
  };
  // 表情視窗用：只畫頭（頭＋臉＋頭髮＋帽子）
  AV.get = function (L, ex, part, g) {
    var e = (AV.EXPR[ex] || [0, 'default'])[1], C = compose(AV.fix(L, g), 'stand1/0', e, 0); if (!C) return null;
    var hs = C.ls.filter(function (x) { return x.head; }), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ok = true;
    hs.forEach(function (x) { var im = img(x.l.i); if (!im) { ok = false; return; } x0 = Math.min(x0, x.x); y0 = Math.min(y0, x.y); x1 = Math.max(x1, x.x + im.width); y1 = Math.max(y1, x.y + im.height); });
    if (!ok || !hs.length) return null;
    var cv = document.createElement('canvas'); cv.width = x1 - x0; cv.height = y1 - y0; var cx = cv.getContext('2d'); cx.translate(cv.width, 0); cx.scale(-1, 1);
    hs.forEach(function (x) { cx.drawImage(img(x.l.i), x.x - x0, x.y - y0); }); return cv;
  };
  // ---------- 建立角色：預覽與編輯 ----------
  AV.CSS = '.avtabs{display:flex;gap:4px;margin:0 0 6px}.avtabs button{flex:1;padding:6px 2px;border-radius:6px;border:1px solid #8ea4c8;background:#2b3754;color:#cdd8ee;font-size:13px}.avtabs button.on{background:#ffd84a;color:#3a2400;border-color:#7a5a00;font-weight:700}.avr{display:flex;align-items:center;gap:6px;margin:3px 0;font-size:13px}.avr span{width:36px;flex:none;opacity:.85}.sws{display:flex;flex-wrap:wrap;gap:5px;flex:1}.avr button{background:#2b3754;color:#fff;border:1px solid #8ea4c8;border-radius:5px;width:34px;height:28px}.avr b{flex:1;text-align:center;font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.sws i{width:22px;height:22px;border-radius:50%;border:1px solid #0006;cursor:pointer;display:inline-block}.avnote{font-size:12px;opacity:.75;margin-top:6px;line-height:1.5}';
  AV.editor = function (host, L, g, onChange) {
    var F = AV.fix(L, g); Object.keys(F).forEach(function (k) { L[k] = F[k]; });
    function step(list, cur, d) { var n = list.length, i = list.indexOf(cur); return list[((i < 0 ? 0 : i) + d + n) % n]; }
    function row(k, lab, txt, i, n) { return '<div class="avr"><span>' + lab + '</span><button data-c="' + k + '" data-d="-1">◀</button><b>' + txt + '　<small style="opacity:.6">' + i + '/' + n + '</small></b><button data-c="' + k + '" data-d="1">▶</button></div>'; }
    function paint() {
      var hs = AV.hairStyles(g), hS = hairStyle(L.hair), fs = AV.faceStyles(g), fS = faceStyle(L.face), H = '', pg = host._pg || 0, PG = { cap: 1, acc: 1, eye: 1, ear: 1, top: 2, bottom: 2, shoes: 2, glove: 2, cape: 2, shield: 3, wp: 3 };
      H += '<div class="avtabs">' + ['外觀', '頭部飾品', '服裝', '其他'].map(function (t, i) { return '<button data-pg="' + i + '" class="' + (pg === i ? 'on' : '') + '">' + t + '</button>'; }).join('') + '</div>';
      if (pg === 0) {
      H += row('skin', '膚色', AV.SKIN[L.skin], L.skin + 1, 7);
      H += row('hair', '髮型', AV.itemName(L.hair), hs.indexOf(hS) + 1, hs.length);
      H += '<div class="avr"><span>髮色</span><div class="sws">' + AV.hairColors(hS).map(function (c) { return '<i data-h="' + c + '" title="' + AV.HCOL[c][1] + '" style="background:' + AV.HCOL[c][0] + (nm(L.hair) % 10 === c ? ';outline:2px solid #ffd84a' : '') + '"></i>'; }).join('') + '</div></div>';
      H += row('face', '臉型', AV.itemName(L.face), fs.indexOf(fS) + 1, fs.length);
      H += '<div class="avr"><span>眼睛</span><div class="sws">' + AV.faceColors(fS).map(function (c) { return '<button data-e="' + c + '" style="width:auto;padding:0 6px' + (faceCol(L.face) === c ? ';outline:2px solid #ffd84a' : '') + '">' + (AV.ECOL[c] || c) + '</button>'; }).join('') + '</div></div>';
      }
      Object.keys(AV.SLOT).forEach(function (sl) { if (PG[sl] !== pg) return; if (sl === 'bottom' && AV.isLong(L.top)) { H += '<div class="avr"><span>褲子</span><b style="opacity:.6">穿套服時不穿褲子</b></div>'; return; }
        var ls = (NONE_OK[sl] ? [''] : []).concat(AV.list(sl, g)), i = ls.indexOf(L[sl]); H += row(sl, AV.SLOT[sl][1], L[sl] ? AV.itemName(L[sl]) : (sl === 'shoes' ? '赤腳' : '無'), i + 1, ls.length); });
      if (pg === 3) H += '<div class="avr"><span>身高</span><input type="range" data-k="h" min="0.9" max="1.08" step="0.01" value="' + L.h + '" style="flex:1"></div><div class="avr"><span>體型</span><input type="range" data-k="w" min="0.88" max="1.15" step="0.01" value="' + L.w + '" style="flex:1"></div>';
      if (pg === 3) H += '<div class="avnote">原著的分層紙娃娃：身體、頭、臉、頭髮、帽子、衣服各自一層，用原著掛點拼裝。<br>道具名稱是原著英文名；「典藏」是收藏區未經官方用戶端驗證的道具。<br>武器外觀：裝備武器時，如果外觀支援這種武器就蓋過去。表情：遊戲中按 F1～F7 或點「表情」。<br>身高、體型只改身體，頭的大小照原著固定。<br>穿上有外觀的裝備時，會蓋過這裡選的服裝。</div>';
      host.innerHTML = H;
      Array.prototype.forEach.call(host.querySelectorAll('button[data-pg]'), function (b) { b.onclick = function () { host._pg = +b.getAttribute('data-pg'); paint(); }; });
      function changed() { paint(); AV.need(L).then(function () { onChange && onChange(L); }); onChange && onChange(L); }
      Array.prototype.forEach.call(host.querySelectorAll('button[data-c]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-c'), d = +b.getAttribute('data-d');
        if (k === 'skin') L.skin = (L.skin + d + 7) % 7;
        else if (k === 'hair') { var s2 = step(hs, hS, d), col = nm(L.hair) % 10, cs = AV.hairColors(s2); L.hair = hairId(s2, cs.indexOf(col) >= 0 ? col : cs[0]); }
        else if (k === 'face') { var f2 = step(fs, fS, d), ec = faceCol(L.face), es = AV.faceColors(f2); L.face = faceId(f2, es.indexOf(ec) >= 0 ? ec : es[0]); }
        else { var ls = (NONE_OK[k] ? [''] : []).concat(AV.list(k, g)); L[k] = step(ls, L[k], d); }
        changed(); }; });
      Array.prototype.forEach.call(host.querySelectorAll('i[data-h]'), function (b) { b.onclick = function () { L.hair = hairId(hS, +b.getAttribute('data-h')); changed(); }; });
      Array.prototype.forEach.call(host.querySelectorAll('button[data-e]'), function (b) { b.onclick = function () { L.face = faceId(fS, +b.getAttribute('data-e')); changed(); }; });
      Array.prototype.forEach.call(host.querySelectorAll('input[data-k]'), function (b) { b.oninput = function () { L[b.getAttribute('data-k')] = +b.value; onChange && onChange(L); }; });
    }
    paint(); AV.need(L); return L;
  };
  AV.preview = function (cv, L, g, t) {
    if (!D.ready) return; var x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.save(); x.translate(cv.width / 2, cv.height - 12); x.scale(2, 2); x.imageSmoothingEnabled = false;
    var ex = (t % 4.3) < 0.18 ? 'blink' : (Math.floor(t / 3) % 4 === 1 ? 'smile' : ''); D.draw(x, { g: g, anim: 'stand', t: t, look: L, ex: ex, blinkT: t % 4.3 }); x.restore();
  };
})();
