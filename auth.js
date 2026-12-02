'use strict';
/* Connexion / inscription / mot de passe oublié avec code de vérification envoyé par e-mail.
   Mode Supabase : l'e-mail est envoyé par Supabase (le modèle doit contenir {{ .Token }}, voir LISEZ-MOI.txt).
   Mode local (sans Supabase) : le code est affiché à l'écran (démo) car aucun e-mail ne peut partir. */
const sbPost = async (path, body, bearer) => {
  const r = await fetch(CFG.SUPABASE_URL + '/auth/v1/' + path, { method:bearer ? 'PUT' : 'POST', headers:Object.assign(sbHeaders(), bearer ? { Authorization:'Bearer ' + bearer } : {}), body:JSON.stringify(body) });
  return { ok:r.ok, status:r.status, j:await r.json().catch(() => ({})) };
};
const rateLimited = r => r.status === 429 || /rate limit|security purposes/i.test(String(r.j.msg || r.j.message || r.j.error_description || ''));
let pend = null;
const newCode = () => String(Math.floor(100000 + Math.random() * 900000));

Object.assign(Auth, {
  async start(kind, d){
    const email = d.email;
    if (REMOTE){
      try {
        if (kind === 'signup'){
          const r = await sbPost('signup', { email, password:d.pass, data:{ name:email.split('@')[0] } });
          if (rateLimited(r)) return { error:'wait' };
          if (!r.ok){ const m = String(r.j.msg || r.j.message || r.j.error_description || r.j.error_code || r.status); return { error: /already|registered/i.test(m) ? 'exists' : 'signup', detail:m.slice(0, 140) }; }
          if (r.j.identities && r.j.identities.length === 0) return { error:'exists' };
          if (r.j.access_token){ saveSb(r.j); adoptGuestFavs(email); return { ok:true, done:true }; } // confirmation e-mail désactivée côté Supabase
        } else if (kind === 'login'){
          const r = await sbPost('token?grant_type=password', { email, password:d.pass });
          if (rateLimited(r)) return { error:'wait' };
          if (!r.ok) return { error:'bad' };
          const o = await sbPost('otp', { email, create_user:false });
          if (rateLimited(o)) return { error:'wait' };
          if (!o.ok) return { error:'signup', detail:String(o.j.msg || o.j.message || o.status).slice(0, 140) };
        } else {
          const r = await sbPost('recover', { email });
          if (rateLimited(r)) return { error:'wait' };
        }
      } catch(e){ return { error:'net' }; }
      pend = { kind, email, pass:d.pass };
      return { ok:true };
    }
    const users = kv.get('animora_users', {}), u = users[email];
    if (kind === 'signup' && u) return { error:'exists' };
    if (kind === 'login' && (!u || u.h !== await sha256(u.salt + d.pass))) return { error:'bad' };
    if (kind === 'forgot' && !u) return { error:'bad' };
    pend = { kind, email, pass:d.pass, code:newCode() };
    return { ok:true, code:pend.code };
  },
  async resend(){
    if (!pend) return { error:'bad' };
    if (!REMOTE){ pend.code = newCode(); return { ok:true, code:pend.code }; }
    try {
      const r = pend.kind === 'signup' ? await sbPost('resend', { type:'signup', email:pend.email })
        : pend.kind === 'login' ? await sbPost('otp', { email:pend.email, create_user:false }) : await sbPost('recover', { email:pend.email });
      if (rateLimited(r)) return { error:'wait' };
      return r.ok ? { ok:true } : { error:'bad' };
    } catch(e){ return { error:'net' }; }
  },
  async finish(code, newPass){
    if (!pend) return { error:'bad' };
    const { kind, email } = pend;
    if (REMOTE){
      try {
        const types = kind === 'signup' ? ['signup', 'email'] : kind === 'login' ? ['email', 'magiclink'] : ['recovery', 'email'];
        let r = null;
        for (const type of types){ r = await sbPost('verify', { type, email, token:code }); if (r.ok && r.j.access_token) break; }
        if (!r || !r.ok || !r.j.access_token) return { error:'code' };
        if (kind === 'forgot'){
          const p = await sbPost('user', { password:newPass }, r.j.access_token);
          if (!p.ok) return { error:'pwd' };
        }
        saveSb(r.j); adoptGuestFavs(email); pend = null; return { ok:true };
      } catch(e){ return { error:'net' }; }
    }
    if (String(code).trim() !== pend.code) return { error:'code' };
    const all = kv.get('animora_users', {});
    if (kind === 'signup'){ const salt = Math.random().toString(36).slice(2); all[email] = { name:email.split('@')[0], salt, h:await sha256(salt + pend.pass) }; }
    if (kind === 'forgot'){ const salt = Math.random().toString(36).slice(2); all[email].salt = salt; all[email].h = await sha256(salt + newPass); }
    kv.set('animora_users', all); adoptGuestFavs(email); kv.set('animora_session', email); pend = null;
    return { ok:true };
  }
});

