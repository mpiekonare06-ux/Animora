'use strict';
/* Pages de l'animé publié, lecteur vidéo, et espace admin. Utilise les fonctions de index.html (el, t, me, route…). */
const fmtDate = d => { try { return new Date(d + 'T00:00:00').toLocaleDateString(lang, { day:'numeric', month:'long', year:'numeric' }); } catch(e){ return d; } };
const sortEps = eps => (eps || []).slice().sort((p, q) => (p.num || 0) - (q.num || 0));

/* ---------- Fiche d'un animé publié (façon Crunchyroll) ---------- */
const ICON_MARK = 'M6 3h12v18l-6-4-6 4z', ICON_SHARE = 'M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7|M16 6l-4-4-4 4|M12 2v13';
function apkPrompt(){
  return el('div', { class:'apk' },
    el('h2', null, t('app_title')), el('p', null, t('app_text')),
    el('a', { class:'btn', href:'animora.apk', download:'Animora.apk' }, t('app_dl')),
    el('ol', null, el('li', null, t('app_s1')), el('li', null, t('app_s2')), el('li', null, t('app_s3'))));
}
function recordHistory(x, ep){
  if (!me()) return;
  const k = 'animora_hist_' + session();
  const h = store.get(k, []).filter(e => !(e.id === x.id && e.num === ep.num));
  h.unshift({ id:x.id, num:ep.num, title:x.title, ep:ep.title || '', image:x.poster || '', at:Date.now() });
  store.set(k, h.slice(0, 60));
}
async function renderTitle(wrap, id, my){
  wrap.append(el('p', { class:'msg' }, t('loading')));
  let x = null; try { x = await Titles.get(id); } catch(e){}
  if (my !== token) return;
  wrap.replaceChildren(); wrap.className = '';
  if (!x){ wrap.append(el('p', { class:'msg' }, t('unavailable'))); return; }
  const a = ownNorm(x), eps = sortEps(x.episodes), u = me();
  const fav = el('button', { class:'sqb', type:'button', 'aria-label':t('add_list') }, icon(ICON_MARK));
  const upd = () => { const on = isFav(a.id); fav.setAttribute('aria-pressed', String(on)); fav.title = t(on ? 'saved' : 'add_list'); };
  fav.addEventListener('click', () => {
    if (!me()){ openAuth('signup'); return; }
    let f = getFavs(); if (isFav(a.id)) f = f.filter(z => z.id !== a.id); else f.unshift(a);
    store.set(favKey(), f); upd();
  });
  upd();
  const share = el('button', { class:'sqb', type:'button', 'aria-label':t('share') }, icon(ICON_SHARE));
  share.addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#/t/' + a.id;
    try { if (navigator.share) await navigator.share({ title:a.title, url }); else { await navigator.clipboard.writeText(url); share.title = t('copied'); share.style.background = '#a58bff'; } } catch(e){}
  });
  const first = eps[0];
  const play = a.status !== 'coming' && first ? el('a', { class:'btn main', href:'#/watch/' + a.id + '/' + first.num, id:'playBtn' }, '▶ ' + tt('play_ep', { n:first.num })) : null;
  if (play) play.addEventListener('click', e => { if (!canPlay()){ e.preventDefault(); gate(() => {}); } });
  const syn = a.synopsis ? el('p', { class:'syn full clamp' }, a.synopsis) : null;
  const more = syn && a.synopsis.length > 160 ? el('button', { class:'lmore', type:'button' }, t('more_t')) : null;
  if (more) more.addEventListener('click', () => { const o = syn.classList.toggle('clamp'); more.textContent = t(o ? 'more_t' : 'less_t'); });
  const meta = [a.year, eps.length ? eps.length + ' ' + t('eps') : ''].filter(Boolean);
  wrap.append(
    el('div', { class:'thero', style:'--bgimg:url("' + (a.image.startsWith('data:') ? a.image : a.image.replace(/"/g, '')) + '")' },
      el('div', { class:'in' },
        el('img', { class:'tposter', src:a.image, alt:a.title }),
        el('div', { class:'tinfo' },
          el('h1', null, a.title),
          el('div', { class:'mline' }, el('b', null, t('sub_dub')), meta.map(m => el('span', null, m))),
          a.status === 'coming' ? el('div', { class:'soonbox' }, t('soon') + (a.release ? ' · ' + t('release') + ' ' + fmtDate(a.release) : '')) : null,
          el('div', { class:'pbar' }, play, fav, share, u && u.admin ? el('a', { class:'btn alt sm', href:'#/admin/' + a.id }, 'Modifier') : null),
          syn, more,
          el('div', { class:'tags', style:'margin-top:10px' }, a.genres.map(g => el('span', { class:'tag' }, g)))))),
    a.status !== 'coming' ? el('div', { class:'epl' },
      el('h2', { class:'t' }, t('eps_list')),
      eps.length ? eps.map(ep => {
        const c = el('a', { class:'epc', href:'#/watch/' + a.id + '/' + ep.num },
          el('div', { class:'th' }, el('img', { src:a.image, alt:'' }), el('i', null, '▶'), el('em', null, 'E' + ep.num)),
          el('div', null, el('div', { class:'et' }, ep.title || t('ep') + ' ' + ep.num), el('div', { class:'es' }, t('ep') + ' ' + ep.num)));
        c.addEventListener('click', e => { if (!canPlay()){ e.preventDefault(); gate(() => {}); } });
        return c;
      }) : el('p', { class:'msg' }, t('no_eps'))) : null);
}

/* ---------- Lecteur ---------- */
const Q_PX = { '1080p':1080, '720p':720, '480p':480, '360p':360 };
function epSources(ep){
  const out = [], main = ep.url && videoSource(ep.url);
  if (main && main.kind === 'file') out.push({ label:ep.ql || '720p', src:main.src });
  (ep.q || []).forEach(q => { const s = videoSource(q.url); if (s && s.kind === 'file' && !out.some(o => o.label === q.label)) out.push({ label:q.label, src:s.src }); });
  return out.sort((a, b) => (Q_PX[b.label] || 0) - (Q_PX[a.label] || 0));
}
function autoQuality(srcs){
  const c = navigator.connection; let cap = 1080;
  if (c){ if (c.saveData || /2g/.test(c.effectiveType || '')) cap = 360; else if (c.effectiveType === '3g' || (c.downlink && c.downlink < 2)) cap = 480; else if (c.downlink && c.downlink < 5) cap = 720; }
  return srcs.find(s => (Q_PX[s.label] || 0) <= cap) || srcs[srcs.length - 1];
}
async function renderWatch(wrap, id, num, my){
  wrap.append(el('p', { class:'msg' }, t('loading')));
  let x = null; try { x = await Titles.get(id); } catch(e){}
  if (my !== token) return;
  wrap.replaceChildren();
  const eps = x ? sortEps(x.episodes) : [];
  const idx = Math.max(0, eps.findIndex(e => String(e.num) === String(num)));
  const ep = eps[idx], src = ep && videoSource(ep.url);
  if (!x || !ep || !src){ wrap.append(el('p', { class:'msg' }, t('unavailable')), el('a', { class:'btn alt', href:'#/' }, t('back'))); return; }
  if (!canPlay()){ wrap.append(el('div', { class:'wtop' }, el('a', { class:'back', href:'#/t/' + id }, '‹ ' + x.title)), apkPrompt()); return; }
  recordHistory(x, ep);
  const subs = (ep.subs || []).filter(s => s.vtt);
  const srcs = src.kind === 'file' ? epSources(ep) : [], saved = store.get('animora_q', 'auto');
  let choice = saved === 'auto' || srcs.some(s => s.label === saved) ? saved : 'auto';
  let curSrc = srcs.length > 1 ? (choice !== 'auto' ? srcs.find(s => s.label === choice) : autoQuality(srcs)) : null;
  let player, sel = null, qBtn = null, qMenu = null;
  if (src.kind === 'iframe'){
    player = el('iframe', { class:'vid', src:src.src, allow:'autoplay; fullscreen; picture-in-picture', allowfullscreen:'', referrerpolicy:'no-referrer-when-downgrade', title:x.title });
  } else {
    player = el('video', { class:'vid', controls:'', playsinline:'', preload:'metadata', src:(curSrc || src).src },
      subs.map(s => el('track', { kind:'subtitles', srclang:s.lang, label:s.label, src:URL.createObjectURL(new Blob([s.vtt], { type:'text/vtt' })) })));
    player.addEventListener('error', () => { if (!wrap.querySelector('.verr')) wrap.querySelector('.vbox').after(el('p', { class:'msg verr' }, t('unavailable'))); });
    if (subs.length){
      sel = el('select', { 'aria-label':t('subs') }, el('option', { value:'' }, t('subs_off')), subs.map((s, i) => el('option', { value:String(i) }, s.label)));
      const pref = store.get('animora_sublang', '') || lang;
      const mine = subs.findIndex(s => s.lang.slice(0, 2) === pref.slice(0, 2));
      if (mine >= 0) sel.value = String(mine);
      const apply = () => [...player.textTracks].forEach((tr, i) => { tr.mode = String(i) === sel.value ? 'showing' : 'disabled'; });
      sel.addEventListener('change', apply);
      player.addEventListener('loadedmetadata', apply, { once:true });
    }
  }
  if (curSrc && player.tagName === 'VIDEO'){
    qBtn = el('button', { class:'qbtn', type:'button', 'aria-haspopup':'menu' }); qMenu = el('div', { class:'qmenu', hidden:'' });
    const drawQ = () => {
      qBtn.textContent = '⚙ ' + curSrc.label + (choice === 'auto' ? ' · ' + t('q_auto') : '');
      qMenu.replaceChildren(el('b', null, t('q_label')), ...[['auto', t('q_auto')]].concat(srcs.map(s => [s.label, s.label])).map(([v, l]) => {
        const o = el('button', { type:'button', class:'qopt' + (choice === v ? ' on' : '') }, el('span', null, l), el('i', null, choice === v ? '✓' : '')); o.addEventListener('click', () => pickQ(v)); return o; }));
    };
    const pickQ = v => {
      choice = v; store.set('animora_q', v); qMenu.hidden = true;
      const nx = v === 'auto' ? autoQuality(srcs) : srcs.find(s => s.label === v);
      if (nx && nx !== curSrc){
        const tm = player.currentTime, was = !player.paused; curSrc = nx; player.src = nx.src;
        player.addEventListener('loadedmetadata', () => { try { player.currentTime = tm; } catch(e){} if (was) player.play().catch(() => {}); }, { once:true });
      }
      drawQ();
    };
    qBtn.addEventListener('click', () => { qMenu.hidden = !qMenu.hidden; }); drawQ();
  }
  const fname = (x.title + ' - ' + t('ep') + ' ' + ep.num + '.mp4').replace(/[\\/:*?"<>|]/g, '');
  let dl = null;
  if (ep.downloadable && src.kind === 'file'){
    dl = el('button', { class:'btn alt', type:'button' }, '⬇ ' + t('download'));
    dl.addEventListener('click', async () => {
      const old = dl.textContent; dl.disabled = true; dl.textContent = '…';
      try {
        const r = await fetch((curSrc || src).src); if (!r.ok) throw new Error('http');
        const link = el('a', { href:URL.createObjectURL(await r.blob()), download:fname }); document.body.append(link); link.click(); link.remove();
      } catch(e){ window.open((curSrc || src).src, '_blank', 'noopener'); }
      dl.disabled = false; dl.textContent = old;
    });
  }
  const prev = eps[idx - 1], next = eps[idx + 1];
  wrap.append(
    el('div', { class:'wtop' }, el('a', { class:'back', href:'#/t/' + id }, '‹ ' + x.title)),
    el('div', { class:'vbox' }, player, qBtn, qMenu),
    ...(src.kind === 'iframe' ? [el('p', { class:'qhint' }, t('q_hint_yt'))] : []),
    el('h1', { class:'wt' }, (ep.title ? ep.title : t('ep') + ' ' + ep.num), el('small', null, ' · ' + t('ep') + ' ' + ep.num)),
    el('div', { class:'acts' },
      sel ? el('label', { class:'sel' }, el('span', null, t('subs') + ' '), sel) : null, dl,
      prev ? el('a', { class:'btn alt', href:'#/watch/' + id + '/' + prev.num }, '‹ ' + t('ep') + ' ' + prev.num) : null,
      next ? el('a', { class:'btn', href:'#/watch/' + id + '/' + next.num }, t('ep') + ' ' + next.num + ' ›') : null),
    el('h2', { class:'t' }, t('eps_list')),
    el('div', { class:'eplist' }, eps.map(e => el('a', { class:'eprow' + (e === ep ? ' cur' : ''), href:'#/watch/' + id + '/' + e.num },
      el('span', { class:'epn' }, e.num), el('span', null, e.title || t('ep') + ' ' + e.num)))));
}

/* ---------- Historique (les paramètres sont dans profiles.js) ---------- */
function renderHistory(wrap){
  wrap.append(el('h2', { class:'t' }, t('history')));
  if (!me()){ wrap.append(el('div', { class:'hint' }, el('span', null, t('search_hint')), el('button', { class:'btn', type:'button', onclick:() => openAuth('login') }, t('login')))); return; }
  const h = store.get('animora_hist_' + session(), []);
  wrap.append(h.length ? el('div', { class:'hist' }, h.map(e => el('a', { href:'#/watch/' + e.id + '/' + e.num },
    el('img', { src:e.image || PLACEHOLDER, alt:'', loading:'lazy' }), el('div', null, el('div', { class:'rt' }, e.title), el('div', { class:'rs' }, t('ep') + ' ' + e.num + (e.ep ? ' · ' + e.ep : '')))))) : el('p', { class:'msg' }, t('hist_none')));
}

/* ---------- Espace admin (en français) ---------- */
async function renderAdmin(wrap, my, editId){
  const u = me();
  wrap.append(el('h2', { class:'t' }, 'Espace admin'));
  if (!u || !u.admin){
    wrap.append(el('p', { class:'msg' }, 'Cet espace est réservé à l’administrateur. Connecte-toi avec le compte admin.'),
      u ? null : el('button', { class:'btn', type:'button', onclick:() => openAuth('login') }, t('login')));
    return;
  }
  if (!REMOTE) wrap.append(el('div', { class:'warn' }, 'Mode local : ce que tu publies ici n’est visible que sur cet appareil. Pour que tout le monde le voie, branche la base de données (voir LISEZ-MOI.txt).'));
  if (editId !== undefined && editId !== 'new'){
    let x = null; try { x = await Titles.get(editId); } catch(e){}
    if (my !== token) return;
    if (!x){ wrap.append(el('p', { class:'msg' }, 'Animé introuvable.')); return; }
    adminForm(wrap, x); return;
  }
  if (editId === 'new'){ adminForm(wrap, null); return; }
  wrap.append(el('a', { class:'btn', href:'#/admin/new' }, '+ Ajouter un animé'));
  const box = el('div', { class:'alist' }); wrap.append(box, el('p', { class:'msg' }, t('loading')));
  let list = []; try { list = await Titles.list(); } catch(e){ wrap.lastChild.textContent = 'Erreur de chargement : ' + String(e.message || e).slice(0, 160); return; }
  if (my !== token) return;
  wrap.lastChild.textContent = list.length ? '' : 'Aucun animé publié pour le moment.';
  list.forEach(x => {
    const a = ownNorm(x);
    const del = el('button', { class:'btn alt', type:'button' }, 'Supprimer');
    del.addEventListener('click', async () => {
      if (!confirm('Supprimer « ' + a.title + ' » ?')) return;
      try { await Titles.remove(a.id); route(); } catch(e){ alert('Erreur : ' + String(e.message || e).slice(0, 160)); }
    });
    box.append(el('div', { class:'aitem' },
      el('img', { src:a.image, alt:'' }),
      el('div', { class:'agrow' }, el('div', { class:'rt' }, a.title), el('div', { class:'rs' }, a.status === 'coming' ? 'Bientôt disponible' + (a.release ? ' · ' + fmtDate(a.release) : '') : 'Disponible')),
      el('div', { class:'aact' }, el('a', { class:'btn alt', href:'#/t/' + a.id }, 'Voir'), el('a', { class:'btn alt', href:'#/admin/' + a.id }, 'Modifier'), del)));
  });
}

function adminForm(host, x0){
  const x = Object.assign({ title:'', description:'', poster:'', genres:'', year:'', status:'live', release_date:'', episodes:[] }, JSON.parse(JSON.stringify(x0 || {})));
  x.episodes = sortEps(x.episodes);
  const msg = el('p', { class:'amsg', role:'status' });
  const lab = (text, input, extra) => el('label', { class:'af' + (extra ? ' ' + extra : '') }, el('span', null, text), input);
  const inp = (type, key, props) => { const i = el('input', Object.assign({ type, value:x[key] == null ? '' : x[key] }, props || {})); i.addEventListener('input', () => { x[key] = i.value; }); return i; };

  const poster = el('img', { class:'aposter', alt:'', src:x.poster || PLACEHOLDER });
  const file = el('input', { type:'file', accept:'image/*' });
  file.addEventListener('change', async () => {
    const f = file.files[0]; if (!f) return;
    try { x.poster = await resizePoster(f); poster.src = x.poster; msg.textContent = ''; } catch(e){ msg.textContent = 'Image illisible.'; }
  });
  const desc = el('textarea', { rows:'5', placeholder:'Synopsis / description de l’animé' }, x.description); desc.addEventListener('input', () => { x.description = desc.value; });
  const status = el('select', null, el('option', { value:'live' }, 'Disponible'), el('option', { value:'coming' }, 'Bientôt disponible'));
  status.value = x.status === 'coming' ? 'coming' : 'live';
  const relW = lab('Date de sortie prévue', inp('date', 'release_date')); relW.hidden = status.value !== 'coming';
  status.addEventListener('change', () => { x.status = status.value; relW.hidden = status.value !== 'coming'; });

  const epBox = el('div', { class:'epbox' });
  function langSelect(s){
    const sel = el('select', { 'aria-label':'Langue du sous-titre' }, LANGS.map(([, n, code]) => el('option', { value:code }, n)));
    sel.value = s.lang || 'fr'; if (!sel.value){ sel.value = 'fr'; }
    s.lang = sel.value; s.label = LANGS.find(l => l[2] === s.lang)[1];
    sel.addEventListener('change', () => { s.lang = sel.value; s.label = LANGS.find(l => l[2] === s.lang)[1]; });
    return sel;
  }
  /* Envoi d'une vidéo depuis le téléphone vers Supabase Storage (bucket « videos », admin seulement, 50 Mo max en gratuit). */
  function upBtn(inputEl, setUrl){
    const st = el('span', { class:'sst' });
    const f = el('input', { type:'file', accept:'video/mp4,video/*', hidden:'' });
    const b = el('button', { class:'btn alt sm', type:'button' }, '📤 Envoyer une vidéo depuis mon téléphone');
    b.addEventListener('click', () => f.click());
    f.addEventListener('change', async () => {
      const fl = f.files[0]; if (!fl) return;
      if (!REMOTE){ st.textContent = 'Il faut Supabase pour envoyer une vidéo.'; return; }
      if (fl.size > 50 * 1024 * 1024){ st.textContent = 'Fichier trop gros (' + Math.round(fl.size / 1048576) + ' Mo). Maximum 50 Mo.'; return; }
      const tok = await Auth.token(); if (!tok){ st.textContent = 'Reconnecte-toi puis réessaie.'; return; }
      const name = Date.now() + '-' + fl.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const xhr = new XMLHttpRequest(); b.disabled = true;
      xhr.open('POST', CFG.SUPABASE_URL + '/storage/v1/object/videos/' + name);
      xhr.setRequestHeader('apikey', CFG.SUPABASE_ANON_KEY); xhr.setRequestHeader('Authorization', 'Bearer ' + tok);
      xhr.setRequestHeader('Content-Type', fl.type || 'video/mp4'); xhr.setRequestHeader('x-upsert', 'false');
      xhr.upload.onprogress = e => { if (e.lengthComputable) st.textContent = 'Envoi… ' + Math.round(e.loaded / e.total * 100) + ' %'; };
      xhr.onerror = () => { b.disabled = false; st.textContent = 'Échec de l’envoi (réseau).'; };
      xhr.onload = () => {
        b.disabled = false;
        if (xhr.status >= 200 && xhr.status < 300){ const u = CFG.SUPABASE_URL + '/storage/v1/object/public/videos/' + name; setUrl(u); inputEl.value = u; st.textContent = '✓ Vidéo envoyée'; }
        else st.textContent = 'Erreur ' + xhr.status + ' : ' + (xhr.responseText || '').slice(0, 160);
      };
      st.textContent = 'Envoi… 0 %'; xhr.send(fl);
    });
    return el('div', { class:'subrow' }, b, st, f);
  }
  function drawEps(){
    epBox.replaceChildren(...x.episodes.map((ep, i) => {
      ep.subs = ep.subs || [];
      const num = el('input', { type:'number', min:'1', value:ep.num || i + 1, 'aria-label':'Numéro' }); num.addEventListener('input', () => { ep.num = Number(num.value) || 0; });
      const ttl = el('input', { type:'text', placeholder:'Titre de l’épisode', value:ep.title || '' }); ttl.addEventListener('input', () => { ep.title = ttl.value; });
      const url = el('input', { type:'url', placeholder:'https://… lien vidéo (.mp4, YouTube, Vimeo ou Drive)', value:ep.url || '' }); url.addEventListener('input', () => { ep.url = url.value.trim(); });
      const dl = el('input', { type:'checkbox' }); dl.checked = !!ep.downloadable; dl.addEventListener('change', () => { ep.downloadable = dl.checked; });
      const ql = el('select', { 'aria-label':'Qualité du lien principal' }, ['1080p', '720p', '480p', '360p'].map(v => el('option', { value:v }, v))); ql.value = ep.ql || '720p'; ep.ql = ql.value; ql.addEventListener('change', () => { ep.ql = ql.value; });
      ep.q = ep.q || []; const qBox = el('div', { class:'subs' });
      const drawQBox = () => qBox.replaceChildren(...ep.q.map((q, j) => {
        const ls = el('select', { 'aria-label':'Qualité' }, ['1080p', '720p', '480p', '360p'].map(v => el('option', { value:v }, v))); ls.value = q.label || '480p'; q.label = ls.value; ls.addEventListener('change', () => { q.label = ls.value; });
        const u = el('input', { type:'url', placeholder:'https://… lien .mp4 de cette qualité', value:q.url || '' }); u.addEventListener('input', () => { q.url = u.value.trim(); });
        const rm = el('button', { class:'btn alt sm', type:'button', 'aria-label':'Retirer cette qualité' }, '×'); rm.addEventListener('click', () => { ep.q.splice(j, 1); drawQBox(); });
        return el('div', { class:'subrow' }, ls, u, upBtn(u, v => { q.url = v; }), rm);
      }));
      drawQBox();
      const addQ = el('button', { class:'btn alt sm', type:'button' }, '+ Ajouter une autre qualité (.mp4)'); addQ.addEventListener('click', () => { ep.q.push({ label:'480p', url:'' }); drawQBox(); });
      const subsBox = el('div', { class:'subs' });
      const drawSubs = () => subsBox.replaceChildren(...ep.subs.map((s, j) => {
        const st = el('span', { class:'sst' }, s.vtt ? '✓ fichier chargé' : 'aucun fichier');
        const f = el('input', { type:'file', accept:'.srt,.vtt,text/vtt' });
        f.addEventListener('change', async () => { const fl = f.files[0]; if (!fl) return; s.vtt = toVtt(await fl.text()); st.textContent = '✓ ' + fl.name; });
        const rm = el('button', { class:'btn alt sm', type:'button', 'aria-label':'Retirer ce sous-titre' }, '×'); rm.addEventListener('click', () => { ep.subs.splice(j, 1); drawSubs(); });
        return el('div', { class:'subrow' }, langSelect(s), f, st, rm);
      }));
      drawSubs();
      const addSub = el('button', { class:'btn alt sm', type:'button' }, '+ Sous-titre (.srt / .vtt)'); addSub.addEventListener('click', () => { ep.subs.push({ lang:'fr', label:'Français (France)', vtt:'' }); drawSubs(); });
      const rmEp = el('button', { class:'btn alt sm', type:'button' }, 'Retirer l’épisode'); rmEp.addEventListener('click', () => { x.episodes.splice(i, 1); drawEps(); });
      return el('div', { class:'epblock' },
        el('div', { class:'eprow2' }, lab('N°', num, 'narrow'), lab('Titre', ttl)),
        lab('Lien de la vidéo', url),
        upBtn(url, v => { ep.url = v; }),
        lab('Qualité de ce lien (pour les liens .mp4)', ql),
        el('div', null, el('strong', null, 'Autres qualités (facultatif)'), el('p', { class:'msg' }, 'Le menu ⚙ Qualité du lecteur ne marche qu’avec des liens .mp4 directs. YouTube gère sa propre qualité.'), qBox, addQ),
        el('label', { class:'chk' }, dl, ' Autoriser le téléchargement'),
        el('div', null, el('strong', null, 'Sous-titres'), subsBox, addSub),
        rmEp);
    }));
  }
  drawEps();
  const addEp = el('button', { class:'btn alt', type:'button' }, '+ Ajouter un épisode');
  addEp.addEventListener('click', () => { x.episodes.push({ num:(x.episodes.reduce((m, e) => Math.max(m, e.num || 0), 0)) + 1, title:'', url:'', downloadable:false, subs:[] }); drawEps(); });

  const titleI = inp('text', 'title', { required:'' }), genresI = inp('text', 'genres', { placeholder:'Action, Fantasy, Romance' }), yearI = inp('number', 'year', { min:'1950', max:'2100' });
  const bulk = el('textarea', { rows:'4', placeholder:'Colle ici les liens des vidéos, un par ligne : le 1er = épisode 1, le 2e = épisode 2…' });
  const bulkBtn = el('button', { class:'btn alt', type:'button' }, 'Remplir les épisodes avec ces liens');
  bulkBtn.addEventListener('click', () => {
    const links = bulk.value.split(/\s+/).filter(Boolean);
    links.forEach((u, i) => { let ep = x.episodes[i]; if (!ep){ ep = { num:i + 1, title:'Épisode ' + (i + 1), url:'', downloadable:false, subs:[] }; x.episodes.push(ep); } ep.url = u; });
    drawEps(); msg.className = 'amsg'; msg.textContent = links.length + ' lien(s) ajouté(s).';
  });
  const q = el('input', { type:'search', placeholder:'Cherche un animé (ex. Naruto)…', enterkeyhint:'search' }), res = el('div', { class:'imres' });
  const go = el('button', { class:'btn', type:'button' }, 'Chercher');
  function fillFrom(a){
    x.title = a.title; titleI.value = a.title; x.description = a.synopsis || ''; desc.value = x.description;
    x.genres = a.genres.join(', '); genresI.value = x.genres; x.year = a.year || ''; yearI.value = x.year; x.poster = a.image; poster.src = a.image;
    if (!x.episodes.length && a.episodes){ for (let i = 1; i <= Math.min(a.episodes, 30); i++) x.episodes.push({ num:i, title:'Épisode ' + i, url:'', downloadable:false, subs:[] }); drawEps(); }
    res.replaceChildren(el('p', { class:'aok' }, '✓ Infos importées (titre, description, genres, année, affiche). Ajoute maintenant les liens des vidéos plus bas.'));
  }
  async function runImport(){
    const v = q.value.trim(); if (v.length < 2) return;
    res.replaceChildren(el('p', { class:'msg' }, 'Recherche…'));
    try {
      const j = await api('/anime?q=' + encodeURIComponent(v) + '&limit=6&order_by=popularity&sort=asc' + sfw), list = j.data.map(norm);
      res.replaceChildren(...(list.length ? list.map(a => {
        const b = el('button', { class:'imitem', type:'button' }, el('img', { src:a.image, alt:'' }), el('div', null, el('b', null, a.title), el('small', null, [a.year, a.episodes ? a.episodes + ' épisodes' : ''].filter(Boolean).join(' · '))));
        b.addEventListener('click', () => fillFrom(a)); return b;
      }) : [el('p', { class:'msg' }, 'Aucun résultat.')]));
    } catch(e){ res.replaceChildren(el('p', { class:'msg' }, 'Recherche impossible pour le moment. Réessaie.')); }
  }
  go.addEventListener('click', runImport); q.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); runImport(); } });

  const save = el('button', { class:'btn', type:'button' }, 'Enregistrer');
  save.addEventListener('click', async () => {
    msg.className = 'amsg';
    if (!x.title.trim()){ msg.textContent = 'Le titre est obligatoire.'; return; }
    for (const ep of x.episodes){ if ((ep.q || []).some(q => q.url && !/^https:\/\//i.test(q.url))){ msg.textContent = 'Lien de qualité invalide (https://) — épisode ' + ep.num; return; } if (ep.url && !videoSource(ep.url)){ msg.textContent = 'Lien vidéo invalide (il doit commencer par https://) — épisode ' + ep.num; return; } }
    x.episodes = x.episodes.filter(e => e.url).map(e => ({ num:e.num, title:e.title || '', url:e.url, ql:e.ql || '720p', q:(e.q || []).filter(q => q.url && /^https:\/\//i.test(q.url)).map(q => ({ label:q.label, url:q.url })), downloadable:!!e.downloadable, subs:(e.subs || []).filter(s => s.vtt) }));
    x.year = x.year ? Number(x.year) : null;
    x.status = status.value;
    save.disabled = true; msg.textContent = 'Enregistrement…';
    try { await Titles.save(x); if (location.hash === '#/admin') route(); else location.hash = '#/admin'; }
    catch(e){
      const m = String(e && e.message || e);
      msg.textContent = 'Erreur : ' + (/quota/i.test(m) ? 'stockage de l’appareil plein (utilise la base de données).' : m.slice(0, 200));
      save.disabled = false;
    }
  });

  host.append(el('div', { class:'aform' },
    el('h2', { class:'t' }, x.id ? 'Modifier « ' + x0.title + ' »' : 'Nouvel animé'),
    el('div', { class:'imbox' }, el('strong', null, 'Gagne du temps : importe les infos'), el('p', { class:'msg' }, 'Cherche l’animé : le titre, la description, les genres, l’année et l’affiche se remplissent tout seuls.'), el('div', { class:'imrow' }, q, go), res),
    el('div', { class:'aposterw' }, poster, lab('Affiche de l’animé (image)', file)),
    lab('Titre', titleI),
    lab('Description', desc),
    lab('Genres (séparés par des virgules)', genresI),
    lab('Année', yearI),
    lab('Statut', status), relW,
    el('h3', { class:'og' }, 'Épisodes'), bulk, bulkBtn, epBox, addEp,
    msg,
    el('div', { class:'acts' }, save, el('a', { class:'btn alt', href:'#/admin' }, 'Annuler'))));
}
