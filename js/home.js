/* ══════════════════════════════════════════════════
   IT Study Hub — home.js  (homepage only)

   1. Hero: breadth-first search solving a maze, then lighting the shortest path (click to move the goal).
   2. Run: bubble sort, one step per bit of scrolling. Buttons and arrow keys work too.
   3. Roadmap: pick a language, see all 12 modules (titles are embedded in the page at build time).
   4. Mini quiz: three questions, answered and scored in the browser.

   No libraries. Everything degrades: without JavaScript the sections still read as text;
   with prefers-reduced-motion the canvas is drawn once and nothing animates by itself.
══════════════════════════════════════════════════ */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ───────────────────────── 1. HERO CANVAS ─────────────────────────
     Breadth-first search solving a maze, forever: the search floods outward from S one ring at a time,
     reaches G, then the shortest path lights up. A new maze every few seconds. Click the hero to move G.
     (BFS visits cells in order of distance, which is exactly why it finds the shortest path.) */
  function initHero() {
    var cv = $('#heroCanvas');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    if (!ctx) return;

    var W = 0, H = 0, dpr = 1, narrow = false;
    var cs = 30, cols = 0, rows = 0, ox = 0, oy = 0;
    var wall, dist, from, order, S, G;
    var phase = 'search', level = 0, acc = 0, path = [], pathShown = 0, hold = 0, fade = 1, visitedCount = 0;
    var NB = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

    function idx(c, r) { return r * cols + c; }

    // BFS over the whole grid; fills dist/from and the visit order. Returns true if G is reachable.
    function solve() {
      var n = cols * rows;
      dist = new Int16Array(n).fill(-1); from = new Int32Array(n).fill(-1); order = [];
      var q = [S]; dist[S] = 0;
      for (var h = 0; h < q.length; h++) {
        var cur = q[h], c = cur % cols, r = (cur / cols) | 0;
        order.push(cur);
        for (var k = 0; k < 4; k++) {
          var nc = c + NB[k][0], nr = r + NB[k][1];
          if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
          var ni = idx(nc, nr);
          if (wall[ni] || dist[ni] !== -1) continue;
          dist[ni] = dist[cur] + 1; from[ni] = cur; q.push(ni);
        }
      }
      return dist[G] !== -1;
    }

    function makeMaze(keepGoal) {
      var n = cols * rows, tries = 0;
      do {
        wall = new Uint8Array(n);
        for (var i = 0; i < n; i++) wall[i] = Math.random() < 0.2 ? 1 : 0;
        for (var s = 0; s < Math.round(n / 38); s++) {           // a few wall segments, so it reads as a maze
          var horiz = Math.random() < 0.5, len = 3 + ((Math.random() * 5) | 0);
          var sc = (Math.random() * cols) | 0, sr = (Math.random() * rows) | 0;
          for (var l = 0; l < len; l++) {
            var cc = sc + (horiz ? l : 0), rr = sr + (horiz ? 0 : l);
            if (cc < cols && rr < rows) wall[idx(cc, rr)] = 1;
          }
        }
        S = idx(1, rows >> 1);
        if (!keepGoal || G === undefined || G === S) G = idx(cols - 2, clamp(((Math.random() * rows) | 0), 1, rows - 2));
        wall[S] = 0; wall[G] = 0;
        tries++;
      } while (!solve() && tries < 40);
      if (dist[G] === -1) { wall.fill(0); solve(); }              // never leave it unsolvable
      // trace the shortest path from G back to S
      path = []; for (var p = G; p !== -1; p = from[p]) path.push(p); path.reverse();
      level = 0; acc = 0; pathShown = 0; hold = 0; fade = 1; phase = 'search'; visitedCount = 0;
    }

    function layout() {
      narrow = W < 960;
      cs = narrow ? 24 : 28;
      // Desktop: a framed panel in the right 28% of the hero. The headline ends at about 66% of the width, so nothing overlaps.
      // Narrow screens: a strip across the top, above the headline.
      var x0 = narrow ? 16 : Math.round(W * 0.705);
      var right = narrow ? 16 : 40;
      // The header sits above the hero (not over it), so the panel is centred in the hero on desktop.
      var y0 = narrow ? 56 : 0;
      var bottom = narrow ? H * 0.40 : H;
      cols = Math.max(6, Math.floor((W - x0 - right) / cs));
      rows = narrow ? Math.max(5, Math.floor((bottom - y0) / cs))
                    : Math.max(5, Math.floor((H - 2 * 56 - 54) / cs));
      ox = narrow ? Math.round((W - cols * cs) / 2) : x0;
      oy = narrow ? y0 : Math.round((H - (rows * cs + 54)) / 2 + 40);   // panel frame spans oy-40 .. oy+rows*cs+14
      G = undefined;
      makeMaze(false);
    }

    function resize() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout();
      if (reduce) finish();
    }

    // Jump to the finished picture (used for reduced motion).
    function finish() { level = 9999; pathShown = path.length; visitedCount = order.length; phase = 'hold'; draw(0); }

    function step(dt) {
      if (phase === 'search') {
        acc += dt;
        while (acc > 46) {
          acc -= 46; level++;
          if (level > dist[G]) { phase = 'path'; acc = 0; break; }   // G reached: stop flooding, draw the path
        }
        visitedCount = 0;
        for (var i = 0; i < order.length && dist[order[i]] <= level; i++) visitedCount++;
      } else if (phase === 'path') {
        acc += dt;
        while (acc > 34 && pathShown < path.length) { acc -= 34; pathShown++; }
        if (pathShown >= path.length) { phase = 'hold'; hold = 0; }
      } else if (phase === 'hold') {
        hold += dt;
        if (hold > 2300) { phase = 'out'; hold = 0; }
      } else if (phase === 'out') {
        hold += dt; fade = 1 - hold / 700;
        if (hold >= 700) { G = undefined; makeMaze(false); }
      }
    }

    function draw(dt) {
      if (dt) step(dt);
      ctx.clearRect(0, 0, W, H);
      var onShow = narrow ? 0.7 : 1;
      var inset = cs * 0.16, size = cs - inset * 2;
      var gw = cols * cs, gh = rows * cs, fa = clamp(fade, 0, 1);
      ctx.save();                                                   // the panel behind the grid
      ctx.fillStyle = 'rgba(8,10,6,' + (0.72 * onShow).toFixed(3) + ')';
      ctx.strokeStyle = 'rgba(200,241,53,' + (0.22 * onShow).toFixed(3) + ')'; ctx.lineWidth = 1;
      var px0 = ox - 14, py0 = oy - 40, pw = gw + 28, ph = gh + 54;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(px0, py0, pw, ph, 12); ctx.fill(); ctx.stroke(); } else { ctx.fillRect(px0, py0, pw, ph); ctx.strokeRect(px0, py0, pw, ph); }
      ctx.restore();

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var i = idx(c, r), x = ox + c * cs, y = oy + r * cs;
          var vis = onShow * clamp(fade, 0, 1);
          if (vis <= 0.01) continue;

          if (wall[i]) {
            ctx.fillStyle = 'rgba(200,241,53,' + (0.07 * vis).toFixed(3) + ')';
            ctx.strokeStyle = 'rgba(200,241,53,' + (0.22 * vis).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.fillRect(x + inset, y + inset, size, size);
            ctx.strokeRect(x + inset + 0.5, y + inset + 0.5, size - 1, size - 1);
            continue;
          }
          var d = dist[i];
          if (d !== -1 && d <= level) {
            var age = level - d;                                      // 0 = on the frontier right now
            var a = (0.5 * Math.exp(-age * 0.11) + 0.05) * vis;
            ctx.fillStyle = 'rgba(200,241,53,' + a.toFixed(3) + ')';
            ctx.fillRect(x + inset, y + inset, size, size);
            if (age < 3 && phase === 'search') {
              ctx.save(); ctx.shadowColor = '#c8f135'; ctx.shadowBlur = 14;
              ctx.fillStyle = 'rgba(233,255,154,' + (0.55 * vis * (1 - age / 3)).toFixed(3) + ')';
              ctx.fillRect(x + inset, y + inset, size, size); ctx.restore();
            }
          } else {
            ctx.fillStyle = 'rgba(200,241,53,' + (0.16 * vis).toFixed(3) + ')';   // an empty cell: a tiny dot
            ctx.fillRect(x + cs / 2 - 1, y + cs / 2 - 1, 2, 2);
          }
        }
      }

      // the shortest path, drawn cell by cell, with a line through the middle
      if (pathShown > 0) {
        var pv = clamp(fade, 0, 1) * onShow;
        ctx.save();
        ctx.shadowColor = '#c8f135'; ctx.shadowBlur = 20;
        ctx.strokeStyle = 'rgba(233,255,154,' + (0.95 * pv).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
        ctx.beginPath();
        for (var k = 0; k < pathShown; k++) {
          var pc = path[k] % cols, pr = (path[k] / cols) | 0, px = ox + pc * cs + cs / 2, py = oy + pr * cs + cs / 2;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        for (var m = 0; m < pathShown; m++) {
          var qc = path[m] % cols, qr = (path[m] / cols) | 0;
          ctx.fillStyle = 'rgba(200,241,53,' + (0.5 * pv).toFixed(3) + ')';
          ctx.fillRect(ox + qc * cs + inset, oy + qr * cs + inset, size, size);
        }
        ctx.restore();
      }

      // S and G markers
      var mk = clamp(fade, 0, 1) * onShow;
      var sx = ox + (S % cols) * cs, sy = oy + ((S / cols) | 0) * cs, gx = ox + (G % cols) * cs, gy = oy + ((G / cols) | 0) * cs;
      ctx.save();
      ctx.font = '700 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(200,241,53,' + mk + ')'; ctx.lineWidth = 1.5;
      ctx.strokeRect(sx + inset, sy + inset, size, size);
      ctx.fillStyle = 'rgba(200,241,53,' + mk + ')'; ctx.fillText('S', sx + cs / 2, sy + cs / 2 + 1);
      ctx.shadowColor = '#c8f135'; ctx.shadowBlur = 22;
      ctx.fillStyle = 'rgba(200,241,53,' + mk + ')'; ctx.fillRect(gx + inset, gy + inset, size, size);
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(5,5,10,' + mk + ')'; ctx.fillText('G', gx + cs / 2, gy + cs / 2 + 1);
      ctx.restore();

      // a live readout, like a debugger line
      ctx.save();
      ctx.font = '11px "JetBrains Mono", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      var status = phase === 'search' ? 'searching' : 'path found';
      ctx.fillStyle = 'rgba(200,241,53,' + (0.85 * onShow).toFixed(3) + ')';
      ctx.fillText('bfs.py', ox, oy - 18);
      ctx.fillStyle = 'rgba(240,240,248,' + (0.5 * fa * onShow).toFixed(3) + ')';
      ctx.textAlign = 'right';
      ctx.fillText(status + ' · visited ' + (reduce ? order.length : visitedCount) + ' · path ' + (path.length - 1), ox + gw, oy - 18);
      ctx.restore();
    }

    // Click the hero (not a link or button) to move G there; the search runs again on the same maze.
    function aimAt(e) {
      if (e.target.closest && e.target.closest('a, button, nav')) return;
      var r = cv.getBoundingClientRect();
      var c = Math.floor((e.clientX - r.left - ox) / cs), rw = Math.floor((e.clientY - r.top - oy) / cs);
      if (c < 0 || rw < 0 || c >= cols || rw >= rows) return;
      var gi = idx(c, rw);
      if (wall[gi] || gi === S) return;
      G = gi;
      if (!solve()) return;
      path = []; for (var p = G; p !== -1; p = from[p]) path.push(p); path.reverse();
      level = 0; acc = 0; pathShown = 0; hold = 0; fade = 1; phase = 'search'; visitedCount = 0;
      if (reduce) finish();
    }

    var last = 0, visible = true, running = false;
    function loop(ts) {
      if (!running) return;
      var dt = Math.min(48, ts - (last || ts)); last = ts;
      draw(dt);
      requestAnimationFrame(loop);
    }
    function start() { if (reduce || running || !visible || document.hidden) return; running = true; last = 0; requestAnimationFrame(loop); }
    function stop() { running = false; }

    window.addEventListener('resize', resize);
    resize();
    var hero = cv.closest('.hero') || cv.parentNode;
    hero.addEventListener('click', aimAt);
    if (reduce) { finish(); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    start();
  }

  /* ───────────────────────── 2. RUN: bubble sort driven by scroll ───────────────────────── */
  var RUN_VALUES = [6, 3, 8, 2, 9, 4, 7, 1];

  function makeSteps(values) {
    var a = values.slice(), n = a.length, steps = [], comps = 0, swaps = 0, sorted = [];
    function push(o) {
      o.arr = a.slice(); o.comps = comps; o.swaps = swaps; o.sorted = sorted.slice();
      steps.push(o);
    }
    push({ line: 1, i: null, j: null, cmp: null, text: 'Start with ' + n + ' numbers. Bubble sort will order them smallest to largest.' });
    for (var i = 0; i < n - 1; i++) {
      push({ line: 2, i: i, j: null, cmp: null, text: 'Pass ' + (i + 1) + ': carry the largest number that is still unsorted to the right.' });
      for (var j = 0; j < n - 1 - i; j++) {
        comps++;
        var bigger = a[j] > a[j + 1];
        push({ line: 4, i: i, j: j, cmp: [j, j + 1], test: bigger,
          text: 'Compare ' + a[j] + ' and ' + a[j + 1] + (bigger ? ': ' + a[j] + ' is bigger, so they are in the wrong order.' : ': already in order, leave them.') });
        if (bigger) {
          var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swaps++;
          push({ line: 5, i: i, j: j, cmp: [j, j + 1], swapped: true, test: true, text: 'Swap them. ' + a[j + 1] + ' moves one place to the right.' });
        }
      }
      sorted.push(n - 1 - i);
    }
    sorted.push(0);
    push({ line: 6, i: null, j: null, cmp: null, done: true, text: 'Sorted: ' + comps + ' comparisons and ' + swaps + ' swaps. Every pass fixed one more number in place.' });
    return steps;
  }
  window.ishRunSteps = makeSteps;   // used by the tests

  function initRun() {
    var section = $('#run');
    if (!section) return;
    var steps = makeSteps(RUN_VALUES), N = steps.length;
    var stage = $('.run-stage', section), bars = $('.bars', section), lines = $$('.code-line', section);
    var caption = $('.run-caption', section), count = $('.run-count', section), fill = $('.run-progress-fill', section), end = $('.run-end', section);
    var out = { i: $('[data-v="i"]', section), j: $('[data-v="j"]', section), c: $('[data-v="comps"]', section), s: $('[data-v="swaps"]', section), t: $('[data-v="test"]', section) };
    var STEP_PX = 56;

    // bars
    var max = Math.max.apply(null, RUN_VALUES), els = {};
    RUN_VALUES.forEach(function (v) {
      var b = document.createElement('div'); b.className = 'bar';
      b.style.setProperty('--h', (v / max).toFixed(3));
      b.innerHTML = '<span class="bar-fill"></span><span class="bar-num">' + v + '</span>';
      bars.appendChild(b); els[v] = b;
    });
    var ptrJ = document.createElement('span'); ptrJ.className = 'ptr'; ptrJ.textContent = 'j';
    var ptrK = document.createElement('span'); ptrK.className = 'ptr'; ptrK.textContent = 'j+1';
    bars.appendChild(ptrJ); bars.appendChild(ptrK);

    var current = -1;
    function render(k) {
      k = clamp(k, 0, N - 1);
      if (k === current) return;
      current = k;
      var s = steps[k], n = RUN_VALUES.length;
      s.arr.forEach(function (v, pos) {
        var e = els[v];
        e.style.setProperty('--pos', pos);
        e.classList.toggle('is-cmp', !!(s.cmp && (pos === s.cmp[0] || pos === s.cmp[1])));
        e.classList.toggle('is-swap', !!(s.swapped && s.cmp && (pos === s.cmp[0] || pos === s.cmp[1])));
        e.classList.toggle('is-sorted', s.sorted.indexOf(pos) !== -1);
      });
      if (s.cmp) { ptrJ.style.setProperty('--pos', s.cmp[0]); ptrK.style.setProperty('--pos', s.cmp[1]); }
      ptrJ.classList.toggle('on', !!s.cmp); ptrK.classList.toggle('on', !!s.cmp);
      lines.forEach(function (l, i) { l.classList.toggle('on', i === s.line); });
      caption.textContent = s.text;
      count.textContent = 'Step ' + (k + 1) + ' of ' + N;
      fill.style.transform = 'scaleX(' + (k / (N - 1)).toFixed(4) + ')';
      out.i.textContent = s.i === null ? '-' : s.i; out.j.textContent = s.j === null ? '-' : s.j;
      out.c.textContent = s.comps; out.s.textContent = s.swaps;
      out.t.textContent = s.cmp ? (s.test ? 'True' : 'False') : '-';
      section.classList.toggle('is-done', !!s.done);
      end.hidden = !s.done;
    }

    // scroll -> step
    var ticking = false;
    function fromScroll() {
      ticking = false;
      var top = section.getBoundingClientRect().top + window.scrollY;
      var range = section.offsetHeight - window.innerHeight;
      var p = clamp((window.scrollY - top) / Math.max(1, range), 0, 1);
      render(Math.round(p * (N - 1)));
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(fromScroll); } }
    function sectionTop() { return section.getBoundingClientRect().top + window.scrollY; }
    function go(k) {
      k = clamp(k, 0, N - 1);
      var range = section.offsetHeight - window.innerHeight;
      window.scrollTo({ top: sectionTop() + (k / (N - 1)) * range, behavior: 'auto' });
      render(k);
    }

    section.style.setProperty('--steps', N);
    section.style.height = 'calc(100vh + ' + (N * STEP_PX) + 'px)';
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    $('[data-run="prev"]', section).addEventListener('click', function () { go(current - 1); });
    $('[data-run="next"]', section).addEventListener('click', function () { go(current + 1); });
    $('[data-run="reset"]', section).addEventListener('click', function () { go(0); });
    $('[data-run="skip"]', section).addEventListener('click', function () {
      var after = section.nextElementSibling;
      if (after) window.scrollTo({ top: after.getBoundingClientRect().top + window.scrollY, behavior: reduce ? 'auto' : 'smooth' });
    });
    var play = $('[data-run="play"]', section), timer = 0;
    function stopPlay() { clearInterval(timer); timer = 0; play.textContent = 'Play'; play.setAttribute('aria-pressed', 'false'); }
    play.addEventListener('click', function () {
      if (timer) { stopPlay(); return; }
      if (current >= N - 1) go(0);
      play.textContent = 'Pause'; play.setAttribute('aria-pressed', 'true');
      timer = setInterval(function () { if (current >= N - 1) { stopPlay(); return; } go(current + 1); }, 650);
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(current - 1); }
    });
    window.addEventListener('wheel', function () { if (timer) stopPlay(); }, { passive: true });
    render(0); fromScroll();
  }

  /* ───────────────────────── 3. ROADMAP ───────────────────────── */
  function initRoadmap() {
    var dataEl = $('#roadmap-data'), root = $('#roadmap');
    if (!dataEl || !root) return;
    var data = JSON.parse(dataEl.textContent);
    var tabs = $$('[role="tab"]', root), list = $('.road', root), title = $('.road-title', root), open = $('.road-open', root);

    function show(key, focus) {
      var c = data[key]; if (!c) return;
      tabs.forEach(function (t) { var on = t.getAttribute('data-course') === key; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      title.textContent = c.name;
      open.textContent = 'Open the ' + c.name + ' course';
      open.setAttribute('href', c.href);
      list.innerHTML = '';
      c.modules.forEach(function (m, i) {
        var li = document.createElement('li');
        li.className = 'road-item' + (m.free ? '' : ' is-paid');
        li.style.setProperty('--d', (reduce ? 0 : i * 45) + 'ms');
        li.innerHTML = '<span class="road-node" aria-hidden="true"></span>' +
          '<span class="road-num">' + (i + 1) + '</span>' +
          '<span class="road-name"></span>' +
          '<span class="road-meta"><span class="road-level">' + m.level + '</span>' + (m.free ? '' : '<span class="road-lock">Paid plan</span>') + '</span>';
        $('.road-name', li).textContent = m.title;
        list.appendChild(li);
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.getAttribute('data-course')); });
      t.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
        if (!d) return; e.preventDefault();
        var n = tabs[(i + d + tabs.length) % tabs.length]; show(n.getAttribute('data-course'), true);
      });
      // hovering also previews, so the roadmap feels alive
      t.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches) show(t.getAttribute('data-course')); });
    });
    show(tabs[0].getAttribute('data-course'));
  }

  /* ───────────────────────── 4. MINI QUIZ ───────────────────────── */
  var QUIZ = [
    { q: 'What does this print?', code: 'print(5 + 3 * 2)', opts: ['16', '11', '13', '10'], a: 1, why: 'Multiplication happens before addition: 3 * 2 = 6, then 5 + 6 = 11.' },
    { q: 'Which data structure removes items in first-in, first-out order?', code: '', opts: ['Stack', 'Tree', 'Queue', 'Hash table'], a: 2, why: 'A queue serves items in the order they arrived, like a line at a counter.' },
    { q: 'Searching a sorted array with binary search takes how long?', code: '', opts: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], a: 1, why: 'Each step halves the part of the array you still need to look at.' }
  ];
  window.ishQuiz = QUIZ;

  function initQuiz() {
    var root = $('#miniquiz');
    if (!root) return;
    var body = $('.mq-body', root), dots = $$('.mq-dot', root), n = 0, score = 0;

    function question() {
      var q = QUIZ[n];
      dots.forEach(function (d, i) { d.classList.toggle('on', i === n); d.classList.toggle('done', i < n); });
      body.innerHTML = '<p class="mq-q"></p>' + (q.code ? '<pre class="mq-code"><code></code></pre>' : '') + '<div class="mq-opts" role="group" aria-label="Answers"></div><p class="mq-why" role="status"></p>';
      $('.mq-q', body).textContent = q.q;
      if (q.code) $('code', body).textContent = q.code;
      var wrap = $('.mq-opts', body);
      q.opts.forEach(function (o, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'mq-opt';
        b.innerHTML = '<span class="mq-letter">' + 'ABCD'[i] + '</span><span class="mq-text"></span>';
        $('.mq-text', b).textContent = o;
        b.addEventListener('click', function () { answer(i); });
        wrap.appendChild(b);
      });
    }
    function answer(i) {
      var q = QUIZ[n], btns = $$('.mq-opt', body);
      if (btns[0].disabled) return;
      btns.forEach(function (b, k) { b.disabled = true; if (k === q.a) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); });
      if (i === q.a) score++;
      $('.mq-why', body).textContent = (i === q.a ? 'Correct. ' : 'Not quite. ') + q.why;
      var next = document.createElement('button'); next.type = 'button'; next.className = 'btn btn-lime mq-next';
      next.textContent = n === QUIZ.length - 1 ? 'See my result' : 'Next question';
      next.addEventListener('click', function () { n++; n < QUIZ.length ? question() : result(); });
      body.appendChild(next); next.focus();
    }
    function result() {
      dots.forEach(function (d) { d.classList.remove('on'); d.classList.add('done'); });
      body.innerHTML = '<p class="mq-score"><span>' + score + '</span> of ' + QUIZ.length + '</p>' +
        '<p class="mq-result">' + (score === QUIZ.length ? 'Clean sweep.' : score >= 2 ? 'Good start.' : 'Plenty to learn, which is why you are here.') +
        ' The full skill quiz has 25 questions per subject and suggests where to begin.</p>' +
        '<div class="mq-actions"><a class="btn btn-lime" href="quiz.html">Take the full skill quiz</a><button type="button" class="btn btn-ghost mq-again">Try again</button></div>';
      $('.mq-again', body).addEventListener('click', function () { n = 0; score = 0; question(); });
    }
    question();
  }

  function boot() { initHero(); initRun(); initRoadmap(); initQuiz(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
