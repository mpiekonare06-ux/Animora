'use strict';
/* Intérieur de l'application (APK) : grand bandeau d'accueil, barre d'onglets en bas, page « Mon compte ». */
const AI = {
  home:'M3 11l9-8 9 8|M5 10v10h5v-6h4v6h5V10',
  list:'M6 3h12v18l-6-4-6 4z',
  nav:'M4 4h6v6H4z|M14 4h6v6h-6z|M4 14h6v6H4z|M14 14h6v6h-6z',
  search:'M11 4a7 7 0 100 14 7 7 0 000-14z|M20 20l-4-4',
  chev:'M9 5l7 7-7 7'
};
function buildTabs(r){
  const u = me(), cur = r || '';
  const tab = (h, ic, label, on, avatar) => el('a', { href:h, class:on ? 'cur' : '' }, avatar || icon(ic), el('span', null, label));
  $('#tabbar').replaceChildren(
    tab('#/', AI.home, t('tab_home'), cur === ''),
    tab('#/favs', AI.list, t('tab_list'), cur === 'favs'),
    tab('#/az', AI.nav, t('nav'), cur === 'az'),
    tab('#/search', AI.search, t('search'), cur === 'search'),
    tab('#/account', '', t('tab_acc'), cur === 'account' || cur === 'settings' || cur === 'history', u ? avt(curProf()) : el('span', { class:'avt' }, icon('M12 4a4 4 0 100 8 4 4 0 000-8z|M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7'))));
}

async function appHero(my){
  const box = el('section', { class:'ahero' }); view.append(box);
  let items = [];
  try { items = (await ownList()).filter(x => x.status !== 'coming'); } catch(e){}
  try { if (items.length < 6){ const j = await api('/top/anime?filter=bypopularity&limit=8&sfw=true'); items = items.concat(dedupe(j.data.map(norm))); } } catch(e){}
  if (my !== token || !items.length){ if (my === token) box.classList.add('empty'); return; }
  items = items.slice(0, 6);
  const top = el('div', { class:'atop' }, el('a', { href:'#/', 'aria-label':'Animora' }, logoSvg(38)), el('a', { href:'#/search', 'aria-label':t('search') }, icon(AI.search)));
  const slides = items.map(a => {
    const meta = [a.genres.slice(0, 3).join(', '), a.own ? t('sub_dub') : ''].filter(Boolean).join(' • ');
    const fav = el('button', { class:'sqb', type:'button', 'aria-label':t('add_list'), 'aria-pressed':String(isFav(a.id)) }, icon(ICON_MARK));
    fav.addEventListener('click', () => {
      if (!me()){ openAuth('login'); return; }
      let f = getFavs(); if (isFav(a.id)) f = f.filter(z => z.id !== a.id); else f.unshift(a);
      store.set(favKey(), f); fav.setAttribute('aria-pressed', String(isFav(a.id)));
    });
    const go = el('button', { class:'apill', type:'button' }, el('span', null, '▷'), tt('start_ep', { n:1 }));
    go.addEventListener('click', () => { if (a.own) location.hash = '#/t/' + a.id; else openDetail(a); });
    return el('div', { class:'aslide' }, el('img', { src:a.image, alt:'' }),
      el('div', { class:'acap' }, el('h2', null, a.title), el('div', { class:'am' }, meta), el('p', { class:'clamp' }, a.synopsis || ''), el('div', { class:'arow' }, go, fav)));
  });
  const bars = items.map(() => el('i', null, el('b')));
  const track = el('div', { class:'atrack' }, slides);
  box.append(track, top, el('div', { class:'abars' }, bars));
  let i = 0, timer = null;
  const show = n => {
    i = (n + items.length) % items.length; track.style.transform = 'translateX(' + (lang === 'ar' ? 1 : -1) * i * 100 + '%)';
    bars.forEach((b, k) => { b.className = k < i ? 'done' : k === i ? 'run' : ''; });
  };
  const tick = () => { if (my !== token || !document.body.contains(box)){ clearInterval(timer); return; } show(i + 1); };
  show(0); timer = setInterval(tick, 6000);
  let sx = null;
  box.addEventListener('touchstart', e => { sx = e.touches[0].clientX; clearInterval(timer); }, { passive:true });
  box.addEventListener('touchend', e => { if (sx !== null){ const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) show(i + (d < 0 ? 1 : -1)); sx = null; timer = setInterval(tick, 6000); } });
}

