// ==========================================================================
// 寵物飽食度、親密度、等級（照原著 HeavenMS：PetFullnessTask／MaplePet.gainClosenessFullness／PetFoodHandler；Item.wz Pet info/hungry）
//   ‧飽食度 0～100：每 3 分鐘（HeavenMS 每分鐘一次、PET_EXHAUST_COUNT 3 次）減少這隻寵物的 hungry 值
//   ‧原著降到 5 以下會設成 15、自己回背包；這個遊戲照使用者要求：不回背包，停在 5，走路變慢（飽食度 50 以下走路速度一半）
//   ‧飽食度 50 以下站著時是原著「餓了」的動作（Voyage 用戶端）
//   ‧寵物飼料（212xxxx）：飽食度未滿 100：＋30，吃之前 75 以下親密度＋1；已經 100：親密度－1（等級可能掉）
//   ‧親密度到原著 ExpTable.pet 就升級（最多 30 級），播原著 PetEff LevelUp 特效
//   ‧漢尼斯的寵物商店（1012004）照原著 HeavenMS 商店資料補上（原本點了沒有商店）
// ==========================================================================
(function () {
  var MW = window.MW, HUNGRY = {"5000031": 2, "5000029": 3, "5000049": 2, "5000041": 2, "5000007": 5, "5000042": 2, "5000051": 2, "5000010": 4, "5000101": 2, "5000006": 2, "5000045": 2, "5000030": 2, "5000000": 2, "5000048": 1, "5000014": 2, "5000022": 2, "5000026": 2, "5000066": 3, "5000009": 4, "5000021": 4, "5000005": 2, "5000039": 3, "5000033": 2, "5000002": 2, "5000050": 2, "5000052": 2, "5000001": 3, "5000060": 3, "5000020": 3, "5000013": 5, "5000102": 3, "5000034": 2, "5000053": 2, "5000054": 1, "5000025": 5, "5000023": 2, "5000058": 3, "5000032": 2, "5000004": 2, "5000036": 2, "5000037": 2, "5000011": 4, "5000055": 3, "5000047": 1, "5000028": 1, "5000003": 3, "5000008": 4, "5000018": 2, "5000015": 2, "5000044": 2, "5000024": 5, "5000100": 2, "5000017": 2, "5000012": 2};
  var EXP = [1, 1, 3, 6, 14, 31, 60, 108, 181, 287, 434, 632, 891, 1224, 1642, 2161, 2793, 3557, 4467, 5542, 6801, 8263, 9950, 11882, 14084, 16578, 19391, 22547, 26074, 30000, 2147483647];
  function G() { return MW.G; }
  function pet() { var g = G(), p = g && g.me && g.me.pet; if (!p) return null; if (p.full == null) p.full = 100; if (p.close == null) p.close = 0; if (!p.plv) p.plv = 1; return p; }
  function pid(p) { return /^ms:/.test(p.type || '') ? String(p.type).slice(3) : null; }
  MW.PETCARE = { hungry: function () { var p = pet(); return !!p && p.full <= 50; }, spd: function () { var p = pet(); return p && p.full <= 50 ? 0.5 : 1; }, pet: pet,
    feed: function (inc) { var p = pet(), g = G(); if (!p) return false; var up = 0;
      if (p.full < 100) { var cl = p.full <= 75 ? 1 : 0; p.full = Math.min(100, p.full + inc); if (cl && p.close < 30000) { p.close = Math.min(30000, p.close + 1); while (p.plv < 30 && p.close >= EXP[p.plv]) { p.plv++; up = 1; } } g.sys('寵物吃了飼料。（飽食度 ' + p.full + '）'); }
      else { p.close = Math.max(0, p.close - 1); if (p.plv > 1 && p.close < EXP[p.plv - 1]) p.plv--; g.sys('寵物已經吃飽了，吃不下了……（親密度降低）'); }
      if (up) { g.sys('寵物升級了！（Lv.' + p.plv + '）', 'exp'); if (MW.PETEFF) MW.PETEFF.fire(0); try { if (MW.SND && MW.SND.game && MW.SND.game.LevelUp) MW.SND.play(MW.SND.game.LevelUp); } catch (e) { } }
      g.save(); return true; } };
  var n = 0;
  setInterval(function () { var p = pet(), g = G(); if (!p || !g.pl || !pid(p)) return; if (++n < 3) return; n = 0;
    var h = HUNGRY[pid(p)] || 1, nf = p.full - h; if (nf <= 5) { if (p.full > 5) g.sys('你的寵物餓了！餵牠吃寵物飼料，讓牠保持健康吧！'); p.full = 5; } else p.full = nf; g.save(); }, 60000);
  // 寵物飼料：用了就餵寵物（原著沒帶寵物不能用）
  var hU = setInterval(function () { var UI = MW.UI, g = G(); if (!UI || !UI.useItem || !g || !g.me) return; clearInterval(hU); var u0 = UI.useItem;
    UI.useItem = function (idx) { var me = G().me, it = me.inv.use[idx], D = it && MW.ITEMS[it.id], o = D && (D.o || +String(it.id).slice(1));
      if (!D || Math.floor(o / 10000) !== 212) return u0.apply(this, arguments);
      if (!pet() || !pid(pet())) { G().sys('沒有帶寵物。'); return; }
      if (!MW.PETCARE.feed(30)) return; if ((it.q || 1) > 1) it.q--; else me.inv.use.splice(idx, 1); G().save(); if (UI.render) UI.render(); }; }, 200);
  // 漢尼斯寵物商店（HeavenMS shopid 1012004）
  var hS = setInterval(function () { if (!MW.SHOPS || !MW.NPCS || !MW.NPCS.o1012004 || !MW.SHOPS.s2010004) return; clearInterval(hS); if (MW.SHOPS.s1012004) return;
    var L = [[4160019, 1000], [4160039, 1000], [4160037, 1000], [4031993, 100000], [4160036, 1000], [4160035, 1000], [4160034, 1000], [4160032, 1000], [4160024, 1000], [4160023, 1000], [4160022, 1000], [4160015, 1000], [4160012, 1000], [4160013, 1000], [4160017, 1000], [4160014, 1000], [4160020, 1000], [4160010, 1000], [4160009, 1000], [4160008, 1000], [4160007, 1000], [4160006, 1000], [4160005, 1000], [4160004, 1000], [4160003, 1000], [4160002, 1000], [4160001, 1000], [4160000, 1000], [4160026, 1000], [2260000, 1000], [2120000, 30]];
    var Sh = { items: [], price: {} }, base = MW.SHOPS.s2010004; for (var k in base) if (k !== 'items' && k !== 'price') Sh[k] = base[k];
    L.forEach(function (x) { var key = MW.ITEMS['o' + x[0]] ? 'o' + x[0] : MW.ITEMS['c' + x[0]] ? 'c' + x[0] : null; if (!key) return; Sh.items.push(key); Sh.price[key] = x[1]; });
    MW.SHOPS.s1012004 = Sh; MW.NPCS.o1012004.shop = 's1012004'; MW.NPCS.o1012004.shopDirect = 1; }, 300);
})();
