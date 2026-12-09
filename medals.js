// Aeterna medal case. <ae-medals locale> is the strip above the footer (every page); it opens the full case.
// window.AeMedal.give(id) / .add(id, need) / .tick(id, key, need) / .has(id) are called by the games;
// calls made before this file loads wait in window.__aeMedalQ. Saved in localStorage['ae-medals'].
(function () {
  'use strict';
  if (window.AeMedal) return;
  var KEY = 'ae-medals', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the plates are drawn here. Ids in EMB have an emblem: photos/medals/<id>.webp (the main ink as a white shape on
  // transparent, recoloured for the plate) and <id>-a.webp (the accent part, kept in the colour given here).
  // Packed from tools/emblem-design (refined set) by the scratch script packemb.py. Without one, the plate shows the glyph.
  // the sealed Aeterna plate's own emblem (photos/medals/aeterna-sealed*.webp); '' = draw straps and ??? instead
  var SEALED = 'aeterna-sealed';
  var EMB = { freed: '#fdc364', peace: '#eeb761', untouchable: '#ea5963', president: '#f8b843', album: '#e7a63f', speedcube: '#f1aa27',
    aeterna: '#febe38', chair: '#e47a5a', sleep: '#89d1e7', clicks: '#f67e2a', chaos: '#ea9718', ris: '#f80909' };

  var M = [
    { id: 'freed', g: 'hard', tier: 'gold', glyph: '解',
      zh: { n: '解放', how: '通關《禁區 1031》', e: '走廊終於安靜下來。' },
      en: { n: 'Freed', how: 'Beat 禁區 1031', e: 'The corridors are finally quiet.' } },
    { id: 'peace', g: 'hard', tier: 'gold', glyph: '和',
      zh: { n: '和平使者', how: '一個都不驅散，通關《禁區 1031》', e: '頒給花了大把時間，應付了大概超過三十個旅人的你。' },
      en: { n: 'Peace Keeper', how: 'Finish 禁區 1031 without banishing anyone', e: 'A medal for spending your time dealing with probably more than 30 travellers.' } },
    { id: 'untouchable', g: 'hard', tier: 'gold', glyph: '毫',
      zh: { n: '毫髮無損', how: '在《禁區 1031》的 Boss 戰中一顆心都沒有失去', e: '佢一下都打唔中你。其實邊個先係 Boss？' },
      en: { n: 'Untouchable', how: 'Win a 禁區 1031 boss battle without losing a heart', e: 'It didn’t land a single hit. Are you sure you’re not the boss?' } },
    { id: 'president', g: 'hard', tier: 'gold', glyph: '會',
      zh: { n: '會長駕到', how: '找出攝影小島上所有隱藏的櫈', e: '原來會長一直就係啲櫈。' },
      en: { n: 'The President Arrives', how: 'Find every hidden chair on the photo island', e: 'She was the chairs all along.' } },
    { id: 'album', g: 'hard', tier: 'gold', glyph: '完',
      zh: { n: '完美相簿', how: '小島九張目標相片全部取得 90 分或以上', e: '九張滿分。你部相機仲專業過我哋。' },
      en: { n: 'Perfect Album', how: 'Score 90 or more on all nine island photos', e: 'Nine perfect shots. Your camera roll is better than ours.' } },
    { id: 'speedcube', g: 'hard', tier: 'gold', glyph: '速',
      zh: { n: '速解', how: '三分鐘內還原扭計骰', e: '三分鐘內。快得有啲可疑。' },
      en: { n: 'Speedcuber', how: 'Solve the cube in under three minutes', e: 'Under three minutes. Suspiciously fast.' } },
    { id: 'chair', g: 'funny', tier: 'silver', glyph: '櫈',
      zh: { n: '只是一張櫈', how: '對櫈揀「走開」十次', e: '佢真係一張櫈嚟㗎咋。你走咗十次，佢開始覺得係佢嘅問題。' },
      en: { n: 'Just a Chair', how: 'Choose “Go away” on a chair ten times', e: 'It’s just a chair. You’ve walked away ten times. It’s starting to think it’s the problem.' } },
    { id: 'sleep', g: 'funny', tier: 'silver', glyph: '瞓',
      zh: { n: '去瞓啦', how: '凌晨兩點至五點瀏覽網站', e: '三點喇喂。網站聽日仲喺度，瞓啦。' },
      en: { n: 'Go to Sleep', how: 'Visit the site between 2 and 5 am', e: 'Bro it’s 3 am. The website will still be here tomorrow. Go to bed.' } },
    { id: 'clicks', g: 'funny', tier: 'silver', glyph: '撳',
      zh: { n: '撳夠未', how: '在主頁撳「Aeterna」二十下', e: '撳咗二十下，咩都冇發生。畀個獎牌你，唔好再撳喇。' },
      en: { n: 'Are You Done?', how: 'Click the Aeterna wordmark on the home page 20 times', e: 'Twenty clicks. Nothing happened. Here’s a medal, now please stop.' } },
    { id: 'chaos', g: 'funny', tier: 'silver', glyph: '混',
      zh: { n: '混沌理論', how: '扭計骰扭咗三百步仲未還原', e: '扭咗三百下，個骰仲亂過開始。呢個唔叫失敗，叫藝術。' },
      en: { n: 'Chaos Theory', how: 'Make 300 moves on the cube without solving it', e: '300 moves later the cube is somehow worse. Not a skill issue. It’s art.' } },
    { id: 'ris', g: 'special', tier: 'mirror', glyph: '鏡',
      zh: { n: '我不再是鏡中的幻影。', how: '在小Cha的商店裡，捉住鏡中的她', e: '你看見了我。所以，我走出來了。' },
      en: { n: 'I’m no longer the illusion in the mirror.', how: 'Catch her in the mirror in Little Cha’s shop', e: 'You saw me. So I stepped out.' } },
    { id: 'aeterna', g: 'special', tier: 'star', glyph: '永', soon: true,
      zh: { n: '永恆', how: '集齊其他所有勳章', e: '第二十八屆，永遠。' },
      en: { n: 'Aeterna', how: 'Earn every other medal', e: 'The 28th, forever.' } }
  ];
  var BY = {}; M.forEach(function (m) { BY[m.id] = m; m.p = m.g === 'funny' || m.id === 'ris' ? 'fun' : 'honour'; });
  // two pages, each a honeycomb of SLOTS plates; the unused ones are empty sockets for medals added later
  var PAGES = [['honour', '榮譽', 'Honours', 'gold', 'I'], ['fun', '趣味', 'Just for fun', 'silver', 'II']];
  function onPage(pi) { return M.filter(function (m) { return m.p === PAGES[pi][0]; }); }
  function pageOf(m) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i][0] === m.p) return i; return 0; }
  var SLOTS = Math.max(12, Math.ceil(Math.max.apply(null, PAGES.map(function (q, i) { return onPage(i).length; })) / 12) * 12);
  var PG = 0;
  var GROUPS = [['hard', '困難', 'Hard', 'gold'], ['funny', '搞笑', 'Funny', 'silver'], ['special', '特別', 'Special', 'star']];
  var T = {
    zh: { medals: '勳章', open: '打開陳列櫃', title: '勳章陳列櫃', earned: '獲得勳章', locked: '尚未獲得', back: '返回', turn: '翻轉', close: '關閉', on: '獲得於 ', how: '獲得方法', lockedName: '未解鎖的勳章',
      total: '總數', tipTag: '提示', tipH: '翻轉勳章', tip: '勳章分為「榮譽」和「趣味」兩頁。點擊已獲得的勳章，再翻轉它，就能讀到背面的刻字。', pickS: '勳章陳列櫃', pick: '選擇一枚勳章', earnedN: '已獲得',
      sealed: '封印中。時候未到。', prev: '上一頁', next: '下一頁', page: '頁' },
    en: { medals: 'Medals', open: 'Open the case', title: 'Medal Case', earned: 'Medal earned', locked: 'Not earned yet', back: 'Back', turn: 'Turn over', close: 'Close', on: 'Earned ', how: 'How you got it', lockedName: 'Locked medal',
      total: 'Total', tipTag: 'TIP', tipH: 'Turn them over', tip: 'Medals sit on two pages, Honours and Just for fun. Tap one you have earned and turn it over to read the engraving.', pickS: 'Medal case', pick: 'Choose a medal', earnedN: 'earned',
      sealed: 'Sealed. Not yet.', prev: 'Previous page', next: 'Next page', page: 'Page' }
  };

  // ---------- state ----------
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.got) return v; } catch (e) {} return { got: {}, n: {}, s: {} }; }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function got(m) { return !m.soon && S.got[m.id]; }
  function has(id) { return !!(BY[id] && got(BY[id])); }
  function count(list) { return (list || M).filter(got).length; }
  function give(id, quiet) {
    if (!BY[id] || BY[id].soon || S.got[id]) return false;
    S.got[id] = Date.now(); save();
    if (!quiet) toast(BY[id]);
    if (id !== 'aeterna' && M.every(function (m) { return m.id === 'aeterna' || S.got[m.id]; })) give('aeterna', quiet);
    redraw();
    return true;
  }
  function add(id, need, by) { if (S.got[id]) return; S.n[id] = (S.n[id] || 0) + (by || 1); save(); if (S.n[id] >= need) give(id); }
  function tick(id, key, need) { if (S.got[id]) return; var o = S.s[id] = S.s[id] || {}; if (o[key]) return; o[key] = 1; save(); if (Object.keys(o).length >= need) give(id); }

  // progress the site already saved before medals existed
  function sync(quiet) {
    try {
      var c = JSON.parse(localStorage.getItem('aepc-chairs') || 'null');
      if ((c && c.u) || localStorage.getItem('ae-holo-charis') === '1') give('president', quiet);
      if (localStorage.getItem('ae-holo-gold') === '1') give('freed', quiet);
      if (/"peace"/.test(localStorage.getItem('ae1031-ach') || '')) give('peace', quiet);
    } catch (e) {}
  }
  function night() { var h = new Date().getHours(); if (h >= 2 && h < 5) give('sleep'); }

  // ---------- language ----------
  var LANG = null;
  function lang() {
    if (LANG) return LANG;
    var d = document.querySelector('[data-lang]');
    return d && d.getAttribute('data-lang') === 'en' ? 'en' : 'zh';
  }
  function fmtDate(t, L) { return new Date(t).toLocaleDateString(L === 'zh' ? 'zh-HK' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }


  // ---------- drawing: hexagon plates (100 x 115.47, point up) ----------
  var HH = 115.47, CY = 57.735, HEXCLIP = 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)';
  function hexPts(R) { var p = []; for (var i = 0; i < 6; i++) { var a = (i * 60 - 90) * Math.PI / 180; p.push((50 + R * Math.cos(a)).toFixed(2) + ',' + (CY + R * Math.sin(a)).toFixed(2)); } return p.join(' '); }
  var OUT = hexPts(57.73), INN = hexPts(53.2);
  // face = holo foil stops, rim = frame, ink = printed details, em/sh = emblem fill/outline, acc = accent
  var TIER = {
    gold: { face: [[0, '#fff6d6'], [.26, '#fbd27a'], [.48, '#f4a43a'], [.66, '#ec8a1c'], [.86, '#c792f0'], [1, '#9a78e4']], rim: ['#fff3c4', '#c98a1e'], ink: '#5b3a08', em: '#fffaf0', sh: '#3a2b62', acc: '#5a3f96' },
    silver: { face: [[0, '#ffffff'], [.2, '#ece8f8'], [.4, '#f8dcec'], [.56, '#d9f1f5'], [.74, '#ebe4ff'], [.9, '#d4ecff'], [1, '#faf7ff']], rim: ['#ffffff', '#a7a2b4'], ink: '#3b3647', em: '#2b2833', sh: '#ffffff', acc: '#8e6ad8' },
    mirror: { face: [[0, '#3a1420'], [.35, '#741c30'], [.55, '#1d0a10'], [.8, '#9e1b2f'], [1, '#2a0a12']], rim: ['#d9d3e3', '#3a2f36'], ink: '#f2c9d1', em: '#ffe3e8', sh: '#2a0a12', acc: '#ef5d74' },
    star: { face: [[0, '#fff6d6'], [.3, '#fbc75a'], [.56, '#f0b0d8'], [.76, '#b490ef'], [1, '#5a3f96']], rim: ['#fff3c4', '#8a5a12'], ink: '#3a2b62', em: '#fffaf0', sh: '#3a2b62', acc: '#3a2b62' },
    lock: { face: [[0, '#7a7682'], [.5, '#575360'], [1, '#3b3842']], rim: ['#b3afbd', '#4a4752'], ink: '#24212a', em: '#b5b0c0', sh: '#24212a' },
    lockm: { face: [[0, '#5a3640'], [.5, '#3a2129'], [1, '#1e1015']], rim: ['#9a8a90', '#2e2226'], ink: '#0e0709', em: '#d3a3ae', sh: '#0e0709' }
  };
  var uid = 0;
  function lin(id, stops, x2, y2) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>'; }
  function svgWrap(s) { return '<svg viewBox="0 0 100 ' + HH + '" aria-hidden="true" focusable="false">' + s + '</svg>'; }
  function tierKey(m, locked) { return locked ? (m.tier === 'mirror' ? 'lockm' : 'lock') : m.tier; }
  // small plain plate for the strip and the counters
  function svgChip(k) {
    var c = TIER[k], id = 'aem' + (++uid);
    return svgWrap('<defs>' + lin(id + 'f', c.face, 1, 1) + lin(id + 'r', [[0, c.rim[0]], [1, c.rim[1]]], 0, 1) + '</defs><polygon points="' + OUT + '" fill="url(#' + id + 'r)"/><polygon points="' + hexPts(48) + '" fill="url(#' + id + 'f)"/>');
  }
  function screw(x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="1.9" fill="' + c.rim[0] + '" stroke="' + c.ink + '" stroke-opacity=".55" stroke-width=".5"/><path d="M' + (x - 1.1) + ' ' + y + 'h2.2" stroke="' + c.ink + '" stroke-opacity=".7" stroke-width=".5"/>'; }
  // warm accents (amber, orange) vanish on the gold foil, so gold and star plates print them in violet instead
  function accent(hex, k) {
    if (k !== 'gold' && k !== 'star') return hex;
    var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return r > 180 && g > 110 && b < 130 ? '#4a3580' : hex;
  }
  function svgMedal(m, locked) {
    var k = tierKey(m, locked), c = TIER[k], id = 'aem' + (++uid), i, j, s = '', ink = c.ink;
    s += '<defs>' + lin(id + 'f', c.face, 1, 1) + lin(id + 'r', [[0, c.rim[0]], [1, c.rim[1]]], 0, 1) +
      '<radialGradient id="' + id + 'g" cx="28%" cy="16%" r="72%"><stop offset="0" stop-color="#fff" stop-opacity="' + (locked ? .18 : .62) + '"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<pattern id="' + id + 'h" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V3" stroke="' + ink + '" stroke-width=".7" stroke-opacity=".32"/></pattern>' +
      '<clipPath id="' + id + 'c"><polygon points="' + INN + '"/></clipPath></defs>';
    s += '<polygon points="' + OUT + '" fill="url(#' + id + 'r)"/><polygon points="' + INN + '" fill="url(#' + id + 'f)"/>';
    // printed layer inside the face: foil streaks, hatching, a field of small crosses, gloss
    s += '<g clip-path="url(#' + id + 'c)">' +
      '<path d="M-10 72 L62 0 L76 0 L4 72Z M22 122 L102 42 L108 48 L32 124Z" fill="#fff" fill-opacity="' + (locked ? .05 : .24) + '"/>' +
      '<rect x="0" y="72" width="44" height="50" fill="url(#' + id + 'h)"/><rect x="66" y="0" width="40" height="28" fill="url(#' + id + 'h)"/>';
    for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) { var px = 13 + i * 5, py = 40 + j * 5; s += '<path d="M' + (px - 1.1) + ' ' + py + 'h2.2M' + px + ' ' + (py - 1.1) + 'v2.2" stroke="' + ink + '" stroke-opacity=".45" stroke-width=".5"/>'; }
    s += '<polygon points="' + INN + '" fill="url(#' + id + 'g)"/></g>';
    // hardware: tab, top mark, vents, rail, id plate, screws
    s += '<rect x="41" y="10" width="18" height="6.5" rx="1.6" fill="none" stroke="' + ink + '" stroke-opacity=".6" stroke-width=".8"/>' +
      '<polygon points="50,5 52,8.4 48,8.4" fill="' + ink + '" fill-opacity=".6"/>' +
      '<path d="M88.5 48h4M88.5 51h4M88.5 54h4M88.5 57h4M88.5 60h4" stroke="' + ink + '" stroke-opacity=".5" stroke-width="1"/>' +
      '<path d="M8 44V72" stroke="' + ink + '" stroke-opacity=".5" stroke-width=".9" stroke-dasharray=".8 2"/>' +
      '<rect x="42" y="98" width="16" height="4.2" rx="1" fill="' + ink + '" fill-opacity=".28"/>' +
      screw(10, 34, c) + screw(90, 82, c) + screw(50, 107, c);
    // an emblem image: main ink recoloured, accent in its own colour, a soft offset shadow under both
    function emb(name, main, acc) {
      var src = 'photos/medals/' + name, im = function (u, dx, dy) { return '<image href="' + u + '.webp" x="' + (11 + dx) + '" y="' + (CY - 39 + dy) + '" width="78" height="78"/>'; };
      var R = '<rect width="100" height="' + HH + '" fill="';
      return '<mask id="' + id + 'm">' + im(src, 0, 0) + '</mask><mask id="' + id + 'k">' + im(src + '-a', 0, 0) + '</mask><mask id="' + id + 'n">' + im(src, 1.3, 1.6) + im(src + '-a', 1.3, 1.6) + '</mask>' +
        '<g clip-path="url(#' + id + 'c)">' + R + c.sh + '" fill-opacity=".5" mask="url(#' + id + 'n)"/>' + R + main + '" mask="url(#' + id + 'm)"/>' + R + acc + '" mask="url(#' + id + 'k)"/></g>';
    }
    var sealArt = locked && m.soon && SEALED;
    if (sealArt) {
      // sealed with its own emblem: a chained star, the keyhole glowing faintly
      s += '<defs><radialGradient id="' + id + 'w"><stop offset="0" stop-color="#fdc761" stop-opacity=".75"/><stop offset="1" stop-color="#fdc761" stop-opacity="0"/></radialGradient></defs>' +
        emb(SEALED, '#d4cfde', '#fdc761') + '<circle class="aem-glow" cx="50" cy="' + CY + '" r="11" fill="url(#' + id + 'w)"/>';
    } else if (locked && m.soon) {
      // sealed: two crossed straps over the plate
      s += '<g clip-path="url(#' + id + 'c)">' + [-30, 30].map(function (a) { return '<g transform="rotate(' + a + ' 50 ' + CY + ')"><rect x="-20" y="' + (CY - 6.5) + '" width="140" height="13" fill="#9a6d1c"/><rect x="-20" y="' + (CY - 6.5) + '" width="140" height="13" fill="url(#' + id + 'h)"/><path d="M-20 ' + (CY - 4.6) + 'H120M-20 ' + (CY + 4.6) + 'H120" stroke="#fbc75a" stroke-opacity=".7" stroke-width=".6"/></g>'; }).join('') + '</g>' +
        '<rect x="32" y="' + (CY - 9) + '" width="36" height="18" rx="3" fill="#24212a"/>';
    }
    if (sealArt) {
    } else if (locked) {
      s += '<g' + (k === 'lockm' ? ' transform="translate(100,0) scale(-1,1)"' : '') + '><text x="50" y="' + CY + '" text-anchor="middle" dominant-baseline="central" font-family="Inter,sans-serif" font-weight="600" font-size="15" letter-spacing="1.5" fill="' + c.em + '">???</text></g>';
    } else {
      if (k === 'star') { var p = []; for (i = 0; i < 16; i++) { var r = i % 2 ? 15 : 31, a = i * Math.PI / 8 - Math.PI / 2; p.push((50 + Math.cos(a) * r).toFixed(1) + ',' + (CY + Math.sin(a) * r).toFixed(1)); } s += '<polygon points="' + p.join(' ') + '" fill="#fff" fill-opacity=".4" stroke="' + c.acc + '" stroke-opacity=".55" stroke-width=".6"/>'; }
      if (!EMB[m.id]) s += '<circle cx="50" cy="' + CY + '" r="24" fill="none" stroke="' + c.acc + '" stroke-opacity=".7" stroke-width="1.1" stroke-dasharray="5 2.5"/>' +
        '<path d="M30.95 46.74A22 22 0 0 1 50 35.74" fill="none" stroke="' + c.acc + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M69.05 68.74A22 22 0 0 1 59 77.4" fill="none" stroke="' + c.acc + '" stroke-width="2.6" stroke-linecap="round"/>';
      if (k === 'mirror') s += '<path d="M36 26 L50 50 L44 63 L53 84 M50 50 L64 42 L72 31 M44 63 L31 70" fill="none" stroke="#e9e3f2" stroke-opacity=".5" stroke-width=".8"/>';
      if (EMB[m.id]) {
        s += emb(m.id, c.em, accent(EMB[m.id], k));
      } else
      s += '<text x="51.3" y="' + (CY + 2.6) + '" text-anchor="middle" dominant-baseline="central" font-family="\'Noto Serif TC\',serif" font-weight="700" font-size="34" fill="' + c.sh + '" fill-opacity=".45">' + m.glyph + '</text>' +
        '<text x="50" y="' + (CY + 1) + '" text-anchor="middle" dominant-baseline="central" font-family="\'Noto Serif TC\',serif" font-weight="700" font-size="34" fill="' + c.em + '" stroke="' + c.sh + '" stroke-width="1.6" stroke-linejoin="round" paint-order="stroke">' + m.glyph + '</text>' +
        '<path d="M36 89h10M54 89h10" stroke="' + c.acc + '" stroke-width="1.1"/><polygon points="50,86 53,89 50,92 47,89" fill="' + c.acc + '"/>';
    }
    return svgWrap(s);
  }
  function medalEl(m, locked) { var w = document.createElement('span'); w.className = 'aem-m'; w.innerHTML = svgMedal(m, locked); return w; }
  var EMPTY = svgWrap('<polygon points="' + hexPts(55) + '" fill="#fff" fill-opacity=".2" stroke="#2b2833" stroke-opacity=".26" stroke-width=".9" stroke-dasharray="3 2.4"/><polygon points="' + hexPts(46) + '" fill="#2b2833" fill-opacity=".035"/><rect x="43" y="12" width="14" height="5" rx="1.4" fill="none" stroke="#2b2833" stroke-opacity=".2" stroke-width=".7"/><path d="M47 ' + CY + 'h6M50 ' + (CY - 3) + 'v6" stroke="#2b2833" stroke-opacity=".22" stroke-width=".8"/>');
  function el(tag, cls, text) { var d = document.createElement(tag); if (cls) d.className = cls; if (text != null) d.textContent = text; return d; }
  function qMarks(m) { var s = el('span', 'aem-q', '???'); if (m.tier === 'mirror') s.classList.add('aem-mirror'); return s; }
  function chip(k, cls) { var c = el('span', cls || 'aem-chip'); c.innerHTML = svgChip(k); return c; }

  // ---------- styles ----------
  var INK = '#2b2833';
  var css = '' +
    // the strip above the footer
    '.aem-strip{display:flex;justify-content:center;padding:0 clamp(18px,4vw,36px) clamp(18px,3vw,26px);background:#e2d2fa}' +
    '.aem-pill{display:flex;align-items:center;gap:clamp(10px,2vw,18px);max-width:100%;min-height:52px;padding:7px 8px 7px 18px;border:0;border-radius:12px;background:linear-gradient(135deg,#f7f6fa,#dedce5 60%,#d0ced9);color:' + INK + ';font:inherit;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,255,255,.75),0 0 0 1px rgba(43,40,51,.14),0 10px 24px rgba(58,43,98,.16);transition:box-shadow .3s ease,transform .3s cubic-bezier(.2,.7,.2,1)}' +
    '.aem-pill:hover{box-shadow:inset 0 0 0 1px rgba(255,255,255,.75),0 0 0 1px rgba(43,40,51,.24),0 14px 30px rgba(58,43,98,.24);transform:translateY(-1px)}' +
    '.aem-pill:focus-visible{outline:2px solid #5a3f96;outline-offset:3px}' +
    '.aem-lab{display:flex;flex-direction:column;align-items:flex-start;gap:1px;flex:none;font-family:Inter,"Noto Sans TC",sans-serif}' +
    '.aem-lab b{font-weight:600;font-size:13px;letter-spacing:.06em;color:' + INK + '}.aem-lab b:before{content:"// ";color:#8d8896;font-weight:500}' +
    '.aem-lab span{font-size:11px;letter-spacing:.12em;color:#6b6676;font-variant-numeric:tabular-nums}' +
    '.aem-row{display:flex;gap:3px;min-width:0;overflow:hidden}' +
    '.aem-chip{display:block;width:20px;height:23px;flex:none}.aem-chip svg{display:block;width:100%;height:100%}' +
    '.aem-row .aem-m{width:20px;height:23px;flex:none}' +
    '.aem-go{flex:none;display:flex;align-items:center;min-height:36px;padding:0 14px;border-radius:8px;background:linear-gradient(150deg,#fbc75a,#eb9a12);color:#2e2352;font-family:Inter,"Noto Sans TC",sans-serif;font-size:12.5px;font-weight:500;letter-spacing:.05em;white-space:nowrap}' +
    '@media (max-width:560px){.aem-row>:nth-child(n+7){display:none}.aem-go{padding:0 11px}}' +
    '@media (max-width:380px){.aem-row{display:none}}' +
    '.aem-m{display:block;position:relative}.aem-m svg,.aem-m img{display:block;width:100%;height:100%;object-fit:contain}' +
    // the case
    '.aem-case{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:clamp(0px,3vw,32px);background:rgba(22,18,34,.62);opacity:0;transition:opacity .28s ease}' +
    '.aem-case.in{opacity:1}' +
    '.aem-box{position:relative;width:min(1120px,100%);max-height:100%;overflow:auto;overscroll-behavior:contain;padding:clamp(20px,3.4vw,42px) clamp(16px,4vw,52px) clamp(20px,3vw,34px);border-radius:clamp(0px,2vw,16px);color:' + INK + ';font-family:Inter,"Noto Sans TC",sans-serif;' +
      'background:linear-gradient(150deg,transparent 0 57%,rgba(43,40,51,.17) 57%,rgba(43,40,51,.17) calc(57% + 1px),transparent calc(57% + 1px)),linear-gradient(160deg,#f2f1f6 0%,#dfdde6 52%,#cccad5 100%);box-shadow:0 30px 80px rgba(0,0,0,.45);transform:translateY(14px);transition:transform .45s cubic-bezier(.2,.7,.2,1)}' +
    '.aem-box:before{content:"";position:absolute;left:2%;top:46%;width:220px;height:170px;background:radial-gradient(rgba(43,40,51,.26) .8px,transparent 1.3px) 0 0/8px 8px;-webkit-mask:radial-gradient(closest-side,#000,transparent);mask:radial-gradient(closest-side,#000,transparent);pointer-events:none}' +
    '.aem-case.in .aem-box{transform:none}' +
    '@media (max-width:640px){.aem-case{padding:0}.aem-box{height:100%;border-radius:0}}' +
    '.aem-top{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:24px;padding-right:60px;margin-bottom:clamp(6px,1.6vw,16px)}' +
    '.aem-kick{margin:0;font-size:14px;font-weight:500;letter-spacing:.06em;color:#4a4655}.aem-kick span{color:#8d8896}' +
    '.aem-tl{margin-top:clamp(10px,2vw,20px);font-size:12px;letter-spacing:.14em;color:#5d5868}' +
    '.aem-sum{display:flex;flex-wrap:wrap;align-items:center;gap:6px clamp(14px,2.6vw,30px);margin-top:2px;padding:4px clamp(16px,2.4vw,26px) 4px 0;border-radius:999px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.5) 22%,rgba(255,255,255,.28))}' +
    '.aem-big{font-size:clamp(46px,7vw,76px);font-weight:600;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}' +
    '.aem-big small{margin-left:4px;font-size:.3em;font-weight:500;letter-spacing:0;color:#6b6676}' +
    '.aem-tc{display:flex;align-items:center;gap:8px}.aem-tc .aem-chip{width:24px;height:28px;filter:drop-shadow(0 2px 2px rgba(43,40,51,.25))}' +
    '.aem-tc span{display:flex;flex-direction:column;line-height:1.1}.aem-tc small{font-size:10px;letter-spacing:.16em;color:#6b6676}.aem-tc b{font-size:22px;font-weight:600;font-variant-numeric:tabular-nums}.aem-tc b i{font-style:normal;font-size:13px;font-weight:500;color:#8d8896}' +
    '.aem-tip{position:relative;flex:none;width:300px;margin-top:6px;padding:16px 18px 18px;border-radius:6px;background:linear-gradient(160deg,rgba(255,255,255,.9),rgba(240,238,245,.72));box-shadow:0 0 0 1px rgba(43,40,51,.1),0 10px 24px rgba(43,40,51,.12);font-size:14px;line-height:1.55}' +
    '.aem-tip b{display:block;margin-bottom:4px;font-size:16px;font-weight:600}' +
    '.aem-tip em{position:absolute;left:14px;top:-9px;padding:2px 7px;border-radius:3px;background:#fbc75a;color:#2e2352;font-style:normal;font-size:10px;font-weight:700;letter-spacing:.12em}' +
    '.aem-tip:after{content:"";position:absolute;left:18px;right:18px;bottom:8px;height:2px;background:linear-gradient(90deg,#b490ef 0 33%,#fbc75a 33% 66%,#5a3f96 66%)}' +
    '@media (max-width:860px){.aem-tip{display:none}}' +
    '.aem-tip span,.aem-read span,.aem-det p{font-weight:400}' +
    '@media (max-width:560px){.aem-sum{gap:6px 11px;padding-right:12px}.aem-big{font-size:40px}.aem-tc{gap:5px}.aem-tc .aem-chip{width:17px;height:20px}.aem-tc b{font-size:17px}.aem-tc b i{font-size:11px}.aem-tc small{font-size:9.5px;letter-spacing:.1em}}' +
    '.aem-x{position:absolute;right:clamp(12px,2.4vw,26px);top:clamp(12px,2.4vw,26px);z-index:3;width:46px;height:46px;border:0;border-radius:50%;background:' + INK + ';color:#f2f1f6;font-size:24px;line-height:1;cursor:pointer;box-shadow:0 0 0 3px rgba(255,255,255,.6)}' +
    '.aem-x:hover{background:#4a4655}.aem-x:focus-visible,.aem-btn:focus-visible{outline:2px solid #5a3f96;outline-offset:3px}' +
    // the honeycomb
    '.aem-hb{position:relative;padding:clamp(22px,3.4vw,40px) clamp(6px,2vw,28px)}' +
    '.aem-hb:before,.aem-hb:after{content:"";position:absolute;width:26px;height:26px;border:solid rgba(43,40,51,.4);pointer-events:none}' +
    '.aem-hb:before{left:0;top:0;border-width:2px 0 0 2px}.aem-hb:after{right:0;bottom:0;border-width:0 2px 2px 0}' +
    '.aem-hive{margin:0 auto}.aem-hrow{display:flex;gap:var(--hg)}' +
    '.aem-cell{width:var(--hw);height:calc(var(--hw) * 1.1547);flex:none;filter:drop-shadow(0 7px 8px rgba(43,40,51,.3));transition:transform .4s cubic-bezier(.2,.7,.2,1)}' +
    '.aem-cell:hover,.aem-cell:focus-within{transform:translateY(-5px)}' +
    '.aem-slot{position:relative;display:block;width:100%;height:100%;padding:0;border:0;background:none;cursor:pointer;-webkit-clip-path:' + HEXCLIP + ';clip-path:' + HEXCLIP + '}' +
    '.aem-slot .aem-m{width:100%;height:100%}' +
    '.aem-slot:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.6) 49%,transparent 60%) 120% 0/260% 100% no-repeat;transition:background-position .9s cubic-bezier(.2,.7,.2,1);pointer-events:none}' +
    '.aem-slot:hover:after,.aem-slot:focus-visible:after{background-position:-20% 0}.aem-slot.off:after{display:none}' +
    '.aem-slot:focus-visible{outline:none}.aem-ring{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}.aem-slot:focus-visible .aem-ring{opacity:1}' +
    '.aem-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-top:clamp(10px,2vw,18px)}' +
    '.aem-read{min-height:78px;padding:6px 0 4px 14px;border-left:3px solid #fbc75a}' +
    '.aem-read small{display:block;font-size:11px;letter-spacing:.16em;color:#6b6676}' +
    '.aem-read b{display:block;margin:3px 0;font-family:Marcellus,"Noto Serif TC",serif;font-weight:400;font-size:clamp(18px,2.4vw,22px);letter-spacing:.03em}' +
    '.aem-read span{display:block;max-width:56ch;font-size:13.5px;line-height:1.5;color:#5d5868}' +
    '.aem-code{flex:none;font:10px/1.6 ui-monospace,Consolas,Menlo,monospace;letter-spacing:.14em;color:#6b6676;text-align:right}' +
    '.aem-code:before{content:"";display:block;width:104px;height:12px;margin:0 0 5px auto;opacity:.5;background:repeating-linear-gradient(90deg,' + INK + ' 0 1px,transparent 1px 3px,' + INK + ' 3px 5px,transparent 5px 6px,' + INK + ' 6px 7px,transparent 7px 10px)}' +
    '@media (max-width:560px){.aem-code{display:none}.aem-top{padding-right:52px}.aem-kick{font-size:13px}}' +
    '.aem-tabs{display:flex;gap:4px}.aem-tab{padding:6px 12px 6px 8px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background .25s ease,box-shadow .25s ease}' +
    '.aem-tab:hover{background:rgba(255,255,255,.45)}.aem-tab[aria-pressed=true]{background:#fff;box-shadow:0 0 0 1px rgba(43,40,51,.1),0 6px 14px rgba(43,40,51,.12)}.aem-tab:focus-visible{outline:2px solid #5a3f96;outline-offset:2px}' +
    '.aem-pg{position:relative;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:-4px 0 clamp(14px,2.4vw,26px) 14px}' +
    '.aem-pgt{display:flex;align-items:baseline;gap:12px;min-width:0}.aem-pgt i{font-style:normal;font-family:Marcellus,serif;font-size:13px;letter-spacing:.2em;color:#8d8896}' +
    '.aem-pgt b{font-family:Marcellus,"Noto Serif TC",serif;font-weight:400;font-size:clamp(17px,2.2vw,21px);letter-spacing:.06em}' +
    '.aem-nav{display:flex;align-items:center;gap:8px;flex:none;font:11px ui-monospace,Consolas,Menlo,monospace;letter-spacing:.12em;color:#6b6676}' +
    '.aem-arr{width:42px;height:42px;border:0;border-radius:50%;background:rgba(255,255,255,.6);box-shadow:inset 0 0 0 1px rgba(43,40,51,.16);color:' + INK + ';font-size:17px;line-height:1;cursor:pointer;transition:background .2s ease}' +
    '.aem-arr:hover:not(:disabled){background:#fff}.aem-arr:disabled{opacity:.3;cursor:default}.aem-arr:focus-visible{outline:2px solid #5a3f96;outline-offset:2px}' +
    '.aem-hb{touch-action:pan-y}.aem-cell.empty{filter:none}.aem-cell.empty:hover{transform:none}.aem-cell.empty .aem-m{width:100%;height:100%}' +
    '.aem-sweep{position:absolute;inset:0;z-index:2;overflow:hidden;pointer-events:none}' +
    '.aem-sweep i{position:absolute;top:0;bottom:0;left:0;width:15%;opacity:0;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.45) 44%,rgba(251,199,90,.85) 50%,rgba(255,255,255,.45) 56%,rgba(255,255,255,0))}' +
    '@media (max-width:560px){.aem-tab{padding:5px 8px 5px 6px}.aem-pg{margin-left:4px}.aem-arr{width:40px;height:40px}}' +
    '.aem-glow{animation:aem-glow 3.2s ease-in-out infinite}@keyframes aem-glow{0%,100%{opacity:.35}50%{opacity:1}}' +
    '.aem-q{display:inline-block;letter-spacing:.12em}.aem-mirror{transform:scaleX(-1)}' +
    // detail
    '.aem-det{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:clamp(22px,4vw,40px);background:radial-gradient(80% 70% at 50% 38%,#f7f6fa,#dad8e2 72%,#c9c7d2);border-radius:inherit;text-align:center;opacity:0;transition:opacity .25s ease}' +
    '.aem-det.in{opacity:1}' +
    '.aem-card{position:relative;width:min(250px,58vw,36vh);aspect-ratio:100/115.47;perspective:1000px;border:0;padding:0;background:none;cursor:pointer;filter:drop-shadow(0 18px 22px rgba(43,40,51,.35))}' +
    '.aem-card:focus-visible{outline:2px solid #5a3f96;outline-offset:6px}' +
    '.aem-flip{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .75s cubic-bezier(.2,.7,.2,1)}' +
    '.aem-card.back .aem-flip{transform:rotateY(180deg)}' +
    '.aem-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;align-items:center;justify-content:center}' +
    '.aem-face .aem-m{width:100%;height:100%}' +
    '.aem-rev{transform:rotateY(180deg);flex-direction:column;gap:10px;padding:25% 15%;-webkit-clip-path:' + HEXCLIP + ';clip-path:' + HEXCLIP + ';font-family:AeLatinPunct,"Noto Serif TC",Marcellus,serif;font-size:clamp(13px,2.2vw,16px);line-height:1.6;text-wrap:balance;background:var(--rim)}' +
    '.aem-rev:before{content:"";position:absolute;inset:3.6%;z-index:-1;-webkit-clip-path:' + HEXCLIP + ';clip-path:' + HEXCLIP + ';background:var(--face)}' +
    '.aem-rev.gold{--rim:linear-gradient(#fff3c4,#c98a1e);--face:radial-gradient(circle at 35% 25%,#fff2c8,#f0b54a 60%,#c77a12);color:#4a2a03}' +
    '.aem-rev.star{--rim:linear-gradient(#fff3c4,#8a5a12);--face:radial-gradient(circle at 35% 25%,#fff2c8,#e8b9e6 55%,#9a78e4);color:#2a1f48}' +
    '.aem-rev.silver{--rim:linear-gradient(#ffffff,#a7a2b4);--face:radial-gradient(circle at 35% 25%,#ffffff,#e9e5f3 60%,#c9c3d8);color:#2f2a3d}' +
    '.aem-rev.mirror{--rim:linear-gradient(#d9d3e3,#3a2f36);--face:radial-gradient(circle at 40% 30%,#4a2232,#1a0c12 70%);color:#f2c9d1}' +
    '.aem-rev small{font-family:Inter,"Noto Sans TC",sans-serif;font-size:10.5px;letter-spacing:.14em;opacity:.7}' +
    '.aem-det h4{margin:0;max-width:24ch;font-family:Marcellus,"Noto Serif TC",serif;font-weight:400;font-size:clamp(22px,3.4vw,30px);letter-spacing:.04em;color:' + INK + ';text-wrap:balance}' +
    '.aem-det p{margin:0;max-width:46ch;font-size:14px;line-height:1.7;color:#5d5868}' +
    '.aem-acts{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}' +
    '.aem-btn{min-height:44px;padding:0 20px;border:0;border-radius:8px;background:' + INK + ';color:#f2f1f6;font:inherit;font-size:14px;letter-spacing:.04em;cursor:pointer}' +
    '.aem-btn:hover{background:#4a4655}.aem-btn.gold{background:linear-gradient(150deg,#fbc75a,#eb9a12);color:#2e2352}' +
    // toast
    '.aem-toast{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));z-index:2147483600;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);padding:8px 20px 8px 12px;border-radius:12px;background:linear-gradient(135deg,#f7f6fa,#d8d6e0);color:' + INK + ';font-family:Inter,"Noto Sans TC",sans-serif;box-shadow:0 0 0 1px rgba(43,40,51,.16),0 16px 40px rgba(0,0,0,.35);cursor:pointer;opacity:0;transform:translate(-50%,14px);transition:opacity .32s ease,transform .42s cubic-bezier(.2,.7,.2,1)}' +
    '.aem-toast.in{opacity:1;transform:translate(-50%,0)}.aem-toast.out{opacity:0;transform:translate(-50%,0);transition-duration:.2s}' +
    '.aem-toast .aem-m{width:42px;height:48px;flex:none;filter:drop-shadow(0 3px 4px rgba(43,40,51,.3));transform:rotateY(80deg);transition:transform .7s .08s cubic-bezier(.2,.7,.2,1)}' +
    '.aem-toast.in .aem-m{transform:none}' +
    '.aem-toast small{display:block;font-size:10.5px;letter-spacing:.18em;color:#8a5a12}.aem-toast small:before{content:"// ";color:#8d8896}' +
    '.aem-toast b{display:block;font-family:Marcellus,"Noto Serif TC",serif;font-weight:400;font-size:16px;letter-spacing:.03em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '@media (prefers-reduced-motion:reduce){.aem-glow{animation:none}.aem-sweep{display:none}.aem-pill,.aem-cell,.aem-box,.aem-flip,.aem-toast,.aem-toast .aem-m{transition:opacity .2s ease!important;transform:none!important}.aem-slot:after{display:none}.aem-card.back .aem-flip{transform:none!important}.aem-card.back .aem-front{visibility:hidden}.aem-card:not(.back) .aem-rev{visibility:hidden}.aem-rev{transform:none!important}}';
  function addCss() { if (document.getElementById('aem-css')) return; var s = document.createElement('style'); s.id = 'aem-css'; s.textContent = css; document.head.appendChild(s); }

  // ---------- the strip ----------
  var insts = [];
  function redraw() { insts.forEach(function (x) { x._draw(); }); if (CASE) CASE.draw(); }
  class AeMedals extends HTMLElement {
    static get observedAttributes() { return ['locale']; }
    attributeChangedCallback() { var l = this.getAttribute('locale'); if (l) LANG = l === 'en' ? 'en' : 'zh'; if (this.isConnected) { this._draw(); if (CASE) CASE.draw(); } }
    connectedCallback() { addCss(); if (insts.indexOf(this) < 0) insts.push(this); var l = this.getAttribute('locale'); if (l) LANG = l === 'en' ? 'en' : 'zh'; this.style.display = 'block'; this._draw(); }
    disconnectedCallback() { var i = insts.indexOf(this); if (i >= 0) insts.splice(i, 1); }
    _draw() {
      var L = lang(), t = T[L], n = count();
      this.innerHTML = '';
      var wrap = el('div', 'aem-strip'), b = el('button', 'aem-pill'); b.type = 'button';
      b.setAttribute('aria-label', t.open + ' · ' + t.medals + ' ' + n + ' / ' + M.length);
      var lab = el('span', 'aem-lab'); lab.append(el('b', null, t.medals), el('span', null, n + ' / ' + M.length));
      var row = el('span', 'aem-row');
      // earned first, in the order they were earned, so a narrow strip still shows them
      M.slice().sort(function (a, b) { return (got(a) || 9e15) - (got(b) || 9e15); }).forEach(function (m) { row.appendChild(got(m) ? medalEl(m, false) : chip(tierKey(m, true))); });
      b.append(lab, row, el('span', 'aem-go', t.open + ' →'));
      b.onclick = function () { openCase(); };
      wrap.appendChild(b); this.appendChild(wrap);
    }
  }

  // ---------- the case ----------
  var CASE = null;
  // honeycomb: equal rows (6, 4 or 3 across), every second row shifted half a plate
  function layout(hb, hive, cells, force) {
    var cs = getComputedStyle(hb), w = hb.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (w <= 0) return;
    var cols = w >= 760 ? 6 : w >= 470 ? 4 : 3, gap = w >= 470 ? 12 : 7;
    var hw = Math.floor(Math.min(150, (w - (cols - 1) * gap - gap / 2) / (cols + 0.5)));
    var k = cols + ':' + hw; if (!force && hive._k === k) return; hive._k = k; hive._cols = cols;
    hive.style.setProperty('--hw', hw + 'px'); hive.style.setProperty('--hg', gap + 'px');
    hive.style.width = (cols * hw + (cols - 1) * gap + (hw + gap) / 2) + 'px';
    var keep = document.activeElement, n = 0;
    hive.innerHTML = '';
    for (var i = 0; i < cells.length; i += cols, n++) {
      var r = el('div', 'aem-hrow');
      if (n % 2) r.style.marginLeft = (hw + gap) / 2 + 'px';
      if (n) r.style.marginTop = ((hw + gap) * 0.866 - hw * 1.1547) + 'px';
      cells.slice(i, i + cols).forEach(function (c, j) { c._c = j; c._r = n; r.appendChild(c); });
      hive.appendChild(r);
    }
    if (keep && hive.contains(keep) && document.activeElement !== keep) keep.focus({ preventScroll: true });
  }
  function openCase(focusId) {
    addCss();
    if (CASE) { if (focusId) CASE.detail(BY[focusId]); return; }
    if (focusId && BY[focusId]) PG = pageOf(BY[focusId]);
    var L = lang(), prevFocus = document.activeElement, html = document.documentElement, prevOv = html.style.overflow;
    var o = el('div', 'aem-case'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    var box = el('div', 'aem-box'); o.appendChild(box);
    var det = null, ro = null, relayout = null, cur = null, running = [];
    function close() {
      document.removeEventListener('keydown', key, true);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', relayout);
      o.classList.remove('in'); html.style.overflow = prevOv;
      setTimeout(function () { o.remove(); }, reduce ? 0 : 280);
      CASE = null; if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
    }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (det) hideDet(); else close(); }
      else if (!det && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); setPage(PG + (e.key === 'ArrowRight' ? 1 : -1)); }
      else if (e.key === 'Tab') {
        var f = [].slice.call(o.querySelectorAll('button')).filter(function (b) { return b.offsetParent !== null && !b.disabled && !(det && !det.contains(b)); });
        if (!f.length) return; var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    }
    function hideDet() { if (!det) return; var d = det, id = d._id; det = null; d.classList.remove('in'); setTimeout(function () { d.remove(); }, reduce ? 0 : 250); var s = box.querySelector('[data-id="' + id + '"]'); if (s) s.focus({ preventScroll: true }); }
    function lockedText(m, t) { return m.soon ? t.sealed : t.locked; }
    function showDet(m) {
      if (det) det.remove();
      L = lang(); var t = T[L], when = got(m);
      det = el('div', 'aem-det'); det._id = m.id;
      var card = el('button', 'aem-card'); card.type = 'button';
      var flip = el('span', 'aem-flip'), fr = el('span', 'aem-face aem-front'); fr.appendChild(medalEl(m, !when)); flip.appendChild(fr);
      if (when) {
        var rv = el('span', 'aem-face aem-rev ' + m.tier);
        rv.append(el('span', null, L === 'zh' ? '「' + m.zh.e + '」' : m.en.e), el('small', null, t.on + fmtDate(when, L)));
        flip.appendChild(rv);
        card.setAttribute('aria-label', t.turn);
        card.onclick = function () { card.classList.toggle('back'); };
      } else { card.disabled = true; card.style.cursor = 'default'; }
      card.appendChild(flip);
      var h = el('h4'); if (when) h.textContent = m[L].n; else h.appendChild(qMarks(m));
      var p = el('p', null, when ? t.how + (L === 'zh' ? '：' : ': ') + m[L].how : lockedText(m, t));
      var acts = el('div', 'aem-acts'), bk = el('button', 'aem-btn', '← ' + t.back); bk.type = 'button'; bk.onclick = hideDet; acts.appendChild(bk);
      if (when) { var tn = el('button', 'aem-btn gold', t.turn); tn.type = 'button'; tn.onclick = function () { card.classList.toggle('back'); }; acts.appendChild(tn); }
      det.append(card, h, p, acts);
      box.scrollTop = 0; box.appendChild(det);
      requestAnimationFrame(function () { det && det.classList.add('in'); });
      setTimeout(function () { (when ? card : bk).focus({ preventScroll: true }); }, 30);
    }
    function groupOf(m) { for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i][0] === m.g) return GROUPS[i]; }
    function emptyCell() { var c = el('div', 'aem-cell empty'); c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<span class="aem-m">' + EMPTY + '</span>'; return c; }
    function draw() {
      L = lang(); var t = T[L], keep = det && det._id;
      box.innerHTML = ''; det = null; running = [];
      o.setAttribute('aria-label', t.title);
      var x = el('button', 'aem-x', '×'); x.type = 'button'; x.setAttribute('aria-label', t.close); x.onclick = close;
      // header: title, total, one counter per page (they switch pages too), tip card
      var top = el('div', 'aem-top'), left = el('div');
      var kick = el('h2', 'aem-kick'); kick.append(el('span', null, '// '), document.createTextNode(t.title));
      var sum = el('div', 'aem-sum'), big = el('div', 'aem-big', String(count())); big.appendChild(el('small', null, '/ ' + M.length)); sum.appendChild(big);
      var tabs = el('div', 'aem-tabs');
      PAGES.forEach(function (q, pi) {
        var ms = onPage(pi), tb = el('button', 'aem-tc aem-tab'), tx = el('span'), b = el('b', null, String(count(ms)));
        tb.type = 'button'; b.appendChild(el('i', null, ' / ' + ms.length)); tx.append(el('small', null, q[L === 'zh' ? 1 : 2]), b);
        tb.append(chip(q[3]), tx); tb.onclick = function () { setPage(pi); }; tabs.appendChild(tb);
      });
      sum.appendChild(tabs);
      left.append(kick, el('div', 'aem-tl', t.total), sum);
      var tip = el('div', 'aem-tip'); tip.append(el('em', null, t.tipTag), el('b', null, t.tipH), el('span', null, t.tip));
      top.append(left, tip);
      // page bar, the plates, the light that sweeps across on a page change
      var hb = el('div', 'aem-hb'), pg = el('div', 'aem-pg'), pgt = el('div', 'aem-pgt'), nav = el('div', 'aem-nav');
      var pv = el('button', 'aem-arr', '←'), nx = el('button', 'aem-arr', '→'), pn = el('span');
      pv.type = nx.type = 'button'; pv.setAttribute('aria-label', t.prev); nx.setAttribute('aria-label', t.next);
      pv.onclick = function () { setPage(PG - 1); }; nx.onclick = function () { setPage(PG + 1); };
      nav.append(pv, pn, nx); pg.append(pgt, nav);
      var hive = el('div', 'aem-hive'), sw = el('div', 'aem-sweep'), swi = el('i'); sw.appendChild(swi);
      hb.append(pg, hive, sw);
      // swipe left / right on phones
      var sx = null, sy = 0;
      hb.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') { sx = e.clientX; sy = e.clientY; } });
      hb.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 55 && Math.abs(dy) < 45) setPage(PG + (dx < 0 ? 1 : -1)); });
      var read = el('div', 'aem-read'); read.setAttribute('aria-hidden', 'true');
      function readOut(m) {
        read.innerHTML = '';
        if (!m) { var ms = onPage(PG); read.append(el('small', null, PAGES[PG][4] + ' · ' + PAGES[PG][L === 'zh' ? 1 : 2]), el('b', null, t.pick), el('span', null, count(ms) + ' / ' + ms.length + ' · ' + t.earnedN)); return; }
        var when = got(m), g = groupOf(m);
        var nm = el('b'); if (when) nm.textContent = m[L].n; else nm.appendChild(qMarks(m));
        read.append(el('small', null, g[L === 'zh' ? 1 : 2] + (when ? ' · ' + t.on + fmtDate(when, L) : '')), nm, el('span', null, when ? t.how + (L === 'zh' ? '：' : ': ') + m[L].how : lockedText(m, t)));
      }
      function cellsFor(pi) {
        var list = onPage(pi).map(function (m) {
          var when = got(m), cell = el('div', 'aem-cell'), s = el('button', 'aem-slot' + (when ? '' : ' off')); s.type = 'button'; s.dataset.id = m.id;
          s.setAttribute('aria-label', when ? m[L].n : t.lockedName);
          s.appendChild(medalEl(m, !when));
          s.insertAdjacentHTML('beforeend', '<svg class="aem-ring" viewBox="0 0 100 ' + HH + '" preserveAspectRatio="none" aria-hidden="true"><polygon points="' + OUT + '" fill="none" stroke="#5a3f96" stroke-width="6" vector-effect="non-scaling-stroke"/></svg>');
          s.onclick = function () { showDet(m); };
          s.onmouseenter = s.onfocus = function () { readOut(m); };
          cell.appendChild(s); return cell;
        });
        while (list.length < SLOTS) list.push(emptyCell());
        return list;
      }
      function header() {
        var q = PAGES[PG];
        [].forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-pressed', i === PG ? 'true' : 'false'); });
        pgt.innerHTML = ''; pgt.append(el('i', null, q[4]), el('b', null, L === 'zh' ? q[1] + '勳章' : q[2]));
        pn.textContent = (PG + 1) + ' / ' + PAGES.length;
        pv.disabled = PG === 0; nx.disabled = PG === PAGES.length - 1;
        readOut(null);
      }
      hive.onmouseleave = function () { if (!hive.contains(document.activeElement)) readOut(null); };
      cur = { hb: hb, hive: hive, cells: cellsFor(PG), cellsFor: cellsFor, header: header, sweep: swi, pgt: pgt, pv: pv, nx: nx };
      header();
      var foot = el('div', 'aem-foot'), code = el('div', 'aem-code'); code.append(el('div', null, 'AETERNA · 28TH SU'), el('div', null, 'MEDAL CASE // ' + String(count()).padStart(2, '0') + '-' + M.length));
      foot.append(read, code);
      box.append(x, top, hb, foot);
      // lay the plates out now and whenever the box changes size
      relayout = function () { layout(hb, hive, cur.cells); };
      if (ro) ro.disconnect();
      if (window.ResizeObserver) { ro = new ResizeObserver(relayout); ro.observe(hb); } else { window.removeEventListener('resize', relayout); window.addEventListener('resize', relayout); }
      if (o.isConnected) relayout();
      if (keep) showDet(BY[keep]);
    }
    // a page change: the plates turn over in a wave that follows the direction (forward = left to right),
    // each one swapping to the new page's plate at its edge-on moment, carried by one band of light
    function settle() { if (!running.length) return; running.forEach(function (a) { try { a.cancel(); } catch (e) {} }); running = []; layout(cur.hb, cur.hive, cur.cells, true); }
    function setPage(pi) {
      if (!cur || pi === PG || pi < 0 || pi >= PAGES.length) return;
      var dir = pi > PG ? 1 : -1, was = document.activeElement;
      settle();
      var prev = cur.cells, next = cur.cellsFor(pi);
      PG = pi; cur.cells = next; cur.header();
      if (was && was.disabled) (pi ? cur.pv : cur.nx).focus({ preventScroll: true });
      if (reduce || !cur.hive.animate || prev[0]._c == null) {
        layout(cur.hb, cur.hive, next, true);
        if (cur.hive.animate) cur.hive.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
        return;
      }
      var cols = cur.hive._cols, P = 'perspective(800px) rotateY(', rows = 0;
      prev.forEach(function (old, i) {
        var nw = next[i]; nw._c = old._c; nw._r = old._r; rows = Math.max(rows, old._r);
        var col = dir > 0 ? old._c : cols - 1 - old._c, d = col * 42 + old._r * 30;
        var a = old.animate([{ transform: P + '0deg)' }, { transform: P + (88 * dir) + 'deg)' }], { duration: 170, delay: d, easing: 'cubic-bezier(.55,0,.9,.45)', fill: 'forwards' });
        running.push(a);
        a.onfinish = function () {
          if (!cur.hive.contains(old)) return;
          old.replaceWith(nw);
          running.push(nw.animate([{ transform: P + (-88 * dir) + 'deg)' }, { transform: P + '0deg)' }], { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' }));
        };
      });
      var span = (cols - 1) * 42 + rows * 30 + 450, x0 = dir > 0 ? -110 : 780, x1 = dir > 0 ? 780 : -110;
      running.push(cur.sweep.animate([{ transform: 'translateX(' + x0 + '%)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { transform: 'translateX(' + x1 + '%)', opacity: 0 }], { duration: span, easing: 'cubic-bezier(.4,0,.3,1)' }));
      cur.pgt.animate([{ opacity: 0, transform: 'translateX(' + (12 * dir) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    document.addEventListener('keydown', key, true);
    CASE = { draw: draw, detail: function (m) { if (!m) return; if (pageOf(m) !== PG) setPage(pageOf(m)); showDet(m); } };
    draw();
    html.style.overflow = 'hidden';
    document.body.appendChild(o);
    relayout();
    requestAnimationFrame(function () { o.classList.add('in'); });
    setTimeout(function () { var b = box.querySelector('.aem-x'); b && b.focus({ preventScroll: true }); }, 40);
    if (focusId) showDet(BY[focusId]);
  }

  // ---------- toast ----------
  var TQ = [], tBusy = false;
  function toast(m) { TQ.push(m); if (!tBusy) nextToast(); }
  function nextToast() {
    var m = TQ.shift(); if (!m) { tBusy = false; return; }
    tBusy = true; addCss();
    var L = lang(), t = T[L], fs = document.fullscreenElement, host = fs && !/^(CANVAS|VIDEO|IMG)$/.test(fs.tagName) ? fs : document.body;
    var d = el('div', 'aem-toast'); d.setAttribute('role', 'status');
    var tx = el('span'); tx.append(el('small', null, t.earned), el('b', null, m[L].n));
    d.append(medalEl(m, false), tx);
    var gone = false, done = function () { if (gone) return; gone = true; d.classList.remove('in'); d.classList.add('out'); setTimeout(function () { d.remove(); setTimeout(nextToast, 180); }, 220); };
    d.onclick = function () { done(); if (!document.fullscreenElement) openCase(m.id); };
    host.appendChild(d);
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('in'); }); });
    setTimeout(done, 4800);
  }

  // ---------- wiring ----------
  window.AeMedal = { give: give, add: add, tick: tick, has: has, list: M, open: openCase };
  customElements.define('ae-medals', AeMedals);
  (window.__aeMedalQ || []).forEach(function (c) { try { window.AeMedal[c[0]].apply(null, c.slice(1)); } catch (e) {} });
  window.__aeMedalQ = { push: function (c) { try { window.AeMedal[c[0]].apply(null, c.slice(1)); } catch (e) {} } };
  sync(true); night(); setInterval(night, 60000);
  window.addEventListener('ae-gold', function () { sync(false); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { S = load(); redraw(); } else sync(true); });
  // the home wordmark (any element marked data-ae-wordmark)
  document.addEventListener('click', function (e) { var w = e.target && e.target.closest && e.target.closest('[data-ae-wordmark]'); if (w) add('clicks', 20); }, true);
})();
