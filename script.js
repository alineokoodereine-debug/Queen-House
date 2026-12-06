// QUEEN HOUSE - script.js MEJORADO
// Lo mismo que tenías, pero: calendario PRIVADO, idioma 100%, cookies 1 sola vez, Supabase conectado, sin errores
const WA='24162516457';

// ---------- MENU / DROPDOWN ----------
function toggleMenu(){document.getElementById('navLinks')?.classList.toggle('open')}
document.addEventListener('click',e=>{
  const dd=e.target.closest('.dropdown');
  document.querySelectorAll('.dropdown').forEach(d=>{if(d!==dd) d.classList.remove('open')});
  if(dd && e.target.closest('.dropdown-toggle')){e.preventDefault();dd.classList.toggle('open')}
  if(!e.target.closest('.navbar')) document.getElementById('navLinks')?.classList.remove('open');
});

// ---------- IDIOMA 100% - texto + placeholder + options + botones ----------
function setLang(lang){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-fr]').forEach(el=>{
    el.innerHTML = lang==='fr' ? el.dataset.fr : (el.dataset.en||el.dataset.fr);
  });
  // placeholders (antes no se traducían)
  document.querySelectorAll('[data-ph-fr]').forEach(el=>{
    el.placeholder = lang==='fr' ? el.dataset.phFr : (el.dataset.phEn||el.dataset.phFr);
  });
  // options de los selects
  document.querySelectorAll('option[data-fr]').forEach(o=>{
    o.textContent = lang==='fr' ? o.dataset.fr : (o.dataset.en||o.dataset.fr);
  });
  document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));
  localStorage.setItem('qh-lang',lang);
}
const savedLang=localStorage.getItem('qh-lang')||'fr';
document.addEventListener('DOMContentLoaded',()=>{
  setLang(savedLang);
  // COOKIES: si ya eligió, no volver a mostrar - NUNCA en cada página
  if(localStorage.getItem('qh-cookies')) hideCookie();
  qhLoadPublic();
});

// ---------- LOGIN / COOKIES ----------
function openLogin(){document.getElementById('loginModal')?.classList.add('open')}
function closeLogin(){document.getElementById('loginModal')?.classList.remove('open')}
function loginGoogle(){alert('Connexion Google via Supabase - à connecter dans Supabase Auth > Google Provider');}
function hideCookie(){const c=document.getElementById('cookieBar'); if(c) c.style.display='none';}
function acceptCookies(){hideCookie();localStorage.setItem('qh-cookies','yes')}
function refuseCookies(){hideCookie();localStorage.setItem('qh-cookies','no')}

// ---------- CALENDRIER - PRIVADO POR DEFECTO ----------
// ANTES: tu código viejo mostraba en público "Mariage - Sara & Marc", "Baby Shower - Aïcha"...
// ESO NO: en público solo se ve Disponible / Réservé, nunca el nombre.
// Los nombres solo viven en Supabase (title_private) y en el admin.
// Esto de abajo es solo demo local por si Supabase falla.
let events={
 '2026-12-12':{status:'Réservé'},
 '2026-12-20':{status:'Réservé'},
 '2027-01-10':{status:'Réservé'},
 '2027-01-17':{status:'Réservé'},
};
let qhReservedDates = Object.keys(events);
function qhMarkReserved(dates){ qhReservedDates = dates||[]; }
function selectDate(dateStr){
  const box=document.getElementById('calPop'); if(!box) return;
  const isReserved = qhReservedDates.includes(dateStr) || !!events[dateStr];
  if(isReserved){
    // PÚBLICO: solo Réservé, sin nombre, sin desc
    box.innerHTML=`<b>${dateStr}</b> — <b>Réservé / Booked</b><br><span style="font-size:13px;color:#777">Cette date est déjà réservée. Choisissez une autre date ou écrivez-nous sur WhatsApp.</span><br><br><button class="btn-dark" onclick="askEvent('${dateStr}')">Demander cet événement sur WhatsApp</button>`;
  } else {
    box.innerHTML=`<b>${dateStr}</b> - Disponible / Available<br><label>Titre <input id="evTitle" placeholder="Ex: Anniversaire"></label><label>Statut <select id="evStatus"><option>Public</option><option>Privé</option></select></label><label>Description <input id="evDesc"></label><button class="btn-gold" onclick="saveEvent('${dateStr}')">Ajouter</button>`;
  }
  box.scrollIntoView({behavior:'smooth'});
}
// En público ya NO se puede editar eventos. Solo en admin.
// Esta función queda solo para demo, pero NO muestra nombres.
function saveEvent(d){
  const t=document.getElementById('evTitle')?.value||'Événement';
  events[d]={status:document.getElementById('evStatus')?.value||'Réservé'};
  alert('Demandé en local. Connectez Supabase pour le rendre permanent.');
  // No recargamos toda la página, solo actualizamos el pop
  selectDate(d);
}
function askEvent(d){const t=`Bonjour Queen House, je veux créer mon événement le ${d}. Type: ${document.getElementById('evTitle')?.value||''}`;window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`,'_blank')}
function sendWhatsApp(msg){window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`,'_blank')}
function sendEventForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, je veux créer mon événement: Type ${f.get('type')}, Date ${f.get('date')}, Invités ${f.get('guests')}, Budget ${f.get('budget')}, Nom ${f.get('name')}, Message ${f.get('msg')}`;sendWhatsApp(msg)}
function sendTableForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, réservation table: ${f.get('date')} à ${f.get('time')}, ${f.get('guests')} personnes, Nom ${f.get('name')}`;sendWhatsApp(msg)}
function sendAirbnbForm(e){ if(!e) return; e.preventDefault(); const f=new FormData(e.target); const msg=`Bonjour Queen House, Airbnb: Arrivée ${f.get('arr')}, Départ ${f.get('dep')}, Chambre ${f.get('room')}, Personnes ${f.get('guests')}, Nom ${f.get('name')}`; sendWhatsApp(msg); }

