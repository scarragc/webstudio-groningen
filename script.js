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
    toggle.classList.toggle('active');
    links.classList.toggle('active');
  });

  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      toggle.classList.remove('active');
      links.classList.remove('active');
    });
  });

  copyBtn.addEventListener('click', function () {
    var email = 'webstudiogroningen@outlook.com';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(showFeedback, fallbackCopy);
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
      showFeedback();
    }
    function showFeedback() {
      feedback.textContent = 'E-mailadres gekopieerd!';
      feedback.classList.add('show');
      setTimeout(function () { feedback.classList.remove('show'); }, 2500);
    }
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-up').forEach(function (el) {
    observer.observe(el);
  });
})();
