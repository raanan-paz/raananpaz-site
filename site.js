(function () {
  var H = document.documentElement;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  // Mobile menu
  var menu = document.getElementById('mmenu');
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'menu-open' && menu) { menu.style.display = 'flex'; }
    if (act === 'menu-close' && menu) { menu.style.display = 'none'; }
    if (act === 'vprev' || act === 'vnext') {
      var tr = document.getElementById('vtrack');
      if (tr) tr.scrollBy({ left: act === 'vnext' ? -380 : 380, behavior: 'smooth' });
    }
    if (act === 'sound') { t.muted = !t.muted; if (t.paused) t.play();  setLbl(t.parentNode, !t.muted); }
    if (act === 'vsound') vSound(t);
    if (act === 'qprev') setQ(qi - 1);
    if (act === 'qnext') setQ(qi + 1);
  });


  // Sound labels and embedded players (Vimeo / YouTube): muted autoplay, tap to toggle sound
  function setLbl(box, on) {
    var l = box && box.querySelector('.sndlbl');
    if (!l) return;
    var a = l.querySelector('.ic-off'), b = l.querySelector('.ic-on');
    if (a) a.style.display = on ? 'none' : '';
    if (b) b.style.display = on ? '' : 'none';
  }
  function vSound(btn) {
    var f = btn.parentNode.querySelector('iframe');
    if (!f) return;
    var on = btn.getAttribute('data-on') !== '1';
    btn.setAttribute('data-on', on ? '1' : '0');
    var w = f.contentWindow;
    if (f.src.indexOf('vimeo') > -1) {
      w.postMessage(JSON.stringify({ method: 'setMuted', value: !on }), '*');
      if (on) { w.postMessage(JSON.stringify({ method: 'setVolume', value: 1 }), '*'); w.postMessage(JSON.stringify({ method: 'play' }), '*'); }
    } else {
      w.postMessage(JSON.stringify({ event: 'command', func: on ? 'unMute' : 'mute', args: [] }), '*');
      if (on) w.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [100] }), '*');
      w.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
    }
    setLbl(btn, on);
  }


  // YouTube clip cards: play inside the card, with sound, instead of leaving the site
  var playing = null;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.vid.card');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var m = (a.getAttribute('href') || '').match(/youtube\.com\/watch\?v=([\w-]{11})/);
    if (!m) return;
    e.preventDefault();
    if (playing && playing.a === a) return;
    if (playing) { playing.box.innerHTML = playing.html; playing = null; }
    var box = a.querySelector('span');
    playing = { a: a, box: box, html: box.innerHTML };
    box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + m[1] +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + (a.textContent || '').trim().replace(/"/g, '') +
      '" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen ' +
      'style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>';
  });

  // Quotes (home page)
  var Q = window.QUOTES || [];
  var qi = 0, dotsBox = document.getElementById('qdots'), timer = null;
  function setQ(i) {
    if (!Q.length) return;
    qi = (i + Q.length) % Q.length;
    var q = Q[qi];
    $$('[data-q]').forEach(function (el) {
      var f = el.getAttribute('data-q');
      if (f === 'logo') { el.src = q.logo; el.alt = q.org; el.style.height = q.lh; }
      else { el.textContent = q[f] || ''; }
    });
    if (dotsBox) {
      dotsBox.innerHTML = '';
      Q.forEach(function (x, j) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'המלצה ' + (j + 1));
        b.style.cssText = 'width:' + (j === qi ? '34px' : '12px') + ';height:12px;border-radius:6px;border:0;padding:0;background:' + (j === qi ? '#0D0A0B' : 'rgba(13,10,11,.25)') + ';cursor:pointer;transition:width .3s ease';
        b.addEventListener('click', function () { setQ(j); restart(); });
        dotsBox.appendChild(b);
      });
    }
  }
  function restart() { if (timer) clearInterval(timer); timer = setInterval(function () { setQ(qi + 1); }, 7000); }
  if (Q.length) { setQ(0); restart(); }

  // Plays filter
  var fbtns = $$('[data-filter]');
  fbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.getAttribute('data-filter');
      fbtns.forEach(function (x) {
        var on = x.getAttribute('data-filter') === a;
        x.style.background = on ? '#F5C542' : 'transparent';
        x.style.color = on ? '#0D0A0B' : '#F5C542';
      });
      $$('[data-aud]').forEach(function (el) {
        el.style.display = (a === 'all' || el.getAttribute('data-aud') === a) ? 'flex' : 'none';
      });
    });
  });

  // Intro animation runs once
  setTimeout(function () { H.classList.add('intro-done'); }, 2200);

  // Tiles reveal (home page)
  var bento = $('.bento');
  if (bento && 'IntersectionObserver' in window) {
    H.classList.add('tiles-armed');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { setTimeout(function () { H.classList.add('tiles-show'); }, 150); io.disconnect(); }
      });
    }, { threshold: 0.2 });
    io.observe(bento);
  }
})();

// Contact form: compose a WhatsApp message (no server needed)
(function () {
  Array.prototype.slice.call(document.querySelectorAll('form')).forEach(function (form) {
    var btn = form.querySelector('button');
    if (!btn) return;
    var note = document.createElement('p');
    note.textContent = 'הלחיצה תפתח הודעת וואטסאפ מוכנה אליי.';
    note.style.cssText = 'margin:0;font-size:14px;opacity:.75;text-align:center';
    form.appendChild(note);
    btn.addEventListener('click', function () {
      var lines = ['היי רענן, פנייה מהאתר:'], empty = true;
      Array.prototype.slice.call(form.querySelectorAll('label')).forEach(function (l) {
        var f = l.querySelector('input,select,textarea');
        if (!f) return;
        var name = (l.firstChild && l.firstChild.textContent || '').trim();
        var v = (f.value || '').trim();
        if (v && f.tagName !== 'SELECT') empty = false;
        if (v) lines.push(name + ': ' + v);
      });
      if (empty) { note.textContent = 'כתבו שם והודעה, ואז לחצו שליחה.'; return; }
      window.open('https://wa.me/972524378878?text=' + encodeURIComponent(lines.join('\n')), '_blank');
    });
  });
})();
