'use strict';
/* Profils, menu du compte, paramètres détaillés (façon Crunchyroll), notifications, carte cadeau. */
/* ---------- Icônes ---------- */
const PI = {
  swap:'M7 7h13|M16 3l4 4-4 4|M17 17H4|M8 13l-4 4 4 4',
  bell:'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9|M13.7 21a2 2 0 01-3.4 0',
  gift:'M20 12v10H4V12|M2 7h20v5H2z|M12 22V7|M12 7H7.5a2.5 2.5 0 110-5C11 2 12 7 12 7z|M12 7h4.5a2.5 2.5 0 100-5C13 2 12 7 12 7z',
  pen:'M12 20h9|M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z',
  trash:'M3 6h18|M8 6V4h8v2|M6 6l1 14h10l1-14',
  lock:'M6 11h12v10H6z|M8 11V8a4 4 0 018 0v3',
  back:'M15 5l-7 7 7 7',
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z|M12 9a3 3 0 100 6 3 3 0 000-6z'
};

/* ---------- Avatars originaux (dessinés pour Animora) ---------- */
const AVG = [
  ['logo1', 'Animora', '#7C4DFF', '#3a1fa8', '<path d="M30 74 L50 28 L70 74" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><polygon points="45,54 45,68 57,61" fill="#FF5C7A"/>'],
  ['logo2', 'Animora', '#FF5C7A', '#a8204a', '<path d="M30 74 L50 28 L70 74" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><polygon points="45,54 45,68 57,61" fill="#7C4DFF"/>'],
  ['logo3', 'Animora', '#18c5b0', '#0b6e7a', '<path d="M30 74 L50 28 L70 74" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><polygon points="45,54 45,68 57,61" fill="#ffd166"/>'],
  ['logo4', 'Animora', '#f5a623', '#c2570c', '<path d="M30 74 L50 28 L70 74" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><polygon points="45,54 45,68 57,61" fill="#7C4DFF"/>'],
  ['cat', 'cre', '#ffb86b', '#e8590c', '<path d="M24 70V34l16 12h20l16-12v36c0 8-10 14-26 14S24 78 24 70z" fill="#fff"/><circle cx="41" cy="60" r="4" fill="#222"/><circle cx="59" cy="60" r="4" fill="#222"/><path d="M47 68h6l-3 4z" fill="#ff5c7a"/>'],
  ['fox', 'cre', '#ff7a45', '#b3320a', '<path d="M22 28l20 14h16l20-14-4 34c-2 12-12 20-24 20S28 74 26 62z" fill="#fff"/><path d="M50 82c-8 0-12-6-14-12 8 4 20 4 28 0-2 6-6 12-14 12z" fill="#ffb199"/><circle cx="40" cy="56" r="3.5" fill="#222"/><circle cx="60" cy="56" r="3.5" fill="#222"/><circle cx="50" cy="68" r="3" fill="#222"/>'],
  ['ghost', 'cre', '#9aa7ff', '#4b4fd8', '<path d="M26 82V48c0-14 10-24 24-24s24 10 24 24v34l-8-6-8 6-8-6-8 6-8-6z" fill="#fff"/><circle cx="41" cy="48" r="4" fill="#222"/><circle cx="59" cy="48" r="4" fill="#222"/>'],
  ['robot', 'cre', '#5fd0ff', '#1769c2', '<rect x="26" y="34" width="48" height="40" rx="10" fill="#fff"/><rect x="46" y="22" width="8" height="12" fill="#fff"/><circle cx="50" cy="20" r="5" fill="#ffd166"/><circle cx="40" cy="52" r="6" fill="#1769c2"/><circle cx="60" cy="52" r="6" fill="#1769c2"/><rect x="40" y="64" width="20" height="4" rx="2" fill="#1769c2"/>'],
  ['slime', 'cre', '#7bed9f', '#1e8e5a', '<path d="M22 72c0-20 12-38 28-38s28 18 28 38c0 6-6 8-28 8s-28-2-28-8z" fill="#fff"/><circle cx="41" cy="60" r="4" fill="#222"/><circle cx="59" cy="60" r="4" fill="#222"/><path d="M45 70q5 4 10 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>'],
  ['dragon', 'cre', '#9b5cff', '#2d1b7a', '<path d="M24 66c0-18 10-30 26-30s26 12 26 30c0 8-8 14-26 14S24 74 24 66z" fill="#fff"/><path d="M32 38l-8-14 16 6M68 38l8-14-16 6" fill="#fff"/><circle cx="41" cy="58" r="3.5" fill="#222"/><circle cx="59" cy="58" r="3.5" fill="#222"/><circle cx="46" cy="70" r="2" fill="#222"/><circle cx="54" cy="70" r="2" fill="#222"/>'],
  ['oni', 'mask', '#ff4d4d', '#8a0f1f', '<circle cx="50" cy="54" r="26" fill="#fff"/><path d="M30 34l6 12M70 34l-6 12" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M38 50l8 4M62 50l-8 4" stroke="#222" stroke-width="4" stroke-linecap="round"/><path d="M38 68h24" stroke="#222" stroke-width="4" stroke-linecap="round"/>'],
  ['ninja', 'mask', '#2b2f3a', '#0b0d14', '<circle cx="50" cy="50" r="28" fill="#fff"/><rect x="22" y="38" width="56" height="20" rx="8" fill="#1b1f2b"/><circle cx="40" cy="48" r="4" fill="#fff"/><circle cx="60" cy="48" r="4" fill="#fff"/><path d="M78 44l12-6M78 50l14 4" stroke="#ff5c7a" stroke-width="5" stroke-linecap="round"/>'],
  ['kitsune', 'mask', '#e8e3ff', '#a595ff', '<path d="M24 30l22 12h8l22-12-4 30c-2 14-12 22-22 22s-20-8-22-22z" fill="#fff" stroke="#ff4d4d" stroke-width="3"/><path d="M36 56q6-6 12 0M52 56q6-6 12 0" stroke="#ff4d4d" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M44 68h12" stroke="#ff4d4d" stroke-width="4" stroke-linecap="round"/>'],
  ['star', 'sym', '#ffd166', '#e07a00', '<path d="M50 20l9 21 23 2-17 15 5 23-20-12-20 12 5-23-17-15 23-2z" fill="#fff"/>'],
  ['bolt', 'sym', '#ffe14d', '#e0a100', '<path d="M56 18L30 56h18l-6 26 28-40H52z" fill="#fff"/>'],
  ['sakura', 'sym', '#ffb3d1', '#e0508a', '<g fill="#fff"><circle cx="50" cy="32" r="13"/><circle cx="68" cy="45" r="13"/><circle cx="61" cy="66" r="13"/><circle cx="39" cy="66" r="13"/><circle cx="32" cy="45" r="13"/></g><circle cx="50" cy="52" r="6" fill="#e0508a"/>'],
  ['moon', 'sym', '#6c7cff', '#1a1f6b', '<path d="M62 24a28 28 0 1022 44A24 24 0 0162 24z" fill="#fff"/>'],
  ['flame', 'sym', '#ff8a4d', '#c21e0a', '<path d="M50 20c4 14 20 22 20 42a20 20 0 01-40 0c0-10 6-16 10-22 2 8 6 10 10 10-2-12-2-20 0-30z" fill="#fff"/>'],
  ['paw', 'sym', '#c6a0ff', '#6a35c9', '<g fill="#fff"><ellipse cx="50" cy="64" rx="17" ry="14"/><circle cx="28" cy="46" r="7"/><circle cx="42" cy="34" r="7"/><circle cx="58" cy="34" r="7"/><circle cx="72" cy="46" r="7"/></g>']
];
const AV = {}; AVG.forEach(([id, g, c1, c2, d]) => { AV[id] = { id, g, c1, c2, d }; });
const AV_GROUPS = [['Animora', 'Animora'], ['pf_g_creat', 'cre'], ['pf_g_mask', 'mask'], ['pf_g_sym', 'sym']];
function avSvg(id){
  const a = AV[id] || AV.logo1;
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a.c1 + '"/><stop offset="1" stop-color="' + a.c2 + '"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/>' + a.d + '</svg>');
}
const avUrl = av => av && av.t === 'img' ? av.v : avSvg(av && av.v);
const avt = (p, cls) => el('span', { class:cls || 'avt', style:'background-image:url("' + avUrl(p && p.av) + '")' });
const BGS = [
  'linear-gradient(180deg,#7c4dff,#1b1638)', 'linear-gradient(180deg,#ff5c7a,#2a0f1a)', 'linear-gradient(180deg,#18c5b0,#08262b)', 'linear-gradient(180deg,#f5a623,#2b1604)',
  'linear-gradient(180deg,#3a4bd8,#0b0d2a)', 'linear-gradient(180deg,#e0508a,#25101c)', 'linear-gradient(180deg,#2fbf71,#0a2415)', 'linear-gradient(180deg,#5fd0ff,#0b1f33)',
  'radial-gradient(circle at 30% 20%,#ff5c7a,#3a1fa8 60%,#0c0a1f)', 'radial-gradient(circle at 70% 25%,#ffd166,#c2570c 55%,#1a0b04)', 'radial-gradient(circle at 50% 0%,#9aa7ff,#2a2f9a 55%,#0a0b24)', 'linear-gradient(135deg,#111,#3b3b3b)'
];

