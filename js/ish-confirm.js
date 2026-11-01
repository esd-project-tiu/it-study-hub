/* Small confirmation dialog, shared by every page that has a Sign out button.
   window.ishConfirm({ title, message, confirmLabel, cancelLabel, danger }) -> Promise<boolean>
   window.ishConfirmSignOut() -> Promise<boolean>
   Cancel is focused first (the safe choice); Esc, a click outside, or Cancel all resolve false. */
(function () {
  'use strict';
  if (window.ishConfirm) return;

  var CSS =
    '.ish-cf-back{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(3,4,8,.72);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .16s ease}' +
    '.ish-cf-back.in{opacity:1}' +
    '.ish-cf{width:100%;max-width:400px;background:var(--surface,#0e0f16);color:var(--text,#f0f0f8);border:1px solid var(--border2,rgba(255,255,255,.14));border-radius:14px;padding:26px 24px 20px;box-shadow:0 30px 80px rgba(0,0,0,.6);font-family:var(--ff-body,"DM Sans",system-ui,sans-serif);transform:translateY(8px) scale(.98);transition:transform .16s ease}' +
    '.ish-cf-back.in .ish-cf{transform:none}' +
    '.ish-cf h2{margin:0 0 8px;font-size:18px;font-weight:700;letter-spacing:.2px;color:var(--text,#f0f0f8)}' +
    '.ish-cf p{margin:0 0 22px;font-size:14px;line-height:1.6;color:var(--muted2,#b3b5c9)}' +
    '.ish-cf-row{display:flex;justify-content:flex-end;gap:10px}' +
    '.ish-cf button{font:600 13px/1 var(--ff-mono,"JetBrains Mono",monospace);letter-spacing:.6px;padding:11px 18px;border-radius:8px;cursor:pointer;border:1px solid var(--border2,rgba(255,255,255,.18));background:transparent;color:var(--text,#f0f0f8);transition:background .15s,border-color .15s,color .15s}' +
    '.ish-cf button:hover{border-color:var(--lime,#c8f135)}' +
    '.ish-cf button:focus-visible{outline:2px solid var(--lime,#c8f135);outline-offset:2px}' +
    '.ish-cf .ish-cf-ok{background:var(--lime,#c8f135);border-color:var(--lime,#c8f135);color:#06070a}' +
    '.ish-cf .ish-cf-ok:hover{filter:brightness(1.08)}' +
    '.ish-cf .ish-cf-ok.danger{background:#ff5d6c;border-color:#ff5d6c;color:#12060a}' +
    '@media (prefers-reduced-motion:reduce){.ish-cf-back,.ish-cf{transition:none}}';

  function addStyle() {
    if (document.getElementById('ish-cf-style')) return;
    var s = document.createElement('style'); s.id = 'ish-cf-style'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  var open = null; // only one dialog at a time

  window.ishConfirm = function (opts) {
    opts = opts || {};
    if (open) return open;
    addStyle();
    var previous = document.activeElement;
    open = new Promise(function (resolve) {
      var back = document.createElement('div'); back.className = 'ish-cf-back';
      var box = document.createElement('div'); box.className = 'ish-cf';
      box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'ish-cf-t'); box.setAttribute('aria-describedby', 'ish-cf-d');
      var h = document.createElement('h2'); h.id = 'ish-cf-t'; h.textContent = opts.title || 'Are you sure?';
      var p = document.createElement('p'); p.id = 'ish-cf-d'; p.textContent = opts.message || '';
      var row = document.createElement('div'); row.className = 'ish-cf-row';
      var no = document.createElement('button'); no.type = 'button'; no.textContent = opts.cancelLabel || 'Cancel';
      var yes = document.createElement('button'); yes.type = 'button'; yes.className = 'ish-cf-ok' + (opts.danger ? ' danger' : ''); yes.textContent = opts.confirmLabel || 'OK';
      row.appendChild(no); row.appendChild(yes);
      box.appendChild(h); box.appendChild(p); box.appendChild(row); back.appendChild(box);
      document.body.appendChild(back);
      requestAnimationFrame(function () { back.classList.add('in'); });
      no.focus();

      function done(v) {
        document.removeEventListener('keydown', onKey, true);
        back.remove(); open = null;
        if (previous && previous.focus) { try { previous.focus(); } catch (e) {} }
        resolve(v);
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); done(false); }
        else if (e.key === 'Tab') {                       // keep focus inside the dialog
          e.preventDefault();
          (document.activeElement === no ? yes : no).focus();
        }
      }
      document.addEventListener('keydown', onKey, true);
      no.addEventListener('click', function () { done(false); });
      yes.addEventListener('click', function () { done(true); });
      back.addEventListener('mousedown', function (e) { if (e.target === back) done(false); });
    });
    return open;
  };

  window.ishConfirmSignOut = function () {
    return window.ishConfirm({
      title: 'Sign out?',
      message: 'You will need to sign in again to get back to your courses and progress.',
      confirmLabel: 'Sign out',
      cancelLabel: 'Cancel',
      danger: true
    });
  };
})();
