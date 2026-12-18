// ==========================================================================
// 原著組隊 HP 清單（UIWindow.img/UserList/Party/PartyHP，「HP MARK」）：有隊伍時顯示，每個隊員（含自己）一列
//   照 Voyage 用戶端：9 片外框（右邊 144 固定）、寬＝最長名字＋100（至少 150）、每列 17、從 y 5 開始；
//   名字在 x 5（同地圖黑色、不在同地圖 #404040）；GaugeBar/bar 在 (寬-72, +3)，gauge 填滿 64 像素，graduation 在 (寬-75, 0)
//   預設在右下（原著 730,400），可以拖曳；組隊視窗的 HP MARK 按鈕開關（預設開）
// ==========================================================================
(function () {
  var MW = window.MW, A = {"nw":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAAHCAYAAADAp4fuAAAAL0lEQVR42mNkgIKOjo7dDMigo6Nj9////ztgGF0g9P///6FMSBrOwhhMDFgA8YIAD0UgDcWx81kAAAAASUVORK5CYII=",5,7,5,7],"n":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAHCAYAAADJTCeUAAAAHklEQVR42mPo6OjYzfD///8OJgYGhrNMDAwMDGgEAL5DBrC8CNYGAAAAAElFTkSuQmCC",0,7,1,7],"ne":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJAAAAAHCAYAAADnJcRDAAAAU0lEQVR42u3VMQ3AMAxE0UtVRsEQCMViQ7AxBUMxuVv3pEOX/yB8nXQtIqaARe4+JOk0s5sc2DDdfbSqumiBRV2SMrMftMCG97UYED5hQGBA+M8Dr9sOyQdaYbUAAAAASUVORK5CYII=",0,7,144,7],"w":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAABCAYAAAAW/mTzAAAAF0lEQVR42mPo6OjY/f///47///+HwjAAoj8Pz/VDOfoAAAAASUVORK5CYII=",5,0,5,1],"c":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP4//9/KAAJUQNTicR1fgAAAABJRU5ErkJggg==",0,0,1,1],"e":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJAAAAABCAYAAAAxfCdeAAAAGElEQVR42mP8//9/KMMoGAWkA+POzk5jAH9yBVW7aqcAAAAAAElFTkSuQmCC",0,0,144,1],"sw":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAAHCAYAAADAp4fuAAAALElEQVR42mPo6OjY/f///47///+HwjATAxZAnqAxigySZR3////vYESWgLEBBq4fQO4jAwYAAAAASUVORK5CYII=",5,0,5,7],"s":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAHCAYAAADJTCeUAAAAGklEQVR42mP4//9/KBMDAwMDFsKYqbOz0xgAdBMFYG42wJ0AAAAASUVORK5CYII=",0,0,1,7],"se":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJAAAAAHCAYAAADnJcRDAAAATUlEQVR42u3WsQ2AMAxE0QNlI8+QEdjlVripTYVESZQK6b/Kbq1f+OjuS8C6SlInd8AOAgIBgYDws//nGcZ7Ab5KUrbnSEJAWGZ7StIN2mYMwQ3LZd4AAAAASUVORK5CYII=",0,0,144,7],"bar":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAD8AAAAHCAYAAAC/dpUfAAAAQElEQVR42uXQUQEAIAjE0EkDKlhB+ifwKlCBCv5Z4tbgbQGcfS4w+JRq1TKE/wFhCgeYwDh7fJraM9QqwwGpVj3vXg7bQ6BHywAAAABJRU5ErkJggg==",-3,-3,63,7],"gauge":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAHCAYAAADJTCeUAAAAGklEQVR42mP4z8Dwn4mBgYGB6T0WgoGBgQEAf1IFx67WUp8AAAAASUVORK5CYII=",0,0,1,7],"graduation":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEUAAAANCAYAAAD/hqMoAAAAj0lEQVR42u2X2QnEMAxEnxY3kLSS5raEFJVaUkJcwuzHWjkcXIE0IDDYP36MLuPS1CKqaotTC6AMFgBr7jgAJIW1iZn5cS6eMg7EbrdRpL8czFQ6WiZpDVRDdmBr/z7TpAys9A1ccPkMCJJQntoTyltbdCilr8JRu08PpXqflvR6EHBOqTnRDiba3H263ecHlb+yhyVaS/kAAAAASUVORK5CYII=",0,0,69,13]};
  var on = true; try { on = localStorage.getItem('mw_partyhp') !== '0'; } catch (e) { }
  MW.PARTYHP = { on: function () { return on; }, toggle: function () { on = !on; try { localStorage.setItem('mw_partyhp', on ? '1' : '0'); } catch (e) { } } };
  var h = setInterval(function () { var G = MW.G, W = MW.V83WIN; if (!G || !G.me || !W || !W.api || !W.WM || !MW.QUEST || !MW.V83BAR) return; clearInterval(h); start(G, W); }, 100);
  function start(G, W) {
    var X = W.api, WM = W.WM, o = null;
    function mem() { var P = MW.QUEST.party; return P && P.mem ? P.mem : []; }
    function meId() { return (MW.NET && MW.NET.me) || 'me'; }
    function mk() { o = X.win('partyhp', null, 150, 20); o.btns = []; o.bg = null;
      o.defX = function () { return Math.max(0, MW.V83BAR.S.W - o.w); }; o.defY = function () { return Math.max(0, MW.V83BAR.S.H - 200); };
      o.body = function (c) { var L = mem(); if (!L.length) return; var w = 150; L.forEach(function (m) { w = Math.max(w, Math.ceil(X.tw(c, m[1] || '')) + 100); }); o.w = w; o.h = L.length * 17 + 10;
        var mid = w - 144 - 5, hh = o.h; function row(l, m, r, y, rh) { X.drawAt(c, A[l], 0, y, 5, rh); X.drawAt(c, A[m], 5, y, mid, rh); X.drawAt(c, A[r], w - 144, y, 144, rh); }
        row('nw', 'n', 'ne', 0, 7); row('w', 'c', 'e', 7, hh - 14); row('sw', 's', 'se', hh - 7, 7);
        L.forEach(function (m, i) { var y = 17 * i + 5, id = m[0], me = id === meId() || id === 'me', ot = !me && G.others[id], here = me || !!(ot && (ot.m == null || ot.m === G.mapId));
          X.text(c, m[1] || '', 5, y, { size: 12, color: here ? '#000' : '#404040' }); X.drawAt(c, A.bar, w - 72, y + 3);
          var fill = !here ? 0 : me ? Math.floor(G.me.hp * 64 / Math.max(1, G.hpMax())) : Math.floor(Math.floor((ot.hp || 0) * 100 / Math.max(1, ot.hm || 0)) * 64 / 100);
          if (fill > 0) X.drawAt(c, A.gauge, w - 72, y + 3, Math.min(64, fill), A.gauge[4]);
          X.drawAt(c, A.graduation, w - 75, y); }); };
      return o; }
    setInterval(function () { var want = on && mem().length > 0, i = o ? WM.list.indexOf(o) : -1;
      if (want && i < 0) { if (!o) mk(); X.place(o); WM.list.unshift(o); } else if (!want && i >= 0) WM.list.splice(i, 1); }, 300);
  }
})();
