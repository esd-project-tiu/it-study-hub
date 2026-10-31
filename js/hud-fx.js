/* ══════════════════════════════════════════════════════════════
   IT Study Hub — hud-fx.js
   Small effects for the HUD pages (global.html, profile.html):
     • cursor spotlight inside panels (premium tiers only draw it)
     • window.hudPassStage(host, opts) — the Premium / Elite member pass + perks panel
   No data is fetched here. Everything shown is passed in by the page.
══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  if (fine && !reduce) {
    document.addEventListener('pointermove', function (e) {
      var t = e.target;
      var p = t && t.closest ? t.closest('.hud-panel') : null;
      if (!p) return;
      var r = p.getBoundingClientRect();
      p.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      p.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var CREST = {
    campus: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 4 L27 10.5 L14 17 L1 10.5 Z" fill="rgba(45,212,191,0.18)" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><path d="M7 14 V19.2 C7 20.8 10 22.6 14 22.6 C18 22.6 21 20.8 21 19.2 V14" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 11.5 V18" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><circle cx="26" cy="19.4" r="1.2" fill="currentColor"/></svg>',
    premium: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><polygon points="14,1 17.5,10.5 27,10.5 19.5,16.5 22.5,26 14,20.5 5.5,26 8.5,16.5 1,10.5 10.5,10.5" fill="rgba(247,201,72,0.18)" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><path d="M14 6 L10 18 L13 18 L10 23 L19 13 L15 13 Z" fill="currentColor"/></svg>',
    elite: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="12" fill="rgba(232,180,255,0.1)" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"/><circle cx="14" cy="14" r="8" fill="rgba(232,180,255,0.08)" stroke="currentColor" stroke-width=".5" opacity=".6"/><polygon points="14,6 16.5,11.5 22,11.5 17.5,15 19.5,21 14,17.5 8.5,21 10.5,15 6,11.5 11.5,11.5" fill="currentColor"/><circle cx="14" cy="2" r="1.4" fill="currentColor"/><circle cx="14" cy="26" r="1.4" fill="currentColor"/></svg>'
  };

  var TIER_LABEL = { elite: 'ELITE', premium: 'PREMIUM', campus: 'CAMPUS' };
  var TIER_NAME  = { elite: 'Elite', premium: 'Premium', campus: 'Campus' };

  function bindTilt(card) {
    if (!fine || reduce) return;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', ((x - 0.5) * 16).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - y) * 12).toFixed(2) + 'deg');
      card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      card.classList.add('live');
    });
    card.addEventListener('pointerleave', function () {
      card.style.removeProperty('--ry'); card.style.removeProperty('--rx');
      card.classList.remove('live');
    });
  }

  /* opts: { tier:'premium'|'elite'|'campus', institution (optional, campus pass), name, planName, validity, rank, xp, level,
             title, desc, links:[{href,label,primary}] }  → returns { set(key, value) } */
  window.hudPassStage = function (host, o) {
    if (!host) return null;
    host.textContent = '';
    host.className = (host.className.replace(/\bpass-stage\b/, '') + ' pass-stage').trim();

    var card = h('div', 'pass'); card.setAttribute('data-tier', o.tier);
    var top = h('div', 'pass-top');
    top.appendChild(h('span', 'pass-brand', 'IT STUDY HUB'));
    top.appendChild(h('span', 'pass-tier', TIER_LABEL[o.tier] || 'PREMIUM'));
    var crest = h('div', 'pass-crest'); crest.innerHTML = CREST[o.tier] || CREST.premium;
    var name = h('div', 'pass-name', o.name || 'Student');
    var inst = o.institution ? h('div', 'pass-inst', o.institution) : null;
    var meta = h('div', 'pass-meta');
    [['plan', 'Plan', o.planName || '—'], ['validity', 'Valid', o.validity || '—'], ['rank', 'Rank', o.rank || '#—'], ['xp', 'XP', o.xp || '0'], ['level', 'Level', o.level || '1']].forEach(function (f) {
      var c = h('div', 'pass-f');
      c.appendChild(h('div', 'pass-k', f[1]));
      var v = h('div', 'pass-v', f[2]); v.setAttribute('data-k', f[0]); c.appendChild(v);
      meta.appendChild(c);
    });
    card.append(h('div', 'pass-foil'), top, crest, name);
    if (inst) card.appendChild(inst);
    card.appendChild(meta);
    bindTilt(card);

    var side = h('div', 'hud-panel pass-side');
    var lab = h('div', 'hud-label', (TIER_NAME[o.tier] || 'Premium') + '_Lounge // Active');
    var ttl = h('div', 'pass-side-title', o.title || '');
    var dsc = h('p', 'hud-sub', o.desc || ''); dsc.style.marginTop = '12px';
    var act = h('div', 'pass-actions');
    (o.links || []).forEach(function (l) {
      var a = h('a', 'hud-btn' + (l.primary ? '' : ' ghost'), l.label); a.href = l.href; act.appendChild(a);
    });
    side.append(lab, ttl, dsc, act);

    host.append(card, side);
    host.style.display = '';
    return {
      set: function (key, value) {
        var n = host.querySelector('[data-k="' + key + '"]');
        if (n) n.textContent = value;
      }
    };
  };
})();
