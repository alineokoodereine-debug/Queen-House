// QUEEN HOUSE - script.js
const WA='24162516457';
function toggleMenu(){document.getElementById('navLinks').classList.toggle('open')}
document.addEventListener('click',e=>{
  const dd=e.target.closest('.dropdown');
  document.querySelectorAll('.dropdown').forEach(d=>{if(d!==dd) d.classList.remove('open')});
  if(dd && e.target.closest('.dropdown-toggle')){e.preventDefault();dd.classList.toggle('open')}
  if(!e.target.closest('.navbar')) document.getElementById('navLinks')?.classList.remove('open');
});
function setLang(lang){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-fr]').forEach(el=>{
    el.innerHTML = lang==='fr' ? el.dataset.fr : (el.dataset.en||el.dataset.fr);
  });
  document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));
  localStorage.setItem('qh-lang',lang);
}
const savedLang=localStorage.getItem('qh-lang')||'fr';
// apply after DOM
document.addEventListener('DOMContentLoaded',()=>setLang(savedLang));
function openLogin(){document.getElementById('loginModal').classList.add('open')}
function closeLogin(){document.getElementById('loginModal').classList.remove('open')}
function loginGoogle(){alert('Connexion Google via Supabase - à connecter dans Supabase Auth > Google Provider');}
function acceptCookies(){document.getElementById('cookieBar').style.display='none';localStorage.setItem('qh-cookies','yes')}
function refuseCookies(){document.getElementById('cookieBar').style.display='none';localStorage.setItem('qh-cookies','no')}
// CALENDRIER - modifiable par vous via Supabase (ici en local pour démo)
let events={
 '2026-12-12':{title:'Anniversaire - Léa',type:'Anniversaire',time:'18:00 - 23:00',status:'Public',desc:'Anniversaire 25 ans - Garden party + Jacuzzi'},
 '2026-12-20':{title:'Mariage - Sara & Marc',type:'Mariage',time:'15:00 - 00:00',status:'Privé',desc:'Petit mariage intime - 40 invités'},
 '2027-01-10':{title:'Baby Shower - Aïcha',type:'Baby Shower',time:'14:00 - 18:00',status:'Public',desc:'Baby shower - décoration pastel + brunch'},
 '2027-01-17':{title:'Business Meeting',type:'Business Meeting',time:'09:00 - 12:00',status:'Privé',desc:'Réunion privée - 12 personnes'},
};
function selectDate(dateStr){
  const ev=events[dateStr];
  const box=document.getElementById('calPop'); if(!box) return;
  if(ev){
    box.innerHTML=`<b>${ev.title}</b> • ${dateStr} • ${ev.time}<br>Type: ${ev.type} • Statut: <b>${ev.status}</b><br>${ev.desc}<br><br>
    <label>Titre <input id="evTitle" value="${ev.title}"></label>
    <label>Statut <select id="evStatus"><option ${ev.status==='Public'?'selected':''}>Public</option><option ${ev.status==='Privé'?'selected':''}>Privé</option></select></label>
    <label>Description <input id="evDesc" value="${ev.desc}"></label>
    <button class="btn-gold" onclick="saveEvent('${dateStr}')">Enregistrer (Supabase plus tard)</button> <button class="btn-dark" onclick="askEvent('${dateStr}')">Demander cet événement sur WhatsApp</button>`;
  } else {
    box.innerHTML=`<b>${dateStr}</b> - Aucun événement / No event<br><label>Titre <input id="evTitle" placeholder="Ex: Anniversaire"></label><label>Statut <select id="evStatus"><option>Public</option><option>Privé</option></select></label><label>Description <input id="evDesc"></label><button class="btn-gold" onclick="saveEvent('${dateStr}')">Ajouter</button>`;
  }
  box.scrollIntoView({behavior:'smooth'});
}
function saveEvent(d){events[d]={title:document.getElementById('evTitle').value,time:'À confirmer',type:'Événement',status:document.getElementById('evStatus').value,desc:document.getElementById('evDesc').value};alert('Enregistré en local. Connectez Supabase pour le rendre permanent.');location.reload();}
function askEvent(d){const t=`Bonjour Queen House, je veux créer mon événement le ${d}. Type: ${document.getElementById('evTitle')?.value||''}`;window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`,'_blank')}
function sendWhatsApp(msg){window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`,'_blank')}
function sendEventForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, je veux créer mon événement: Type ${f.get('type')}, Date ${f.get('date')}, Invités ${f.get('guests')}, Budget ${f.get('budget')}, Nom ${f.get('name')}, Message ${f.get('msg')}`;sendWhatsApp(msg)}
function sendTableForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, réservation table: ${f.get('date')} à ${f.get('time')}, ${f.get('guests')} personnes, Nom ${f.get('name')}`;sendWhatsApp(msg)}
function sendAirbnbForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, Airbnb: Chambre ${f.get('room')}, Arrivée ${f.get('arr')}, Départ ${f.get('dep')}, Personnes ${f.get('guests')}, Nom ${f.get('name')}`;sendWhatsApp(msg)}
