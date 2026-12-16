/* Patomed | konsept v2 skriptləri (kitabxanasız) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var params = new URLSearchParams(location.search);
  var body = document.body;
  var ROOT = body.dataset.root || '/', IX = body.dataset.ix || '';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  /* "/elaqe/?forma=demo" kimi kök ünvanını bu mühitə uyğunlaşdırır */
  var EN = document.documentElement.lang === 'en';
  var T = function (az, en) { return EN ? en : az; };
  var link = function (u) {
    if (EN && /^\/(?!en\/|assets\/)/.test(u)) u = '/en' + u;
    var m = u.match(/^\/([^?#]*)(.*)$/);
    if (!m) return u;
    var p = m[1];
    if (IX && (p === '' || p.slice(-1) === '/')) p += IX;
    return ROOT + p + m[2];
  };
  var norm = function (s) { return (s || '').toLocaleLowerCase(EN ? 'en' : 'az').trim(); };
  var ICON = {
    search: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    arrow: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    x: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };

  /* Sürüşmə zamanı hover-i söndür (kartların əsməsinin qarşısı) */
  var scT = null;
  window.addEventListener('scroll', function () {
    if (!scT) body.classList.add('is-scrolling');
    clearTimeout(scT);
    scT = setTimeout(function () { body.classList.remove('is-scrolling'); scT = null; }, 160);
  }, { passive: true });

  /* Mobil menyu */
  var burger = $('#burger'), mn = $('#mn');
  var setNav = function (open) {
    mn.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    body.classList.toggle('nav-open', open);
  };
  if (burger && mn) burger.addEventListener('click', function () { setNav(!mn.classList.contains('is-open')); });
  if (mn) mn.addEventListener('click', function (e) { var l = e.target.closest('a[href*="#"]'); if (l && mn.classList.contains('is-open')) setNav(false); });
  if (mn) mn.addEventListener('click', function (e) { var l = e.target.closest('a[href*="#"]'); if (l && mn.classList.contains('is-open')) setNav(false); });

  /* Bildiriş */
  var toastEl = $('#toast'), tt;
  var toast = function (msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(tt);
    tt = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400);
  };

  /* ---------- Sorğu siyahısı (yalnız bu brauzerdə saxlanır) ---------- */
  var KEY = 'pm_sorgu';
  var read = function () { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  var list = read();
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} };
  var has = function (n) { return list.some(function (x) { return x.n === n; }); };
  var drw = $('#drw'), drwL = $('#drwL'), drwE = $('#drwE'), drwGo = $('#drwGo'), lastFocus = null;
  var renderList = function () {
    var n = list.length;
    $$('[data-list-count]').forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
    $$('[data-add]').forEach(function (b) {
      var on = has(b.dataset.add);
      b.classList.toggle('is-in', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      $('span', b).textContent = on ? T('Siyahıdadır', 'In the list') : T('Sorğuya əlavə et', 'Add to request');
    });
    if (!drwL) return;
    drwL.innerHTML = list.map(function (x, i) {
      return '<li><div><b>' + esc(x.n) + '</b><small>' + esc(x.b) + '</small></div><button type="button" data-rm="' + i + '" aria-label="' + T('Siyahıdan çıxar: ', 'Remove from list: ') + esc(x.n) + '">' + ICON.x + '</button></li>';
    }).join('');
    drwE.hidden = n > 0;
    drwGo.parentNode.hidden = n === 0;
    drwGo.href = link('/elaqe/?forma=teklif&mehsul=' + encodeURIComponent(list.map(function (x) { return x.n; }).join(', ')) + '#formalar');
  };
  var openList = function () {
    lastFocus = document.activeElement;
    drw.hidden = false;
    body.style.overflow = 'hidden';
    setTimeout(function () { $('.drw__x', drw).focus(); }, 20);
  };
  var closeList = function () {
    drw.hidden = true;
    body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      var n = add.dataset.add;
      if (has(n)) { list = list.filter(function (x) { return x.n !== n; }); toast(T('Siyahıdan çıxarıldı', 'Removed from the list')); }
      else {
        list.push({ n: n, b: add.dataset.brandName || '' });
        toast(T('Sorğu siyahısına əlavə olundu', 'Added to the request list'));
        var hb = $('.hd__list');
        if (hb) { hb.classList.remove('bump'); void hb.offsetWidth; hb.classList.add('bump'); }
      }
      save(); renderList();
      return;
    }
    var rm = e.target.closest('[data-rm]');
    if (rm) { list.splice(+rm.dataset.rm, 1); save(); renderList(); if (!list.length) $('.drw__x', drw).focus(); return; }
    if (e.target.closest('[data-list-open]')) { openList(); return; }
    if (e.target.closest('[data-list-close]')) closeList();
  });
  renderList();

  /* ---------- Axtarış pəncərəsi ---------- */
  var pal = $('#pal'), palQ = $('#palQ'), palRes = $('#palRes'), sel = -1;
  var D = window.PM || { products: [], solutions: [], pages: [] };
  var drawPal = function () {
    var q = norm(palQ.value), out = '', hits = [];
    var group = function (title, arr) {
      if (!arr.length) return;
      out += '<p class="pal__g">' + title + '</p>';
      arr.forEach(function (x) {
        hits.push(x);
        out += '<a class="pal__a" href="' + esc(x.href) + '">' + (x.icon || ICON.arrow) + '<b>' + esc(x.n) + '</b><small>' + esc(x.meta || '') + '</small></a>';
      });
    };
    var prods = D.products.filter(function (p) { return !q || norm(p.n + ' ' + p.b + ' ' + p.s + ' ' + p.t).indexOf(q) > -1; })
      .slice(0, q ? 8 : 5).map(function (p) { return { n: p.n, meta: p.b, href: link('/mehsullar/?q=' + encodeURIComponent(p.n)), icon: ICON.search }; });
    var sols = D.solutions.filter(function (s) { return !q || norm(s.n + ' ' + s.d).indexOf(q) > -1; })
      .map(function (s) { return { n: s.n, meta: s.d, href: link(s.u) }; });
    var pages = q ? D.pages.filter(function (p) { return norm(p.n).indexOf(q) > -1; }).map(function (p) { return { n: p.n, meta: T('Səhifə', 'Page'), href: link(p.u) }; }) : [];
    group(T('Məhsullar', 'Products'), prods); group(T('Həllər', 'Solutions'), sols); group(T('Səhifələr', 'Pages'), pages);
    palRes.innerHTML = out || '<p class="pal__none">' + T('Uyğun nəticə tapılmadı. Enter ilə kataloqda axtarın.', 'No matching results. Press Enter to search the catalogue.') + '</p>';
    sel = -1;
  };
  var openPal = function () {
    lastFocus = document.activeElement;
    pal.hidden = false; body.style.overflow = 'hidden';
    palQ.value = ''; drawPal();
    setTimeout(function () { palQ.focus(); }, 20);
  };
  var closePal = function () { pal.hidden = true; body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
  if (pal) {
    $('form', pal).action = link('/mehsullar/');
    $$('[data-palette-open]').forEach(function (b) { b.addEventListener('click', openPal); });
    $$('[data-palette-close]').forEach(function (b) { b.addEventListener('click', closePal); });
    pal.addEventListener('click', function (e) { if (e.target === pal) closePal(); });
    palQ.addEventListener('input', drawPal);
    palQ.addEventListener('keydown', function (e) {
      var items = $$('.pal__a', palRes);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!items.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach(function (a, i) { a.classList.toggle('is-sel', i === sel); });
        items[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && sel > -1 && items[sel]) { e.preventDefault(); location.href = items[sel].href; }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (pal && !pal.hidden) closePal();
      else if (drw && !drw.hidden) closeList();
      else if (mn && mn.classList.contains('is-open')) setNav(false);
    }
    if (e.key === '/' && pal && pal.hidden && !/input|textarea|select/i.test(e.target.tagName)) { e.preventDefault(); openPal(); }
  });

  /* ---------- Hero: baxış sahəsi ---------- */
  var hv = $('[data-viewer]');
  if (hv) {
    var tabs = $$('.hv__tab', hv), imgs = $$('.hv__img', hv), caps = $$('.hv__cap', hv), cur = 0, timer;
    var show = function (i) {
      cur = i;
      tabs.forEach(function (t, k) { t.classList.toggle('is-on', k === i); t.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      imgs.forEach(function (m, k) { m.classList.toggle('is-on', k === i); });
      caps.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
    };
    var stop = function () { clearInterval(timer); };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { stop(); show(i); });
      t.addEventListener('mouseenter', function () { stop(); show(i); });
    });
    if (!calm) timer = setInterval(function () { show((cur + 1) % tabs.length); }, 4500);
    hv.addEventListener('focusin', stop);
  }

  /* ---------- Həllər indeksi: kursoru izləyən foto ---------- */
  var fl = $('#ixFloat');
  if (fl && window.matchMedia('(hover: hover) and (min-width: 1021px)').matches && !calm) {
    var tx = 0, ty = 0, x = 0, y = 0, raf = null;
    var loop = function () {
      x += (tx - x) * .18; y += (ty - y) * .18;
      fl.style.left = x + 'px'; fl.style.top = y + 'px';
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(loop) : null;
    };
    $$('.ix__r a').forEach(function (a) {
      a.addEventListener('mouseenter', function (e) {
        fl.src = a.dataset.photo; fl.hidden = false;
        x = tx = e.clientX + 150; y = ty = e.clientY;
        requestAnimationFrame(function () { fl.classList.add('is-on'); });
      });
      a.addEventListener('mousemove', function (e) { tx = e.clientX + 150; ty = e.clientY; if (!raf) raf = requestAnimationFrame(loop); });
      a.addEventListener('mouseleave', function () { fl.classList.remove('is-on'); });
    });
  }

  /* ---------- Preparat lenti ---------- */
  $$('[data-strip]').forEach(function (s) {
    var t = $('.strip__t', s);
    var step = function (d) {
      var it = $('.sl', t), w = it ? it.getBoundingClientRect().width + 16 : 300;
      t.scrollBy({ left: d * w, behavior: calm ? 'auto' : 'smooth' });
    };
    $('[data-strip-prev]', s).addEventListener('click', function () { step(-1); });
    $('[data-strip-next]', s).addEventListener('click', function () { step(1); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
  });

  /* ---------- Servis halqası ---------- */
  var ring = $('[data-ring-wrap]');
  if (ring) {
    var rb = $$('[data-ring]', ring), rc = $$('[data-ring-c]', ring);
    var pick = function (i) {
      rb.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      rc.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
    };
    rb.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(i); });
      b.addEventListener('mouseenter', function () { pick(i); });
    });
  }

  /* ---------- Görünəndə animasiya ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- Kataloq filtri (?q=&marka=&istiqamet=&tip=) ---------- */
  var cat = $('[data-catalog]');
  if (cat) {
    var form = $('.flt', cat), cards = $$('.pc', cat), countEl = $('[data-count]', cat), empty = $('[data-empty]', cat);
    var keys = ['q', 'marka', 'istiqamet', 'tip'];
    var val = function (k) { var el = form.elements[k]; return el ? (el.value || '') : ''; };
    keys.forEach(function (k) {
      var v = params.get(k);
      if (!v) return;
      if (k === 'q') form.elements.q.value = v;
      else { var r = $('input[name="' + k + '"][value="' + CSS.escape(v) + '"]', form); if (r) r.checked = true; }
    });
    var apply = function (push) {
      var q = norm(val('q')), b = val('marka'), s = val('istiqamet'), t = val('tip'), n = 0;
      cards.forEach(function (c) {
        var ok = (!b || c.dataset.brand === b) && (!s || c.dataset.sol === s) && (!t || c.dataset.type === t) && (!q || c.dataset.search.indexOf(q) > -1);
        c.hidden = !ok;
        if (ok) { n++; c.classList.add('is-in'); }
      });
      countEl.textContent = n;
      empty.hidden = n > 0;
      if (push) {
        var p = new URLSearchParams();
        keys.forEach(function (k) { if (val(k)) p.set(k, val(k)); });
        try { history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '')); } catch (e) {}
      }
    };
    form.addEventListener('input', function () { apply(true); });
    form.addEventListener('change', function () { apply(true); });
    form.addEventListener('reset', function () { setTimeout(function () { apply(true); }, 0); });
    apply(false);
  }

  /* ---------- Müraciət formaları ---------- */
  var ftabs = $$('[data-tab]');
  if (ftabs.length) {
    var showF = function (kind, focus) {
      ftabs.forEach(function (b) {
        var on = b.dataset.tab === kind;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        $('#form-' + b.dataset.tab).hidden = !on;
        if (on && focus) b.focus();
      });
    };
    ftabs.forEach(function (b, i) {
      b.addEventListener('click', function () { showF(b.dataset.tab); });
      b.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
        if (d) { e.preventDefault(); showF(ftabs[(i + d + ftabs.length) % ftabs.length].dataset.tab, true); }
      });
    });
    var kind = params.get('forma');
    if (kind && $('#form-' + kind)) showF(kind);
    var prod = params.get('mehsul');
    if (prod) $$('[data-product]').forEach(function (i) { i.value = prod; });
  }
  $$('[data-form]').forEach(function (f) {
    var msg = $('.form__msg', f);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      $$('[required]', f).forEach(function (el) {
        var ok = el.type === 'checkbox' ? el.checked : el.value.trim() !== '';
        el.classList.toggle('is-invalid', !ok);
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !bad) bad = el;
      });
      msg.className = 'form__msg is-err';
      if (bad) { msg.textContent = T('Zəhmət olmasa, işarələnmiş sahələri doldurun.', 'Please fill in the highlighted fields.'); bad.focus(); return; }
      /* Server qoşulana qədər göndəriş uğurlu kimi göstərilmir */
      msg.textContent = T('Onlayn göndəriş hələ aktiv deyil. Müraciətinizi info@patomed.az ünvanına yazın.', 'Online sending is not active yet. Please email your request to info@patomed.az.');
    });
    f.addEventListener('input', function (e) { e.target.classList.remove('is-invalid'); });
  });
})();
