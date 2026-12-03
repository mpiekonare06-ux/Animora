'use strict';
/* ---------- Utilitaires ---------- */
const $ = s => document.querySelector(s);
const API = 'https://api.jikan.moe/v4';
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
let lang = store.get('animora_lang', null);
if (!lang || !T[lang]) { const nl = (navigator.language || 'fr').slice(0,2); lang = T[nl] ? nl : 'fr'; }
const t = k => (T[lang] && T[lang][k]) || T.en[k] || T.fr[k] || k;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function el(tag, props, ...kids){
  const e = document.createElement(tag);
  if (props) for (const k in props){
    if (k === 'class') e.className = props[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
    else if (props[k] !== undefined && props[k] !== null) e.setAttribute(k, props[k]);
  }
  kids.flat().forEach(c => { if (c !== null && c !== undefined) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
}
const chevron = () => { const s = document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('viewBox','0 0 24 24'); s.setAttribute('class','ic chev'); s.setAttribute('width','22'); s.setAttribute('height','22'); const p = document.createElementNS('http://www.w3.org/2000/svg','path'); p.setAttribute('d','M6 9l6 6 6-6'); s.append(p); return s; };

/* ---------- API avec file d'attente (limite Jikan) ---------- */
const cache = new Map(); let lastCall = 0;
const PK = 'animora_c_';
const pget = path => { try { const v = JSON.parse(localStorage.getItem(PK + path)); return v && Date.now() - v.t < 864e5 ? v : null; } catch(e){ return null; } };
function pset(path, j){
  if (!/^\/(top|seasons|schedules)\b/.test(path)) return;
  const v = JSON.stringify({ t:Date.now(), j }); if (v.length > 250000) return;
  try { localStorage.setItem(PK + path, v); }
  catch(e){ try { Object.keys(localStorage).filter(k => k.startsWith(PK)).forEach(k => localStorage.removeItem(k)); localStorage.setItem(PK + path, v); } catch(_){} }
}
async function fetchApi(path){
  for (let i = 0; i < 3; i++){
    const wait = Math.max(0, lastCall + 420 - Date.now());
    lastCall = Date.now() + wait;
    if (wait) await sleep(wait);
    const r = await fetch(API + path);
    if (r.status === 429){ await sleep(1200); continue; }
    if (!r.ok) throw new Error(r.status);
    const j = await r.json(); cache.set(path, j); pset(path, j); return j;
  }
  throw new Error('rate');
}
/* Les listes d'accueil sont gardées sur l'appareil : affichage immédiat, mise à jour en arrière-plan. */
async function api(path){
  if (cache.has(path)) return cache.get(path);
  const p = pget(path);
  if (p){ cache.set(path, p.j); if (Date.now() - p.t > 18e5) fetchApi(path).catch(() => {}); return p.j; }
  return fetchApi(path);
}
function norm(a){
  const j = a.images && a.images.jpg || {};
  return { id:a.mal_id, title:a.title_english || a.title, original:a.title, image:j.large_image_url || j.image_url || '',
    type:a.type || '', score:a.score, episodes:a.episodes, year:a.year || (a.aired && a.aired.prop && a.aired.prop.from && a.aired.prop.from.year) || null,
    genres:(a.genres || []).map(g => g.name), synopsis:a.synopsis || '', trailer:a.trailer && a.trailer.url || '', rating:a.rating || '' };
}

/* ---------- Compte (stocké sur l'appareil) ---------- */
async function hash(s){
  try { if (crypto && crypto.subtle){ const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join(''); } } catch(e){}
  return 'x' + btoa(unescape(encodeURIComponent(s)));
}
const me = () => Auth.me();
const session = () => { const u = Auth.me(); return u ? u.email : null; };
const favKey = () => 'animora_favs_' + (session() || 'guest');
const getFavs = () => store.get(favKey(), []);
const isFav = id => getFavs().some(f => f.id === id);

/* ---------- Panneaux (menu / compte) ---------- */
const pMenu = $('#pMenu'), pAcc = $('#pAcc'), bMenu = $('#bMenu'), bAcc = $('#bAcc');
function closePanels(){ [pMenu,pAcc].forEach(p => p.classList.remove('open')); [bMenu,bAcc].forEach(b => b.setAttribute('aria-expanded','false')); document.body.style.overflow = ''; }
function togglePanel(p, b){
  const open = !p.classList.contains('open'); closePanels();
  if (open){ p.classList.add('open'); b.setAttribute('aria-expanded','true'); document.body.style.overflow = 'hidden'; }
}
bMenu.addEventListener('click', () => togglePanel(pMenu, bMenu));
bAcc.addEventListener('click', () => { buildAccount(); togglePanel(pAcc, bAcc); });

function buildMenu(){
  const cur = location.hash || '#/';
  const lnk = (h, k) => el('a', { href:h, class: cur === h ? 'cur' : '' }, t(k));
  const catBtn = el('button', { class:'row', 'aria-expanded':'false', type:'button' }, t('categories'), chevron());
  const sub = el('div', { class:'sub' }, GENRES.map(g => el('a', { href:'#/cat/' + g[0] }, g[GIDX[lang]])));
  catBtn.addEventListener('click', () => { const o = sub.classList.toggle('open'); catBtn.setAttribute('aria-expanded', String(o)); });
  pMenu.replaceChildren(lnk('#/new','new'), lnk('#/mine','mine'), lnk('#/soon','soon'), lnk('#/popular','popular'), lnk('#/az','browse'), lnk('#/season','simulcast'), lnk('#/schedule','schedule'), catBtn, sub,
    el('hr'), ...(Auth.me() && Auth.me().admin ? [lnk('#/admin','admin')] : []), lnk('#/favs','favs'), el('a', { href:'#/random' }, t('random')), el('hr'),
    el('button', { class:'row', type:'button', onclick:() => { closePanels(); openInfo('about'); } }, t('about')),
    el('button', { class:'row', type:'button', onclick:() => { closePanels(); openInfo('faq'); } }, t('faq')));
}
const P = {
  user:'M12 4a4 4 0 100 8 4 4 0 000-8z|M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7',
  gear:'M12 9a3 3 0 100 6 3 3 0 000-6z|M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z',
  mark:'M6 3h12v18l-6-4-6 4z', hist:'M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8|M3 3v5h5|M12 7v5l3 2', out:'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4|M16 17l5-5-5-5|M21 12H9', shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'
};
const goto = h => () => { closePanels(); location.hash = h; };
function buildAccount(){
  const u = me();
  bAcc.replaceChildren(...(u ? [avt(curProf()), el('span', { class:'caret' })] : [icon(P.user)]));
  const row = (ic, label, fn, sub) => el('button', { class:'row ico', type:'button', onclick:fn }, icon(ic), el('span', null, label, sub ? el('small', null, sub) : null));
  if (u){
    const pf = curProf(), pen = el('button', { class:'pen', type:'button', 'aria-label':t('edit'), onclick:goto(pf ? '#/profile/' + pf.id : '#/profiles') }, icon(PI.pen));
    pAcc.replaceChildren(...[
      el('div', { class:'pacc-top' }, avt(pf), el('b', null, dispName()), pen),
      el('hr'),
      row(PI.swap, t('switch_prof'), goto('#/profiles')),
      row(P.gear, t('settings'), goto('#/settings')),
      el('hr'),
      row(P.mark, t('watchlist'), goto('#/favs')),
      row(P.hist, t('history'), goto('#/history')),
      el('hr'),
      row(PI.bell, t('notifications'), goto('#/notifications')),
      row(PI.gift, t('gift'), goto('#/gift'), t('gift_sub')),
      u.admin ? row(P.shield, t('admin'), goto('#/admin')) : null,
      el('hr'),
      row(P.out, t('logout'), () => { Auth.logout(); closePanels(); location.hash = '#/'; refreshAll(); })].filter(Boolean));
  } else {
    pAcc.replaceChildren(
      el('button', { class:'row', type:'button', onclick:goto('#/signup') }, t('create'), el('small', null, t('create_sub'))),
      el('button', { class:'row', type:'button', onclick:goto('#/login') }, t('login'), el('small', null, t('login_sub'))));
  }
}
pMenu.addEventListener('click', e => { if (e.target.closest('a')) closePanels(); });
pAcc.addEventListener('click', e => { if (e.target.closest('a')) closePanels(); });

/* ---------- Boîtes de dialogue ---------- */
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
});
const openAuth = mode => { closePanels(); location.hash = '#/' + mode; };
function openInfo(k){ $('#iTitle').textContent = t(k); $('#iText').textContent = t(k + '_t'); $('#dInfo').showModal(); }
document.querySelectorAll('[data-info]').forEach(b => b.addEventListener('click', () => openInfo(b.dataset.info)));

$('#bLang').addEventListener('click', () => {
  $('#lTitle').textContent = t('lang');
  $('#lList').replaceChildren(...LANGS.map(([c, name]) => el('button', { class:'l', type:'button', 'aria-current': String(c === lang), onclick:() => { setLang(c); $('#dLang').close(); } }, name)));
  $('#dLang').showModal();
});
function setLang(c){ lang = c; store.set('animora_lang', c); applyLang(); refreshAll(); }

/* ---------- Application (APK) : lecture réservée à l'app installée ---------- */
function inApp(){
  try {
    const ua = navigator.userAgent || '';
    const yes = window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true
      || String(document.referrer).startsWith('android-app://') || /AnimoraApp/i.test(ua);
    if (yes) store.set('animora_app', 1);
    return yes || !!store.get('animora_app', 0);
  } catch(e){ return false; }
}
const canPlay = () => inApp() || !!(me() && me().admin);
function gate(next){ if (canPlay()) next(); else { closePanels(); $('#dApp').showModal(); } }

/* ---------- Fiche d'un animé ---------- */
let current = null;
function openDetail(a){
  current = a;
  $('#dImg').src = a.image; $('#dImg').alt = a.title;
  $('#dTitle').textContent = a.title;
  const p = []; if (a.score) p.push('★ ' + a.score); if (a.episodes) p.push(a.episodes + ' ' + t('eps')); if (a.year) p.push(a.year);
  $('#dSub').textContent = p.join(' · ');
  $('#dTags').replaceChildren(...a.genres.map(g => el('span', { class:'tag' }, g)));
  $('#dSyn').textContent = a.synopsis || t('syn_none');
  $('#dWatch').href = 'https://www.crunchyroll.com/search?q=' + encodeURIComponent(a.original); $('#dWatch').textContent = tt('play_ep', { n:1 });
  const tr = $('#dTrailer'); if (a.trailer){ tr.href = a.trailer; tr.hidden = false; } else tr.hidden = true;
  updFav();
  if (!$('#dDetail').open) $('#dDetail').showModal();
}
function updFav(){ const on = isFav(current.id); const b = $('#dFav'); b.setAttribute('aria-pressed', String(on)); b.textContent = t(on ? 'fav_in' : 'fav_add'); }
$('#dWatch').addEventListener('click', e => { if (!canPlay()){ e.preventDefault(); $('#dDetail').close(); gate(() => {}); } });
$('#dFav').addEventListener('click', () => {
  if (!session()){ $('#dDetail').close(); openAuth('signup'); return; }
  let f = getFavs();
  if (isFav(current.id)) f = f.filter(x => x.id !== current.id); else f.unshift(current);
  store.set(favKey(), f); updFav();
  if (location.hash === '#/favs') route();
});

/* ---------- Vues ---------- */
const view = $('#view'); let token = 0;
const openItem = a => { if (a.own) location.hash = '#/t/' + a.id; else openDetail(a); };
function cardEl(a){
  const sub = a.own ? t(a.status === 'coming' ? 'soon' : 'mine') : (a.score ? '★ ' + a.score : t('notrated'));
  return el('button', { class:'card', type:'button', onclick:() => openItem(a) },
    el('div', { class:'ph' }, el('img', { src:a.image, alt:'', loading:'lazy' }), a.own && a.status === 'coming' ? el('span', { class:'badge' }, t('soon')) : null),
    el('div', { class:'m' }, el('div', { class:'n' }, a.title), el('div', { class:'s' }, sub)));
}
const cards = list => el('div', { class:'grid' }, list.map(cardEl));
const hrow = list => el('div', { class:'hrow' }, list.map(cardEl));
function icon(d){
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true');
  d.split('|').forEach(x => { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', x); s.append(p); });
  return s;
}
function rows(list){
  return el('div', { class:'rows' }, list.map(a => {
    const sub = [a.type, a.episodes ? a.episodes + ' ' + t('eps') : '', a.score ? '★ ' + a.score : ''].filter(Boolean).join(' · ');
    return el('button', { class:'rowi', type:'button', onclick:() => openItem(a) },
      el('img', { src:a.image, alt:'', loading:'lazy' }),
      el('div', null, el('div', { class:'rt' }, a.title), el('div', { class:'rs' }, sub || t('notrated'))));
  }));
}
const azState = () => Object.assign({ sort:'title', type:'', status:'' }, store.get('animora_az', {}));
function openOpts(kind){
  const st = azState(), lbl = k => (T.fr[k] ? t(k) : k);
  const groups = kind === 'sort'
    ? [['sort', t('sort'), [['title','s_title'],['pop','s_pop'],['score','s_score'],['new','s_new']]]]
    : [['type', t('type'), [['','all'],['tv','TV'],['movie','film'],['ova','OVA'],['special','Special'],['ona','ONA']]],
       ['status', t('status'), [['','all'],['airing','airing'],['complete','complete'],['upcoming','upcoming']]]];
  $('#oTitle').textContent = t(kind);
  $('#oBody').replaceChildren(...groups.map(([key, name, opts]) => el('div', null,
    kind === 'filter' ? el('h3', { class:'og' }, name) : null,
    el('div', { class:'chips' }, opts.map(([v, l]) => el('button', { class:'chip', type:'button', 'aria-pressed':String(st[key] === v), onclick:() => {
      st[key] = v; store.set('animora_az', st); $('#dOpt').close(); route();
    } }, lbl(l)))))));
  $('#dOpt').showModal();
}
function dedupe(list){ const s = new Set(); return list.filter(a => !s.has(a.id) && s.add(a.id) && (typeof ageOk !== 'function' || ageOk(a))); }

/* liste paginée */
function pagedList(host, path, my, rend){
  const box = el('div'), msg = el('p', { class:'msg' }, t('loading')), more = el('button', { class:'more', type:'button', hidden:'' }, t('more'));
  host.append(box, msg, more);
  let page = 1; const seen = new Set();
  async function load(){
    more.hidden = true; msg.textContent = t('loading'); msg.hidden = false;
    try {
      const j = await api(path + (path.includes('?') ? '&' : '?') + 'page=' + page);
      if (my !== token) return;
      const items = (j.data || []).map(norm).filter(a => !seen.has(a.id) && seen.add(a.id));
      if (items.length) box.append((rend || cards)(items));
      msg.hidden = box.childElementCount > 0; if (!msg.hidden) msg.textContent = t('none');
      more.hidden = !(j.pagination && j.pagination.has_next_page);
      page++;
    } catch(e){ if (my !== token) return; msg.hidden = false; msg.textContent = t('error'); }
  }
  more.addEventListener('click', load); load();
}
const title = (txt, extra) => el('div', { class:'wrap' }, el('h2', { class:'t' }, txt), extra);
const sfw = '&sfw=true';

async function route(){
  closePanels(); buildMenu();
  const my = ++token; const h = location.hash || '#/'; const [, r, arg, arg2] = h.split('/');
  const app = inApp(); document.body.classList.toggle('appmode', app); document.body.classList.toggle('apphome', app && (!r || r === 'account')); buildTabs(r);
  document.body.classList.toggle('authmode', r === 'login' || r === 'signup' || r === 'forgot');
  view.replaceChildren(); window.scrollTo(0, 0);
  const wrap = el('div', { class:'wrap' });
  if (!r){
    if (app) appHero(my);
    else view.append(el('div', { class:'wrap hero' }, el('h1', null, t('h1a') + ' ', el('em', null, t('h1b'))), el('p', null, t('h1p'))));
    const sec = (title, parent) => { const w = el('div', { class:'wrap' }, el('h2', { class:'t' }, title)); (parent || view).append(w); return w; };
    const skel = () => el('div', { class:'skrow' }, [1, 2, 3, 4, 5].map(() => el('i')));
    const holdSoon = el('div'), holdMine = el('div'); view.append(holdSoon, holdMine);
    const a = sec(t('top')), b = sec(t('latest')); a.append(skel()); b.append(skel());
    ownList().then(own => {
      if (my !== token) return;
      const soon = own.filter(x => x.status === 'coming'), live = own.filter(x => x.status !== 'coming');
      if (soon.length) sec(t('soon'), holdSoon).append(hrow(soon));
      if (live.length) sec(t('mine'), holdMine).append(hrow(live));
    });
    try {
      const [j1, j2] = await Promise.all([api('/top/anime?filter=bypopularity&limit=12' + sfw), api('/seasons/now?limit=12' + sfw)]); if (my !== token) return;
      a.querySelector('.skrow').remove(); b.querySelector('.skrow').remove();
      a.append(hrow(dedupe(j1.data.map(norm)))); b.append(hrow(dedupe(j2.data.map(norm))));
    } catch(e){ if (my === token) view.append(el('p', { class:'msg' }, t('error'))); }
  }
  else if (r === 'new'){ view.append(wrap); wrap.append(el('h2', { class:'t' }, t('new'))); pagedList(wrap, '/seasons/now?limit=24' + sfw, my); }
  else if (r === 'popular'){ view.append(wrap); wrap.append(el('h2', { class:'t' }, t('popular'))); pagedList(wrap, '/top/anime?filter=bypopularity&limit=24' + sfw, my); }
  else if (r === 'cat'){ const g = GENRES.find(x => String(x[0]) === arg); view.append(wrap); wrap.append(el('h2', { class:'t' }, g ? g[GIDX[lang]] : t('categories'))); pagedList(wrap, '/anime?genres=' + encodeURIComponent(arg) + '&order_by=popularity&sort=asc&limit=24' + sfw, my); }
  else if (r === 'az'){
    const st = azState();
    const L = arg === 'num' ? '#' : (arg && /^[A-Z]$/.test(arg) ? arg : '#');
    const strip = el('div', { class:'lstrip' }, ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c =>
      el('button', { class:'lt', type:'button', 'aria-label':c, 'aria-pressed':String(c === L), onclick:() => { location.hash = '#/az/' + (c === '#' ? 'num' : c); } }, c)));
    const next = el('button', { class:'tbtn', type:'button', 'aria-label':'›', onclick:() => strip.scrollBy({ left:(lang === 'ar' ? -1 : 1) * 240, behavior:'smooth' }) }, icon('M9 5l7 7-7 7'));
    view.append(wrap);
    wrap.append(
      el('div', { class:'navhead' }, el('h1', null, t('nav')), el('div', { class:'tools' },
        el('button', { class:'tbtn', type:'button', 'aria-label':t('sort'), onclick:() => openOpts('sort') }, icon('M4 6h16|M4 12h11|M4 18h6')),
        el('button', { class:'tbtn', type:'button', 'aria-label':t('filter'), onclick:() => openOpts('filter') }, icon('M4 8h6|M16 8h4|M4 16h2|M12 16h8|M13 5v6|M9 13v6')))),
      el('div', { class:'lrow' }, strip, next),
      el('div', { class:'sech' }, L));
    const sortQ = { title:'&order_by=title&sort=asc', pop:'&order_by=popularity&sort=asc', score:'&order_by=score&sort=desc', new:'&order_by=start_date&sort=desc' }[st.sort] || '&order_by=title&sort=asc';
    const filt = (st.type ? '&type=' + st.type : '') + (st.status ? '&status=' + st.status : '');
    const sel = strip.querySelector('[aria-pressed="true"]'); if (sel) strip.scrollLeft = Math.max(0, sel.offsetLeft - 60);
    if (L === '#'){
      const box = el('div'), msg = el('p', { class:'msg' }, t('loading')); wrap.append(box, msg);
      try {
        let all = [];
        for (const d of '0123456789'){ const j = await api('/anime?letter=' + d + '&order_by=title&sort=asc&limit=10' + filt + sfw); if (my !== token) return; all = all.concat(j.data.map(norm)); }
        all = dedupe(all).sort((a, b) => a.title.localeCompare(b.title));
        msg.hidden = all.length > 0; msg.textContent = t('none'); if (all.length) box.append(rows(all));
      } catch(e){ if (my === token) msg.textContent = t('error'); }
    } else pagedList(wrap, '/anime?letter=' + L + sortQ + filt + '&limit=24' + sfw, my, rows);
  }
  else if (r === 'season'){
    const d = new Date(), m = d.getMonth(); const cs = ['winter','winter','winter','spring','spring','spring','summer','summer','summer','fall','fall','fall'][m];
    const [yy, ss] = arg ? arg.split('-') : [String(d.getFullYear()), cs];
    const ySel = el('select', { 'aria-label':t('year') }), sSel = el('select', { 'aria-label':t('season') });
    for (let y = d.getFullYear() + 1; y >= 1990; y--) ySel.append(el('option', { value:y, selected: String(y) === yy ? '' : null }, y));
    ['winter','spring','summer','fall'].forEach(s => sSel.append(el('option', { value:s, selected: s === ss ? '' : null }, t(s))));
    const go = () => { location.hash = '#/season/' + ySel.value + '-' + sSel.value; };
    ySel.addEventListener('change', go); sSel.addEventListener('change', go);
    view.append(wrap); wrap.append(el('h2', { class:'t' }, t('simulcast')), el('div', { class:'chips' }, ySel, sSel));
    pagedList(wrap, '/seasons/' + encodeURIComponent(yy) + '/' + encodeURIComponent(ss) + '?limit=24' + sfw, my);
  }
  else if (r === 'schedule'){
    const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
    const today = days[(new Date().getDay() + 6) % 7]; const dy = days.includes(arg) ? arg : today;
    const fmt = new Intl.DateTimeFormat(lang, { weekday:'long' });
    view.append(wrap); wrap.append(el('h2', { class:'t' }, t('schedule')),
      el('div', { class:'chips' }, days.map((x, i) => el('button', { class:'chip', type:'button', 'aria-pressed':String(x === dy), onclick:() => { location.hash = '#/schedule/' + x; } }, fmt.format(new Date(2024, 0, 1 + i))))));
    pagedList(wrap, '/schedules?filter=' + dy + '&limit=24' + sfw, my);
  }
  else if (r === 'favs'){
    view.append(wrap); wrap.append(el('h2', { class:'t' }, t('favs')));
    if (!me()){ wrap.append(el('div', { class:'hint' }, el('span', null, t('search_hint')), el('button', { class:'btn', type:'button', onclick:() => openAuth('signup') }, t('create')))); }
    else { const f = getFavs(); wrap.append(f.length ? cards(f) : el('p', { class:'msg' }, t('fav_none'))); }
  }
  else if (r === 'random'){
    view.append(el('p', { class:'msg' }, t('loading')));
    try { const j = await api('/random/anime?sfw=true'); cache.delete('/random/anime?sfw=true'); if (my !== token) return; history.replaceState(null, '', '#/'); route(); openDetail(norm(j.data)); }
    catch(e){ if (my === token) view.replaceChildren(el('p', { class:'msg' }, t('error'))); }
  }
  else if (r === 'search'){
    const inp = el('input', { type:'search', placeholder:t('search_ph'), 'aria-label':t('search'), autocomplete:'off', enterkeyhint:'search' });
    const out = el('div');
    view.append(el('div', { class:'sbox' }, el('div', { class:'wrap' }, inp)), el('div', { class:'wrap' }, me() ? null : el('div', { class:'hint' }, el('span', null, t('search_hint')), el('button', { class:'btn', type:'button', onclick:() => openAuth('signup') }, t('create'))), out));
    let tm; const run = () => { const v = inp.value.trim(); const my2 = ++token; out.replaceChildren(); if (v.length < 2) return; out.append(el('h2', { class:'t' }, v)); pagedList(out, '/anime?q=' + encodeURIComponent(v) + '&order_by=popularity&sort=asc&limit=24' + sfw, my2); };
    inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(run, 500); });
    inp.focus();
  }
  else if (r === 'mine' || r === 'soon'){
    view.append(wrap); wrap.append(el('h2', { class:'t' }, t(r)));
    const own = (await ownList()).filter(x => (x.status === 'coming') === (r === 'soon')); if (my !== token) return;
    wrap.append(own.length ? cards(own) : el('p', { class:'msg' }, t('none')));
  }
  else if (r === 'login' || r === 'signup' || r === 'forgot'){ renderAuth(r, view); }
  else if (r === 'account'){ view.append(wrap); renderAccount(wrap); }
  else if (r === 'settings'){ view.append(wrap); renderSettings(wrap, arg); }
  else if (r === 'history'){ view.append(wrap); renderHistory(wrap); }
  else if (r === 'profiles'){ view.append(wrap); renderProfiles(wrap); }
  else if (r === 'profile'){ view.append(wrap); renderProfileEdit(wrap, arg || 'new'); }
  else if (r === 'notifications'){ view.append(wrap); renderNotifications(wrap, my); }
  else if (r === 'gift'){ view.append(wrap); renderGift(wrap); }
  else if (r === 't'){ view.append(wrap); await renderTitle(wrap, arg, my); }
  else if (r === 'watch'){ view.append(wrap); await renderWatch(wrap, arg, h.split('/')[3], my); }
  else if (r === 'admin'){ view.append(wrap); await renderAdmin(wrap, my, arg); }
  else { location.hash = '#/'; }
}
window.addEventListener('hashchange', route);

/* ---------- Langue / rafraîchissement ---------- */
function applyLang(){
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll('[data-i18n-aria]').forEach(e => e.setAttribute('aria-label', t(e.dataset.i18nAria)));
  $('#langName').textContent = (LANGS.find(l => l[0] === lang) || [0, T[lang].n])[1];
}
function refreshAll(){ buildMenu(); buildAccount(); route(); }

