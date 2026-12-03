'use strict';
/* Profils, menu du compte, paramètres détaillés (façon Crunchyroll), notifications, carte cadeau. */
const PCOL = ['#7c4dff', '#ff5c7a', '#2fbf71', '#f5a623', '#29a8ff'];
const PI = {
  swap:'M7 7h13|M16 3l4 4-4 4|M17 17H4|M8 13l-4 4 4 4',
  bell:'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9|M13.7 21a2 2 0 01-3.4 0',
  gift:'M20 12v10H4V12|M2 7h20v5H2z|M12 22V7|M12 7H7.5a2.5 2.5 0 110-5C11 2 12 7 12 7z|M12 7h4.5a2.5 2.5 0 100-5C13 2 12 7 12 7z',
  pen:'M12 20h9|M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z',
  trash:'M3 6h18|M8 6V4h8v2|M6 6l1 14h10l1-14'
};
function profData(){
  const u = me(); if (!u) return { list:[], cur:null };
  const k = 'animora_prof_' + u.email; let d = store.get(k, null);
  if (!d || !d.list || !d.list.length){ d = { list:[{ id:'p1', name:u.name, c:0 }], cur:'p1' }; store.set(k, d); }
  return d;
}
function curProf(){ const d = profData(); return d.list.find(p => p.id === d.cur) || d.list[0] || null; }
const dispName = () => { const p = curProf(); return p ? p.name : ((me() || {}).name || ''); };
const profColor = p => PCOL[(p ? p.c : 0) % PCOL.length];
const loginHint = () => el('div', { class:'hint' }, el('span', null, t('search_hint')), el('button', { class:'btn', type:'button', onclick:() => openAuth('login') }, t('login')));

function renderProfiles(wrap){
  const u = me(); if (!u){ wrap.append(loginHint()); return; }
  const d = profData(), save = () => { store.set('animora_prof_' + u.email, d); refreshAll(); };
  const grid = el('div', { class:'profs' });
  d.list.forEach(p => {
    const pick = el('button', { class:'prof' + (p.id === d.cur ? ' cur' : ''), type:'button' }, el('span', { class:'pav', style:'background:' + profColor(p) }, p.name.slice(0, 1)), el('b', null, p.name));
    pick.addEventListener('click', async () => {
      const ph = store.get('animora_pin_' + u.email, null);
      if (ph && p.id !== d.cur){ const v = prompt(t('pin_ask')); if (v === null) return; if (await sha256('pin:' + v) !== ph){ alert(t('pin_bad')); return; } }
      d.cur = p.id; save();
    });
    const ed = el('button', { class:'pbtn', type:'button', 'aria-label':t('edit') }, icon(PI.pen));
    ed.addEventListener('click', () => { const n = (prompt(t('prof_name'), p.name) || '').trim(); if (n){ p.name = n.slice(0, 20); save(); } });
    const kids = [ed];
    if (d.list.length > 1){
      const rm = el('button', { class:'pbtn', type:'button', 'aria-label':t('del') }, icon(PI.trash));
      rm.addEventListener('click', () => { if (!confirm(t('del_q'))) return; d.list = d.list.filter(x => x.id !== p.id); if (d.cur === p.id) d.cur = d.list[0].id; save(); });
      kids.push(rm);
    }
    grid.append(el('div', { class:'pcell' }, pick, el('div', { class:'pact' }, kids)));
  });
  if (d.list.length < 5){
    const add = el('button', { class:'prof add', type:'button' }, el('span', { class:'pav' }, '+'), el('b', null, t('prof_add')));
    add.addEventListener('click', () => { const n = (prompt(t('prof_name'), '') || '').trim(); if (n){ const id = 'p' + Date.now().toString(36); d.list.push({ id, name:n.slice(0, 20), c:d.list.length }); d.cur = id; save(); } });
    grid.append(el('div', { class:'pcell' }, add));
  }
  wrap.append(el('div', { class:'set' }, el('h1', { class:'ctr' }, t('prof_title')), grid));
}

function renderNotifications(wrap, my){
  const u = me(); if (!u){ wrap.append(loginHint()); return; }
  const box = el('div', { class:'nlist' }, el('div', { class:'nitem' }, icon(PI.bell), el('div', null, el('b', null, t('notif_welcome')), el('p', null, t('notif_welcome_t')))));
  wrap.append(el('div', { class:'set' }, el('h1', null, t('notifications')), box));
  ownList().then(list => {
    if (my !== token) return;
    list.filter(x => x.status !== 'coming').slice(0, 15).forEach(a => box.append(el('a', { class:'nitem', href:'#/t/' + a.id }, el('img', { src:a.image, alt:'' }), el('div', null, el('b', null, tt('notif_new', { t:a.title })), el('p', null, a.created ? new Date(a.created).toLocaleDateString(lang) : '')))));
  });
}

