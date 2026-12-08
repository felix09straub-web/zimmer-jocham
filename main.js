/* Kleine Helfer für die Website – hier muss normalerweise nichts geändert werden. */
(function () {
  'use strict';

  /* ---- Menü auf dem Handy ---- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('hauptmenue');
  if (toggle && nav) {
    var close = function () {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    };
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---- Jahreszahl in der Fußzeile ---- */
  var jahr = document.getElementById('jahr');
  if (jahr) jahr.textContent = new Date().getFullYear();

  /* ---- Sanftes Einblenden beim Scrollen ---- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
          setTimeout(function () { en.target.classList.add('done'); }, 1300);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Kopfzeile: Schatten beim Scrollen (leichtgewichtig) ---- */
  var header = document.querySelector('.site-header');
  if (header) {
    var ticking = false;
    var update = function () { header.classList.toggle('scrolled', window.scrollY > 8); ticking = false; };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---- Menü: aktuellen Abschnitt markieren ---- */
  if ('IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('.nav a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || !links[en.target.id]) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        links[en.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* ---- Foto-Ansicht für die Zimmerfotos ---- */
  var dlg = document.getElementById('lightbox');
  if (dlg && typeof dlg.showModal === 'function') {
    var lbImg = dlg.querySelector('.lb-img');
    var lbCap = dlg.querySelector('.lb-cap');
    var list = [], pos = 0, title = '', startX = null;

    var show = function (i) {
      pos = (i + list.length) % list.length;
      lbImg.src = list[pos];
      lbImg.alt = title + ' – Foto ' + (pos + 1) + ' von ' + list.length;
      lbCap.textContent = list.length > 1 ? title + ' · ' + (pos + 1) + ' / ' + list.length : title;
      if (list.length > 1) { new Image().src = list[(pos + 1) % list.length]; }
    };

    document.querySelectorAll('.card-photo').forEach(function (btn) {
      btn.addEventListener('click', function () {
        list = btn.dataset.photos.split(' ');
        title = btn.dataset.title;
        dlg.classList.toggle('single', list.length < 2);
        show(0);
        dlg.showModal();
      });
    });

    dlg.querySelector('.lb-prev').addEventListener('click', function () { show(pos - 1); });
    dlg.querySelector('.lb-next').addEventListener('click', function () { show(pos + 1); });
    dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(pos - 1);
      if (e.key === 'ArrowRight') show(pos + 1);
    });
    dlg.addEventListener('pointerdown', function (e) { startX = e.clientX; });
    dlg.addEventListener('pointerup', function (e) {
      if (startX === null || list.length < 2) return;
      var dx = e.clientX - startX; startX = null;
      if (Math.abs(dx) > 50) show(dx < 0 ? pos + 1 : pos - 1);
    });
    dlg.addEventListener('close', function () { lbImg.removeAttribute('src'); });
  }

  /* ---- Anfrage-Formular: baut eine fertige E-Mail ---- */
  var form = document.getElementById('anfrage');
  if (!form) return;

  var errorBox = document.getElementById('form-error');
  var mailLink = document.getElementById('mail');
  var today = new Date().toISOString().slice(0, 10);
  form.von.min = today;
  form.bis.min = today;
  form.von.addEventListener('change', function () {
    form.bis.min = form.von.value || today;
  });

  // „Anfragen“-Knöpfe an den Zimmerkarten wählen das passende Zimmer vor
  document.querySelectorAll('[data-room]').forEach(function (btn) {
    btn.addEventListener('click', function () { form.zimmer.value = btn.dataset.room; });
  });

  function datum(iso) {
    var p = iso.split('-');
    return p[2] + '.' + p[1] + '.' + p[0];
  }
  function fehler(text) { errorBox.textContent = text; errorBox.hidden = false; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorBox.hidden = true;

    if (!form.von.value || !form.bis.value) return fehler('Bitte Anreise und Abreise auswählen.');
    if (form.bis.value <= form.von.value) return fehler('Die Abreise muss nach der Anreise liegen.');
    if (!form.name.value.trim()) return fehler('Bitte tragen Sie Ihren Namen ein.');

    var an = mailLink ? mailLink.getAttribute('href').replace(/^mailto:/, '') : '';
    var zeilen = [
      'Guten Tag,',
      '',
      'ich möchte gerne anfragen:',
      '',
      'Anreise: ' + datum(form.von.value),
      'Abreise: ' + datum(form.bis.value),
      'Zimmer: ' + form.zimmer.value,
      'Personen: ' + form.personen.value,
      'Frühstück: ' + form.fruehstueck.value,
    ];
    if (form.nachricht.value.trim()) zeilen.push('', form.nachricht.value.trim());
    zeilen.push('', 'Viele Grüße', form.name.value.trim());

    var betreff = 'Anfrage ' + datum(form.von.value) + ' – ' + datum(form.bis.value);
    window.location.href = 'mailto:' + an +
      '?subject=' + encodeURIComponent(betreff) +
      '&body=' + encodeURIComponent(zeilen.join('\r\n'));
  });
})();
