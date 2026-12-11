// ==========================================================================
// 背景預先下載：在登入、選角畫面就先在背景下載進遊戲要用的資料，進遊戲後不用再等
//   1. 同一個資料檔只下載、執行一次：之後別的模組再要同一個檔，直接等第一次的結果（不重複下載）
//   2. 登入畫面：所有角色共用的資料（技能音效、武器殘影、道具地上圖、新手教學、升級／轉職特效）
//   3. 選角畫面：選到的角色要用的資料（所在地圖與地圖上的怪物、NPC、背景音樂、職業技能特效）
//   一次只下載一個檔，避免搶走畫面需要的網路
// ==========================================================================
(function () {
  var MW = window.MW = window.MW || {};
  // ---------- 1. 同一個檔只下載一次 ----------
  var REG = {}, head = document.head, app = head.appendChild;
  function key(src) { var m = /([^\/?#]+\.js)(?:[?#]|$)/.exec(src || ''); return m ? m[1] : null; }
  head.appendChild = function (el) {
    if (!el || el.tagName !== 'SCRIPT' || !el.src) return app.apply(this, arguments);
    var k = key(el.src); if (!k) return app.apply(this, arguments);
    var R = REG[k];
    if (R) {   // 已經在下載或下載好了：不再下載，等第一次的結果
      if (R.st) setTimeout(function () { var f = R.st === 1 ? el.onload : el.onerror; if (f) f.call(el, { type: R.st === 1 ? 'load' : 'error' }); }, 0);
      else R.wait.push(el);
      return el;
    }
    R = REG[k] = { st: 0, wait: [] };
    function fin(ok) { R.st = ok ? 1 : 2; R.wait.splice(0).forEach(function (w) { var f = ok ? w.onload : w.onerror; if (f) try { f.call(w, { type: ok ? 'load' : 'error' }); } catch (e) { console.error(e); } });
      if (!ok) setTimeout(function () { if (REG[k] === R) delete REG[k]; }, 0); }   // 失敗的之後可以再試
    el.addEventListener('load', function () { fin(true); }); el.addEventListener('error', function () { fin(false); });
    return app.apply(this, arguments);
  };
  // ---------- 下載佇列（一次一個） ----------
  var Q = [], busy = false, seen = {};
  function want(src) { var k = key(src); if (!k || seen[k] || REG[k]) return; seen[k] = 1; Q.push(function (done) { var s = document.createElement('script'); s.src = src; s.onload = s.onerror = done; head.appendChild(s); }); next(); }
  function task(fn) { Q.push(fn); next(); }
  function next() { if (busy || !Q.length) return; busy = true; var f = Q.shift(), ended = false; function done() { if (ended) return; ended = true; busy = false; setTimeout(next, 30); }
    try { f(done); } catch (e) { done(); } setTimeout(done, 60000); }
  var P = MW.PRELOAD = { want: want, task: task, reg: REG };
  // 還有幾個檔沒下載完（排隊中＋正在下載＋其他模組正在下載的）：進遊戲前的下載畫面用
  P.left = function () { var n = Q.length + (busy ? 1 : 0); Object.keys(REG).forEach(function (k) { if (!REG[k].st) n++; }); return n; };
  // ---------- 2. 登入畫面：共用資料（版本號要跟各模組自己下載時一樣） ----------
  P.common = function () {
    ['mw-ms-snd2.js?v=30', 'mw-ms-fx2.js', 'mw-ms-iconraw.js?v=55', 'mw-ms-aft.js?v=53', 'mw-tuto.js?v=31'].forEach(want);
  };
  // ---------- 3. 選角畫面：這個角色要用的資料 ----------
  var bgmDone = {};
  P.forChar = function (me) {
    if (!me) return;
    var J = MW.JOBS || {}, ids = [J[me.j2] && J[me.j2].id, J[me.job] && J[me.job].id];
    ids.forEach(function (id) { if (id != null && MW.J2 && MW.J2.bun && MW.J2.load) { var b = MW.J2.bun(id); if (b) task(function (done) { MW.J2.load(b, done); }); } });
    var m = me.map || '10000', M = MW.MAPS && MW.MAPS[m];
    if (M && M.ms && MW.MSMAP && MW.MSMAP.load) task(function (done) { MW.MSMAP.load(M.ms).then(done, done); });
    var bg = MW.bgmOf ? MW.bgmOf(m) : null;
    if (bg && !bgmDone[bg] && window.fetch) { bgmDone[bg] = 1; task(function (done) { fetch(bg).then(function (r) { return r.blob(); }).then(function () { done(); }, done); }); }
  };
})();
