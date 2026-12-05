const WA='24162516457';
function toggleMenu(){document.getElementById('navLinks').classList.toggle('open')}
document.addEventListener('click',e=>{
  const dd=e.target.closest('.dropdown');
  document.querySelectorAll('.dropdown').forEach(d=>{if(d!==dd) d.classList.remove('open')});
  if(dd && e.target.closest('.dropdown-toggle')){e.preventDefault();dd.classList.toggle('open')}
  if(!e.target.closest('.navbar')) document.getElementById('navLinks')?.classList.remove('open');
});
// LANGUE 100% - traduit aussi placeholders, options, boutons
function setLang(lang){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-fr]').forEach(el=>{ el.innerHTML = lang==='fr' ? el.dataset.fr : (el.dataset.en||el.dataset.fr); });
  document.querySelectorAll('[data-ph-fr]').forEach(el=>{ el.placeholder = lang==='fr' ? el.dataset.phFr : (el.dataset.phEn||el.dataset.phFr); });
  document.querySelectorAll('option[data-fr]').forEach(o=>{ o.textContent = lang==='fr' ? o.dataset.fr : (o.dataset.en||o.dataset.fr); });
  document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));
  localStorage.setItem('qh-lang',lang);
}
function openLogin(){document.getElementById('loginModal').classList.add('open')}
function closeLogin(){document.getElementById('loginModal').classList.remove('open')}
function loginGoogle(){alert('Connexion Google via Supabase - à connecter dans Supabase Auth > Google Provider');}
function acceptCookies(){localStorage.setItem('qh-cookies','yes');hideCookie();}
function refuseCookies(){localStorage.setItem('qh-cookies','no');hideCookie();}
function hideCookie(){const c=document.getElementById('cookieBar'); if(c) c.style.display='none';}
document.addEventListener('DOMContentLoaded',()=>{
  setLang(localStorage.getItem('qh-lang')||'fr');
  // COOKIES: si déjà choisi, ne plus afficher - JAMAIS plusieurs fois
  if(localStorage.getItem('qh-cookies')) hideCookie();
});
// CALENDRIER PUBLIC - PRIVÉ PAR DÉFAUT
// En public on ne montre JAMAIS nom, heure, détail. Seulement Disponible / Réservé.
// La vraie info (nom, privé, notes) est UNIQUEMENT dans Supabase / panneau admin privé, pas dans ce fichier.
let calMonth = 0; // 0 = Décembre 2026, 1 = Janvier 2027
const calData = {
  0:{labelFr:'Décembre 2026',labelEn:'December 2026', reserved:['2026-12-12','2026-12-20']},
  1:{labelFr:'Janvier 2027',labelEn:'January 2027', reserved:['2027-01-10','2027-01-17']}
};
function renderCalendar(){
  const lang = localStorage.getItem('qh-lang')||'fr';
  const data = calData[calMonth];
  const title = document.getElementById('calMonthTitle'); if(title) title.textContent = lang==='fr'?data.labelFr:data.labelEn;
  const grid = document.getElementById('calGrid'); if(!grid) return;
  const days = calMonth===0 ? [12,13,20,21,27,28] : [10,11,17,18,24,25,31];
  grid.innerHTML = days.map(d=>{
    const dateStr = (calMonth===0?`2026-12-${String(d).padStart(2,'0')}`:`2027-01-${String(d).padStart(2,'0')}`);
    const isRes = data.reserved.includes(dateStr);
    return `<button class="cal-day ${isRes?'has-event':''}" onclick="selectDate('${dateStr}',${isRes})">${d}<small>${isRes?(lang==='fr'?'Réservé • Privé':'Reserved • Private'):(lang==='fr'?'Disponible':'Available')}</small></button>`;
  }).join('');
}
function changeMonth(delta){ calMonth = Math.max(0,Math.min(1,calMonth+delta)); renderCalendar(); }
function selectDate(dateStr,isReserved){
  const lang = localStorage.getItem('qh-lang')||'fr';
  const box=document.getElementById('calPop'); if(!box) return;
  if(isReserved){
    box.innerHTML = lang==='fr'
      ? `<b>${dateStr} — Réservé</b><br>Cette date n'est pas disponible. L'information de l'événement est privée et gérée uniquement par Queen House (Supabase / panneau admin).<br><button class="btn-gold" onclick="askEvent('${dateStr}')">Demander une autre date sur WhatsApp</button>`
      : `<b>${dateStr} — Reserved</b><br>This date is not available. Event information is private and managed only by Queen House (Supabase / admin panel).<br><button class="btn-gold" onclick="askEvent('${dateStr}')">Ask for another date on WhatsApp</button>`;
  } else {
    box.innerHTML = lang==='fr'
      ? `<b>${dateStr} — Disponible</b><br>Bonne nouvelle, cette date est libre !<br><button class="btn-dark" onclick="askEvent('${dateStr}')">Demander cette date sur WhatsApp →</button>`
      : `<b>${dateStr} — Available</b><br>Good news, this date is free!<br><button class="btn-dark" onclick="askEvent('${dateStr}')">Ask for this date on WhatsApp →</button>`;
  }
  box.scrollIntoView({behavior:'smooth'});
}
function askEvent(d){const msg=`Bonjour Queen House, je veux créer mon événement le ${d}.`;window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`,'_blank')}
function sendWhatsApp(msg){window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`,'_blank')}
function sendEventForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, je veux créer mon événement: Type ${f.get('type')}, Date ${f.get('date')}, Invités ${f.get('guests')}, Budget ${f.get('budget')}, Nom ${f.get('name')}, Message ${f.get('msg')}`;sendWhatsApp(msg)}
function sendTableForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, réservation table: ${f.get('date')} à ${f.get('time')}, ${f.get('guests')} personnes, Nom ${f.get('name')}`;sendWhatsApp(msg)}
function sendAirbnbForm(e){e.preventDefault();const f=new FormData(e.target);const msg=`Bonjour Queen House, Airbnb: Chambre ${f.get('room')}, Arrivée ${f.get('arr')}, Départ ${f.get('dep')}, Personnes ${f.get('guests')}, Nom ${f.get('name')}`;sendWhatsApp(msg)}
document.addEventListener('DOMContentLoaded',()=>{renderCalendar();});
