/* Shared by index.html and journal.html: command palette, daylight theme, ambient sound. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var onHome = !!document.getElementById('projects');
  var home = function (hash) { return onHome ? hash : 'index.html' + hash; };

  /* ─── nav on secondary pages (journal): mobile toggle + highlight on the current link ─── */
  if (!onHome) (function () {
    var toggle = document.getElementById('navToggle'), links = document.getElementById('navLinks');
    if (!toggle || !links) return;
    var setMenu = function (open) { toggle.setAttribute('aria-expanded', String(open)); links.classList.toggle('is-open', open); };
    toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') !== 'true'; setMenu(open);
    if (open) links.querySelector('a').focus();
  });
  document.querySelector('.nav').addEventListener('focusout', function (e) { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.nav')) { e.preventDefault(); e.stopPropagation(); setMenu(false); }
    }, true);
    var ind = links.querySelector('.nav-ind'), cur = links.querySelector('[aria-current]');
    var move = function (a) {
      if (!ind) return;
      if (!a || innerWidth <= 900) { ind.classList.remove('on'); return; }
      ind.style.width = a.offsetWidth + 'px'; ind.style.transform = 'translateX(' + a.offsetLeft + 'px)'; ind.classList.add('on');
    };
    links.addEventListener('mouseover', function (e) { var a = e.target.closest('a'); if (a) move(a); });
    links.addEventListener('mouseleave', function () { move(cur); });
    addEventListener('resize', function () { move(cur); });
    var jump = function () { if (ind) ind.style.transition = 'none'; move(cur); if (ind) { void ind.offsetWidth; ind.style.transition = ''; } };
    jump();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(jump);
  })();

  /* ─── email: assembled at runtime so scrapers reading the HTML never see it ─── */
  var MAIL = ['ai.mukulray', 'gmail.com'].join(String.fromCharCode(64));
  document.querySelectorAll('[data-mail]').forEach(function (a) { a.href = 'mailto:' + MAIL; });
  var contactMail = document.querySelector('#contact [data-mail]'); if (contactMail) contactMail.textContent = MAIL;
  window.copyEmail = function () {
    if (navigator.clipboard) navigator.clipboard.writeText(MAIL).then(function () { toast('Email copied: ' + MAIL); }, function () { location.href = 'mailto:' + MAIL; });
    else location.href = 'mailto:' + MAIL;
  };

  /* ─── skies: Dusk (default dark) → Daybreak (light) → Midnight · Legacy (the original deep blue) ─── */
  var themeBtn = document.getElementById('themeBtn');
  var SKY = { dusk: 'Dusk', daybreak: 'Daybreak', midnight: 'Midnight · Legacy' };
  var NEXT = { dusk: 'daybreak', daybreak: 'midnight', midnight: 'dusk' };
  function sky() { return root.dataset.theme === 'light' ? 'daybreak' : (root.classList.contains('midnight') ? 'midnight' : 'dusk'); }
  function labelSky() {
    if (!themeBtn) return;
    var s = sky(), l = 'Sky: ' + SKY[s] + '. Switch to ' + SKY[NEXT[s]];
    themeBtn.setAttribute('aria-label', l); themeBtn.title = 'Sky: ' + SKY[s];
  }
  function applySky(s) {
    if (s === 'daybreak') root.dataset.theme = 'light'; else delete root.dataset.theme;
    root.classList.toggle('midnight', s === 'midnight');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = s === 'daybreak' ? '#f6f0e3' : (s === 'midnight' ? '#060913' : '#0c1019');
    try { localStorage.setItem('mr-theme', s === 'daybreak' ? 'light' : 'dark'); localStorage.setItem('mr-sky', s === 'midnight' ? 'midnight' : 'calm'); } catch (e) {}
    labelSky();
  }
  function announce(s) {
    if (s !== 'midnight') { toast('✦ ' + SKY[s]); return; }
    var first = true; try { first = !localStorage.getItem('mr-found'); localStorage.setItem('mr-found', '1'); } catch (e) {}
    toast(first ? '✦ You found the midnight sky, our original look.' : '✦ Midnight · Legacy');
  }
  function setSky(next, quiet) {
    var done = function () { applySky(next); if (!quiet) announce(next); };
    if (!document.startViewTransition || reduce || root.classList.contains('lean')) { done(); return; }
    /* circular reveal from the button */
    var r = themeBtn ? themeBtn.getBoundingClientRect() : { left: innerWidth / 2, top: 0, width: 0, height: 0 };
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('vt-theme');
    var vt = document.startViewTransition(done);
    vt.ready.then(function () {
      root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () {});
    vt.finished.then(function () { root.classList.remove('vt-theme'); }, function () { root.classList.remove('vt-theme'); });
  }
  function toggleTheme() { setSky(NEXT[sky()]); }
  window.mrSky = { get: sky, set: setSky };
  if (themeBtn) {
    themeBtn.removeAttribute('aria-pressed'); labelSky();
    themeBtn.addEventListener('click', toggleTheme);
  }

  /* ─── ambient sound: generated live with Web Audio (no files, no licensing) ─── */
  var soundBtn = document.getElementById('soundBtn');
  var ctx = null, master = null, chimeTimer = 0, playing = false;
  var NOTES = [880, 987.77, 1108.73, 1318.51, 1479.98, 1760, 1975.53]; /* A major pentatonic, high */
  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    /* shimmer: feedback delay */
    var delay = ctx.createDelay(); delay.delayTime.value = 0.42;
    var fb = ctx.createGain(); fb.gain.value = 0.38;
    var wet = ctx.createGain(); wet.gain.value = 0.32;
    delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
    master.shimmer = delay;
    /* pad: A2 E3 A3 C#4, detuned pairs through a slowly breathing low-pass */
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 820; lp.Q.value = 0.6; lp.connect(master);
    [110, 164.81, 220, 277.18].forEach(function (f, i) {
      [-7, 7].forEach(function (d) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = d;
        g.gain.value = i < 2 ? 0.055 : 0.03;
        o.connect(g); g.connect(lp); o.start();
      });
    });
    var lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 0.045; lg.gain.value = 380; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    return true;
  }
  function chime() {
    if (!playing) return;
    var t = ctx.currentTime, f = NOTES[Math.floor(Math.random() * NOTES.length)];
    [[f, 0.05, 3.6], [f * 2.01, 0.012, 1.8]].forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = p[0];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p[1], t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
      o.connect(g); g.connect(master); g.connect(master.shimmer);
      o.start(t); o.stop(t + p[2] + 0.1);
    });
    chimeTimer = setTimeout(chime, 1600 + Math.random() * 3800);
  }
  function setSound(on) {
    if (on && !ctx && !build()) return;
    playing = on;
    try { sessionStorage.setItem('mr-sound', on ? 'on' : 'off'); } catch (e) {}
    if (soundBtn) {
      soundBtn.setAttribute('aria-pressed', String(on));
      soundBtn.setAttribute('aria-label', on ? 'Turn ambient sound off' : 'Turn ambient sound on');
    }
    if (!ctx) return;
    var t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    clearTimeout(chimeTimer);
    if (on) {
      ctx.resume();
      master.gain.linearRampToValueAtTime(0.2, t + 2.5);
      chimeTimer = setTimeout(chime, 900);
    } else {
      master.gain.linearRampToValueAtTime(0, t + 0.8);
      setTimeout(function () { if (!playing) ctx.suspend(); }, 900);
    }
  }
  if (soundBtn) soundBtn.addEventListener('click', function () { setSound(!playing); });
  /* remember the choice so the ambience follows you between pages; browsers only
     allow audio after an interaction, so resume on the first click or key press */
  var wantSound = false;
  try { wantSound = sessionStorage.getItem('mr-sound') === 'on'; } catch (e) {}
  if (wantSound && soundBtn) {
    if (soundBtn) { soundBtn.setAttribute('aria-pressed', 'true'); soundBtn.setAttribute('aria-label', 'Ambient sound paused; it resumes on your next click or key press'); }
    var kick = function (e) {
      if (soundBtn && soundBtn.contains(e.target)) return; /* the button handles itself */
      ['pointerdown', 'keydown'].forEach(function (t) { document.removeEventListener(t, kick, true); });
      if (!playing) setSound(true);
    };
    ['pointerdown', 'keydown'].forEach(function (t) { document.addEventListener(t, kick, true); });
    if (soundBtn) soundBtn.addEventListener('click', function () {
      ['pointerdown', 'keydown'].forEach(function (t) { document.removeEventListener(t, kick, true); });
    });
  }
  document.addEventListener('visibilitychange', function () {
    if (!ctx || !playing) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });

  /* ─── "New" pill on the Journal nav link until the latest post has been seen ─── */
  var LATEST_POST = '2026-12-27';
  try {
    if (!onHome) localStorage.setItem('mr-journal-seen', LATEST_POST);
    else if (localStorage.getItem('mr-journal-seen') !== LATEST_POST) {
      var jl = document.querySelector('.nav-links a[href="journal.html"]');
      if (jl) jl.insertAdjacentHTML('beforeend', '<span class="new-pill">New<span class="sr-only"> posts</span></span>');
    }
  } catch (e) {}

  /* ─── resumé viewer: centred dialog on desktop, plain PDF on phones/tablets ─── */
  var CV = 'assets/Mukul_Rayana_Resume.pdf';
  var cvDirect = function () {
    return navigator.pdfViewerEnabled === false || matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  };
  var cv = document.createElement('dialog');
  cv.className = 'cv';
  cv.setAttribute('aria-labelledby', 'cvTitle');
  cv.innerHTML =
    '<div class="cv-bar"><h2 id="cvTitle">Resumé <small>Mukul Rayana · PDF</small></h2>' +
    '<div class="cv-acts"><a class="cv-btn" href="' + CV + '" download="Mukul_Rayana_Resume.pdf">Download PDF</a>' +
    '<a class="cv-btn" href="' + CV + '" target="_blank" rel="noopener">Open in new tab <span aria-hidden="true">↗</span></a>' +
    '<button type="button" class="cv-x" aria-label="Close resumé"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div></div>' +
    '<div class="cv-doc"><iframe title="Mukul Rayana resumé (PDF)" loading="lazy"></iframe></div>';
  document.body.appendChild(cv);
  var cvFrame = cv.querySelector('iframe');
  cv.querySelector('.cv-x').addEventListener('click', function () { cv.close(); });
  cv.addEventListener('click', function (e) { if (e.target === cv) cv.close(); });
  window.openResume = function () {
    if (cvDirect()) { window.open(CV, '_blank', 'noopener'); return; }
    if (!cvFrame.src) cvFrame.src = CV + '#view=FitH';
    if (!cv.open) cv.showModal();
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$="Mukul_Rayana_Resume.pdf"]');
    if (!a || cv.contains(a) || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0 || cvDirect()) return;
    e.preventDefault();
    window.openResume();
  });

  /* ─── command palette (Ctrl/⌘ K, or "/") ─── */
  var go = function (href) { return function () {
    var el = href.charAt(0) === '#' && document.querySelector(href);
    if (el) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); history.replaceState(null, '', href); }
    else location.href = href;
  }; };
  var open = function (url) { return function () { window.open(url, '_blank', 'noopener'); }; };
  var projects = ['PharmaChain', 'Irminsul', 'RECON', 'Nemesis', 'VR Generation', 'DocPilot', 'EmpathRAG', 'Promise Ledger', 'Eldervale', 'Witness', 'RoboticParry', 'Emotion-Aware NPCs'];
  var items = [
    { g: 'Navigate', t: 'Projects', run: go(home('#projects')) },
    { g: 'Navigate', t: 'Experience', run: go(home('#experience')) },
    { g: 'Navigate', t: 'Education and leadership', run: go(home('#education')) },
    { g: 'Navigate', t: 'Skills', run: go(home('#skills')) },
    { g: 'Navigate', t: 'Beyond code', run: go(home('#beyond')) },
    { g: 'Navigate', t: 'Contact', run: go(home('#contact')) },
    { g: 'Navigate', t: 'Journal', run: go('journal.html') }
  ];
  if (!onHome) items.unshift({ g: 'Navigate', t: 'Home', run: go('index.html') });
  projects.forEach(function (name, i) {
    items.push({ g: 'Projects', t: name, k: i === 11 ? 'Emotion NPCs' : '', hint: 'project', run: function () {
      if (!onHome) { location.href = 'index.html#' + (finder ? finder.slug(i) : 'projects'); return; }
      var tab = document.getElementById('tab-' + i);
      (matchMedia('(max-width: 700px) and (orientation: portrait)').matches ? document.querySelector('.stage') : document.getElementById('projects')).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      if (tab) tab.click();
    } });
  });
  items.push(
    { g: 'Links', t: 'Resumé (PDF)', hint: 'opens', run: function () { window.openResume(); } },
    { g: 'Links', t: 'GitHub', hint: 'opens', run: open('https://github.com/MukulRay1603') },
    { g: 'Links', t: 'LinkedIn', hint: 'opens', run: open('https://linkedin.com/in/mukul-rayana') },
    { g: 'Links', t: 'Hugging Face', hint: 'opens', run: open('https://huggingface.co/spaces/MukulRay') },
    { g: 'Links', t: 'PharmaChain live demo', hint: 'opens', run: open('https://ai-cargo-monitor-prod.vercel.app') },
    { g: 'Actions', t: 'Copy email address', run: function () { window.copyEmail(); } },
    { g: 'Actions', t: 'Change the sky (Dusk, Daybreak, Midnight)', run: function () { toggleTheme(); } },
    { g: 'Actions', t: 'Toggle ambient sound', run: function () { setSound(!playing); } },
    { g: 'Actions', t: 'Visual quality: auto, high, medium, light, lean', run: function () {
      var cyc = ['auto', 'high', 'medium', 'light', 'lean'], cur = 'auto';
      try { cur = localStorage.getItem('mr-fx') || 'auto'; } catch (e) {}
      var nx = cyc[(cyc.indexOf(cur) + 1) % cyc.length];
      try { if (nx === 'auto') localStorage.removeItem('mr-fx'); else localStorage.setItem('mr-fx', nx); sessionStorage.removeItem('mr-tier'); } catch (e) {}
      toast('Visual quality: ' + nx + (nx === 'auto' ? ' (picked for this device)' : '')); setTimeout(function () { location.reload(); }, 700);
    } }
  );

  var dlg = document.createElement('dialog');
  dlg.className = 'cmdk';
  dlg.setAttribute('aria-label', 'Search');
  dlg.innerHTML =
    '<div class="cmdk-in"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></g></svg>' +
    '<input type="text" role="combobox" aria-expanded="true" aria-controls="cmdkList" aria-autocomplete="list" placeholder="Search a skill, or paste a job description" autocomplete="off" spellcheck="false"></div>' +
    '<div class="cmdk-try"><p>Try</p>' + ['RAG', 'LangGraph', 'LLM evaluation', 'Reinforcement learning', 'AWS', 'FastAPI'].map(function (q) { return '<button type="button" data-q="' + q + '">' + q + '</button>'; }).join('') + '</div><p class="sr-only" role="status"></p>' +
    '<div class="cmdk-list" id="cmdkList" role="listbox" aria-label="Results"></div>' +
    '<div class="cmdk-foot" aria-hidden="true"><span>↑↓ move</span><span>Enter open</span><span>Esc close</span><span class="cmdk-priv">Runs in your browser. Nothing is sent.</span></div>';
  document.body.appendChild(dlg);
  var input = dlg.querySelector('input'), list = dlg.querySelector('.cmdk-list');
  var shown = [], active = 0;

  var status = dlg.querySelector('[role="status"]'), tries = dlg.querySelector('.cmdk-try'), finder = window.mrFind;
  function plain(x) { return x.toLowerCase().replace(/é/g, 'e'); }
  function render() {
    var raw = input.value.trim(), q = raw.toLowerCase(), found = raw && finder ? finder.find(raw) : [], long = finder && finder.isJob(raw);
    tries.hidden = !!raw;
    shown = (found || []).concat(long ? [] : items.filter(function (it) { return !q || plain(it.t + ' ' + (it.k || '') + ' ' + it.g).indexOf(plain(q)) > -1; }));
    active = Math.min(active, Math.max(0, shown.length - 1));
    var html = '', last = '';
    shown.forEach(function (it, i) {
      if (it.g !== last) { html += '<div class="cmdk-group" role="presentation">' + it.g + '</div>'; last = it.g; }
      html += '<div class="cmdk-item" role="option" id="cmdk-' + i + '" data-i="' + i + '" aria-selected="' + (i === active) + '"><span>' + it.t + '</span>' + (it.hint ? '<small>' + it.hint + '</small>' : '') + (it.d ? '<p>' + it.d + '</p>' : '') + '</div>';
    });
    list.innerHTML = html || '<p class="cmdk-empty">' + (found === null ? 'Loading…' : long ? 'No skills recognised in that text. Try a single skill, such as RAG.' : 'Nothing on this page for that. Try a related skill, or email me.') + '</p>';
    if (found && found.note && html) list.insertAdjacentHTML('afterbegin', '<p class="cmdk-note">' + found.note + '</p>');
    status.textContent = found && found.note ? list.querySelector('.cmdk-note').textContent : raw ? shown.length + (shown.length === 1 ? ' result' : ' results') : '';
    input.setAttribute('aria-activedescendant', shown.length ? 'cmdk-' + active : '');
  }
  function move(d) {
    if (!shown.length) return;
    active = (active + d + shown.length) % shown.length;
    list.querySelectorAll('.cmdk-item').forEach(function (el) { el.setAttribute('aria-selected', String(+el.dataset.i === active)); });
    var el = document.getElementById('cmdk-' + active);
    if (el) el.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', 'cmdk-' + active);
  }
  function runActive() { var it = shown[active]; if (!it) return; dlg.close(); it.run(); }
  function openPalette(e) {
    if (dlg.open) return;
    if (finder) finder.load(render);
    var ask = typeof e === 'string' ? e : '';
    input.value = ask; active = 0; render();
    dlg.showModal(); input.focus();
  }
  input.addEventListener('input', function () { active = 0; render(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); runActive(); }
  });
  list.addEventListener('mousemove', function (e) {
    var el = e.target.closest('.cmdk-item');
    if (el && +el.dataset.i !== active) { active = +el.dataset.i - 0; move(0); }
  });
  list.addEventListener('click', function (e) { var el = e.target.closest('.cmdk-item'); if (el) { active = +el.dataset.i; runActive(); } });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  document.addEventListener('keydown', function (e) {
    var typing = /input|textarea|select/i.test((e.target.tagName || '')) || e.target.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dlg.open ? dlg.close() : openPalette(); }
    else if (e.key === '/' && !typing && !dlg.open) { e.preventDefault(); openPalette(); }
  });
  /* a pasted job description keeps its words apart when the line breaks go */
  input.addEventListener('paste', function (e) {
    var t = (e.clipboardData || window.clipboardData).getData('text'); if (!/[\r\n]/.test(t)) return;
    e.preventDefault(); input.setRangeText(t.replace(/\s+/g, ' ').trim(), input.selectionStart, input.selectionEnd, 'end'); active = 0; render();
  });
  tries.addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) { input.value = b.dataset.q; active = 0; render(); input.focus(); } });
  document.addEventListener('click', function (e) {
    if (dlg.contains(e.target)) return;
    var b = e.target.closest('[data-search], .sk'); if (b) openPalette(b.dataset.q || '');
    var p = e.target.closest('[data-for]'); if (p) document.getElementById(p.dataset.for).click();
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform || '')) document.querySelectorAll('.finder kbd').forEach(function (k) { k.textContent = '\u2318 K'; });
  var shut = document.createElement('button'); shut.type = 'button'; shut.className = 'cmdk-x'; shut.setAttribute('aria-label', 'Close search'); shut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  shut.addEventListener('click', function () { dlg.close(); }); dlg.querySelector('.cmdk-in').appendChild(shut);
  if (matchMedia('(max-width: 600px)').matches) input.placeholder = 'Skill or job description';


  /* ─── gold cursor: dot + trailing ring (fine pointers, full tier) ─── */
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var dot = document.createElement('div'), ring = document.createElement('div');
    dot.className = 'cur'; ring.className = 'cur-r';
    dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring); document.body.appendChild(dot);
    var tx = -100, ty = -100, rx = -100, ry = -100, moving = false;
    function follow() {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      if (Math.abs(tx - rx) > 0.3 || Math.abs(ty - ry) > 0.3) requestAnimationFrame(follow); else moving = false;
    }
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || (!e.clientX && !e.clientY)) return;
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      if (!dot.classList.contains('on')) { dot.classList.add('on'); ring.classList.add('on'); root.classList.add('has-cursor'); }
      if (!moving) { moving = true; requestAnimationFrame(follow); }
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var h = !!e.target.closest('a, button, [role="tab"], .cmdk-item, .hobby');
      dot.classList.toggle('hover', h); ring.classList.toggle('hover', h);
    });
    document.documentElement.addEventListener('mouseleave', function () { dot.classList.remove('on'); ring.classList.remove('on'); });
    new MutationObserver(function () {
      var modal = !!document.querySelector('dialog[open]');
      root.classList.toggle('modal-open', modal);
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  }

  /* small toast for confirmations */
  var toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }
  window.mrToast = toast;
})();

/* extra shortcuts to the midnight sky for explorers: five quick clicks on the logo star, or type "midnight" */
(function () {
  var clicks = [], typed = '';
  function toggle() { if (window.mrSky) window.mrSky.set(window.mrSky.get() === 'midnight' ? 'dusk' : 'midnight'); }
  var star = document.querySelector('.logo-mark');
  if (star) star.addEventListener('click', function () {
    var now = Date.now(); clicks = clicks.filter(function (t) { return now - t < 1600; }); clicks.push(now);
    if (clicks.length >= 5) { clicks = []; toggle(); }
  });
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))) return;
    typed = (typed + e.key.toLowerCase()).slice(-8);
    if (typed === 'midnight') { typed = ''; toggle(); }
  });
})();
