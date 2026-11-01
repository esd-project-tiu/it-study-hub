/* ══════════════════════════════════════════════════
   IT Study Hub — ish-consent.js
   Cookie and storage notice.
     • First visit: a clear card at the bottom of the page (buttons: Accept all / Essential only / Customize).
     • "Cookie settings" in any footer calls window.ishOpenConsent(): a dialog listing what is stored and why.
     • The choice is remembered in localStorage under "ish_consent": 'all' | 'essential'.

   ANALYTICS (optional, OFF until you paste a token):
     1. Cloudflare dashboard -> Analytics & Logs -> Web Analytics -> Add a site -> itstudyhub.dpdns.org
     2. Copy the "token" from the snippet it gives you and paste it below.
   Cloudflare Web Analytics sets no cookies and is loaded ONLY after the visitor allows it.
   While the token is empty the notice says plainly that no analytics are in use.
══════════════════════════════════════════════════ */
(function () {
  var ANALYTICS_TOKEN = '';           // e.g. 'a1b2c3d4e5f6...'  (public token, safe to commit)
  var KEY = 'ish_consent';            // 'all' | 'essential'
  var HAS_ANALYTICS = !!ANALYTICS_TOKEN;

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadAnalytics() {
    if (!ANALYTICS_TOKEN || document.getElementById('ish-cfba')) return;
    var s = document.createElement('script');
    s.id = 'ish-cfba'; s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: ANALYTICS_TOKEN }));
    document.head.appendChild(s);
  }

  var ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.2A9 9 0 1 1 11.8 3a4.5 4.5 0 0 0 5.2 5.2 3.4 3.4 0 0 0 4 4z"/><circle cx="8.5" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="12.5" cy="16" r="1" fill="currentColor" stroke="none"/><circle cx="15.8" cy="12.6" r="0.9" fill="currentColor" stroke="none"/></svg>';

  var css = '' +
    '.ish-c,.ish-c *{box-sizing:border-box}' +
    '.ish-c{font-family:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color:#eeeef5;line-height:1.55}' +
    /* soft shade behind the banner so it stands out, without blocking the page */
    '.ish-scrim{position:fixed;left:0;right:0;bottom:0;height:46vh;z-index:99998;pointer-events:none;background:linear-gradient(to top,rgba(2,3,8,.88),rgba(2,3,8,0));opacity:0;transition:opacity .3s}' +
    '.ish-scrim.in{opacity:1}' +
    '.ish-cb{position:fixed;left:50%;bottom:22px;width:min(780px,calc(100vw - 24px));z-index:99999;padding:22px 24px;background:linear-gradient(180deg,#12131d,#0a0a13);border:1px solid rgba(200,241,53,.6);border-radius:18px;box-shadow:0 0 0 4px rgba(200,241,53,.07),0 26px 80px rgba(0,0,0,.8),0 0 70px rgba(200,241,53,.14);opacity:0;transform:translate(-50%,18px);transition:opacity .28s,transform .28s}' +
    '.ish-cb.in{opacity:1;transform:translate(-50%,0)}' +
    '.ish-cb-top{display:flex;gap:16px;align-items:flex-start}' +
    '.ish-ico{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;color:#c8f135;background:rgba(200,241,53,.1);border:1px solid rgba(200,241,53,.35)}' +
    '.ish-c h2{margin:0 0 4px;font-size:19px;font-weight:700;letter-spacing:.2px;color:#fff}' +
    '.ish-c p{margin:0;font-size:14px;color:#c9c9d6}' +
    '.ish-c a{color:#c8f135;text-underline-offset:3px}' +
    '.ish-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;align-items:center}' +
    '.ish-c button{font:700 13px/1 "DM Sans",system-ui,sans-serif;letter-spacing:.3px;padding:0 20px;min-height:44px;border-radius:10px;border:1px solid #c8f135;cursor:pointer;transition:filter .15s,background .15s,color .15s}' +
    '.ish-c button:focus-visible,.ish-c summary:focus-visible,.ish-sw input:focus-visible+span{outline:2px solid #fff;outline-offset:2px}' +
    '.ish-c .ish-yes{background:#c8f135;color:#06070a}.ish-c .ish-yes:hover{filter:brightness(1.08)}' +
    '.ish-c .ish-no{background:transparent;color:#c8f135}.ish-c .ish-no:hover{background:rgba(200,241,53,.1)}' +
    '.ish-c .ish-link{margin-left:auto;background:none;border:0;color:#b6b8cc;text-decoration:underline;text-underline-offset:3px;padding:0 4px;font-weight:600}.ish-c .ish-link:hover{color:#fff}' +
    /* preferences dialog */
    '.ish-back{position:fixed;inset:0;z-index:100001;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,4,8,.78);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);opacity:0;transition:opacity .18s}' +
    '.ish-back.in{opacity:1}' +
    '.ish-pf{width:100%;max-width:640px;max-height:min(88vh,760px);overflow:auto;background:#0d0e17;border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:26px 26px 22px;box-shadow:0 30px 90px rgba(0,0,0,.7)}' +
    '.ish-pf-head{display:flex;align-items:flex-start;gap:14px}' +
    '.ish-pf-head .ish-x{margin-left:auto;flex:none;min-height:36px;width:36px;padding:0;border-color:rgba(255,255,255,.2);background:transparent;color:#d6d7e6;font-size:20px;line-height:1}' +
    '.ish-status{display:inline-block;margin-top:10px;padding:5px 11px;border-radius:999px;font:600 11px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.8px;text-transform:uppercase;color:#c8f135;background:rgba(200,241,53,.08);border:1px solid rgba(200,241,53,.28)}' +
    '.ish-cat{margin-top:14px;padding:16px 18px;border:1px solid rgba(255,255,255,.1);border-radius:14px;background:rgba(255,255,255,.025)}' +
    '.ish-cat-top{display:flex;align-items:center;gap:12px}' +
    '.ish-cat-top h3{margin:0;font-size:15px;font-weight:700;color:#fff}' +
    '.ish-badge{margin-left:auto;font:600 10px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.8px;text-transform:uppercase;padding:5px 9px;border-radius:999px;color:#c8f135;background:rgba(200,241,53,.1);border:1px solid rgba(200,241,53,.3);white-space:nowrap}' +
    '.ish-badge.muted{color:#b6b8cc;background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.14)}' +
    '.ish-cat>p{margin-top:8px;font-size:13.5px}' +
    '.ish-c details{margin-top:10px}' +
    '.ish-c summary{cursor:pointer;font-size:12.5px;font-weight:600;color:#c8f135;list-style:none;display:inline-block}.ish-c summary::-webkit-details-marker{display:none}' +
    '.ish-c summary::before{content:"+ "}.ish-c details[open] summary::before{content:"\\2212 "}' +
    '.ish-c ul{margin:10px 0 0;padding:0;list-style:none;display:grid;gap:8px}' +
    '.ish-c li{font-size:12.5px;color:#b6b8cc;padding-left:12px;border-left:2px solid rgba(200,241,53,.35)}' +
    '.ish-c li b{color:#eeeef5;font-weight:600}.ish-c code{font:12px "JetBrains Mono",ui-monospace,monospace;color:#e9ff9a}' +
    '.ish-sw{position:relative;margin-left:auto;display:inline-block;width:46px;height:26px;flex:none}' +
    '.ish-sw input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer;z-index:1;width:100%;height:100%}' +
    '.ish-sw span{position:absolute;inset:0;border-radius:999px;background:#2a2c3b;border:1px solid rgba(255,255,255,.18);transition:background .18s}' +
    '.ish-sw span::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .18s}' +
    '.ish-sw input:checked+span{background:#c8f135;border-color:#c8f135}.ish-sw input:checked+span::after{transform:translateX(20px);background:#06070a}' +
    '.ish-sw input:disabled{cursor:not-allowed}.ish-sw input:disabled+span{opacity:.45}' +
    '.ish-foot{margin-top:20px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
    'body.ish-consent-open .sticky-cta{display:none!important}' +
    '@media (max-width:560px){.ish-cb{bottom:10px;padding:18px 16px}.ish-cb-top{gap:12px}.ish-ico{width:40px;height:40px}.ish-row button,.ish-foot button{flex:1 1 100%}.ish-c .ish-link{margin:2px auto 0}.ish-pf{padding:20px 16px}}' +
    '@media (prefers-reduced-motion:reduce){.ish-cb,.ish-back,.ish-scrim{transition:none}}';

  function addCss() {
    if (document.getElementById('ish-consent-css')) return;
    var st = document.createElement('style'); st.id = 'ish-consent-css'; st.textContent = css; document.head.appendChild(st);
  }

  /* ───────── the banner (first visit) ───────── */
  function closeBanner() {
    ['ish-consent', 'ish-scrim'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    document.body.classList.remove('ish-consent-open');
  }
  function choose(v) {
    set(v); closeBanner(); closePrefs(true);
    if (v === 'all') loadAnalytics();
  }

  function openBanner() {
    if (document.getElementById('ish-consent')) return;
    addCss();
    var scrim = document.createElement('div'); scrim.id = 'ish-scrim'; scrim.className = 'ish-scrim';
    var b = document.createElement('div');
    b.id = 'ish-consent'; b.className = 'ish-c ish-cb'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookie and storage notice');
    b.innerHTML =
      '<div class="ish-cb-top"><div class="ish-ico">' + ICON + '</div><div>' +
      '<h2>Cookies &amp; your privacy</h2>' +
      '<p>We use essential cookies and local storage to keep you signed in and to save your progress. We don\u2019t use advertising or cross-site tracking.' +
      (HAS_ANALYTICS ? ' With your OK we also count visits with privacy-friendly analytics.' : '') +
      ' <a href="privacypolicy.html">Privacy policy</a></p></div></div>' +
      '<div class="ish-row">' +
      (HAS_ANALYTICS
        ? '<button type="button" class="ish-yes" id="ish-all">Accept all</button><button type="button" class="ish-no" id="ish-ess">Essential only</button><button type="button" class="ish-link" id="ish-cust">Customize</button>'
        : '<button type="button" class="ish-yes" id="ish-ess">Got it</button><button type="button" class="ish-no" id="ish-cust">See what\u2019s stored</button>') +
      '</div>';
    document.body.appendChild(scrim); document.body.appendChild(b);
    document.body.classList.add('ish-consent-open');
    requestAnimationFrame(function () { scrim.classList.add('in'); b.classList.add('in'); });
    var all = document.getElementById('ish-all'); if (all) all.addEventListener('click', function () { choose('all'); });
    document.getElementById('ish-ess').addEventListener('click', function () { choose('essential'); });
    document.getElementById('ish-cust').addEventListener('click', openPrefs);
  }

  /* ───────── the settings dialog ───────── */
  var prefs = null, prevFocus = null;

  function closePrefs(saved) {
    if (!prefs) return;
    document.removeEventListener('keydown', prefs.onKey, true);
    prefs.back.remove(); prefs = null;
    var banner = document.getElementById('ish-consent'); if (banner) banner.style.display = '';
    if (!saved && prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e) {} }
  }

  function statusText() {
    var c = get();
    return c === 'all' ? 'Your choice: essential + analytics' : c === 'essential' ? 'Your choice: essential only' : 'No choice saved yet';
  }

  function openPrefs() {
    if (prefs) return;
    addCss();
    prevFocus = document.activeElement;
    var banner = document.getElementById('ish-consent'); if (banner) banner.style.display = 'none';

    var back = document.createElement('div'); back.className = 'ish-c ish-back';
    var box = document.createElement('div'); box.className = 'ish-pf';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'ish-pf-t');
    box.innerHTML =
      '<div class="ish-pf-head"><div class="ish-ico">' + ICON + '</div><div>' +
      '<h2 id="ish-pf-t">Cookie settings</h2>' +
      '<p>Choose what we may store in your browser. Essential items keep the site working and can\u2019t be switched off.</p>' +
      '<span class="ish-status" id="ish-status">' + statusText() + '</span></div>' +
      '<button type="button" class="ish-x" id="ish-x" aria-label="Close cookie settings">\u00d7</button></div>' +

      '<div class="ish-cat"><div class="ish-cat-top"><h3>Essential</h3><span class="ish-badge">Always on</span></div>' +
      '<p>Needed to sign you in, keep your progress and protect the site and payments. Without these the site can\u2019t work.</p>' +
      '<details><summary>What\u2019s stored</summary><ul>' +
      '<li><b>Sign-in.</b> Firebase keeps you signed in, and <code>ish_session</code> remembers your signed-in profile so pages load faster.</li>' +
      '<li><b>Your progress.</b> Completed modules and quiz passes (<code>ish_c_done</code>, <code>ish_java_done</code> and the other languages), plus <code>itstudyhub_solved</code> and <code>itstudyhub_history</code> for practice problems.</li>' +
      '<li><b>Security checks.</b> Cloudflare Turnstile and Google reCAPTCHA (through Firebase App Check) run on sign-in and requests to stop bots. They may set their own technical cookies.</li>' +
      '<li><b>Payments.</b> Razorpay loads only when you open checkout, and handles your payment details itself.</li>' +
      '<li><b>Your choice.</b> <code>ish_consent</code> remembers what you pick here.</li>' +
      '</ul></details></div>' +

      '<div class="ish-cat"><div class="ish-cat-top"><h3>Analytics</h3>' +
      (HAS_ANALYTICS ? '' : '<span class="ish-badge muted">Not in use</span>') +
      '<label class="ish-sw" aria-label="Allow analytics"><input type="checkbox" id="ish-an"' + (get() === 'all' ? ' checked' : '') + (HAS_ANALYTICS ? '' : ' disabled') + '><span></span></label></div>' +
      '<p>' + (HAS_ANALYTICS
        ? 'Lets us count visits and see which pages help students, using Cloudflare Web Analytics. It sets no cookies and is never used for advertising. It loads only if you switch it on.'
        : 'We don\u2019t run any analytics right now. If we add privacy-friendly analytics later (Cloudflare Web Analytics: no cookies, no advertising), it will stay off until you switch it on here.') + '</p></div>' +

      '<div class="ish-foot">' +
      (HAS_ANALYTICS
        ? '<button type="button" class="ish-yes" id="ish-save">Save my choices</button><button type="button" class="ish-no" id="ish-pall">Accept all</button><button type="button" class="ish-no" id="ish-pess">Essential only</button>'
        : '<button type="button" class="ish-yes" id="ish-pess">Save and close</button>') +
      '<a href="privacypolicy.html" style="margin-left:auto;font-size:13px">Privacy policy</a></div>';
    back.appendChild(box); document.body.appendChild(back);
    requestAnimationFrame(function () { back.classList.add('in'); });

    function focusables() { return Array.prototype.slice.call(box.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),summary')); }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); closePrefs(false); }
      else if (e.key === 'Tab') {
        var f = focusables(); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    prefs = { back: back, onKey: onKey };
    document.addEventListener('keydown', onKey, true);
    back.addEventListener('mousedown', function (e) { if (e.target === back) closePrefs(false); });
    box.querySelector('#ish-x').addEventListener('click', function () { closePrefs(false); });
    var save = box.querySelector('#ish-save'); if (save) save.addEventListener('click', function () { choose(box.querySelector('#ish-an').checked ? 'all' : 'essential'); });
    var pall = box.querySelector('#ish-pall'); if (pall) pall.addEventListener('click', function () { choose('all'); });
    box.querySelector('#ish-pess').addEventListener('click', function () { choose('essential'); });
    box.querySelector('#ish-x').focus();
  }

  /* "Cookie settings" in the footer opens the settings dialog. */
  window.ishOpenConsent = openPrefs;

  function init() {
    var c = get();
    if (c === 'all') loadAnalytics();
    if (!c) openBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
