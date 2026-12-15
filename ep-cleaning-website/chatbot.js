/* E&P Cleaning Services - little help chat with set answers. Nothing is sent anywhere until the visitor taps a link. */
(function () {
  'use strict';
  const S = window.SITE || {};
  const css = `
.lt-btn{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:10px;padding:9px 18px 9px 9px;border:0;border-radius:999px;background:#10264a;color:#fff;font:700 .95rem 'Nunito Sans',system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 30px -12px rgba(10,26,53,.8);transition:transform .3s cubic-bezier(.22,.7,.2,1),background .3s}
.lt-btn:hover{transform:translateY(-3px);background:#1b3a68}.lt-btn i{width:34px;height:34px;border-radius:50%;background:#e2c48a;color:#10264a;display:grid;place-items:center;font-style:normal;font-size:1rem}
.lt-box{position:fixed;right:18px;bottom:84px;z-index:80;width:min(370px,calc(100vw - 24px));height:min(520px,calc(100vh - 120px));display:flex;flex-direction:column;background:#fbf8f2;border-radius:18px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(10,26,53,.6);transform-origin:bottom right;animation:ltIn .3s cubic-bezier(.22,.7,.2,1)}
@keyframes ltIn{from{opacity:0;transform:scale(.94) translateY(10px)}to{opacity:1;transform:none}}
.lt-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#10264a;color:#fff;border-bottom:3px solid #b8893a}
.lt-head b{font:700 1.1rem 'Playfair Display',Georgia,serif;display:block}.lt-head small{color:#e2c48a;font:400 1.15rem 'Allura',cursive}
.lt-head button{margin-left:auto;background:transparent;border:0;color:#fff;font-size:1.5rem;cursor:pointer;width:36px;height:36px;border-radius:50%}.lt-head button:hover{background:rgba(255,255,255,.15)}
.lt-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.lt-msg{max-width:86%;padding:10px 14px;border-radius:14px;font:.95rem/1.5 'Nunito Sans',system-ui,sans-serif;white-space:pre-line;animation:ltIn .25s ease}
.lt-bot{background:#fff;color:#1a2333;border:1px solid #e8e0d0;border-bottom-left-radius:4px;align-self:flex-start}.lt-bot a{color:#10264a;font-weight:700;text-decoration-color:#b8893a}
.lt-me{background:#10264a;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}
.lt-chips{display:flex;flex-wrap:wrap;gap:6px}.lt-chips button{border:1.5px solid #10264a;background:#fff;color:#10264a;border-radius:999px;padding:6px 12px;font:600 .86rem 'Nunito Sans',system-ui,sans-serif;cursor:pointer;transition:background .25s,color .25s}.lt-chips button:hover{background:#10264a;color:#fff}
.lt-form{display:flex;gap:8px;padding:12px;border-top:1px solid #e8e0d0;background:#fff}.lt-form input{flex:1;min-width:0;border:2px solid #e8e0d0;border-radius:999px;padding:10px 14px;font:inherit}.lt-form input:focus{outline:0;border-color:#10264a}
.lt-form button{border:0;background:#b8893a;color:#fff;border-radius:999px;padding:0 16px;font-weight:700;cursor:pointer}
.lt-typing{display:inline-flex;gap:4px}.lt-typing span{width:6px;height:6px;border-radius:50%;background:#9aa3b2;animation:ltDot 1s infinite}.lt-typing span:nth-child(2){animation-delay:.15s}.lt-typing span:nth-child(3){animation-delay:.3s}
@keyframes ltDot{0%,100%{opacity:.3}50%{opacity:1}}
@media(max-width:640px){.lt-btn{bottom:84px;right:12px;padding:7px}.lt-btn span{display:none}.lt-box{right:12px;bottom:140px;height:min(480px,calc(100vh - 170px))}}
@media(prefers-reduced-motion:reduce){.lt-box,.lt-msg{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.className = 'lt-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Open help chat'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i aria-hidden="true">✦</i><span>Ask us</span>';
  document.body.appendChild(btn);
  let box, log, input, started = false;

  // WhatsApp / call once a number is in site-config.js, Facebook until then
  const fb = () => `<a href="${S.facebook}" target="_blank" rel="noopener">Facebook</a>`;
  const reach = (t) => S.whatsapp ? `<a href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t || 'Hi E&P, ')}" target="_blank" rel="noopener">WhatsApp</a>` : fb();
  const call = () => S.phoneIntl ? ` or call <a href="tel:${S.phoneIntl}">${S.phone || S.phoneIntl}</a>` : '';
  const MAIN = ['Get a quote', 'Moving out', 'Regular cleaning', 'Offices', 'Contact'];
  const MAP = { 'Get a quote': 'quote', 'Moving out': 'end of tenancy', 'Regular cleaning': 'regular', 'Offices': 'office', 'Contact': 'contact', 'Checklist': 'checklist', 'Area': 'area' };
  const intents = [
    { re: /checklist|list of what/i, run: () => say(`Our free <a href="end-of-tenancy.html#list">moving-out checklist</a> goes room by room. Tick things off as you go, and it remembers your progress on your device.`).then(() => chips(['Moving out', 'Get a quote'])) },
    { re: /tenancy|moving out|move out|check.?out|deposit|landlord|letting|agent/i, run: () => say(`End of tenancy cleans cover the whole property: oven and appliances, limescale, inside cupboards, skirting boards and more. Tell us your moving date and the size of the place. <a href="services.html?tab=moving#tenancy">End of tenancy cleaning</a>`).then(() => chips(['Checklist', 'Get a quote'])) },
    { re: /move.?in|moving in|new (home|house|flat)/i, run: () => say(`Move-in cleans get everything fresh before you unpack, cupboards and wardrobes included. <a href="services.html?tab=moving#movein">Move-in cleaning</a>`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /regular|weekly|fortnight|monthly|every week|set day/i, run: () => say(`Regular cleans happen on a set day, weekly, fortnightly or monthly, so the house never gets on top of you. <a href="services.html?tab=homes#regular">Regular cleaning</a>`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /office|business|commercial|work ?place|shop|salon|premises/i, run: () => say(`We clean offices, shops and small business premises at times that suit you. <a href="services.html?tab=business#offices">Office cleaning</a>`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /deep|one.?off|spring|house|home|flat|kitchen|bathroom/i, run: () => say(`For homes we do one-off and deep cleans as well as regular cleaning. <a href="services.html?tab=homes#homes">Home cleaning</a>`).then(() => chips(['Regular cleaning', 'Get a quote'])) },
    { re: /product|chemical|eco|equipment|hoover|vacuum|bring/i, run: () => say(`Ask us about products and equipment when you get in touch and we’ll tell you what we bring. Message us on ${reach()}${call()}.`).then(() => chips(MAIN)) },
    { re: /key|be (at )?home|be in|access|pets?|dog|cat/i, run: () => say(`You don’t always need to be in. Lots of people leave a key or a code. Let us know about access and any pets, and we’ll sort out what works.`).then(() => chips(MAIN)) },
    { re: /experience|how long|years|who are you|ewa|przemek|about/i, run: () => say(`E&amp;P is Ewa and Przemek. We’ve been cleaning for ten years, homes, offices and moving-out cleans.`).then(() => chips(MAIN)) },
    { re: /insur|dbs|check|reference|review|trust/i, run: () => say(`Ask us anything you’d like to know before booking: message us on ${reach()}${call()}.`).then(() => chips(MAIN)) },
    { re: /quote|price|cost|how much|charge|rate|per hour|£|cheap/i, run: () => say(`Prices depend on the type of clean, the size of the place and how often. Use the <a href="quote.html">quote form</a> and we’ll come back to you with a price.`).then(() => chips(['Moving out', 'Contact'])) },
    { re: /area|where|cover|near|local|postcode|location|based|morecambe|lancaster|heysham|carnforth|bolton.le.sands|hest bank|\bla\d/i, run: () => say(`We’re based in Morecambe. Send us your postcode using the <a href="contact.html#areas">area check</a> and we’ll let you know if we cover you.`).then(() => chips(MAIN)) },
    { re: /contact|phone|call|number|whatsapp|text|message|hours|open|facebook|reach|email/i, run: () => say(S.whatsapp ? `💬 <a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>${S.phoneIntl ? `\n📞 Call <a href="tel:${S.phoneIntl}">${S.phone || S.phoneIntl}</a>` : ''}\n👍 ${fb()}` : `👍 Message us on ${fb()}\n✉️ Or use the <a href="contact.html#message">message form</a>, it writes the message for you.`).then(() => chips(MAIN)) },
    { re: /service|what do you do|offer|do you do/i, run: () => say(`Home cleaning, regular cleaning, end of tenancy and move-in cleans, offices and small business premises. <a href="services.html">All services</a>`).then(() => chips(['Moving out', 'Regular cleaning', 'Offices'])) },
    { re: /^(hi|hello|hey|hiya|good (morning|afternoon|evening)|dzie[nń] dobry|cze[sś][cć])\b/i, run: () => say('Hello! What can we help you with?').then(() => chips(MAIN)) },
    { re: /thank|cheers|great|perfect|lovely|dzi[eę]kuj/i, run: () => say('You’re welcome. Speak soon!').then(() => chips(MAIN)) },
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function say(html, ms = 500) {
    const t = document.createElement('div'); t.className = 'lt-msg lt-bot'; t.innerHTML = '<span class="lt-typing"><span></span><span></span><span></span></span>';
    log.appendChild(t); log.scrollTop = log.scrollHeight; await wait(ms); t.innerHTML = html; log.scrollTop = log.scrollHeight;
  }
  function me(text) { const m = document.createElement('div'); m.className = 'lt-msg lt-me'; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; }
  function chips(list) {
    const c = document.createElement('div'); c.className = 'lt-chips';
    list.forEach((l) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => { c.remove(); me(l); handle(MAP[l] || l); }); c.appendChild(b); });
    log.appendChild(c); log.scrollTop = log.scrollHeight;
  }
  async function handle(q) {
    const hit = intents.find((i) => i.re.test(q));
    if (hit) return hit.run();
    await say(`Good question for Ewa and Przemek. Message us on ${reach()}${call()}.`); chips(MAIN);
  }
  function open() {
    if (!box) {
      box = document.createElement('div'); box.className = 'lt-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Help chat');
      box.innerHTML = '<div class="lt-head"><div><b>E&amp;P Cleaning</b><small>Ewa &amp; Przemek</small></div><button type="button" aria-label="Close chat">×</button></div><div class="lt-log" aria-live="polite"></div><form class="lt-form"><label for="lt-in" style="position:absolute;left:-9999px">Your message</label><input id="lt-in" autocomplete="off" placeholder="Type a question…" maxlength="300"><button type="submit">Send</button></form>';
      document.body.appendChild(box); log = box.querySelector('.lt-log'); input = box.querySelector('#lt-in');
      box.querySelector('.lt-head button').addEventListener('click', close);
      box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; log.querySelectorAll('.lt-chips').forEach((c) => c.remove()); me(v); handle(v); });
    }
    box.hidden = false; btn.setAttribute('aria-expanded', 'true'); input.focus();
    if (!started) { started = true; say('Hello! This is <strong>E&amp;P Cleaning</strong>. Ask about home or office cleaning, moving out, or how to get a quote.', 300).then(() => chips(MAIN)); }
  }
  function close() { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', () => (box && !box.hidden ? close() : open()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) close(); });
})();
