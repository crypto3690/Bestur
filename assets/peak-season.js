/* BESTUR · Recargo por fechas de alta demanda (hora de San Miguel de Allende). */
(() => {
  'use strict';
  const start = '2026-12-25';
  const end = '2027-01-06';
  const amount = 500;
  const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
  const localToday = () => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts();
    const val = type => parts.find(p => p.type === type).value;
    return [val('year'), val('month'), val('day')].join('-');
  };
  const effectiveDate = date => isDate(date) ? String(date) : localToday();
  const surcharge = date => {
    const day = effectiveDate(date);
    return day >= start && day <= end ? amount : 0;
  };
  const add = (price,date) => Number(price) > 0 ? Number(price) + surcharge(date) : price;
  const adjust = (rate,date) => {
    if (!rate) return rate;
    const key = Object.prototype.hasOwnProperty.call(rate,'cash') ? 'cash' : 'price';
    return {...rate, [key]: add(rate[key],date)};
  };
  window.besturPeakSeason = Object.freeze({start,end,amount,localToday,surcharge,add,adjust});

  /* Keep published price cards synchronized with the chosen service date.
     In the absence of a date they reflect today's local rate. */
  document.addEventListener('DOMContentLoaded', () => {
    const en = document.documentElement.lang.toLowerCase().startsWith('en');
    const locale = en ? 'en-US' : 'es-MX';
    const round = n => Math.round((Number(n)+Number.EPSILON)*100)/100;
    const f = n => {
      n = round(n);
      return '$' + n.toLocaleString(locale, {
        minimumFractionDigits:Number.isInteger(n)?0:2, maximumFractionDigits:2
      }) + ' MXN';
    };
    const usd = n => 'US$' + Math.round(n / 17).toLocaleString('en-US');
    const parse = el => {
      const m = (el?.textContent || '').trim().match(/^\$([\d,]+(?:\.\d{1,2})?)\s*MXN(?:\s*·\s*US\$[\d,]+)?$/);
      return m ? Number(m[1].replace(/,/g,'')) : null;
    };
    const format = (n, withUsd) => f(n) + (withUsd ? ' · ' + usd(n) : '');
    const hasUsd = el => (el?.textContent || '').includes('US$');
    const fixed = [];
    // Each card's cash rate is captured once; the card / USD amount is derived
    // from the same adjusted cash rate. Repainting never adds twice.
    for (const card of document.querySelectorAll('.price-card')) {
      const fields = [...card.querySelectorAll('.price-line strong')];
      if (fields.length === 2) {
        const base = parse(fields[0]), cardBase = parse(fields[1]);
        const cashUsd = hasUsd(fields[0]), cardUsd = hasUsd(fields[1]);
        if (base !== null && cardBase !== null) fixed.push(extra => {
          fields[0].textContent = format(base + extra,cashUsd);
          fields[1].textContent = format(extra || cardUsd ? round((base + extra)*1.16) : cardBase,cardUsd);
        });
      } else {
        const el = card.querySelector('strong.cash');
        const base = parse(el), showUsd = hasUsd(el);
        const tax = card.querySelector('.tax');
        const taxTemplate = tax?.textContent || '';
        const taxMatch = taxTemplate.match(/\$[\d,]+(?:\.\d{1,2})?\s*MXN(?:\s*·\s*US\$[\d,]+)?/);
        if (base !== null) fixed.push(extra => {
          const cash = base + extra;
          el.textContent = format(cash,showUsd);
          if(taxMatch) tax.textContent = taxTemplate.replace(taxMatch[0],format(round(cash*1.16),taxMatch[0].includes('US$')));
        });
      }
    }
    for (const el of document.querySelectorAll('.route-price > strong, .mode-price strong, .price-table tbody tr td:nth-child(3) strong')) {
      const base = parse(el), showUsd = hasUsd(el);
      if (base !== null) fixed.push(extra => {el.textContent = format(base + extra,showUsd);});
    }
    for (const el of document.querySelectorAll('.fact-pill')) {
      const m = el.textContent.trim().match(/^(Desde |From )(\$[\d,]+(?:\.\d{1,2})?\s*MXN(?:\s*·\s*US\$[\d,]+)?)$/i);
      if (m) {
        const base = Number(m[2].match(/\$([\d,.]+)/)[1].replace(/,/g,''));
        const showUsd = m[2].includes('US$');
        fixed.push(extra => { el.textContent=m[1]+format(base+extra,showUsd); });
      }
    }
    // Guanajuato direct service has separately published 2027 prices, including USD.
    const cityRows = [...document.querySelectorAll('section[aria-labelledby="rates"] .table tbody tr')].map(row => {
      const cells = row.querySelectorAll('td');
      if(cells.length!==2) return null;
      const cash = cells[0].querySelector('strong'), card = cells[1].querySelector('strong');
      const cashUsd = cells[0].querySelector('small'), cardUsd = cells[1].querySelector('small');
      const base = parse(cash), cardBase = parse(card);
      if(base===null || cardBase===null || !cashUsd || !cardUsd) return null;
      return {cash,card,cashUsd,cardUsd,base,cardBase};
    }).filter(Boolean);
    const notes = [];
    const normalNote = en
      ? 'High-demand travel dates (December 25–January 6): MXN $500 extra per service. Select your travel date to see the applicable rate.'
      : 'Fechas de alta demanda (25 de diciembre al 6 de enero): $500 MXN adicionales por servicio. Selecciona tu fecha de viaje para consultar la tarifa aplicable.';
    const cityNote = en
      ? 'For travel January 1–6, the high-demand supplement is MXN $500 per trip. For travel before January 1, please request a quote.'
      : 'Del 1 al 6 de enero aplica un suplemento de alta demanda de $500 MXN por trayecto. Para viajes anteriores al 1 de enero, solicita tu cotización.';
    const section = document.querySelector('#tarifas .section-head');
    const routes = document.querySelector('.route-price')?.closest('section');
    const city = document.querySelector('section[aria-labelledby="rates"] h2');
    const forms = document.querySelector('form#besturQuoteForm, form#quoteForm, form#quickAirportForm, form#transfer-form, form');
    // Use the existing rate-selection notice when there is one.
    let note = document.querySelector('.seasonal-note');
    if (!note && (section || routes || city || forms)) {
      note = document.createElement('p');
      note.className = section || routes ? 'copy seasonal-note' : 'small muted seasonal-note';
      if(city) city.insertAdjacentElement('afterend',note);
      else if(section) section.append(note);
      else if(routes) {
        const head = routes.querySelector('.section-head');
        if(head) head.append(note); else routes.prepend(note);
      } else forms.prepend(note);
    }
    if(note) {
      note.textContent = cityRows.length ? cityNote : normalNote;
      note.style.gridColumn = '1/-1';
      notes.push(note);
    }
    const dateFields = [...document.querySelectorAll('#qDate, #quickDate, #date, input[name="date"]')];
    const render = date => {
      const day = effectiveDate(date);
      const extra = surcharge(day);
      for(const fn of fixed) fn(extra);
      const cityDay = day < '2027-01-01' ? '2027-01-01' : day;
      const cityExtra = surcharge(cityDay);
      for (const r of cityRows) {
        const cash = r.base + cityExtra;
        const card = cityExtra ? Math.round(cash*1.16*100)/100 : r.cardBase;
        r.cash.textContent=f(cash);
        r.card.textContent=f(card);
        r.cashUsd.textContent=usd(cash);
        r.cardUsd.textContent=usd(card);
      }
      for(const el of notes) el.hidden = localToday() > end && !extra;
    };
    for (const input of dateFields) for(const event of ['input','change']) {
      input.addEventListener(event, () => render(input.value));
    }
    render(dateFields.find(x=>x.value)?.value);
  });
})();
