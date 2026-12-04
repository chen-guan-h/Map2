// ==========================================================================
// 維多利亞島 NPC 對話、傳送點腳本、商店（照原著 Cosmic 腳本與 HeavenMS shops；對話翻成中文）
//   一轉、二轉：各職業轉職教官 → 轉職教官（助手）→ 隱藏地圖收集 30 顆黑暗珠子 → 英雄的證明 → 選擇職業
//   海盜二轉：凱琳的任務 2191／2192 → 海盜試煉場收集 15 個結晶
// ==========================================================================
(function () {
  var MW = window.MW;
  function G() { return MW.G; }
  function J(k) { return (MW.JOBS[k] || {}).n || k; }
  function jn(b) { return MW.J2 && MW.J2.list && MW.J2.list[b] ? MW.J2.list[b][1] : J(b); }
  var SP1 = '你已經變強很多了。而且你的每個道具欄都多了一排格子，自己去看看吧。我剛剛也給了你一點#bSP#k。打開畫面左下角的#b技能#k選單，就能用 SP 學技能。不過要提醒你：技能不能一次全部提升，有些技能要先學會其他技能才能學。';
  var SP2B = '我剛剛給了你一本書，上面列出了你身為#b{j}#k可以學的技能。另外你的其他道具欄也多了一排。最大 HP 和 MP 也提高了，自己去看看吧。';
  var SP2C = '我也給了你一點#bSP#k。打開左下角的#b技能選單#k，就能提升新學到的二轉技能。不過要提醒你：技能不能一次全部提升，有些技能要先學會其他技能才能學。這點要記住。';
  var JOIN = '好，從現在起你就是我們的一份子了！一開始會過著流浪的日子……不過耐心點，很快你就能過上好日子。好，雖然不多，我把我的一些能力分給你……哈啊啊啊！！！';
  // ---------- 各職業轉職教官 ----------
  var T = {
    sword: { npc: 1022000, lv: 10, f: [100003, 100004, 100005], letter: 4031008, helper: 1072000, hmap: 102020300, br: ['fighter', 'page', 'spearman'],
      in1: '你想成為#r劍士#k嗎？要達到一些條件才行。#b至少要 10 等，而且 {st}#k。我看看……',
      ok1: function (c) { return c.nextPrev('這是很重要、也是最後的選擇。一旦決定就不能回頭。'); },
      j1: '從現在起，你就走上劍士之路了。這不是一份輕鬆的職業，但只要你有紀律、對自己的身體和技巧有信心，就能克服路上的任何困難。去吧，年輕的劍士！',
      end1: ['提醒你一件事。一旦選擇了，就不能改變心意選擇另一條路。去吧，以身為驕傲的劍士活下去。'],
      back: '喔……你平安回來了！我就知道你能輕鬆過關。我承認，你是個強悍又可怕的劍士！好，我會讓你變成比現在更強的劍士。不過在那之前，你必須從三條路中選一條。這不容易，有任何問題儘管問。',
      ex: ['精通#r劍或斧#k的劍士。\\r\\n\\r\\n#r狂戰士#k會學到#b憤怒之火#k，可以提升隊伍的物理攻擊 10。二轉時這非常受歡迎，因為它不用消耗道具（只會降低 10 點物理防禦，對受到的傷害影響不大），而且能讓每個隊員（魔法師除外）的傷害增加好幾百。其他職業也能提升自己的物理攻擊，不過要用道具。#r狂戰士#k還會學到#b傷害反擊#k，減少 40% 的碰撞傷害並反彈給怪物。這也是#r狂戰士#k被認為適合單練的主要原因，因為能大幅減少藥水的花費。',
        '精通#r劍或鈍器#k的劍士。\\r\\n\\r\\n#r見習騎士#k會學到#b壓制術#k，能降低敵人 20 點物理防禦和物理攻擊，主要用來減少你受到的傷害。見習騎士也會學到#b傷害反擊#k，減少 40% 的碰撞傷害並反彈給怪物。這是#b見習騎士／騎士#k被認為適合單練的主要原因之一，因為能大幅減少藥水的花費。當然，常常把怪物擊退和#b寒冰屬性#k也很有幫助。',
        '精通#r槍或矛#k的劍士。\\r\\n\\r\\n#r槍騎兵#k會學到#b神聖之火#k，練滿時能讓自己和隊伍的最大 HP／MP 提升 60%。這個技能特別能幫助隊伍裡的盜賊、弓箭手和魔法師，讓他們能承受更多敵人或組隊任務頭目的攻擊。他們還會學到#b鋼鐵意志#k，300 秒內物理防禦和魔法防禦 +20。它基本上像是削弱版的天使祝福，持續時間多 100 秒，但沒有命中和迴避加成。就算練滿，也遠遠比不上傷害反擊，這也是槍騎兵／黑騎士不被認為是單練職業的原因。'],
      jd: ['好，你現在成為#b狂戰士#k了。狂戰士追求成為強者中的強者，永不停止戰鬥。永遠不要失去戰鬥的意志，一直向前邁進。我會幫你變得比現在更強。',
        '好，你現在成為#b見習騎士#k了！見習騎士擁有高智慧和勇氣，希望你在旅途中好好發揮，走在正確的道路上。我會幫你變得比現在強很多。',
        '好，你現在成為#b槍騎兵#k了。槍騎兵用黑暗的力量消滅敵人，總是在陰影中……請相信自己和自己驚人的力量，繼續你的旅程。我會幫你變得比現在強很多。'],
      last: '{j}必須強大。但要記住，不能濫用那股力量欺負弱者。請用正確的方式使用你巨大的力量，因為……要正確使用力量，比單純變強難多了。等你更進一步以後再來找我。我會等你。' },
    arcane: { npc: 1032001, lv: 8, f: [100006, 100007, 100008], letter: 4031009, helper: 1072001, hmap: 101020000, br: ['fp', 'il', 'cleric'],
      in1: '想成為#r魔法師#k嗎？要達到一些標準才行，因為我們不能隨便接受任何人……#b等級至少要 8 等#k，而且最重要的是 {st}。我看看。',
      ok1: function (c) { return c.yesNo('喔……！你看起來絕對可以成為我們的一份子……只需要一點點邪惡的心思，然後……對……所以，你覺得怎麼樣？要成為魔法師嗎？'); },
      j1: JOIN,
      end1: ['但要記住，技能不是全部。身為魔法師，你的能力值也要能支撐你的技能。魔法師以 INT 為主要能力，LUK 為次要能力。如果不知道怎麼分配能力值，就用#b自動分配#k吧。',
        '還有一件事要提醒你。從現在起，如果你在戰鬥中倒下，就會損失一部分的總經驗值。你的 HP 比大部分的人少，要特別注意這一點。',
        '我能教你的就這些了。祝你旅途順利，年輕的魔法師。'],
      back: '看來你做得很好。我允許你踏出漫長旅途的下一步。',
      ex: ['精通#r火、毒屬性魔法#k的魔法師。\\r\\n\\r\\n#b巫師#k是造成魔法屬性傷害的主動型職業。這些能力讓他們對屬性相剋的敵人佔有很大的優勢。靠著#r精神力#k和#r緩速術#k技能，#b巫師#k可以提升魔法攻擊、降低對手的移動能力。#b火毒巫師#k擁有強大的火焰箭和毒攻擊。',
        '精通#r冰、雷屬性魔法#k的魔法師。\\r\\n\\r\\n#b巫師#k是造成魔法屬性傷害的主動型職業。這些能力讓他們對屬性相剋的敵人佔有很大的優勢。靠著#r精神力#k和#r緩速術#k技能，#b巫師#k可以提升魔法攻擊、降低對手的移動能力。#b冰雷巫師#k擁有冰凍攻擊和雷擊攻擊。',
        '精通#r神聖魔法#k的魔法師。\\r\\n\\r\\n#b僧侶#k是強大的輔助職業，一定會被任何隊伍接納。因為他們能用#r治癒術#k治療自己和隊友。使用#r天使祝福#k，#b僧侶#k可以提升能力並減少受到的傷害。如果你覺得很難活下來，這個職業很值得選。#b僧侶#k對不死系怪物特別有效。'],
      jd: ['好，從現在起你就是#b巫師（火、毒）#k了。魔法師和巫師是擁有驚人魔力的聰明人，能輕易看穿怪物的心思和心理……請每天好好修練。我會幫你變得比現在更強。',
        '好，從現在起你就是#b巫師（冰、雷）#k了。魔法師和巫師是擁有驚人魔力的聰明人，能輕易看穿怪物的心思和心理……請每天好好修練。我會幫你變得比現在更強。',
        '好，從現在起你就是#b僧侶#k了。魔法師和巫師是擁有驚人魔力的聰明人，能輕易看穿怪物的心思和心理……請每天好好修練。我會幫你變得比現在更強。'] },
    ranger: { npc: 1012100, lv: 10, f: [100000, 100001, 100002], letter: 4031010, helper: 1072002, hmap: 106010000, br: ['hunter', 'xbowman'],
      in1: '你決定要成為#r弓箭手#k了嗎？要達到一些標準才行喔……#b等級至少要 10 等，而且 {st}#k。我看看。',
      ok1: function (c) { return c.nextPrev('這是很重要、也是最後的選擇。一旦決定就不能回頭。'); },
      j1: JOIN,
      end1: ['提醒你一件事。一旦選擇了，就不能改變心意選擇另一條路。去吧，以身為驕傲的弓箭手活下去。'],
      back: '哈哈……我就知道你能輕鬆通過考驗。我承認，你是很棒的弓箭手。我會讓你變得比現在強很多。不過在那之前……你必須從兩條路中選一條。這不容易，有任何問題儘管問。',
      ask2: '嗯……你從我上次見到你以後成長了很多。我看不到以前那個弱小的人了，現在看起來更像個弓箭手。你覺得呢？不想變得更強嗎？只要通過一個簡單的考驗，我就幫你。要接受考驗嗎？',
      ex: ['精通#r弓#k的弓箭手。\\r\\n\\r\\n#b獵人#k在前期每分鐘的傷害輸出比較高，攻擊速度比較快，但威力比弩弓手弱一點。#b獵人#k會學到#r爆裂箭#k，威力稍弱，但最多能讓 6 個敵人昏迷。',
        '精通#r弩#k的弓箭手。\\r\\n\\r\\n跟獵人比起來，#b弩弓手#k的攻擊力會隨著等級越高而越強。#b弩弓手#k會學到#r穿透箭#k，威力更強，雖然不會追蹤敵人，但能穿過牆壁。'],
      jd: ['好，從現在起你就是#b獵人#k了。#b獵人#k是擁有驚人視力的聰明人，能輕易把箭射穿怪物的心臟……請每天好好修練。我會幫你變得比現在更強。',
        '好，從現在起你就是#b弩弓手#k了。#b弩弓手#k是擁有驚人視力的聰明人，能輕易把箭射穿怪物的心臟……請每天好好修練。我會幫你變得比現在更強。'] },
    shade: { npc: 1052001, lv: 10, f: [100009, 100010, 100011], letter: 4031011, helper: 1072003, hmap: 102040000, br: ['assassin', 'bandit'],
      in1: '想成為#r盜賊#k嗎？要達到一些標準才行，因為我們不能隨便接受任何人……#b等級至少要 10 等，而且 {st}#k。我看看。',
      ok1: function (c) { return c.yesNo('喔……！你看起來絕對可以成為我們的一份子……只需要一點點邪惡的心思，然後……對……所以，你覺得怎麼樣？要成為盜賊嗎？'); },
      j1: JOIN,
      end1: ['提醒你一件事。一旦選擇了，就不能改變心意選擇另一條路。去吧，以身為驕傲的盜賊活下去。'],
      back: '看來你做得很好。我允許你踏出漫長旅途的下一步。',
      ex: ['精通#r拳套#k的盜賊。\\r\\n\\r\\n#b刺客#k是遠距離攻擊者。楓幣效率相當好，傷害潛力也不錯，但花費比俠盜多。',
        '精通#r短劍#k的盜賊。\\r\\n\\r\\n#b俠盜#k是快速的近身攻擊者，在二轉職業中相當強大。楓幣效率不如刺客，也沒有遠距離攻擊的好處，但原始威力強大得多，足以彌補。'],
      jd: ['好，從現在起你就是#b刺客#k了。刺客手快腳更快，能壓制敵人。請繼續修練。我會讓你變得比現在更強！',
        '好，從現在起你就是#b俠盜#k了。俠盜沉浸在陰影和黑暗中，等待正確的時機，突然又迅速地把短劍刺進敵人的心臟……請繼續修練。我會讓你變得比現在更強。'] }
  };
  function stReq(cls) { var s = (MW.JOBS[cls] || {}).stat || ['str', 0]; return s[0].toUpperCase() + ' 至少 ' + s[1]; }
  function canJob1(cls) { var me = G().me, Jb = MW.JOBS[cls], s = Jb.stat || ['str', 0]; return me.lv >= Jb.req && me[s[0]] >= s[1]; }
  function seqNP(c, L) { var p = Promise.resolve(); L.forEach(function (t) { p = p.then(function () { return c.nextPrev(t); }); }); return p; }
  function job1(c, cls, D, name) {
    return c.next(D.in1.replace('{st}', stReq(cls))).then(function () {
      if (!canJob1(cls)) return c.ok('再多修練一下，等你達到基本條件，我就為你指引#r' + name + '#k之路。');
      return D.ok1(c).then(function (y) { if (y === false) return c.ok('下定決心以後再來找我。');
        if (!MW.UI.doJob) return; MW.UI.doJob(cls); if (G().me.job !== cls) return;
        return c.next(D.j1).then(function () { return c.nextPrev(SP1); }).then(function () { return seqNP(c, D.end1); }); }); });
  }
  // 二轉：說明各職業 → 選擇 → 確認 → 轉職
  function choose(c, D, cls, list) {
    var L = D.br, t = '好，下定決心以後，點下面的〔我要選擇職業〕。#b'; L.forEach(function (b, i) { t += '\\r\\n#L' + i + '#請告訴我' + jn(b) + '是什麼樣的職業。#l'; }); t += '\\r\\n#L3#我要選擇職業！#l';
    function loop() { return c.menu(t).then(function (s) { if (s < 0) return null; if (s < 3) return c.next(D.ex[s]).then(loop);
      var t2 = '那麼……你下定決心了嗎？請選擇你第二次轉職要走的職業。#b'; L.forEach(function (b, i) { t2 += '\\r\\n#L' + i + '#' + jn(b) + '#l'; });
      return c.menu(t2).then(function (k) { return L[k] ? k : null; }); }); }
    return loop().then(function (k) { if (k == null) return; return confirm2(c, D, cls, k); });
  }
  function confirm2(c, D, cls, k) { var b = D.br[k];
    return c.yesNo('所以你想第二次轉職成為#b' + jn(b) + '#k嗎？你知道在這裡做了決定以後，第二次轉職就不能再選別的職業了吧？確定嗎？').then(function (y) {
      if (!y) return c.ok('下定決心以後再來找我。');
      if (c.have(4031012)) c.gain(4031012, -1); if (D.f) c.flag(D.f[2], 2);
      if (!MW.J2.advance(b)) return;
      return c.next(D.jd[k]).then(function () { return c.nextPrev(SP2B.replace('{j}', jn(b))); }).then(function () { return c.nextPrev(SP2C); })
        .then(function () { if (D.last) return c.nextPrev(D.last.replace('{j}', jn(b))); }); }); }
  function teacher(cls) { var D = T[cls]; return function (c) { var me = G().me, name = J(cls);
    if (me.job === 'beginner') return job1(c, cls, D, name);
    if (me.job === cls && me.lv >= 30 && !me.j2) {
      if (c.have(4031012)) return c.next(D.back).then(function () { return choose(c, D, cls); });
      if (c.have(D.letter)) return c.ok('去找#b#p' + D.helper + '##k。');
      var p = D.ask2 ? c.yesNo(D.ask2) : c.next('你的進步真是驚人。').then(function () { return true; });
      return p.then(function (y) { if (!y) return c.ok('下定決心以後再來找我。');
        return c.next('很好的決定。你看起來很強，不過我得確認你是不是真的強到能通過考驗。考驗並不難，你一定沒問題的。先收下我的信……千萬別弄丟了！').then(function () {
          if (!c.qs(D.f[0])) c.flag(D.f[0], 1); if (!c.have(D.letter)) c.gain(D.letter, 1);
          return c.nextPrev('請把這封信交給在#b' + '#m' + D.hmap + '##k附近的#b#p' + D.helper + '##k。他代替我負責轉職教官的工作。把信給他，他會代替我考驗你。祝你好運。'); }); }); }
    return c.ok('你做了明智的選擇。'); }; }
  // ---------- 轉職教官（助手）：收信 → 送進隱藏地圖 ----------
  var H = { 1072000: ['sword', 108000300, '武術教練'], 1072001: ['arcane', 108000200, '漢斯'], 1072002: ['ranger', 108000100, '雅典娜·皮爾斯'], 1072003: ['shade', 108000400, '達克魯'] };
  function helper(id) { var h = H[id], D = T[h[0]]; return function (c) {
    var go = '好，我讓你進去！打倒裡面的怪物，收集 30 顆黑暗珠子，然後跟我在裡面的同事說話。他會給你#b英雄的證明#k，證明你通過了考驗。祝你好運。';
    if (c.qs(D.f[1]) === 2) return c.ok('你真是個英雄！');
    if (c.qs(D.f[0]) === 2) return c.next(go).then(function () { c.warp(h[1], '#0'); });
    if (c.qs(D.f[0]) === 1 && c.have(D.letter)) return c.next('嗯……這確實是#b' + h[2] + '#k的信……所以你是大老遠跑來接受考驗，要第二次轉職成為' + J(h[0]) + '的。好，我來說明考驗的內容。別太緊張，沒那麼複雜。')
      .then(function () { return c.nextPrev('我會送你到一張隱藏地圖。你會看到平常看不到的怪物。牠們看起來跟一般的怪物一樣，但態度完全不同。牠們不會讓你得到經驗值，也不會給你道具。'); })
      .then(function () { return c.nextPrev('打倒那些怪物時，可以得到一種叫#b#t4031013##k的珠子。那是用牠們邪惡醜陋的心做成的特別珠子。收集 30 顆，然後去跟我在裡面的同事說話。這樣就通過考驗了。'); })
      .then(function () { return c.yesNo('一旦進去，在完成任務之前都不能離開。如果死了，經驗值會減少……所以最好做好準備……好了，現在要進去嗎？'); })
      .then(function (y) { if (!y) return; return c.next(go).then(function () { c.flag(D.f[0], 2); c.flag(D.f[1], 1); c.gain(D.letter, -1); c.warp(h[1], '#0'); }); });
    return c.ok('等你準備好了，我就為你指路。'); }; }
  // ---------- 隱藏地圖裡的教官：30 顆黑暗珠子 → 英雄的證明 ----------
  var TE = { 1072004: ['sword', 102020300, 2, '勇士之部落'], 1072005: ['arcane', 101020000, 1, '魔法森林'], 1072006: ['ranger', 106010000, 9, '弓箭手村'], 1072007: ['shade', 102040000, 9, '墮落城市'] };
  function tester(id) { var x = TE[id], D = T[x[0]]; return function (c) {
    if (c.have(4031013, 30)) return c.next('喔喔喔……你收集到 30 顆黑暗珠子了！！一定很辛苦吧……太厲害了！好，你通過考驗了，我給你#b英雄的證明#k。拿著它回' + x[3] + '吧。')
      .then(function () { c.gain(4031013, -c.cnt(4031013)); c.flag(D.f[1], 2); c.flag(D.f[2], 1); c.gain(4031012, 1); c.warp(x[1], '#' + x[2]); });
    return c.menu('你得幫我收集#b30 個#t4031013##k。加油。\\r\\n#b#L1#我想離開#l').then(function (s) { if (s === 1) c.warp(x[1], '#' + x[2]); }); }; }
  // ---------- 海盜：凱琳 ----------
  var PIR = { lv: 10, br: ['infighter', 'gunslinger'],
    in1: '想成為#r海盜#k嗎？要達到一些標準才行，因為我們不能隨便接受任何人……#b等級至少要 10 等，而且 {st}#k。我看看。',
    ok1: function (c) { return c.yesNo('喔……！你看起來絕對可以成為我們的一份子……只需要一點點江湖口吻，然後……對……所以，你覺得怎麼樣？要成為海盜嗎？'); },
    j1: JOIN, end1: ['提醒你一件事。一旦選擇了，就不能改變心意選擇另一條路。去吧，以身為驕傲的海盜活下去。'],
    ex: ['精通#r指虎#k的海盜。\\r\\n\\r\\n#b打手#k是近身的拳鬥士，傷害高、HP 也高。靠著#r螺旋拳#k，可以一次對多個目標造成大量傷害。#r橡木偽裝#k能在艱難的戰鬥中偵察或偽裝自己，在危險面前開出一條逃生的路。',
      '精通#r火槍#k的海盜。\\r\\n\\r\\n#b槍手#k是速度較快的遠距離攻擊者。有了#r翅膀#k技能，槍手可以在空中滑翔，比一般跳躍停留得更久。#r空砲#k能讓附近的多個目標昏迷。'],
    jd: ['從現在起，你就是#b打手#k了。打手用赤手空拳的力量統治世界……也就是說，他們比別人更需要鍛鍊身體。如果修練遇到困難，我很樂意幫忙。',
      '從現在起，你就是#b槍手#k了。槍手以像狙擊手一樣精準的遠距離攻擊聞名，當然，主要的武器是槍。你應該繼續修練，真正掌握你的技能。如果修練遇到困難，我會在這裡幫你。'],
    last: '{j}必須強大。但要記住，不能濫用那股力量欺負弱者。請用正確的方式使用你巨大的力量，因為……要正確使用力量，比單純變強難多了。等你更進一步以後再來找我。我會等你。' };
  function kyrin(c) { var me = G().me;
    if (me.job === 'beginner') return job1(c, 'brawler', PIR, J('brawler'));
    if (me.job === 'brawler' && me.lv >= 30 && !me.j2) {
      var d1 = c.qs(2191) === 2, d2 = c.qs(2192) === 2;
      if (d1 || d2) return c.next('看來你做得很好。我允許你踏出漫長旅途的下一步。').then(function () {
        var t = '好，下定決心以後，點下面的〔我要選擇職業〕。#b\\r\\n#L0#請告訴我打手是什麼樣的職業。#l\\r\\n#L1#請告訴我槍手是什麼樣的職業。#l\\r\\n#L3#我要選擇職業！#l';
        function loop() { return c.menu(t).then(function (s) { if (s < 0) return null; if (s < 3) return c.next(PIR.ex[s]).then(loop); return c.nextPrev('你的路還很長，不過成為海盜會幫助你走到那裡。只要記住這點，你就會做得很好。').then(function () { return d1 && d2 ? Math.floor(Math.random() * 2) : d1 ? 0 : 1; }); }); }
        return loop().then(function (k) { if (k == null) return; return confirm2(c, PIR, 'brawler', k); }); });
      return c.next('你的進步真是驚人。').then(function () { return c.next('很好的決定。你看起來很強，不過我得確認你是不是真的強到能通過考驗。考驗並不難，你一定沒問題的。'); })
        .then(function () { if (c.qs(2191) !== 1 && c.qs(2192) !== 1) return; return c.yesNo('要現在接受考驗嗎？').then(function (y) { if (y) c.warp(c.qs(2191) === 1 ? 108000502 : 108000501, '#0'); }); }); }
    return c.ok('你做了明智的選擇。'); }
  // 海盜試煉場的凱琳：15 個結晶
  function kyrinTest(c) { var mid = String(G().mapId), it = mid === '108000502' ? 4031856 : mid === '108000501' ? 4031857 : 0;
    if (!it) return c.ok('出錯了。請回報這個問題。');
    if (c.have(it, 15)) return c.next('哇，你帶來了 15 個#b#t' + it + '##k！恭喜。我現在送你出去。').then(function () { c.warp(120000101, '#0'); });
    return c.menu('你還沒把結晶全部帶來。我很期待你的表現喔，夥伴！\\r\\n#b#L1#我想離開#l').then(function (s) { if (s !== 1) return; [4031856, 4031857].forEach(function (i) { var n = c.cnt(i); if (n) c.gain(i, -n); }); c.warp(120000101, '#0'); }); }
  // ---------- 鯨魚號中型計程車 ----------
  function naTaxi(c) { var maps = [104000000, 102000000, 100000000, 101000000, 103000000], cost = [1000, 1000, 1000, 800, 1000], beg = G().me.job === 'beginner';
    return c.next('你好，我是鯨魚號中型計程車的司機。如果你想安全又快速地往返各個城鎮，就搭我們的車吧。我們很樂意以實惠的價格載你到目的地。').then(function () {
      var t = (beg ? '新手有 90% 的特別折扣。' : '') + '請選擇目的地，價格依地點不同。#b'; maps.forEach(function (m, i) { t += '\\r\\n#L' + i + '##m' + m + '#（' + (beg ? cost[i] / 10 : cost[i]) + ' 楓幣）#l'; });
      return c.menu(t); }).then(function (s) { if (s < 0 || !maps[s]) return; var fee = beg ? cost[s] / 10 : cost[s];
      return c.yesNo('這裡沒有其他事要做了嗎？真的要去#b#m' + maps[s] + '##k嗎？要花#b' + fee + ' 楓幣#k。').then(function (y) {
        if (!y) return c.ok('這個城鎮也有很多值得看的地方。要去別的城鎮時再來找我們。');
        if (c.meso() < fee) return c.ok('你的楓幣不夠。很抱歉，沒有楓幣就不能搭計程車。');
        c.meso(-fee); c.warp(maps[s], '#0'); }); }); }
  // 任務對話提到、但不在目前地圖範圍的怪物名稱
  var mn = setInterval(function () { if (!MW.QD) return; clearInterval(mn); MW.QD.mn = { 6220000: '戴爾', 3220000: '樹妖王', 9300003: '綠水靈王', 5220002: '浮士德' }; }, 50);
  var S = { 1090000: kyrin, 1072008: kyrinTest, 1092014: naTaxi };
  Object.keys(T).forEach(function (k) { S[T[k].npc] = teacher(k); });
  Object.keys(H).forEach(function (k) { S[k] = helper(+k); });
  Object.keys(TE).forEach(function (k) { S[k] = tester(+k); });
  window.MW_NPCSCR_ADD(S);
  // ---------- 傳送點腳本 ----------
  var RANK = { 100000201: [100000204, 2], 101000003: [101000004, 2], 102000003: [102000004, 1], 103000003: [103000008, 1], 120000101: [120000105, 1] };
  var TUT = { 120000101: 1090000, 102000003: 1022000, 103000003: 1052001, 100000201: 1012100, 101000003: 1032001 };
  window.MW_PSCR_ADD({
    enterMagiclibrar: function (pi) { pi.warp(101000003, 8); },
    enterAchter: function (pi) { pi.warp(100000201, 'out02'); },
    enterInfo: function (pi) { pi.warp(104000004, 1); },
    subway_in2: function (pi) { pi.warp(103000101, 3); },
    met_in: function (pi) { pi.warp(103000103, 1); },
    rankRoom: function (pi) { var r = RANK[G().mapId]; if (r) pi.warp(r[0], r[1]); },
    // 10 等以下的新手走進轉職教官的房間：教官主動跟你說話
    tutorialNPC: function (pi) { var me = G().me, n = TUT[G().mapId]; pi.block(); if (n && me.lv <= 10 && me.job === 'beginner') pi.npc(n); },
    q2073: function (pi) { pi.msg('私人土地。只有在幫卡蜜拉跑腿時才能進入。'); },
    TD_MC_first: function (pi) { pi.msg('一股奇怪的力量擋住了你。'); },
    curseforest: function (pi) { pi.msg('你無法進入這個區域。'); },
    enterDollWay: function (pi) { pi.msg('一股不祥的力量讓你無法通過這裡。'); },
    enter_earth00: function (pi) { pi.msg('需要傳送卡才能啟動這個傳送點。'); },
    minar_elli: function (pi) { pi.msg('需要魔法種子才能使用這個傳送點。'); },
    s4rush: function (pi) { pi.msg('一股神秘的力量不讓你進去。'); }
  });
  // ---------- 商店（HeavenMS shops：鯨魚號 摩根 1091000、羅德斯 1091001、嘉莉 1091002） ----------
  var SH = { 1091000: [[1322007, 6000], [1302007, 3000], [1442004, 24000], [1482004, 52000], [1482003, 20000], [1482002, 10000], [1482001, 6000], [1482000, 3000], [1492004, 50000], [1492003, 22000], [1492002, 10000], [1492001, 6000], [1492000, 3000]],
    1091001: [[1072288, 8000], [1072285, 5000], [1052107, 60000], [1052104, 30000], [1052101, 16000], [1052098, 8000], [1052095, 4000], [1002619, 20000], [1002616, 12000], [1002613, 4000], [1002610, 900]],
    1091002: [[2330000, 600], [2070000, 500], [2061000, 1], [2060000, 1], [2030019, 500], [2030000, 400], [2020028, 3000], [2010004, 310], [2010003, 100], [2010001, 106], [2010002, 50], [2010000, 30], [2002005, 500], [2002004, 500], [2002002, 500], [2002001, 400], [2002000, 500], [2000006, 620], [2000003, 200], [2000002, 320], [2000001, 160], [2000000, 50]] };
  var hook = setInterval(function () { if (!MW.QD || !MW.QD.itemKey || !MW.SHOPS || !MW.ITEMS.potR) return; clearInterval(hook);
    Object.keys(SH).forEach(function (n) { var Sh = { n: (MW.NPCS['o' + n] || {}).n || '', items: [], price: {} };
      SH[n].forEach(function (x) { var k = MW.QD.itemKey(x[0]); if (!k || Sh.items.indexOf(k) >= 0) return; Sh.items.push(k); Sh.price[k] = x[1]; });
      MW.SHOPS['s' + n] = Sh; var N = MW.NPCS['o' + n]; if (N) { N.shop = 's' + n; N.shopDirect = 1; } }); }, 100);
})();
// 任務腳本（原著 Cosmic scripts/quest）
(function () {
  function say(t) { return { start: function (c, id) { return c.next(t).then(function () { c.forceStart(id); c.forceEnd(id); }); } }; }
  window.MW_QSCR_ADD({
    // 傳聞的真相（樹妖）：聽完就完成
    2148: say('好像總有一些蝙蝠跟著這棵樹到處跑。真詭異……'),
    2149: say('聽說每當有邪惡的東西擾亂這片土地，一棵老樹就會活過來……我們需要一位英雄，保護村子不受那個怪物侵擾！'),
    2150: say('我跟你說，那棵樹的樹枝上掛著一條圍巾。'),
    2151: say('那棵樹上有一個很像恐怖臉孔的奇怪刻痕。'),
    2152: say('那棵樹……我以前聽說過，甚至還研究過它的習性！如果我沒記錯，當土地被某種魔法弄得貧瘠時，#b樹妖#k就會活過來。在這種環境下進化的樹妖，會吸取那些可疑的魔法來源而不是水和養分維生，對附近的人和村莊非常危險。'),
    // JM 的情報員（開鎖大師、舒米、妮拉、傑克）：聽完情報就完成
    2216: say('我剛收集到一個有趣的情報，#r戴爾長得就像一般的鱷魚，只是比較大#k。'),
    2217: say('嘿，你有沒有注意到，下水道好像散發出一股可怕的臭味……噁～'),
    2218: say('嘿，你有沒有看到#r拉克里斯#k最近怪怪的？我們應該看看她怎麼了，她最近的舉動好奇怪……'),
    2219: say('你知道嗎？聽說下水道有人在試著#r開發一種能讓東西長大的魔法藥粉#k，是不是很棒？'),
    // 沼澤小屋的垃圾桶：只有下午 5 點到晚上 8 點拿得到情報員名單（照玩家裝置的時間）
    2214: { end: function (c, id) { var h = new Date().getHours(); if (h < 17 || h >= 20) return c.ok('（嗯，我翻了翻垃圾桶，可是找不到 JM 說的#t4031894#，也許還沒到時間……）');
      return c.next('（啊，這裡有一張皺巴巴的紙條……嗯，上面寫著某個即將發生的陰謀的細節，這一定就是#r#p1052002##k說的東西。）').then(function () { if (c.qs(id) !== 2) c.qEnd(id); }); } },
    2215: { end: function (c, id) { var h = new Date().getHours(); if (h < 17 || h >= 20) return c.ok('（嗯，我翻了翻垃圾桶，可是找不到 JM 說的#t4031894#，也許還沒到時間……）');
      if (c.meso() < 2000) return c.ok('（喔，我身上的錢還不夠付手續費。）');
      return c.next('#b（你感覺到滿是灰塵的垃圾桶裡有東西在沙沙作響。要把它從垃圾桶裡拿出來嗎？）#k').then(function () { return c.next('#b（你拿出了一張沾滿蜘蛛網的皺巴巴的紙。）#k'); }).then(function () { if (c.qs(id) !== 2) c.qEnd(id); }); } },
    // 前往沙漠……：曼吉
    2127: { end: function (c, id) { return c.ok('看來你準備好接受任務了。現在，仔細聽好任務的細節……').then(function () { if (c.qs(id) !== 2) c.forceEnd(id); }); } }
  });
})();
