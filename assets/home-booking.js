/* BESTUR home only — progressive quote flow, one request for both legs and tours. */
(() => {
  'use strict';
  const en = document.documentElement.lang.toLowerCase().startsWith('en');
  const t = (es, english) => en ? english : es;
  const by = id => document.getElementById(id);
  const v = id => String(by(id)?.value || '').trim();
  const airports = {BJX:t('León (BJX)','León (BJX)'),QRO:t('Querétaro (QRO)','Querétaro (QRO)'),CDMX:t('Ciudad de México (AICM)','Mexico City (MEX)'),MEX:'Mexico City (MEX)',AIFA:'AIFA (NLU)'};
  const el = (tag, cls, content) => {const n=document.createElement(tag);if(cls)n.className=cls;if(content)n.textContent=content;return n;};
  const formatMoney = n => cfg?.format ? cfg.format(n) : '$'+Math.round(n).toLocaleString(en?'en-US':'es-MX')+' MXN';
  // Match the existing price formatter, including the 2027 cents/USD policy when activated.
  const rounded = n => {const m=String(formatMoney(n)).match(/\$([\d,.]+)\s*MXN/);return m?Number(m[1].replace(/,/g,'')):Math.round(n);};
  const pending = t('Por definir','To be determined');
  let cfg, repaint, form, airportBasic, airportDetails, returnBasic, returnDetails, firstHeading, secondHeading, firstPickup, secondPickup, pickupHint1, pickupHint2, toggle, recommendation, totalBox, summary, quoteButton, localField, legSummary, resultHeader, tourCards, selected = new Set();
  const cards = [
    {key:'walking',name:t('San Miguel de Allende','San Miguel de Allende'),desc:t('Recorrido a pie o tour privado por la ciudad.','Walking tour or private city tour.'),image:'/assets/tours/walking-tour-san-miguel-bestur.png',url:en?'/en/san-miguel-de-allende-private-tours/':'/tours/san-miguel-de-allende/'},
    {key:'guanajuato',name:'Guanajuato',desc:t('Callejones, historia y miradores.','Alleys, history and viewpoints.'),image:'/assets/experiencias/guanajuato.webp',url:'/tours/guanajuato/'},
    {key:'vinedos',name:t('Viñedos','Wineries'),desc:t('Descubre los viñedos del Bajío.','Explore the wineries of the Bajío.'),image:'/assets/experiencias/vinedos.webp',url:'/vinedos/'},
    {key:'dolores',name:t('Dolores Hidalgo y Atotonilco','Dolores Hidalgo & Atotonilco'),desc:t('Historia y patrimonio de Guanajuato.','History and cultural heritage.'),image:'/assets/experiencias/atotonilco.webp',url:'/tours/dolores-hidalgo-atotonilco/'}
  ];
  function isAirport(){return cfg?.allowed.includes(v(cfg.service));}
  function isArrival(){return /^(arrival|llegada)/i.test(v(cfg.direction));}
  function directionReady(){return isAirport() && /^(arrival|llegada|departure|salida|traslado a aeropuerto)/i.test(v(cfg.direction));}
  function active(){return Boolean(directionReady() && toggle?.checked);}
  function field(id,label,type='text',options={}){
    const wrap=el('div','bestur-home-field '+(en?'field':'quote-field'));
    const lab=el('label','',label);lab.htmlFor=id;
    const input=el(type==='select'?'select':'input');input.id=id;
    if(type!=='select')input.type=type;
    if(options.placeholder)input.placeholder=options.placeholder;
    if(type==='number'){input.min='1';input.step='1';}
    if(type==='select')for(const [value,caption] of options.choices||[]){const opt=el('option','',caption);opt.value=value;input.append(opt);}
    wrap.append(lab,input);return {wrap,input};
  }
  const wrapper = id => by(id)?.closest('.quote-field,.field');
  function move(parent,id,caption){const w=wrapper(id);if(!w)return;if(caption){const l=w.querySelector('label');if(l)l.textContent=caption;}parent.append(w);}
  function heading(parent,title,description){parent.append(el('h3','bestur-home-title',title));if(description)parent.append(el('p','bestur-home-muted',description));}
  function stack(parent,cls='bestur-home-stack'){const n=el('div',cls);parent.append(n);return n;}
  function checkField(id,label){
    const wrap=el('label','bestur-home-special'), input=el('input');input.type='checkbox';input.id=id;
    wrap.append(input,el('span','',label));return {wrap,input};
  }
  const checked=id=>Boolean(by(id)?.checked);
  const resolvedAddress=second=>second ? (checked('besturRtAddressPending')?'':v('besturRtAddress')||v('besturLocalPoint')) : v('besturLocalPoint');
  function pendingInput(check,ids){
    const flag=checked(check);
    for(const id of ids){const input=by(id);if(!input)continue;input.disabled=flag;if(flag)input.value='';}
  }
  function pickupSuggestion(code,date,time){
    if(!code||!date||!/^\d{2}:\d{2}$/.test(time))return null;
    const match=String(date).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if(!match)return null;
    const [h,m]=time.split(':').map(Number), offset=code==='BJX'||code==='QRO'?210:420;
    const minutes=Math.floor((h*60+m-offset)/5)*5;
    const d=new Date(Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3]),0,minutes));
    return {date:d.toISOString().slice(0,10),time:d.toISOString().slice(11,16)};
  }
  function pickupDescription(second){
    const departure=second?isArrival():!isArrival();
    if(!directionReady()||!departure)return '';
    const explicit=v(second?'besturRtPickup':'besturPickup');
    const date=v(second?'besturRtDate':cfg.date), code=second?v('besturRtAirport')||v(cfg.airport):v(cfg.airport), time=v(second?'besturRtTime':cfg.time);
    const suggestion=checked('besturOutsideCity')?null:pickupSuggestion(code,date,time);
    if(explicit)return t('Hora preferida de recogida: ','Preferred pickup time: ')+explicit+t(' (fecha exacta por confirmar si es la víspera)',' (exact date to be confirmed if previous day)');
    if(suggestion)return t('Recogida sugerida: ','Suggested pickup: ')+suggestion.date+' '+suggestion.time+t(' (sujeta a confirmación)',' (subject to confirmation)');
    return t('Recogida por confirmar según vuelo y ubicación','Pickup to be confirmed based on flight and location');
  }
  function blankable(label, id){const l=wrapper(id)?.querySelector('label');if(l)l.textContent=label;}
  function install(config,render){
    cfg=config;repaint=render;form=by(cfg.preview)?.closest('form');if(!form)return;
    const oldSummary=by(cfg.preview)?.closest('form').querySelector(en?'.summary':'.summary-grid');
    const folio=form.querySelector('.request-folio'),preview=wrapper(cfg.preview)||by(cfg.preview)?.parentElement,actions=by(cfg.send)?.closest('.form-actions,.quote-actions'),note=form.querySelector('.quote-note,.form-note'),season=form.querySelector('.seasonal-note');
    const originalAirport=by(en?'airportBlock':'airportFields'),tour=by(en?'tourBlock':'tourFields'),event=by(en?'eventBlock':'eventFields');
    const airportOptions=Array.from(by(cfg.airport).options).filter(o=>o.value).map(o=>[o.value,o.textContent]);
    form.classList.add('bestur-home-form');
    form.closest('.quote-grid')?.classList.add('bestur-home-grid');
    const panel=form.closest('.quote-panel');
    if(panel){const intro=panel.parentElement.querySelector('.quote-intro,.quote-info');if(intro)panel.after(intro);}
    const col1=el('section','bestur-home-panel bestur-home-travel'),col2=el('section','bestur-home-panel bestur-home-contact'),col3=el('aside','bestur-home-panel bestur-home-recommendations');
    heading(col1,t('1. Tu viaje','1. Your trip'),t('Elige la ruta, la fecha y las personas.','Choose your route, date and passenger count.'));
    const basic=stack(col1);move(basic,cfg.service,t('Tipo de servicio *','Type of service *'));
    airportBasic=stack(basic);move(airportBasic,cfg.airport);if(cfg.direction!==cfg.service)move(airportBasic,cfg.direction);
    const switcher=el('div','bestur-home-toggle');switcher.setAttribute('role','group');switcher.setAttribute('aria-label',t('Tipo de traslado','Trip type'));
    toggle=el('input');toggle.type='checkbox';toggle.id='besturRtToggle';toggle.hidden=true;
    const one=el('button','',t('Solo ida','One way')),round=el('button','',t('Viaje redondo','Round trip'));one.type=round.type='button';one.id='besturOneWay';round.id='besturRound';
    function setTrip(on){toggle.checked=on;one.setAttribute('aria-pressed',String(!on));round.setAttribute('aria-pressed',String(on));repaint();}
    one.setAttribute('aria-pressed','true');round.setAttribute('aria-pressed','false');one.addEventListener('click',()=>setTrip(false));round.addEventListener('click',()=>setTrip(true));switcher.append(toggle,one,round);airportBasic.append(switcher);
    firstHeading=el('h4','bestur-home-leg-title',t('Primer traslado','First transfer'));basic.append(firstHeading);
    const dates=stack(basic,'bestur-home-two');move(dates,cfg.date,t('Fecha del servicio *','Service date *'));move(dates,cfg.pax,t('Pasajeros *','Passengers *'));
    const zoneWrap=wrapper('besturAirportZone')||by('besturAirportPoint');
    if(zoneWrap)by('besturAirportZone').value='city';
    const outside=el('label','bestur-home-special'), special=el('input');
    special.type='checkbox';special.id='besturOutsideCity';
    outside.append(special,el('span','',t('Algún traslado es fuera de San Miguel ciudad (cotización especial)','A transfer is outside San Miguel city (custom quote)')));
    airportBasic.append(outside);
    returnBasic=stack(basic,'bestur-home-return');returnBasic.hidden=true;
    secondHeading=el('h4','bestur-home-leg-title',t('Segundo traslado','Second transfer'));returnBasic.append(secondHeading);
    const rDate=field('besturRtDate',t('Fecha del segundo traslado *','Second transfer date *'),'date');returnBasic.append(rDate.wrap);
    const opts=airportOptions;
    const changes=stack(returnBasic,'bestur-home-two');
    changes.append(field('besturRtAirport',t('Aeropuerto','Airport'),'select',{choices:[['',t('Mismo aeropuerto','Same airport')],...opts]}).wrap);
    changes.append(field('besturRtPax',t('Pasajeros (si cambia)','Passengers (if different)'),'number',{placeholder:t('Igual que el primero','Same as first leg')}).wrap);
    if(tour)basic.append(tour);if(event)basic.append(event);
    if(season)basic.append(season);
    quoteButton=el('button','btn bestur-home-primary',t('Consultar tarifa','View quote'));quoteButton.type='button';col1.append(quoteButton);
    const q=el('div','bestur-home-muted',t('El precio mostrado es una referencia; la disponibilidad se confirma al enviarte tu folio.','The displayed rate is a reference; availability is confirmed with your formal booking.'));col1.append(q);
    heading(col2,t('2. Tu cotización','2. Your quote'),t('Revisa la unidad y el importe; envía tus datos para confirmar.','Review the vehicle and rate; send your details to confirm.'));
    summary=oldSummary;if(summary){for(const id of (en?['cashSummary','cardSummary']:['sumCash','sumCard']))by(id)?.parentElement.classList.add('bestur-home-first-price');col2.append(summary);}
    resultHeader=el('p','bestur-home-summary-note');resultHeader.hidden=true;col2.append(resultHeader);
    totalBox=el('div','bestur-home-total');totalBox.hidden=true;col2.append(totalBox);
    const contacts=stack(col2);move(contacts,'qName');move(contacts,'qPhone');move(contacts,'qEmail',t('Correo (opcional)','Email (optional)'));
    airportDetails=el('div','bestur-home-stack');dates.after(airportDetails);
    localField=field('besturLocalPoint',t('Hotel, Airbnb o domicilio (si lo conoces)','Hotel, Airbnb or address (if known)'),'text',{placeholder:t('Ej. Hotel Live Aqua','e.g. Hotel Live Aqua')});airportDetails.append(localField.wrap);
    airportDetails.append(checkField('besturAddressPending',t('Aún no tengo el alojamiento','Accommodation not known yet')).wrap);
    const flight=stack(airportDetails,'bestur-home-two');move(flight,cfg.flight,t('Número de vuelo (opcional)','Flight number (optional)'));move(flight,cfg.time,t('Hora oficial de vuelo (opcional)','Official flight time (optional)'));
    airportDetails.append(checkField('besturFlightPending',t('Aún no tengo los datos del vuelo','Flight details not known yet')).wrap);
    firstPickup=field('besturPickup',t('Hora de recogida preferida (opcional)','Preferred pickup time (optional)'),'time');airportDetails.append(firstPickup.wrap);
    pickupHint1=el('p','bestur-home-muted');airportDetails.append(pickupHint1);
    const tip=by('airportTip');if(tip)airportDetails.append(tip);
    returnDetails=stack(returnBasic);returnDetails.hidden=true;
    returnDetails.append(field('besturRtAddress',t('Alojamiento distinto (solo si cambia)','Different accommodation (only if it changes)'),'text',{placeholder:t('Mismo que el primer traslado','Same as first transfer')}).wrap);
    returnDetails.append(checkField('besturRtAddressPending',t('Alojamiento del segundo traslado pendiente','Second accommodation not known yet')).wrap);
    const secondFlight=stack(returnDetails,'bestur-home-two');
    secondFlight.append(field('besturRtFlight',t('Número de vuelo (opcional)','Flight number (optional)'),'text').wrap,field('besturRtTime',t('Hora oficial del vuelo (opcional)','Official flight time (optional)'),'time').wrap);
    returnDetails.append(checkField('besturRtFlightPending',t('Aún no tengo los datos del segundo vuelo','Second flight details not known yet')).wrap);
    secondPickup=field('besturRtPickup',t('Hora de recogida preferida (opcional)','Preferred pickup time (optional)'),'time');returnDetails.append(secondPickup.wrap);
    pickupHint2=el('p','bestur-home-muted');returnDetails.append(pickupHint2);
    move(contacts,'qPayment');move(contacts,'qLanguage');
    const additional=el('details','bestur-home-more');additional.append(el('summary','',t('Equipaje especial o comentarios (opcionales)','Special luggage or notes (optional)')));move(additional,'qNotes');contacts.append(additional);
    if(folio)col2.append(folio);
    if(preview){const p=el('details','bestur-home-more');p.append(el('summary','',t('Ver solicitud completa','View full request')),preview);col2.append(p);}
    if(actions){const wa=by(cfg.send);wa.textContent=t('Solicitar por WhatsApp','Request via WhatsApp');col2.append(actions);}
    if(note)col2.append(note);
    recommendation=col3;heading(col3,t('Aprovecha tu estancia','Make the most of your stay'),t('Agrega experiencias a la misma solicitud. No se cobran ni se reservan automáticamente.','Add experiences to the same request. No automatic charges or bookings.'));
    legSummary=el('p','bestur-home-duration');col3.append(legSummary);
    tourCards=el('div','bestur-home-cards');
    for(const c of cards){const card=el('article','bestur-home-card');card.dataset.key=c.key;const img=el('img');img.src=c.image;img.alt='';img.loading='lazy';img.width=420;img.height=230;
      const content=el('div','bestur-home-card-content');content.append(el('strong','',c.name),el('p','',c.desc));
      const link=el('a','bestur-home-link',t('Ver experiencia','View experience'));link.href=c.url;link.target='_blank';link.rel='noopener';
      const choose=el('button','bestur-home-add',t('+ Agregar a mi solicitud','+ Add to my request'));choose.type='button';choose.setAttribute('aria-pressed','false');
      choose.addEventListener('click',()=>{if(selected.has(c.key))selected.delete(c.key);else selected.add(c.key);refreshCards();repaint();});
      content.append(link,choose);card.append(img,content);tourCards.append(card);
    }
    col3.append(tourCards);
    const sendShortcut=el('button','btn bestur-home-primary',t('Revisar y enviar mi solicitud','Review and send my request'));sendShortcut.type='button';sendShortcut.addEventListener('click',()=>by(cfg.send)?.scrollIntoView({behavior:'smooth',block:'center'}));col3.append(sendShortcut);
    // Keep original address fields and dynamic block in the DOM for existing capture functions.
    const legacy=el('div','bestur-home-legacy');legacy.hidden=true;
    for(const id of [cfg.pick,cfg.drop]){const input=by(id);if(input)legacy.append(input);}
    if(originalAirport)legacy.append(originalAirport);
    if(zoneWrap&&!legacy.contains(zoneWrap))legacy.append(zoneWrap);
    // The old containers now contain no required UI; retain the old field IDs above.
    form.replaceChildren(col1,col2,col3,legacy);
    if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>document.body.classList.toggle('bestur-quote-visible',entries.some(entry=>entry.isIntersecting)),{rootMargin:'-80px 0px -40px 0px'});observer.observe(form);}
    form.addEventListener('input',event=>{if(event.target.id?.startsWith('bestur'))repaint();});
    form.addEventListener('change',event=>{if(event.target.id?.startsWith('bestur'))repaint();});
    quoteButton.addEventListener('click',()=>{
      if(!v(cfg.service)){by(cfg.service).focus();return;}
      if(isAirport()&&!v(cfg.airport)){by(cfg.airport).focus();return;}
      if(isAirport()&&!directionReady()){by(cfg.direction).focus();return;}
      if(!v(cfg.date)){by(cfg.date).focus();return;}
      if(!Number.isInteger(Number(v(cfg.pax)))||Number(v(cfg.pax))<1){by(cfg.pax).focus();return;}
      if(active()&&!v('besturRtDate')){by('besturRtDate').focus();return;}
      repaint();col2.scrollIntoView({behavior:'smooth',block:'start'});
    });
    refreshCards();
  }
  function refreshCards(){
    if(!tourCards)return;
    for(const card of tourCards.children){const b=card.querySelector('button');const chosen=selected.has(card.dataset.key);b.setAttribute('aria-pressed',String(chosen));b.textContent=chosen?t('✓ Agregada · quitar','✓ Added · remove'):t('+ Agregar a mi solicitud','+ Add to my request');card.classList.toggle('selected',chosen);}
  }
  function sync(){
    if(!form)return;
    const airport=isAirport(),ready=directionReady(),arr=isArrival(),code=v(cfg.airport),date=v(cfg.date);
    airportBasic.hidden=!airport;airportDetails.hidden=!ready;firstHeading.hidden=!ready;returnBasic.hidden=!active();returnDetails.hidden=!active();
    if(ready){
      firstHeading.textContent=arr?t('1. Llegada · aeropuerto → San Miguel','1. Arrival · airport → San Miguel'):t('1. Salida · San Miguel → aeropuerto','1. Departure · San Miguel → airport');
      secondHeading.textContent=arr?t('2. Regreso · San Miguel → aeropuerto','2. Return · San Miguel → airport'):t('2. Regreso · aeropuerto → San Miguel','2. Return · airport → San Miguel');
    }
    pendingInput('besturAddressPending',['besturLocalPoint']);
    pendingInput('besturFlightPending',[cfg.flight,cfg.time]);
    pendingInput('besturRtAddressPending',['besturRtAddress']);
    pendingInput('besturRtFlightPending',['besturRtFlight','besturRtTime']);
    if(!v('besturRtAddress'))by('besturRtAddress').placeholder=resolvedAddress(false)||t('Mismo que el primer traslado','Same as first transfer');
    firstPickup.wrap.hidden=!ready||arr;pickupHint1.hidden=!ready||arr;
    secondPickup.wrap.hidden=!active()||!arr;pickupHint2.hidden=!active()||!arr;
    pickupHint1.textContent=pickupDescription(false);pickupHint2.textContent=pickupDescription(true);
    const tip=by('airportTip');if(tip)tip.hidden=!ready||!arr;
    const zone=by('besturAirportZone');if(zone)zone.value=by('besturOutsideCity')?.checked?'other':'city';
    const a=by(cfg.pick),b=by(cfg.drop),local=resolvedAddress(false),airportName=airports[code]||'';
    if(a&&b){a.value=ready?(arr?airportName:local):'';b.value=ready?(arr?local:airportName):'';}
    const d=by('besturRtDate');d.min=date||by(cfg.date).min;d.removeAttribute('max');
    blankable(t('Fecha del servicio *','Service date *'),cfg.date);
    if(ready)blankable(arr?t('Fecha de llegada *','Arrival date *'):t('Fecha de salida *','Departure date *'),cfg.date);
    recommendation.hidden=!airport;
    form.classList.toggle('no-experiences',!airport);form.classList.toggle('has-roundtrip',active());
    const d2=v('besturRtDate');
    const nights=date&&d2&&active()? Math.max(0,Math.round((Date.parse(d2)-Date.parse(date))/86400000)):0;
    legSummary.textContent=nights>0?t('Tienes '+nights+' '+(nights===1?'noche':'noches')+' para descubrir la región.','You have '+nights+' '+(nights===1?'night':'nights')+' to explore the region.'):t('Descubre más opciones para tu viaje.','Explore more options for your trip.');
    for(const card of tourCards.children){card.hidden=card.dataset.key==='dolores'&&nights<3&&!selected.has('dolores');}
    if(nights<2&&!selected.has('vinedos'))tourCards.querySelector('[data-key="vinedos"]').hidden=false;
    refreshCards();
  }
  function prices(){
    const code=v(cfg.airport),date=v(cfg.date),pax=v(cfg.pax),zone=v('besturAirportZone'),secondCode=v('besturRtAirport')||code,secondDate=v('besturRtDate'),secondPax=v('besturRtPax')||pax,secondZone=v('besturRtZone')||zone;
    const orderValid=Boolean(date&&secondDate&&secondDate>=date);
    const one=readyPrice(code,date,pax,zone),two=active()&&orderValid?readyPrice(secondCode,secondDate,secondPax,secondZone):0;
    return {one,two,code,date,pax,zone,secondCode,secondDate,secondPax,secondZone,cash:one&&two?rounded(one)+rounded(two):0,card:one&&two?rounded(one*1.16)+rounded(two*1.16):0};
  }
  function readyPrice(code,date,pax,zone){return code&&date&&Number(pax)>0&&zone==='city'?Number(cfg.price(code,date,pax,zone))||0:0;}
  function scope(){
    const p=prices();totalBox.hidden=!active();resultHeader.hidden=true;
    resultHeader.textContent=t('Las tarifas de arriba corresponden al primer tramo.','Rates above are for the first leg.');
    if(!active())return;
    totalBox.replaceChildren(el('strong','',t('Viaje redondo · desglose','Round trip · breakdown')));
    const line=(label,value)=>el('p','bestur-home-rate-line',label+': '+value);
    totalBox.append(line(t('Primer tramo (efectivo / tarjeta)','First leg (cash / card)'),p.one?formatMoney(p.one)+' / '+formatMoney(p.one*1.16):t('Cotizar','Request quote')),line(t('Segundo tramo (efectivo / tarjeta)','Second leg (cash / card)'),p.two?formatMoney(p.two)+' / '+formatMoney(p.two*1.16):t('Cotizar','Request quote')));
    totalBox.append(el('strong','bestur-home-rate-total',p.cash?t('Total efectivo: ','Cash total: ')+formatMoney(p.cash):t('Total por confirmar','Total to be confirmed')));
    if(p.card)totalBox.append(el('strong','bestur-home-rate-total',t('Total tarjeta: ','Card total: ')+formatMoney(p.card)));
    totalBox.append(el('small','',t('Tarifa estimada por fecha y ruta; sin incluir experiencias.','Estimated rates by date and route; experiences not included.')));
  }
  function prepare(config,render){if(!cfg)install(config,render);sync();}
  function selectedNames(){return isAirport()?cards.filter(c=>selected.has(c.key)).map(c=>c.name):[];}
  function append(original){
    if(!cfg)return original;scope();
    const blocks=[];
    if(directionReady()&&!isArrival())blocks.push(pickupDescription(false));
    if(active()){
      const p=prices(),s=isArrival(),route=s?'San Miguel de Allende → '+(airports[p.secondCode]||pending):(airports[p.secondCode]||pending)+' → San Miguel de Allende',address=resolvedAddress(true)||pending;
      const selectedVehicle=cfg.vehicle(p.secondPax);
      blocks.push([t('SEGUNDO TRAMO (misma solicitud)','SECOND LEG (same request)'),route,t('Fecha: ','Date: ')+(p.secondDate||pending),t('Número de vuelo: ','Flight number: ')+(v('besturRtFlight')||pending),t('Hora oficial: ','Official time: ')+(v('besturRtTime')||pending),t('Alojamiento: ','Accommodation: ')+address,...(s?[pickupDescription(true)]:[]),t('Tipo de ubicación: ','Location type: ')+(p.secondZone==='city'?t('San Miguel ciudad','San Miguel city'):p.secondZone==='venue'?t('Hacienda / viñedo','Hacienda / winery'):t('Otro punto','Other location')),t('Pasajeros: ','Passengers: ')+p.secondPax,t('Unidad sugerida: ','Suggested vehicle: ')+selectedVehicle,t('Tarifa segundo tramo (efectivo / tarjeta): ','Second leg rate (cash / card): ')+(p.two?formatMoney(p.two)+' / '+formatMoney(p.two*1.16):t('Cotización directa','Direct quote')),t('Total redondo (efectivo / tarjeta): ','Round trip total (cash / card): ')+(p.cash?formatMoney(p.cash)+' / '+formatMoney(p.card):t('Por confirmar','To be confirmed'))].join('\n'));
    }
    const names=selectedNames();if(names.length)blocks.push(t('Experiencias solicitadas (cotizar por separado): ','Experiences requested (quote separately): ')+names.join(', '));
    if(!blocks.length)return original;
    const i=original.lastIndexOf('\n');return original.slice(0,i)+'\n\n'+blocks.join('\n\n')+original.slice(i);
  }
  function validate(){
    const fail=(id,a,b)=>{alert(t(a,b));by(id)?.focus();return false;};
    if(!cfg)return true;
    if(by(cfg.date).min&&v(cfg.date)<by(cfg.date).min)return fail(cfg.date,'Elige una fecha válida.','Choose a valid date.');
    if(isAirport()&&(!v(cfg.airport)||!directionReady()))return fail(!v(cfg.airport)?cfg.airport:cfg.direction,'Selecciona aeropuerto y dirección.','Select airport and direction.');
    const n=Number(v(cfg.pax));if(!Number.isInteger(n)||n<1)return fail(cfg.pax,'Indica una cantidad válida de pasajeros.','Enter a valid passenger count.');
    if(!active())return true;
    const first=v(cfg.date),second=v('besturRtDate');if(!second)return fail('besturRtDate','Completa la fecha del segundo traslado.','Enter the second transfer date.');
    const time1=v(cfg.time),time2=v('besturRtTime');
    if(second<first)return fail('besturRtDate','El segundo traslado no puede ser anterior al primero.','The second transfer cannot be earlier than the first.');
    if(by('besturRtDate').min&&second<by('besturRtDate').min)return fail('besturRtDate','Elige una fecha válida.','Choose a valid date.');
    if(second===first&&time1&&time2&&time2<=time1)return fail('besturRtTime','El segundo vuelo debe ser posterior al primero.','The second flight must be later than the first.');
    const p=v('besturRtPax');if(p&&(!Number.isInteger(Number(p))||Number(p)<1))return fail('besturRtPax','Indica pasajeros válidos.','Enter a valid passenger count.');
    return true;
  }
  function segment(){return [active()?t('Ida y regreso','Round trip')+' '+(v('besturRtDate')||pending):'',selectedNames().length?t('Experiencias: ','Experiences: ')+selectedNames().join(', '):''].filter(Boolean).join(' · ');}
  function rateText(first){if(!active())return first;const p=prices();return p.cash?formatMoney(p.cash)+' | '+formatMoney(p.card):t('Redondo por confirmar','Round trip to be confirmed')+' · '+first;}
  window.besturRoundTrip={prepare,append,validate,segment,rateText,offers(){}};
  // Keep the existing prefilled experience links working.
  document.addEventListener('DOMContentLoaded',()=>{
    const key=new URLSearchParams(location.search).get('experiencia');
    const names=en?{guanajuato:'Guanajuato',dolores:'Dolores Hidalgo + Atotonilco',bernal:'Bernal + wineries'}:{guanajuato:'Guanajuato',dolores:'Atotonilco y Dolores Hidalgo',bernal:'Bernal Viñedos'};
    if(key!=='vinedos'&&!names[key])return;
    const sel=by(en?'qTour':'qTourName'),service=by('qService');if(!sel||!service)return;
    service.value=key==='vinedos'?t('Tour a viñedos','Winery transportation'):t('Tour privado','Private tour');sel.value=key==='vinedos'?'':names[key];service.dispatchEvent(new Event('change',{bubbles:true}));
  },{once:true});
})();