/* ---------- Données des profils (sur cet appareil) ---------- */
function normProf(p, i){
  if (!p.av) p.av = { t:'svg', v:AVG[(p.c || i || 0) % 4][0] };
  if (p.bg == null) p.bg = 0;
  if (!p.age) p.age = '18';
  if (p.teen == null) p.teen = false;
  if (p.pin === undefined) p.pin = null;
  return p;
}
function profData(){
  const u = me(); if (!u) return { list:[], cur:null };
  const k = 'animora_prof_' + u.email; let d = store.get(k, null);
  if (!d || !d.list || !d.list.length){ d = { list:[{ id:'p1', name:u.name, c:0 }], cur:'p1' }; }
  d.list.forEach(normProf); store.set(k, d); return d;
}
const commit = d => { const u = me(); if (u) store.set('animora_prof_' + u.email, d); };
function curProf(){ const d = profData(); return d.list.find(p => p.id === d.cur) || d.list[0] || null; }
const dispName = () => { const p = curProf(); return p ? p.name : ((me() || {}).name || ''); };
const loginHint = () => el('div', { class:'hint' }, el('span', null, t('search_hint')), el('button', { class:'btn', type:'button', onclick:() => openAuth('login') }, t('login')));
/* Restrictions d'âge : approximatif, d'après le classement MyAnimeList de chaque animé */
function ageOk(a){
  const p = curProf(); if (!p || !a || !a.rating) return true;
  const lim = { '12':3, '16':4 }[p.age] || 9, r = String(a.rating);
  const lv = r.startsWith('PG-13') ? 3 : r.startsWith('PG') ? 2 : r.startsWith('R - 17') ? 4 : r.startsWith('R+') ? 5 : r.startsWith('Rx') ? 6 : 1;
  return lv <= lim;
}

