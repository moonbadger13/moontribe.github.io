(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const on = (selector, handle) => all(selector).forEach((el, i) => el.addEventListener('click', () => handle(el, i)));
  const press = (buttons, active) => buttons.forEach((el, i) => el.setAttribute('aria-pressed', i === active));
  const count = n => String(n).padStart(2, '0');

  let language = navigator.language.startsWith('fr') ? 'fr' : 'en';
  try { language = localStorage.getItem('papillon-language') || language; } catch {}
  const text = (en, fr) => language === 'fr' ? fr : en;
  const mast = one('.mast');
  function menu(open) {
    mast.classList.toggle('open', open);
    one('.menu').setAttribute('aria-expanded', open);
  }
  on('.menu', () => menu(!mast.classList.contains('open')));
  on('.mast a', () => menu(false));
  document.addEventListener('click', event => { if (!mast.contains(event.target)) menu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mast.classList.contains('open')) {
      menu(false);
      one('.menu').focus();
    }
  });
  const scrollHeader = () => mast.classList.toggle('solid', window.scrollY > 45);
  scrollHeader();
  addEventListener('scroll', scrollHeader, {passive:true});

  function swipe(target, move) {
    let start;
    target.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    target.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) move(dx > 0 ? -1 : 1);
      start = null;
    });
  }

  const stills = all('.stills button');
  const panorama = one('.panorama');
  const captions = [
    ['', ''],
    ['Living room · Renovation design', 'Salon · Projet de rénovation'],
    ['Rear garden · Renovation design', 'Jardin arrière · Projet de rénovation'],
    ['Grand Massif · DimiTalen', 'Grand Massif · DimiTalen']
  ];
  let scene = 0;
  function showScene(index) {
    scene = (index + stills.length) % stills.length;
    press(stills, scene);
    const button = stills[scene];
    one('.scene-controls .number').textContent = count(scene + 1);
    one('.scene-caption').textContent = text(...captions[scene]);
    const src = button.querySelector('img').getAttribute('src');
    if (panorama.lastElementChild.getAttribute('src') === src) return;
    const incoming = button.querySelector('img').cloneNode();
    incoming.alt = button.getAttribute('aria-label');
    incoming.className = 'enter';
    panorama.append(incoming);
    setTimeout(() => {
      while (incoming.isConnected && incoming.previousElementSibling) incoming.previousElementSibling.remove();
    }, 720);
  }
  on('.stills button', (_, i) => showScene(i));
  on('[data-move]', b => showScene(scene + Number(b.dataset.move)));
  swipe(one('.hero'), delta => showScene(scene + delta));

  const bedrooms = [
    ['bedroom-02','Garden double','La chambre côté jardin'],
    ['bedroom-03','Double room','La chambre double'],
    ['bedroom-01','Twin room','La chambre à deux lits'],
    ['bedroom-04','Family room','La chambre familiale']
  ];
  const photos = {
    design: [
      ['living','The sitting room','Le salon'],
      ['front-patio','Shared front patio','Patio commun'],
      ['rear-garden','Rear garden','Jardin arrière'],
      ...bedrooms,
      ['twin','Twin bedroom','Chambre à deux lits'],
      ['family','Family bedroom','Chambre familiale'],
      ['shower','Walk-in shower','Douche à l’italienne'],
      ['hallway','The entrance hall','L’entrée'],
      ['passage','Bedroom corridor','Le couloir des chambres']
    ],
    current: [
      ['listing-04','The sitting room','Le salon'],
      ['listing-02','Kitchen and dining room','La cuisine et la salle à manger'],
      ['listing-03','Garden seating','Le salon de jardin'],
      ['listing-01','The open-plan living space','La pièce à vivre'],
      ['listing-05','The dining table','La table à manger'],
      ...bedrooms
    ]
  };
  const photoPath = (key, file) => key === 'design' ? 'images/autumn/' + file + '.webp' : 'images/airbnb/' + file + '.jpg';
  const viewer = one('#viewer');
  const strip = one('.film');
  let collection = 'design', photo = 0, room = 0;
  function populate(img, key, i) {
    const [file, en, fr] = photos[key][i];
    img.src = photoPath(key, file);
    img.alt = text(en, fr);
    return img.alt;
  }
  function setCollection(key) {
    collection = key;
    const design = key === 'design';
    all('[data-collection]').forEach(b => b.setAttribute('aria-pressed', b.dataset.collection === key));
    one('.count').textContent = '(' + photos[key].length + ')';
    all('[data-photo]').forEach((b, i) => {
      const image = b.querySelector('img');
      b.querySelector('span').textContent = populate(image, key, i);
      image.alt = ''; // The visible caption already names the button.
    });
    one('.legend').textContent = design
      ? text('Renovation visualisations. The shared front patio, hot tub and bar are proposed features.', 'Images de synthèse. Le patio commun, le spa et le bar sont à l’étude.')
      : text('Photographs from the Airbnb listing. See the listing for current amenities.', 'Photos de l’annonce Airbnb. Consultez l’annonce pour connaître les équipements disponibles.');
    strip.replaceChildren();
    if (viewer.open) showPhoto(0);
  }
  function showPhoto(index) {
    const list = photos[collection];
    photo = (index + list.length) % list.length;
    const title = populate(one('#photo'), collection, photo);
    one('#caption').textContent = count(photo + 1) + ' / ' + count(list.length) + '   ·   ' + title;
    if (!strip.childElementCount) {
      list.forEach((_, i) => {
        const button = document.createElement('button');
        const image = document.createElement('img');
        populate(image, collection, i);
        button.append(image);
        button.addEventListener('click', () => showPhoto(i));
        strip.append(button);
      });
    }
    press([...strip.children], photo);
    strip.children[photo].scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
  }
  function openViewer(index) {
    viewer.showModal();
    showPhoto(index);
  }
  on('[data-collection]', b => setCollection(b.dataset.collection));
  on('[data-photo]', (_, i) => openViewer(i));
  on('.gallery-open', () => openViewer(0));
  on('#dismiss', () => viewer.close());
  on('#viewer [data-step]', b => showPhoto(photo + Number(b.dataset.step)));
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') showPhoto(photo + 1);
    if (e.key === 'ArrowLeft') showPhoto(photo - 1);
  });
  swipe(one('.viewer-frame'), delta => showPhoto(photo + delta));

  function chooseRoom(i) {
    room = i;
    press(all('.room-list button'), i);
    populate(one('.room-photo img'), 'design', photos.design.indexOf(bedrooms[i]));
  }
  on('.room-list button', (_, i) => chooseRoom(i));
  on('.room-photo', () => {
    setCollection('design');
    openViewer(photos.design.indexOf(bedrooms[room]));
  });

  const seasons = [
    {
      src:'images/samoens-ski.jpg',
      alt:['Ski slopes above Samoëns','Pistes de ski au-dessus de Samoëns'],
      credit:['Grand Massif · DimiTalen','Grand Massif · DimiTalen'],
      area:'Grand Massif',
      title:['First lift out','Première montée'],
      body:['Take the riverside path to the Grand Massif Express in your walking boots. Hire a heated locker at Samoëns 1600 and your skis and ski boots will be waiting at the top each morning.',
        'En chaussures de marche, longez le Giffre jusqu’au Grand Massif Express. Louez un casier chauffant à Samoëns 1600 pour y retrouver vos skis et vos chaussures de ski chaque matin, à la sortie de la télécabine.'],
      link:['Explore the piste map','Voir le plan des pistes'],
      url:['https://www.grand-massif.com/en/trail-map/','https://www.grand-massif.com/plan-des-pistes/']
    },{
      src:'images/ride.webp',
      alt:['Mountain bikers in an Alpine meadow','Deux vététistes dans les alpages'],
      credit:['Summer in the Alps · Artist’s impression','Les Alpes en été · Illustration'],
      area:'Le Tour des Vallons',
      title:['By bike along the Giffre','À vélo au fil du Giffre'],
      body:['For an easy first morning on the mountain bikes, follow the Giffre out of Samoëns. The 7.4 km loop takes you back through Les Vallons in time for a long lunch in the garden.',
        'Pour une première sortie à VTT en famille, longez le Giffre au départ de Samoëns. La boucle de 7,4 km repasse par les Vallons, juste à temps pour déjeuner au jardin.'],
      link:['See the mountain bike route','Voir le circuit VTT'],
      url:['https://www.samoens.com/en/itineraire/boucle-vtt-le-tour-des-vallons/','https://www.samoens.com/boucle-vtt-tour-des-vallons/']
    },{
      src:'images/valley.webp',
      alt:['Gold foliage beneath the peaks','Les couleurs d’automne au pied des sommets'],
      credit:['Autumn in the Alps · Artist’s impression','Les Alpes en automne · Illustration'],
      area:'La Jaÿsinia',
      title:['A garden above the village','Un jardin au-dessus du village'],
      body:['From Place du Gros Tilleul, take the winding paths up through La Jaÿsinia, the village’s alpine garden. At the top, look back over the rooftops to the changing colours of the Giffre valley.',
        'Depuis la place du Gros Tilleul, suivez les lacets du jardin botanique alpin de la Jaÿsinia. Au sommet, les toits de Samoëns se détachent sur les couleurs d’automne de la vallée du Giffre.'],
      link:['Visit La Jaÿsinia','Découvrir la Jaÿsinia'],
      url:['https://www.samoens.com/en/decouvrir/les-incontournables/jardin-botanique-alpin-de-la-jaysinia/','https://www.samoens.com/decouvrir/les-incontournables/jardin-botanique-alpin-de-la-jaysinia/']
    }
  ];
  let season = 0;
  function guide(index) {
    season = index;
    const info = seasons[index];
    press(all('.seasons button'), index);
    const image = one('.seasons img');
    image.src = info.src;
    image.alt = text(...info.alt);
    one('.seasons figcaption').textContent = text(...info.credit);
    one('.guide .eyebrow').textContent = info.area;
    one('.guide h3').textContent = text(...info.title);
    one('.guide .copy').textContent = text(...info.body);
    one('.guide a span').textContent = text(...info.link);
    one('.guide a').href = text(...info.url);
  }
  on('.seasons button', (_, i) => guide(i));

  const translated = all('[data-fr]').map(el => [el, el.innerHTML]);
  const labels = all('[data-label]').map(el => [el, el.getAttribute('aria-label')]);
  const englishTitle = document.title;
  function translate(lang) {
    language = lang === 'fr' ? 'fr' : 'en';
    document.documentElement.lang = language;
    document.title = text(englishTitle,'Papillon — Appartement en chalet à Samoëns, Haute-Savoie');
    all('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === language));
    translated.forEach(([el, en]) => el.innerHTML = text(en, el.dataset.fr));
    const lockers = one('.lockers');
    lockers.href = lockers.href.replace(/\/(en\/)?commerce-service\//, text('/en/commerce-service/', '/commerce-service/'));
    labels.forEach(([el, en]) => el.setAttribute('aria-label', text(en, el.dataset.label)));
    showScene(scene);
    panorama.lastElementChild.alt = stills[scene].getAttribute('aria-label');
    setCollection(collection);
    chooseRoom(room);
    guide(season);
  }
  on('[data-lang]', b => {
    translate(b.dataset.lang);
    try { localStorage.setItem('papillon-language', language); } catch {}
  });
  translate(language);
})();
