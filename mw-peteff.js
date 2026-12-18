// ==========================================================================
// 原著寵物特效（Effect/PetEff.img，照 Voyage 用戶端 petEffect：0 升級、1 傳送、2 自己的瞬移）：
//   Teleport（Basic）：主人離太遠、寵物瞬間回到主人身邊時，跟著寵物播一次
//   warp（每隻寵物自己的）：主人抓繩子、寵物瞬間移到繩子上時，在寵物原本的位置播一次（面向照寵物）；寵物 120 毫秒後才出現
//   LevelUp（Basic）：寵物升級時跟著寵物播一次（mw-petcare.js）
//   別的玩家的寵物也看得到（廣播 'pe'）；圖在 mw-ms-peteff.js（有寵物時才下載）
// ==========================================================================
(function () {
  var MW = window.MW, D = null, ld = null, IMC = {}, FL = [];
  function load() { if (D || ld) return; ld = 1; var s = document.createElement('script'); s.src = 'mw-ms-peteff.js?v=2'; s.onload = function () { D = window.MW_PETEFF; }; document.head.appendChild(s); }
  function im(i) { var u = D.I[i], m = IMC[i]; if (!m) { m = IMC[i] = new Image(); m.src = u; } return m.complete && m.naturalWidth ? m : null; }
  function idOf(type) { return /^ms:/.test(type || '') ? String(type).slice(3) : null; }
  function frames(kind, type) { return !D ? null : kind === 2 ? D.W[idOf(type)] : kind === 0 ? D.L : D.T; }
  function push(kind, type, at, flip, who) { load(); var F = frames(kind, type); if (!F || !F.length) return; FL.push({ F: F, t0: performance.now(), at: at ? { x: at.x, y: at.y } : null, flip: flip, who: who }); }
  MW.PETEFF = { fire: function (kind, at) { var G = MW.G, p = G && G.me && G.me.pet; if (!p) return; push(kind, p.type, at, G.pet && G.pet.face > 0, null);
      if (MW.NET && MW.NET.send) try { MW.NET.send('pe', { m: G.mapId, k: kind, x: at ? Math.round(at.x) : null, y: at ? Math.round(at.y) : null, f: G.pet && G.pet.face > 0 ? 1 : 0 }); } catch (e) { } } };
  var h = setInterval(function () { var G = MW.G, N = MW.NET; if (!G || !G.me || !MW.MOBATK || !MW.MOBATK.fx || !N || !N.on) return; clearInterval(h); if (G.me.pet && idOf(G.me.pet.type)) load();
    N.on('pe', function (d, from) { var o = G.others && G.others[from]; if (!o || d.m !== G.mapId || !o.p) return; push(d.k, o.p[0], d.x != null ? { x: d.x, y: d.y } : null, !!d.f, from); });
    var f0 = MW.MOBATK.fx; MW.MOBATK.fx = function (c) { f0.apply(this, arguments); if (!D || !FL.length) return;
      FL = FL.filter(function (e) { var ms = performance.now() - e.t0, f = null; for (var i = 0; i < e.F.length; i++) { if (ms < e.F[i][3]) { f = e.F[i]; break; } ms -= e.F[i][3]; } if (!f) return false;
        var m = im(f[0]); if (!m) return true; var x, y; if (e.at) { x = e.at.x; y = e.at.y; } else if (e.who) { var o = G.others[e.who]; if (!o || o.px == null) return false; x = o.px; y = o.py; } else { x = G.pet.x; y = G.pet.y; }
        c.save(); c.translate(Math.round(x), Math.round(y)); if (e.flip) c.scale(-1, 1); c.drawImage(m, -f[1], -f[2]); c.restore(); return true; }); }; }, 200);
  setInterval(function () { var G = MW.G; if (G && G.me && G.me.pet && idOf(G.me.pet.type)) load(); else if (G && G.others && Object.keys(G.others).some(function (k) { var o = G.others[k]; return o.p && idOf(o.p[0]); })) load(); }, 3000);
})();