/* ---------- Petits composants : message, code PIN, mot de passe ---------- */
function toast(msg){
  const x = el('div', { class:'ptoast', role:'status' }, el('i', null, '✓'), el('span', null, msg)); document.body.append(x);
  setTimeout(() => x.remove(), 3200);
}
const hashPin = (p, pin) => sha256('pin:' + (me() || {}).email + ':' + p.id + ':' + pin);
function askPin(o){
  return new Promise(res => {
    const inp = el('input', { type:'tel', inputmode:'numeric', maxlength:'4', autocomplete:'off', class:'pin-in', 'aria-label':o.title });
    const boxes = [0, 1, 2, 3].map(() => el('i')), row = el('div', { class:'pin-row' }, boxes), err = el('p', { class:'pin-err', role:'alert' });
    const x = el('button', { class:'pin-x', type:'button', 'aria-label':'×' }, '×');
    const ov = el('div', { class:'pin-ov', role:'dialog', 'aria-label':o.title }, x, o.step ? el('small', null, o.step) : null, el('h2', null, o.title), o.sub ? el('p', null, o.sub) : null,
      o.profile ? el('div', { class:'pin-pf' }, avt(o.profile, 'pav'), el('b', null, o.profile.name)) : null, row, err, inp);
    const close = v => { ov.remove(); document.body.style.overflow = ''; res(v); };
    const draw = () => boxes.forEach((b, i) => { b.className = i < inp.value.length ? 'on' : ''; });
    x.addEventListener('click', () => close(null));
    ov.addEventListener('click', () => inp.focus());
    inp.addEventListener('input', async () => {
      inp.value = inp.value.replace(/\D/g, '').slice(0, 4); draw(); err.textContent = ''; row.classList.remove('bad');
      if (inp.value.length < 4) return;
      const v = inp.value, r = o.validate ? await o.validate(v) : true;
      if (r === true) close(v); else { err.textContent = typeof r === 'string' ? r : t('pf_pin_wrong'); row.classList.add('bad'); inp.value = ''; draw(); }
    });
    document.body.append(ov); document.body.style.overflow = 'hidden'; setTimeout(() => inp.focus(), 60);
  });
}
function askPassword(o){
  if (!REMOTE) return Promise.resolve(true);
  return new Promise(res => {
    const u = me(), f = el('input', { type:'password', autocomplete:'current-password', placeholder:t('pf_pwd_ph'), 'aria-label':t('pf_pwd_ph') }), err = el('p', { class:'pin-err', role:'alert' });
    const eye = el('button', { class:'pin-eye', type:'button', 'aria-label':'👁' }, icon(PI.eye)); eye.addEventListener('click', () => { f.type = f.type === 'password' ? 'text' : 'password'; });
    const ok = el('button', { class:'pill acc', type:'button' }, t('pf_resume')), no = el('button', { class:'pill', type:'button' }, t('pf_cancel'));
    const fg = el('a', { class:'pin-fg', href:'#/forgot' }, t('pf_forgot'));
    const ov = el('div', { class:'pin-ov' + (o.modal ? ' modal' : ''), role:'dialog', 'aria-label':o.title },
      el('div', { class:'pin-card' }, o.step ? el('small', null, o.step) : null, el('h2', null, o.title), el('p', null, o.text), el('div', { class:'pin-pass' }, f, eye), err, ok, no, o.modal ? null : fg));
    const close = v => { ov.remove(); document.body.style.overflow = ''; res(v); };
    no.addEventListener('click', () => close(false)); fg.addEventListener('click', () => close(false));
    ok.addEventListener('click', async () => {
      if (!f.value) return; ok.disabled = true; err.textContent = '';
      try {
        const r = await fetch(CFG.SUPABASE_URL + '/auth/v1/token?grant_type=password', { method:'POST', headers:sbHeaders(), body:JSON.stringify({ email:u.email, password:f.value }) });
        if (r.ok) close(true); else err.textContent = t('pf_pwd_wrong');
      } catch(e){ err.textContent = t('err_net'); }
      ok.disabled = false;
    });
    document.body.append(ov); document.body.style.overflow = 'hidden'; setTimeout(() => f.focus(), 60);
  });
}
async function setupPin(p){
  if (!(await askPassword({ step:t('pf_step1'), title:t('pf_enter_pwd'), text:t('pf_pwd_first') }))) return false;
  const first = await askPin({ profile:p, step:t('pf_step2'), title:t('pf_create_pin'), sub:t('pf_pin_sub') }); if (!first) return false;
  const again = await askPin({ profile:p, step:t('pf_step2'), title:t('pf_confirm_pin'), sub:t('pf_pin_sub2'), validate:v => v === first || t('pf_pin_wrong') }); if (!again) return false;
  const d = profData(), q = d.list.find(x => x.id === p.id); q.pin = await hashPin(q, first); commit(d); toast(t('pf_pin_saved')); return true;
}
async function removePin(p){
  const v = await askPin({ profile:p, title:t('pf_enter_pin'), sub:t('pf_enter_pin_sub'), validate:async v => (await hashPin(p, v)) === p.pin || t('pf_pin_wrong') });
  if (!v) return false;
  const d = profData(), q = d.list.find(x => x.id === p.id); q.pin = null; commit(d); toast(t('pf_pin_removed')); return true;
}
async function unlock(p){
  if (!p.pin) return true;
  return !!(await askPin({ profile:p, title:t('pf_enter_pin'), sub:t('pf_enter_pin_sub'), validate:async v => (await hashPin(p, v)) === p.pin || t('pf_pin_wrong') }));
}
/* Ligne « Code PIN » avec interrupteur, pour le profil actif */
function pinRow(cls){
  const p = curProf(), c = el('input', { type:'checkbox', class:'tgl', 'aria-label':t('pf_pin_row') }); c.checked = !!(p && p.pin);
  c.addEventListener('change', async () => {
    const want = c.checked, ok = want ? await setupPin(p) : await removePin(p);
    if (!ok) c.checked = !want; else refreshAll();
  });
  return el('div', { class:cls || 'arow2 tgrow' }, el('span', null, t('pf_pin_row')), c);
}

