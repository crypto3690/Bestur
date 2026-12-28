(function () {
  'use strict';
  const by = id => document.getElementById(id);
  const value = id => (by(id)?.value || '').trim();
  const en = document.documentElement.lang.toLowerCase().startsWith('en');
  const t = (es, english) => en ? english : es;
  const cards = [
    ['guanajuato','Guanajuato','Guanajuato','Callejones, miradores e historia.','Alleys, viewpoints and history.','guanajuato'],
    ['dolores','Dolores Hidalgo y Atotonilco','Dolores Hidalgo & Atotonilco','Historia y patrimonio del Bajío.','History and heritage in the Bajío.','atotonilco'],
    ['bernal','Bernal y viñedos','Bernal & wineries','Paisajes y paradas en la región del vino.','Scenery and stops in the wine region.','vinedos']
  ];
  let cfg, repaint, box, extra, checkbox, explore;
  const fields = {};
  const flightDate = key => value(key);
  function drawField(parent, key, text, type, hint, optional) {
    const label = document.createElement('label');
    label.className = 'bestur-rt-label';
    const caption = document.createElement('span');
    caption.textContent = text + (optional ? '' : ' *');
    const input = document.createElement('input');
    input.type = type; input.id = 'besturRt' + key;
    if (hint) input.placeholder = hint;
    if (type === 'number') input.min = '1';
    label.append(caption,input); parent.append(label);
    fields[key] = input;
  }
  const state = () => {
    const dir = value(cfg.direction);
    const airport = cfg.fixed || value(cfg.airport);
    const airportOnly = !cfg.service || cfg.allowed.includes(value(cfg.service));
    const isArrival = /^(arrival|llegada)/i.test(dir);
    const isDeparture = /^(departure|salida|traslado a aeropuerto)/i.test(dir);
    return {airport,ready:airportOnly && Boolean(airport) && (isArrival || isDeparture),isArrival};
  };
  const localPoint = s => value(s.isArrival ? cfg.drop : cfg.pick);
  const active = () => Boolean(cfg && checkbox.checked && state().ready);
  function init(config, render) {
    cfg = config; repaint = render;
    const anchor = by(cfg.preview);
    if (!anchor) return;
    const field = anchor.parentElement;
    box = document.createElement('div');
    box.className = 'bestur-rt';
    box.hidden = true;
    const toggle = document.createElement('label');
    toggle.className = 'bestur-rt-toggle';
    checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.id='besturRtToggle';
    const caption = document.createElement('span');
    caption.id = 'besturRtCaption';
    toggle.append(checkbox,caption); box.append(toggle);
    extra = document.createElement('div');
    extra.className = 'bestur-rt-extra'; extra.hidden = true;
    drawField(extra,'Date',t('Fecha del segundo vuelo','Second flight date'),'date','',false);
    drawField(extra,'Time',t('Hora oficial del segundo vuelo','Official time of second flight'),'time','',false);
    drawField(extra,'Flight',t('Número de vuelo','Flight number'),'text','UA 123',false);
    drawField(extra,'Address',t('Otro hotel o dirección (opcional)','Different hotel or address (optional)'),'text','',true);
    drawField(extra,'Pax',t('Pasajeros, si cambia la cantidad','Passengers, if the group size changes'),'number','',true);
    const note = document.createElement('p'); note.className='bestur-rt-note';
    note.textContent=t('La tarifa mostrada corresponde al primer tramo. BESTUR confirmará el total de ambos.','The displayed rate is for the first leg. BESTUR will quote the total for both.');
    extra.append(note); box.append(extra); field.before(box);
    box.addEventListener('input',repaint);
    box.addEventListener('change',repaint);
    explore = document.createElement('aside');
    explore.className='bestur-rt-explore'; explore.hidden=true;
    const title=document.createElement('h3');
    title.textContent=t('Mientras estás en San Miguel','While you’re in San Miguel');
    const prompt=document.createElement('p');
    prompt.textContent=t('Termina de enviar tu solicitud en WhatsApp o correo. Después, descubre qué más puedes conocer en tu viaje.','Finish sending your request in WhatsApp or email. Then explore more of the region.');
    const list=document.createElement('div'); list.className='bestur-rt-cards';
    for(const [key,es,name,detail,english,image] of cards) {
      const a=document.createElement('a');
      a.href=(en?'/en/':'/')+'?experiencia='+key+(en?'#quote':'#reservar');
      const img=document.createElement('img'); img.src='/assets/experiencias/'+image+'.webp';
      img.alt=''; img.width=420; img.height=230; img.loading='lazy'; img.decoding='async';
      const caption=document.createElement('strong'); caption.textContent=t(es,name);
      const copy=document.createElement('small'); copy.textContent=t(detail,english);
      const action=document.createElement('span'); action.textContent=t('Cotizar experiencia','Request a tour quote');
      a.append(img,caption,copy,action); list.append(a);
    }
    explore.append(title,prompt,list);
    by(cfg.send).closest('.form-actions,.quote-actions')?.after(explore);
  }
  function sync() {
    const s=state();
    box.hidden=!s.ready; extra.hidden=!active();
    by('besturRtCaption').textContent=s.isArrival?t('Agregar el regreso al aeropuerto','Add the return to the airport'):t('Agregar también la llegada','Add the airport arrival too');
    const date=flightDate(cfg.date);
    if(s.isArrival){ fields.Date.min=date; fields.Date.removeAttribute('max'); }
    else { fields.Date.max=date; fields.Date.removeAttribute('min'); }
    fields.Address.placeholder=localPoint(s) ? t('Usar el mismo lugar','Use the same location') : t('Nombre y dirección del lugar','Name and address of the location');
    fields.Pax.placeholder=value(cfg.pax) || t('Igual que el primer tramo','Same as the first leg');
    return s;
  }
  function legText() {
    if (!active()) return '';
    const s=state();
    const route=s.isArrival?'San Miguel de Allende → '+s.airport:s.airport+' → San Miguel de Allende';
    const address=fields.Address.value.trim() || localPoint(s);
    const fallback=t('Por definir','To be determined');
    return [
      t('SEGUNDO TRAMO (misma solicitud)','SECOND LEG (same request)'),
      route,
      t('Fecha del vuelo: ','Flight date: ')+(fields.Date.value || fallback),
      t('Hora oficial del vuelo: ','Official flight time: ')+(fields.Time.value || fallback),
      t('Número de vuelo: ','Flight number: ')+(fields.Flight.value.trim() || fallback),
      (s.isArrival?t('Recogida en San Miguel: ','Pickup in San Miguel: '):t('Destino en San Miguel: ','Drop-off in San Miguel: '))+(address || fallback),
      t('Pasajeros: ','Passengers: ')+(fields.Pax.value || value(cfg.pax) || fallback),
      t('Tarifa segundo tramo y total: BESTUR por confirmar.','Second leg and total: BESTUR to confirm.')
    ].join('\n');
  }
  function append(original,config,render){
    if(!cfg) init(config,render);
    if(!box) return original;
    sync();
    const leg=legText();
    if(!leg) return original;
    const boundary=original.lastIndexOf('\n');
    return boundary < 0 ? original+'\n\n'+leg : original.slice(0,boundary)+'\n\n'+leg+'\n'+original.slice(boundary);
  }
  function validate() {
    if(!active()) return true;
    const s=state();
    const firstDate=value(cfg.date), firstTime=value(cfg.time);
    const fail=(el,es,english)=>{alert(t(es,english));el.focus();return false;};
    if(!firstDate || !firstTime) return fail(by(firstDate?cfg.time:cfg.date),'Completa la fecha y hora del primer vuelo.','Complete the first flight date and time.');
    if(!value(cfg.flight)) return fail(by(cfg.flight),'Indica el número del primer vuelo.','Enter the first flight number.');
    if(!localPoint(s)) return fail(by(s.isArrival?cfg.drop:cfg.pick),'Indica el punto del primer traslado en San Miguel.','Enter the location for the first transfer in San Miguel.');
    if(!fields.Date.value || !fields.Time.value || !fields.Flight.value.trim()){
      return fail([fields.Date,fields.Time,fields.Flight].find(x=>!x.value.trim()),'Completa la fecha, hora y número del segundo vuelo.','Complete the second flight date, time and number.');
    }
    const first=firstDate+'T'+firstTime, second=fields.Date.value+'T'+fields.Time.value;
    if(s.isArrival ? second<=first : second>=first) return fail(fields.Date,'La llegada debe ser anterior al regreso.','The arrival must be before the return flight.');
    if(!fields.Address.value.trim() && !localPoint(s)) return fail(fields.Address,'Indica el punto del segundo traslado en San Miguel.','Enter the location for the second transfer in San Miguel.');
    if(fields.Pax.value && (!fields.Pax.validity.valid || !Number.isInteger(Number(fields.Pax.value)))) return fail(fields.Pax,'Indica una cantidad entera de pasajeros mayor a cero.','Enter a whole passenger count greater than zero.');
    return true;
  }
  function prefill() {
    const key=new URLSearchParams(location.search).get('experiencia');
    if(key!=='vinedos' && !cards.some(c=>c[0]===key)) return;
    const sel=by(en?'qTour':'qTourName'), service=by('qService');
    if(!sel||!service)return;
    const names=en?{guanajuato:'Guanajuato',dolores:'Dolores Hidalgo + Atotonilco',bernal:'Bernal + wineries'}:{guanajuato:'Guanajuato',dolores:'Atotonilco y Dolores Hidalgo',bernal:'Bernal Viñedos'};
    service.value=key==='vinedos'?t('Tour a viñedos','Winery transportation'):t('Tour privado','Private tour');
    sel.value=key==='vinedos'?'':names[key];
    service.dispatchEvent(new Event('change',{bubbles:true}));
  }
  document.addEventListener('DOMContentLoaded',prefill,{once:true});
  window.besturRoundTrip={
    append, validate,
    offers(){if(explore&&cfg&&state().ready)explore.hidden=false;},
    segment(){return active()?t('Ida y regreso','Round trip'):'';}
  };
})();
