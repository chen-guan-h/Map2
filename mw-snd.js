// ==========================================================================
// 原著音效（Sound.wz）：遊戲音效（跳躍、撿東西、傳送點、升級、轉職、任務完成、衝卷成功／失敗、倒下）、介面音效、
//   武器揮擊聲（依武器原著 sfx）、技能施放／命中聲、怪物被打／倒下聲、藥水使用聲；登入畫面音樂 Title
//   音效資料：mw-ms-snd.js（遊戲、介面、武器、道具、怪物）、mw-ms-snd2.js（技能），進遊戲後才下載
// ==========================================================================
(function () {
  var MW = window.MW, S = MW.SND = { game: {}, ui: {}, weapon: {}, item: {}, mob: {}, skill: {} };
  window.MW_SND_ADD = function (o) { for (var k in o) { S[k] = S[k] || {}; for (var j in o[k]) S[k][j] = o[k][j]; } };
  function G() { return MW.G; }
  var last = {};
  function play(u, vol) { var g = G(); if (!u || !g || !g.sfx) return false; var t = performance.now(); if (last[u] && t - last[u] < 40) return true; last[u] = t;
    if (MW.VOL && MW.VOL.playSE && MW.VOL.playSE(u, vol || 0.6)) return true;   // 走系統設定的音效音量（iPhone 也有效）
    try { var a = new Audio(u); a.volume = vol || 0.6; a.play().catch(function () { }); } catch (e) { } return true; }
  S.play = play;
  // 武器原著揮擊聲：武器種類預設＋個別武器例外（Character.wz 的 info/sfx）
  var WD = { sword: 'swordS', axe: 'swordL', blunt: 'mace', dagger: 'swordS', wand: 'mace', staff: 'mace', sword2: 'swordL', axe2: 'swordS', blunt2: 'mace', spear: 'spear', polearm: 'poleArm', bow: 'bow', xbow: 'cBow', claw: 'tGlove', knuckle: 'knuckle', gun: 'gun' };
  var WX = {"1302002": "swordL", "1302003": "swordL", "1402001": "swordS", "1302080": "swordL", "1302089": "swordL", "1332003": "swordL", "1332079": "swordL", "1332047": "swordL", "1302004": "swordL", "1302131": "swordL", "1332070": "swordL", "1332034": "swordL", "1332052": "swordL", "1332064": "swordL", "1332065": "swordL", "1332074": "swordL", "1332077": "swordL", "1332085": "swordL", "1302000": "swordL", "1302120": "swordL", "1302013": "swordL", "1332001": "swordL", "1332071": "swordL", "1332076": "swordL", "1332000": "swordL", "1332053": "swordL", "1332042": "swordL", "1302133": "swordL", "1332067": "swordL", "1302088": "swordL", "1302094": "swordL", "1302063": "swordL", "1302034": "swordL", "1302059": "swordL", "1422039": "spear", "1302093": "swordL", "1332039": "swordL", "1302031": "swordL", "1302079": "swordL", "1422011": "swordL", "1332002": "swordL", "1302062": "swordL", "1302001": "swordL", "1302056": "swordL", "1332080": "swordL", "1332050": "swordL", "1302119": "swordL", "1332069": "swordL", "1332004": "swordL", "1302006": "swordL", "1332037": "swordL", "1302090": "swordL", "1302005": "swordL", "1332031": "swordL", "1332068": "swordL", "1302091": "swordL", "1332023": "swordL", "1302092": "swordL", "1302095": "swordL", "1302049": "swordL", "1332072": "swordL", "1302058": "swordL", "1332078": "swordL", "1332044": "swordL", "1332009": "swordL", "1402014": "swordS"};
  function weaponSfx() { var g = G(), w = g.me.eq && g.me.eq.weapon, d = w && MW.ITEMS[w.id]; if (!d) return 'barehands';
    var idx = window.MW_MS && window.MW_MS.idx, L = g.me.look || {}, a = [L.wp, d.art], num = null;
    for (var i = 0; i < a.length && num == null; i++) { var x = a[i] && idx && idx[a[i]]; if (x && x[6]) num = +x[6]; }
    var m = /^[eo](\d{7})$/.exec(w.id); if (num == null && m) num = +m[1];
    return (num != null && WX[num]) || WD[d.wt] || 'barehands'; }
  var sk = 0;   // 技能音效剛播過（避免同時再播武器聲）
  function skillId(k) { var D = MW.SKILLS[k]; if (!D) return null; if (D.o != null) return D.o; var m = /^k(\d+)$/.exec(k); return m ? +m[1] : null; }
  function skillSnd(k, part) { var id = skillId(k), e = id != null && S.skill[id]; if (!e) return false; var u = e[part] || (part === 'Use' ? e.Prepare : null); if (u && play(u)) { sk = performance.now(); return true; } return false; }
  S.skill1 = skillSnd;
  var POT = { potR: 2000000, potO: 2000001, potW: 2000002, potB: 2000003 };
  function itemNum(k) { if (POT[k]) return POT[k]; var m = /^[oce](\d{7})$/.exec(k || ''); return m ? +m[1] : null; }
  var hook = setInterval(function () {
    var g = G(); if (!g || !g.snd || !g.killMob || !g.hitMobs || !MW.UI || !MW.UI.useItem) return; clearInterval(hook);
    var sn = g.snd, pend = null;
    var MAP = { jump: ['game', 'Jump'], pick: ['game', 'PickUpItem'], portal: ['game', 'Portal'], click: ['ui', 'BtMouseClick'], encOk: ['game', 'EnchantSuccess'], encNo: ['game', 'EnchantFailure'],
      questClear: ['game', 'QuestClear'], questAlert: ['game', 'QuestAlert'], jobUp: ['game', 'JobChanged'], tomb: ['game', 'Tombstone'], drop: ['game', 'DropItem'], tab: ['ui', 'Tab'], menuUp: ['ui', 'MenuUp'], menuDown: ['ui', 'MenuDown'],
      buy: ['ui', 'BuyShopItem'], fail: ['ui', 'DlgNotice'], gamein: ['game', 'GameIn'], useItem: ['game', 'UseShopItem'] };
    g.snd = function (k) {
      if (!g.sfx) return;
      if (k === 'hurt' || k === 'mobdie') return;   // 原著：角色被打沒有音效；怪物倒下聲在下面依怪物播放
      // 原著：揮擊聲（武器 Attack）在殘影那一格、飛行物離手時武器的 Attack2；魔法、增益沒有武器聲
      if (k === 'cast' || k === 'buff') return;
      if (k === 'swing' || k === 'shoot') { play(S.weapon[weaponSfx() + '/Attack'] || S.weapon['barehands/Attack']); return; }
      if (k === 'shot2') { var a2 = S.weapon[weaponSfx() + '/Attack2']; if (a2) play(a2); return; }
      if (k === 'levelup' || k === 'ok') { var kk = k; clearTimeout(pend); pend = setTimeout(function () { var t = (g.chat[g.chat.length - 1] || {}).t || '';
          if (/轉職/.test(t)) play(S.game.JobChanged); else if (/任務完成/.test(t)) play(S.game.QuestClear); else if (kk === 'levelup') play(S.game.LevelUp); }, 30); return; }
      var m = MAP[k]; if (m && S[m[0]][m[1]]) { play(S[m[0]][m[1]]); return; }
      return sn.apply(this, arguments);
    };
    // 怪物被打、倒下（原著 Mob.img 的 Damage／Die）
    var km = g.killMob; g.killMob = function (m) { var D = m && MW.MOBS[m.type], e = D && S.mob[D.id]; if (e && e.Die) play(e.Die); return km.apply(this, arguments); };
    var hm = g.hitMobs; g.hitMobs = function (out, from) { var r = hm.apply(this, arguments); try { if (from === ((MW.NET && MW.NET.me) || 'me') && out && out.length) { var m = g.mobs[out[0][0]], D = m && MW.MOBS[m.type], e = D && S.mob[D.id];
        if (g.curSkill && skillSnd(g.curSkill, 'Hit')) { } else if (e && e.Damage) play(e.Damage); } } catch (x) { } return r; };
    // 別人的攻擊打中怪物：技能的 Hit 聲，沒有就是怪物的 Damage 聲
    MW.SND_HIT = function (m, sk) { try { var D = m && MW.MOBS[m.type], e = D && S.mob[D.id]; if (sk && skillSnd(sk, 'Hit')) return; if (e && e.Damage) play(e.Damage); } catch (x) { } };
    // 技能：施放聲
    var at = g.attack; g.attack = function (skill) { g.curSkill = skill || null; if (skill) skillSnd(skill, 'Use'); var r = at.apply(this, arguments); g.curSkill = null; return r; };
    var us = g.useSkill; g.useSkill = function (id) { var D = MW.SKILLS[id]; if (D && D.t !== 'attack') skillSnd(id, 'Use'); return us.apply(this, arguments); };
    // 倒下：墓碑聲
    var di = g.die; g.die = function () { play(S.game.Tombstone); return di.apply(this, arguments); };
    // 藥水：原著每種藥水自己的使用聲
    var U = MW.UI, ui = U.useItem; U.useItem = function (idx) { var it = g.me.inv.use[idx], n = it && itemNum(it.id); if (n && S.item[n]) play(S.item[n]); return ui.apply(this, arguments); };
    // 音效資料：進遊戲後背景下載
    var ld = setInterval(function () { if (!g.me || !g.mapId) return; clearInterval(ld); ['mw-ms-snd.js?v=30', 'mw-ms-snd2.js?v=30'].forEach(function (s) { var e = document.createElement('script'); e.src = s; document.head.appendChild(e); }); }, 500);
  }, 60);
})();