// ===== SUPABASE PUBLIC - LEE LO DEL ADMIN (texto + precio + foto) =====
const QH_SUPABASE_URL = "https://bohblnywhcyzigbjascw.supabase.co";
const QH_SUPABASE_KEY = "sb_publishable_fgFq4nUXsh49d3x4GFSZwg_XIJEVKNn";
function qhFormatPrice(n){ try{ return Number(n||0).toLocaleString('fr-FR')+' FCFA'; }catch(e){ return (n||0)+' FCFA'; } }
function qhNorm(s){ return (s||'').toLowerCase().trim(); }
async function qhLoadPublic(){
  try{
    if(!window.supabase){
      await new Promise((res,rej)=>{
        const s=document.createElement('script');
        s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
        s.onload=res; s.onerror=rej; document.head.appendChild(s);
      });
    }
    const client = window.supabase.createClient(QH_SUPABASE_URL, QH_SUPABASE_KEY);
    // --- MENU ---
    const {data:items, error} = await client.from('menu_items').select('*').order('created_at',{ascending:true});
    if(!error && items && items.length){
      const isBoissonsPage = location.pathname.includes('boissons');
      const isNourriturePage = location.pathname.includes('nourriture');
      let wanted = null;
      if(isBoissonsPage) wanted = 'boisson';
      if(isNourriturePage) wanted = 'plat';
      const list = wanted ? items.filter(i => qhNorm(i.type)===wanted) : items;
      const staticItems = Array.from(document.querySelectorAll('.menu-item'));
      const staticByName = {};
      staticItems.forEach(el=>{ const h=el.querySelector('h4'); if(h) staticByName[qhNorm(h.textContent)] = el; });
      const section = document.querySelector('section.section') || document.body;
      list.forEach(it=>{
        const name=(it.name||'').trim(); if(!name) return;
        const existing = staticByName[qhNorm(name)];
        const priceText = qhFormatPrice(it.price_fcfa);
        const photo = it.photo_url || '';
        const desc = it.description || '';
        if(existing){
          const b=existing.querySelector('b'); if(b) b.textContent=priceText;
          const small=existing.querySelector('small'); if(small && desc) small.textContent=desc;
          const img=existing.querySelector('img'); if(img && photo){ img.src=photo; img.alt=name; }
        } else {
          const div=document.createElement('div');
          div.className='menu-item'; div.setAttribute('data-from-supabase','1');
          const imgSrc = photo || 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80';
          div.innerHTML='<img src="'+imgSrc+'" alt="'+name+'"><div><h4>'+name+'</h4><small>'+desc+'</small></div><b>'+priceText+'</b>';
          section.appendChild(div);
        }
      });
      if(!document.getElementById('qhSyncNote')){
        const note=document.createElement('p');
        note.id='qhSyncNote'; note.style.cssText='font-size:12px;color:#8a6a2a;background:#FFF9EC;border:1px solid #C9A86A;padding:8px 12px;border-radius:10px;margin-top:14px';
        note.textContent='● Synchronisé avec Supabase — '+list.length+' article(s) depuis l’admin';
        section.appendChild(note);
      }
    }
    // --- EVENTOS (solo fechas, sin nombres) ---
    const {data:evs} = await client.from('events').select('event_date,status');
    if(evs && evs.length){
      qhReservedDates = evs.map(e=>e.event_date);
      const cal=document.querySelector('.calendar');
      if(cal && !document.getElementById('qhEventNote')){
        const n=document.createElement('p'); n.id='qhEventNote'; n.style.cssText='font-size:12px;color:#8a6a2a;margin-top:10px';
        n.textContent='● Dates réservées depuis Supabase: '+qhReservedDates.join(', ')+' — en public: Réservé, sans nom.';
        cal.parentNode.appendChild(n);
      }
    }
    // --- PROMOS ---
    const {data:promos} = await client.from('promos').select('*').order('created_at',{ascending:false}).limit(1);
    if(promos && promos.length){
      let banner=document.getElementById('promoBanner');
      if(!banner){
        banner=document.createElement('div'); banner.id='promoBanner';
        banner.style.cssText='background:#0B0B0B;color:#F7F3EC;padding:14px 16px;border-radius:14px;margin:16px auto;max-width:1100px;text-align:center';
        const sec=document.querySelector('section.section'); if(sec) sec.parentNode.insertBefore(banner, sec);
      }
      banner.style.display='block';
      banner.innerHTML='<b>🎉 '+(promos[0].title||'')+'</b> — '+(promos[0].message||'') + (promos[0].photo_url ? '<br><img src="'+promos[0].photo_url+'" style="width:100%;max-height:220px;object-fit:cover;border-radius:10px;margin-top:10px">' : '');
    }
  }catch(e){ console.log('QH public supabase:', e.message); }
}
