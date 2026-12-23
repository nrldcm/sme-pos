(function () {
  var d = document;
  function ready() {
    var nav = d.querySelector('[data-nav="' + d.body.className + '"]');
    if (nav) nav.setAttribute('aria-current', 'page');
    var menu = d.getElementById('menu');
    function open(on) { d.body.classList.toggle('menu-open', on); menu.setAttribute('aria-expanded', on); }
    menu.addEventListener('click', function () { open(!d.body.classList.contains('menu-open')); });
    d.querySelectorAll('.main a, #side a').forEach(function (a) { a.addEventListener('click', function () { open(false); }); });
    var art = d.getElementById('manual');
    if (art) docs(art);
    if (d.getElementById('contact')) contact();
  }
  // Builds the subject and the text of the email from the form.
  // The address is not written anywhere in the pages. It is put together only when a person clicks, so programs that collect addresses find nothing.
  function contact() {
    var bits = [58,37,46,60,42,63,109,64,41,18,56,47,52,45,51,118,58,55,54], form = d.getElementById('c-form'), f = form.elements, status = d.getElementById('c-status');
    var says = { order: 'Anything else? (optional)', license: 'Anything else? (optional)', problem: 'What happened? What did you do just before it?', question: 'Your question' };
    function to() { return bits.map(function (n, i) { return String.fromCharCode((n - i) ^ 73); }).join(''); }
    function val(n) { return f[n].value.trim(); }
    function type() { return form.querySelector('[name=type]:checked').value; }
    function pcs() { var n = Math.max(1, parseInt(val('pcs'), 10) || 1); return n + (n === 1 ? ' computer' : ' computers'); }
    function subject() {
      var t = type(), who = t === 'question' ? val('name') : val('store');
      var what = t === 'order' ? 'Order: ' + val('plan') + ', ' + pcs() : t === 'license' ? 'License: ' + val('want') : t === 'problem' ? 'Problem: ' + val('bad') + ' (' + val('where') + ')' : 'Question: ' + val('about');
      return what + (who ? ' - ' + who : '');
    }
    var names = { store: 'Store', name: 'Name', phone: 'Phone', place: 'City or town', kind: 'Kind of store', want: 'Request', plan: 'Plan', pcs: 'Computers', install: 'Installation ID', machine: 'Machine ID', bad: 'How bad', where: 'Where', version: 'My Store version', about: 'About' };
    function body() {
      var t = type(), first = { order: 'I want to get My Store for my store.', license: 'I need help with my license.', problem: 'I have a problem with My Store.', question: 'I have a question about My Store.' }[t], lines = [];
      form.querySelectorAll('.fields label').forEach(function (l) {
        var box = l.querySelector('input,select'); if (box && !l.hidden && box.value.trim()) lines.push(names[box.name] + ': ' + box.value.trim());
      });
      return 'Hello My Store,\n\n' + first + '\n\n' + lines.join('\n') + (val('message') ? '\n\n' + (t === 'problem' ? 'What happened:\n' : t === 'question' ? '' : 'Note:\n') + val('message') : '') + '\n\nThank you' + (val('name') ? ',\n' + val('name') : '.');
    }
    function show() {
      var t = type();
      form.querySelectorAll('[data-for]').forEach(function (e) { e.hidden = e.getAttribute('data-for').split(' ').indexOf(t) < 0; });
      if (t === 'license') { // only ask what this request needs
        f.plan.closest('label').hidden = val('want') !== 'Change to another plan';
        f.pcs.closest('label').hidden = val('want') !== 'Add more computers';
      }
      d.getElementById('c-say').textContent = says[t];
      d.getElementById('c-subject').textContent = subject();
      d.getElementById('c-body').textContent = body();
    }
    function missing() {
      var need = [].slice.call(form.querySelectorAll('[required]')).filter(function (x) { return !x.closest('label').hidden; });
      if (type() === 'problem' || type() === 'question') need.push(f.message);
      form.querySelectorAll('.bad').forEach(function (x) { x.classList.remove('bad'); });
      var empty = need.filter(function (x) { return !x.value.trim(); });
      empty.forEach(function (x) { x.classList.add('bad'); });
      if (empty.length) { status.textContent = 'Please fill in the marked ' + (empty.length === 1 ? 'box' : 'boxes') + ' first.'; empty[0].focus(); }
      return empty.length > 0;
    }
    form.addEventListener('input', show);
    // "Copy both" in My Store gives two lines: put each ID in its own box.
    form.addEventListener('paste', function (e) {
      var m = /Installation ID:\s*(\S+)[\s\S]*Machine ID:\s*(\S+)/i.exec(e.clipboardData.getData('text'));
      if (!m || (e.target !== f.install && e.target !== f.machine)) return;
      e.preventDefault(); f.install.value = m[1]; f.machine.value = m[2]; show();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    d.querySelectorAll('[data-plan]').forEach(function (a) { a.addEventListener('click', function () { form.querySelector('[value=order]').checked = true; f.plan.value = a.getAttribute('data-plan'); show(); }); });
    d.querySelectorAll('[data-send]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        status.textContent = '';
        if (!e.isTrusted || missing()) return;
        var how = b.getAttribute('data-send'), s = subject(), m = body().replace(/\r?\n/g, '\r\n');
        if (how === 'copy') navigator.clipboard.writeText('To: ' + to() + '\r\nSubject: ' + s + '\r\n\r\n' + m).then(function () { status.textContent = 'Copied. Paste it into your email.'; }, function () { status.textContent = 'Your browser did not allow copying. Please use one of the other buttons.'; });
        else if (how === 'gmail') { window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to()) + '&su=' + encodeURIComponent(s) + '&body=' + encodeURIComponent(m), '_blank', 'noopener'); status.textContent = 'Gmail opened in a new tab. Press Send there.'; }
        else { location.href = 'mailto:' + to() + '?subject=' + encodeURIComponent(s) + '&body=' + encodeURIComponent(m); status.textContent = 'If nothing opened, this device has no email app. Use Gmail, or copy it.'; }
      });
    });
    show();
  }
  function docs(art) {
    // Group each "##" heading with what follows it, so search and the highlight work per section.
    var secs = [], cur = null;
    Array.prototype.slice.call(art.children).forEach(function (el) {
      if (el.tagName === 'H2') {
        cur = d.createElement('section');
        cur.id = 'sec-' + el.id;
        cur.setAttribute('data-id', el.id);
        art.insertBefore(cur, el);
        secs.push(cur);
        if (el.id === 'contents') cur.className = 'toc-section';
      }
      if (cur) cur.appendChild(el);
    });
    // Pictures: the alt text becomes a caption; a click opens the full size.
    Array.prototype.slice.call(art.querySelectorAll('img')).forEach(function (im) {
      var p = im.parentNode, fig = d.createElement('figure'), a = d.createElement('a');
      a.href = im.getAttribute('src'); a.target = '_blank'; a.rel = 'noopener';
      p.insertBefore(fig, im); a.appendChild(im); fig.appendChild(a);
      if (im.alt) { var c = d.createElement('figcaption'); c.textContent = im.alt; fig.appendChild(c); }
      if (p.tagName === 'P' && !p.textContent.trim() && p.children.length === 1) p.parentNode.replaceChild(fig, p);
    });
    var links = Array.prototype.slice.call(d.querySelectorAll('#side a'));
    var q = d.getElementById('q'), none = d.getElementById('none');
    function filter() {
      var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), shown = 0, first = null;
      secs.forEach(function (s) {
        var ok = !words.length || (s.className !== 'toc-section' && words.every(function (w) { return s.textContent.toLowerCase().indexOf(w) >= 0; }));
        s.hidden = !ok && !!words.length;
        if (ok && s.className !== 'toc-section') { shown++; first = first || s; }
        links.forEach(function (a) {
          if (a.getAttribute('href') === '#' + s.getAttribute('data-id')) a.parentNode.hidden = s.hidden;
        });
      });
      none.hidden = !words.length || shown > 0;
      return first;
    }
    q.addEventListener('input', filter);
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var f = filter(); if (f) { f.scrollIntoView(); d.body.classList.remove('menu-open'); } }
    });
    d.getElementById('print').addEventListener('click', function () { window.print(); });
    // Highlight the section being read.
    var heads = Array.prototype.slice.call(art.querySelectorAll('h2,h3')).filter(function (h) { return h.id && h.id !== 'contents'; });
    function mark() {
      var cur = heads[0];
      heads.forEach(function (h) { if (h.getBoundingClientRect().top < 120) cur = h; });
      links.forEach(function (a) { a.classList.toggle('on', !!cur && a.getAttribute('href') === '#' + cur.id); });
    }
    addEventListener('scroll', mark, { passive: true });
    mark();
    if (location.hash) { var t = d.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready); else ready();
})();