/* ---------- Écran de bienvenue ---------- */
function splash(p, go){
  const x = el('div', { class:'splash' }, avt(p, 'pav huge'), el('h2', null, tt('pf_welcome', { n:p.name })), el('p', null, t('pf_power')), el('i', { class:'ldot' }));
  document.body.append(x); document.body.style.overflow = 'hidden';
  setTimeout(() => { x.remove(); document.body.style.overflow = ''; if (go) location.hash = '#/'; refreshAll(); }, 1700);
}
async function pickProfile(d, p){
  if (p.id !== d.cur){ if (!(await unlock(p))) return; d.cur = p.id; commit(d); }
  splash(p, true);
}

/* ---------- Sélecteurs : avatar et arrière-plan ---------- */
function pickerShell(title, st, body, done, onBack){
  const prev = avt({ av:st.av }, 'pav big'), ban = el('div', { class:'pk-banner', style:'background:' + BGS[st.bg] }, prev, el('b', null, st.name || ''));
  const back = el('button', { type:'button', 'aria-label':t('back') }, icon(PI.back)), ok = el('button', { type:'button', class:'done' }, t('pf_done'));
  const ov = el('div', { class:'pk', role:'dialog', 'aria-label':title }, el('div', { class:'pk-h' }, back, el('b', null, title), ok), ban, body);
  const close = () => { ov.remove(); document.body.style.overflow = ''; };
  back.addEventListener('click', close); ok.addEventListener('click', () => { close(); done(); });
  document.body.append(ov); document.body.style.overflow = 'hidden';
  return { refresh:() => { prev.style.backgroundImage = 'url("' + avUrl(st.av) + '")'; ban.style.background = BGS[st.bg]; } };
}
function openAvatarPicker(st, done){
  const marks = [], body = el('div', { class:'pk-body' });
  let shell;
  const sync = () => { marks.forEach(([b, test]) => b.classList.toggle('sel', test())); shell.refresh(); };
  const choose = av => { st.av = av; sync(); };
  AV_GROUPS.forEach(([gt, g]) => {
    const grid = el('div', { class:'pk-grid' });
    AVG.filter(a => a[1] === g || (g === 'Animora' && a[1] === 'Animora')).forEach(a => {
      const b = el('button', { type:'button', style:'background-image:url("' + avSvg(a[0]) + '")', 'aria-label':a[0] }); b.addEventListener('click', () => choose({ t:'svg', v:a[0] }));
      marks.push([b, () => st.av && st.av.t === 'svg' && st.av.v === a[0]]); grid.append(b);
    });
    body.append(el('h3', null, gt.startsWith('pf_') ? t(gt) : gt), grid);
  });
  const file = el('input', { type:'file', accept:'image/*', hidden:'' });
  file.addEventListener('change', async () => {
    const f = file.files[0]; if (!f) return;
    try { choose({ t:'img', v:await squareImage(f, 256) }); } catch(e){}
  });
  const gal = el('button', { class:'pill', type:'button' }, t('pf_gallery_btn')); gal.addEventListener('click', () => file.click());
  body.append(el('h3', null, t('pf_gallery')), el('div', { class:'pk-pad' }, gal, file));
  const q = el('input', { type:'search', placeholder:t('pf_search'), enterkeyhint:'search' }), res = el('div', { class:'pk-grid' });
  async function search(){
    const v = q.value.trim(); if (v.length < 2) return;
    try {
      const j = await api('/anime?q=' + encodeURIComponent(v) + '&limit=9&order_by=popularity&sort=asc' + sfw); res.replaceChildren();
      j.data.map(norm).forEach(a => { const b = el('button', { type:'button', style:'background-image:url("' + a.image + '")', 'aria-label':a.title }); b.addEventListener('click', () => choose({ t:'img', v:a.image })); marks.push([b, () => st.av && st.av.v === a.image]); res.append(b); });
      sync();
    } catch(e){ res.replaceChildren(el('p', { class:'msg' }, t('error'))); }
  }
  q.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); search(); } });
  body.append(el('h3', null, t('pf_from_anime')), el('div', { class:'pk-pad' }, q), res);
  shell = pickerShell(t('pf_avatar'), st, body, done); sync();
}
function squareImage(file, size){
  return new Promise((ok, no) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size; const s = Math.max(size / img.width, size / img.height), w = img.width * s, h = img.height * s;
      c.getContext('2d').drawImage(img, (size - w) / 2, (size - h) / 2, w, h); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.85)); };
    img.onerror = () => { URL.revokeObjectURL(u); no(new Error('image')); }; img.src = u;
  });
}
function openBgPicker(st, done){
  const marks = [], grid = el('div', { class:'pk-grid bgs' });
  let shell;
  const sync = () => { marks.forEach(([b, i]) => b.classList.toggle('sel', st.bg === i)); shell.refresh(); };
  BGS.forEach((g, i) => { const b = el('button', { type:'button', style:'background:' + g, 'aria-label':String(i + 1) }); b.addEventListener('click', () => { st.bg = i; sync(); }); marks.push([b, i]); grid.append(b); });
  shell = pickerShell(t('pf_bg'), st, el('div', { class:'pk-body' }, el('h3', null, t('pf_bg_g')), grid), done); sync();
}

