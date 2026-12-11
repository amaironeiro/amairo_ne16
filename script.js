/* 天彩ねいろ公式サイト：ギャラリー・拡大表示・タブ切り替え
   画像の一覧は index.html の window.SITE にあります。 */
(function () {
  'use strict';
  var SITE = window.SITE || { chara: '', gallery: {} };
  var G = SITE.gallery || {};
  ['illust', 'standing', 'sd'].forEach(function (k) { if (!G[k]) G[k] = []; });
  var MODE = { illust: 'free', standing: 'free tall', sd: 'sq' };
  var cat = 'illust', inGal = false;

  function render(c) {
    var tabs = document.querySelectorAll('#tabs a');
    for (var t = 0; t < tabs.length; t++) {
      if (tabs[t].getAttribute('data-c') === c) tabs[t].setAttribute('aria-current', 'page');
      else tabs[t].removeAttribute('aria-current');
    }
    var gal = document.getElementById('gal');
    gal.textContent = '';
    gal.className = 'gal ' + MODE[c];
    var list = G[c];
    if (!list.length) {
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
      if (c !== 'sd') {
        var pi = new Image();
        pi.onload = function () { th.style.aspectRatio = pi.naturalWidth + ' / ' + pi.naturalHeight; };
        pi.src = g.src;
      }
      th.onclick = function () { openLb(c, i); };
      f.appendChild(th); gal.appendChild(f);
    });
  }

  var lb = null, lbKey = null;
  function closeLb() {
    if (lb) { lb.remove(); lb = null; }
    document.body.style.overflow = '';
    if (lbKey) { document.removeEventListener('keydown', lbKey); lbKey = null; }
  }
  function openLb(c, i) {
    closeLb();
    var list = G[c], idx = i;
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

  /* #top / #about / #commission はトップ、#gallery-illust などはギャラリー */
  function route() {
    var h = location.hash.slice(1);
    var top = document.getElementById('v-top'), gv = document.getElementById('v-gal');
    if (h.indexOf('gallery') === 0) {
      var c = h.split('-')[1] || 'illust';
      if (!G[c]) c = 'illust';
      cat = c;
      var was = inGal; inGal = true;
      top.hidden = true; gv.hidden = false;
      render(cat);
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
