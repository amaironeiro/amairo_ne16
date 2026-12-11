/* 天彩ねいろ公式サイト：ギャラリー・拡大表示・タブ切り替え
   画像は illust / standing / sd フォルダに 001, 002 … と連番で入れると自動で並びます。
   設定は index.html の window.SITE にあります。 */
(function () {
  'use strict';
  var SITE = window.SITE || {};
  var CAPS = SITE.captions || {};
  var GROUPS = SITE.sdGroups || [];
  /* 画像フォルダの置き場所。GitHub上で images/ の中に入れているので 'images/' にしています。
     リポジトリの一番上に置く場合は '' にします。 */
  var BASE = 'images/';
  var FOLDER = { illust: BASE + 'illust/', standing: BASE + 'standing/', sd: BASE + 'sd/' };
  var MODE = { illust: 'free', standing: 'free tall', sd: 'sq' };
  var EXTS = ['webp', 'png', 'jpg'];
  var CHUNK = 12;
  var cat = 'illust', grp = '', inGal = false;
  var G = {}, found = {}, loaded = {}, started = {};

  function keyOf(c, g) { return c === 'sd' && GROUPS.length ? 'sd/' + g : c; }
  function folderOf(c, g) { return c === 'sd' && GROUPS.length ? BASE + 'sd/' + g + '/' : FOLDER[c]; }
  function capsOf(c, g) {
    if (c === 'sd' && GROUPS.length) return (CAPS.sd && CAPS.sd[g]) || {};
    return CAPS[c] || {};
  }

  /* 001, 002, 003 … と連番の画像を、見つからなくなるまで自動で探す */
  function pad(n) { return ('00' + n).slice(-3); }
  function findOne(c, g, n, cb) {
    var e = 0;
    (function next() {
      if (e >= EXTS.length) { cb(null); return; }
      var src = folderOf(c, g) + pad(n) + '.' + EXTS[e++], im = new Image();
      im.onload = function () { cb({ src: src, n: n, w: im.naturalWidth, h: im.naturalHeight, caption: capsOf(c, g)[n] || '' }); };
      im.onerror = next;
      im.src = src;
    })();
  }
  function publish(key) {
    var list = (found[key] || []).slice();
    if (SITE.newestFirst) list.reverse();
    G[key] = list;
    if (inGal && keyOf(cat, grp) === key) render();
  }
  function load(c, g) {
    var key = keyOf(c, g);
    if (started[key]) return;
    started[key] = true; found[key] = [];
    var start = 1;
    (function chunk() {
      var res = new Array(CHUNK), left = CHUNK;
      for (var k = 0; k < CHUNK; k++) (function (k) {
        findOne(c, g, start + k, function (r) {
          res[k] = r;
          if (--left) return;
          var i = 0;
          while (i < CHUNK && res[i]) found[key].push(res[i++]);
          if (i === CHUNK) { start += CHUNK; publish(key); chunk(); }
          else { loaded[key] = true; publish(key); }
        });
      })(k);
    })();
  }

  /* SD のサブタブ（sdGroups があるときだけ） */
  var sub = null;
  if (GROUPS.length) {
    var tabsEl = document.getElementById('tabs');
    if (tabsEl) {
      sub = document.createElement('nav');
      sub.id = 'subtabs'; sub.className = 'tabs sub'; sub.setAttribute('aria-label', 'SDの種類');
      GROUPS.forEach(function (g) {
        var a = document.createElement('a');
        a.href = '#gallery-sd-' + g.id; a.setAttribute('data-g', g.id); a.textContent = g.name;
        sub.appendChild(a);
      });
      tabsEl.parentNode.insertBefore(sub, tabsEl.nextSibling);
    }
  }

  function render() {
    var tabs = document.querySelectorAll('#tabs a');
    for (var t = 0; t < tabs.length; t++) {
      if (tabs[t].getAttribute('data-c') === cat) tabs[t].setAttribute('aria-current', 'page');
      else tabs[t].removeAttribute('aria-current');
    }
    if (sub) {
      sub.hidden = cat !== 'sd';
      var sa = sub.querySelectorAll('a');
      for (var s = 0; s < sa.length; s++) {
        if (sa[s].getAttribute('data-g') === grp) sa[s].setAttribute('aria-current', 'page');
        else sa[s].removeAttribute('aria-current');
      }
    }
    var key = keyOf(cat, grp), list = G[key] || [];
    var gal = document.getElementById('gal');
    gal.textContent = '';
    gal.className = 'gal ' + MODE[cat];
    if (!list.length) {
      if (!loaded[key]) {
        var ld = document.createElement('p'); ld.className = 'note'; ld.textContent = '読み込み中…';
        gal.appendChild(ld); return;
      }
      for (var k = 0; k < 6; k++) {
        var f0 = document.createElement('figure'), p = document.createElement('div');
        p.className = 'ph'; p.textContent = 'Coming soon';
        f0.appendChild(p); gal.appendChild(f0);
      }
      return;
    }
    list.forEach(function (g, i) {
      var f = document.createElement('figure'), th = document.createElement('button');
      th.type = 'button'; th.className = 'th';
      th.setAttribute('aria-label', g.caption ? g.caption : '拡大して見る');
      th.style.backgroundImage = 'url("' + g.src + '")';
      if (cat !== 'sd' && g.w && g.h) th.style.aspectRatio = g.w + ' / ' + g.h;
      th.onclick = function () { openLb(list, i); };
      f.appendChild(th); gal.appendChild(f);
    });
  }

  var lb = null, lbKey = null;
  function closeLb() {
    if (lb) { lb.remove(); lb = null; }
    document.body.style.overflow = '';
    if (lbKey) { document.removeEventListener('keydown', lbKey); lbKey = null; }
  }
  function openLb(list, i) {
    closeLb();
    var idx = i;
    lb = document.createElement('div');
    lb.id = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', '拡大表示');
    var im = document.createElement('div'); im.className = 'lbimg';
    var cap = document.createElement('p'); cap.className = 'lbcap';
    function btn(cls, txt, label) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.textContent = txt; b.setAttribute('aria-label', label); return b;
    }
    var x = btn('lbx', '✕', '閉じる'), pv = btn('lbn lbp', '‹', '前へ'), nx = btn('lbn lbq', '›', '次へ');
    function show(n) {
      idx = (n + list.length) % list.length;
      var g = list[idx];
      im.style.backgroundImage = 'url("' + g.src + '")';
      cap.textContent = g.caption || '';
      cap.style.display = g.caption ? '' : 'none';
      pv.style.display = nx.style.display = list.length > 1 ? '' : 'none';
    }
    x.onclick = closeLb;
    pv.onclick = function (e) { e.stopPropagation(); show(idx - 1); };
    nx.onclick = function (e) { e.stopPropagation(); show(idx + 1); };
    lb.onclick = function (e) { if (e.target === lb || e.target === im) closeLb(); };
    lbKey = function (e) {
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
    };
    document.addEventListener('keydown', lbKey);
    lb.append(im, cap, x, pv, nx);
    document.body.appendChild(lb);
    document.body.style.overflow = 'hidden';
    show(i); x.focus();
  }

  /* 右クリック保存・ドラッグ・長押し保存を抑える（完全な防止ではありません） */
  document.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (t.closest && t.closest('.gal,.chara,#lb')) e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    if (e.target.closest && e.target.closest('.gal,.chara,#lb')) e.preventDefault();
  });

  /* #top / #about / #commission はトップ、#gallery-illust / #gallery-standing / #gallery-sd(-id) はギャラリー */
  function route() {
    var h = location.hash.slice(1);
    var top = document.getElementById('v-top'), gv = document.getElementById('v-gal');
    if (h.indexOf('gallery') === 0) {
      var parts = h.split('-');
      var c = parts[1] || 'illust';
      if (!MODE[c]) c = 'illust';
      var g = '';
      if (c === 'sd' && GROUPS.length) {
        g = parts.slice(2).join('-') || GROUPS[0].id;
        if (!GROUPS.some(function (x) { return x.id === g; })) g = GROUPS[0].id;
      }
      cat = c; grp = g;
      var was = inGal; inGal = true;
      top.hidden = true; gv.hidden = false;
      load(cat, grp);
      render();
      if (!was) window.scrollTo(0, 0);
    } else {
      inGal = false; gv.hidden = true; top.hidden = false;
      var el = h ? document.getElementById(h) : null;
      if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
    }
    closeLb();
  }

  var img = document.getElementById('charaImg');
  if (img) { if (SITE.chara) img.setAttribute('src', SITE.chara); img.setAttribute('draggable', 'false'); }
  window.addEventListener('hashchange', route);
  route();
})();
