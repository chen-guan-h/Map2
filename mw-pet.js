// ==========================================================================
// 原著寵物（Item.wz/Pet，54 隻）：名稱（台版慣用譯名）、圖示、建角後送一隻自選寵物（不會到期）
//   動畫：mw-ms-cp.js（12 隻）＋ mw-ms-cp2.js（42 隻，build_pets.py 產生）；名稱、圖示：mw-pet-data.js
//   沒有選過寵物的角色（新角色、舊的自創寵物）進遊戲時跳出選擇視窗
// ==========================================================================
(function () {
  var MW = window.MW, P = window.MW_PET_DATA; if (!P) return;
  var IDS = Object.keys(P).sort(function (a, b) { return a - b; });
  var DW = 529, FONT = '"PMingLiU","MingLiU","Noto Sans TC","Microsoft JhengHei",Arial,sans-serif';
  function u(a) { return a ? 'url(' + a[0] + ')' : 'none'; }
  // 名稱同號的加上（二）（三）
  var NM = {}, seen = {};
  IDS.forEach(function (id) { var n = P[id][0]; seen[n] = (seen[n] || 0) + 1; NM[id] = seen[n] > 1 ? n + '（' + '一二三四五'[seen[n] - 1] + '）' : n; });
  MW.PETNAME = function (id) { return NM[id] || ''; };
  // 寵物索引：新的 42 隻在 cp2，全部改成中文名
  var hook = setInterval(function () { var C = MW.CASH; if (!C || !C.load) return; clearInterval(hook);
    C.load().then(function () { if (!C.idx) return; IDS.forEach(function (id) { var x = C.idx[id]; if (x) x[1] = NM[id]; else C.idx[id] = ['pet', NM[id], 'c', 'cp2']; }); }); }, 50);
  // ---------- 選寵物視窗（原著 UtilDlgEx 外框） ----------
  var css = document.createElement('style');
  css.textContent = '#petpick{position:fixed;left:0;top:0;width:' + DW + 'px;z-index:70;color:#000;font:12px/18px ' + FONT + ';transform-origin:0 0;user-select:none;-webkit-user-select:none;touch-action:none}' +
    '#petpick .pp-t,#petpick .pp-m,#petpick .pp-s{position:absolute;left:0;width:' + DW + 'px}' +
    '#petpick canvas.pv{position:absolute;left:10px;top:40px;image-rendering:pixelated}' +
    '#petpick .pp-n{position:absolute;left:20px;width:121px;height:23px;color:#fff;text-align:center;line-height:23px;white-space:nowrap;overflow:hidden}' +
    '#petpick .pp-h{position:absolute;left:165px;top:30px;width:330px}' +
    '#petpick .pp-g{position:absolute;left:157px;top:52px;width:341px;display:grid;grid-template-columns:repeat(9,36px);gap:2px;padding:4px 8px;box-sizing:border-box}' +
    '#petpick .pp-g div{width:34px;height:34px;display:flex;align-items:flex-end;justify-content:center;cursor:pointer;border:1px solid transparent;box-sizing:border-box}' +
    '#petpick .pp-g div.on{border-color:#ff9900;background:rgba(255,200,0,.25)}' +
    '#petpick .pp-g img{image-rendering:pixelated;max-width:32px;max-height:32px}' +
    '#petpick button{position:absolute;border:0;padding:0;margin:0;font-size:0;background-color:transparent;background-repeat:no-repeat;cursor:pointer}';
  document.head.appendChild(css);
  var box = null, sel = null, raf = 0;
  function scaleK() { var R = MW.R, B = MW.V83BAR && MW.V83BAR.S; return R && B && B.U ? R.scale * B.U / R.dpr : 1; }
  function open(done) {
    var UA = window.MW_UI5, G = MW.G; if (box) return; sel = IDS[0];
    var rows = Math.ceil(IDS.length / 9), bodyH = Math.max(120, rows * 36 + 40), h = bodyH + 86;
    box = document.createElement('div'); box.id = 'petpick'; box.style.height = h + 'px';
    box.innerHTML = '<div class="pp-t"></div><div class="pp-m"></div><div class="pp-s"></div><canvas class="pv" width="140" height="130"></canvas><div class="pp-n"></div>' +
      '<div class="pp-h">送你一隻寵物（不會到期）：請選一隻</div><div class="pp-g">' + IDS.map(function (id) { return '<div data-id="' + id + '" title="' + NM[id] + '">' + (P[id][1] ? '<img src="' + P[id][1] + '">' : '') + '</div>'; }).join('') + '</div><button class="ok"></button>';
    if (UA) { box.querySelector('.pp-t').style.cssText = 'top:0;height:28px;background:' + u(UA.dlg.t); box.querySelector('.pp-m').style.cssText = 'top:28px;height:' + bodyH + 'px;background:' + u(UA.dlg.c) + ' repeat-y';
      box.querySelector('.pp-s').style.cssText = 'top:' + (h - 58) + 'px;height:58px;background:' + u(UA.dlg.s);
      var B = UA.dbt.BtOK, ok = box.querySelector('.ok'); ok.style.cssText = 'left:' + (DW - 54) + 'px;top:' + (h - 26) + 'px;width:' + B.normal[3] + 'px;height:' + B.normal[4] + 'px;background-image:' + u(B.normal);
      ok.onpointerenter = function () { ok.style.backgroundImage = u(B.mouseOver || B.normal); }; ok.onpointerleave = function () { ok.style.backgroundImage = u(B.normal); };
      var nm = box.querySelector('.pp-n'); nm.style.top = '178px'; nm.style.background = u(UA.dlg.bar) + ' no-repeat 0 3px'; }
    else box.style.background = '#fff';
    document.body.appendChild(box);
    function pick(id) { sel = id; [].forEach.call(box.querySelectorAll('.pp-g div'), function (d) { d.classList.toggle('on', d.getAttribute('data-id') === id); }); box.querySelector('.pp-n').textContent = NM[id]; if (MW.CASH) MW.CASH.need(id); }
    pick(sel);
    box.querySelector('.pp-g').onclick = function (e) { var d = e.target.closest('[data-id]'); if (d) { G.snd && G.snd('click'); pick(d.getAttribute('data-id')); } };
    box.querySelector('.ok').onclick = function () { G.snd && G.snd('click'); close(); done(sel); };
    var place = function () { if (!box) return; var k = scaleK(), vw = window.innerWidth, vh = window.innerHeight; box.style.transform = 'scale(' + k + ')';
      box.style.left = Math.round(Math.max(0, (vw - DW * k) / 2)) + 'px'; box.style.top = Math.round(Math.max(0, (vh - h * k) / 2)) + 'px'; };
    place(); window.addEventListener('resize', place);
    var cv = box.querySelector('canvas.pv'), t0 = performance.now();
    (function loop() { if (!box) return; var c = cv.getContext('2d'), t = (performance.now() - t0) / 1000; c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
      try { if (MW.CASH) MW.CASH.drawPet(c, 'ms:' + sel, 70, 110, Math.floor(t / 3) % 2 ? 1 : -1, Math.floor(t / 1.5) % 2 ? 'move' : 'stand', t); } catch (e) { }
      raf = requestAnimationFrame(loop); })();
  }
  function close() { if (box) { box.remove(); box = null; } cancelAnimationFrame(raf); }
  MW.PETPICK = { open: open, close: close };
  // 進遊戲後：還沒有原著禮物寵物 → 選一隻
  setInterval(function () { var G = MW.G; if (!G || !G.me || !G.map || box || document.getElementById('login')) return; var me = G.me;
    if (me.pet && me.pet.gift) return;
    open(function (id) { var old = me.pet || (G.petDefault ? G.petDefault() : {}); me.pet = old; old.type = 'ms:' + id; old.name = NM[id]; old.gift = 1; old.chosen = 1; old.loot = 1; delete old.orig;
      if (G.petPlace) G.petPlace(); G.sys('得到了寵物「' + NM[id] + '」', 'exp'); G.save(); }); }, 700);
})();
