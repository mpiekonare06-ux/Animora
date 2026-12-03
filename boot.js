'use strict';
applyLang(); buildMenu(); buildAccount();
/* Le cercle de chargement disparaît dès que la première page est prête (ou après 8 s au plus). */
(() => {
  const b = document.getElementById('boot'); let done = false;
  const hide = () => { if (done || !b) return; done = true; b.classList.add('off'); setTimeout(() => b.remove(), 400); };
  setTimeout(hide, 8000);
  Promise.resolve(route()).then(hide, hide);
})();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
