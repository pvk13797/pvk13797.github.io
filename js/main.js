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
})();
