(function () {
  var d = document, root = d.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('lean');
  /* one picture at a time carries the name "cover" between pages */
  function carry(el) { d.querySelectorAll('.cover,.mark').forEach(function (x) { x.style.viewTransitionName = x === el ? 'cover' : 'none'; }); }
  function plain(e) { return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey; }
  if (still) addEventListener('pagereveal', function (e) { if (e.viewTransition) e.viewTransition.skipTransition(); });

  /* star layers drift at three speeds on scroll */
  if (!still) {
    var st = d.querySelectorAll('.cosmos .st'), K = [0.03, 0.08, 0.16], H = [320, 560, 900], tk = false;
    addEventListener('scroll', function () {
      if (tk) return; tk = true;
      requestAnimationFrame(function () { st.forEach(function (el, i) { el.style.transform = 'translate3d(0,' + (-((scrollY * K[i]) % H[i])).toFixed(2) + 'px,0)'; }); tk = false; });
    }, { passive: true });
  }

  var toc = d.querySelector('.toc');
  if (toc) {
    var rows = [].slice.call(toc.children), plate = d.querySelector('.plate .cover'), note = d.querySelector('.plate-note');
    var cur = 0, wipe, t, seen = {}, pics = [plate.querySelector('img')], pc = matchMedia('(min-width:68.75em) and (hover:hover)');
    /* PC: where each strip's words end, so its picture starts after them. Phones: the path runs from the first seal to the last. */
    var mid = function (r) { return r.offsetTop + r.offsetHeight / 2; };
    var place = function () {
      var a = mid(rows[pc.matches ? 0 : 1]), m = mid(rows[cur]); toc.style.setProperty('--y', (m - a) + 'px');
      if (pc.matches) { var low = plate.getBoundingClientRect().bottom - toc.getBoundingClientRect().top; toc.style.setProperty('--la', low + 'px'); toc.style.setProperty('--lh', Math.max(0, m - low) + 'px'); }
    };
    var spots = []; /* where the rows stand, measured once per layout and not while scrolling */
    var fit = function () {
      if (pc.matches) {
        var ends = rows.map(function (r) { var k = r.querySelector('.mark'), w = 0; r.querySelectorAll('.n,.r').forEach(function (x) { w = Math.max(w, x.offsetLeft + x.offsetWidth * (x.className === 'n' ? 1.07 : 1)); }); return Math.round(w - k.parentNode.offsetLeft + 26); /* the chosen name grows a little */ });
        rows.forEach(function (r, i) { r.style.setProperty('--t', ends[i] + 'px'); });
      } else {
        var top = mid(rows[1]), end = toc.offsetHeight - mid(rows[rows.length - 1]);
        toc.style.setProperty('--t0', top + 'px'); toc.style.setProperty('--t1', end + 'px');
      }
      var t0 = toc.getBoundingClientRect().top + scrollY; spots = rows.map(function (r) { return [t0 + r.offsetTop, t0 + r.offsetTop + r.offsetHeight]; });
      place();
    };
    var pic = function (i) {
      if (pics[i]) return pics[i];
      var m = pics[i] = new Image(); m.alt = ''; m.sizes = pics[0].sizes; m.srcset = rows[i].dataset.set;
      if (rows[i].dataset.py) m.style.setProperty('--py', rows[i].dataset.py);
      return m;
    };
    var words = function (r, a) { plate.href = a.href; note.querySelector('.kind time').textContent = r.querySelector('time').textContent; note.querySelector('.kind span').textContent = r.dataset.kind; note.querySelector('.sum').textContent = r.querySelector('.sum').textContent; };
    var pick = function (i, now) {
      if (i < 0 || i === cur) return;
      var r = rows[i], a = r.querySelector('a');
      rows[cur].classList.remove('is-on'); r.classList.add('is-on'); r.classList.toggle('draw', !now); cur = i; place();
      if (!pc.matches) return;
      words(r, a); note.classList.remove('in'); if (!now) { void note.offsetWidth; note.classList.add('in'); }
      var m = pic(i), put = function () {
        if (cur !== i || !pc.matches) return;
        /* the new picture starts exactly where the chosen strip meets the large one */
        var p = plate.getBoundingClientRect(), b = r.getBoundingClientRect(), y = Math.max(0, Math.min(p.height - 24, b.top - p.top)), z = Math.min(b.height / p.height, .9);
        m.style.setProperty('--a', y.toFixed(1) + 'px'); m.style.setProperty('--b', Math.max(0, p.height - y - b.height).toFixed(1) + 'px');
        plate.style.setProperty('--z', z.toFixed(4)); plate.style.setProperty('--o', (y / (1 - z)).toFixed(1) + 'px');
        /* a picture that is still on show underneath comes straight back; a new one opens, and the others stay until it has really finished */
        var open = !now && !still && m.parentNode !== plate;
        m.className = ''; plate.classList.remove('go'); void m.offsetWidth; m.className = open ? 'slit' : ''; plate.classList.toggle('go', open); plate.appendChild(m); clearTimeout(wipe);
        var clear = function () { if (cur === i) [].slice.call(plate.querySelectorAll('img')).forEach(function (o) { if (o !== m) o.remove(); }); };
        m.onanimationend = open ? clear : null; if (!open) clear(); else wipe = setTimeout(clear, 4000);
      };
      if (now) put(); else m.decode().then(put, put);
      if (!now && !seen[i]) { seen[i] = 1; var l = d.createElement('link'); l.rel = 'prefetch'; l.href = a.href; d.head.appendChild(l); }
    };
    var at = function (e) { var r = e.target.closest('.row'); return r ? rows.indexOf(r) : -1; };
    toc.addEventListener('pointerover', function (e) { if (e.pointerType !== 'mouse') return; var i = at(e); clearTimeout(t); t = setTimeout(function () { pick(i); }, 90); });
    toc.addEventListener('pointerleave', function () { clearTimeout(t); });
    toc.addEventListener('focusin', function (e) { pick(at(e)); });
    /* the chosen row goes into the address, so Back and "Journal" return to it */
    var settle = function (i) {
      root.classList.add('settled', 'back'); pick(i, true);
      if (pc.matches) { var m = pic(i); m.className = ''; plate.appendChild(m); [].slice.call(plate.querySelectorAll('img')).forEach(function (o) { if (o !== m) o.remove(); }); }
      carry(pc.matches || i === 0 ? plate : rows[i].querySelector('.mark'));
    };
    d.addEventListener('click', function (e) {
      var a = e.target.closest('.toc a,.plate a'); if (!a || !plain(e)) return;
      var i = a.closest('.row') ? at(e) : pc.matches ? cur : 0; clearTimeout(t); settle(i); history.replaceState(null, '', '#' + rows[i].id);
    });
    addEventListener('pageshow', function (e) { if (e.persisted) setTimeout(function () { root.classList.remove('settled'); }, 600); });
    var h = rows.findIndex(function (r) { return '#' + r.id === location.hash; });
    if (h > -1) { settle(h); var nav = performance.getEntriesByType('navigation')[0]; if (!nav || nav.type !== 'back_forward') rows[h].scrollIntoView({ behavior: 'instant', block: 'start' }); setTimeout(function () { root.classList.remove('settled'); }, 600); }
    pc.addEventListener('change', function () { var k = pc.matches ? cur : 0, m = pic(k); clearTimeout(wipe); m.className = ''; plate.appendChild(m); [].slice.call(plate.querySelectorAll('img')).forEach(function (o) { if (o !== m) o.remove(); }); words(rows[k], rows[k].querySelector('a')); fit(); });
    addEventListener('resize', fit); fit(); if (d.fonts) d.fonts.ready.then(fit);
    /* phones and tablets: the light walks down the path with the page and rests on the row being read */
    var ask = false, home = null, walk = function () {
      ask = false; if (pc.matches) return;
      if (root.classList.contains('settled')) { home = scrollY; return; }
      if ((home !== null && Math.abs(scrollY - home) < 70) || toc.querySelector('a:focus-visible')) return;
      home = null; /* back from an article: its seal stays lit until the page really moves */
      var H = innerHeight, y = H * 0.56 + Math.max(0, H * 0.3 - (root.scrollHeight - H - scrollY)), best = 0, far = 1e9;
      y += scrollY; spots.forEach(function (s, i) { var k = y < s[0] ? s[0] - y : y > s[1] ? y - s[1] : 0; if (k < far) { far = k; best = i; } });
      pick(best);
    };
    addEventListener('scroll', function () { if (!ask) { ask = true; requestAnimationFrame(walk); } }, { passive: true });
    /* the other covers load quietly once the page is ready, so choosing a name never waits */
    if (pc.matches && !root.classList.contains('lean')) addEventListener('load', function () { setTimeout(function () { rows.forEach(function (r, i) { pic(i); }); }, 600); });
  }
  var next = d.querySelector('.next');
  if (next) next.addEventListener('click', function (e) { if (plain(e)) carry(next.querySelector('.cover')); });

  /* picture strips */
  d.querySelectorAll('.film').forEach(function (f) {
    var ol = f.querySelector('ol'), n = ol.children.length, out = f.querySelector('.film-n'), b = f.querySelectorAll('button');
    var step = function () { return ol.children[1].offsetLeft - ol.children[0].offsetLeft; };
    var now = function () { return ol.scrollLeft + ol.clientWidth >= ol.scrollWidth - 4 ? n - 1 : Math.round(ol.scrollLeft / step()); };
    var last = -1, show = function () { var i = now(); if (i === last) return; last = i; out.textContent = (i + 1) + ' of ' + n; b[0].setAttribute('aria-disabled', i === 0); b[1].setAttribute('aria-disabled', i === n - 1); };
    b[0].onclick = function () { ol.scrollBy({ left: -step(), behavior: still ? 'auto' : 'smooth' }); };
    b[1].onclick = function () { ol.scrollBy({ left: step(), behavior: still ? 'auto' : 'smooth' }); };
    ol.addEventListener('scroll', show, { passive: true }); show();
    ol.addEventListener('focusin', function (e) { var li = e.target.closest('li'); if (li && e.target.matches(':focus-visible')) ol.scrollTo({ left: li.offsetLeft - ol.children[0].offsetLeft, behavior: still ? 'auto' : 'smooth' }); });
  });
})();
