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

// Contact form: sends the message to Raanan's email (Web3Forms), with the subject set by the page
(function () {
  var ENDPOINT = 'https://api.web3forms.com/submit', KEY = '2a3248f5-d60f-4ad2-b626-7d22b2d379e5';
  var BY_PAGE = { 'directing': 'בימוי', 'plays': 'מחזות וזכויות', 'hosting': 'הנחיה', 'actor': 'משחק וליהוק' };
  var page = (location.pathname.split('/').pop() || 'index').replace('.html', '');
  var EN = document.documentElement.lang === 'en';
  var TXT = EN ? { need: 'Please fill in your name, email and a message.', sending: 'Sending…', subj: 'Website enquiry', site: 'raananpaz.com (English)', ok1: 'Message sent — thank you!', ok2: 'I’ll get back to you soon.', err: 'Something went wrong. Please try again, or message me on <a href="https://wa.me/972524378878" target="_blank" rel="noopener" style="color:#F5C542">WhatsApp</a>.' }
    : { need: 'נא למלא שם, מייל או טלפון, והודעה.', sending: 'שולח…', subj: 'פנייה מהאתר', site: 'אתר raananpaz.com', ok1: 'ההודעה נשלחה, תודה!', ok2: 'אחזור אליך בהקדם.', err: 'משהו השתבש בשליחה. אפשר לנסות שוב, או לכתוב לי ב<a href="https://wa.me/972524378878" target="_blank" rel="noopener" style="color:#F5C542">וואטסאפ</a>.' };
  Array.prototype.slice.call(document.querySelectorAll('form')).forEach(function (form) {
    var btn = form.querySelector('button');
    if (!btn) return;
    var sel = form.querySelector('select');
    if (sel && BY_PAGE[page]) {
      Array.prototype.slice.call(sel.options).forEach(function (o) { if (o.text === BY_PAGE[page]) sel.value = o.value || o.text; });
    }
    var note = document.createElement('p');
    note.setAttribute('role', 'status');
    note.style.cssText = 'margin:0;font-size:15px;text-align:center;color:#D9D0C2;min-height:1em';
    form.appendChild(note);
    form.addEventListener('submit', function (e) { e.preventDefault(); btn.click(); });
    btn.addEventListener('click', function () {
      var data = {}, name = '', contact = '', msg = '', nameSet = false;
      Array.prototype.slice.call(form.querySelectorAll('label')).forEach(function (l) {
        var f = l.querySelector('input,select,textarea');
        if (!f) return;
        var label = (l.firstChild && l.firstChild.textContent || '').trim();
        var v = (f.value || '').trim();
        data[label] = v;
        if (f.tagName === 'TEXTAREA') msg = v;
        else if (f.tagName === 'INPUT') { if (!name && !nameSet) { name = v; nameSet = true; } else contact = v; }
      });
      if (!name || !contact || !msg) { note.style.color = '#F5C542'; note.textContent = TXT.need; return; }
      data.access_key = KEY;
      var subjSel = form.querySelector('select');
      data.subject = TXT.subj + ' – ' + (subjSel ? subjSel.value : '') + ' – ' + name;
      data.from_name = TXT.site;
      data[EN ? 'Page' : 'עמוד'] = location.href;
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) data.replyto = contact;
      btn.disabled = true; btn.style.opacity = '.6';
      note.style.color = '#D9D0C2'; note.textContent = TXT.sending;
      var ctl = window.AbortController ? new AbortController() : null;
      if (ctl) setTimeout(function () { ctl.abort(); }, 15000);
      fetch(ENDPOINT, { signal: ctl ? ctl.signal : undefined, method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw j; }); })
        .then(function () {
          form.innerHTML = '<div role="status" style="text-align:center;padding:30px 10px">' +
            '<div style="width:64px;height:64px;margin:0 auto 18px;border-radius:50%;background:#F5C542;display:flex;align-items:center;justify-content:center">' +
            '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#0D0A0B" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
            '<p style="margin:0 0 8px;font-size:24px;font-weight:800;color:#F3EBDD">' + TXT.ok1 + '</p>' +
            '<p style="margin:0;font-size:16px;color:#D9D0C2">' + TXT.ok2 + '</p></div>';
        })
        .catch(function () {
          btn.disabled = false; btn.style.opacity = '';
          note.style.color = '#F5C542';
          note.innerHTML = TXT.err;
        });
    });
  });
})();
