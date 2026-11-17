/* Unified site header behaviour: mobile drawer, account menu, signed-in state, current-page highlight.
   Display only; every real auth check happens on the server. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  /* ── Current page highlight ── */
  var MAP = {
    'index.html': 'index.html', '': 'index.html',
    'courses.html': 'courses.html', 'c.html': 'courses.html', 'c++.html': 'courses.html', 'java.html': 'courses.html',
    'javascript.html': 'courses.html', 'python.html': 'courses.html', 'r.html': 'courses.html', 'quiz.html': 'courses.html',
    'global.html': 'global.html',
    'blog.html': 'blog.html', 'blog-post.html': 'blog.html',
    'fileshare.html': 'fileshare.html',
    'team.html': 'team.html',
    'premium.html': 'premium.html'
  };
  var page = (location.pathname.split('/').pop() || 'index.html');
  var target = MAP[page];
  if (target) {
    document.querySelectorAll('nav.ish-nav .nav-links a, #mobileDrawer a').forEach(function (a) {
      if (a.getAttribute('href') === target) { a.classList.add('nav-active'); a.setAttribute('aria-current', 'page'); }
    });
  }

  /* ── Mobile drawer ── */
  var ham = $('navHamburger'), drawer = $('mobileDrawer'), closeBtn = $('drawerClose');
  function setDrawer(open) {
    if (!drawer || !ham) return;
    drawer.classList.toggle('open', open);
    ham.classList.toggle('open', open);
    ham.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (ham && drawer) {
    ham.addEventListener('click', function () { setDrawer(!drawer.classList.contains('open')); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
    drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1100) setDrawer(false); });
  }

  /* ── Account menu ── */
  var chip = $('userAvatarBtn'), dd = $('userDropdown');
  function setMenu(open) {
    if (!dd || !chip) return;
    dd.classList.toggle('open', open);
    chip.classList.toggle('open', open);
    chip.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  window.toggleDropdown = function () { if (dd) setMenu(!dd.classList.contains('open')); };
  if (chip && dd) {
    chip.addEventListener('click', function (e) { if (!dd.contains(e.target)) window.toggleDropdown(); });
    chip.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { if (!dd.contains(e.target)) { e.preventDefault(); window.toggleDropdown(); } }
    });
    document.addEventListener('click', function (e) { if (!chip.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); setDrawer(false); } });
  }

  /* ── Sign out (pages that need extra steps define window.handleLogout themselves) ── */
  if (!window.handleLogout) {
    window.handleLogout = async function () {
      setMenu(false);
      if (window.ishConfirmSignOut && !(await window.ishConfirmSignOut())) return;
      try {
        var m = await import('/js/auth.js');
        await m.signOutEverywhere({ redirect: 'index.html' });
      } catch (e) { console.error('Sign out failed:', e); }
    };
  }

  /* ── Signed-in state ── */
  function refresh() {
    var login = $('navLoginBtn');
    if (!login || !chip) return;
    var s = null;
    try { s = JSON.parse(localStorage.getItem('ish_session') || 'null'); } catch (e) { s = null; }
    if (s && s.name) {
      login.style.display = 'none';
      chip.style.display = 'flex';
      var w = String(s.name).trim().split(/\s+/);
      var set = function (id, v) { var el = $(id); if (el) el.textContent = v; };
      set('avatarInitial', w.map(function (x) { return x[0]; }).join('').slice(0, 2).toUpperCase());
      set('avatarName', w[0]);
      set('ddName', s.name);
      set('ddEmail', s.email || '');
    } else {
      login.style.display = '';
      chip.style.display = 'none';
    }
  }
  refresh();
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', refresh);
  window.ishNavRefresh = refresh;
})();
