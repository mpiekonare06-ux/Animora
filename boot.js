'use strict';
applyLang(); buildMenu(); buildAccount(); route();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
