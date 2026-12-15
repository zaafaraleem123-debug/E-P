/* E&P Cleaning Services: contact details used across the site.
   Add the phone number here (phone, phoneIntl, whatsapp), e.g. "07700 900123", "+447700900123", "447700900123".
   Once filled in, the Call / WhatsApp / text buttons appear on every page. Until then, people are sent to Facebook. */
window.SITE = {
  "name": "E&P Cleaning Services",
  "phone": "",
  "phoneIntl": "",
  "whatsapp": "",
  "facebook": "https://www.facebook.com/share/1FNq6D5FWJ/"
};
(function (s, c) { if (s.whatsapp) c.add("has-wa"); if (s.phoneIntl) c.add("has-tel"); })(window.SITE, document.documentElement.classList);
