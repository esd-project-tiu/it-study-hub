/* ══════════════════════════════════════════════════
   IT Study Hub — home.js  (homepage only)

   1. Hero: a small editor that types and runs a short program in each of the six course languages.
   2. Roadmap: pick a language, see all 12 modules (titles are embedded in the page at build time).
   3. Mini quiz: three questions, answered and scored in the browser.

   No libraries. Everything degrades: without JavaScript the sections still read as text;
   with prefers-reduced-motion the hero shows one finished example and nothing animates by itself.
══════════════════════════════════════════════════ */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ───────────────────────── 1. HERO: a live code runner ─────────────────────────
     A small editor types a short program in each of the six course languages, runs it, and shows the
     output, then moves on to the next language. Decorative only (the panel is aria-hidden). */
  function initHero() {
    var box = $('#heroTerm');
    if (!box) return;
    var codeEl = $('.ht-code', box), outEl = $('.ht-out-body', box), fileEl = $('.ht-file', box),
        statusEl = $('.ht-status', box), chips = $$('.ht-langs span', box);

    var SNIPS = [
      { lang: 'Python', chip: 'Python', file: 'fib.py', out: ['55'], code: [
        'def fib(n):', '    a, b = 0, 1', '    for _ in range(n):', '        a, b = b, a + b', '    return a', 'print(fib(10))'] },
      { lang: 'C', chip: 'C', file: 'main.c', out: ['42'], code: [
        '#include <stdio.h>', 'int main() {', '    int x = 7;', '    printf("%d", x * 6);', '    return 0;', '}'] },
      { lang: 'Java', chip: 'Java', file: 'Main.java', out: ['Hello, TIU!'], code: [
        'public class Main {', '    public static void main(String[] a) {', '        System.out.println("Hello, TIU!");', '    }', '}'] },
      { lang: 'JavaScript', chip: 'JS', file: 'square.js', out: ['[ 1, 4, 9, 16 ]'], code: [
        'const sq = n => n * n;', 'console.log([1, 2, 3, 4].map(sq));'] },
      { lang: 'C++', chip: 'C++', file: 'squares.cpp', out: ['1 4 9'], code: [
        '#include <iostream>', 'int main() {', '    for (int i = 1; i <= 3; i++)', '        std::cout << i * i << " ";', '}'] },
      { lang: 'R', chip: 'R', file: 'mean.R', out: ['mean: 18'], code: [
        'x <- c(4, 8, 15, 16, 23, 42)', 'cat("mean:", mean(x))'] }
    ];
    var KW = {
      Python: 'def return for in range print if else while',
      C: 'int return for if else while void',
      'C++': 'int return for std',
      Java: 'public class static void return new',
      JavaScript: 'const let return',
      R: 'function for in if else'
    };
    function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    // Tiny syntax colouring: strings, numbers, keywords, and names followed by "(".
    function colour(src, lang) {
      var kw = (KW[lang] || '').split(' ');
      return src.split('\n').map(function (line) {
        if (/^#include\b/.test(line)) return '<span class="k">#include</span> <span class="s">' + esc(line.slice(8)) + '</span>';
        return esc(line).replace(/(&quot;[^&]*&quot;|"[^"]*")|(\b\d+\b)|([A-Za-z_][A-Za-z0-9_]*)(?=\()|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g,
          function (m, str, num, call, word) {
            if (str) return '<span class="s">' + str + '</span>';
            if (num) return '<span class="n">' + num + '</span>';
            if (call) return kw.indexOf(call) !== -1 ? '<span class="k">' + call + '</span>' : '<span class="f">' + call + '</span>';
            if (word && kw.indexOf(word) !== -1) return '<span class="k">' + word + '</span>';
            return m;
          });
      }).join('\n');
    }
    function setStatus(cls, text) { statusEl.className = 'ht-status' + (cls ? ' ' + cls : ''); statusEl.textContent = text; }
    function showChip(s) { chips.forEach(function (c) { c.classList.toggle('on', c.textContent === s.chip); }); }

    // Reduced motion: show one finished example and stop.
    if (reduce) {
      var s0 = SNIPS[0];
      fileEl.textContent = s0.file; showChip(s0);
      codeEl.innerHTML = colour(s0.code.join('\n'), s0.lang);
      outEl.textContent = s0.out.join('\n'); setStatus('ok', 'done');
      return;
    }

    var idx = 0, timer = 0, visible = true, alive = false;
    function later(fn, ms) { timer = setTimeout(fn, ms); }
    function play() {
      var s = SNIPS[idx], text = s.code.join('\n'), i = 0;
      fileEl.textContent = s.file; showChip(s); outEl.innerHTML = ''; setStatus('', 'typing');
      (function type() {
        if (!alive) return;
        i++;
        codeEl.innerHTML = colour(text.slice(0, i), s.lang) + '<span class="ht-caret"></span>';
        if (i < text.length) { var ch = text.charAt(i - 1); later(type, ch === '\n' ? 150 : ch === ' ' ? 14 : 24 + Math.random() * 30); }
        else later(run, 450);
      })();
      function run() {
        if (!alive) return;
        setStatus('run', 'running');
        later(function () {
          if (!alive) return;
          var k = 0;
          (function line() {
            if (!alive) return;
            if (k < s.out.length) {
              var d = document.createElement('div'); d.textContent = s.out[k++]; outEl.appendChild(d);
              later(line, 220);
            } else {
              setStatus('ok', 'done in 0.02s');
              later(function () { idx = (idx + 1) % SNIPS.length; play(); }, 2600);
            }
          })();
        }, 600);
      }
    }
    function start() { if (alive || !visible || document.hidden) return; alive = true; play(); }
    function stop() { alive = false; clearTimeout(timer); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(box);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    start();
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

  function boot() { initRoadmap(); initQuiz(); }   /* the hero code card is static now; initHero is no longer used */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
