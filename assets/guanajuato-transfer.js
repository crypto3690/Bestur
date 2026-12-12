(() => {
  'use strict';
  const form = document.getElementById('transfer-form');
  const f = form.elements;
  const en = document.body.dataset.lang === 'en';
  const lang = en ? 'en' : 'es';
  const code = 'GTO-SMA-' + lang.toUpperCase();
  const target = 'https://script.google.com/macros/s/AKfycbz8boFW8l_nk8BTPUHD9KDOK0FIoTQ99hAgZE5YW5PKoBO8P2OGqs-MGnwrl88NNE7N/exec';
  const dates = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Mexico_City', year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  }).formatToParts(new Date()).map(p => [p.type,p.value]));
  const today = [dates.year, dates.month, dates.day].join('-');
  const suffix = Math.floor(Math.random()*1679616).toString(36).padStart(4,'0').toUpperCase();
  const ref = code + '-' + dates.year.slice(2) + dates.month + dates.day + '-' + dates.hour + dates.minute + '-' + suffix;
  f.date.min = today;
  function syncReturn() {
    const enabled = f.returnTrip.checked;
    document.getElementById('return-fields').hidden = !enabled;
    for (const input of [f.returnDate, f.returnTime]) {
      input.disabled = !enabled;
      input.required = enabled;
    }
    f.returnDate.min = f.date.value || today;
    const bad = enabled && f.date.value && f.time.value && f.returnDate.value && f.returnTime.value
      && (f.returnDate.value + 'T' + f.returnTime.value <= f.date.value + 'T' + f.time.value);
    f.returnTime.setCustomValidity(bad ? (en ? 'Choose a return time after the outbound trip.' : 'Elige una fecha y hora de regreso posteriores a la ida.') : '');
  }
  form.addEventListener('input', syncReturn);
  form.addEventListener('change', syncReturn);
  syncReturn();
  function event(eventName, detail) {
    const id = globalThis.crypto?.randomUUID?.() || ref+'-'+Date.now()+'-'+Math.random().toString(36).slice(2);
    const payload = { timestamp:new Date().toISOString(), request_id:ref, page_code:code, language:lang,
      event_name:eventName, event_detail:detail, landing_page:location.origin+location.pathname, event_id:id };
    fetch(target,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({record_type:'event',payload})}).catch(()=>{});
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    syncReturn();
    const val = key => f.namedItem(key).value.trim();
    for (const name of ['fullName','pickup','dropoff','luggage']) f[name].setCustomValidity(val(name) ? '' : (en?'Please complete this field.':'Completa este campo.'));
    if (!form.reportValidity()) return;
    const bi = (es,eng) => en ? eng : es;
    const headings = bi('BESTUR · Cotización de traslado directo','BESTUR · Direct transfer quote request');
    const pairs = [
      [bi('Folio','Request ID'),ref],[bi('Origen','Source'),'bestur.mx · '+code],
      [bi('Nombre','Name'),val('fullName')],
      [bi('Ruta de ida','Outbound route'),f.direction.selectedOptions[0].textContent],
      [bi('Fecha y hora de ida','Outbound date and time'),val('date')+' '+val('time')],
      [bi('Recogida','Pickup'),val('pickup')],[bi('Destino','Drop-off'),val('dropoff')],
      [bi('Pasajeros','Passengers'),val('pax')],[bi('Equipaje','Luggage'),val('luggage')]
    ];
    if(f.returnTrip.checked) pairs.push(
      [bi('Ruta de regreso','Return route'),f.direction.options[1-f.direction.selectedIndex].textContent],
      [bi('Fecha y hora de regreso','Return date and time'),val('returnDate')+' '+val('returnTime')],
      [bi('Recogida de regreso','Return pickup'),val('dropoff')],
      [bi('Destino de regreso','Return drop-off'),val('pickup')]);
    if(val('notes')) pairs.push([bi('Notas','Notes'),val('notes')]);
    const message=[headings,'',...pairs.map(([k,v])=>k+': '+v)].join('\n');
    if(e.submitter?.value === 'email'){
      event('form_submit','contact_click:email:route_form');
      location.href='mailto:otbestur@gmail.com?subject='+encodeURIComponent(headings+' · '+ref)+'&body='+encodeURIComponent(message);
    } else {
      event('whatsapp_click','contact_click:whatsapp:route_form');
      window.open('https://wa.me/524151035353?text='+encodeURIComponent(message),'_blank','noopener');
    }
  });
  for (const name of ['fullName','pickup','dropoff','luggage']) f[name].addEventListener('input',()=>f[name].setCustomValidity(''));
  const fallback = document.getElementById('whatsapp-fallback');
  if(fallback) fallback.addEventListener('click',()=>event('whatsapp_click','contact_click:whatsapp:fallback'));
  event('page_view', document.title);
})();
