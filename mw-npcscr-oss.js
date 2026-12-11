// ==========================================================================
// 天空之城、玩具城 NPC（照原著 Cosmic 腳本與 HeavenMS shops；對話翻成中文）
//   船票：魔法森林碼頭 喬伊爾、天空之城 阿嘉莎、玩具城 梅爾；上船：雪莉、莉妮、桑妮、提安；啟航前下船：普林、艾琳、蘿西；碼頭嚮導 伊莎
//   商店：武器、防具、雜貨、寵物食品、卷軸（巴倫）；天空之城塔的魔法石；倉庫：翠娜、賽皮（mw-world-oss.js）；其他 NPC 的一般台詞照原著 Npc.img d0
//   開船時刻、航行、蝙蝠魔來襲在 mw-ship.js
// ==========================================================================
window.MW_OSS_TKICON={"4031045":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAgCAYAAAABtRhCAAACI0lEQVR42rXVIZTiMBCA4b/dM8hZiQxyZexJsOtA3jmw57b23J09B3YdtStrz23tOWLXMRaXE22h7dLSUsh7eeXlNfky00mAYc3nvXMLh2Db9z3T9Y4+aDgE26SKQC80HIJZI7zMDdZIZzS8FgMwkg3OrXRGw2sxgDhVUqe90OCaNM6N4FRxCgpMDYhIZRPJanJ2/S9dsPedJ0ocAsyNgIARwZx5eW4FVHF2iksTX0eDPpjm321pDQioKqnLxkSyKFWV1WJxXMClScUJumLLqeA0S1kZTZ0SF99VFRdHnxYqo+ElDMAaQSQrirnN4E3qQDmONWHb9S92u1MhhZcwgMSdqvEcaoRGrCimAn2oY/u9Z/V2iuxDDwD8+zggIxjLiLGMkBH8dQecU/5E31sxgMkkq9qHOraI3fFQf/s6Rg+0oq8/u2MABei99zy/ntJoxsLTeMTTeNSI/lg898KKb+i998w2rjLRSPVs2dJAnDgWs1lv7Fg0vxP9NLkMVtCWaryENR4Lgcrkok0Ng7DGq03ya6W4L7On4jbDsEZQlco5HJrGiynVmn4r7PL/4Y2xAgyi2SNpEt8dK0cYaByd0Dth5172ZrmGNL4L1jTBi7GVxW+FtU06og3YY8f1tQtYrL7fbrdYa+vYrCempV4B5UzfFmiORaUNtUZSw1zeNahhpvQsxl/y35s+qatFdhY0tehoiKYN0wawNaW0YNISTZdN8B9GzHFzbfeDEAAAAABJRU5ErkJggg==","4031047":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAgCAYAAAABtRhCAAACG0lEQVR42rXVIZPiMBTA8X/LmcqsRIaPkPsIRe46sOcWeXKx58Ce29p1xZ672nNXe45YHM/ieqJpKaUtLV0ykymTSfLLy0sCjCuZq72LPwbL/r5z3BiGoP4YTJIIlBqE+mMwpQ1qsUFp0xv1744MQOn8G772Rv27MUDSHaTJINS7ZxsxCxDrqoAOQbtokwixKU/rtHF+rxe2/43s1qBAhRtQqnOAJBHLbUKS2ivDG4Ihed5U+Jqj1oKkLpcqj9Ja5qt1OUEd9XpHZt5AbJ63KpomeZtbz2onVxNVUf8mBqgiRyZEufxJEuX5c21t2OY9Zr/flwfJv4XlpzE5n8YmVOlWTLl8F+jkCjvukY+Vi8xwkgMAp8M/AgKYaphqAgJO9g+ng+Xlx0cnBjCbzQC8yRUWLctLHTx/J5BDJ/qy/dUbA5iUWJYhP+dlJzXVoA1o04rOv60HYUUOc2z79XJk8WxVXpGi2HTHfL4cjJ0PTXK90guwgnadxltY+7VQnJ+qatHhKAzgSzOo8+Pu3ksRC9ayHIm1g2Iv7+HIbby9pcJDsJv/h5+NVTtl7yEsQvNQrBqht0pgl6QPxZo6Z/FCEVn1EKxtQGa0upj8s7CuQSXagj31nF/6gMXsxziOMcbUsflATCr1AlQNNS5Qh60rC+qMpIZZV8WrYbryLdrf3O9oyNbVImsEdS06WqLpwqQF7NxSOjDVEU2fRfAfj9ZhWQA9WDcAAAAASUVORK5CYII=","4031074":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAgCAYAAAABtRhCAAACI0lEQVR42rXVIZTiMBCA4b/dM8hZiQxyZexJsOtA3jmw57b23J09B3YdtStrz23tOWLXMRaXE22h7dLSUsh7eeXlNfky00mAYc3nvXMLh2Db9z3T9Y4+aDgE26SKQC80HIJZI7zMDdZIZzS8FgMwkg3OrXRGw2sxgDhVUqe90OCaNM6N4FRxCgpMDYhIZRPJanJ2/S9dsPedJ0ocAsyNgIARwZx5eW4FVHF2iksTX0eDPpjm321pDQioKqnLxkSyKFWV1WJxXMClScUJumLLqeA0S1kZTZ0SF99VFRdHnxYqo+ElDMAaQSQrirnN4E3qQDmONWHb9S92u1MhhZcwgMSdqvEcaoRGrCimAn2oY/u9Z/V2iuxDDwD8+zggIxjLiLGMkBH8dQecU/5E31sxgMkkq9qHOraI3fFQf/s6Rg+0oq8/u2MABei99zy/ntJoxsLTeMTTeNSI/lg898KKb+i998w2rjLRSPVs2dJAnDgWs1lv7Fg0vxP9NLkMVtCWaryENR4Lgcrkok0Ng7DGq03ya6W4L7On4jbDsEZQlco5HJrGiynVmn4r7PL/4Y2xAgyi2SNpEt8dK0cYaByd0Dth5172ZrmGNL4L1jTBi7GVxW+FtU06og3YY8f1tQtYrL7fbrdYa+vYrCempV4B5UzfFmiORaUNtUZSw1zeNahhpvQsxl/y35s+qatFdhY0tehoiKYN0wawNaW0YNISTZdN8B9GzHFzbfeDEAAAAABJRU5ErkJggg==","4031331":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAgCAYAAAABtRhCAAACI0lEQVR42rXVIZTiMBCA4b/dM8hZiQxyZexJsOtA3jmw57b23J09B3YdtStrz23tOWLXMRaXE22h7dLSUsh7eeXlNfky00mAYc3nvXMLh2Db9z3T9Y4+aDgE26SKQC80HIJZI7zMDdZIZzS8FgMwkg3OrXRGw2sxgDhVUqe90OCaNM6N4FRxCgpMDYhIZRPJanJ2/S9dsPedJ0ocAsyNgIARwZx5eW4FVHF2iksTX0eDPpjm321pDQioKqnLxkSyKFWV1WJxXMClScUJumLLqeA0S1kZTZ0SF99VFRdHnxYqo+ElDMAaQSQrirnN4E3qQDmONWHb9S92u1MhhZcwgMSdqvEcaoRGrCimAn2oY/u9Z/V2iuxDDwD8+zggIxjLiLGMkBH8dQecU/5E31sxgMkkq9qHOraI3fFQf/s6Rg+0oq8/u2MABei99zy/ntJoxsLTeMTTeNSI/lg898KKb+i998w2rjLRSPVs2dJAnDgWs1lv7Fg0vxP9NLkMVtCWaryENR4Lgcrkok0Ng7DGq03ya6W4L7On4jbDsEZQlco5HJrGiynVmn4r7PL/4Y2xAgyi2SNpEt8dK0cYaByd0Dth5172ZrmGNL4L1jTBi7GVxW+FtU06og3YY8f1tQtYrL7fbrdYa+vYrCempV4B5UzfFmiORaUNtUZSw1zeNahhpvQsxl/y35s+qatFdhY0tehoiKYN0wawNaW0YNISTZdN8B9GzHFzbfeDEAAAAABJRU5ErkJggg==","4031576":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAgCAYAAAABtRhCAAACI0lEQVR42rXVIZTiMBCA4b/dM8hZiQxyZexJsOtA3jmw57b23J09B3YdtStrz23tOWLXMRaXE22h7dLSUsh7eeXlNfky00mAYc3nvXMLh2Db9z3T9Y4+aDgE26SKQC80HIJZI7zMDdZIZzS8FgMwkg3OrXRGw2sxgDhVUqe90OCaNM6N4FRxCgpMDYhIZRPJanJ2/S9dsPedJ0ocAsyNgIARwZx5eW4FVHF2iksTX0eDPpjm321pDQioKqnLxkSyKFWV1WJxXMClScUJumLLqeA0S1kZTZ0SF99VFRdHnxYqo+ElDMAaQSQrirnN4E3qQDmONWHb9S92u1MhhZcwgMSdqvEcaoRGrCimAn2oY/u9Z/V2iuxDDwD8+zggIxjLiLGMkBH8dQecU/5E31sxgMkkq9qHOraI3fFQf/s6Rg+0oq8/u2MABei99zy/ntJoxsLTeMTTeNSI/lg898KKb+i998w2rjLRSPVs2dJAnDgWs1lv7Fg0vxP9NLkMVtCWaryENR4Lgcrkok0Ng7DGq03ya6W4L7On4jbDsEZQlco5HJrGiynVmn4r7PL/4Y2xAgyi2SNpEt8dK0cYaByd0Dth5172ZrmGNL4L1jTBi7GVxW+FtU06og3YY8f1tQtYrL7fbrdYa+vYrCempV4B5UzfFmiORaUNtUZSw1zeNahhpvQsxl/y35s+qatFdhY0tehoiKYN0wawNaW0YNISTZdN8B9GzHFzbfeDEAAAAABJRU5ErkJggg=="};
window.MW_OSS_SHOPS={"2010004":[[2120000,30],[2260000,1000],[4160026,1000],[4160000,1000],[4160001,1000],[4160002,1000],[4160003,1000],[4160004,1000],[4160005,1000],[4160006,1000],[4160007,1000],[4160008,1000],[4160009,1000],[4160010,1000],[4160020,1000],[4160014,1000],[4160017,1000],[4160013,1000],[4160012,1000],[4160015,1000],[4160022,1000],[4160023,1000],[4160024,1000],[4160032,1000],[4160034,1000],[4160035,1000],[4160036,1000],[4031993,100000],[4160037,1000],[4160039,1000],[4160019,1000]],"2012003":[[1302008,40000],[1312005,40000],[1322014,40000],[1332009,42000],[1332012,40000],[1372003,38000],[1382002,20000],[1402002,150000],[1412006,45000],[1422001,45000],[1432002,60000],[1442001,60000],[1452005,150000],[1462000,30000],[1472001,20000],[1482004,75000],[1492004,75000]],"2012004":[[1002023,120000],[1040021,40000],[1040026,40000],[1051010,60000],[1051011,60000],[1051012,60000],[1051013,60000],[1060016,38000],[1060017,38000],[1060018,38000],[1060019,38000],[1092006,60000],[1002064,40000],[1041041,42000],[1041042,42000],[1041043,42000],[1050003,40000],[1050026,40000],[1050027,40000],[1050028,40000],[1061034,40000],[1061035,40000],[1061036,40000],[1002161,30000],[1002162,30000],[1002163,30000],[1002164,30000],[1002165,30000],[1040069,50000],[1040070,50000],[1040067,50000],[1040068,50000],[1041056,50000],[1041054,50000],[1041055,50000],[1060059,44000],[1060058,44000],[1060056,44000],[1060057,44000],[1061052,44000],[1061050,44000],[1061051,44000],[1002171,30000],[1002172,30000],[1002173,30000],[1002174,30000],[1002175,30000],[1040057,45000],[1040058,45000],[1040059,45000],[1040060,45000],[1041047,45000],[1041048,45000],[1041049,45000],[1041050,45000],[1060043,40000],[1060044,40000],[1060045,40000],[1060046,40000],[1061043,40000],[1061044,40000],[1061045,40000],[1061046,40000],[1002622,40000],[1052107,90000]],"2012005":[[2000000,50],[2000001,160],[2000002,320],[2000003,200],[2000006,620],[2002000,500],[2002001,400],[2002002,500],[2002004,500],[2002005,500],[2022003,1100],[2022000,1650],[2001000,3200],[2001001,2300],[2001002,4000],[2010000,30],[2010002,50],[2010001,106],[2010003,100],[2010004,310],[2020028,3000],[2050000,200],[2050001,200],[2050002,300],[2050003,500],[2030000,400],[2060000,1],[2061000,1],[2070000,500],[2330000,600]],"2041002":[[1302008,40000],[1302004,100000],[1302009,225000],[1312005,40000],[1312006,100000],[1312007,175000],[1322014,40000],[1322015,100000],[1322016,175000],[1332009,42000],[1332012,40000],[1332001,200000],[1332014,375000],[1332011,425000],[1372003,38000],[1372001,175000],[1372000,400000],[1382002,20000],[1402002,150000],[1402006,350000],[1402007,450000],[1412006,45000],[1412004,200000],[1412005,250000],[1422001,45000],[1422008,200000],[1422007,250000],[1432002,60000],[1432003,175000],[1432005,225000],[1442001,60000],[1442003,175000],[1442009,300000],[1452005,150000],[1452006,250000],[1452007,375000],[1462000,30000],[1462004,200000],[1462005,250000],[1472001,20000],[1472004,30000],[1472007,60000],[1482004,75000],[1482005,100000],[1482006,150000],[1492004,75000],[1492005,100000],[1492006,160000]],"2041003":[[1002004,160000],[1040000,200000],[1040085,200000],[1041084,200000],[1041085,200000],[1050000,112500],[1050021,112500],[1051001,112500],[1051014,112500],[1060075,180000],[1060074,180000],[1061083,180000],[1061084,180000],[1092001,100000],[1092002,200000],[1002141,96000],[1002142,96000],[1002143,96000],[1002144,96000],[1041052,120000],[1041051,120000],[1050031,300000],[1050002,300000],[1050035,450000],[1050038,450000],[1050036,450000],[1050037,450000],[1051023,450000],[1051025,450000],[1051024,450000],[1051027,450000],[1061048,120000],[1061047,120000],[1002138,100000],[1002139,100000],[1002135,100000],[1002137,100000],[1040072,114000],[1040073,114000],[1040074,114000],[1040076,114000],[1040081,180000],[1040079,180000],[1041066,114000],[1041069,114000],[1041065,114000],[1041067,114000],[1041082,180000],[1041081,180000],[1060062,108000],[1060065,108000],[1060061,108000],[1060063,108000],[1060070,160000],[1060069,160000],[1061061,108000],[1061064,108000],[1061060,108000],[1061062,108000],[1061081,160000],[1061080,160000],[1002176,100000],[1002177,100000],[1002178,100000],[1002179,100000],[1002180,100000],[1040063,114000],[1040062,114000],[1040061,114000],[1040082,180000],[1040083,180000],[1041075,180000],[1041074,180000],[1051007,111000],[1051008,111000],[1051009,111000],[1060051,108000],[1060050,108000],[1060052,108000],[1060071,160000],[1060072,160000],[1061070,160000],[1061069,160000],[1052110,100000],[1052113,120000],[1002625,75000]],"2041006":[[2000007,50],[2000000,47],[2000008,160],[2000001,152],[2000009,320],[2000002,304],[2000010,200],[2000003,190],[2000011,620],[2000006,589],[2001001,2185],[2001002,3800],[2002006,500],[2002007,500],[2002008,500],[2002009,500],[2002010,500],[2010001,106],[2010002,47],[2020001,209],[2020002,304],[2020003,427],[2020004,427],[2020005,304],[2020006,503],[2020028,2850],[2030000,400],[2060000,1],[2061000,1],[2060001,10],[2061001,10],[2070000,500],[2330000,600]],"2041014":[[2120000,30],[2260000,1000],[4160026,1000],[4160000,1000],[4160001,1000],[4160002,1000],[4160003,1000],[4160004,1000],[4160005,1000],[4160006,1000],[4160007,1000],[4160008,1000],[4160009,1000],[4160010,1000],[4160020,1000],[4160014,1000],[4160017,1000],[4160013,1000],[4160012,1000],[4160015,1000],[4160022,1000],[4160023,1000],[4160024,1000],[4160032,1000],[4160034,1000],[4160035,1000],[4160036,1000],[4031993,100000],[4160037,1000],[4160039,1000],[4160019,1000]],"2022002":[[2040003,35000],[2040300,35000],[2040400,35000],[2040503,35000],[2040600,35000],[2040700,35000],[2040800,35000],[2040900,35000],[2041000,35000],[2041003,35000],[2043000,70000],[2043100,70000],[2043200,70000],[2043300,70000],[2043700,70000],[2043800,70000],[2044000,70000],[2044100,70000],[2044200,70000],[2044300,70000],[2044400,70000],[2044500,70000],[2044600,70000],[2044700,70000],[2044800,70000],[2044900,70000]]};
(function () {
  var MW = window.MW;
  function G() { return MW.G; }
  function SHIP() { return MW.SHIP || { entry: function () { return true; } }; }
  // 船票（原著 Item.wz Etc 4031045 等；圖示、名稱、說明）
  var TK = {"4031045":["往天空之城的船票（一般）","往奧西利亞大陸天空之城碼頭的船需要的一般船票。"],"4031047":["往魔法森林的船票（一般）","往維多利亞島魔法森林的船需要的一般船票。"],
    "4031074":["往玩具城的船票（一般）","往奧西利亞大陸玩具城的一般船票。"],"4031331":["往神木村的船票（一般）","往神木村的一般船票……搭乘往神木村的交通工具時需要這張票。"],
    "4031576":["往阿里安特的船票（一般）","搭乘往奧西利亞大陸阿里安特的船需要的一般船票。"]};
  var ICON = window.MW_OSS_TKICON || {};
  // ---------- 買船票 ----------
  function seller(cost, tk, txt) { return function (c) {
    return c.yesNo(txt).then(function (y) { if (!y) return c.next('你一定還有其他事要辦吧？');
      if (c.meso() < cost) return c.ok('你確定你有 #b' + cost + ' 楓幣#k嗎？如果有的話，請檢查一下其他欄是不是滿了。');
      c.meso(-cost); c.gain(tk, 1); }); }; }
  // 阿嘉莎：天空之城的售票員（原著四種船票）
  var AG = [[4031047, 5000, '維多利亞島的魔法森林', '維多利亞島的魔法森林', 15], [4031074, 6000, '玩具城', '玩具城', 10], [4031331, 30000, '神木村', '米納爾森林的神木村', 10], [4031576, 6000, '阿里安特', '納希沙漠', 10]];
  function agatha(c) { var t = '你好，我負責販賣各個目的地的船票。你想買哪一張船票呢？'; AG.forEach(function (a, i) { t += '\\r\\n#L' + i + '##b' + a[2] + '#k#l'; });
    return c.menu(t).then(function (s) { var a = AG[s]; if (!a) return;
      return c.yesNo('往' + a[3] + '的船每 ' + a[4] + ' 分鐘出發一次（從整點開始），要 #b' + a[1] + ' 楓幣#k。確定要買 #b#t' + a[0] + '##k 嗎？').then(function (y) { if (!y) return;
        if (c.meso() < a[1]) return c.ok('你確定你有 #b' + a[1] + ' 楓幣#k嗎？如果有的話，請檢查一下其他欄是不是滿了。');
        c.meso(-a[1]); c.gain(a[0], 1); }); }); }
  // ---------- 上船（拿船票給船員；開船前 1 分鐘停止登船） ----------
  function board(tk, route, dest, to, kind) { return function (c) {
    if (!c.have(tk)) return c.ok('請確認你有往' + dest + '的船票。檢查一下你的道具欄吧。');
    if (!SHIP().entry(route)) return c.ok('往' + dest + '的' + kind + '已經在航行了，請耐心等下一班。');
    return c.yesNo('要去' + dest + '嗎？').then(function (y) { if (!y) return c.ok('好吧，改變主意的話再來找我！');
      if (!SHIP().entry(route)) return c.ok('往' + dest + '的' + kind + '就要出發了，請耐心等下一班。');
      c.gain(tk, -1); c.warp(to); }); }; }
  // ---------- 啟航前下船 ----------
  function leave(kind, to) { return function (c) { return c.yesNo('要下' + kind + '嗎？').then(function (y) { if (!y) return;
    return c.next('好，下次見。路上小心。').then(function () { c.warp(to(), '#0'); }); }); }; }
  // 碼頭嚮導 伊莎：原著列出六個月台（神木村、武陵、阿里安特、耶雷弗的月台還沒開放）
  var PL = [['魔法森林', '船'], ['玩具城', '船'], ['神木村', '鶴'], ['武陵', '鶴'], ['阿里安特', '精靈'], ['耶雷弗', '船']];
  function isa(c) { var t = '天空之城碼頭有很多月台，你要依照目的地選擇月台。你要去哪一個月台呢？\\r\\n'; PL.forEach(function (p, i) { t += '\\r\\n#L' + i + '##b往' + p[0] + '的' + p[1] + '所在的月台。#l'; });
    return c.menu(t).then(function (s) { if (s < 0) return; var m = 200000110 + s * 10;
      if (!MW.MAPS[String(m)]) return c.ok('（往' + PL[s][0] + '的月台還沒開放）');
      return c.next('好的，#h #，我會送你到#b#m' + m + '##k的月台。').then(function () { c.warp(m, 'west00'); }); }); }
  window.MW_NPCSCR_ADD({
    1032007: seller(5000, 4031045, '你好，我負責販賣往奧西利亞大陸天空之城碼頭的船票。往天空之城的船每 15 分鐘出發一次（從整點開始），要 #b5000 楓幣#k。確定要買 #b#t4031045##k 嗎？'),
    1032008: board(4031045, 'boat', '天空之城', 101000301, '船'),
    1032009: leave('船', function () { return 101000300; }),
    2012000: agatha,
    2012001: board(4031047, 'boat', '魔法森林', 200000112, '船'),
    2012002: leave('船', function () { return 200000111; }),
    2012006: isa,
    2012013: board(4031074, 'train', '玩具城', 200000122, '船'),
    2040000: seller(6000, 4031045, '你好，我負責販賣往奧西利亞大陸天空之城碼頭的船票。往天空之城的船每 10 分鐘出發一次（從整點開始），要 #b6000 楓幣#k。確定要買 #b#t4031045##k 嗎？'),
    2041000: board(4031045, 'train', '天空之城', 220000111, '船'),
    2041001: leave('船', function () { return String(G().mapId) === '200000122' ? 200000121 : 220000110; }),
    // 天空之城塔的魔法石：用天空之城魔法石卷軸在 1 樓和 20 樓之間傳送
    2012014: magic(2012014, 2012015, 200082100), 2012015: magic(2012015, 2012014, 200080200),
    // 往神木村、阿里安特、武陵、耶雷弗：原著的登船 NPC（那些地方還沒開放）
    2012021: closed(4031331, '神木村', '鶴'), 2012025: closed(4031576, '阿里安特', '精靈'),
    2090005: function (c) { return c.ok('（往武陵的地圖還沒開放）'); }, 1100008: function (c) { return c.ok('（往耶雷弗的地圖還沒開放）'); }
  });
  function magic(me, to, map) { return function (c) {
    if (!c.have(4001019)) return c.ok('這裡有一個#b#p' + me + '##k，可以把你傳送到#b#p' + to + '##k所在的地方，可是沒有卷軸就沒辦法啟動。');
    return c.yesNo('你可以用#b#t4001019##k啟動#b#p' + me + '##k。要傳送到#b#p' + to + '##k所在的地方嗎？').then(function (y) { if (!y) return; c.gain(4001019, -1); c.warp(map, '#0'); }); }; }
  function closed(tk, dest, kind) { return function (c) { if (!c.have(tk)) return c.ok('請確認你有往' + dest + '的船票。檢查一下你的道具欄吧。'); return c.ok('（往' + dest + '的地圖還沒開放）'); }; }
  // ---------- 一般台詞（原著 Npc.img d0） ----------
  var DL = { 2010000: ['今天有什麼需要幫忙的嗎？'], 2010005: ['你不想去黃金海岸玩嗎？'], 2040048: ['你不想去黃金海岸玩嗎？'],
    2012010: ['她突然離開已經好幾個月了。最近沒什麼工作，這樣也好，可是她不在，我也好幾個月沒領到薪水了。我只擔心會有別人接手這棟房子，到時候我可能永遠拿不到薪水……'],
    2012011: ['最近人類拜託別人幫忙就像理所當然一樣。如果他們以為我們精靈什麼都會答應，那就大錯特錯了！算了，你要找我做什麼？'],
    2012012: ['你好？我是麗莎。'], 2012018: ['你看我的貓咪！很可愛吧？'], 2012019: ['T.T'],
    2041004: ['你好！我是#b#p2041004##k，負責玩具城的警備。最近有些骯髒的怪物把愛奧斯塔弄得亂七八糟，我一點都不喜歡。'],
    2041005: ['喔，你好！我們好像沒見過……你在各地旅行嗎？我是#b#p2041005##k，住在玩具城，我爸爸是玩具工廠的管理員。有空的話，你應該去那裡看看。'],
    2041015: ['嗯……？我們好像沒見過。你在我家做什麼？沒事的話請你離開。'],
    2041022: ['我是參謀提根，負責協助玩具城的國王，讓這裡運作得越順利越好……嗯……'], 2041027: ['我想要這個、這個、這個，還有那個……'],
    2012017: ['我得再發明點別的東西。這次一定會很棒……'], 2012020: ['祝你有美好的一天～'], 2013000: ['哈哈，還有什麼可以吃的嗎？'], 9010012: ['哪裡可以拿到神秘的變身藥呢？'],
    2030002: ['這裡真是個奇怪的地方，看起來像一座廢棄的塔。喔，我是#b#p2030002##k，阿爾法小隊的隊員。我們在飛行途中發生意外，緊急降落在這裡，可是我找不到其他隊員……'],
    2030012: ['我已經很久沒在這個遠離人煙的地方看到人了。我正需要幫忙，很高興在這裡見到你。'],
    2032000: ['我是#b斯皮魯娜#k的助手。請原諒我不能告訴你我的名字。斯皮魯娜正忙著研究一個困難的新咒語，所以現在脾氣不太好。除非是緊急的事，不然請不要打擾她。'],
    2032001: ['我正在做非常重要的研究，請不要打擾我，離開這裡。有陌生人在旁邊我沒辦法專心。'] };
  // ---------- 商店（HeavenMS shops） ----------
  var SH = window.MW_OSS_SHOPS || {};
  var hook = setInterval(function () { if (!MW.QD || !MW.QD.itemKey || !MW.SHOPS || !MW.ITEMS.potR || !window.MW_Q_ADD) return; clearInterval(hook);
    var it = {}; Object.keys(TK).forEach(function (id) { it[id] = [TK[id][0], 'etc', TK[id][1], ICON[id] || null, 1]; }); window.MW_Q_ADD({ it: it, dl: DL });
    Object.keys(SH).forEach(function (n) { var Sh = { n: (MW.NPCS['o' + n] || {}).n || '', items: [], price: {} };
      SH[n].forEach(function (x) { var k = MW.QD.itemKey(x[0]); if (!k || Sh.items.indexOf(k) >= 0) return; Sh.items.push(k); Sh.price[k] = x[1]; });
      MW.SHOPS['s' + n] = Sh; var N = MW.NPCS['o' + n]; if (N) { N.shop = 's' + n; N.shopDirect = 1; } }); }, 100);
})();
