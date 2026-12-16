(() => {
  const planner = document.createElement('dialog');
  planner.className = 'plan';
  planner.setAttribute('aria-labelledby', 'plan-heading');
  document.body.append(planner);
  const find = selector => planner.querySelector(selector);
  const narrow = matchMedia('(max-width: 680px)');
  const limit = 10;
  let fr, locale, today, month, cursor, arrival, departure;
  let adults = 2, children = 0;
  const t = (en, french) => fr ? french : en;

  // Count whole calendar days, even across daylight saving changes in France.
  const dayMs = 86400000;
  const date = day => new Date(day * dayMs);
  const iso = day => date(day).toISOString().slice(0, 10);
  const monthOf = day => date(day).getUTCFullYear() * 12 + date(day).getUTCMonth();
  const firstDay = m => Date.UTC(Math.floor(m / 12), m % 12, 1) / dayMs;
  const weekday = day => (date(day).getUTCDay() + 6) % 7;
  const format = (day, options) => date(day).toLocaleDateString(locale, { timeZone: 'UTC', ...options });
  const compact = day => format(day, { day: 'numeric', month: 'short', year: 'numeric' });
  const monthCount = () => narrow.matches ? 1 : 2;
  function localDay() {
    const paris = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());
    return Date.parse(paris + 'T00:00:00Z') / dayMs;
  }

  function arrow(path) {
    return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
  }

  function stepper(key, label, ages, less, more) {
    return '<div class="plan-stepper"><div>' + label + '<small>' + ages + '</small></div>' +
      '<button aria-label="' + less + '" data-change="' + key + '" data-step="-1">−</button>' +
      '<output aria-label="' + label + '" id="plan-' + key + '"></output>' +
      '<button aria-label="' + more + '" data-change="' + key + '" data-step="1">+</button></div>';
  }

  function layout() {
    planner.innerHTML =
      '<div class="plan-top"><h2 id="plan-heading">' + t('Plan your stay', 'Votre séjour') + '</h2>' +
      '<button class="plan-close" autofocus aria-label="' + t('Close', 'Fermer') + '">' + arrow('M6 6l12 12M18 6L6 18') + '</button></div>' +
      '<div class="plan-dates" aria-live="polite">' +
      '<div><small>' + t('Check-in', 'Arrivée') + '</small><span id="plan-in"></span></div>' +
      arrow('M4 12h16M14 6l6 6-6 6') +
      '<div><small>' + t('Check-out', 'Départ') + '</small><span id="plan-out"></span></div>' +
      '<div class="plan-total"><span id="plan-nights"></span><button class="plan-clear">' + t('Clear', 'Effacer') + '</button></div></div>' +
      '<div class="plan-calendar">' +
      '<button class="plan-back" aria-label="' + t('Previous month', 'Mois précédent') + '">' + arrow('M15 5l-7 7 7 7') + '</button>' +
      '<div class="plan-months"></div>' +
      '<button class="plan-forward" aria-label="' + t('Next month', 'Mois suivant') + '">' + arrow('M9 5l7 7-7 7') + '</button></div>' +
      '<div class="plan-party">' +
      stepper('adults', t('Adults', 'Adultes'), t('13 and over', '13 ans et plus'), t('Remove adult', 'Retirer un adulte'), t('Add adult', 'Ajouter un adulte')) +
      stepper('children', t('Children', 'Enfants'), t('Ages 2–12', 'De 2 à 12 ans'), t('Remove child', 'Retirer un enfant'), t('Add child', 'Ajouter un enfant')) + '</div>' +
      '<div class="plan-bottom"><p>' + t('Up to 10 guests. Check availability and prices on Airbnb.', '10 personnes maximum. Tarifs et disponibilités sur Airbnb.') + '</p>' +
      '<a class="pill plan-next" target="_blank" rel="noopener noreferrer"><span></span>' + arrow('M5 19L19 5M6 5h13v13') + '</a></div>';
  }

  function calendarMonth(m) {
    const first = firstDay(m);
    let markup = '<div><div class="plan-month" aria-live="polite">' +
      format(first, { month: 'long', year: 'numeric' }) + '</div><div class="plan-grid">';
    for (let i = 0; i < 7; i++) {
      markup += '<span aria-hidden="true">' + format(first - weekday(first) + i, { weekday: 'short' }) + '</span>';
    }
    for (let day = first; day < firstDay(m + 1); day++) {
      const edge = day === arrival || day === departure;
      const between = day > arrival && day < departure;
      const cls = edge ? 'plan-edge' : between ? 'plan-range' : '';
      const label = format(day, { dateStyle: 'full' });
      markup += '<button data-day="' + day + '" aria-label="' + label + '" aria-pressed="' + (edge || between) +
        '" class="' + cls + '" tabindex="' + (day === cursor ? 0 : -1) + '"' +
        (day === first ? ' style="grid-column-start:' + (weekday(day) + 1) + '"' : '') +
        (day < today ? ' disabled' : '') + (day === today ? ' aria-current="date"' : '') +
        '>' + date(day).getUTCDate() + '</button>';
    }
    return markup + '</div></div>';
  }

  function calendar(focus = false) {
    find('.plan-back').disabled = month === monthOf(today);
    find('.plan-months').innerHTML = calendarMonth(month) + (narrow.matches ? '' : calendarMonth(month + 1));
    if (focus) find('[data-day="' + cursor + '"]').focus({ preventScroll: true });
  }

  function update() {
    const nights = departure - arrival;
    const incomplete = arrival != null && departure == null;
    find('#plan-in').textContent = arrival == null ? t('Select date', 'Choisir') : compact(arrival);
    find('#plan-out').textContent = departure == null ? t('Select date', 'Choisir') : compact(departure);
    find('#plan-nights').textContent = nights > 0 ? nights + t(' night', ' nuit') + (nights > 1 ? 's' : '') : '';
    find('.plan-clear').disabled = arrival == null;
    find('#plan-adults').value = adults;
    find('#plan-children').value = children;
    planner.querySelectorAll('[data-change]').forEach(button => {
      button.disabled = button.dataset.step === '1' ? adults + children >= limit :
        button.dataset.change === 'adults' ? adults <= 1 : children <= 0;
    });
    const next = find('.plan-next');
    next.setAttribute('aria-disabled', String(incomplete));
    next.querySelector('span').textContent = incomplete ? t('Select check-out', 'Choisir la date de départ') :
      t('Continue to Airbnb', 'Continuer sur Airbnb');
    if (incomplete) {
      next.removeAttribute('href');
      return;
    }
    const url = new URL('https://www.airbnb.com/rooms/1277621739729972893');
    if (departure != null) {
      url.searchParams.set('check_in', iso(arrival));
      url.searchParams.set('check_out', iso(departure));
    }
    url.searchParams.set('adults', adults);
    url.searchParams.set('children', children);
    next.href = url.href;
  }

  function show() {
    fr = document.documentElement.lang === 'fr';
    locale = fr ? 'fr-FR' : 'en-GB';
    today = localDay();
    if (arrival < today) arrival = departure = undefined;
    cursor = arrival ?? today;
    month = monthOf(cursor);
    layout();
    calendar();
    update();
    planner.showModal();
    planner.scrollTop = 0;
  }

  document.querySelectorAll('[data-plan]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show();
    });
  });

  planner.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (event.target === planner) {
      const rect = planner.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) planner.close();
    }
    if (!button) return;
    if (button.matches('.plan-close')) return planner.close();
    const { day, change, step } = button.dataset;
    if (day) {
      cursor = Number(day);
      if (arrival == null || departure != null || cursor <= arrival) {
        arrival = cursor;
        departure = undefined;
      } else {
        departure = cursor;
      }
      calendar(true);
    } else if (button.matches('.plan-clear')) {
      arrival = departure = undefined;
      calendar(true);
    } else if (change) {
      if (change === 'adults') adults += Number(step);
      else children += Number(step);
    } else {
      month += button.matches('.plan-back') ? -1 : 1;
      cursor = Math.max(today, firstDay(month));
      calendar();
    }
    update();
  });

  // The calendar is a single tab stop. Arrows move by day/week and Page keys by month.
  planner.addEventListener('keydown', event => {
    if (!event.target.matches('[data-day]')) return;
    const day = Number(event.target.dataset.day);
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday(day), End: 6 - weekday(day) };
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      const target = monthOf(day) + (event.key === 'PageUp' ? -1 : 1);
      cursor = Math.min(firstDay(target + 1) - 1, firstDay(target) + date(day).getUTCDate() - 1);
    } else if (Object.hasOwn(offsets, event.key)) {
      cursor = day + offsets[event.key];
    } else return;
    event.preventDefault();
    cursor = Math.max(today, cursor);
    if (monthOf(cursor) < month) month = monthOf(cursor);
    if (monthOf(cursor) >= month + monthCount()) month = monthOf(cursor) - monthCount() + 1;
    calendar(true);
  });
  narrow.addEventListener('change', () => {
    if (!planner.open) return;
    if (narrow.matches) month = monthOf(cursor);
    calendar(document.activeElement?.matches('[data-day]'));
  });
})();
