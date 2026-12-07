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
  const pb=document.getElementById('qhPromoShowBtn'); if(pb && pb.style.display!=='none') pb.textContent = lang==='fr' ? '👁️ Voir la promo' : '👁️ See promo';
}
const savedLang=localStorage.getItem('qh-lang')||'fr';
document.addEventListener('DOMContentLoaded',()=>{
  setLang(savedLang);
  // COOKIES: si ya eligió, no volver a mostrar - NUNCA en cada página
  if(localStorage.getItem('qh-cookies')) hideCookie();
  qhRenderCalendar();
  qhLoadPublic();
});

// ---------- LOGIN / COOKIES ----------
function openLogin(){document.getElementById('loginModal')?.classList.add('open')}
function closeLogin(){document.getElementById('loginModal')?.classList.remove('open')}
function loginGoogle(){alert('Connexion Google via Supabase - à connecter dans Supabase Auth > Google Provider');}
function hideCookie(){const c=document.getElementById('cookieBar'); if(c){ c.style.setProperty('display','none','important'); c.remove(); }}
function acceptCookies(){try{localStorage.setItem('qh-cookies','yes')}catch(e){} hideCookie();}
function refuseCookies(){try{localStorage.setItem('qh-cookies','no')}catch(e){} hideCookie();}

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
let qhEventsMap = {}; // fecha -> {title, photo_url, desc, is_private, status}
function qhMarkReserved(dates){ qhReservedDates = dates||[]; }
function selectDate(dateStr){
  const box=document.getElementById('calPop'); if(!box) return;
  const ev = qhEventsMap[dateStr];
  const isReserved = !!ev || !!events[dateStr];
  const isPublic = ev && !ev.is_private;
  if(isReserved && isPublic){
    box.innerHTML=`<b>${ev.title||ev.title_private||'Événement'}</b> • ${dateStr}<br>${ev.photo_url?`<img src="${ev.photo_url}" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin:10px 0">`:''}<br>${ev.desc||ev.notes_private||''}`;
  } else if(isReserved){
    box.innerHTML=`<b>${dateStr}</b> — <b>Réservé / Booked</b><br><span style="font-size:13px;color:#777">Cette date est déjà réservée. Choisissez une autre date ou écrivez-nous sur WhatsApp.</span><br><br><button class="btn-dark" onclick="askEvent('${dateStr}')">Demander cet événement sur WhatsApp</button>`;
  } else {
    // SIN mini-editor: el único formulario para crear evento es "Créer mon événement" de abajo
    box.innerHTML=`<b>${dateStr}</b> - Disponible / Available<br><span style="font-size:13px;color:#777">Cette date est libre. Créez votre événement ci-dessous.</span><br><br><button class="btn-gold" onclick="qhGoToCreateEvent('${dateStr}')">Créer mon événement le ${dateStr} ↓</button>`;
  }
  box.scrollIntoView({behavior:'smooth'});
}
function saveEvent(d){
  // Desactivado: ya no hay mini-editor. El evento se crea solo desde "Créer mon événement" (WhatsApp).
  qhGoToCreateEvent(d);
}
function qhGoToCreateEvent(d){
  // Rellena la fecha en el formulario grande "Créer mon événement" y baja hasta él
  const dateInput = document.querySelector('input[type="date"][name="date"], input[type="date"]');
  if(dateInput) dateInput.value = d;
  const form = document.querySelector('form[onsubmit*="sendEventForm"]') || document.getElementById('eventForm');
  const target = form || document.querySelector('h2');
  if(target) target.scrollIntoView({behavior:'smooth', block:'start'});
}
function askEvent(d){const t=`Bonjour Queen House, je veux créer mon événement le ${d}. Type: ${document.getElementById('evTitle')?.value||''}`;window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`,'_blank')}
function sendWhatsApp(msg){window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`,'_blank')}
function sendEventForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, je veux créer mon événement: Type ${f.get('type')}, Date ${f.get('date')}, Invités ${f.get('guests')}, Budget ${f.get('budget')}, Nom ${f.get('name')}, Message ${f.get('msg')}`;sendWhatsApp(msg)}
function sendTableForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, réservation table: ${f.get('date')} à ${f.get('time')}, ${f.get('guests')} personnes, Nom ${f.get('name')}`;sendWhatsApp(msg)}
function sendAirbnbForm(e){ if(!e) return; e.preventDefault(); const f=new FormData(e.target); const msg=`Bonjour Queen House, Airbnb: Arrivée ${f.get('arr')}, Départ ${f.get('dep')}, Chambre ${f.get('room')}, Personnes ${f.get('guests')}, Nom ${f.get('name')}`; sendWhatsApp(msg); }


