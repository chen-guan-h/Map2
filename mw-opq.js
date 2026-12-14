// ==========================================================================
// 天空之城組隊任務（原著「女神之塔」Orbis PQ）：照 Cosmic／HeavenMS 腳本（event/OrbisPQ.js、npc/2013000～2013002、portal/party3_*、reactor/2001000～2008007）
//   報名：天空之城塔 20 樓（200080101）精靈 汪奇；原著 5～6 人、51～70 級、45 分鐘（電腦隊員也算人數，等級不檢查，跟其他組隊任務一樣）
//   入口：打破雲朵收集 20 個雲的碎片，丟到光點上叫出侍從長 艾克 → 中央塔：6 個房間各拿 1 塊女神像碎片，丟到雕像底座上
//     走廊：30 個第 1 塊小碎片（精靈）／倉庫：打倒賽利恩、透明道具落在看不見的機關上叫出下一隻，找出藏著的第 2 塊碎片
//     大廳：打破唱片箱，把「今天星期幾」的唱片放到電唱機上／封印的房間：3 個平台站對人數／休息室：40 個第 5 塊小碎片
//     往上的路：傳送點迷宮爬到最上面，拉對 2 根拉桿 → 6 塊都放好找艾克 → 庭園：種子放進花盆叫出食人花，皇家食人花的透明道具叫出精靈爸爸，
//     打倒牠得到更奇怪的種子 → 種出生命之草 → 隊長帶著生命之草回中央塔，丟到雕像上救出女神 蜜涅瓦
//   過關：原著過關效果、全隊 3500 經驗（組隊任務經驗 3 倍）；救出女神後 5 分鐘獎勵時間（監獄、黑暗的房間、寶物倉庫），找女神領原著獎勵
//   碎片、通行物品以隊伍合計計算（使用者的任務道具規則）；只有隊長能跟艾克確認；電腦隊員撿到的東西直接交給隊長
// ==========================================================================
(function () {
  var MW = window.MW;
  var DATA = {"rx":{"920010000":[["2006000",377,66,0,-1,"eak"],["2002001",-799,-260,0,-1,"cloud1"],["2002001",-369,-258,0,-1,"cloud2"],["2002001",-54,-554,0,-1,"cloud3"],["2002001",-4,-917,0,-1,"cloud4"],["2002001",-268,-903,0,-1,"cloud5"],["2002001",334,-762,0,-1,"cloud6"],["2002001",452,-453,0,-1,"cloud7"],["2002001",194,-300,0,-1,"cloud8"],["2002001",681,-931,0,-1,"cloud9"],["2002001",1388,-887,0,-1,"cloud10"],["2002001",1068,-929,0,-1,"cloud11"],["2002001",744,-595,0,-1,"cloud12"],["2002001",1082,-680,0,-1,"cloud13"],["2002001",1450,-399,0,-1,"cloud14"],["2002001",921,-242,0,-1,"cloud15"],["2002001",1132,-223,0,-1,"cloud16"],["2002001",201,-443,0,-1,"cloud17"],["2002001",728,83,0,-1,"cloud18"],["2002001",-504,-540,0,-1,"cloud19"],["2002001",24,53,0,-1,"cloud20"]],"920010100":[["2008000",-164,-1064,0,0,"scar1"],["2008001",99,-1048,0,0,"scar2"],["2008002",74,-843,0,0,"scar3"],["2008003",-145,-830,0,0,"scar4"],["2008004",-3,-1006,0,0,"scar5"],["2008005",-134,-937,0,0,"scar6"],["2006001",-48,-916,0,0,"minerva"]],"920010300":[["2001002",-222,-520,0,-1,""],["2001003",140,-733,0,-1,""],["2001004",-222,-931,0,-1,""],["2001005",181,-1137,0,-1,""],["2001006",-222,-1326,0,-1,""],["2001007",140,-1542,0,-1,""],["2001008",-269,-1750,0,-1,""],["2001009",140,-1928,0,-1,""],["2001010",-222,-2131,0,-1,""],["2001011",178,-2337,0,-1,""],["2001012",-222,-2526,0,-1,""],["2001013",140,-2731,0,-1,""],["2001014",-263,-2925,0,-1,""],["2001015",-222,-3381,0,-1,""]],"920010400":[["2008006",-1706,-240,0,-1,"music"],["2002011",-342,-146,0,-1,"stone3"],["2002004",-838,-925,0,-1,"lp"],["2002005",-1717,-926,0,-1,"lp"],["2002006",-3055,-924,0,-1,"lp"],["2002007",-357,-925,0,-1,"lp"],["2002008",-2615,-925,0,-1,"lp"],["2002009",-1285,-924,0,-1,"lp"],["2002010",-2176,-925,0,-1,"lp"]],"920010500":[["2002012",-47,-1417,0,0,"stone4"]],"920010604":[["2002002",-1061,77,0,-1,""],["2002002",-464,-42,0,-1,""],["2002002",461,-43,0,-1,""],["2002002",767,-103,0,-1,""],["2002002",1058,17,0,-1,""],["2002002",504,-223,0,-1,""],["2002002",-1063,-223,0,-1,""],["2002002",-796,17,0,-1,""],["2002002",908,-282,0,-1,""],["2002002",-783,-402,0,-1,""]],"920010700":[["2008007",-283,-4980,1,-1,"1"],["2008007",207,-4983,0,-1,"2"],["2008007",-49,-4980,1,-1,"3"],["2008007",77,-5053,1,-1,"4"],["2008007",-164,-5051,0,-1,"5"],["2002013",-43,-1710,0,0,"stone6"]],"920010800":[["2001000",-639,-341,0,-1,"pot"],["2001000",430,20,0,-1,"pot"],["2001000",200,-338,0,-1,"pot"],["2001000",315,-701,0,-1,"pot"],["2001000",-870,-701,0,-1,"pot"],["2001000",-870,-341,0,-1,"pot"],["2001000",315,-339,0,-1,"pot"],["2001001",200,20,0,-1,"pot"],["2001016",199,29,0,-1,""],["2001016",430,26,0,-1,""],["2001016",-756,28,0,-1,""],["2001016",-640,-333,0,-1,""],["2001016",-872,-331,0,-1,""],["2001016",-872,-691,0,-1,""],["2001016",311,-691,0,-1,""],["2001016",318,-334,0,-1,""],["2001016",199,-331,0,-1,""],["2002003",-755,19,0,-1,"pot"]],"920010910":[["2008007",-280,471,1,0,"lever1"],["2008007",195,466,0,-1,"lever2"],["2008007",-70,505,0,-1,"lever3"],["2008007",-136,99,0,-1,"lever4"],["2008007",32,-53,1,-1,"lever5"],["2008007",-116,-50,0,-1,"lever6"],["2008007",-291,99,1,-1,"lever7"]],"920010911":[["2002017",158,-662,0,-1,""]],"920010912":[["2002017",158,-662,0,-1,""],["2002018",-270,-908,0,-1,"party3_box01"]],"920010920":[["2008007",-137,207,0,-1,"lever1"],["2008007",42,206,1,-1,"lever2"],["2008007",-81,-26,0,-1,"lever3"],["2008007",-2,-27,1,-1,"lever4"],["2008007",-120,-390,0,-1,"lever5"],["2008007",30,-390,1,-1,"lever6"]],"920010921":[["2002017",158,-662,0,-1,""]],"920010922":[["2002017",158,-662,0,-1,""],["2002018",-270,-908,0,-1,"party3_box02"]],"920010930":[["2008007",-120,339,0,-1,"lever1"],["2008007",27,331,1,-1,"lever2"],["2008007",-71,-301,0,-1,"lever3"],["2008007",-18,-301,1,-1,"lever4"],["2008007",-282,-477,1,-1,"lever5"],["2008007",184,-474,0,-1,"lever6"]],"920010931":[["2002017",158,-662,0,-1,""]],"920010932":[["2002017",158,-662,0,-1,""],["2002018",-270,-908,0,-1,"party3_box03"]],"920011100":[["2002014",-184,357,0,-1,""],["2002014",282,549,0,-1,""],["2002014",278,204,0,-1,""],["2002014",-175,41,0,-1,""],["2002014",-92,-175,0,-1,""],["2002014",178,-380,0,-1,""],["2002014",294,-24,0,-1,""],["2002014",282,-249,0,-1,""],["2002014",-186,-371,0,-1,""],["2002014",-193,-620,0,-1,""],["2002014",277,-563,0,-1,""],["2002014",280,-765,0,-1,""],["2002014",-89,-840,0,-1,""],["2002014",-188,-1274,0,-1,""],["2002014",-31,-1395,0,-1,""],["2002014",283,-1354,0,-1,""]]},"area":{"920010500":[[-205,-850,-119,-767],[-71,-963,-10,-876],[40,-850,116,-776]],"920010700":[[-361,-2712,236,-1935],[-358,-3487,252,-2721],[-349,-4246,248,-3492],[-358,-5011,250,-4260],[-354,-5805,260,-5027]]},"icon":{"4001044":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB8AAAAaCAYAAABPY4eKAAADAUlEQVR42r2WMXrbOBCFfyZpWE7LclKqxB4BV5COwDO4jI9hXoFHCNt0RuvO06rztOyYAgBNK5Ile7MLffgIEbLfmzczD2jYDFVdRMTdzM39O//XiDEuy7IsLy8vy+PPn4uqrvO/wmxqxM/PzwCklMD99RciHA6H9auZNX8L/FtdeAV0x1dcAXceHh7yGjgcDu8q8RFyjaouj4+P9Q9XEgJs4kdEcHdUdV1viYsIKSXu7u5uJvANYBxH6nMfIxrCGumrIlsSr2TcHTNjGkeGcSSEALDUlF4Fd3ekvEiWcHemEv2UDCFH5sA+RhBhGicggyNg5nkP0P2ecRyvEqibS9/3BFXGaSLGWEIV3AxEsJQIITClhJkRVKn5KfhYkb8UMcMwJOCfS+BfKolhGEhmxBgzYNEimSGAhkAqoFqAHdYUrNLVenGn7/tQUnB2fN2s783sR9d1dJk1AF3Xkp6c3U5p2xZ7eqIVYBba8pEWjj7TtS1Hd6TrAJiPR+ZM5P69yGtxNcMwYGb0fU9KCRVFJPe/iCCqgCCaZ5a91IwIZra27LXx5VwdjOOIpUSMca3gEBQBwqbV3Cz7QpFeNt1h+eUrmSuyr2Oe53s7Hn+0bUsIobRiC+2MtEIr8PTLmFvoVJFO8HlmhpwaM+Z5ZrfbZceE+/eq/dJY9vuIiDJNEwB935doc39z6gdlrSIksxp58xlwRGSprScIU0qoCJrNBNzXFjttt7o/ThOq+ofz3WSDqrqYGf1+v1puLkAt+7m+3BwNkguyWrCvvceY1Ws+BL5Ng6quBpPKWRCLs1XJMwldgUWKWQGTGV4U+OzxuIQQUJFstaUe6qFTjYZyKtbgzRzD/zX4m3TEEHL/u5NKhO5OCAERsOTZE8ooZJu/cjEQkaUet0E1F10xIncnpbR2g5YDyt0/Fblc2X+55fZ0TXY5AyY3Enjj2punb+8ozQXQc/MSkXNA5947YGX6mzvcCbBunp+N+BqhP8BPAfzWf3Sy52ei/pDs78krF4j4jYQA+A2MccOGuw+iOgAAAABJRU5ErkJggg==","4001045":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAADmElEQVR42r1W4W2kPBSclWjgbQmTErwlkBK4EkIJRwnZEpYS2BJwCbgEXgm8Enw/bBz2siRE3+lDQiALPG/G88Y+4R9cQsb13VRP+D8uIeM4jnGe5zjPcxQybgvZu07/leVwu8E5BzODmUFEICJ4uVzwT1VYGY3jGJdlifM8x2ma4jxNcVmWuCxLXK9lWeIwDIcU+BZ0+gtwmqY4z/MuaIzxKXD1E1nHYQDJIisAkISIPHxvZvDeo2kaXK/Xp3NWRwCncSyTq2oBBPAAambQEKBmUFWcz2eDiDxb4+prhmOZ/CuWW0AAaNt2/eeMPPatq4WMw/s7hARJqCrMFAIBRB5Ag/dQM1yvV6gqHImgCjM7/aidhIzj7QbklkgsFWaAc+5jLMutqrj2PUjCe79V4Fvg6gF0GIq0GgKCKpiZi0hmn9av73vADM459Pe71c7JUbaF8VbedR1DCCAJl020GqbrulRMZq9m6RsReO8PA1dCxtv7OyCSzJEBtqA+hMQQQO3qLNGHw7fuFjIeSaoqrQlACsQMITN2ZHFpn9cRG4OGEKAJYGrq2gmJpq4RVL1+k1SmeqpStXkgt8bq5i43fwI1AAJh/liLN5yQcHRwdGgEtYgAZsUjIpK6AsDrr1cPMlbbUMgKpl7sOjjnto4v7977lS1M9XTt+zjcbkXu1SfOuTxfKrhtW5BSBzVU649N0xTDIISiquTefZDqiXS/2jYKYLfbTQSAGuAcYaofoEL0IcBUT8UEJOPvtzdYDoS6aUogbENjVaTr+6fb3XZDkFy4IyFC+OARQjh9ChCS8a1pcPceTV3Dh5AYS04tEQhd4d12Xfm3du58v99tN4JT5J6+jEyYoWmaVIwQrnYADGabtsmBomqoHfHath8ERAAD1HRd79OhE4iQkSKo6xoCAR2RjVrYpwIMIWg5dawbwt37ErHee/T3+6dlqfb6LKRenYXkUL/D0eWASY1v6/o5l95zupGEcyymNFU826GOnoUWIWUex5JuVoJE0TR1aSOSMBhMDf31ChHi7u+mqucfn0AAnE0VL5fLBBFXCkBKvCR3UeshQtUU9tEMPwZeGb3CTF4ul0lExPLpxDZSrm9916VNZxNOR6SWv557YxBypAjGcUwbjGWJSQTvEdL+/bIm8h6w7Nx7RWwL+L1j1DYDar4/9dcKws1zl+kzjJ0xewZc7Uj8NJIPgtoO8CGp8QVL+YLdkWIAAH8AaEuSUGoeU6gAAAAASUVORK5CYII=","4001046":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAhCAYAAADH97ugAAACVElEQVR42q1W7bGqMBA9Ojawr4RtIS1gCVgCluArwZQgJUAJpARTAlsCWwL3ByQ3oFdBzExGEiEn5yMfO3ypMHOftkVkl7Z33wKpqiq2vfew1k7A9t8CYWYQEbz3UFUUeTFhedgKcr/fAQB1WcKWJQAMQEUxefewxY+qqiILUYWIAMCOmXsi2iYVEfVd18Xatm3fNE2fylQUBTFzPw/IKiZd1/WhFEXRt23bXy+Xp4OmfR+HQVWhQa4/ZNqUulT78Oy9f/vdYY1s1+t1MjARATq05wt0XlYxyvM8SqYqcM5BVULasBkorBdVhXgPAgFKIADEvGiS+zXeqCq8FxATnHfI83yxGvs1bJxzyPMMRDTINqbvq4ycc4AOUgVPaKybgQIbEYGKIi+GMJzPZ2RZFtcPL/Bp/wqkbdvBF+eRjZI9SLVwT9svWf0BBIknvzHf4NFEsnGgwEa8wBjzdKf4iFEwnJknHtjSTgAoeXcVUGDjvYCIJjOeD0ifhiEEwHsPZopA0QfVyDD2fSpdMDhlkwYgzD7tWwX0K5mf+BLkUlX8t3YuM87n89udOwKlKQsDxJQlQCkbYwzqul6+1zFz3zRNXJjGmAgyl3C+wTrnFrGJB5+qwlqL2+02AUkXZMqoHK9VS0HiTTW9BMZAiCDYbIzB8XhElmWo6xoi8m/JteKBkYjsTqdTf7vdIOMxLdM0WQCXEeQIwCwE0VAD9fGw5PbV1yJi38181q8ABIDskmOFk18kRw2tkWjOJAAdngymC2c8/0//AHqULk3ws2vDi9m/Bf8BILbCsZQO/WYAAAAASUVORK5CYII=","4001047":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAgCAYAAAAMq2gFAAACJUlEQVR42rWWMZKjMBBFP7OTOOwNHXa6IVfQHoEr6ArjcCYzR4AjmCNY6WToCO50Mzp1pg0MtsAYmzFWFSWXLPT4rd8tAfNbw8xh7ktvcyYzc9gVBX1Yi7mwtzmQuq5RVhWICD+BPQQ5HA6hruvQNE0wxoT9fh/mgN4fCtduh6qqAAAigle1sN1uQ9M0IYQQmqYJ1tpgjAmLhY6ZQ1EUPUhd18FaGw51HXZF8TBs0gyqCiICEUFVISJQVTAzRHUZezNzsNbCGNMbJyJYa+G9BzEvY29j0rOyzgTMDBFBlmVngzwFOoXpAuH264noDDdp+hyoCxsAeO+vAF2/yXOISPKUIptlQLvxHO1FF0KdmU83Qc57oHUbEUG8RxqFao4R7rnubOfh+KKKRAQpM1T1CgZgdh69T4GICNzCev95j7IsHzbCTUUikjjneg7rJe3M/bkbum6fACBG6Q8q+KQZnHN9wosUJc45ENNFVRvCLnkXPcrjg04HwMVAIpKUZXmpfS2EX6EIwGmvLocUFOgKalgydElZlvDeQ/xJFbVm4Rmm+PXgvK/v7+/P9A8DxxVWawKt11gdj/in+qmqX0vd6wjA702ew3t3UiYam4VGnl5LRhbEYGJvjJn3AJBFR3zlHETkb5zTUa8ANIkWufVVY1Aw80cHzE/O3AzvNu0jACSJFuWov6VurILYgXnyWMkQxHeU3LyRTfzWqdBhAkIYrXxXY6Pw/0hCV9mZh0mqAAAAAElFTkSuQmCC","4001048":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAYCAYAAADkgu3FAAABx0lEQVR42sWVMZbbMAxEv7NuVKJNidal76QrqE06+whW6dI5C6+AK0yrzilIcfkcy9J6i/A9PZqyhMEMBtCOjcvd7wCS6j1Ju63v79ceMLM7wDAM85mIAGA8j3ehTYC7NZDb7cbRHRU2ZjazIaWEJM7n8yrYj1dSXS4X3B1KcDOrQGaGez4Pw1CZL62PJSbX65XD4VCDmxmS6LqOaZrAgKmj6zq67ieHg5NS+jVN0+8vMZrlMUAhJGV2/ySVLy9MN0s316WyoCpXayIJRGEJsxH7vl+UcP9cuhzUzPDjETeawEKflOvzjeu321uCox/BwA0i5oCe2SmXKIoLH3pru+syEy8y0RiCukdEZqFvNGykNFs8nyNT8DZjZbYiF0lkQzwyfNmwrSGQqkQtYyQiAnPP7EKMf0YiYvelEWSlWCkiZ9w268ysjKP8+80RZGb30+mEmZFSZOcVIDcjijyz3cdxfDmGVmdd3/d46adnDQ2sgqwCtdP7VKa3HgC2fi42f0/ajp9rtVT4/7q2ZmRvxNYrIHsS2N4AU7MLqEW0hWsJdDHzh/sCAoh9E9Sb/V0mi+D7J8G0MePH//SEzaJ0rySyBVBtAf8Lo2oDrQkNticAAAAASUVORK5CYII=","4001049":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAgCAYAAAABtRhCAAADU0lEQVR42rWXrXPjSBDFf05MBPugYFPDOXjQdGECD1p/wgVuWEyX2TRMoccsauahYmlqpqZiOqAPyx/reLO5qZrSjFTVb1736+7RhF8YqtqM92Y24f8aqtpUVdVUVdW8v783u92uOT3Al4K973ZNVVVNPz4LevfZQ4gIIsJqtQJovpzdmOGYaVVVzSbfNEG1+jKGMcZh7e6Y2Vg4aFAc5MsA3f1oXRTF8E5EcHfyPCeE0Pw2oJlNlus11gGcMlRVRFpyq9WKj0R091nB9KDufgT6JS41s0mWZcO+KIoBrAfv13meX2V5d6tSx24MIZynyCjW10Cnt4AtFgssxsGNQfUM0EUQd/yC0G5mqKrNy8vLxRj2Ro8Md0wBNpvNxYJwdw0sz3NEpBWFKlmW/fTkfeUZQN3ZbTZnrr271hXMDBEhhICqDq48ZdaLZmDfg3ffxuP+MrMNMW5RVeq6pq4TRFJSTXl+fibMZkiSQtICbLdbXl9/UBT/AglJXZOkKYkIf3/7RrHdfnf35zPRHNzIwGxQIOCuaB8/HEG6yvPWKQXe1uuB3WKxQFSPWJ6pVEUwd0IIg0tFBBXBOyNPyyXzEGA+pyjecO9yEhA9FIDHLndXqxVZljXAZHrKrl1Lr+2hpMl8TowR1ZalqBK7AiAC7gcw97bg9zeCLMsabePfTMeBP3QHbztEJ5ZxXokIi8U/ZE/ZUATkcL6hs5xcPya9/WnPbj6ft0ZFcLdDOnTWVITCHTcje3oiBAUENwMRVIWiiB/ec45i6Ga4KvNR/FQVAcxb1uv1uo1fn3+q7bcbwACmqto8PDwgIjwtl+Rdkveu7MEeHx8BmIeAc9xtzezmG9zU3V1FREb10fuYurPuYhJUiWYU/b5jORbHLeM+TdOXVJXZbMYsTfnx+spfsxmxLCljRFSovQYR0jQdZoyR/X7/y3fTqZm5gLg7PctohsU4JK2Mel/HKAJ/fqZ53wNL2++/hxBIk4S9G2Vp+H4PdU0qQp0klGVJXdeUZfkH8AokN856DDjpcktF5H2sPnNvU+GQVz0j+QVCPno64JMP/h0AsgtAcsX4pfcOGHAUcOmmjp5j43Ijm0tgA+Bp8ZYrBvxGMP8J4LlLRyyvuU6usPnwEP8BRNgqlanEAGAAAAAASUVORK5CYII=","4001050":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAUCAYAAACTQC2+AAABUUlEQVR42uWUYW3DMBCFv0wlcINwFEwhFDIIHYSOQikUQkohFEzhUXgQuh+NomxqWiv7OUuWFdu6795z7joaRmbets4kdS0xuhbIOI5ExLJ3OZ/JTGRzvV6bYG+vLkjCNrapVdQqJCGbzOR0Oj1V3ATKzNswDGADYAtbEEFGEPMcx/El7NDiryT6Uuj7fvmOTCKCzGwJsa0oM29935OZnC8XJK3PCGJ5t8+Pj5egwxMVjohYZ+zZQklUV1QrrWNTUUREKYVSCsMwcP76+gFUrXf7Zgt3K7LtOk3BbF8Fpmm6K5ohkgjAf62jzLwdj0cygiotIIC4q8azla9qqalgS0kyC3V+E9sLvLU7dHtbkCQD7/zb0TXeix2x/QwUDwLHDphXqwF367/1wdyCbmb+a9+AAB1WQXO17lWyCT88CObGjH+f+YGaTeueWbTVbdwC/wYUfKYxYs4s3AAAAABJRU5ErkJggg==","4001051":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAYCAYAAADkgu3FAAABaElEQVR42t2T0XHCMBBEHx4auBbUgigBSqCFpARagBJECaYEVILdwrWwJZAPDAMEObIn+cnNaDyyRve0qxXMKDO7mNllyp5mDgQgxsgUWDMV0nUdIQRCCPyJokfInGqYWWY2yb5JoJuatm3JOU9S19Tatt/vAehzj7vf12pVLWtTtt1ucXdcDuhu368oMrNL257pug4A7/3aXMbuY0fOmRhjlarmp5Qhx11IAjPAsBCw4X4kVcGaMYi7IyAEG96OIfkwtyfrYozTrDOzy/l8RhI598QYCSFcoRJmV4Ckp32v86owSOJwOJBSeoLcxmvcj8fjbd+iBFqUQ9DeG0lCLjSkbb1es9lsiDFyOp1GAaOgGyylRN/336xJKX2uVqs0KF3UxHtR84ZKVQv5n1Ur3Wb01hjI3jS2GTA9fAXcL9MKowQtnvzlvwAHfPnQNDx85yopwpdvmqnyxK9reqOmaN2YRVaAqgb+BUYRviP4gkeyAAAAAElFTkSuQmCC","4001052":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAATCAYAAACORR0GAAABTElEQVR42t2U0ZHCMAxENzdpQC2IEkQJbsGUcC2QFmglLUAJdgmohNsSuI+QXIA4mHyeZjwaKxM9rWS7wYcmIrf5nmRT81/zKSDGiBAM5BDvuq4K1tYASOJ4PEJEoKpQVZBEzhkpJez3+9s7WPsO0vc93B0hBIjI2C6QhKlWt/xrDZJSeoCMAHeHqk6x8/n8Mrsq0BziOf9B3IfYuO5gEUFKaRW2BPqJMeJwOEBVp2TuPnkze5iVu0NEcL1ei7BmSU0wg6gi5wwAA9AdADDObLTL5QIzg4jAzLDb7RZP4Ysikk12B++Vm9mkwswmpeOhUBHknEGyCFm9R88tCGZD/K70O0Z0pxNqL2+z9UX45FX4n1YrXTbk5hpIFhLLBhhnngCmYUphlaDFyp/iBOAAvJ0l1ZnfqqQIbxeSsbLi529cUFNs3VqLpABlDfwXKhjQm+ipHu0AAAAASUVORK5CYII=","4001053":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABsAAAAeCAYAAADdGWXmAAAC10lEQVR42rWW7XXiSBBFL3NIoDaESqEmhJ4Q5BBmQsAh2CGYEKwQUAjTKbwUKgT2R0sCBDLY3u1zQKCPul2vXldrw/8zjov/m/nrPwMYmEP3OzAzMhNlMjwLYLP9NsDbj5e3jswkM6kSBnRdB7XON2+/I9PLoZAJmckwBs1MDKPrCpKo0pdhR4C3Q0eSSE2mEgESknA3uihUqU0gF4V7VK63txMks0UpEfRjUHcjPMhsIClRf+L8uIsxjrv3wuHvC+bOyCDCKaUwSGTmDPIwqoTUzp2P7T3Q+98dbkZVZajCDLpSyEz6YUBjjdwdD2O/79E0IzPOdfwIdnw//MbNGGqlSsQ4+ypRa0WZuBkRQYTT9w2eSsxttvwUcE3G48uhw91HUCXciQiUOYMMRlAgNctPiSwlXM/MW+FrrUiiRCHCGYY6gwBKKe2+MdPZ+maYGVyqeDOz47RAawpzI/wWKOhKmUFVIpVzVvunCnnp9qvMrEC409cBM8PN2ff93HqgXe9KaRKPIGZPNLOA7sp43O26eQ0ZhlIzyAB3b92h6gI0PeNuvD4NN9fwj2Wt3IxBtTXSsy5ho5W7rpDK2aFTnQDMp6xuj+1lrUor7DikRBKGzbW7Ao11MjNKxGpWVzK6+dxIVdXKkG3bCPeLNbcEefhNu6/CzFqrSXLu5h5+F1RK4G48P/Uf9tvtaRG3FqSxe2eCh12BJsgS9Odnf7exX2SmHA2hCRQAo8V14bjJ4u7G86/+oR1ke16vYep3bpRwNEo2gcxORnE3Xv8MqObDW9VmklBKhkFE2OzI82yWtUnx6XeY7cniiXtbK3XQuG/lBeSzmazKmJmU0prvJJm707+Kuh8+u7Ovy1h2TpKtvxnU17x652tXPj1uBlq+VP6zCG5fAObZMYHcLALe+rACXs1gcT7HLUDbBcjPjl/NaHUC25UZ54MzX17LG1l9KONHctkKOB+ZwL8giwLN4xRZBQAAAABJRU5ErkJggg==","4001054":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABsAAAAeCAYAAADdGWXmAAAC10lEQVR42rWW7XXiSBBFL3NIoDaESqEmhJ4Q5BBmQsAh2CGYEKwQUAjTKbwUKgT2R0sCBDLY3u1zQKCPul2vXldrw/8zjov/m/nrPwMYmEP3OzAzMhNlMjwLYLP9NsDbj5e3jswkM6kSBnRdB7XON2+/I9PLoZAJmckwBs1MDKPrCpKo0pdhR4C3Q0eSSE2mEgESknA3uihUqU0gF4V7VK63txMks0UpEfRjUHcjPMhsIClRf+L8uIsxjrv3wuHvC+bOyCDCKaUwSGTmDPIwqoTUzp2P7T3Q+98dbkZVZajCDLpSyEz6YUBjjdwdD2O/79E0IzPOdfwIdnw//MbNGGqlSsQ4+ypRa0WZuBkRQYTT9w2eSsxttvwUcE3G48uhw91HUCXciQiUOYMMRlAgNctPiSwlXM/MW+FrrUiiRCHCGYY6gwBKKe2+MdPZ+maYGVyqeDOz47RAawpzI/wWKOhKmUFVIpVzVvunCnnp9qvMrEC409cBM8PN2ff93HqgXe9KaRKPIGZPNLOA7sp43O26eQ0ZhlIzyAB3b92h6gI0PeNuvD4NN9fwj2Wt3IxBtTXSsy5ho5W7rpDK2aFTnQDMp6xuj+1lrUor7DikRBKGzbW7Ao11MjNKxGpWVzK6+dxIVdXKkG3bCPeLNbcEefhNu6/CzFqrSXLu5h5+F1RK4G48P/Uf9tvtaRG3FqSxe2eCh12BJsgS9Odnf7exX2SmHA2hCRQAo8V14bjJ4u7G86/+oR1ke16vYep3bpRwNEo2gcxORnE3Xv8MqObDW9VmklBKhkFE2OzI82yWtUnx6XeY7cniiXtbK3XQuG/lBeSzmazKmJmU0prvJJm707+Kuh8+u7Ovy1h2TpKtvxnU17x652tXPj1uBlq+VP6zCG5fAObZMYHcLALe+rACXs1gcT7HLUDbBcjPjl/NaHUC25UZ54MzX17LG1l9KONHctkKOB+ZwL8giwLN4xRZBQAAAABJRU5ErkJggg==","4001055":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAdCAYAAADLnm6HAAADEElEQVR42rWWr5YiORSHP2YxyDtyZfYR0o+QkSNr5EqQI+lHKB4B7DryCMS2I3Yd147jWlxGBOgCChp6uu85OVWVSuq7f35JasDnWuncD/oGfPlEcNkWbz3wctY+FlrBoZTSlHZJWW+lnL5blW1ZfTx8U/x8U1wppTmBrza1+YZSynKz2brVR8JLhb+Cz+HTJWW6pJTSls3WlfUmFN+8pn/4Z1E7BXEOd+ycxYj3Qsq1/G3TApBtQVZFVVkuHYJMvg5yGbxX2aut4ERweJSEIzCLEQNEYBpaQMkWqwNaHUoJNEOu3YNHM1DW24BaRqjwTMIhZE1nEc9OwKq1zadj1CJPsfYPH4UfzIsnWwKpzykbPghRnwGw/QJU5cKxp692XJr3OlBKafYfMBoXiJpwAg5B1cgKzir4AO3LSBd+dXc6h8/Xgho4gbEPLDQxdoFkCS/CZKaYgfd1wrRpD4kh24yUDSfw4+mSOXxLbO1aUK3COsC7toiKKazmLZBPojUzUgbv+uG3HChNy7Nz0qrWMk9D4DlFnJOTgSlD28oRCqB7AeRcHb8Gv3YWlPFcGI+l9R4wCAEmMV4M1IPCzY7NS0C1wr2D52+3Sz28iHwqLCbGQd4hQIx2VHvXYqzvnbxuPFlS1YO7HfnB/urCfQNpsWM8B9MRf3vjJe34/l3QXztGIxAZYWa8vPyP/qopHskOVdjt4L+44+e/wrd/dneJfNgV3H53wgwM651g+/rGCL7hOCpX/RHC5VK7ZV86y3EAMF6ipuAD5L3g5Sz9uoeZ1vvFooLT7O2a3xJhmS4dpp2Tpcc0V8fE1Uw5fwF+6Hw5EWGKigiIh7SokR9SLICpkJPhfH23mPDIhtZrg64AAVwA7aReHDgHqqhmXI698/kTB45/J03LAmF8cMD5Cp/9+Fjo1a23mVN8oPiG0syZf8aPIze23rbzq3QLLO9o95XgLMVydr3W95ZZ52qd56v1vBVFnzN9sL5+A3Tf7NpZcIC5zvW9kb/l1NXjWG5MtjtB1hP9wyW4lWq54ozd6dTRfgMy7sqli+gMVwAAAABJRU5ErkJggg==","4001056":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAcCAYAAAB2+A+pAAACAElEQVR42p2W4XHkIAyFn2/cACmBFnAJXAlpwS3slZC04BbSgktYtUAJUQnkRyyfjBHGywyzGK396QkhGPBayx3/GV42WrCPxwOJ6GBMzAAATgkAQNuzxRh6gR+Pxz6xrus+FlABQ3Cu6cDQCywVls1SXDgwXIFzCfQh7MavZTm9QMw7pJwXBzS8Bs5zjLuKuI1LJ2SslZYqa0sggkcLSkQIm8pS9b/Pz5O3wblDWJXCy6zOcfswp/QfygzvHHwIO/BbhV0cm47hvLXXcgwBnBKc9ycHlnU9AWvw3ja2oM57JGasRCfo2xZ+Pf8EuuGiONcyUtbLgO7vPpWtF/zHyj5rrUpoK/xX4CxJUWZlrW2gLNBaYdEZXo6riluJo9tz6+X8VNnD1hKPlkWHegLwvCiZE4A5xr2grERNJ05rbK3t1ABOqqZ758ApIYYA5z2c9yBmxBAOJXNsJVIPXJ9aifmw96UCxkoCjncyUUIne91vz7LWUtflWZfd5fcoPZ1O+ZUtIY68z/PJ9rUsJvSW4lKtVlxmPxHhfZ6RiKpQDR7uqhYoqWyX00sfKL1Xn3xHPQCEEKzj8qXLXu4N86LuXwDejO/xncueyPq+CMDfCzurX+lVsDO6dqYcm8oKaNo6jwbUq18Y4N7GrYsADCXcqai0cUVtd6hbIXWGE9zpDH4ApjAtAgK/zQEAAAAASUVORK5CYII=","4001057":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAcCAYAAAB2+A+pAAAB9klEQVR42p2W65GrMAyFDzs04JTgFpwSuCWkBVpISsi2QAu0QAmrFlzCqgTfP4gVwjYmmmFicOA7R5YfHT6L1PCf7uPOEuz9fCIS7TojMwCAYwQA0HpfYnStwPfzuT1YlmVrC8jAEJyrCuhagdahjZJjI6A7AycL9CFsnfM0HV4g5g1in4sADc+B0zgMm4thbVsR0tZOrcvcEIjhvgQlIoTVpXX9+v4+qA3O7dKqHJ5WdRrWD3OMf1BmeOfgQ9iAv++wH18i3GecwqpgjhHO+4OAaVkOwBy8Nb5qUOc9InMWensRbq99pf882sHiOOUqUsYrB9XvamCr669S9ZXGykJr6T8DJykKW5W5WEFJoLmFRVe4bUv0Leoi0W4BkdRaqFR2yxAXwTrV9xn4QX3JvM/AOAzbgrIQVUV0OtVnkataKSa9YxHRNjtExBACFvqrj75WSCWIDr1rRebd3BcRQzgWYH+lEiV14sav9+JU1nXtXC9Aud0pfTIlRMhjHA998zQVoZccW7fasd29iAiPcUQkykI1uLvqWqCkppRMOb2htB590hX3ABBCKG2XHx32UmuaJ3X+AnArfI+vHPbE1u9JAv6d9LP6lSsLdoVLi7HtojMDjevFfQHq1S8K4NbIiukrKc69xI0AzrhtTnUtpa4gghvF4D+KEzLPDxS2iAAAAABJRU5ErkJggg==","4001058":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAcCAYAAAB2+A+pAAAB+UlEQVR42p2W4XGDMAyFn3ss4IzACu4IdIRmBFZIR2hXYIR2BUaoVvAI8QjujyJHCAtMfMfF4MD3nixbdniu5Yb/uKcHLdjn7YZItBqMKQEAUowAAFruLYZrBX7ebuXBPM+lzyAFQ/B+V4BrBWqHulmOlQB3BM4a2IdQBn+mafMCpVQg+jkLkPAaOI/DUFwMS1+L4L50ql3WpoANdxaUiBAWl9r1x9fXRm3wfhVW4fAwq/OwfDjF+ICmhN579CEUYP4Nq4+kSLhccQjbBacY4ft+I2Ca5w2wBm9tbg/K/ZloA3WvtHKf4v99K7yAaxnJ82VAy7v378dYK/jFyj5rrjR0L/xH4MxJobOyusD/QZmhHGIrw3WfW9eiLkWC7x/OOLQaypndMsUmWIb6cgXu3/tb5uUKjMNQNpSZaFeEk6E+ajKJdDLJikVEZUWwiCEEzPTIj24vkSyIbLJqxZRWa59FDGGbgN2ZTOTQsZt+uWenvK9L53IDqlWn/MySYCHv47gZ+5kmE3rKsXYrHevqRUR4H0dEoipUgt1Z1wwlcUDg6iULSuvRJ59xDwAhBKtcPnXYy61hnsT5C8DF2oPOHPbY1v0gAG9HG5/45asK9sYlxei+6UxB43KlzoD24hcGuLVVxXQ7Ia69lBoBqeK2OdR7IfWGiNQoBn9CoTMzcdTCGQAAAABJRU5ErkJggg==","4001059":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAcCAYAAAB2+A+pAAAB7UlEQVR42qWW4XWlIBCFrzk2wJZAC7SAJaQFW3BLiC3YQkoILdACJWRKID/WYccRFF/mHM9DefLdO4zAgNcid/xneLmzBftYFqQYD52JCABAKQEA4n7fYgy9wI9lKQ9CCKXNIAWDM+ZSwNAL1A51tBwrAcMdOGugda50fm7b6YVIVCD6OQuQ8Bo4z94XF35vaxHclk61y9oUsOGxBY0xwu0uteu/63pS64w5pFU4vK3q7PeBKaX/UCJYY2CdK8Av83UYJCBgpfUWdgmmlGCsPQnYQjgBa/DeeLuCGmuRiKrQiSZMNB2eLWbpBrPjXKtInq8aVL4rgb2u31rV15orDb1K/x04c1HoqqzFDsoMDQiXFa7bHGOPuoAAD3+aSw3lyu6Z4iZYpnqlFbgZb6UVs/dlQQkxXooYZKrvola1XExyx4oxlq+DRXjnEP71lyUz4xehdy357WsREjw+gXDqeCC737NTXtelc7kA1Xanl1yzkPd5PvV9blsT+sixdisd690rxoj3eUaKsQqV4MdzzdAoDgi8e8kNpffok5+4BwDnXGu7fOmwl3vTvIXDIvKnMR49Oeyxre+bBEw3/SR++aqCTeOSYnS76UxB037R2IBa8YsGuDeqYsaLFNdeok4AVdx2p/oqpaYhgjrF4Ac64TIzsd/APgAAAABJRU5ErkJggg==","4001060":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAcCAYAAAB2+A+pAAAB50lEQVR42qWWbZWmMAyFL3Mw0JWAhVpgJIwFLLASBgtYGAlTC7FQCRsJ7I8lnbyhgcLmHA6FQp97088Oz2Jr+KZ7XOnBPucZmeilMjMDADhnAADtzx6jawV+znN5kVIqZQEZGGIIpwK6VqB1aMNzbAR0V+DNAocYS+XXuh5+IOYCse9FgIbXwNs0jsXFuJetCClrp9ZlrQvEcO9BiQhxd2ld/16Wg9oYwktalcPLUb2Ne8Oc8w+UGUMIGGIswBC+TTMJzMsl7BTMOSMMw0HAmlIFeIS3RncGlXIiOkCZ3437tL9f7oFrI1L6y4GWf0OYVV0b+M0bfV5fHaHfj9bcN3Gr56E3J1Vqtx9oOh3htizRt+lLAEYFn1/6VafZE3w1j6upZl5w1R7zgmkcy4KSiE5FdDrVV6EHkR1MesciojIjRMQYI9K/+rJkbviPsLuWnvtWhAb3dyCSOmlo2J/Fqazr2rlegGq70yPXIuRjmg51X+vqQm85tm61Y7t7ERE+pgmZqArV4Nt9LVBSBwTZvfSG0nr02e64B4AYo7ddPjrsba1pXtPLIvLLm+Z3Dnti689FAt4v6lnd5aqCg3NpMbbsOjPQvF/cO9BB3eGAW6Mqpj9Jce0nbgRwxW1zqs9SGhwR3CgGfwHkmyxTWRtGDwAAAABJRU5ErkJggg==","4001061":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAcCAYAAAB2+A+pAAAB7ElEQVR42qWWfXGEMBDFHx0MpBKohFigEg4JWKASDgtIuLOAhZXQSGgkpH+UzS1LAoHuDHOBHPze22w+KlyLUPCf6nJnDnYfBjiiVafzHgDgnQMA0HKfY1SlwPswxAfzPMc2gxQM1phdAVUpUDvUkXOsBFRH4KCBjbWx8zlNmxfI+wjRz1mAhKfAoW/b6KJd2loEt6VT7TI1BGy4zkGJCHZxqV1/jeNGrTVmlVbh8LCqQ7t82Dv3gnqPxhg01r6Aj2+VTwLG7hC2C/bOwTTNRsA0z1tgAl4a1R6U2zPRFtp9rN1z1RfCIzhVkbEw0tD4LobHq68Q/JarvuxYaehe+g/AgYtCV2Uy/kAhQhMLi6xw3eaoi+QRAWIBianV0KWyS4Y4C16leuywGsdUjB36to0Lyky0K6KSqT6MFHwpJrljEVGcESyitfZvdoglM+AfoXctOfe1CAmuz0A4dfyhZrlnp7yuS+erBSixO11yzUJufb/pe05TFnrKsXYrHevdi4hw63s4oiRUgk+PNUNJTCnevVYbSuHRJ5xxDwDW2tx2eemwF0rTPInzF4D3zPf8mcMe2/o5SMDnQb8Xv3wlwSZzSTG6nXWmoG65fJ2BNuIXGXBpJMXUOylOveQLAT7htjjVeyk1GRG+UAx+AUbrKFLaXGwSAAAAAElFTkSuQmCC","4001062":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAcCAYAAAB2+A+pAAAB7klEQVR42p2W63GEMAyElwwNOCWQEtwCKSFXAi1cSkhaoIRLC7SgEuISohLIjyBHCAsMmmHO4DPfrpAfDa7FXPGf5nKnB/u435GIVp2JGQDAKQEAaLn3GE0t8ON+zw+macptARkYYgi7AppaoHVow3NsBDRH4NkCuxhz59c4bgYQc4bY5yJAw0vgeej77KJf2laEtLVT67L0CcRw60GJCHFxaV2/f35u1MYQVmlVDg+reu6XF3NK/1BmdCGgi/Ef+G3zCeCGQ9gumFNC6LqNgHGatsACvDaaPai0J6It9AVr91L0t5PgUkXmwihD81g8VF8l+MmrPvdbWej3tTX3SdzqeejNSZXaOUML64qucNuWaKvkEYCo7h/mu6o0u4IP5nE51TcF8+IGDH2fF5SJaFdEo1N9GI8y0O5YRJRnhIjoY/ybHUt9tLuF5EB06F0rMa/mvojoY9yMa89UoqRO3HTLvTiVdV07Xy1Ahd1pvjIlRMjbMGz6vsbRhZ5ybN1qx3b3IiK8DQMSURGqwc1Z1wIldUCQ3Wu1oVQefeYz7gEgxuhtl5cOe3Ntmkd1/gLw7LyPzxz2xNbPQQJeD/pZ/cpVBAfn0mJs23VmoGm5uHWgnfqFA66Noph2J8WlQVwJ4ILb6lTvpTQ4IrhSDH4BHakXZjr9srIAAAAASUVORK5CYII=","4001063":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAbCAYAAABr/T8RAAABl0lEQVR42rVW0bGEIAxcbmwAS0gLRwm2cFetJVADJUAJeT/GFxBQGS8zGUYGs5sNBAyuG1fmDAbt6o/MfMQ1xgwTeI2CAkCMEd57rQYXPmwcY+SexRjZe8+yVlzmWgReeMhijLDW7k5ENUW6wBnTEAJSSl1QIoK1NpvT3y3wDLA0AOy9z2S8Y4Xsu01nG6g1P1KKeZ5ZTsBjNR45TvxUVqX19sbrVyDyHUJACOGwfvpFhgIk47IsmOc563DTWaDymJxlK2dYH7UStCt1C7QnqQbXBLY9pDcSm//dHncUCfJ+v5ukyrrVmoisEwJb5odbhbcOs4N/Pp+uvOu6YlmWrjLrumbSA4BzLquxcc6xbnM9uXXG5TotPxFlWTvnAMBMjfuZz4ICwPf7hfceRHSovRAjIgHLMHoX+C69lkoCCvOyRKWkrYeCufLc0YEbwfjuC8cMvLfME83mbhA70tDuANsKkB0AT2pMmoSpANa8ReI0MwUYNk9lrxYQUuNopmdkDpeE7fyULgKkSraXpe5Jahsk0kUyAIA/1+dwlBmzKRoAAAAASUVORK5CYII=","4001074":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAEUlEQVR42mNgYGAQZKAICAIABJUAI4N5XK0AAAAASUVORK5CYII=","4001158":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACEAAAAgCAYAAACcuBHKAAADaklEQVR42sVW7a2jMBAcn14DSwlOCXklkBJICaQEUgIpgZTglGBKgBJwCd4S9n7E5jl8n3Sns4SCgdizM7vjBf7RICIhIsH/GkQkcfx3IBHMXwUiInRk8+m8s80HkOk3X2uLlUVOADQA93y1HAA0InJXSrk9IMys1t4zs9r7BmWRU1nkpYhIWeRnEdEiUgeZzRYjbwm8pIk5ZWOatGtMnBtjm9v1cgfglFIsIg8ADOCllOKtKLPsJN4PAAhZls3k8X5Alp3GZ79WZDiHaf98tQwAYeN+T4o4+vYFAPDew5o63A/wfgC7HtbUY258LbLQmDqw0KcvlFLtkaQcOvO5YF6mXI131tS4XO+yBELHNf+0JL33O18x2PVwzqHvHe6PJ5hZLeZE37/QGFvdrheURe4AuFSatWrIskwiC6TzJGqarP8DYE0OR0QAMxpjq/jwdr08AiBMQcXFmFmdvq9SVyWAFmVVgV0P0ufZJlGKxTIN5VkPnRXxXpaGtcaXRZ6v5QQRSVNX4gcrTV2JiBc/WInPm7qS3bOlLPJcRGTorAydmYHwQydl8ZFtM58Q8dLZRpq6ks424gc7ekUKdssn+tv1cm+MrcGMvn2+MzbQGuh1a8nJrh2TryhykD6jb1/QWmMq39r5kCey5GWR11MmyiKvgp/MDqt0pFJEZqbnCACodHOlVCsiRil1jfPEvPRSUhKRWFOPUZI+j2WotQ6sEfr2iXNe4Pl4fFTGEgsx6vqoN0z7h5A1Yx5EFkRkkYXRtkUkDxvHkqzCQZVvWk84DWfPXZ+wMHfK6VAL+WABXPYsOjIwtejxXZAhumQcp+/rXIoYSYxaRKp0vmvVg10o4R8J4jx6xKo3pLV7ZPN9AJ9AIohNc3o3HeZwLzgvSb/IQCxP01TH1k6BbP0hdcQ0+pSVeE9EIwARoZDs+gDF3QeY6ZVuHs1nSZJJ+W62h1/Tkjt9X6SpS/ihA0hPSq9F377Q92/HPp81tNZg9y6ktm0Xy1gphdAeAsBzqz2caR6TbykBl6JP9Q9MUHLBGEO7PrGMhzwANHU5WnP8BQDn3Mfv7f4EM19mLdV7MWZmnjrXGgiaXkRkjlQOM99Xe7v3FTs13gIRN9bJb9qj0W4juQ5gEcTXBhNri/JBALwC4o/lwEb0tBH1EWDj+A3ypvTwJqle8QAAAABJRU5ErkJggg=="}};
  var MIN = 5, MAX = 6, LV0 = 51, LV1 = 70, TIME = 45 * 60, BONUS = 5 * 60, ENTRY = '920010000', CENTER = '920010100', EXIT = '920011200', RECRUIT = '200080101', CLEARM = '920011300', GARDEN = '920010800';
  var XP = 3500;
  // 原著獎勵（OrbisPQ.js setEventRewards）：每人隨機 1 樣
  var REW = [[2040602, 1], [2040802, 1], [2040002, 1], [2040402, 1], [2040505, 1], [2040502, 1], [2040601, 1], [2044501, 1], [2044701, 1], [2044601, 1], [2041019, 1], [2041016, 1], [2041022, 1], [2041013, 1], [2041007, 1],
    [2043301, 1], [2040301, 1], [2040801, 1], [2040001, 1], [2040004, 1], [2040504, 1], [2040501, 1], [2040513, 1], [2043101, 1], [2044201, 1], [2044401, 1], [2040701, 1], [2044301, 1], [2043801, 1], [2040401, 1], [2043701, 1],
    [2040803, 1], [2000003, 100], [2000002, 100], [2000004, 15], [2000006, 80], [2000005, 5], [2022000, 25], [2001001, 20], [2001002, 20], [2022003, 25], [2001000, 20], [2020014, 15], [2020015, 10], [4003000, 45],
    [1102015, 1], [1102016, 1], [1102017, 1], [1102018, 1], [1102021, 1], [1102022, 1], [1102023, 1], [1102024, 1], [1102084, 1], [1102085, 1], [1102086, 1], [1032019, 1], [1032020, 1], [1032021, 1], [1032014, 1],
    [2070011, 1], [4010003, 15], [4010000, 15], [4010006, 10], [4010002, 15], [4010005, 15], [4010004, 15], [4010001, 15], [4020001, 15], [4020002, 15], [4020008, 10], [4020007, 10], [4020003, 15], [4020000, 15],
    [4020004, 15], [4020005, 15], [4020006, 15], [2210000, 5], [2210001, 5], [2210002, 5], [2070006, 1], [2070005, 1], [2070007, 1], [2070004, 1], [2061003, 2000], [2060003, 2000], [2060004, 2000], [2061004, 2000],
    [2100000, 1], [2100001, 1], [2100002, 1], [2100003, 1], [2100004, 1], [2100005, 1]];
  // 原著 reactordrops（HeavenMS）：[道具, 1／機率]
  var RD = { 2002001: [[4001063, 1]], 2002002: [[4001052, 1]], 2002003: [[4001055, 1]], 2002004: [[4001056, 1]], 2002005: [[4001057, 1]], 2002006: [[4001058, 1]], 2002007: [[4001059, 1]], 2002008: [[4001060, 1]],
    2002009: [[4001061, 1]], 2002010: [[4001062, 1]], 2002011: [[4001046, 1]], 2002012: [[4001047, 1]], 2002013: [[4001049, 1]], 2002017: [[4001158, 1]], 2002018: [[4001158, 1]] };
  var EXCL = [4001044, 4001045, 4001046, 4001047, 4001048, 4001049, 4001050, 4001051, 4001052, 4001053, 4001054, 4001055, 4001056, 4001057, 4001058, 4001059, 4001060, 4001061, 4001062, 4001063, 4001074];
  var NOLOOT = { o4001074: 1, o4001053: 1 };   // 落在機關上會自己觸發的東西（透明道具、奇怪的種子）：寵物、電腦隊員不撿
  function G() { return MW.G; } function NET() { return MW.NET; } function Q() { return MW.QUEST; }
  function meId() { return NET().me || 'me'; }
  function party() { return Q() && Q().party; }
  function isLdr() { var p = party(); return !!p && p.ldr === meId(); }
  function humans() { var p = party(); return p ? p.mem.map(function (m) { return m[0]; }).filter(function (x) { return x !== meId() && !/^bot:/.test(x); }) : []; }
  function send(d, to) { if (to) { NET().send('pq', d, to); return; } humans().forEach(function (p) { NET().send('pq', d, p); }); }
  function inEvent(m) { m = +(m || 0); return m >= 920010000 && m <= 920011300 && m !== +EXIT; }
  function count(k) { var n = 0, me = G().me; ['use', 'etc', 'setup', 'equip'].forEach(function (t) { (me.inv[t] || []).forEach(function (x) { if (x.id === k) n += x.q || 1; }); }); return n; }
  function take(k, n) { var me = G().me; ['etc', 'use', 'setup'].forEach(function (t) { var L = me.inv[t] || []; for (var i = L.length - 1; i >= 0 && n > 0; i--) if (L[i].id === k) { var d = Math.min(n, L[i].q || 1); L[i].q = (L[i].q || 1) - d; n -= d; if (L[i].q <= 0) L.splice(i, 1); } }); if (MW.UI) MW.UI.slotDirty = 1; }
  function give(id, n) { var k = MW.QD.itemKey(id), it = k && G().mkItem(k); if (!it) return; if (MW.ITEMS[k].type !== 'equip') it.q = n || 1; G().addItem(it); }
  function off(mid) { var D = MW.MSMAP && MW.MSMAP.data[mid]; return D && D.off ? D.off : { x: 0, y: 0 }; }
  function gx(mid, x, y) { var o = off(mid); return [x - o.x, y - o.y]; }
  var L = null;   // 進行中的組隊任務：{ t0, st: 各關狀態（原著 statusStgN）, p: 其他記錄, R: {地圖: [箱子狀态]}, npc: {地圖: [[NPC, x, y]]}, done, bonusT }
  var K = MW.OPQ = { on: function () { return !!L; }, state: function () { return L; } };
  function st(s) { return L && L.st[s] != null ? L.st[s] : -1; }
  // ---------- 道具（原著 Item.wz 圖示，名稱照原著英文翻成中文） ----------
  var IT = { 4001044: ['女神像：第 1 塊碎片', '女神像的第 1 塊碎片。'], 4001045: ['女神像：第 2 塊碎片', '女神像的第 2 塊碎片。'], 4001046: ['女神像：第 3 塊碎片', '女神像的第 3 塊碎片。'],
    4001047: ['女神像：第 4 塊碎片', '女神像的第 4 塊碎片。'], 4001048: ['女神像：第 5 塊碎片', '女神像的第 5 塊碎片。'], 4001049: ['女神像：第 6 塊碎片', '女神像的第 6 塊碎片。'],
    4001050: ['第 1 塊小碎片', '組成女神像第 1 塊碎片的小碎片之一。'], 4001051: ['第 2 塊小碎片', '組成女神像第 2 塊碎片的小碎片之一。'], 4001052: ['第 5 塊小碎片', '組成女神像第 5 塊碎片的小碎片之一。'],
    4001053: ['奇怪的種子', '可以叫出食人花的奇怪種子。'], 4001054: ['更奇怪的種子', '可以種出生命之草的更奇怪的種子。'], 4001055: ['生命之草', '力量強大到足以讓女神復活的生命之草。'],
    4001056: ['唱片：歌劇', '收錄了很多歌劇樂曲的唱片。'], 4001057: ['唱片：可愛', '收錄了可愛迷人樂曲的唱片。'], 4001058: ['唱片：恐怖', '收錄了適合恐怖電影的嚇人音樂的唱片。'],
    4001059: ['唱片：歡樂', '收錄了輕快有趣樂曲的唱片。'], 4001060: ['唱片：悲傷', '收錄了憂鬱悲傷樂曲的唱片。'], 4001061: ['唱片：冰冷', '收錄了冷冰冰樂曲的唱片。'],
    4001062: ['唱片：緊湊', '收錄了編曲緊湊的樂曲的唱片。'], 4001063: ['雲的碎片', '雲的一小塊碎片。'], 4001074: ['透明道具', '非常透明的道具。'], 4001158: ['女神的羽毛', '女神 蜜涅瓦的羽毛。'] };
  var rg = setInterval(function () { if (!window.MW_Q_ADD || !MW.QD) return; clearInterval(rg); var O = {};
    Object.keys(IT).forEach(function (id) { O[id] = [IT[id][0], 'etc', IT[id][1], DATA.icon[id], 0]; }); window.MW_Q_ADD({ it: O }); }, 100);
  // ---------- 過關效果、經驗 ----------
  function fx(k) { if (Q().showFx) Q().showFx(k); }
  function teamExp() { send({ k: 'oxp' }); gainXp(); }
  function gainXp() { G().gainExp(XP * (Q().EXP_K || 1) / (G().rates ? G().rates.exp : 1), false); }
  function clearFx() { send({ k: 'ofx', f: 'clear', m: G().mapId }); fx('clear'); }
  function wrongFx() { send({ k: 'ofx', f: 'wrong', m: G().mapId }); fx('wrong'); }
  function setSt(s, v) { if (!L) return; L.st[s] = v; send({ k: 'ost', s: s, v: v }); G().save(); }
  function setP(k, v) { if (!L) return; L.p[k] = v; send({ k: 'op', n: k, v: v }); }
  function clearStage(s) { setSt(s, 1); clearFx(); }
  function warpTeam(to, pt) { send({ k: 'owarp', to: to, pt: pt || 'st00' }); G().enterMap(to, pt || 'st00'); }
  function msg(t) { send({ k: 'omsg', t: t }); G().sys(t); }
  // ---------- 合計（隊長問隊員，900 毫秒內回覆） ----------
  var CR = {};
  function ask(k) { CR = {}; var P = humans(); if (!P.length) return Promise.resolve(count(k)); P.forEach(function (p) { send({ k: 'ocnt', id: k }, p); });
    return new Promise(function (r) { var t0 = Date.now(), iv = setInterval(function () { if (Object.keys(CR).length >= P.length || Date.now() - t0 > 900) { clearInterval(iv); var n = count(k); Object.keys(CR).forEach(function (x) { n += CR[x]; }); r(n); } }, 60); }); }
  function takeAll(k, n) { var mine = Math.min(count(k), n); if (mine) take(k, mine); n -= mine; Object.keys(CR).forEach(function (p) { if (n <= 0) return; var h = Math.min(CR[p] || 0, n); if (h > 0) { send({ k: 'otake', id: k, n: h }, p); n -= h; } }); }
  // ---------- 開始、離開、結束 ----------
  function gmOn() { try { return localStorage.getItem('mw_gm') === '1'; } catch (e) { return false; } }
  function start() { var p = party(), me = G().me, n = 0, ok = true;
    p.mem.forEach(function (m) { if (/^bot:/.test(m[0])) { var b = G().others[m[0]]; if (b && b.m === G().mapId) n++; return; } var o = m[0] === meId() ? { l: me.lv, m: G().mapId } : G().others[m[0]]; if (!o || o.m !== G().mapId) { ok = false; return; } if ((o.l || 1) < LV0 || (o.l || 1) > LV1) { ok = false; return; } n++; });
    if (!gmOn() && (!ok || n < MIN || n > MAX)) return false;
    L = fresh(Date.now()); L.p.day = new Date().getDay(); send({ k: 'ogo', t0: L.t0, day: L.p.day }); enter(); return true; }
  function fresh(t0) { return { t0: t0, st: {}, p: {}, R: {}, npc: {}, done: 0 }; }
  function clean() { EXCL.forEach(function (id) { take('o' + id, 9999); }); }   // 原著：組隊任務專用道具（setEventExclusives）離開就消失
  function enter() { clean(); if (Q().kpqAssets) Q().kpqAssets(); G().enterMap(ENTRY, '#0');
    setTimeout(function () { if (L && G().mapId === ENTRY && MW.QD && !MW.QD.busy) new MW.QD.Ctx(2013001).ok('嗨，我是女神的侍從長 艾克。別緊張，你現在還看不到我。女神變成石像的時候，我也同時失去了力量。不過只要收集天空之城的魔法雲朵的力量，我就能恢復身體、變回原本的樣子。請收集#b20#k個雲的碎片帶回來給我。現在的我，你們只看得到一點閃爍的微光。'); }, 2500); }
  function leave() { if (!L) return; if (isLdr() && !L.done) send({ k: 'oend' }); clean(); L = null; G().save(); }
  function end() { clean(); L = null; if (inEvent(G().mapId)) G().enterMap(EXIT, '#0'); G().save(); }
  setInterval(function () { var g = G(); if (MW.V83BAR) { if (L) MW.V83BAR.clockEnd = L.bonusT ? L.bonusT : L.t0 + TIME * 1000; else if (MW.V83BAR.opqClk) MW.V83BAR.clockEnd = null; MW.V83BAR.opqClk = !!L; }
    if (!g || !g.me || !L) return;
    if (inEvent(g.mapId)) L.in = 1; else if (L.in) { leave(); return; }
    if (L.bonusT ? Date.now() > L.bonusT : (Date.now() - L.t0) / 1000 > TIME) { if (isLdr()) send({ k: 'oend' }); end(); } }, 1000);
  // ---------- 訊息 ----------
  function onMsg(d, from) {
    var p = party(); if (!p || !d || !d.k || d.k.charAt(0) !== 'o') return false;
    if (d.k === 'ocr') { CR[from] = d.n || 0; return true; }
    if (d.k === 'orh') { if (isLdr()) hitR(d.m, d.i, from, d.it, d.q); return true; }
    if (d.k === 'ors') { setR(d.m, d.i, d.s); return true; }
    if (d.k === 'orq') { if (isLdr() && L) send({ k: 'oall', L: L }, from); return true; }
    if (from !== p.ldr) return true;
    if (d.k === 'ogo') { L = fresh(d.t0); L.p.day = d.day; enter(); }
    else if (d.k === 'oall') { if (L && d.L) { L.st = d.L.st; L.p = d.L.p; L.R = d.L.R; L.npc = d.L.npc; L.done = d.L.done; L.bonusT = d.L.bonusT; } }
    else if (d.k === 'ost') { if (L) L.st[d.s] = d.v; }
    else if (d.k === 'op') { if (L) L.p[d.n] = d.v; }
    else if (d.k === 'oxp') gainXp();
    else if (d.k === 'ofx') { if (G().mapId === d.m) fx(d.f); }
    else if (d.k === 'omsg') G().sys(d.t);
    else if (d.k === 'owarp') { if (L) G().enterMap(d.to, d.pt); }
    else if (d.k === 'onpc') { if (L) (L.npc[d.m] = L.npc[d.m] || []).push(d.n); }
    else if (d.k === 'obonus') { if (L) { L.done = 1; L.bonusT = d.t; } }
    else if (d.k === 'ocnt') send({ k: 'ocr', n: count(d.id) }, from);
    else if (d.k === 'otake') take(d.id, d.n);
    else if (d.k === 'oend') end();
    return true;
  }
  // ---------- 反應物（原著 Reactor.wz：圖、事件；狀態由隊長記錄並同步給隊員） ----------
  var RA = null, RIM = {}, ANI = {};
  window.MW_OPQRX_ADD = function (o) { RA = o; };
  function rload() { if (RA || document.getElementById('opqrx')) return; var s = document.createElement('script'); s.id = 'opqrx'; s.src = 'mw-ms-opqrx.js?v=98'; document.head.appendChild(s); }
  function rimg(k) { var i = RIM[k]; if (!i && RA) { i = RIM[k] = new Image(); i.src = RA.img[k]; } return i && i.complete && i.naturalWidth ? i : null; }
  function rlist(mid) { return DATA.rx[mid] || []; }
  function ridx(mid, name) { var R = rlist(mid); for (var i = 0; i < R.length; i++) if (R[i][5] === name) return i; return -1; }
  function rstate(mid, i) { if (L && L.R[mid] && L.R[mid][i] != null) return L.R[mid][i]; var r = rlist(mid)[i]; return r && r[0] === '2006000' ? 20 : 0; }   // 光點：從等 20 個雲的碎片的狀態開始
  function rart(rid) { return RA && RA.r[rid]; }
  function rev(mid, i) { var r = rlist(mid)[i], A = rart(r[0]), S = A && A[rstate(mid, i)]; if (!S) return null; var e = S.ev || {};
    if (e.all && r[0] === '2008006') { var x = e.all[(L && L.p.day) || 0]; return { type: x[0], ns: x[1], item: x[2], qty: x[3], lt: e.lt, rb: e.rb }; }   // 電唱機：原著 setEventState(星期幾)
    return e; }
  function rpos(mid, i) { var r = rlist(mid)[i]; var p = gx(mid, r[1], r[2]); return { x: p[0], y: p[1], id: r[0], f: r[3], name: r[5] }; }
  // 隊長：反應物被打一下（it＝丟下的道具與數量）
  function hitR(mid, i, by, it, q) { if (!L || !rlist(mid)[i]) return; var e = rev(mid, i); if (!e || e.type == null || e.type < 0) return;
    if (it) { if (e.type !== 100 || 'o' + e.item !== it) return; if (rlist(mid)[i][0] === '2006000') { setP('cloud', (L.p.cloud || 0) + (q || 1)); if (L.p.cloud < 20) return; } else if ((q || 1) !== (e.qty || 1)) return; }   // 原著：數量要剛好（光點：雲的碎片合計 20 個）
    else if (e.type === 100) return;
    var ns = e.ns; if (ns == null) return; send({ k: 'ors', m: mid, i: i, s: ns }); setR(mid, i, ns); hitScript(mid, i, by);
    var A = rart(rlist(mid)[i][0]), N = A && A[ns], ne = N && N.ev; if (!N || !ne || ne.type == null || ne.type < 0 || rlist(mid)[i][0] === '2008006') act(mid, i, by); }   // 到了沒有下一步的狀態：執行原著 act()
  function setR(mid, i, s) { if (!L) return; var R = L.R[mid] = L.R[mid] || [], old = rstate(mid, i); R[i] = s; if (G().mapId === mid && s !== old) { ANI[mid + ':' + i] = { from: old, t0: G().t }; if (G().snd) G().snd('hit'); } }
  function forceR(mid, name, s) { var i = ridx(mid, name); if (i < 0) return; send({ k: 'ors', m: mid, i: i, s: s }); setR(mid, i, s); }
  function dropAt(x, y, item, owner, n) { var g = G(), gs = g.groundBelow && g.groundBelow(x, y - 5); if (gs && gs.y - y < 400) y = gs.y; var id = 'O' + Date.now().toString(36) + Math.floor(Math.random() * 1e5) + (n || 0), dr = { id: id, x: Math.round(x), y: Math.round(y), fx: Math.round(x), fy: Math.round(y), owner: owner || null, t0: g.t, item: item.item, meso: item.meso, pop: 0 };
    g.drops[id] = dr; NET().send('dr', { m: g.mapId, add: [{ id: id, x: dr.x, y: dr.y, fx: dr.fx, fy: dr.fy, owner: dr.owner, meso: dr.meso, item: dr.item }] }); }
  // 原著 dropItems／sprayItems(meso, mesoChance, minMeso, maxMeso, minItems)：楓幣先、再照掉寶表（機率×掉寶倍率），不夠 minItems 用楓幣補，每隔 25 像素一個
  function dropItems(mid, i, by, meso, mc, m0, m1, minItems) { var g = G(), R = g.rates || { drop: 1, meso: 1 }, p = rpos(mid, i), Lx = [];
    if (meso && Math.random() < 1 / mc) Lx.push({ meso: 1 });
    (RD[p.id] || []).forEach(function (d) { if (Math.random() < (R.drop || 1) / d[1]) Lx.push({ id: d[0] }); });
    while (Lx.length < (minItems || 0)) Lx.push({ meso: 1 });
    var x0 = p.x - (Lx.length % 2 === 0 ? 12 : 0) - 12 * (Lx.length - 1);
    Lx.forEach(function (x, n) { var dx = x0 + 25 * n; if (x.meso) dropAt(dx, p.y, { meso: Math.round(Math.floor(m0 + Math.random() * (m1 - m0)) * (R.meso || 1)) }, by, n);
      else { var k = MW.QD.itemKey(x.id), it = k && g.mkItem(k, true); if (it) { if (MW.ITEMS[k].type !== 'equip') it.q = 1; dropAt(dx, p.y, { item: it }, by, n); } } }); }
  // 腳本叫出來的怪物：先下載牠的圖
  function mobArt(type) { var D = MW.MOBS[type], A = window.MWA && window.MWA.mobs; if (!D || !A) return Promise.resolve(); if (A[D.art]) return Promise.resolve(A[D.art]._p);
    return new Promise(function (r) { var s = document.createElement('script'); s.src = 'mw-mob-' + D.id + '.js?v=98'; s.onload = s.onerror = function () { r(A[D.art] && A[D.art]._p); }; document.head.appendChild(s); }); }
  function spawn(type, x, y, n) { var g = G(), mid = g.mapId; if (!MW.MOBS[type]) return; if (!window.MWA.mobs[MW.MOBS[type].art]) { mobArt(type).then(function () { if (G().mapId === mid) spawn(type, x, y, n); }); return; }
    if (g.auth) { for (var k = 0; k < (n || 1); k++) g.spawnMob(type, x, y); } else NET().send('gm', { op: 'spawn', m: g.mapId, type: type, x: x, y: y, n: n || 1 }); }
  function killAll() { var g = G(); if (!g.auth) { NET().send('gm', { op: 'clear', m: g.mapId }); return; } Object.keys(g.mobs).forEach(function (k) { var m = g.mobs[k]; if (m.dead) return; m.dead = true; g.fxAdd('poof', m.x, m.y, 1, 0); NET().send('me', { m: g.mapId, die: [m.id] }); setTimeout(function () { delete g.mobs[m.id]; }, 700); }); }
  function mobCount() { var g = G(); return Object.keys(g.mobs).filter(function (k) { return !g.mobs[k].dead; }).length; }
  function npcAt(mid, id, x, y) { if (!L) return; var n = [id, x, y]; (L.npc[mid] = L.npc[mid] || []).push(n); send({ k: 'onpc', m: mid, n: n }); }
  // 原著 reactor 腳本被打一下時（拉桿：切換監獄的尖刺陷阱）
  function hitScript(mid, i, by) { var p = rpos(mid, i); if (p.id === '2008007' && /^lever\d$/.test(p.name)) { var k = mid + '/trap' + p.name.charAt(5), E = MW.MSMAP.env; if (E[k] != null) delete E[k]; else E[k] = G().t; } }
  // 原著 reactor 腳本 act()
  function act(mid, i, by) { var g = G(), p = rpos(mid, i), id = p.id;
    if (/^20020(0[1-9]|1[0-3])$/.test(id)) dropItems(mid, i, by, false, 0, 0, 0, 0);
    if (id === '2002003') setSt(7, 1);   // 生命之草
    else if (id === '2002014') { dropItems(mid, i, by, true, 1, 100, 400, 15); if (!L.p.bonusNpc) { setP('bonusNpc', 1); var q = gx(mid, 46, 840); npcAt(mid, 2013002, q[0], q[1]); } }
    else if (id === '2002017' || id === '2002018') dropItems(mid, i, by, true, 1, 100, 400, 15);
    else if (id === '2006000') { msg('光點閃爍著，有人從光裡出現了。'); npcAt(mid, 2013001, p.x, p.y); }
    else if (id === '2006001') { npcAt(mid, 2013002, p.x, p.y); setSt(8, 1); L.done = 1; L.bonusT = Date.now() + BONUS * 1000; send({ k: 'obonus', t: L.bonusT }); teamExp(); clearFx(); }   // 原著 clearPQ＋5 分鐘獎勵時間
    else if (/^200800[0-5]$/.test(id)) { var mi = ridx(mid, 'minerva'); if (mi >= 0 && rstate(mid, mi) < 6) { var ms = rstate(mid, mi) + 1; send({ k: 'ors', m: mid, i: mi, s: ms }); setR(mid, mi, ms); } }   // 碎片放上底座：雕像跟著拼回去
    else if (id === '2008006') setSt(3, 0);   // 電唱機
    else if (id === '2001000' || id === '2001001') { if (L.p.summon !== 0) { var c = L.p.s7c || 0; if (c < 7) { spawn(Math.random() >= 0.6 ? 'm9300049' : 'm9300048', p.x, p.y, 1); setP('s7c', c + 1); } else spawn('m9300049', p.x, p.y, 1); } }
    else if (id === '2001016') { if (L.p.summon !== 0) { killAll(); setP('summon', 0); var q2 = gx(mid, 260, 490); spawn('m9300039', q2[0], q2[1], 1); msg('塔外的空氣變得越來越濃厚，精靈爸爸出現了。'); } }
    else if (/^20010(0[2-9]|1[0-5])$/.test(id)) {   // 倉庫：看不見的機關
      if (st(2) === -1) { setSt(2, id === '2001002' ? Math.max(Math.floor(Math.random() * 14), 4) : Math.floor(Math.random() * 14)); setP('s2c', 0); }
      var lim = st(2), cnt = L.p.s2c || 0;
      if (cnt >= lim) { setSt(2, 1); teamExp(); clearFx(); dropAt(p.x, p.y, { item: (function () { var it = g.mkItem('o4001045', true); if (it) it.q = 1; return it; })() }, by, 0); }   // 原著資料庫少了這一筆：找到的第 2 塊碎片從機關掉出來
      else { cnt++; setP('s2c', cnt); var nx = (11 * cnt) % 14, R = rlist(mid); for (var t = 0; t < R.length; t++) if (R[t][0] === String(2001002 + nx)) { var q4 = rpos(mid, t); spawn('m9300040', q4.x, q4.y, 1); break; } } }
  }
  // 打箱子：攻擊時面前最近的一個可以打的反應物被打一下（判定範圍＝圖的大小）
  function hitable(mid, i) { var e = rev(mid, i); return !!(e && (e.type === 0 || e.type === 2)); }
  function rbox(mid, i) { var A = rart(rlist(mid)[i][0]), S = A && A[rstate(mid, i)], f = S && S.img, im = f && rimg(f[0]); if (!im || im.naturalWidth <= 1) return null; var p = rpos(mid, i), w = im.naturalWidth, h = im.naturalHeight;
    return { cx: p.x + (p.f ? -1 : 1) * (w / 2 - f[1]), top: p.y - f[2], w: w, h: h }; }
  function tryHit(range, who) { var g = G(), mid = g.mapId, P = who || g.pl, face = P.face || 1; if (!L || !rlist(mid).length) return -1; var best = -1, bd = 1e9;
    rlist(mid).forEach(function (r, i) { if (!hitable(mid, i)) return; var B = rbox(mid, i); if (!B) return; var dx = (B.cx - P.x) * face;
      if (dx > -B.w / 2 && dx < range + B.w / 2 - 10 && P.y > B.top - 10 && P.y - 60 < B.top + B.h && dx < bd) { bd = dx; best = i; } });
    if (best < 0) return -1; if (isLdr()) hitR(mid, best, meId()); else send({ k: 'orh', m: mid, i: best }, party().ldr); return best; }
  K.tryHit = tryHit;
  // 丟道具觸發的反應物：負責判定的人看到道具落在範圍裡 5 秒後觸發（原著 ActivateItemReactor）
  function dropCheck() { var g = G(), mid = g.mapId; if (!L || !g.auth || !RA) return;
    Object.keys(g.drops).forEach(function (k) { var d = g.drops[k]; if (d.item && NOLOOT[d.item.id]) d.pd = 1; });
    rlist(mid).forEach(function (r, i) { var e = rev(mid, i); if (!e || e.type !== 100 || !e.lt) return; var p = rpos(mid, i), want = 'o' + e.item;
      Object.keys(g.drops).some(function (k) { var d = g.drops[k]; if (!d.item || d.item.id !== want || (d.pop || 0) < 1) return false; var dx = (d.x - p.x) * (p.f ? -1 : 1), dy = d.y - p.y; if (dx < e.lt[0] - 10 || dx > e.rb[0] + 10 || dy < e.lt[1] - 30 || dy > e.rb[1] + 30) return false;
        if (d.rxT == null) d.rxT = g.t; if (g.t - d.rxT < 5) return false;
        delete g.drops[k]; NET().send('dr', { m: mid, rm: [k] }); var q = d.item.q || 1; if (isLdr()) hitR(mid, i, meId(), want, q); else send({ k: 'orh', m: mid, i: i, it: want, q: q }, party().ldr); return true; }); }); }
  var RPG = {};
  function drawR(c, l) { var g = G(), mid = g.mapId; if (!L || !rlist(mid).length || l === 'p') return; rload(); if (!RA) return;
    rlist(mid).forEach(function (r, i) { var A = rart(r[0]); if (!A) return; var s = rstate(mid, i), p = rpos(mid, i), pk = mid + ':' + i, an = ANI[pk], f = null;
      if (l != null) { if (RPG[pk] == null) RPG[pk] = MW.MSMAP.pageNear ? MW.MSMAP.pageNear(p.x, p.y) : 7; if (RPG[pk] !== l) return; }
      if (an) { var H = (A[an.from] || {}).hit || [], ms = (g.t - an.t0) * 1000; for (var j = 0; j < H.length; j++) { if (ms < H[j][3]) { f = H[j]; break; } ms -= H[j][3]; } if (!f) delete ANI[pk]; }
      if (!f) { var S = A[Math.min(s, A.length - 1)]; f = S && S.img; if (S && S.fr) { var T = 0; S.fr.forEach(function (x) { T += x[3]; }); var m2 = (g.t * 1000) % T; for (var j2 = 0; j2 < S.fr.length; j2++) { if (m2 < S.fr[j2][3]) { f = S.fr[j2]; break; } m2 -= S.fr[j2][3]; } } }
      if (!f) return; var im = rimg(f[0]); if (!im || im.naturalWidth <= 1) return;
      c.save(); c.translate(Math.round(p.x), Math.round(p.y)); if (p.f) c.scale(-1, 1); c.drawImage(im, -f[1], -f[2]); c.restore(); }); }
  // ---------- 腳本出現的 NPC（艾克、蜜涅瓦） ----------
  function npcSync() { var g = G(), mid = g.mapId; if (!L || !g.map || !L.npc[mid]) return; var N = g.map.npcs || (g.map.npcs = []);
    L.npc[mid].forEach(function (n) { var k = 'o' + n[0]; if (N.some(function (x) { return x[0] === k && Math.abs(x[1] - n[1]) < 2; })) return;
      if (!window.MWA.npcs['n' + n[0]]) { if (!document.getElementById('opqnpc' + n[0])) { var s = document.createElement('script'); s.id = 'opqnpc' + n[0]; s.src = 'mw-npc-' + n[0] + '.js?v=98'; document.head.appendChild(s); } return; }
      N.push([k, n[1], n[2], 0]); g.map._npg = null; }); }
  // ---------- 區域（封印的房間 3 個平台） ----------
  function areas(mid) { var A = DATA.area[mid] || []; return A.map(function (a) { var p0 = gx(mid, a[0], a[1]), p1 = gx(mid, a[2], a[3]); return { x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1] }; }); }
  K.areas = areas;
  function inArea(mid) { var A = areas(mid), on = A.map(function () { return 0; }), g = G();
    function chk(x, y, air) { if (air) return; for (var i = 0; i < A.length; i++) { var a = A[i]; if (x >= a.x0 && x <= a.x1 && y >= a.y0 - 4 && y <= a.y1 + 4) { on[i]++; return; } } }
    chk(g.pl.x, g.pl.y, !g.pl.seg); Object.keys(g.others).forEach(function (k) { var o = g.others[k]; if (o.m === g.mapId) chk(o.x, o.y, o.a === 'jump' || o.a === 'climb'); }); return on; }
  // ---------- 原著 NPC 對話（翻成中文） ----------
  function wonky(c) { var m = String(G().mapId);
    if (m === RECRUIT) return c.menu('#e#b<組隊任務：女神之塔>\\r\\n#k#n    人數：' + MIN + '～' + MAX + ' 人\\r\\n    等級：' + LV0 + '～' + LV1 + '\\r\\n    時間限制：' + (TIME / 60) + ' 分鐘\\r\\n\\r\\n要不要組隊或加入隊伍，一起解開#b女神之塔#k的謎題？請讓#b隊長#k來跟我說話，或自己組一支隊伍。#b\\r\\n#L0#我要參加組隊任務。\\r\\n#L2#我想知道更多。\\r\\n#L3#我想領取獎品。').then(function (v) {
      if (v === 2) return c.ok('#e#b<組隊任務：女神之塔>#k#n\\r\\n我們的女神不見好一陣子了，有傳言說最後一次有人看到她，是在女神之塔裡面。而且，我們的聖地已經被精靈們的大軍佔領了，那些精靈最近一直在天空之城附近徘徊。牠們的首領精靈爸爸，現在佔據了整座塔，可能就是女神失蹤的原因。我們需要一群勇敢的冒險家前往那裡，救出我們的女神。');
      if (v === 3) return c.menu('你想要領取什麼獎品？\\r\\n#b#L0#我要女神手環。').then(function (s) { if (s !== 0) return;
        if (!c.have(1082232) && count('o4001158') >= 10) { take('o4001158', 10); c.gain(1082232, 1); return; } return c.ok('你已經有#b女神手環#k了，或是你身上沒有 10 個#t4001158#。'); });
      if (v !== 0) return;
      if (!party()) return c.ok('必須組隊才能參加組隊任務。');
      if (!isLdr()) return c.ok('必須由隊長來跟我說話，才能開始組隊任務。');
      if (L) return c.ok('已經有其他隊伍進入#r組隊任務#k了。請等目前的隊伍完成。');
      if (!start()) return c.ok('你們現在還不能開始組隊任務：可能是隊伍人數不在範圍內、有隊員不符合參加資格，或有隊員不在這張地圖。'); });
    if (m === EXIT) return c.warp(RECRUIT, '#0');
    return c.yesNo('你要退出這次的救援任務嗎？').then(function (y) { if (y) { leave(); c.warp(EXIT, '#0'); } }); }
  function statueDone() { for (var s = 1; s <= 6; s++) { var i = ridx(CENTER, 'scar' + s); if (i < 0 || rstate(CENTER, i) < 1) return false; } return true; }
  function eak(c) { var g = G(), m = String(g.mapId);
    if (m === EXIT) return c.warp(RECRUIT, '#0');
    if (!L) return c.ok('無對話');
    if (!isLdr()) { if (m === ENTRY) return c.warp(ENTRY, '#2'); return c.ok('我只想跟你們的隊長說話！'); }
    switch (m) {
      case ENTRY: if (st(0) !== 1) { warpTeam(ENTRY, '#2'); teamExp(); clearStage(0); return c.next('請救救蜜涅瓦！她被我們塔裡的惡霸精靈爸爸封印起來了！牠把蜜涅瓦雕像的碎片全都弄丟了，我們必須把它們全部找回來！啊，失禮了，我是這座塔的侍從長艾克，是蜜涅瓦的貼身侍從。'); } return c.warp(ENTRY, '#2');
      case CENTER: if (statueDone()) { if (st(7) === -1) { warpTeam(GARDEN, 'st00'); return; } if (st(8) === -1) return c.ok('喔！你們帶來了#t4001055#！請把它丟在雕像的底座上，讓蜜涅瓦回來吧！'); return c.ok('謝謝你們救了蜜涅瓦！請去跟她說說話吧……'); }
        return c.ok('請救救蜜涅瓦！把她的雕像的 6 塊碎片收集起來，然後再來找我，拿回最後一塊！');
      case '920010200': return ask('o4001050').then(function (n) { if (n < 30) return c.ok('請從這一關的怪物身上收集 30 個雕像小碎片帶來給我，我好把它們拼起來！');
        takeAll('o4001050', 30); give(4001044, 1); teamExp(); clearStage(1); return c.ok('全部收集到了！來，這是第 1 塊雕像碎片。'); });
      case '920010300': if (st(2) !== 1) { if (mobCount() === 0 && !Object.keys(g.drops).length) { give(4001045, 1); teamExp(); clearStage(2); return c.ok('喔，我找到第 2 塊雕像碎片了。來，拿去吧。'); } return c.ok('請找出藏在這個房間裡的第 2 塊雕像碎片。'); }
        return c.ok('做得好。去找其他的雕像碎片吧。');
      case '920010400': if (st(3) === -1) return c.ok('請找出今天星期幾的唱片，放到電唱機上。\\r\\n#v4001056# 星期日\\r\\n#v4001057# 星期一\\r\\n#v4001058# 星期二\\r\\n#v4001059# 星期三\\r\\n#v4001060# 星期四\\r\\n#v4001061# 星期五\\r\\n#v4001062# 星期六\\r\\n');
        if (st(3) === 0) { forceR(m, 'stone3', 1); teamExp(); clearStage(3); setSt(3, 2); return c.ok('喔，這音樂……跟這裡的氣氛好搭。做得好，有個箱子出現了。把裡面的雕像碎片拿出來吧！'); }
        return c.ok('真的非常謝謝你們！');
      case '920010500': if (st(4) === -1) { var tot = 3, a = []; for (var i = 0; i < 2; i++) { var rn = Math.round(Math.random() * tot); tot -= rn; a.push(rn); } a.push(tot); setP('s4', a); setSt(4, 0); }
        if (st(4) === 0) { var on = inArea(m), sum = on[0] + on[1] + on[2]; if (sum !== 3) return c.ok('這些平台上必須剛好有 3 個人。');
          var okn = 0; for (var j = 0; j < 3; j++) if (L.p.s4[j] === on[j]) okn++;
          if (okn === 3) { forceR(m, 'stone4', 1); teamExp(); clearStage(4); return c.ok('你們找到正確的組合了！地圖最上面出現了一個箱子，去把雕像碎片拿出來吧！'); }
          wrongFx(); return c.ok(okn > 0 ? '其中一個平台上的人數是對的。' : '所有平台上的人數都不對。'); }
        return c.ok('做得好！請去把其他的碎片找回來，救出蜜涅瓦！');
      case '920010600': if (st(5) === -1) return ask('o4001052').then(function (n) { if (n < 40) return c.ok('請從這一關的怪物身上收集 40 個雕像小碎片帶來給我，我好把它們拼起來！');
          takeAll('o4001052', 40); give(4001048, 1); teamExp(); clearStage(5); return c.ok('全部收集到了！來，這是第 5 塊雕像碎片。'); });
        return c.ok('這裡的都收集到了。去塔裡其他的房間找找吧。');
      case '920010700': if (st(6) === -1) { var r1 = Math.floor(Math.random() * 5), r2 = Math.floor(Math.random() * 5); while (r2 === r1) r2 = Math.floor(Math.random() * 5); var cb = [0, 0, 0, 0, 0]; cb[r1] = 1; cb[r2] = 1; setP('s6', cb); setSt(6, 0); }
        if (st(6) === 0) { var re = [], tt = 0; for (var k = 1; k <= 5; k++) { var li = ridx(m, String(k)), on2 = li >= 0 && rstate(m, li) > 0 ? 1 : 0; re.push(on2); tt += on2; }
          if (tt !== 2) return c.ok('地圖最上面的拉桿必須剛好拉下 2 根。');
          var nc = 0, pc = 0; for (var k2 = 0; k2 < 5; k2++) if (re[k2] === L.p.s6[k2]) { nc++; if (re[k2]) pc++; }
          if (nc === 5) { forceR(m, 'stone6', 1); teamExp(); clearStage(6); return c.ok('你們找到正確的組合了！把裡面的雕像碎片拿出來吧！'); }
          wrongFx(); return c.ok(pc >= 1 ? '拉下的拉桿中有一根是對的。' : '拉下的 2 根拉桿都不對。'); }
        return c.ok('做得真好！去看看其他的碎片吧。');
      case GARDEN: return c.next('請想辦法打倒精靈爸爸！把種子放進花盆，找到皇家食人花，就能找到精靈爸爸了！打倒牠，拿到生命之草，救出蜜涅瓦吧！');
      case '920010900': return c.next(st(8) === 1 ? '這裡是塔的監獄。你們可能會在這裡找到一些好東西，不過要盡快解開前面的謎題。' : '下面找不到雕像碎片。爬上梯子回到中央塔，到其他地方找吧。救出蜜涅瓦之後，你們可以再回來拿下面的好東西。');
      case '920011000': if (mobCount() > 0) return c.next('這裡是塔的隱藏房間。打倒這個房間的所有怪物之後，跟我說話就能進入寶物室，不過就回不去中央塔了。'); return c.warp('920011100', 'st00');
    }
    return c.ok('無對話'); }
  function minerva(c) { var m = String(G().mapId);
    if (m === CENTER) return c.yesNo('我已經解除了擋住塔的監獄倉庫入口的咒語。你們可能會在下面找到一些好東西……或者，你們也可以現在就離開。準備好要出去了嗎？').then(function (y) { if (y) c.warp(CLEARM, '#0'); });
    if (m === '920011100') return c.yesNo('那麼，準備好要出去了嗎？').then(function (y) { if (y) c.warp(CLEARM, '#0'); });
    if (m === CLEARM) return c.next('謝謝你們不只修好了雕像，還把我──蜜涅瓦──從封印中救了出來。願女神的祝福一直陪伴著你們……為了表達感謝，請收下這份紀念品，紀念你們的勇氣。').then(function () {
      if (!L) { c.warp(RECRUIT, '#0'); return; }
      var R = REW.filter(function (x) { return MW.QD.itemKey(x[0]); }), x = R[Math.floor(Math.random() * R.length)]; if (x) c.gain(x[0], x[1]); G().announce('組隊任務完成：女神之塔'); clean(); L = null; G().save(); c.warp(RECRUIT, '#0'); });
    return c.ok('無對話'); }
  // ---------- 傳送點（原著 party3_*） ----------
  function pidx(mid, name) { var D = MW.MSMAP.data[mid], P = D && D.life && D.life.portals || []; for (var i = 0; i < P.length; i++) if (P[i][0] === name) return i; return -1; }
  var ROOM = { party3_room1: ['920010200', '#13'], party3_room2: ['920010300', '#1'], party3_room3: ['920010400', '#8'], party3_room4: ['920010500', '#3'], party3_room5: ['920010600', '#17'], party3_room6: ['920010700', '#23'] };
  var OUT = { 920010200: 4, 920010300: 12, 920010400: 5, 920010500: 13, 920010600: 15, 920010700: 14, 920011000: 16 };
  function snd() { if (G().snd) G().snd('portal'); }
  function psc(name) { return function (pi) { var g = G(), mid = String(g.mapId), pn = (pi && pi.name) || '';
    if (!L) return;
    if (ROOM[name]) { snd(); g.enterMap(ROOM[name][0], ROOM[name][1]); return; }
    if (name === 'party3_roomout') { snd(); g.enterMap(CENTER, '#' + (OUT[mid] || 0)); return; }
    if (name === 'party3_room8' || name === 'party3_jail1' || name === 'party3_jail2' || name === 'party3_jail3') { if (st(8) !== 1) { g.sys('精靈們的力量還留在塔裡，現在還不能進入那裡。'); return; }
      snd(); g.enterMap(name === 'party3_room8' ? '920011000' : name === 'party3_jail1' ? '920010910' : name === 'party3_jail2' ? '920010920' : '920010930', '#0'); return; }
    if (name === 'party3_gardenin') { if (isLdr() && count('o4001055') >= 1) { snd(); warpTeam(CENTER, 'st00'); return; } g.sys('請讓隊長走進這個傳送點，而且身上要有生命之草。'); return; }
    if (name === 'party3_jailin') { var jn = Math.floor(+mid / 10) % 10, mx = jn === 1 ? 7 : 6, key = 'jail' + jn, sq = L.p[key];
      if (sq == null) { sq = 0; for (var i = 1; i <= mx; i++) if (Math.random() < 0.5) sq += (1 << i); setP(key, sq); }
      if (sq !== 0) { var miss = 0; for (var j = 1; j <= mx; j++) { var li = ridx(mid, 'lever' + j); if (li < 0 || rstate(mid, li) !== ((sq >> j) % 2)) miss++; }
        if (miss > 0) { fx('wrong'); g.sys('必須拉對拉桿的組合才能通過。有 ' + miss + ' 根拉桿的位置不對。'); return; }
        fx('clear'); setP(key, 0); }
      snd(); g.enterMap(String(+mid + 2), '#0'); return; }
    if (name === 'party3_r4pt') { if (L.p.r4 == null) setP('r4', (Math.floor(Math.random() * 3) + 1) * 10 + Math.floor(Math.random() * 3) + 1);
      var nm = pn || '', id = pidx(mid, nm), pnum = +nm.substring(4, 6), cn = L.p.r4, second = true; if (id < 14) { cn = Math.floor(cn / 10); second = false; }
      snd(); if ((pnum % 10) === (cn % 10)) g.enterMap(mid, '#' + (second ? 1 : id + 3)); else g.enterMap(mid, '#2'); return; }
    if (name === 'party3_r6pt') { if (L.p.r6 == null) { var cm = '0'; for (var r = 0; r < 16; r++) cm += String(Math.floor(Math.random() * 4) + 1); setP('r6', cm); }
      var nm2 = pn || '', id2 = pidx(mid, nm2), num = parseInt(nm2.substring(2, 5), 10), row = Math.floor(num / 10), col = num % 10;
      snd(); if (col === parseInt(L.p.r6.charAt(row), 10)) g.enterMap(mid, '#' + ((row % 4 !== 0) ? id2 + 4 : row / 4)); else { row--; g.enterMap(mid, '#' + ((row / 4) > 1 ? Math.floor(row / 4) : 5)); } return; }
  }; }
  // ---------- 地圖：只出現一次的怪物（mobTime −1）不重生 ----------
  function patch(mid) { var M = MW.MAPS[mid], D = MW.MSMAP.data[mid]; if (!M || !D || M._opq) return; M._opq = 1;
    if (mid === GARDEN) ['m9300039', 'm9300048', 'm9300049'].forEach(mobArt); if (mid === '920010300') mobArt('m9300040');
    var once = {}; (D.life.mobs || []).forEach(function (x) { if (x[3] === -1) once[x[1] + ',' + x[2]] = 1; });
    (M.spawns || []).forEach(function (s) { if (once[s[1] + ',' + s[2]] && !/_once$/.test(s[0])) { var k = s[0] + '_once'; if (!MW.MOBS[k]) { MW.MOBS[k] = Object.assign({}, MW.MOBS[s[0]], { resp: 1e9 }); MW.DROPS[k] = MW.DROPS[s[0]]; } s[0] = k; } }); }
  // ---------- 電腦隊員（透過 MW.LPQ 的介面讓 mw-bot.js 呼叫）：撿東西交給隊長、打可以打的箱子、封印的房間站平台 ----------
  var BOTIT = {}; EXCL.forEach(function (id) { if (!NOLOOT['o' + id]) BOTIT['o' + id] = 1; }); BOTIT.o4001158 = 1;
  K.botItem = function (id) { return !!BOTIT[id]; };
  function botBox(b, dt, T) { var g = G(), mid = g.mapId; if (!L || !isLdr() || !rlist(mid).length) return null;
    var item = Object.keys(g.drops).some(function (k) { var d = g.drops[k]; return d.item && !d.pd && K.botItem(d.item.id) && T.reachable(b, d.x, d.y); });
    if (item) return null;
    var open = rlist(mid).map(function (r, i) { return i; }).filter(function (i) { var id = rlist(mid)[i][0]; return id !== '2008007' && hitable(mid, i) && rbox(mid, i); });
    if (!open.length) return null;
    var autos = T.bots().filter(function (x) { return x.mode === 'auto' && !x.dead; }), kk = autos.indexOf(b);
    if (kk % 2 === 1 && T.hunt) { var hh = T.hunt(b, dt); if (hh) { b.rxI = null; return hh; } }
    var sk = b.rxSkip || (b.rxSkip = {}), mine = b.rxI != null && open.indexOf(b.rxI) >= 0 && !(sk[b.rxI] > g.t) ? b.rxI : null;
    if (mine == null) { var taken = function (i) { return T.bots().filter(function (x) { return x !== b && x.rxI === i; }).length * 2500; };
      var C = open.filter(function (i) { var p = rpos(mid, i); return !(sk[i] > g.t) && T.reachable(b, p.x, p.y); }).sort(function (i, j) { var p = rpos(mid, i), q = rpos(mid, j); return (Math.abs(p.x - b.x) + Math.abs(p.y - b.y) * 3 + taken(i)) - (Math.abs(q.x - b.x) + Math.abs(q.y - b.y) * 3 + taken(j)); });
      if (!C.length) return null; mine = b.rxI = C[0]; b.rxT0 = g.t; }
    var B = rbox(mid, mine), p = rpos(mid, mine), cx = B ? B.cx : p.x, dx = cx - b.x, dy = Math.abs(p.y - b.y);
    if (dy < 40 && Math.abs(dx) < 60 && Math.abs(dx) > 10) { b.face = dx > 0 ? 1 : -1; b.rxT0 = g.t; return { atk: 1 }; }
    if (g.t - (b.rxT0 || g.t) > 25) { sk[mine] = g.t + 20; b.rxI = null; return {}; }
    var side = b.x < cx ? -1 : 1, s0 = g.segAt(cx + side * 40, p.y, 8) ? side : -side;
    return T.goTo(b, { x: cx + s0 * 40, y: p.y, tol: 14 }, dt) || {}; }
  // 封印的房間：電腦隊員輪流排 3 個平台的人數（隊長確認；玩家站上平台時算進去）
  function botSeal(b, dt, T) { var g = G(), mid = g.mapId; if (mid !== '920010500' || st(4) === 1) return null; var A = areas(mid); if (A.length !== 3) return null;
    var P = g.pl, hum = [0, 0, 0]; A.forEach(function (a, i) { if (P.seg && P.x >= a.x0 && P.x <= a.x1 && P.y >= a.y0 - 4 && P.y <= a.y1 + 4) hum[i]++; Object.keys(g.others).forEach(function (k) { var o = g.others[k]; if (!o.bot && o.m === mid && o.x >= a.x0 && o.x <= a.x1 && o.y >= a.y0 - 4 && o.y <= a.y1 + 4) hum[i]++; }); });
    var need = 3 - hum[0] - hum[1] - hum[2]; if (need < 0) need = 0;
    var C = []; for (var x = 0; x <= 3; x++) for (var y = 0; y <= 3 - x; y++) { var z = 3 - x - y; if (x >= hum[0] && y >= hum[1] && z >= hum[2]) C.push([x - hum[0], y - hum[1], z - hum[2]]); }
    var autos = T.bots().filter(function (x) { return x.mode === 'auto' && !x.dead; }), k2 = autos.indexOf(b);
    if (k2 === 0 && MW.BOT.talkCombo) { var P0 = { tries: L.p.s4t || 0, cbK: L.cbK, cbSeen: L.cbSeen }; MW.BOT.talkCombo(b, P0, hum.join(','), C.length, need, autos.length, autos.slice(0, need).every(function (x) { return x.spotting && x.onSpot; }));
      L.cbK = P0.cbK; L.cbSeen = P0.cbSeen; if (P0.tries !== (L.p.s4t || 0)) setP('s4t', P0.tries); }   // 一名電腦隊員回報排法進度、給建議（照使用者要求）
    var co = C[(L.p.s4t || 0) % Math.max(1, C.length)] || [0, 0, 0], slots = []; co.forEach(function (n, i) { for (var k = 0; k < n; k++) slots.push(i); });
    if (k2 >= 0 && k2 < slots.length) { var a2 = A[slots[k2]], xx = (a2.x0 + a2.x1) / 2 + (k2 - 1) * 6, s = g.segs.filter(function (s) { return xx >= s.x0 && xx <= s.x1 && s.y >= a2.y0 - 6 && s.y <= a2.y1 + 6; })[0];
      var mv = T.goTo(b, { x: xx, y: s ? s.y : a2.y1, tol: Math.max(4, (a2.x1 - a2.x0) / 2 - 10) }, dt); b.spotting = 1; b.onSpot = mv ? 0 : g.t; return mv || {}; }
    b.spotting = 0; return null; }
  K.botThink = function (b, dt, T) { if (!L) return null;
    var au = T.bots().filter(function (x) { return x.mode === 'auto' && !x.dead; }); if (au[0] === b && MW.BOT.say && G().mapId === '920010000' && L.p.cloud < 20 && L.p.cloud) MW.BOT.say(b, 'cloud' + L.p.cloud, '雲朵已經放了 ' + Math.min(20, L.p.cloud) + '／20 個。'); var r = botSeal(b, dt, T); if (r) return r; return botBox(b, dt, T); };
  K.botHit = function (b, rng) { var g = G(), mid = g.mapId; if (!L || !isLdr() || !rlist(mid).length) return; var best = -1, bd = 1e9;
    rlist(mid).forEach(function (r, i) { if (r[0] === '2008007' || !hitable(mid, i)) return; var B = rbox(mid, i); if (!B) return; var dx = (B.cx - b.x) * b.face, dy = Math.abs(rpos(mid, i).y - b.y);
      if (dx > -B.w / 2 && dx < Math.min(rng, 300) + B.w / 2 && dy < 60 && dx < bd) { bd = dx; best = i; } });
    if (best >= 0) hitR(mid, best, meId()); };
  K._rp = function (mid) { mid = mid || G().mapId; return rlist(mid).map(function (r, i) { var p = rpos(mid, i); p.s = rstate(mid, i); p.hit = hitable(mid, i); return p; }); };   // 測試用
  K._hit = function (i, it, q) { var g = G(), mid = g.mapId; if (isLdr()) hitR(mid, i, meId(), it, q); else send({ k: 'orh', m: mid, i: i, it: it, q: q }, party().ldr); };
  K.inArea = inArea;
  // ---------- 掛上遊戲 ----------
  var hook = setInterval(function () {
    var g = G(), N = NET(); if (!g || !g.attack || !g.update || !N || !N.handlers || !N.handlers.pq || !MW.MSMAP || !MW.MSMAP.world || !window.MW_NPCSCR_ADD || !window.MW_PSCR_ADD || !MW.LPQ || !MW.LPQ.botThink) return; clearInterval(hook);
    MW_NPCSCR_ADD({ 2013000: wonky, 2013001: eak, 2013002: minerva });
    var PS = {}; ['party3_room1', 'party3_room2', 'party3_room3', 'party3_room4', 'party3_room5', 'party3_room6', 'party3_room8', 'party3_roomout', 'party3_gardenin', 'party3_jail1', 'party3_jail2', 'party3_jail3', 'party3_jailin', 'party3_r4pt', 'party3_r6pt'].forEach(function (n) { PS[n] = psc(n); }); MW_PSCR_ADD(PS);
    var pq0 = N.handlers.pq; N.on('pq', function (d, from) { if (onMsg(d, from)) return; return pq0.apply(this, arguments); });
    var ld = MW.MSMAP.load; MW.MSMAP.load = function (id) { return ld.apply(this, arguments).then(function (r) { if (inEvent(id)) patch(String(id)); return r; }); };
    var at = g.attack; g.attack = function (sk) { var r = at.apply(this, arguments); if (r && L && rlist(g.mapId).length) { var J = g.job(), S = sk && MW.SKILLS[sk], rg2 = S ? (S.range || J.range) : J.range; tryHit(rg2 > 150 ? 300 : 90); } return r; };
    var wd = MW.MSMAP.world; MW.MSMAP.world = function (c, l) { var r = wd.apply(this, arguments); try { drawR(c, l); } catch (e) { } return r; };
    var up = g.update; g.update = function (dt) { var r = up.apply(this, arguments); if (L) { dropCheck(); npcSync(); if (g.mapId !== K._m) { K._m = g.mapId; if (inEvent(g.mapId) && !isLdr() && party()) send({ k: 'orq' }, party().ldr); if (rlist(g.mapId).length) rload(); } } return r; };
    // 電腦隊員：mw-bot.js 只認得 MW.LPQ，女神之塔進行中時轉給這裡
    var LP = MW.LPQ, on0 = LP.on, bi0 = LP.botItem, bt0 = LP.botThink, bh0 = LP.botHit;
    LP.on = function () { return on0() || !!L; }; LP.botItem = function (id) { return L ? K.botItem(id) : bi0(id); };
    LP.botThink = function (b, dt, T) { return L ? K.botThink(b, dt, T) : bt0(b, dt, T); }; LP.botHit = function (b, rng) { return L ? K.botHit(b, rng) : bh0(b, rng); };
    // 封印的房間：電腦都站好、隊長答錯才換下一種排法
    var sett = MW.BOT && MW.BOT.settled;
    setInterval(function () { var S = MW.QD && MW.QD.scr; if (S && S[2013000] !== wonky) S[2013000] = wonky; }, 1000);   // 蓋掉天空之城模組裡的一般對話
    var wf = wrongFx; wrongFx = function () { if (G().mapId === '920010500' && (!sett || sett())) setP('s4t', (L.p.s4t || 0) + 1); return wf(); };
  }, 100);
})();
