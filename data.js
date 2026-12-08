'use strict';
/* Données et comptes : Supabase si config.js est rempli, sinon stockage local (cet appareil seulement). */
const CFG = Object.assign({ SUPABASE_URL:'', SUPABASE_ANON_KEY:'', ADMIN_EMAIL:'mpiekonare06@gmail.com' }, window.ANIMORA_CONFIG || {});
const REMOTE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
const ADMIN = String(CFG.ADMIN_EMAIL).toLowerCase();
const kv = {
  get(k, d){ try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 3"><rect width="2" height="3" fill="#2a2358"/></svg>');

async function sha256(s){
  try { if (crypto && crypto.subtle){ const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } } catch(e){}
  return 'x' + btoa(unescape(encodeURIComponent(s)));
}
function adoptGuestFavs(email){
  const g = kv.get('animora_favs_guest', []);
  if (g.length){ kv.set('animora_favs_' + email, g); kv.set('animora_favs_guest', []); }
}
function saveSb(j, fallbackName){
  const email = String(j.user && j.user.email || '').toLowerCase();
  const s = { token:j.access_token, refresh:j.refresh_token, exp: j.expires_at ? j.expires_at * 1000 : Date.now() + (j.expires_in || 3600) * 1000,
    email, name:(j.user && j.user.user_metadata && j.user.user_metadata.name) || fallbackName || email.split('@')[0] };
  kv.set('animora_sb', s); return s;
}
const sbHeaders = () => ({ apikey:CFG.SUPABASE_ANON_KEY, 'Content-Type':'application/json' });

const Auth = {
  me(){
    if (REMOTE){ const s = kv.get('animora_sb', null); return s ? { email:s.email, name:s.name, admin:s.email === ADMIN } : null; }
    const e = kv.get('animora_session', null), u = kv.get('animora_users', {})[e];
    return u ? { email:e, name:u.name, admin:e === ADMIN } : null;
  },
  logout(){ kv.set(REMOTE ? 'animora_sb' : 'animora_session', null); },
  async token(){
    if (!REMOTE) return null;
    let s = kv.get('animora_sb', null); if (!s) return null;
    if (Date.now() > s.exp - 60000){
      try {
        const r = await fetch(CFG.SUPABASE_URL + '/auth/v1/token?grant_type=refresh_token', { method:'POST', headers:sbHeaders(), body:JSON.stringify({ refresh_token:s.refresh }) });
        if (!r.ok){ kv.set('animora_sb', null); return null; }
        s = saveSb(await r.json(), s.name);
      } catch(e){ return null; }
    }
    return s.token;
  }
};

async function sb(path, opts){
  const tok = await Auth.token();
  const r = await fetch(CFG.SUPABASE_URL + '/rest/v1/' + path, Object.assign({}, opts, { headers:Object.assign({ apikey:CFG.SUPABASE_ANON_KEY, Authorization:'Bearer ' + (tok || CFG.SUPABASE_ANON_KEY), 'Content-Type':'application/json' }, (opts && opts.headers) || {}) }));
  if (!r.ok) throw new Error((await r.text()) || String(r.status));
  const txt = await r.text(); // un ajout réussi peut répondre sans contenu (201 vide)
  return txt ? JSON.parse(txt) : null;
}
const LIST_COLS = 'id,created_at,title,description,poster,genres,year,status,release_date';
const localTitles = () => kv.get('animora_titles', []);
const localWrite = v => localStorage.setItem('animora_titles', JSON.stringify(v)); // peut lever une erreur (stockage plein)

const Titles = {
  async list(){
    if (REMOTE) return sb('titles?select=' + LIST_COLS + '&order=created_at.desc');
    return localTitles().map(x => { const c = Object.assign({}, x); delete c.episodes; return c; });
  },
  async get(id){
    if (REMOTE){ const r = await sb('titles?select=*&id=eq.' + encodeURIComponent(id)); return r[0] || null; }
    return localTitles().find(x => x.id === id) || null;
  },
  async save(x){
    const row = { title:x.title.trim(), description:x.description || '', poster:x.poster || '', genres:x.genres || '', year:x.year || null,
      status:x.status === 'coming' ? 'coming' : 'live', release_date:x.release_date || null, episodes:x.episodes || [] };
    if (REMOTE){
      if (x.id) await sb('titles?id=eq.' + encodeURIComponent(x.id), { method:'PATCH', body:JSON.stringify(row) });
      else await sb('titles', { method:'POST', body:JSON.stringify(row) });
      return;
    }
    const all = localTitles();
    if (x.id){ const i = all.findIndex(y => y.id === x.id); if (i >= 0) all[i] = Object.assign({}, row, { id:x.id, created_at:all[i].created_at }); }
    else all.unshift(Object.assign({}, row, { id:'u' + Date.now().toString(36), created_at:new Date().toISOString() }));
    localWrite(all);
  },
  async remove(id){
    if (REMOTE){ await sb('titles?id=eq.' + encodeURIComponent(id), { method:'DELETE' }); return; }
    localWrite(localTitles().filter(x => x.id !== id));
  }
};

function ownNorm(x){
  return { id:x.id, own:true, title:x.title, image:x.poster || PLACEHOLDER, score:null, episodes:null, year:x.year,
    genres:String(x.genres || '').split(',').map(s => s.trim()).filter(Boolean), synopsis:x.description || '', status:x.status, release:x.release_date || '', created:x.created_at };
}
async function ownList(){ try { return (await Titles.list()).map(ownNorm); } catch(e){ return []; } }

/* Outils pour l'admin */
function resizePoster(file){
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const W = 400, H = 600, c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d'), s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('image')); };
    img.src = u;
  });
}
function toVtt(text){
  let s = String(text).replace(/^﻿/, '').replace(/\r/g, '');
  if (/^WEBVTT/.test(s)) return s;
  return 'WEBVTT\n\n' + s.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
}
function videoSource(url){
  const u = String(url || '').trim(); let m;
  if ((m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/))) return { kind:'iframe', src:'https://www.youtube-nocookie.com/embed/' + m[1] };
  if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { kind:'iframe', src:'https://player.vimeo.com/video/' + m[1] };
  if ((m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/))) return { kind:'iframe', src:'https://drive.google.com/file/d/' + m[1] + '/preview' };
  if (/^https:\/\//i.test(u)) return { kind:'file', src:u };
  return null;
}
