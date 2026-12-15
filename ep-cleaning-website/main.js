/* E&P Cleaning Services - menu, tabs, checklist and forms.
   Forms build a message and open WhatsApp / text (once a number is in site-config.js), otherwise copy it and open Facebook. */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.SITE || {};
  const params = new URLSearchParams(location.search);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Header + mobile menu */
  const hdr = $('.hdr');
  const onScroll = () => hdr && hdr.classList.toggle('scrolled', window.scrollY > 10);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  const burger = $('.burger'), nav = $('.nav');
  if (burger && nav) {
    const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); document.body.style.overflow = ''; };
    burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); document.body.style.overflow = o ? 'hidden' : ''; });
    $$('a', nav).forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* Reveal on scroll (never leaves content hidden) */
  const rv = $$('.rv'); const show = (el) => el.classList.add('in');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    rv.forEach((el) => io.observe(el));
    let tk = false;
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; rv.forEach((el) => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) show(el); }); }); } }, { passive: true });
  } else rv.forEach(show);
  setTimeout(() => rv.forEach(show), 2500);

  /* Tabs with sliding indicator + arrow keys (?tab=moving opens a tab) */
  $$('[role=tablist]').forEach((list) => {
    const tabs = $$('[role=tab]', list), ind = $('.ind', list);
    const cur = () => tabs.find((x) => x.getAttribute('aria-selected') === 'true');
    const move = (tb) => { if (ind && tb) { ind.style.width = tb.offsetWidth + 'px'; ind.style.transform = `translateX(${tb.offsetLeft}px)`; } };
    const select = (tb, focus) => {
      tabs.forEach((x) => { const on = x === tb; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      move(tb); if (focus) tb.focus();
    };
    tabs.forEach((tb, i) => {
      tb.addEventListener('click', () => select(tb));
      tb.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); } });
    });
    const want = tabs.find((x) => x.dataset.id === params.get('tab'));
    select(want || cur() || tabs[0]);
    if (want && location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 60); }
    addEventListener('resize', () => move(cur())); addEventListener('load', () => move(cur()));
    if (document.fonts) document.fonts.ready.then(() => move(cur()));
  });

  /* Contact links from site-config.js: fill WhatsApp / call / text links and the shown number */
  const waLink = (t) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t || `Hi Ewa and Przemek, I’d like a quote for `)}`;
  if (S.whatsapp) $$('[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa); });
  if (S.phoneIntl) { $$('[data-tel]').forEach((a) => { a.href = 'tel:' + S.phoneIntl; }); $$('[data-phone]').forEach((el) => { el.textContent = S.phone || S.phoneIntl; }); }

  /* Moving-out checklist: ticks are kept in this browser only */
  const cl = $('[data-checklist]');
  if (cl) {
    const KEY = 'ep-moveout', boxes = $$('input[type=checkbox]', cl), ring = $('[data-ring]'), done = $('[data-done]'), msg = $('[data-msg]');
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    boxes.forEach((b) => { b.checked = !!saved[b.name]; });
    const say = (n, t) => n === 0 ? 'Let’s get started.' : n === t ? 'All done. Good luck with the check-out!' : n / t >= .75 ? 'Nearly there.' : n / t >= .5 ? 'Halfway there.' : n / t >= .25 ? 'A quarter done. Keep going.' : 'Good start.';
    const render = (save) => {
      const n = boxes.filter((b) => b.checked).length, t = boxes.length;
      done.textContent = n; ring.style.setProperty('--v', n / t); ring.classList.toggle('done', n === t); msg.textContent = say(n, t);
      $$('.cl-group', cl).forEach((g) => { const gb = $$('input', g), gn = gb.filter((b) => b.checked).length; $('[data-gcount]', g).textContent = `${gn}/${gb.length}`; g.classList.toggle('all', gn === gb.length); });
      if (save) { const o = {}; boxes.forEach((b) => { if (b.checked) o[b.name] = 1; }); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
    };
    boxes.forEach((b) => b.addEventListener('change', () => render(true)));
    const pr = $('[data-print]'); if (pr) pr.addEventListener('click', () => window.print());
    const rs = $('[data-reset]'); if (rs) rs.addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); render(true); });
    render(false);
  }

  /* Prefill from links: quote.html?service=tenancy ticks that service */
  const svc = params.get('service');
  if (svc) $$(`input[name="service"]`).forEach((r) => { if (r.dataset.key === svc) r.checked = true; });
  const issue = params.get('issue'), det = $('#q-details');
  if (issue && det && !det.value) det.value = issue + ' ';
  const topic = params.get('topic');
  if (topic) $$('input[name="topic"]').forEach((r) => { if (r.value === topic) r.checked = true; });
  const when = params.get('when');
  if (when) $$('input[name="when"]').forEach((r) => { if (r.value === when) r.checked = true; });

  /* Forms */
  const rules = {
    name: (v) => v.trim().length >= 2 || 'Please enter your name.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    phone: (v) => { const d = v.replace(/\D/g, ''); return (d.length >= 10 && d.length <= 13) || 'Please enter a valid phone number.'; },
    postcode: (v) => /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v.trim()) || 'Please enter a full postcode, e.g. LA4 5AA.',
    details: (v) => v.trim().length >= 10 || 'Please tell us a little about the clean (a few words is fine).',
    message: (v) => v.trim().length >= 5 || 'Please tell us a little more.',
  };
  $$('form[data-send]').forEach((form) => {
    const fields = $$('input, textarea, select', form).filter((el) => rules[el.name] && el.required);
    const check = (el) => { const r = rules[el.name](el.value), box = el.closest('.f'), err = box && $('.err', box), ok = r === true; if (box) box.classList.toggle('bad', !ok); if (err) err.textContent = ok ? '' : r; el.setAttribute('aria-invalid', String(!ok)); return ok; };
    fields.forEach((el) => {
      el.addEventListener('blur', (e) => { if (e.relatedTarget && e.relatedTarget.closest('.form-foot')) return; const bx = el.closest('.f'); if (!el.value.trim() && !(bx && bx.classList.contains('bad'))) return; check(el); });
      el.addEventListener('input', () => { const bx = el.closest('.f'); if (bx && bx.classList.contains('bad')) check(el); });
    });
    const status = $('.status', form), btn = $('button[type=submit]', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.elements._honey && form.elements._honey.value) return;
      if (fields.map(check).includes(false)) { status.className = 'status bad'; status.textContent = 'Please fix the highlighted fields and try again.'; const f = $('.f.bad input, .f.bad textarea, .f.bad select', form); if (f) f.focus(); return; }
      const via = (e.submitter && e.submitter.value) || 'wa';
      const fd = new FormData(form);
      $$('fieldset[data-multi]', form).forEach((fs) => { const n = fs.dataset.multi, vals = fd.getAll(n); fd.set(n, vals.join(', ')); });
      const labels = { service: 'Clean needed', topic: 'Property', when: 'How often', details: 'Details', postcode: 'Postcode', name: 'Name', phone: 'Phone', message: 'Message', subject: 'About' };
      const lines = [...fd].filter(([k, v]) => labels[k] && String(v).trim()).map(([k, v]) => `${labels[k]}: ${String(v).trim()}`);
      const msg = `Hi E&P, ${form.dataset.send} from your website.\n\n${lines.join('\n')}`;
      const first = String(fd.get('name') || '').trim().split(' ')[0];
      status.className = 'status ok';
      if (via === 'fb' || !S.whatsapp) {
        const copy = () => { try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(msg); } catch (er) {} return Promise.reject(new Error('no clipboard')); };
        status.innerHTML = `<strong>Nearly there${first ? ', ' + esc(first) : ''}!</strong> Your message is <span data-cp>ready below</span>. Facebook is opening: tap <b>Message</b> on our page, paste it in and press send. Didn’t open? <a href="${S.facebook}" target="_blank" rel="noopener">Open our Facebook page</a>.<textarea readonly aria-label="Your message">${esc(msg)}</textarea>`;
        const ta = $('textarea', status), cp = $('[data-cp]', status);
        copy().then(() => { cp.textContent = 'copied'; }, () => { try { ta.select(); if (document.execCommand('copy')) cp.textContent = 'copied'; } catch (er) {} });
        window.open(S.facebook, '_blank', 'noopener');
      } else {
        const waUrl = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`, smsUrl = `sms:${S.phoneIntl}?&body=${encodeURIComponent(msg)}`;
        status.innerHTML = `<strong>Nearly there${first ? ', ' + esc(first) : ''}!</strong> Your message is written and waiting in ${via === 'sms' ? 'your messages app' : 'WhatsApp'}. Just press <b>send</b>. Didn’t open? <a href="${waUrl}" target="_blank" rel="noopener" data-via="wa">Open WhatsApp</a>${S.phoneIntl ? `, <a href="${smsUrl}" data-via="sms">send it as a text</a> or call <a href="tel:${S.phoneIntl}">${esc(S.phone || S.phoneIntl)}</a>` : ''}.`;
        if (via === 'sms') location.href = smsUrl; else window.open(waUrl, '_blank', 'noopener');
      }
      status.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  });

  /* Cookie notice + year */
  const ck = $('.cookie');
  if (ck) {
    let seen = false; try { seen = localStorage.getItem('ep-cookies') === '1'; } catch (e) {}
    if (!seen) ck.hidden = false;
    $('button', ck).addEventListener('click', () => { ck.hidden = true; try { localStorage.setItem('ep-cookies', '1'); } catch (e) {} });
  }
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
