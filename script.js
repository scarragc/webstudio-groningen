(function () {
  var navbar = document.getElementById('navbar');
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  var copyBtn = document.getElementById('copyEmail');
  var feedback = document.getElementById('copyFeedback');

  window.addEventListener('scroll', function () {
    navbar.classList.toggle('navbar-scrolled', window.scrollY > 10);
  });

  toggle.addEventListener('click', function () {
    var isOpen = toggle.classList.toggle('active');
    links.classList.toggle('active');
    toggle.setAttribute('aria-label', isOpen ? 'Menu sluiten' : 'Menu openen');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      toggle.classList.remove('active');
      links.classList.remove('active');
      toggle.setAttribute('aria-label', 'Menu openen');
    });
  });

  copyBtn.addEventListener('click', function () {
    var email = 'webstudiogroningen@outlook.com';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(showCopyFeedback, fallbackCopy);
    } else {
      fallbackCopy();
    }
    function fallbackCopy() {
      var input = document.createElement('input');
      input.value = email;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      showCopyFeedback();
    }
    function showCopyFeedback() {
      feedback.textContent = 'E-mailadres gekopieerd';
      feedback.classList.add('show');
      setTimeout(function () { feedback.classList.remove('show'); }, 2500);
    }
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-reveal');
  var els = document.querySelectorAll('.reveal');
  var show = function(el) { el.classList.add('visible'); };
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        show(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -5% 0px' });
  els.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.bottom <= 0 || r.top < window.innerHeight) { show(el); } else { observer.observe(el); }
  });
  setTimeout(function () { els.forEach(function (el) { show(el); }); }, 2500);
})();
