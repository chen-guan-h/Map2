// ==========================================================================
// 第一次同行第 5 關：超級綠水靈（原著 Mob.wz 9300003）
//   原著：HP 8000；HP 50% 以下每 50 秒叫出 3 隻綠水靈（MobSkill 200 等級 2，最多同時 15 隻）；倒下時分裂成 11 隻綠水靈（revive）
//   使用者要求：照隊伍總人數（含電腦隊員）加強，最高 10 倍——4 人（原著隊伍人數）以下 1 倍，12 人 10 倍，中間照比例：
//     倍率＝1＋(人數－4)×9/8；HP×倍率、每次叫出的數量×倍率、最多同時的數量×倍率、叫的間隔÷倍率（叫的次數變多）
// ==========================================================================
(function () {
  var MW = window.MW, SLIME = 210100;
  function mult() { var p = MW.QUEST && MW.QUEST.party, n = p && p.mem ? p.mem.length : 1; return n <= 4 ? 1 : Math.min(10, 1 + (n - 4) * 9 / 8); }
  MW.KPQKING = { mult: mult };
  var hook = setInterval(function () {
    var G = MW.G; if (!G || !G.spawnMob || !G.killMob || !MW.MOBSK || !MW.MOBSK.data || !MW.MOBS.pqKing) return; clearInterval(hook);
    function setSkill(k) { MW.MOBSK.data['9300003'] = [{ s: 200, l: 2, interval: Math.round(50 / k), hp: 50, limit: Math.round(15 * k), summ: Array.apply(null, Array(Math.max(3, Math.round(3 * k)))).map(function () { return SLIME; }) }]; }
    setSkill(1);
    var sp0 = G.spawnMob; G.spawnMob = function (type) { var m = sp0.apply(this, arguments); if (m && type === 'pqKing') { var k = mult(); m.hp = m.hpMax = Math.round(MW.MOBS.pqKing.hp * k); m.kMult = k; setSkill(k); if (k > 1) G.sys('超級綠水靈感受到 ' + ((MW.QUEST.party || {}).mem || []).length + ' 人的氣息，變得更強了（' + k.toFixed(1) + ' 倍）！'); } return m; };
    var km0 = G.killMob; G.killMob = function (m) { var r = km0.apply(this, arguments); if (m && m.type === 'pqKing' && G.auth) { var x = m.x, y = m.y;   // 原著 revive：倒下時分裂成 11 隻綠水靈
        for (var i = 0; i < 11; i++) { var o = null; try { o = G.spawnMob('m' + SLIME, x + (i - 5) * 18, y - 5); } catch (e) { } if (o) o.calledBy = m.id; } }
      return r; };
  }, 200);
})();