const logoSvg = n => { const d = document.createElement('div'); d.innerHTML = '<svg width="' + n + '" height="' + n + '" viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="30" fill="#7C4DFF"/><path d="M32 92 L60 28 L88 92" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><polygon points="54,62 54,82 70,72" fill="#FF5C7A"/></svg>'; return d.firstChild; };
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const EYE = 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z|M12 9a3 3 0 100 6 3 3 0 000-6z';

/* Prépare l'écran « code » depuis les paramètres (mot de passe) */
async function startPasswordReset(){
  const u = me(); if (!u) return;
  const r = await Auth.start('forgot', { email:u.email });
  if (r.error) return r;
  pend.keep = true; pend.demo = r.code || null; location.hash = '#/forgot'; return r;
}

function renderAuth(kind, parent){
  let step = 'form', demo = null;
  if (pend && pend.keep && pend.kind === kind){ step = 'code'; demo = pend.demo; pend.keep = false; } else pend = null;
  const root = el('div', { class:'auth' }); parent.append(root);
  const field = (id, label, type, extra) => {
    const i = el('input', Object.assign({ id, type, autocomplete:'off', class:'ltr' }, extra || {}));
    const f = el('div', { class:'fld' + (extra && extra.fc ? ' ' + extra.fc : '') }, el('label', { for:id }, label), i);
    if (type === 'password'){
      const b = el('button', { class:'eye', type:'button', 'aria-label':'👁' }, icon(EYE));
      b.addEventListener('click', () => { i.type = i.type === 'password' ? 'text' : 'password'; });
      f.append(b);
    }
    return [f, i];
  };
  function frame(...body){
    const lk = (k, h) => el('a', { href:'#', onclick:e => { e.preventDefault(); openInfo(h); } }, t(k));
    root.replaceChildren(
      el('div', { class:'auth-top' }, el('a', { href:'#/', 'aria-label':'Animora' }, logoSvg(40), el('div', null, 'Ani', el('span', null, 'mora')))),
      el('div', { class:'auth-body' }, ...body),
      el('div', { class:'afoot' },
        el('div', { class:'lk' }, lk('terms', 'terms'), lk('privacy', 'privacy'), lk('cookies', 'cookies')),
        el('hr'), el('div', { class:'brand' }, 'YUKI X DRACULA'), el('div', { class:'cp' }, '© Animora'),
        el('button', { class:'alang', type:'button', onclick:() => $('#bLang').click() }, el('i'), (LANGS.find(l => l[0] === lang) || [0, ''])[1])));
  }
  const pillBtn = txt => el('button', { class:'pill', type:'submit' }, txt);
  const err = el('div', { class:'aerr', role:'alert' });
  const errMsg = (k, d) => t({ exists:'err_exists', bad:'err_bad', net:'err_net', wait:'err_wait', code:'err_code', pwd:'err_pwd', signup:'err_signup' }[k] || 'err_net') + (d ? ' (' + d + ')' : '');

  function drawForm(){
    const [fe, ie] = field('aEmail', t('email_l'), 'email', { inputmode:'email', autocomplete:'email' });
    const parts = [];
    let ip = null;
    if (kind !== 'forgot'){ const [fp, i2] = field('aPass', t('pwd'), 'password', { autocomplete:kind === 'signup' ? 'new-password' : 'current-password' }); ip = i2; parts.push(fp); }
    const mk = kind === 'signup' ? el('label', { class:'mk' }, el('input', { type:'checkbox' }), el('span', null, t('marketing'))) : null;
    const terms = kind === 'signup' ? el('p', { class:'terms' }, t('terms_a'), el('a', { href:'#', onclick:e => { e.preventDefault(); openInfo('terms'); } }, t('terms')), t('terms_b'), el('a', { href:'#', onclick:e => { e.preventDefault(); openInfo('privacy'); } }, t('privacy')), '.') : null;
    const pill = pillBtn(t(kind === 'login' ? 'login' : kind === 'signup' ? 'create' : 'send'));
    const check = () => pill.classList.toggle('on', EMAIL_RE.test(ie.value.trim()) && (!ip || ip.value.length > 0));
    ie.addEventListener('input', check); if (ip) ip.addEventListener('input', check);
    const form = el('form', { novalidate:'' }, fe, ...parts, mk, terms, err, pill);
    form.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = '';
      const email = ie.value.trim().toLowerCase(), pass = ip ? ip.value : '';
      if (!EMAIL_RE.test(email)){ err.textContent = t('err_email'); return; }
      if (ip && (kind === 'signup' ? pass.length < 6 : !pass)){ err.textContent = t('err_pwd'); return; }
      pill.disabled = true; const r = await Auth.start(kind, { email, pass }); pill.disabled = false;
      if (r.error){ err.textContent = errMsg(r.error, r.detail); return; }
      if (r.done){ location.hash = '#/'; refreshAll(); return; }
      demo = r.code || null; step = 'code'; drawCode();
    });
    frame(
      el('h1', null, t(kind === 'login' ? 'login' : kind === 'signup' ? 'signup_title' : 'forgot_title')),
      kind === 'forgot' ? el('p', { class:'lead' }, t('forgot_text')) : null,
      form,
      el('div', { class:'alinks' },
        kind === 'login' ? el('a', { href:'#/forgot' }, t('forgot_link')) : null,
        kind === 'login' ? el('a', { href:'#/signup' }, t('create')) : null,
        kind === 'signup' ? el('a', { href:'#/login' }, t('have_account') + ' ' + t('login')) : null,
        kind === 'forgot' ? el('a', { href:'#/login' }, t('login')) : null));
    ie.focus();
  }
  function drawCode(){
    const email = pend ? pend.email : '';
    const [fc, ic] = field('aCode', t('code_label'), 'text', { inputmode:'numeric', autocomplete:'one-time-code', fc:'code', maxlength:'10' });
    let ip = null; const parts = [fc];
    if (kind === 'forgot'){ const [fp, i2] = field('aNew', t('new_pwd'), 'password', { autocomplete:'new-password' }); ip = i2; parts.push(fp); }
    const ok = el('div', { class:'aok', role:'status' });
    const pill = pillBtn(t('confirm'));
    const check = () => pill.classList.toggle('on', /^\d{4,10}$/.test(ic.value.replace(/\s/g, '')) && (!ip || ip.value.length >= 6));
    ic.addEventListener('input', check); if (ip) ip.addEventListener('input', check);
    const form = el('form', { novalidate:'' }, ...parts, err, ok, pill);
    form.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = ''; ok.textContent = '';
      const code = ic.value.replace(/\s/g, '');
      if (!/^\d{4,10}$/.test(code)){ err.textContent = t('err_code'); return; }
      if (ip && ip.value.length < 6){ err.textContent = t('err_pwd'); return; }
      pill.disabled = true; const r = await Auth.finish(code, ip && ip.value); pill.disabled = false;
      if (r.error){ err.textContent = errMsg(r.error); return; }
      location.hash = '#/'; refreshAll();
    });
    const rs = el('button', { type:'button' }, t('resend'));
    rs.addEventListener('click', async () => {
      err.textContent = ''; const r = await Auth.resend();
      if (r.error){ err.textContent = errMsg(r.error); return; }
      if (r.code){ demo = r.code; drawCode(); } else ok.textContent = t('code_sent');
    });
    frame(el('h1', null, t('code_title')), el('p', { class:'lead' }, tt('code_text', { email })),
      demo ? el('div', { class:'demo' }, tt('demo_notice', { code:'' }), el('b', null, demo)) : null,
      form, el('div', { class:'alinks' }, rs));
    ic.focus();
  }
  if (step === 'code') drawCode(); else drawForm();
}
