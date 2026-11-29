// ==========================================================================
// 原著視窗介面（素材：mw-ms-ui2.js，來源 GM-HandToolV3 的 CharaSim／MapRender 資源）
//   視窗框、關閉鈕、按鈕、分頁、道具格、物品說明框、捲軸、聊天框、等級數字、能力值＋鈕、小地圖外框
//   原著視窗底圖印有英文標題與固定格子（ITEM INVENTORY 等），所以用沒有標題字的原著框當所有視窗的外框
// ==========================================================================
(function () {
  var MW = window.MW, A = window.MW_UI2; if (!A) return;
  // 聊天紀錄底圖：原著上／中／下三段接成一張
  function chatBg() { return new Promise(function (r) { var T = new Image(), C = new Image(), B = new Image(), n = 0; function ok() { if (++n < 3) return; var c = document.createElement('canvas'); c.width = T.width; c.height = T.height + 1 + B.height; var x = c.getContext('2d'); x.drawImage(T, 0, 0); x.drawImage(C, 0, T.height); x.drawImage(B, 0, T.height + 1); r([c.toDataURL(), T.height, B.height]); }
    T.onload = C.onload = B.onload = ok; T.src = A.chat_top; C.src = A.chat_center; B.src = A.chat_bottom; }); }
  chatBg().then(function (cb) {
    var u = function (k) { return 'url(' + A[k] + ')'; };
    var css =
      // 視窗外框（原著 9 宮格，半透明深紫底）
      '.win{background:rgba(28,14,44,.72) padding-box !important;border:solid transparent !important;border-width:26px 8px 10px !important;border-image:' + u('frame') + ' 26 8 10 fill / 26px 8px 10px stretch !important;border-radius:0 !important;box-shadow:0 4px 14px #0008 !important;image-rendering:pixelated}' +
      '.win h3{position:absolute;left:0;right:0;top:-26px;height:22px;padding:0 4px !important;background:none !important;border-radius:0 !important;font-size:13px !important;color:#ffe14a;text-shadow:0 1px 0 #000,1px 0 0 #000,-1px 0 0 #000,0 -1px 0 #000;justify-content:center !important}' +
      '.win h3 button{position:absolute;right:-2px;top:2px;width:26px !important;height:26px !important;border:none !important;border-radius:0 !important;color:transparent !important;font-size:0;background:' + u('close_normal') + ' center/19px 19px no-repeat !important;image-rendering:pixelated}' +
      '.win h3 button:hover{background-image:' + u('close_mouseOver') + ' !important}.win h3 button:active{background-image:' + u('close_pressed') + ' !important}' +
      '.wb{padding:6px 6px !important}' +
      // 按鈕（原著綠色按鈕；中間的英文字已去掉，文字改用遊戲的中文）
      '.win .btn,#ui .near .btn,.chatin .btn,.rotate .btn{background:none !important;border:solid transparent !important;border-width:0 8px !important;border-image:' + u('btn_normal') + ' 0 8 fill / 0 8px stretch !important;border-radius:0 !important;color:#fff !important;font-weight:700;padding:5px 4px !important;text-shadow:0 1px 0 #3d5a00,1px 0 0 #3d5a00,-1px 0 0 #3d5a00,0 -1px 0 #3d5a00;image-rendering:pixelated}' +
      '.win .btn:hover,#ui .near .btn:hover{border-image-source:' + u('btn_mouseOver') + ' !important}.win .btn:active,#ui .near .btn:active{border-image-source:' + u('btn_pressed') + ' !important}.win .btn:disabled{border-image-source:' + u('btn_disabled') + ' !important;color:#ddd !important}' +
      '.win .btn.r{filter:hue-rotate(-75deg) saturate(1.3)}' +
      // 分頁（原著背包分頁：選中橘色、沒選灰色）
      '.tabs button{background:none !important;border:solid transparent !important;border-width:0 4px !important;border-image:' + u('tab_off') + ' 0 4 fill / 0 4px stretch !important;border-radius:0 !important;color:#fff !important;text-shadow:0 1px 0 #555,1px 0 0 #555,-1px 0 0 #555,0 -1px 0 #555;image-rendering:pixelated}' +
      '.tabs button.on{border-image-source:' + u('tab_on') + ' !important;color:#fff !important;text-shadow:0 1px 0 #a24a00,1px 0 0 #a24a00,-1px 0 0 #a24a00,0 -1px 0 #a24a00}' +
      // 道具格（原著背包格子）
      '.grid .cell{background:' + u('cell') + ' 0 0/100% 100% no-repeat !important;border:none !important;border-radius:0 !important;image-rendering:pixelated}.grid .cell img{image-rendering:pixelated}.grid .cell em{color:#fff}' +
      // 物品說明框（原著提示框）
      '.det{background:none !important;border:solid transparent !important;border-width:13px !important;border-image:' + u('tip') + ' 13 fill / 13px stretch !important;border-radius:0 !important;padding:0 !important;margin-top:6px}' +
      // 捲軸（原著 VScr9）
      '.wb::-webkit-scrollbar{width:11px}.wb::-webkit-scrollbar-track{background:' + u('scr_enabled_base') + ' 0 0/11px 12px repeat-y}' +
      '.wb::-webkit-scrollbar-thumb{background:' + u('scr_enabled_thumb0') + ' 0 0/100% 100% no-repeat;min-height:26px}.wb::-webkit-scrollbar-thumb:active{background-image:' + u('scr_enabled_thumb1') + '}' +
      '.wb::-webkit-scrollbar-button:single-button{display:block;height:12px;width:11px}.wb::-webkit-scrollbar-button:single-button:vertical:decrement{background:' + u('scr_enabled_prev0') + ' 0 0/11px 12px no-repeat}.wb::-webkit-scrollbar-button:single-button:vertical:increment{background:' + u('scr_enabled_next0') + ' 0 0/11px 12px no-repeat}' +
      // 聊天輸入列、聊天紀錄（原著聊天框）
      '.chatin{background:' + u('chat_in') + ' 0 0/100% 100% no-repeat;padding:3px 4px;box-sizing:border-box;align-items:center}.chatin input{border-radius:0 !important;border:1px solid #6b5a8a !important;padding:3px 6px !important}' +
      '.chat:not(:empty){border:solid transparent;border-width:' + cb[1] + 'px 0 ' + cb[2] + 'px;border-image:url(' + cb[0] + ') ' + cb[1] + ' 0 ' + cb[2] + ' fill / ' + cb[1] + 'px 0 ' + cb[2] + 'px stretch;padding:0 8px;margin-bottom:-' + cb[1] + 'px}' +
      // 頭頂等級：原著等級數字
      '.hud .lv.msl{display:flex;align-items:flex-end;gap:0;font-size:0;text-shadow:none}.hud .lv.msl img{image-rendering:pixelated;height:15px;margin-right:-1px;filter:drop-shadow(1px 0 0 #000) drop-shadow(-1px 0 0 #000) drop-shadow(0 1px 0 #000) drop-shadow(0 -1px 0 #000)}.hud .lv.msl img.t{height:15px;margin-right:2px}' +
      // 能力值「＋」鈕
      '.win .btn.msup{border:none !important;border-image:none !important;background:' + u('up_normal') + ' center/18px 18px no-repeat !important;width:26px;height:26px;padding:0 !important;color:transparent !important;font-size:0;text-shadow:none;image-rendering:pixelated}.win .btn.msup:active{background-image:' + u('up_pressed') + ' !important}';
    // 原著固定大小視窗（背包、裝備、能力值）
    css += '.win.mswin{background:none !important;border:none !important;border-image:none !important;box-shadow:none !important;display:block;max-height:none;transform-origin:50% 50%}' +
      '.mswin .msbg{position:relative;float:left;background-repeat:no-repeat;image-rendering:pixelated;filter:drop-shadow(0 4px 10px #0009)}.mswin .msbg>*{position:absolute}' +
      '.mswin .msx{width:13px;height:13px;padding:0;border:none;background:' + u('close_normal') + ' 0 0/13px 13px no-repeat;cursor:pointer}.mswin .msx:active{background-image:' + u('close_pressed') + '}' +
      '.mswin .mst{cursor:pointer;image-rendering:pixelated}.mswin .mscell{cursor:pointer}.mswin .mscell .ic{position:absolute;left:0;top:0;width:32px;height:32px;image-rendering:pixelated}.mswin .mscell .shd{position:absolute;left:3px;top:26px;opacity:.8}' +
      '.mswin .mscell em{position:absolute;left:1px;bottom:-2px;font:bold 10px sans-serif;font-style:normal;color:#fff;text-shadow:1px 0 #000,-1px 0 #000,0 1px #000,0 -1px #000}.mswin .mscell.sel{outline:1px solid #f90;outline-offset:-1px}' +
      '.mswin .msv{font:11px "Noto Sans TC",sans-serif;color:#555;line-height:13px;white-space:nowrap;overflow:hidden}.mswin .msv.ap{text-align:right;color:#222;font-weight:700}' +
      '.mswin .msnum{font:11px "Noto Sans TC",sans-serif;color:#222;text-align:right;line-height:13px}' +
      '.mswin .msvs{width:11px;height:12px;padding:0;border:none;cursor:pointer}.mswin .msvs.up{background:' + u('vs_enabled_prev0') + '}.mswin .msvs.dn{background:' + u('vs_enabled_next0') + '}' +
      '.mswin .msvt{background:' + u('vs_enabled_base') + ' 0 0/11px 12px repeat-y}.mswin .msvt i{position:absolute;left:0;width:11px;height:26px;background:' + u('vs_enabled_thumb0') + '}' +
      '.mswin .msdet{width:68px;height:16px;padding:0;border:none;background:' + u('detail_normal') + ';cursor:pointer}.mswin .msdet:active{background-image:' + u('detail_pressed') + '}' +
      '.mswin .msside{float:left;width:176px;margin:30px 0 0 6px !important;font-size:12px;line-height:1.5;color:#fff;max-height:300px;overflow:auto}.mswin .msside .btn{font-size:11px}' +
      '.mswin .msauto{width:68px;height:34px;padding:0;border:none;background:' + u('auto_normal') + ' 0 0 no-repeat;cursor:pointer}.mswin .msauto:active{background-image:' + u('auto_pressed') + '}' +
      '.mswin .msup{background:' + u('up_normal') + ' 0 0/12px 12px no-repeat !important}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  });
  // 等級：原著數字圖（2 倍高）；能力值＋鈕換成原著圖
  var lastLv = '';
  setInterval(function () {
    var el = document.getElementById('hlv'), me = MW.G && MW.G.me; if (el && me) {
      var L2 = document.getElementById('hlv2'); if (!L2) { L2 = document.createElement('div'); L2.id = 'hlv2'; L2.className = 'lv msl'; el.parentNode.insertBefore(L2, el); el.style.display = 'none'; }
      var t = String(me.lv); if (L2.getAttribute('data-ms') !== t) { L2.setAttribute('data-ms', t); L2.innerHTML = '<img class="t" src="' + A.lv_tag + '">' + t.split('').map(function (d) { return '<img src="' + A.lv[+d] + '">'; }).join(''); }
    }
    var bs = document.querySelectorAll('.win .btn[data-a="ap"]:not(.msup)'); for (var i = 0; i < bs.length; i++) bs[i].classList.add('msup');
  }, 200);
  // 原本的等級文字（Lv.xx）藏起來，改顯示旁邊的原著數字
  MW.UI2 = A;
})();