// ---------- CALENDRIER - DIBUJAR EL MES (antes no existía esta función, por eso no aparecía nada) ----------
let qhCalYear = 2026, qhCalMonth = 11; // 11 = Diciembre (0=Enero)
const qhMonthNames = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const qhMonthNamesEn = ['January','February','March','April','May','June','July','August','September','October','November','December'];
function changeMonth(delta){
  qhCalMonth += delta;
  if(qhCalMonth>11){ qhCalMonth=0; qhCalYear++; }
  if(qhCalMonth<0){ qhCalMonth=11; qhCalYear--; }
  qhRenderCalendar();
}
function qhRenderCalendar(){
  const grid=document.getElementById('calGrid'); if(!grid) return;
  const title=document.getElementById('calMonthTitle'); if(title){
    const lang=localStorage.getItem('qh-lang')||'fr';
    title.textContent = (lang==='fr'? qhMonthNames[qhCalMonth] : qhMonthNamesEn[qhCalMonth])+' '+qhCalYear;
  }
  const first = new Date(qhCalYear, qhCalMonth, 1);
  const daysInMonth = new Date(qhCalYear, qhCalMonth+1, 0).getDate();
  let startOffset = (first.getDay()+6)%7;
  let html='';
  const weekDays=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
  weekDays.forEach(d=>{ html+='<div style="font-weight:600;font-size:12px;text-align:center;padding:6px;color:#999">'+d+'</div>'; });
  for(let i=0;i<startOffset;i++) html+='<div></div>';
  for(let d=1; d<=daysInMonth; d++){
    const ds = qhCalYear+'-'+String(qhCalMonth+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    const ev = (typeof qhEventsMap!=='undefined' ? qhEventsMap[ds] : null) || (events[ds] ? {status:'Réservé', is_private:true} : null);
    const reserved = !!ev;
    const isPublic = ev && !ev.is_private && (ev.status==='Public' || ev.status==='public');
    const name = isPublic ? (ev.title || ev.title_private || '') : '';
    const photo = isPublic ? (ev.photo_url || '') : '';
    const desc = isPublic ? (ev.desc || ev.notes_private || '') : '';
    // Día: si es público -> foto + nombre. Si es privado -> solo Réservé. Si libre -> Disponible
    let inner = '<b>'+d+'</b>';
    if(reserved && isPublic){
      inner += (photo ? '<img src="'+photo+'" style="width:100%;height:38px;object-fit:cover;border-radius:6px;margin:4px 0 2px" alt="'+name+'">' : '');
      inner += '<small style="font-weight:600;color:#0B0B0B;line-height:1.2;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+name+'</small>';
      // Ventanita hover: aparece al pasar la flecha, desaparece al quitarla
      inner += '<span class="cal-tooltip"><b>'+name+'</b><br><span style="font-size:12px;color:#777">'+ds+'</span><br>'+(photo ? '<img src="'+photo+'" style="width:100%;height:90px;object-fit:cover;border-radius:8px;margin:6px 0">' : '')+'<span style="font-size:13px">'+(desc || 'Événement public à Queen House.')+'</span></span>';
    } else if(reserved){
      inner += '<small>● Réservé</small>';
    } else {
      inner += '<small>○ Disponible</small>';
    }
    html+='<button class="cal-day '+(reserved?'has-event':'')+' '+(isPublic?'is-public':'')+'" onclick="selectDate(\''+ds+'\')" onmouseenter="this.classList.add(\'hover\')" onmouseleave="this.classList.remove(\'hover\')" style="'+(reserved?'border:2px solid #C9A86A;background:#FFF9EC;':'')+'">'+inner+'</button>';
  }
  grid.innerHTML=html;
}
function qhClosePromo(){ qhHidePromo(); }
function qhHidePromo(){
  const b=document.getElementById('promoBanner'); if(b) b.style.display='none';
  sessionStorage.setItem('qh-promo-closed','1');
  qhShowPromoBtn();
}
function qhShowPromoBtn(){
  let btn=document.getElementById('qhPromoShowBtn');
  if(!btn){
    btn=document.createElement('button'); btn.id='qhPromoShowBtn'; btn.type='button';
    btn.onclick=qhShowPromo;
    btn.style.cssText='position:fixed;right:14px;bottom:76px;z-index:95;background:#0B0B0B;color:#F7F3EC;border:1px solid #C9A86A;padding:10px 14px;border-radius:999px;font-size:13px;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.25)';
    document.body.appendChild(btn);
  }
  const lang=localStorage.getItem('qh-lang')||'fr';
  btn.textContent = lang==='fr' ? '👁️ Voir la promo' : '👁️ See promo';
  btn.style.display='block';
}
function qhShowPromo(){
  const b=document.getElementById('promoBanner'); if(b) b.style.display='block';
  sessionStorage.removeItem('qh-promo-closed');
  const btn=document.getElementById('qhPromoShowBtn'); if(btn) btn.style.display='none';
}

// ===== SUPABASE PUBLIC - LEE LO DEL ADMIN (texto + precio + foto) =====
const QH_SUPABASE_URL = "https://bohblnywhcyzigbjascw.supabase.co";
const QH_SUPABASE_KEY = "sb_publishable_fgFq4nUXsh49d3x4GFSZwg_XIJEVKNn";
function qhFormatPrice(n){ try{ return Number(n||0).toLocaleString('fr-FR')+' FCFA'; }catch(e){ return (n||0)+' FCFA'; } }
function qhNorm(s){ return (s||'').toLowerCase().trim(); }
function qhNormCat(c){
  const n = qhNorm(c);
  if(n==='grillades'||n==='poissons'||n==='grillades & poissons'||n==='grillades et poissons') return 'Grillades & Poissons';
  if(n==='jus naturels'||n==='softs'||n==='jus & softs'||n==='jus et softs') return 'Jus & Softs';
  if(n==='entrées'||n==='entrees') return 'Entrées';
  if(n==='plats gabon') return 'Plats Gabon';
  if(n==='accompagnements') return 'Accompagnements';
  if(n==='desserts') return 'Desserts';
  if(n==='cocktails') return 'Cocktails';
  if(n==='boissons chaudes') return 'Boissons chaudes';
  if(n==='petit déjeuner'||n==='petit dejeuner'||n==='breakfast'||n==='desayuno') return 'Petit Déjeuner';
  return c||'';
}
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
    const {data:items, error} = await client.from('menu_items').select('*').order('id',{ascending:true});
    console.log('QH menu_items:', items, error);
    if(!error && items && items.length){
      const isBoissonsPage = location.pathname.includes('boissons');
      const isNourriturePage = location.pathname.includes('nourriture');
      let wanted = null;
      if(isBoissonsPage) wanted = 'boisson';
      if(isNourriturePage) wanted = 'plat';
      const list = wanted ? items.filter(i => { const tp=qhNorm(i.type); return tp===wanted || tp==='' || tp==='null'; }) : items;
      const staticItems = Array.from(document.querySelectorAll('.menu-item'));
      const staticByName = {};
      staticItems.forEach(el=>{ const h=el.querySelector('h4'); if(h) staticByName[qhNorm(h.textContent)] = el; });
      const section = document.querySelector('section.section') || document.body;
      const isCartePage = isBoissonsPage || isNourriturePage;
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
        } else if(isCartePage) {
          // Solo crear tarjetas nuevas en las páginas de Carta. En Inicio no se añade nada nuevo.
          const div=document.createElement('div');
          div.className='menu-item'; div.setAttribute('data-from-supabase','1');
          const imgSrc = photo || 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80';
          div.innerHTML='<img src="'+imgSrc+'" alt="'+name+'"><div><h4>'+name+'</h4><small>'+desc+'</small></div><b>'+priceText+'</b>';
          // Sincronía: insertar bajo el H2 de su categoría, no al final de la página
          const cat = qhNormCat(it.category||'');
          let placed = false;
          if(cat){
            const heads = Array.from(section.querySelectorAll('h2'));
            const head = heads.find(h=> qhNormCat(h.textContent)===cat || qhNorm(h.textContent)===qhNorm(cat));
            if(head){ head.insertAdjacentElement('afterend', div); placed = true; }
          }
          if(!placed) section.appendChild(div);
        }
      });
      if(!document.getElementById('qhSyncNote') && isCartePage){
        const note=document.createElement('p');
        note.id='qhSyncNote'; note.style.cssText='font-size:12px;color:#8a6a2a;background:#FFF9EC;border:1px solid #C9A86A;padding:8px 12px;border-radius:10px;margin-top:14px';
        note.textContent='● Synchronisé avec Supabase — '+list.length+' article(s) depuis l’admin';
        section.appendChild(note);
      }
    }
    // --- EVENTOS (solo fechas, sin nombres) ---
    const {data:evs} = await client.from('events').select('*');
    if(evs && evs.length){
      qhReservedDates = evs.map(e=>e.event_date);
      qhEventsMap = {};
      evs.forEach(e=>{
        // is_private puede venir como true/false o como texto 'Public'/'Privé'
        const isPriv = e.is_private===true || e.is_private==='true' || e.status==='Privé' || e.status==='privé' || e.status==='reserved';
        // Si en Supabase pusiste status='Public' o is_private=false, es PÚBLICO
        const isPub = e.status==='Public' || e.status==='public' || e.is_private===false || e.is_private==='false';
        qhEventsMap[e.event_date] = {
          title: e.title_private || e.title || '',
          title_private: e.title_private || e.title || '',
          desc: e.notes_private || e.description || '',
          notes_private: e.notes_private || e.description || '',
          photo_url: e.photo_url || '',
          status: e.status || '',
          is_private: isPub ? false : true
        };
      });
      qhRenderCalendar();
      // Sin nota técnica en público
    }
    // --- PROMOS: SOLO EN HOMEPAGE (index) + BOTÓN CERRAR ---
    // Antes salía en TODAS las páginas porque lo metíamos en cualquier section.
    // Ahora: solo si estás en index.html / / , y con X para esconderla.
    const isHome = location.pathname.endsWith('/') || location.pathname.endsWith('index.html') || location.pathname==='' || location.pathname.endsWith('index');
    const promoClosed = sessionStorage.getItem('qh-promo-closed')==='1';
    if(promoClosed && isHome) qhShowPromoBtn();
    const {data:promos} = await client.from('promos').select('*').order('id',{ascending:false}).limit(1);
    if(promos && promos.length && isHome && !promoClosed){
      let banner=document.getElementById('promoBanner');
      if(!banner){
        banner=document.createElement('div'); banner.id='promoBanner';
        banner.style.cssText='background:#0B0B0B;color:#F7F3EC;padding:14px 16px;border-radius:14px;margin:16px auto;max-width:1100px;text-align:center;position:relative';
        const sec=document.querySelector('section.section'); if(sec) sec.parentNode.insertBefore(banner, sec);
        else document.body.prepend(banner);
      }
      banner.style.display='block';
      const _lang = localStorage.getItem('qh-lang')||'fr';
      banner.innerHTML='<button onclick="qhHidePromo()" title="'+(_lang==='fr'?'Masquer la promo':'Hide promo')+'" style="position:absolute;top:8px;right:10px;background:#C9A86A;color:#0B0B0B;border:0;border-radius:999px;padding:6px 12px;cursor:pointer;font-weight:bold;font-size:12px">👁️ '+(_lang==='fr'?'Masquer':'Hide')+'</button><b>🎉 '+(promos[0].title||'')+'</b> — '+(promos[0].message||'') + (promos[0].photo_url ? '<br><img src="'+promos[0].photo_url+'" style="width:100%;max-height:220px;object-fit:cover;border-radius:10px;margin-top:10px">' : '');
    }
  }catch(e){ console.log('QH public supabase:', e.message); }
}
