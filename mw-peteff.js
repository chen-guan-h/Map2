// ==========================================================================
// 原著寵物特效（Effect/PetEff.img，照 Voyage 用戶端 petEffect）：
//   Teleport（Basic）：主人離太遠、寵物瞬間回到主人身邊時，跟著寵物播一次
//   warp（每隻寵物自己的）：主人抓繩子、寵物瞬間移到繩子上時，在寵物原本的位置播一次（面向照寵物）；寵物 120 毫秒後才出現
//   圖在 mw-ms-peteff.js（有寵物時才下載）
// ==========================================================================
(function () {
  var MW = window.MW, D = null, ld = null, IMC = {}, FL = [];
  function load() { if (D || ld) return; ld = 1; var s = document.createElement('script'); s.src = 'mw-ms-peteff.js?v=1'; s.onload = function () { D = window.MW_PETEFF; }; document.head.appendChild(s); }
  function im(i) { var u = D.I[i], m = IMC[i]; if (!m) { m = IMC[i] = new Image(); m.src = u; } return m.complete && m.naturalWidth ? m : null; }
  function pid() { var G = MW.G, p = G && G.me && G.me.pet; return p && /^ms:/.test(p.type || '') ? String(p.type).slice(3) : null; }
  MW.PETEFF = { fire: function (kind, at) { var G = MW.G; load(); if (!D) return; var F = kind === 2 ? D.W[pid()] : D.T; if (!F || !F.length) return;
      FL.push({ F: F, t0: performance.now(), at: at ? { x: at.x, y: at.y } : null, flip: G.pet && G.pet.face > 0 }); } };
  var h = setInterval(function () { var G = MW.G; if (!G || !G.me || !MW.MOBATK || !MW.MOBATK.fx) return; clearInterval(h); if (pid()) load();
    var f0 = MW.MOBATK.fx; MW.MOBATK.fx = function (c) { f0.apply(this, arguments); if (!D || !FL.length) return;
      FL = FL.filter(function (e) { var ms = performance.now() - e.t0, f = null; for (var i = 0; i < e.F.length; i++) { if (ms < e.F[i][3]) { f = e.F[i]; break; } ms -= e.F[i][3]; } if (!f) return false;
        var m = im(f[0]); if (!m) return true; var x = e.at ? e.at.x : G.pet.x, y = e.at ? e.at.y : G.pet.y; c.save(); c.translate(Math.round(x), Math.round(y)); if (e.flip) c.scale(-1, 1); c.drawImage(m, -f[1], -f[2]); c.restore(); return true; }); }; }, 200);
  setInterval(function () { if (pid()) load(); }, 3000);
})();