function renderGift(wrap){
  const u = me(); if (!u){ wrap.append(loginHint()); return; }
  const inp = el('input', { type:'text', placeholder:t('gift_ph'), autocomplete:'off' }), msg = el('div', { class:'aerr' });
  const b = el('button', { class:'pill acc', type:'button' }, t('gift_use'));
  b.addEventListener('click', () => { msg.textContent = t('gift_na'); });
  wrap.append(el('div', { class:'set' }, el('h1', null, t('gift')), el('div', { class:'scard' }, el('p', null, t('gift_text')), el('div', { class:'fld' }, inp), b, msg)));
}

/* ---------- Paramètres (menu déroulant « PARAMÈTRES » comme Crunchyroll) ---------- */
const SET_MENU = [
  ['g_general', [['sub', 'sub_info'], ['prefs', 'prefs'], ['pin', 'pin_tab'], ['notifs', 'notif_tab'], ['devices', 'devices'], ['apps', 'apps_tab']]],
  ['g_account', [['email', 'email_tab'], ['password', 'pwd_tab']]],
  ['g_buy', [['pay', 'pay_tab'], ['bill', 'bill_tab']]]
];
const SET_KEYS = SET_MENU.flatMap(g => g[1].map(x => x[0]));
function deviceLabel(){
  const u = navigator.userAgent, os = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'macOS' : /Linux/.test(u) ? 'Linux' : '';
  const br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : '';
  return [os, br].filter(Boolean).join(' · ') || 'Navigateur';
}
function openSettingsMenu(cur){
  const close = () => { box.remove(); document.body.style.overflow = ''; };
  const box = el('div', { class:'smenu', role:'dialog', 'aria-label':t('settings') },
    el('div', { class:'smh' }, el('span', null, t('settings')), el('button', { type:'button', class:'smx', 'aria-label':'×', onclick:close }, '×')),
    SET_MENU.map(([g, items]) => el('div', { class:'smg' }, el('h3', null, t(g)),
      items.map(([k, l]) => el('a', { href:'#/settings/' + k, class:k === cur ? 'cur' : '', onclick:close }, t(l))))));
  document.body.append(box); document.body.style.overflow = 'hidden';
}
function renderSettings(wrap, tab){
  const u = me();
  if (!u){ wrap.append(loginHint()); return; }
  tab = SET_KEYS.includes(tab) ? tab : 'prefs';
  const bar = el('button', { class:'sbar', type:'button', 'aria-haspopup':'dialog', onclick:() => openSettingsMenu(tab) }, el('i', { class:'caret' }), el('span', null, t('settings')));
  const pref = store.get('animora_pref', {}), savePref = (k, v) => { pref[k] = v; store.set('animora_pref', pref); };
  const sel = (label, opts, val, fn) => {
    const s = el('select', { 'aria-label':label }, opts.map(([v, n]) => el('option', { value:v }, n))); s.value = val; if (s.selectedIndex < 0) s.selectedIndex = 0;
    s.addEventListener('change', () => fn(s.value)); return el('div', { class:'fld' }, el('label', null, label), s);
  };
  const lnk = k => el('a', { class:'olink', href:'#', onclick:e => { e.preventDefault(); openInfo(k); } }, t(k));
  const tog = (label, desc, key, def, link) => {
    const c = el('input', { type:'checkbox', class:'tgl', 'aria-label':label }); c.checked = pref[key] === undefined ? def : !!pref[key];
    c.addEventListener('change', () => savePref(key, c.checked));
    return el('div', null, el('div', { class:'trow' }, el('b', null, label), c), desc ? el('p', { class:'tdesc' }, desc, link ? [' ', link] : null) : null);
  };
  const field = (label, input) => el('div', { class:'fld' }, el('label', null, label), input);
  const info = (title, text) => el('div', { class:'scard' }, el('h2', null, title), el('p', null, text));
  const bearer = async () => Object.assign(sbHeaders(), { Authorization:'Bearer ' + (await Auth.token()) });
  const putUser = async body => {
    const r = await fetch(CFG.SUPABASE_URL + '/auth/v1/user', { method:'PUT', headers:await bearer(), body:JSON.stringify(body) });
    let j = {}; try { j = await r.json(); } catch(e){}
    return { ok:r.ok, msg:String(j.msg || j.message || j.error_description || '') };
  };
  const errTxt = r => t('err_net') + (r.msg ? ' (' + r.msg.slice(0, 120) + ')' : '');
  let card;
  if (tab === 'prefs'){
    const audio = [['ja', '日本語'], ['fr', 'Français'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['ar', 'العربية']];
    const subDef = store.get('animora_sublang', '') || (LANGS.find(l => l[0] === lang) || [0, 0, 'en'])[2];
    card = el('div', { class:'scard' }, el('h2', null, tt('settings_title', { name:dispName() })), el('p', null, t('prefs_text')),
      el('h3', { class:'sh' }, t('g_general')),
      sel(t('disp_lang'), LANGS.map(([c, n]) => [c, n]), lang, v => setLang(v)),
      el('h3', { class:'sh' }, t('g_video')),
      sel(t('aud_lang'), audio, pref.audio || 'fr', v => savePref('audio', v)),
      tog(t('pref_ad'), t('pref_ad_t'), 'ad', false, lnk('faq_ad')),
      sel(t('sub_lang_sme'), LANGS.map(([c, n, code]) => [code, n]), subDef, v => store.set('animora_sublang', v)),
      tog(t('pref_sme'), t('pref_sme_t'), 'sme', false, lnk('cc_look')),
      sel(t('mature'), [['13', t('age13')], ['16', t('age16')], ['18', t('age18')]], pref.mature || '18', v => savePref('mature', v)),
      el('p', { class:'small' }, t('mature_t')));
  } else if (tab === 'sub'){ card = info(t('sub_info'), t('sub_free_t'));
  } else if (tab === 'pin'){
    const k = 'animora_pin_' + u.email, has = !!store.get(k, null);
    const inp = el('input', { type:'password', inputmode:'numeric', maxlength:'4', autocomplete:'off', placeholder:t('pin_new') }), msg = el('div', { class:'aerr', role:'status' });
    const b = el('button', { class:'pill acc', type:'button' }, t('pin_set'));
    b.addEventListener('click', async () => {
      msg.className = 'aerr'; if (!/^\d{4}$/.test(inp.value)){ msg.textContent = t('pin_new'); return; }
      store.set(k, await sha256('pin:' + inp.value)); msg.className = 'aok'; msg.textContent = t('pin_saved'); inp.value = '';
    });
    const rm = has ? el('button', { class:'pill', type:'button' }, t('pin_remove')) : null;
    if (rm) rm.addEventListener('click', async () => {
      const v = prompt(t('pin_ask')); if (v === null) return;
      if (await sha256('pin:' + v) === store.get(k, null)){ store.set(k, null); route(); } else { msg.className = 'aerr'; msg.textContent = t('pin_bad'); }
    });
    card = el('div', { class:'scard' }, el('h2', null, t('pin_tab')), el('p', null, has ? t('pin_on') : t('pin_text')), field(t('pin_new'), inp), b, rm, msg);
  } else if (tab === 'notifs'){
    card = el('div', { class:'scard' }, el('h2', null, t('notif_tab')), tog(t('notif_eps'), t('notif_eps_t'), 'n_eps', true), tog(t('notif_news'), t('notif_news_t'), 'n_news', true));
  } else if (tab === 'devices'){
    const out = el('button', { class:'pill', type:'button' }, t('logout'));
    out.addEventListener('click', () => { Auth.logout(); location.hash = '#/'; refreshAll(); });
    card = el('div', { class:'scard' }, el('h2', null, t('devices')),
      el('div', { class:'srow' }, el('div', { class:'lb' }, t('dev_current')), el('div', { class:'sval' }, deviceLabel())), out);
  } else if (tab === 'apps'){ card = info(t('apps_tab'), t('apps_none'));
  } else if (tab === 'email'){
    const inp = el('input', { type:'email', autocomplete:'email', placeholder:t('new_email') }), msg = el('div', { class:'aerr', role:'status' });
    const b = el('button', { class:'pill acc', type:'button' }, t('save'));
    b.addEventListener('click', async () => {
      msg.className = 'aerr'; const v = inp.value.trim().toLowerCase();
      if (!REMOTE){ msg.textContent = t('demo_only'); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){ msg.textContent = t('err_email'); return; }
      b.disabled = true; let r; try { r = await putUser({ email:v }); } catch(e){ r = { ok:false, msg:'' }; } b.disabled = false;
      if (r.ok){ msg.className = 'aok'; msg.textContent = t('email_sent'); } else msg.textContent = errTxt(r);
    });
    card = el('div', { class:'scard' }, el('h2', null, t('email_tab')),
      el('div', { class:'srow' }, el('div', { class:'lb' }, t('cur_email')), el('div', { class:'sval' }, u.email)),
      el('div', { class:'verif ok' }, '✓ ' + t('verified')), field(t('new_email'), inp), b, msg);
  } else if (tab === 'password'){
    const p1 = el('input', { type:'password', autocomplete:'new-password' }), p2 = el('input', { type:'password', autocomplete:'new-password' }), msg = el('div', { class:'aerr', role:'status' });
    const b = el('button', { class:'pill acc', type:'button' }, t('save'));
    b.addEventListener('click', async () => {
      msg.className = 'aerr';
      if (!REMOTE){ msg.textContent = t('demo_only'); return; }
      if (p1.value.length < 6){ msg.textContent = t('err_pwd'); return; }
      if (p1.value !== p2.value){ msg.textContent = t('pwd_mismatch'); return; }
      b.disabled = true; let r; try { r = await putUser({ password:p1.value }); } catch(e){ r = { ok:false, msg:'' }; } b.disabled = false;
      if (r.ok){ msg.className = 'aok'; msg.textContent = t('pwd_saved'); p1.value = p2.value = ''; } else msg.textContent = errTxt(r);
    });
    card = el('div', { class:'scard' }, el('h2', null, t('pwd_tab')), field(t('pwd_new'), p1), field(t('pwd_conf'), p2), b, msg);
  } else if (tab === 'pay'){ card = info(t('pay_tab'), t('pay_none'));
  } else { card = info(t('bill_tab'), t('bill_none')); }
  wrap.append(el('div', { class:'set' }, bar, card));
}
