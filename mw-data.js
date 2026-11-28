// ==========================================================================
// 楓葉世界（暫名）：遊戲資料（職業、技能、怪物、道具、掉寶、地圖）
// 規則與數值參考 v83 私服資料（Cosmic／HeavenMS）的設計；名稱、文字、地圖全部原創
// ==========================================================================
var MW = window.MW = window.MW || {};
// 經驗表：原著 v83 全 200 級（HeavenMS ExpTable）
MW.EXP = [15,15,34,57,92,135,372,560,840,1144,1242,1573,2144,2800,3640,4700,5893,7360,9144,11120,13477,16268,19320,22880,27008,31477,36600,42444,48720,55813,63800,86784,98208,110932,124432,139372,155865,173280,192400,213345,235372,259392,285532,312928,342624,374760,408336,445544,483532,524160,567772,598886,631704,666321,702836,741351,781976,824828,870028,917625,967995,1021041,1076994,1136013,1198266,1263930,1333194,1406252,1483314,1564600,1650340,1740778,1836173,1936794,2042930,2154882,2272970,2397528,2528912,2667496,2813674,2967863,3130502,3302053,3483005,3673873,3875201,4087562,4311559,4547832,4797053,5059931,5337215,5629694,5938202,6263614,6606860,6968915,7350811,7753635,8178534,8626718,9099462,9598112,10124088,10678888,11264090,11881362,12532461,13219239,13943653,14707765,15513750,16363902,17260644,18206527,19204245,20256637,21366700,22537594,23772654,25075395,26449526,27898960,29427822,31040466,32741483,34535716,36428273,38424542,40530206,42751262,45094030,47565183,50171755,52921167,55821246,58880250,62106888,65510344,69100311,72887008,76881216,81094306,85594273,90225770,95170142,100385466,105886589,111689174,117809740,124265714,131075474,138258410,145834970,153826726,162256430,171148082,180526997,190419876,200854885,211861732,223471711,223471711,248635353,262260570,276632449,291791906,307782102,324648562,342439302,361204976,380999008,401877754,423900654,447130410,471633156,497478653,524740482,553496261,583827855,615821622,649568646,685165008,722712050,762316670,804091623,848155844,894634784,943660770,995373379,1049919840,1107455447,1168144006,1232158297,1299680571,1370903066,1446028554,1525246918,1608855764,1697021059];
MW.expNeed = function (lv) { return MW.EXP[Math.min(lv, MW.EXP.length - 1)]; };
// 職業：主屬性、次屬性、傷害係數、HP／MP 成長、武器類型、普攻動作；delay＝一次普通攻擊秒數（原著 swingO1 共 0.8 秒，依武器攻速：普通 1、快 0.875、較快 0.75）
MW.JOBS = {
  beginner: { delay: 0.80, n: '初心者', main: 'str', sub: 'dex', k: 4.0, hp: [12, 16], mp: [10, 12], wt: 'any', atk: 'slash', range: 70 },
  sword:   { delay: 0.80, n: '劍衛',   main: 'str', sub: 'dex', k: 4.0, hp: [24, 28], mp: [4, 6],  wt: 'sword', atk: 'slash', range: 80, req: 10 },
  arcane:  { delay: 0.80, n: '秘術師', main: 'int', sub: 'luk', k: 0,   hp: [10, 14], mp: [22, 24], wt: 'staff', atk: 'cast',  range: 300, req: 8, magic: true },
  ranger:  { delay: 0.70, n: '遊弓手', main: 'dex', sub: 'str', k: 3.4, hp: [20, 24], mp: [14, 16], wt: 'bow',   atk: 'shoot', range: 380, req: 10 },
  shade:   { delay: 0.60, n: '影行者', main: 'luk', sub: 'dex', k: 3.6, hp: [20, 24], mp: [14, 16], wt: 'claw',  atk: 'throw', range: 320, req: 10 },
  brawler: { delay: 0.70, n: '浪拳手', main: 'str', sub: 'dex', k: 4.8, hp: [22, 26], mp: [18, 22], wt: 'knuckle', atk: 'punch', range: 75, req: 10 }
};
// 技能：t=attack|buff|passive；dmg=百分比；hits=段數；mobs=最多幾隻；mp=消耗；anim=動作；fx=特效
MW.SKILLS = {
  b_rock:   { job: 'beginner', n: '擲石',     t: 'attack', max: 3,  dmg: l => 30 + l * 10, hits: 1, mobs: 1, mp: l => 0, range: 260, anim: 'throw', fx: 'rock', d: '撿起石頭丟向敵人' },
  b_rest:   { job: 'beginner', n: '休憩回復', t: 'passive', max: 3, d: '坐下時每 10 秒回復更多 HP', hpRegen: l => l * 10 },
  s_power:  { job: 'sword', n: '重斬',   t: 'attack', max: 20, dmg: l => 150 + l * 8, hits: 1, mobs: 1, mp: l => 4 + (l >> 2), range: 90, anim: 'slash', fx: 'slashBig', d: '集中力量斬擊一名敵人' },
  s_sweep:  { job: 'sword', n: '橫掃千軍', t: 'attack', max: 20, dmg: l => 65 + l * 4, hits: 1, mobs: 6, mp: l => 8 + (l >> 1), range: 130, anim: 'slash', fx: 'sweep', d: '橫掃前方最多 6 名敵人' },
  s_hp:     { job: 'sword', n: '鋼鐵體魄', t: 'passive', max: 10, d: '提升 HP 回復量', hpRegen: l => l * 4 },
  a_bolt:   { job: 'arcane', n: '魔力彈', t: 'attack', max: 20, dmg: l => 120 + l * 8, hits: 1, mobs: 1, mp: l => 6 + (l >> 2), range: 320, anim: 'cast', fx: 'bolt', magic: true, d: '射出魔力光彈' },
  a_guard:  { job: 'arcane', n: '魔力護盾', t: 'buff', max: 20, dur: l => 60 + l * 12, mp: l => 10 + l, guard: l => 20 + l * 2, anim: 'cast', d: '受到的傷害一部分由 MP 承受' },
  a_mp:     { job: 'arcane', n: '冥想',     t: 'passive', max: 10, d: '提升 MP 回復量', mpRegen: l => l * 3 },
  r_double: { job: 'ranger', n: '雙連矢', t: 'attack', max: 20, dmg: l => 85 + l * 3, hits: 2, mobs: 1, mp: l => 4 + (l >> 2), range: 400, anim: 'shoot', fx: 'arrow', d: '連續射出兩支箭' },
  r_focus:  { job: 'ranger', n: '凝神',   t: 'buff', max: 20, dur: l => 60 + l * 12, mp: l => 10 + l, crit: l => 5 + l, anim: 'shoot', d: '一段時間內提升爆擊率' },
  r_eye:    { job: 'ranger', n: '鷹眼',   t: 'passive', max: 10, d: '永久提升爆擊率', crit: l => l * 2 },
  h_star:   { job: 'shade', n: '雙星擲', t: 'attack', max: 20, dmg: l => 90 + l * 3, hits: 2, mobs: 1, mp: l => 4 + (l >> 2), range: 340, anim: 'throw', fx: 'star', d: '同時擲出兩枚飛鏢' },
  h_haste:  { job: 'shade', n: '疾影',   t: 'buff', max: 20, dur: l => 60 + l * 12, mp: l => 10 + l, speed: l => l, jump: l => l >> 1, anim: 'throw', d: '提升移動速度與跳躍力' },
  h_claw:   { job: 'shade', n: '爪術精通', t: 'passive', max: 10, d: '提升最小傷害', mastery: l => l * 3 },
  p_fist:   { job: 'brawler', n: '連環拳', t: 'attack', max: 20, dmg: l => 80 + l * 4, hits: 2, mobs: 3, mp: l => 5 + (l >> 2), range: 95, anim: 'punch', fx: 'fist', d: '對前方最多 3 名敵人連打兩拳' },
  p_dash:   { job: 'brawler', n: '衝刺',   t: 'buff', max: 20, dur: l => 30 + l * 6, mp: l => 10 + l, speed: l => 10 + l, anim: 'punch', d: '大幅提升移動速度' },
  p_body:   { job: 'brawler', n: '拳術精通', t: 'passive', max: 10, d: '提升最小傷害', mastery: l => l * 3 }
};
// 怪物：lv、hp、exp、atk（碰撞傷害）、def、speed、size；ai: walk|hop|still
MW.MOBS = {
  // 原著怪物（HeavenMS Mob.wz 數值）：lv＝level、hp＝maxHP、exp＝exp、atk＝PADamage（碰撞傷害）、def＝PDDamage、speed＝(100+speed) 換成每秒像素
  frog:    { n: '嫩寶',     id: 100100,  lv: 1,  hp: 8,     exp: 3,    atk: 12,  def: 0,   speed: 35,  ai: 'walk', art: 'ms_snail',     resp: 6 },
  opossum: { n: '藍寶',     id: 100101,  lv: 2,  hp: 15,    exp: 4,    atk: 17,  def: 0,   speed: 50,  ai: 'walk', art: 'ms_bluesnail', resp: 6 },
  spore:   { n: '菇菇寶貝', id: 120100,  lv: 2,  hp: 20,    exp: 5,    atk: 17,  def: 0,   speed: 70,  ai: 'walk', art: 'ms_shroom',    resp: 6 },
  slimeG:  { n: '紅寶',     id: 130101,  lv: 4,  hp: 40,    exp: 8,    atk: 27,  def: 3,   speed: 50,  ai: 'walk', art: 'ms_redsnail',  resp: 7 },
  stump:   { n: '木妖',     id: 130100,  lv: 4,  hp: 40,    exp: 8,    atk: 30,  def: 0,   speed: 30,  ai: 'walk', art: 'ms_stump',     resp: 7 },
  slimeB:  { n: '菇菇仔',   id: 1210102, lv: 8,  hp: 80,    exp: 15,   atk: 42,  def: 0,   speed: 100, ai: 'walk', art: 'ms_mush',      resp: 7 },
  slimeR:  { n: '綠菇菇',   id: 1110100, lv: 15, hp: 250,   exp: 26,   atk: 82,  def: 12,  speed: 80,  ai: 'walk', art: 'ms_greenmushroom', resp: 8 },
  slimeP:  { n: '菇菇王',   id: 6130101, lv: 60, hp: 20000, exp: 1200, atk: 200, def: 320, speed: 105, ai: 'walk', art: 'ms_mushmom', resp: 600, boss: 1 }
};
// 道具：type equip|use|etc|setup|cash；equip 的 slot、req、stats、upg（可衝次數）
MW.ITEMS = {
  // 消耗
  potR: { n: '紅色藥水', type: 'use', price: 25, hp: 50, d: '回復 HP 50' },
  potO: { n: '橙色藥水', type: 'use', price: 80, hp: 150, d: '回復 HP 150' },
  potB: { n: '藍色藥水', type: 'use', price: 100, mp: 100, d: '回復 MP 100' },
  potW: { n: '白色藥水', type: 'use', price: 160, hp: 300, d: '回復 HP 300' },
  // 卷軸（衝裝備）
  scW60: { n: '武器攻擊卷軸 60%', type: 'use', scroll: { for: 'weapon', rate: 60, add: { watk: 2, matk: 2 } }, price: 500, d: '成功時武器攻擊 +2' },
  scW10: { n: '武器攻擊卷軸 10%', type: 'use', scroll: { for: 'weapon', rate: 10, add: { watk: 5, matk: 5, str: 3, int: 3 } }, price: 500, d: '成功時武器攻擊 +5、主屬性 +3' },
  scW100: { n: '武器攻擊卷軸 100%', type: 'use', scroll: { for: 'weapon', rate: 100, add: { watk: 1, matk: 1 } }, price: 500, d: '必定成功：武器攻擊 +1' },
  scH60: { n: '頭盔防禦卷軸 60%', type: 'use', scroll: { for: 'hat', rate: 60, add: { def: 2, hpMax: 5 } }, price: 300, d: '成功時防禦 +2、HP +5' },
  scD30: { n: '黑暗武器卷軸 30%', type: 'use', scroll: { for: 'weapon', rate: 30, add: { watk: 5, matk: 5, str: 3, int: 3 }, boom: 50 }, price: 800, d: '成功時武器攻擊 +5；失敗有一半機率裝備損毀' },
  scWhite: { n: '白色卷軸 10%', type: 'use', scroll: { for: 'any', rate: 10, white: 1 }, price: 3000, d: '成功時恢復 1 次失敗的可衝次數' },
  scChaos: { n: '混沌卷軸 60%', type: 'use', scroll: { for: 'any', rate: 60, chaos: 1 }, price: 3000, d: '成功時每項既有屬性隨機 −5～+5' },
  // 其他
  goo: { n: '泡泡凝膠', type: 'etc', price: 6 }, frogLeg: { n: '蛙腿', type: 'etc', price: 4 }, fur: { n: '鼬鼠毛', type: 'etc', price: 5 }, crown: { n: '泡泡王冠碎片', type: 'etc', price: 300 },
  // 原著材料、礦石（圖示在 mw-ms-ui.js）
  o4000019: { n: '嫩寶殼', type: 'etc', price: 2 }, o4000000: { n: '藍寶殼', type: 'etc', price: 3 }, o4000016: { n: '紅寶殼', type: 'etc', price: 5 }, o4000011: { n: '菇菇孢子', type: 'etc', price: 3 }, o4000003: { n: '樹枝', type: 'etc', price: 4 }, o4000001: { n: '菇菇仔的蓋子', type: 'etc', price: 4 }, o4000012: { n: '綠菇菇的蓋子', type: 'etc', price: 10 }, o4000040: { n: '菇菇王的孢子', type: 'etc', price: 100 }, o4000015: { n: '刺菇菇的蓋子', type: 'etc', price: 12 }, o4010000: { n: '青銅母礦', type: 'etc', price: 100 }, o4010001: { n: '鋼鐵母礦', type: 'etc', price: 100 }, o4010002: { n: '秘銀母礦', type: 'etc', price: 150 }, o4010003: { n: '精金母礦', type: 'etc', price: 150 }, o4010004: { n: '銀母礦', type: 'etc', price: 150 }, o4010005: { n: '奧里哈鋼母礦', type: 'etc', price: 200 }, o4010006: { n: '黃金母礦', type: 'etc', price: 300 }, o4010007: { n: '鋰母礦', type: 'etc', price: 150 }, o4020000: { n: '石榴石母礦', type: 'etc', price: 150 }, o4020001: { n: '紫水晶母礦', type: 'etc', price: 150 }, o4020002: { n: '海藍寶石母礦', type: 'etc', price: 150 }, o4020003: { n: '祖母綠母礦', type: 'etc', price: 150 }, o4020004: { n: '蛋白石母礦', type: 'etc', price: 150 }, o4020005: { n: '藍寶石母礦', type: 'etc', price: 150 }, o4020006: { n: '黃寶石母礦', type: 'etc', price: 150 }, o4020007: { n: '鑽石母礦', type: 'etc', price: 300 }, o4020008: { n: '黑水晶母礦', type: 'etc', price: 1500 }, o4003000: { n: '螺絲釘', type: 'etc', price: 50 },
  // 裝備（武器）
  wSword: { n: '木製短劍', type: 'equip', slot: 'weapon', wt: 'sword', art: 'archive:1703908', req: { lv: 0 }, s: { watk: 17 }, upg: 7, price: 50 },
  wBlade: { n: '鐵刃長劍', type: 'equip', slot: 'weapon', wt: 'sword', art: 'archive:1702701', req: { lv: 10, job: 'sword' }, s: { watk: 30 }, upg: 7, price: 800 },
  wStaff: { n: '學徒法杖', type: 'equip', slot: 'weapon', wt: 'staff', art: '1702004', req: { lv: 8, job: 'arcane' }, s: { watk: 10, matk: 25 }, upg: 7, price: 800 },
  wBow: { n: '狩獵短弓', type: 'equip', slot: 'weapon', wt: 'bow', art: '1702021', req: { lv: 10, job: 'ranger' }, s: { watk: 25 }, upg: 7, price: 800 },
  wClaw: { n: '鋼鐵拳刃', type: 'equip', slot: 'weapon', wt: 'claw', art: '1702009', req: { lv: 10, job: 'shade' }, s: { watk: 15 }, upg: 7, price: 800 },
  wKnuckle: { n: '皮革指虎', type: 'equip', slot: 'weapon', wt: 'knuckle', req: { lv: 10, job: 'brawler' }, s: { watk: 27 }, upg: 7, price: 800 },
  // 裝備（防具）
  hCap: { n: '綠色小帽', type: 'equip', slot: 'hat', art: '1007002', req: { lv: 5 }, s: { def: 5 }, upg: 7, price: 150 },
  hBand: { n: '紅色頭巾', type: 'equip', slot: 'hat', art: '1007120', req: { lv: 10 }, s: { def: 10, hpMax: 10 }, upg: 7, price: 600 },
  tShirt: { n: '白色上衣', type: 'equip', slot: 'top', req: { lv: 0 }, s: { def: 3 }, upg: 7, price: 30 },
  tVest: { n: '皮製背心', type: 'equip', slot: 'top', art: '1047001', req: { lv: 10 }, s: { def: 12, str: 1 }, upg: 7, price: 700 },
  bPants: { n: '藍色短褲', type: 'equip', slot: 'bottom', req: { lv: 0 }, s: { def: 2 }, upg: 7, price: 30 },
  sShoes: { n: '布鞋', type: 'equip', slot: 'shoes', req: { lv: 0 }, s: { def: 1 }, upg: 5, price: 20 },
  sBoots: { n: '輕快皮靴', type: 'equip', slot: 'shoes', art: '1077014', req: { lv: 10 }, s: { def: 5, speed: 5 }, upg: 5, price: 500 },
  gGlove: { n: '工作手套', type: 'equip', slot: 'gloves', art: '1087005', req: { lv: 10 }, s: { def: 3, watk: 1 }, upg: 5, price: 500 }
};
MW.SLOTS = [['weapon', '武器'], ['hat', '帽子'], ['top', '上衣'], ['bottom', '下衣'], ['shoes', '鞋子'], ['gloves', '手套']];
MW.TABS = [['equip', '裝備'], ['use', '消耗'], ['setup', '裝飾'], ['etc', '其他'], ['cash', '特殊']];
// 掉寶表：[道具, 機率(百分比), 數量下限, 上限]；meso=[下限, 上限]、mesoP＝掉楓幣機率(百分比)
//   原著怪物的機率、數量、楓幣照 HeavenMS 原著掉寶表；原著物品沒有圖示，先對應到遊戲裡已有的道具
MW.DROPS = {
  spore: { meso: [8, 12], mesoP: 40.0, items: [['o4000011', 60.0, 1, 1], ['potR', 2.0, 1, 1], ['o4020002', 0.9, 1, 1], ['o4010002', 0.9, 1, 1], ['bPants', 0.24, 1, 1], ['hBand', 0.15, 1, 1]] },
  stump: { meso: [12, 18], mesoP: 40.0, items: [['o4000003', 60.0, 1, 1], ['potR', 2.0, 1, 1], ['o4020003', 0.9, 1, 1], ['o4010003', 0.9, 1, 1], ['sBoots', 0.15, 1, 1], ['gGlove', 0.1, 1, 1], ['wBow', 0.05, 1, 1], ['bPants', 0.08, 1, 1], ['tShirt', 0.07, 1, 1], ['wKnuckle', 0.07, 1, 1]] },
  frog: { meso: [4, 6], mesoP: 40.0, items: [['o4000019', 60.0, 1, 1], ['potR', 2.0, 1, 1], ['scH60', 0.03, 1, 1], ['o4010000', 0.9, 1, 1], ['o4020000', 0.9, 1, 1], ['hCap', 0.15, 1, 1], ['wSword', 0.07, 1, 1], ['tShirt', 0.07, 1, 1], ['tVest', 0.07, 1, 1]] },
  opossum: { meso: [8, 12], mesoP: 40.0, items: [['o4000000', 60.0, 1, 1], ['potR', 2.0, 1, 1], ['o4020001', 0.9, 1, 1], ['o4010001', 0.9, 1, 1], ['tVest', 0.16, 1, 1], ['bPants', 0.16, 1, 1], ['tShirt', 0.15, 1, 1], ['o4020004', 0.7, 1, 1], ['o4010004', 0.7, 1, 1]] },
  slimeG: { meso: [12, 18], mesoP: 40.0, items: [['o4000016', 60.0, 1, 1], ['potR', 2.0, 1, 1], ['wBlade', 0.07, 1, 1], ['o4010004', 0.9, 1, 1], ['o4020004', 0.9, 1, 1], ['wStaff', 0.07, 1, 1], ['gGlove', 0.1, 1, 1], ['sBoots', 0.08, 1, 1], ['bPants', 0.15, 1, 1], ['tVest', 0.07, 1, 1], ['wSword', 0.07, 1, 1], ['sShoes', 0.07, 1, 1], ['tShirt', 0.07, 1, 1]] },
  slimeB: { meso: [16, 24], mesoP: 40.0, items: [['o4000001', 60.0, 1, 1], ['potR', 2.0, 1, 1], ['sBoots', 0.24, 1, 1], ['hBand', 0.15, 1, 1], ['o4010000', 0.9, 1, 1], ['o4020007', 0.9, 1, 1], ['gGlove', 0.1, 1, 1], ['tVest', 0.07, 1, 1], ['scH60', 0.075, 1, 1]] },
  slimeR: { meso: [28, 42], mesoP: 40.0, items: [['o4000012', 60.0, 1, 1], ['potR', 2.0, 1, 1], ['scW10', 0.03, 1, 1], ['potB', 2.0, 1, 1], ['o4020003', 0.9, 1, 1], ['tVest', 0.31, 1, 1], ['bPants', 0.31, 1, 1], ['o4010004', 0.9, 1, 1], ['wBow', 0.17, 1, 1], ['hBand', 0.45, 1, 1], ['wBlade', 0.21, 1, 1], ['o4020002', 0.9, 1, 1], ['potO', 2.0, 1, 1], ['sBoots', 0.08, 1, 1], ['wKnuckle', 0.05, 1, 1], ['scW60', 0.075, 1, 1], ['o4010005', 0.7, 1, 1], ['wStaff', 0.07, 1, 1]] },
  slimeP: { meso: [800, 1196], mesoP: 40.0, items: [['o4000040', 60.0, 1, 1], ['scH60', 0.9, 1, 1], ['wStaff', 4.7, 1, 1], ['scW10', 0.3, 1, 1]] }
};
MW.SHOPS = {
  general: { n: '雜貨商人 莉莉', items: ['potR', 'potO', 'potB', 'potW', 'wSword', 'tShirt', 'bPants', 'sShoes'] },
  arms: { n: '武器商人 鐵叔', items: ['wBlade', 'wStaff', 'wBow', 'wClaw', 'wKnuckle', 'hCap', 'hBand', 'tVest', 'sBoots', 'gGlove'] }
};
// NPC：原著做法，人形 NPC 和玩家用同一套紙娃娃（look 同玩家外觀，道具是原著編號；f＝朝向，原著 NPC 預設朝左）
MW.NPCS = {
  chief: { n: '村長 歐文', art: 'q_king', f: -1, look: { g: 'm', skin: 0, hair: '30067', face: '20002', cap: '1007100', acc: '1017007', top: '1057033', shoes: '1077000', h: 0.97, w: 1.06 }, say: ['歡迎來到晨光村，年輕的冒險者。', '到右邊的嫩葉原野練練手吧，等你更強了再來找我。'] },
  lily: { n: '雜貨商人 莉莉', art: 'psx-28-hm', f: -1, look: { g: 'f', skin: 0, hair: '31061', face: '21005', cap: '1007065', top: '1057063', shoes: '1077023', h: 1, w: 1 }, shop: 'general', say: ['藥水要帶夠喔！'] },
  iron: { n: '武器商人 鐵叔', art: 'q_farmer', f: -1, look: { g: 'm', skin: 1, hair: '30020', face: '20003', cap: '1007074', acc: '1017018', top: '1047055', bottom: '1067042', shoes: '1077015', glove: '1087005', h: 1.05, w: 1.15 }, shop: 'arms', say: ['好武器配好冒險者。'] },
  mentor: { n: '職業導師 艾莉絲', art: 'vr_testa', f: -1, look: { g: 'f', skin: 0, hair: '31016', face: '21002', cap: '1007115', top: '1057053', shoes: '1077014', h: 1.03, w: 1 }, job: 1, say: ['到了 10 級（秘術師 8 級）就來找我轉職。'] },
  keeper: { n: '倉庫管理員 老貝', art: 'mx_akai', f: -1, look: { g: 'm', skin: 0, hair: '30007', face: '20001', cap: '1007105', acc: '1017013', top: '1057019', shoes: '1077000', h: 0.93, w: 1.12 }, storage: 1, say: ['東西放我這裡，保證一件不少。'] }
};
// 地圖（單位＝世界像素；地面 y 往下增加）：ground＝不可下跳的地面、plat＝可下跳的平台、rope／ladder、portal、spawn、npc、deco
MW.MAPS = {
  town: {
    n: '晨光村', w: 2400, h: 900, back: 'town', safe: 1, spawnAt: [300, 760],
    ground: [[0, 2400, 760]],
    plat: [[700, 1040, 600], [1300, 1640, 600], [1000, 1360, 450]],
    ropes: [[760, 600, 760, 'ladder'], [1580, 600, 760, 'ladder'], [1300, 450, 600, 'rope']],
    portals: [{ id: 'east', x: 2340, y: 760, to: 'field1', tp: 'west' }],
    npcs: [['chief', 420, 760], ['lily', 900, 600], ['iron', 1100, 760], ['mentor', 1500, 600], ['keeper', 1250, 450]],
    deco: [['big-house', 120, 760, 3], ['wooden-house', 1800, 760, 3], ['tree', 600, 760, 3], ['pine', 2150, 760, 3], ['bush', 1000, 760, 3], ['sign', 2260, 760, 3], ['straw-house', 1180, 450, 2.2]]
  },
  field1: {
    n: '嫩葉原野', w: 3600, h: 1100, back: 'forest', spawnAt: [120, 960],
    ground: [[0, 1200, 960], [1200, 2400, 960], [2400, 3600, 960]],
    plat: [[300, 760, 800], [900, 1500, 780], [1700, 2200, 800], [2400, 3000, 780], [3100, 3500, 820], [500, 1000, 620], [1300, 1900, 620], [2100, 2700, 600], [2900, 3400, 640], [900, 1500, 450], [2300, 2900, 430]],
    ropes: [[700, 800, 960, 'rope'], [1450, 780, 960, 'rope'], [2150, 800, 960, 'ladder'], [2950, 780, 960, 'rope'], [960, 620, 780, 'rope'], [1350, 620, 780, 'ladder'], [2650, 600, 780, 'rope'], [3200, 640, 820, 'rope'], [1000, 450, 620, 'rope'], [2400, 430, 600, 'ladder']],
    portals: [{ id: 'west', x: 60, y: 960, to: 'town', tp: 'east' }],
    spawns: [['frog', 400, 960], ['frog', 800, 960], ['opossum', 1100, 960], ['opossum', 1600, 960], ['spore', 450, 800], ['spore', 1100, 780], ['slimeG', 1900, 800], ['stump', 2000, 960], ['stump', 2600, 780], ['slimeG', 2300, 960],
      ['slimeB', 1500, 620], ['slimeB', 700, 620], ['slimeB', 2800, 960], ['slimeB', 3300, 820], ['slimeR', 2400, 600], ['slimeR', 3100, 640], ['slimeR', 3300, 960], ['slimeR', 1200, 450], ['slimeG', 2600, 430], ['slimeB', 3000, 960]],
    boss: ['slimeP', 2600, 960, 600],   // 每 10 分鐘出現一次的區域頭目
    deco: [['tree', 250, 960, 3], ['pine', 1250, 960, 3], ['rock-1', 1900, 960, 2.4], ['tree', 2700, 960, 3], ['bush', 3300, 960, 3], ['palm', 3480, 960, 2.4], ['shrooms', 600, 800, 3], ['skulls', 3200, 820, 3]]
  }
};
// 寵物（開局三選一）
MW.PETS = { fox: { n: '小狐狸', art: 'fox', fps: [6, 12], d: '像素風小狐狸（Sunny Land）' }, husky: { n: '哈士奇', art: 'husky', fps: [2, 10], d: '大唐早朝的 3D 哈士奇' }, rabbit: { n: '小白兔', art: 'rabbit', fps: [5, 16], d: '白兔模組' } };
MW.GM_PASS = 'gm0001';   // 開發者選項密碼（可改）
