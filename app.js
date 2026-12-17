(() => {
  document.getElementById('year').textContent = new Date().getFullYear();

  // Entrance: each part rises once as it comes into view.
  const risers = document.querySelectorAll('.rise');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    risers.forEach((el, i) => {
      if (!el.closest('.hero')) el.style.transitionDelay = `${(i % 4) * 70}ms`;
      io.observe(el);
    });
  } else {
    risers.forEach((el) => el.classList.add('in'));
  }
  // Anchor jumps skip past elements without them ever "entering"; show
  // everything at or above the fold so a jump never lands on blank space.
  let ticking = false;
  const sweep = () => {
    ticking = false;
    risers.forEach((el) => {
      if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) el.classList.add('in');
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } }, { passive: true });
  addEventListener('hashchange', sweep);
  sweep();

  // Session picker: swaps the example photo and details, pre-fills the form.
  const photos = {
    wedding:  { src: 'img/wedding-table-sm.webp', w: 900, h: 1260, alt: 'Two white wedding cakes on a lace-covered table with white lilies and pink roses', label: 'Wedding' },
    portrait: { src: 'img/portrait-sm.webp',      w: 900, h: 1125, alt: 'Close portrait of a young woman with a nose ring and gold chain against a dusty pink wall', label: 'Portrait' },
    event:    { src: 'img/graduation-sm.webp',    w: 900, h: 1350, alt: 'A graduate in a navy gown jumping with both hands making peace signs', label: 'Event' },
  };
  const buttons = [...document.querySelectorAll('.picker [role="radio"]')];
  const panels = document.querySelectorAll('.session');
  const img = document.getElementById('session-img');
  const cta = document.getElementById('session-cta');
  const select = document.getElementById('f-session');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function choose(key, focus) {
    const p = photos[key];
    buttons.forEach((b) => {
      const on = b.dataset.session === key;
      b.setAttribute('aria-checked', on);
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    panels.forEach((pn) => { pn.hidden = pn.dataset.panel !== key; });
    cta.textContent = `Book a ${p.label.toLowerCase()} session`;
    select.value = p.label;
    if (img.getAttribute('src') === p.src) return;
    const swap = () => { img.src = p.src; img.width = p.w; img.height = p.h; img.alt = p.alt; img.classList.remove('swapping'); };
    if (reduce) { swap(); return; }
    img.classList.add('swapping');
    setTimeout(swap, 200);
  }

  buttons.forEach((b, i) => {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', () => choose(b.dataset.session, false));
    b.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      const next = buttons[(i + dir + buttons.length) % buttons.length];
      choose(next.dataset.session, true);
    });
  });

  // Booking form: inline errors next to each field, then Formspree.
  const form = document.getElementById('booking');
  const status = document.getElementById('form-status');
  const dateInput = document.getElementById('f-date');
  const today = new Date();
  dateInput.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const checks = {
    name:  (v) => v.trim().length > 0,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    date:  (v) => v && v >= dateInput.min,
  };

  function validate() {
    let first = null;
    Object.entries(checks).forEach(([name, ok]) => {
      const input = form.elements[name];
      const err = document.getElementById(`e-${name}`);
      const good = ok(input.value);
      input.setAttribute('aria-invalid', String(!good));
      if (good) { err.hidden = true; input.removeAttribute('aria-describedby'); }
      else { err.hidden = false; input.setAttribute('aria-describedby', err.id); first = first || input; }
    });
    return first;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = validate();
    if (bad) { bad.focus(); return; }
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Sending…';
    status.className = 'form-status'; status.textContent = '';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      choose('wedding', false);
      status.classList.add('ok');
      status.textContent = 'Request sent. Josh will reply with availability, usually within a day.';
    } catch {
      status.classList.add('bad');
      status.textContent = 'That did not send. Check your connection and try again.';
    } finally {
      btn.disabled = false; btn.textContent = 'Send request';
    }
  });
})();
