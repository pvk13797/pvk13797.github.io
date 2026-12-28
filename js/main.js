(function(){
  // Demo 1: customer / owner toggle
  var tabC = document.getElementById('tab-customer');
  var tabO = document.getElementById('tab-owner');
  var viewC = document.getElementById('view-customer');
  var viewO = document.getElementById('view-owner');
  var url = document.getElementById('demo1-url');
  function show(owner){
    tabC.setAttribute('aria-pressed', String(!owner));
    tabO.setAttribute('aria-pressed', String(owner));
    viewC.hidden = owner;
    viewO.hidden = !owner;
    url.textContent = owner ? 'glowstudio.in/admin' : 'glowstudio.in/book';
  }
  tabC.addEventListener('click', function(){ show(false); });
  tabO.addEventListener('click', function(){ show(true); });

  // Demo 1: time slot picker
  var slots = document.querySelectorAll('.slot:not(:disabled)');
  var cta = document.getElementById('slot-cta');
  slots.forEach(function(slot){
    slot.addEventListener('click', function(){
      slots.forEach(function(s){ s.setAttribute('aria-pressed','false'); });
      slot.setAttribute('aria-pressed','true');
      cta.textContent = 'Request ' + slot.textContent.trim() + ' slot';
    });
  });

  // Pricing buttons pre-select the package in the enquiry form
  var pkgSelect = document.getElementById('f-package');
  document.querySelectorAll('[data-package]').forEach(function(link){
    link.addEventListener('click', function(){
      var wanted = link.getAttribute('data-package');
      for (var i = 0; i < pkgSelect.options.length; i++){
        if (pkgSelect.options[i].text === wanted){ pkgSelect.selectedIndex = i; break; }
      }
    });
  });

  // Enquiry form: prepare a copyable message (nothing is sent from this page)
  var form = document.getElementById('enquiry-form');
  var prepared = document.getElementById('prepared');
  var preparedText = document.getElementById('prepared-text');
  var error = document.getElementById('form-error');
  var copiedNote = document.getElementById('copied-note');

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var name = document.getElementById('f-name').value.trim();
    var business = document.getElementById('f-business').value.trim();
    var need = document.getElementById('f-need').value.trim();
    if (!name || !business || !need){
      error.hidden = false;
      prepared.classList.remove('show');
      return;
    }
    error.hidden = true;
    copiedNote.hidden = true;
    var pkg = pkgSelect.options[pkgSelect.selectedIndex].text;
    preparedText.textContent =
      'Hi Prasanna, I\'m ' + name + ' from ' + business + '.\n' +
      'I\'m interested in: ' + pkg + '.\n' +
      'What my business needs: ' + need + '\n' +
      'Could we have a free 15-minute call about it?';
    document.getElementById('email-btn').href =
      'mailto:pvk13797@zohomail.in' +
      '?subject=' + encodeURIComponent('Website enquiry — ' + business) +
      '&body=' + encodeURIComponent(preparedText.textContent);
    prepared.classList.add('show');
    prepared.scrollIntoView({behavior:'smooth', block:'nearest'});
  });

  document.getElementById('copy-btn').addEventListener('click', function(){
    var text = preparedText.textContent;
    function done(){ copiedNote.hidden = false; }
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, function(){ fallback(); });
    } else { fallback(); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch(e){}
      document.body.removeChild(ta);
    }
  });

  // ---- Motion & interaction ----
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Scroll progress bar + header shadow
  var progress = document.createElement('div');
  progress.id = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  var header = document.querySelector('header');
  var ticking = false;
  function onScroll(){
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    header.classList.toggle('scrolled', window.scrollY > 8);
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if (!ticking){ ticking = true; requestAnimationFrame(onScroll); }
  }, {passive: true});
  onScroll();

  if (!reduceMotion && 'IntersectionObserver' in window){
    // Reveal sections/cards as they scroll into view (staggered within a group)
    var revealTargets = document.querySelectorAll(
      '.sec-head, .svc, .demo-card, .step, .price-card, .faq details, .contact-grid > div, .price-notes');
    revealTargets.forEach(function(el){
      var siblings = el.classList.length
        ? Array.prototype.filter.call(el.parentElement.children, function(c){
            return c.classList.contains(el.classList[0]);
          })
        : [el];
      var index = Math.max(0, siblings.indexOf(el));
      el.style.setProperty('--reveal-delay', Math.min(index, 4) * 0.09 + 's');
      el.classList.add('reveal');
    });
    var revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('in');
        revealObserver.unobserve(el);
        // Clean up after the entrance so hover transforms stay snappy
        setTimeout(function(){ el.classList.remove('reveal', 'in'); el.style.removeProperty('--reveal-delay'); }, 1400);
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
    revealTargets.forEach(function(el){ revealObserver.observe(el); });

    // Dashboard demo: bars grow + figures count up when visible
    var chart = document.querySelector('.chart');
    if (chart){
      var chartObserver = new IntersectionObserver(function(entries){
        if (!entries[0].isIntersecting) return;
        chart.classList.add('animate');
        chartObserver.disconnect();
        document.querySelectorAll('.stat b').forEach(function(el){
          var target = parseInt(el.textContent.replace(/[^0-9]/g, ''), 10);
          if (!target) return;
          var start = null;
          function tick(now){
            if (!start) start = now;
            var t = Math.min((now - start) / 1100, 1);
            var eased = 1 - Math.pow(1 - t, 3);
            el.textContent = '₹' + Math.round(target * eased).toLocaleString('en-IN');
            if (t < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      }, {threshold: 0.4});
      chartObserver.observe(chart);
    }
  }

  if (!reduceMotion && finePointer){
    // Hero spotlight follows the pointer; preview card tilts gently
    var hero = document.querySelector('.hero');
    var heroMock = document.querySelector('.hero .mock');
    if (hero){
      hero.addEventListener('pointermove', function(e){
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    }
    if (heroMock){
      heroMock.addEventListener('pointermove', function(e){
        var r = heroMock.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        heroMock.style.transform =
          'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg) translateY(-3px)';
      });
      heroMock.addEventListener('pointerleave', function(){ heroMock.style.transform = ''; });
    }
  }
})();
