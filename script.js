(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (selector, fn) { Array.prototype.forEach.call(document.querySelectorAll(selector), fn); };

  /* header en mobiel menu */
  var navbar = document.getElementById('navbar');
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  navbar.classList.add('js-nav');

  function setMenu(open) {
    toggle.classList.toggle('active', open);
    links.classList.toggle('active', open);
    navbar.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });

  /* e-mailadres kopiëren */
  var feedback = document.getElementById('copyFeedback');
  var timer;
  function say(text) {
    feedback.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(function () { feedback.textContent = ''; }, 2500);
  }
  var copyButton = document.getElementById('copyEmail');
  copyButton.hidden = false;
  copyButton.addEventListener('click', function () {
    var email = 'webstudiogroningen@outlook.com';
    function fallback() {
      var input = document.createElement('input');
      input.value = email;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(input);
      say(ok ? 'E-mailadres gekopieerd' : 'Kopiëren lukte niet, selecteer het adres hierboven');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () { say('E-mailadres gekopieerd'); }, fallback);
    } else {
      fallback();
    }
  });

  /* voorbeeld-tabs in de hero */
  var tablist = document.querySelector('[role="tablist"]');
  var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
  tablist.hidden = false;
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('is-active', on);
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      var target = tabs[(next + tabs.length) % tabs.length];
      select(target);
      target.focus();
    });
  });

  /* FAQ: zonder JS staat alles open */
  each('.faq-q', function (button) {
    function set(open) {
      button.setAttribute('aria-expanded', String(open));
      button.closest('.faq-item').classList.toggle('is-closed', !open);
    }
    set(false);
    button.addEventListener('click', function () { set(button.getAttribute('aria-expanded') !== 'true'); });
  });

  /* cursor-spotlight en lichte parallax, alleen met een muis */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    each('.spot', function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    if (!reduced) {
      var hero = document.getElementById('hero');
      var showcase = document.getElementById('showcase');
      var move = function (x, y) {
        showcase.style.setProperty('--px', x);
        showcase.style.setProperty('--py', y);
      };
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        move(((e.clientX - r.left) / r.width - 0.5).toFixed(3), ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      hero.addEventListener('pointerleave', function () { move(0, 0); });
    }
  }

  /* header-achtergrond en voortgangslijn van de tijdlijn */
  var timeline = document.getElementById('timeline');
  var steps = timeline.querySelectorAll('.step');
  var animate = !reduced && 'IntersectionObserver' in window;
  var queued = false;
  var reached = 0;

  function update() {
    queued = false;
    navbar.classList.toggle('navbar-scrolled', window.scrollY > 10);
    if (!animate) return;
    var r = timeline.getBoundingClientRect();
    var wide = window.matchMedia('(min-width: 900px)').matches;
    var distance = wide ? window.innerHeight * 0.4 : r.height;
    var p = Math.max(0, Math.min(1, (window.innerHeight * 0.8 - r.top) / distance));
    reached = Math.max(reached, p);
    timeline.style.setProperty('--progress', reached.toFixed(3));
    Array.prototype.forEach.call(steps, function (step, i) {
      step.classList.toggle('is-on', reached > 0 && reached >= i / (steps.length - 1) - 0.02);
    });
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);

  if (!animate) {
    Array.prototype.forEach.call(steps, function (step) { step.classList.add('is-on'); });
    update();
    return;
  }

  /* scroll-reveals */
  root.classList.add('js');
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  each('.reveal', function (el) { observer.observe(el); });
  update();
})();