function renderAccount(wrap){
  wrap.className = ''; const u = me();
  const row = (label, val, fn) => el('button', { class:'arow2', type:'button', onclick:fn }, el('span', null, label), val ? el('em', null, val) : null, icon(AI.chev));
  const sec = txt => el('div', { class:'asec' }, txt);
  const pref = store.get('animora_pref', {});
  const tgl = (label, key, def) => { const c = el('input', { type:'checkbox', class:'tgl', 'aria-label':label }); c.checked = pref[key] === undefined ? def : !!pref[key]; c.addEventListener('change', () => { pref[key] = c.checked; store.set('animora_pref', pref); }); return el('div', { class:'arow2 tgrow' }, el('span', null, label), c); };
  if (!u){
    const head0 = el('div', { class:'ahead' }, el('div', { class:'abig' }, icon('M12 4a4 4 0 100 8 4 4 0 000-8z|M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7')), el('b', null, t('tab_acc')));
    wrap.append(head0, el('div', { class:'alist2' }, el('p', { class:'msg' }, t('guest_t')),
      el('a', { class:'apill solid', href:'#/login' }, t('login')), el('a', { class:'apill', href:'#/signup' }, t('create'))),
      el('div', { class:'alist2' }, row(t('lang'), (LANGS.find(l => l[0] === lang) || [0, ''])[1], () => $('#bLang').click()), row(t('faq'), '', () => openInfo('faq'))));
    return;
  }
  const p = curProf(), audioNames = { ja:'日本語', fr:'Français', en:'English', es:'Español', pt:'Português', ar:'العربية' };
  const head = el('div', { class:'pk-banner acc-banner', style:'background:' + BGS[p.bg] },
    el('button', { class:'pe-av', type:'button', 'aria-label':t('pf_edit_title'), onclick:() => { location.hash = '#/profile/' + p.id; } }, avt(p, 'pav big'), el('i', null, icon(PI.pen))), el('b', null, p.name));
  wrap.append(head, el('div', { class:'alist2' },
    row(t('switch_prof'), '', () => { location.hash = '#/profiles'; }),
    pinRow(),
    sec(p.name),
    row(t('pf_age'), p.age, openAgePicker),
    row(t('aud_lang'), audioNames[pref.audio || 'fr'], () => { location.hash = '#/settings/prefs'; }),
    row(t('pref_ad'), '', () => { location.hash = '#/settings/prefs'; }),
    row(t('sub_lang_sme'), (LANGS.find(l => l[2] === (store.get('animora_sublang', '') || '')) || LANGS.find(l => l[0] === lang) || [0, ''])[1], () => { location.hash = '#/settings/prefs'; }),
    tgl(t('pf_hoh'), 'sme', false),
    sec(t('pf_sub_row')),
    row(t('pf_sub_row'), t('pf_sub_val'), () => { location.hash = '#/settings/sub'; }),
    sec(t('my_account')),
    row(t('history'), '', () => { location.hash = '#/history'; }),
    row(t('watchlist'), '', () => { location.hash = '#/favs'; }),
    row(t('notifications'), '', () => { location.hash = '#/notifications'; }),
    row(t('disp_lang'), (LANGS.find(l => l[0] === lang) || [0, ''])[1], () => $('#bLang').click()),
    sec(t('acc_sec')),
    row(t('email_tab'), u.email, () => { location.hash = '#/settings/email'; }),
    row(t('pwd_tab'), '', () => { location.hash = '#/settings/password'; }),
    u.admin ? row(t('admin'), '', () => { location.hash = '#/admin'; }) : null,
    sec(t('help_sec')),
    row(t('help_q'), '', () => openInfo('faq')),
    el('button', { class:'arow2 out', type:'button', onclick:() => { Auth.logout(); location.hash = '#/'; refreshAll(); } }, el('span', null, t('logout'))),
    el('div', { class:'aver' }, t('ver') + ' 1.0', el('a', { href:'#', onclick:e => { e.preventDefault(); openInfo('terms'); } }, t('terms')), el('a', { href:'#', onclick:e => { e.preventDefault(); openInfo('privacy'); } }, t('privacy')))));
}