/* ---------- Pages : changer de profil, ajouter / modifier ---------- */
function renderProfiles(wrap){
  const u = me(); if (!u){ wrap.append(loginHint()); return; }
  const d = profData(); let editing = false;
  const grid = el('div', { class:'profs' }), edBtn = el('button', { class:'pill', type:'button' }, t('pf_edit'));
  const draw = () => {
    grid.replaceChildren(...d.list.map(p => {
      const av = el('span', { class:'pavw' }, avt(p, 'pav'), p.pin ? el('i', { class:'lockb' }, icon(PI.lock)) : null, editing ? el('i', { class:'editb' }, icon(PI.pen)) : null);
      const b = el('button', { class:'prof' + (p.id === d.cur ? ' cur' : ''), type:'button' }, av, el('b', null, p.name));
      b.addEventListener('click', () => { if (editing) location.hash = '#/profile/' + p.id; else pickProfile(d, p); });
      return el('div', { class:'pcell' }, b);
    }));
    if (d.list.length < 5){
      const add = el('button', { class:'prof add', type:'button' }, el('span', { class:'pav' }, '+'), el('b', null, t('prof_add'))); add.addEventListener('click', () => { location.hash = '#/profile/new'; });
      grid.append(el('div', { class:'pcell' }, add));
    }
    edBtn.textContent = editing ? t('pf_done') : t('pf_edit');
  };
  edBtn.addEventListener('click', () => { editing = !editing; draw(); }); draw();
  wrap.append(el('div', { class:'set' }, el('div', { class:'ptop' }, el('h1', null, t('switch_prof')), edBtn), grid));
}
function renderProfileEdit(wrap, id){
  const u = me(); if (!u){ wrap.append(loginHint()); return; }
  const d = profData(), isNew = id === 'new', p = isNew ? null : d.list.find(x => x.id === id);
  if (!isNew && !p){ location.hash = '#/profiles'; return; }
  if (isNew && d.list.length >= 5){ toast(t('pf_max')); location.hash = '#/profiles'; return; }
  const st = isNew ? { name:'', av:{ t:'svg', v:AVG[Math.floor(Math.random() * AVG.length)][0] }, bg:Math.floor(Math.random() * BGS.length), teen:false } : { name:p.name, av:p.av, bg:p.bg, teen:p.teen };
  const avEl = avt({ av:st.av }, 'pav big'), nm = el('b', { class:'pe-n' }, st.name), ban = el('div', { class:'pk-banner pe', style:'background:' + BGS[st.bg] });
  const paint = () => { avEl.style.backgroundImage = 'url("' + avUrl(st.av) + '")'; ban.style.background = BGS[st.bg]; nm.textContent = st.name; };
  const bgB = el('button', { class:'pe-bg', type:'button', 'aria-label':t('pf_bg') }, icon(PI.pen)), avB = el('button', { class:'pe-av', type:'button', 'aria-label':t('pf_avatar') }, avEl, el('i', null, icon(PI.pen)));
  bgB.addEventListener('click', () => openBgPicker(st, paint)); avB.addEventListener('click', () => openAvatarPicker(st, paint));
  ban.append(bgB, avB, nm);
  const inp = el('input', { type:'text', maxlength:'20', value:st.name, placeholder:t('pf_name'), 'aria-label':t('pf_name') }), save = el('button', { class:'pill acc', type:'button' }, t('pf_save'));
  const sync = () => { save.disabled = !st.name.trim(); }; inp.addEventListener('input', () => { st.name = inp.value; nm.textContent = st.name; sync(); }); sync();
  const teen = el('input', { type:'checkbox', class:'tgl', 'aria-label':t('pf_teen') }); teen.checked = st.teen; teen.addEventListener('change', () => { st.teen = teen.checked; });
  save.addEventListener('click', () => {
    const n = st.name.trim().slice(0, 20); if (!n) return;
    if (isNew){ const np = normProf({ id:'p' + Date.now().toString(36), name:n, av:st.av, bg:st.bg, teen:st.teen, age:st.teen ? '16' : '18' }); d.list.push(np); }
    else { Object.assign(p, { name:n, av:st.av, bg:st.bg, teen:st.teen }); if (st.teen && p.age === '18') p.age = '16'; if (!st.teen && p.age === '16' && p.teen) p.age = '18'; }
    commit(d); refreshAll(); location.hash = '#/profiles';
  });
  const del = !isNew && d.list.length > 1 ? el('button', { class:'pill', type:'button' }, t('pf_delete')) : null;
  if (del) del.addEventListener('click', async () => { if (!confirm(t('del_q'))) return; if (p.pin && !(await unlock(p))) return; d.list = d.list.filter(x => x.id !== p.id); if (d.cur === p.id) d.cur = d.list[0].id; commit(d); refreshAll(); location.hash = '#/profiles'; });
  const back = el('a', { class:'pe-back', href:'#/profiles', 'aria-label':t('back') }, icon(PI.back));
  wrap.append(el('div', { class:'pe-page' }, el('div', { class:'pe-bar' }, back, el('b', null, isNew ? t('prof_add') : t('pf_edit_title'))), ban,
    el('div', { class:'pe-form' }, el('div', { class:'fld' }, el('label', null, t('pf_name')), inp), el('p', { class:'small' }, t('pf_name_hint')),
      el('div', { class:'trow' }, el('b', null, t('pf_teen')), teen), el('p', { class:'tdesc' }, t('pf_teen_t')), save, del)));
}
/* Restrictions d'âge : choisir, puis confirmer avec le mot de passe */
function openAgePicker(){
  const p = curProf(); if (!p) return;
  const opts = [['12', t('pf_a12')], ['16', t('pf_a16')], ['18', t('pf_a18')]];
  const list = el('div', { class:'pk-list' });
  const ov = el('div', { class:'pk', role:'dialog', 'aria-label':t('pf_age') }), back = el('button', { type:'button', 'aria-label':t('back') }, icon(PI.back));
  const close = () => { ov.remove(); document.body.style.overflow = ''; }; back.addEventListener('click', close);
  opts.forEach(([v, l]) => {
    const b = el('button', { type:'button', class:'pk-opt' + (p.age === v ? ' sel' : '') }, el('span', null, l), el('i', null, p.age === v ? '✓' : ''));
    b.addEventListener('click', async () => {
      if (v === p.age) return;
      if (!(await askPassword({ modal:true, title:t('pf_slow'), text:t('pf_age_pwd') }))) return;
      const d = profData(), q = d.list.find(x => x.id === p.id); q.age = v; commit(d); close(); refreshAll();
    });
    list.append(b);
  });
  ov.append(el('div', { class:'pk-h' }, back, el('b', null, t('pf_age')), el('span')), el('div', { class:'pk-body' }, list, el('p', { class:'tdesc pad' }, t('pf_age_note'))));
  document.body.append(ov); document.body.style.overflow = 'hidden';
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
    const pf = curProf();
    card = el('div', { class:'scard' }, el('h2', null, t('pin_tab')), el('p', null, tt('pf_pin_for', { n:pf ? pf.name : '' })), pinRow('trow'));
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
