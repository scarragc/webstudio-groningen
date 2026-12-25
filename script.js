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

  /* header-achtergrond */
  var queued = false;
  function update() {
    queued = false;
    navbar.classList.toggle('navbar-scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();

  /* ---- scroll-scène: voortgang 0-1 van een vastgezette sectie, licht nagedempt ---- */
  function clamp(v){return v<0?0:v>1?1:v}
  function range(p,a,b){return clamp((p-a)/(b-a))}
  function ease(t){return t*t*(3-2*t)}
  function scene(sec,render){
    if(!sec)return;
    var de=document.documentElement,pin=sec.firstElementChild,cur=-1,target=0,raf=0;
    function tick(){
      cur+=(target-cur)*.16;
      if(Math.abs(target-cur)<.0006)cur=target;
      render(cur);
      raf=cur===target?0:requestAnimationFrame(tick);
    }
    function measure(){
      var cs=getComputedStyle(pin);
      if(!de.classList.contains('sc')||cs.position!=='sticky'){cancelAnimationFrame(raf);raf=0;cur=-1;render(null);return}
      target=clamp(((parseFloat(cs.top)||0)-sec.getBoundingClientRect().top)/Math.max(1,sec.offsetHeight-pin.offsetHeight));
      if(cur<0){cur=target;render(cur);return}
      if(!raf&&cur!==target)raf=requestAnimationFrame(tick);
    }
    window.addEventListener('scroll',measure,{passive:true});
    window.addEventListener('resize',measure);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',function(e){de.classList.toggle('sc',!e.matches);measure()});
    measure();
  }

  /* scroll-moment: schets -> demo -> finetunen -> live */
  (function () {
    var sec = document.getElementById('hoe-het-werkt');
    var timeline = document.getElementById('timeline');
    var steps = timeline.querySelectorAll('.step');
    var lines = sec.querySelectorAll('.sketch *');
    var shot = sec.querySelector('.canvas-shot');
    var edge = sec.querySelector('.canvas-edge');
    var phone = sec.querySelector('.canvas-phone');
    var swatches = sec.querySelector('.canvas-swatches');
    var live = sec.querySelector('.canvas-live');
    var label = sec.querySelector('.canvas-label');
    var names = ['Schets', 'Demo', 'Finetunen', 'Live'];
    var current = -2;

    function pop(el, k, x, y) {
      el.style.opacity = k;
      el.style.transform = 'translate3d(' + (1 - k) * x + 'px,' + (1 - k) * y + 'px,0)';
    }
    scene(sec, function (p) {
      if (p === null) {
        [shot, edge, phone, swatches, live].concat(Array.prototype.slice.call(lines)).forEach(function (el) { el.removeAttribute('style'); });
        timeline.style.removeProperty('--progress');
        Array.prototype.forEach.call(steps, function (s) { s.classList.remove('is-on', 'is-current'); });
        label.textContent = 'Live';
        current = -2;
        return;
      }
      var draw = 0.25 + 0.75 * range(p, 0, 0.2);
      Array.prototype.forEach.call(lines, function (line, i) {
        line.style.strokeDashoffset = 1 - clamp(draw * (lines.length + 3) - i) ;
      });
      var wipe = ease(range(p, 0.24, 0.46));
      shot.style.clipPath = 'inset(0 ' + 100 * (1 - wipe) + '% 0 0)';
      edge.style.display = wipe > 0 && wipe < 1 ? 'block' : 'none';
      edge.style.left = 100 * wipe + '%';
      pop(phone, ease(range(p, 0.5, 0.64)), 60, 40);
      pop(swatches, ease(range(p, 0.56, 0.68)), 0, 24);
      pop(live, ease(range(p, 0.78, 0.88)), 0, 24);
      timeline.style.setProperty('--progress', range(p, 0.04, 0.8).toFixed(3));
      var step = p < 0.24 ? 0 : p < 0.5 ? 1 : p < 0.76 ? 2 : 3;
      if (step !== current) {
        current = step;
        label.textContent = names[step];
        Array.prototype.forEach.call(steps, function (s, i) {
          s.classList.toggle('is-on', i <= step);
          s.classList.toggle('is-current', i === step);
        });
      }
    });
  })();
  root.classList.add('sc-ok');

  /* scroll-reveals */
  if (reduced || !('IntersectionObserver' in window)) return;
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
})();
