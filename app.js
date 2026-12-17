import { createPhotoGallery } from './gallery.js';
import { createPreferences, includesService } from './preferences.js';

const $ = selector => document.querySelector(selector);
const form = $('#filters');
const residenceList = $('#residence-list');
const openGallery = createPhotoGallery($('#photo-gallery'));
const collator = new Intl.Collator('es', { sensitivity: 'base' });
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });
const types = { individual: 'Habitación individual', estudio: 'Estudio o apartamento privado', twin: 'Twin de uso exclusivo' };
const availability = { pendiente: 'Pendiente', confirmada: 'Confirmada', 'no disponible': 'Sin plaza' };
const duration = { consulta: 'Pendiente de consulta', flexible: 'Flexible, fechas pendientes', compatible: 'Seis meses confirmados', restriccion: 'Restricciones publicadas' };
const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const link = (url, name) => '<a target="_blank" rel="noopener" href="' + safe(url) + '">' + safe(name) + '</a>';
const field = (label, value) => '<div><dt>' + safe(label) + '</dt><dd>' + safe(value ?? 'Pendiente de confirmar') + '</dd></div>';
const val = key => form.elements[key].value.trim();
const numPass = (limit, value, multiplier = 1) => limit === '' || (value != null && value <= Number(limit) * multiplier);
const inPeriod = period => /^(?:2026\/27|(?:Desde )?01\/(?:09|10)\/2026)/.test(period);
const priceText = offer => offer.monthly == null ? 'Pendiente' : (offer.from ? 'Desde ' : '') +
  (offer.max ? offer.monthly + '–' + euros.format(offer.max) : euros.format(offer.monthly));
const checkpoint = value => date.format(new Date(value + 'T00:00:00Z'));
let data;
let preferences;
let items;
let map;
let markerLayer;
let walkLayer;
let visibleResidences = new Map();
let priceMarkers = [];
let displayed = [];
let saved = new Set();

try {
  const values = JSON.parse(localStorage.getItem('graz-selection') ?? '[]');
  if (Array.isArray(values)) saved = new Set(values);
} catch {}

function passes({ residence, offer }) {
  const { route } = residence;
  const booking = val('booking');
  const services = val('included');
  const period = val('period');
  const text = normalize(residence.name + ' ' + residence.address);
  return normalize(val('query')).split(/\s+/).every(word => text.includes(word)) &&
    (preferences.rule('zone') || (!val('zone') || residence.zone === val('zone'))) &&
    (preferences.rule('type') || (!val('type') || offer.type === val('type'))) &&
    (!val('availability') || residence.availability === val('availability')) &&
    (!val('duration') || residence.duration === val('duration')) &&
    (preferences.rule('included') || !services || includesService(residence.included, services)) &&
    (!booking || (booking === 'no-deposit' && residence.deposit === '0 €') ||
      (booking === 'no-fee' && residence.fees === 'Sin cuota al firmar') ||
      (booking === 'fees-known' && residence.fees != null)) &&
    (!period || (period === 'target') === inPeriod(residence.period)) &&
    (preferences.rule('price') || numPass(val('price'), offer.monthly)) && numPass(val('distance'), route.meters, 1000) && (preferences.rule('time') || numPass(val('time'), route.minutes)) &&
    (preferences.rule('centerTime') || numPass(val('centerTime'), residence.centerRoute.minutes));
}

function compare(a, b) {
  const key = $('#sort').value;
  if (key === 'affinity') {
    const difference = Number(Boolean(a.affinity.pendingRequired.length)) - Number(Boolean(b.affinity.pendingRequired.length)) ||
      b.affinity.score - a.affinity.score;
    if (difference) return difference;
  }
  const metric = {
    distance: item => item.residence.route.meters,
    time: item => item.residence.route.minutes,
    centerDistance: item => item.residence.centerRoute.meters,
    centerTime: item => item.residence.centerRoute.minutes,
    price: item => item.offer.monthly
  }[key];
  if (metric) {
    const first = metric(a) ?? Infinity;
    const second = metric(b) ?? Infinity;
    if (first !== second) return first - second;
  }
  return collator.compare(a.residence.name, b.residence.name) || collator.compare(a.offer.label, b.offer.label);
}

const affinityIcon = kind => '<span class="affinity-icon ' + kind + '" aria-hidden="true"></span>';

function affinitySummary(result, name, open) {
  if (!preferences.active()) return '';
  const ratio = result.total ? result.score / result.total : 0;
  const level = ratio >= .75 ? ['high','Alta'] : ratio >= .4 ? ['medium','Media'] : ['low','Baja'];
  const pending = result.pendingRequired.length || result.pendingPreferred.length;
  const title = result.total ? affinityIcon(level[0]) + '<span>' + level[1] + '</span><strong>' + result.score + '/' + result.total + '</strong>' :
    (pending ? '' : 'Cumple los requisitos');
  const pendingLabel = result.pendingRequired.length ? 'Requisitos pendientes' : '<span class="sr-only">Datos </span>por verificar';
  const contributions = result.contributions.map(({label, required, match, points}) => {
    const status = match === null ? 'Por verificar' : match ? 'Cumple' : 'No cumple';
    const value = required ? 'Requisito · ' + status : (points ? '+' + points : '0') + ' pts · ' + status;
    return '<div><dt>' + safe(label) + '</dt><dd>' + value + '</dd></div>';
  }).join('');
  return `<details class="affinity" ${open ? 'open' : ''}>
    <summary><span class="sr-only">Desglose de afinidad de ${safe(name)}. </span>
      ${title ? '<span class="affinity-score ' + (result.total ? level[0] : 'required-only') + '">' + title + '</span>' : ''}
      ${pending ? '<span class="affinity-pending">' + affinityIcon('pending') + pendingLabel + '</span>' : ''}
    </summary>
    <div class="affinity-explanation"><p>Desglose de afinidad</p><dl class="affinity-breakdown">${contributions}</dl></div>
  </details>`;
}

function walkText(route) {
  return [
    route.meters == null ? null : new Intl.NumberFormat('es-ES').format(route.meters) + ' m',
    route.minutes == null ? null : route.minutes + ' min'
  ].filter(Boolean).join(' · ');
}

function walkSummary(route) {
  const minutes = route.minutes == null ? '' : '<strong>' + safe(route.minutes) + ' min</strong>';
  const meters = route.meters == null ? '' :
    '<span class="walk-distance">' + new Intl.NumberFormat('es-ES').format(route.meters) + ' m</span>';
  return [minutes, meters].filter(Boolean).join(' ') || '<span class="secondary">Pendiente</span>';
}

function routeDetails(route) {
  const checked = checkpoint(route.checked);
  if (!walkText(route)) return 'Sin cifra verificable · ' + checked;
  const origin = route.originKind === 'address' ? 'Desde la dirección: ' + route.originAddress : 'Desde una entrada identificada';
  return origin + ' · ' + route.service + ' · ' + checked;
}

function residenceHeading(residence) {
  const {route, centerRoute} = residence;
  const shortWalk = route.minutes != null && route.minutes <= 15;
  return `<header class="residence-heading">
    <div class="residence-overview">
      <div class="residence-address"><h3 class="res-name" tabindex="-1" id="heading-${safe(residence.id)}">${safe(residence.name)}</h3><p class="secondary">${safe(residence.address)}</p><p class="secondary">Rentas mensuales · ${safe(residence.period)}</p></div>
      <div class="residence-meta">
        <div class="walk-group">${link(route.url, 'Campus ↗')}<p class="walk-value${shortWalk ? ' short-walk' : ''}">${walkSummary(route)}</p></div>
        <div class="walk-group">${link(centerRoute.url, 'Centro ↗')}<p class="walk-value">${walkSummary(centerRoute)}</p></div>
        <div class="residence-availability"><span class="secondary">Plaza feb.–jul.</span><span class="status ${residence.availability === 'confirmada' ? 'confirmed' : ''}">${availability[residence.availability]}</span></div>
        <button type="button" class="residence-map" data-map="${safe(residence.id)}"><span class="action-icon map-icon" aria-hidden="true"></span>Ver mapa<span class="sr-only"> de ${safe(residence.name)}</span></button>
      </div>
    </div>
  </header>`;
}

function renderResidences() {
  const opened = new Set([...residenceList.querySelectorAll('details[open]')].map(node =>
    node.closest('[data-offer]').dataset.offer + ':' + node.className));
  const cards = document.createDocumentFragment();
  let group;
  for (const { residence: r, offer: o, affinity } of displayed) {
    if (group?.id !== 'residence-' + r.id) {
      group = document.createElement('article');
      cards.append(group);
      group.id = 'residence-' + r.id;
      group.className = 'residence-result';
      group.setAttribute('aria-labelledby', 'heading-' + r.id);
      group.insertAdjacentHTML('beforeend', residenceHeading(r));
    }
    const fields = [
      ['Uso del alojamiento', o.configuration], ['Gastos incluidos', r.included],
      ['Cargos obligatorios publicados', r.fees], ['Fianza', r.deposit],
      ['Coste total de seis meses', o.total == null ? null : euros.format(o.total)],
      ['Vigencia de la tarifa', r.period], ['Fechas de contrato', duration[r.duration]],
      ['Condiciones de reserva', r.conditions], ['Consulta de la tarifa', checkpoint(r.checked)],
      ['Trayecto al campus', routeDetails(r.route)],
      ['Trayecto al centro', routeDetails(r.centerRoute)]
    ];
    const savedHere = saved.has(o.id);
    group.insertAdjacentHTML('beforeend', `
      <section class="offer-row" data-offer="${safe(o.id)}" aria-labelledby="offer-${safe(o.id)}">
        <div class="offer-identity"><h4 class="room" id="offer-${safe(o.id)}">${safe(o.label)}</h4><div class="space-summary"><span><span class="space-icon bath-icon" aria-hidden="true"></span>Baño ${safe(o.bathroom ?? 'por confirmar')}</span><span><span class="space-icon kitchen-icon" aria-hidden="true"></span>Cocina ${safe(o.kitchen ?? 'por confirmar')}</span></div>${affinitySummary(affinity, r.name + ' · ' + o.label, opened.has(o.id + ':affinity'))}</div>
        <p class="money"><span class="sr-only">Renta mensual </span>${safe(priceText(o))}</p>
        <div class="action-buttons">
          <button type="button" aria-pressed="${savedHere}" data-save="${safe(o.id)}"><span class="action-icon bookmark" aria-hidden="true"></span><span class="action-label">${savedHere ? 'Guardada' : 'Guardar'}</span><span class="sr-only"> · ${safe(o.label)}</span></button>
          <button type="button" data-photos="${safe(o.id)}" aria-haspopup="dialog"><span class="action-icon photo" aria-hidden="true"></span>Ver fotos<span class="sr-only"> · ${safe(o.label)}</span></button>
        </div>
        <details class="details" ${opened.has(o.id + ':details') ? 'open' : ''}>
        <summary>Costes y condiciones <span class="sr-only">· ${safe(o.label)}</span></summary>
        <dl class="detail-grid">${fields.map(args => field(...args)).join('')}</dl>
        <div class="links">${link(r.apply, 'Reserva o contacto ↗')}${link(r.source, 'Fuente oficial ↗')}${r.policy ? link(r.policy, 'Condiciones o tarifas complementarias ↗') : ''}${r.summer ? link(r.summer, 'Plazas de verano ↗') : ''}${r.route.entrance ? link(r.route.entrance, 'Entrada registrada en OpenStreetMap ↗') : ''}</div>
      </details></section>`);
  }
  residenceList.replaceChildren(cards);
  residenceList.hidden = displayed.length === 0;
  $('#empty').hidden = displayed.length > 0;
}

const filtersPanel = $('#filter-panel');

function editFilters(control = form.elements.query) {
  if (control.closest('#more-filters')) $('#more-filters').open = true;
  filtersPanel.showModal();
  control.focus();
}

function seeResults() {
  filtersPanel.close();
  $('#resultados').focus({ preventScroll: true });
  $('#comparador').scrollIntoView({ block: 'nearest' });
  if ($('#active').getBoundingClientRect().top < 0) $('#active').scrollIntoView();
}

function renderActive() {
  const active = $('#active');
  active.replaceChildren();
  $('#filter-count').textContent = displayed.length + (displayed.length === 1 ? ' opción' : ' opciones');
  $('#legend').hidden = !preferences.active();
  for (const button of form.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', String(val(button.dataset.filter) === button.dataset.value));
  }

  function addCriterion(text, edit, remove) {
    const group = document.createElement('span');
    const change = document.createElement('button');
    change.textContent = text;
    change.setAttribute('aria-label', 'Editar ' + text);
    change.onclick = edit;
    const clear = document.createElement('button');
    clear.textContent = '×';
    clear.setAttribute('aria-label', 'Quitar ' + text);
    clear.onclick = () => {
      remove();
      render();
      (active.querySelector('button') ?? $('#open-filters')).focus({ preventScroll:true });
    };
    group.append(change, clear);
    active.append(group);
  }

  for (const control of form.querySelectorAll('input,select')) {
    if (!control.value.trim() || preferences.rule(control.name)) continue;
    const label = control.labels[0].firstChild.textContent.trim();
    const shown = control.selectedOptions?.[0]?.text ?? control.value;
    addCriterion(label + ' · ' + shown, () => editFilters(control), () => { control.value = ''; });
  }
  for (const {key, text, mode} of preferences.descriptions()) {
    addCriterion(text + ' · ' + mode, () => preferences.open(key), () => preferences.remove(key));
  }
}

function buildMap() {
  const L = window.L;
  if (!L || !data.campusLocation) return;
  map = L.map('map-frame', { scrollWheelZoom: false, zoomControl: false }).setView(data.campusLocation.coordinates, 14);
  L.control.zoom({ zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(map);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);
  tiles.on('tileerror', () => {
    $('#map-status').textContent = 'Algunas calles del mapa no se pudieron cargar.';
  });
  markerLayer = L.layerGroup().addTo(map);
  map.on('moveend resize', showPriceLabels);
  walkLayer = L.layerGroup().addTo(map);
  const frame = $('#map-frame');
  new ResizeObserver(() => {
    if (!$('#map-panel').open) return;
    const size = map.getSize();
    if (size.x !== frame.clientWidth || size.y !== frame.clientHeight) showMap(true);
  }).observe(frame);
}

function showPriceLabels() {
  const size = map.getSize();
  const reserved = [];
  for (const { marker, label, selected } of priceMarkers) {
    const { x, y } = map.latLngToContainerPoint(marker.getLatLng());
    const halfWidth = label.offsetWidth / 2 + 4;
    const left = x - halfWidth;
    const right = x + halfWidth;
    const top = y - label.offsetHeight - 10;
    const bottom = y - 4;
    const fits = left >= 0 && right <= size.x && top >= 0 && bottom <= size.y &&
      !reserved.some(box => left < box.right && right > box.left && top < box.bottom && bottom > box.top);
    const visible = selected || fits;
    label.style.visibility = visible ? '' : 'hidden';
    if (visible) reserved.push({ left, right, top, bottom });
  }
}

function showMap(refit = false) {
  const id = $('#map-select').value;
  const residence = data.residences.find(record => record.id === id);
  const isCenter = id === 'center';
  const cardLink = $('#map-card-link');
  cardLink.hidden = !residence;
  if (residence) cardLink.href = '#heading-' + residence.id;
  const address = residence?.address ?? (isCenter ? data.center : data.campus);
  const location = residence ? residence.location : (isCenter ? data.centerLocation : data.campusLocation);
  const toCenter = $('#map-destination').value === 'center';
  const selectedRoute = toCenter ? residence?.centerRoute : residence?.route;
  $('#map-destination-field').hidden = !residence;
  $('#map-address').textContent = address;
  $('#open-map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address);
  $('#map-status').textContent = !map ? 'Mapa no disponible. Abre la dirección en Google Maps.' :
        (location ? (residence && !selectedRoute?.shape ? 'Trayecto pendiente de medición.' : selectedRoute?.originKind === 'address' ?
      'Inicio de la ruta: ' + selectedRoute.originAddress + '.' : '') : 'Ubicación sin marcador comprobado. Consulta la dirección en Google Maps.');
  if (!map || !$('#map-panel').open) return;
  map.invalidateSize({ animate: false, pan: false });
  const L = window.L;
  markerLayer.clearLayers();
  priceMarkers = [];
  $('#map-price-key').hidden = !visibleResidences.size;
  walkLayer.clearLayers();
  const points = [
    { id: 'campus', name: 'Universidad de Graz', location: data.campusLocation },
    { id: 'center', name: 'Centro · Hauptplatz', location: data.centerLocation },
    ...[...visibleResidences.values()].filter(item => item.location)
  ];
  for (const point of points) {
    const isCampus = point.id === 'campus';
    const isCenterPoint = point.id === 'center';
    const isSelected = point.id === id && !isCampus && !isCenterPoint;
    const isLandmark = isCampus || isCenterPoint;
    const price = point.mapOffer;
    const label = price ? (price.from || price.max > price.monthly ? 'Desde ' : '') + euros.format(price.monthly) : '';
    const description = isLandmark ? point.name : point.name + ' · ' + (label ? label + ' al mes' : 'Precio pendiente');
    const icon = L.divIcon({
      className: 'map-pin' + (isCampus ? ' campus' : isCenterPoint ? ' center' : '') + (isSelected ? ' selected' : ''),
      html: label ? '<span class="map-price" aria-hidden="true">' + safe(label) + '</span>' : '',
      iconSize: [24, 24]
    });
    const text = document.createElement('span');
    text.textContent = description;
    const marker = L.marker(point.location.coordinates, { icon, title: description, zIndexOffset: isSelected ? 800 : 0 })
      .bindTooltip(text).on('click', () => {
        $('#map-select').value = point.id;
        showMap();
        $('#map-select').focus({ preventScroll: true });
      }).addTo(markerLayer);
    const element = marker.getElement();
    element.setAttribute('aria-label', description);
    element.addEventListener('keydown', event => {
      if (event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        marker.fire('click');
      }
    });
    if (label) priceMarkers.push({ marker, label: element.querySelector('.map-price'), selected: isSelected });
  }
  priceMarkers.sort((a, b) => Number(b.selected) - Number(a.selected));
  if (selectedRoute?.shape) {
    const route = L.polyline(selectedRoute.shape, { color: toCenter ? '#825522' : '#075e56', weight: 4 }).addTo(walkLayer);
    map.fitBounds(route.getBounds(), { padding: [46, 32], maxZoom: 16, animate: false });
  } else if ((residence || isCenter) && location) {
    map.setView(location.coordinates, 16, { animate: false });
  } else if (refit || id === 'campus') {
    map.fitBounds(points.map(point => point.location.coordinates), { padding: [46, 32], maxZoom: 15, animate: false });
  }
  showPriceLabels();
}

function updateMap() {
  const select = $('#map-select');
  const previous = select.value;
  select.replaceChildren(new Option('Universidad de Graz', 'campus'), new Option('Centro · Hauptplatz', 'center'));
  visibleResidences = new Map();
  for (const { residence, offer } of displayed) {
    if (!visibleResidences.has(residence.id)) visibleResidences.set(residence.id, { ...residence, mapOffer: null });
    const point = visibleResidences.get(residence.id);
    const current = point.mapOffer;
    const exact = !offer.from && !(offer.max > offer.monthly);
    if (offer.monthly != null && (!current || offer.monthly < current.monthly ||
      (offer.monthly === current.monthly && exact))) point.mapOffer = offer;
  }
  for (const { id, name } of visibleResidences.values()) select.add(new Option(name, id));
  select.value = visibleResidences.has(previous) || previous === 'center' ? previous : 'campus';
  showMap(true);
}

function renderSaved() {
  $('#saved-count').textContent = String(saved.size);
  const favorites = items.filter(({offer}) => saved.has(offer.id));
  $('#saved').innerHTML = favorites.length ? '<ul>' + favorites.map(({ residence, offer }) =>
    `<li><strong>${safe(residence.name)}</strong> · ${safe(offer.label)} · ${safe(priceText(offer))}
    ${link(residence.apply, 'Reserva o contacto ↗')} <button type="button" data-save="${safe(offer.id)}">Quitar<span class="sr-only"> ${safe(residence.name)}</span></button></li>`).join('') + '</ul>' :
    '<p class="secondary">Aún no has guardado ninguna opción.</p>';
}

function render() {
  const sort = $('#sort');
  sort.querySelector('[value=affinity]').disabled = !preferences.active();
  if (!preferences.active() && sort.value === 'affinity') sort.value = 'distance';
  displayed = items.filter(passes).map(item => ({ ...item, affinity: preferences.evaluate(item) }))
    .filter(item => !item.affinity.rejected).sort(compare);
  const residences = new Map();
  for (const item of displayed) {
    const id = item.residence.id;
    if (!residences.has(id)) residences.set(id, []);
    residences.get(id).push(item);
  }
  displayed = [...residences.values()].flat();
  const count = residences.size;
  const pendingCount = displayed.filter(({ affinity }) => affinity.pendingRequired.length > 0).length;
  $('#result-count').textContent = displayed.length + (displayed.length === 1 ? ' opción' : ' opciones') +
    ' · ' + count + (count === 1 ? ' residencia' : ' residencias') +
    (pendingCount ? ' · ' + pendingCount + (pendingCount === 1 ? ' opción por verificar' : ' opciones por verificar') : '');
  renderActive();
  renderResidences();
  updateMap();
}

function renderRecommendations() {
  const recommendations = [
    ['r0', 'Trayecto medido de 6 minutos', 'Publica tarifas del curso 2026/27 y dormitorios individuales. Confirma modalidad, costes finales y acceso durante los seis meses.'],
    ['r1', 'Trayecto medido de 7 minutos', 'OeAD publica habitaciones individuales en unidades compartidas y tarifas desde 630 €. Pide una oferta que cubra las fechas y los cargos.'],
    ['r32', 'Trayecto medido de 10 minutos', 'KHG publica Einzelzimmer por 388–433 € y una fianza de 600 €. Consulta qué categoría está libre y si se puede contratar hasta finales de julio.'],
    ['r4', 'Contrato flexible y sin fianza', 'Publica un dormitorio individual en apartamento de dos personas y admite contratos cortos sujetos a disponibilidad. Pide confirmación de vigencia de la tarifa.']
  ];
  $('#recommendations').innerHTML = recommendations.map(([id, title, explanation]) => {
    const r = data.residences.find(record => record.id === id);
    return `<article><h3>${safe(r.name)}</h3><p class="secondary">${safe(title)}</p><p>${safe(explanation)}</p>
      <div class="links">${link(r.route.url, 'Consultar ruta ↗')}${link(r.apply, 'Consultar al operador ↗')}</div></article>`;
  }).join('');
  $('#excluded').innerHTML = '<h3>Opciones con restricciones</h3><ul>' + data.excluded.map(r =>
    '<li>' + link(r.source, r.name) + ' · ' + safe(r.reason) + '</li>').join('') + '</ul>';
}

async function start() {
  try {
    const response = await fetch('data.json');
    if (!response.ok) throw new Error('No se pudo cargar el catálogo.');
    data = await response.json();
    items = data.residences.flatMap(residence => residence.offers.map(offer => ({ residence, offer })));
    const ids = new Set(items.map(({ offer }) => offer.id));
    saved = new Set([...saved].filter(id => ids.has(id)));
    for (const zone of [...new Set(data.residences.map(r => r.zone))].sort()) form.elements.zone.add(new Option(zone, zone));
    const affinityOption = $('#sort').querySelector('[value=affinity]');
    const useAffinity = () => {
      affinityOption.disabled = !preferences.active();
      $('#sort').value = preferences.active() ? 'affinity' : 'distance';
    };
    preferences = createPreferences({ form, residences: data.residences, inPeriod, onApply() {
      useAffinity();
      render();
      seeResults();
    }});
    useAffinity();
    form.addEventListener('input', event => {
      preferences.sync(event.target.name);
      render();
    });
    form.addEventListener('click', event => {
      const shortcut = event.target.closest('button[data-filter]');
      if (!shortcut) return;
      const control = form.elements[shortcut.dataset.filter];
      control.value = control.value === shortcut.dataset.value ? '' : shortcut.dataset.value;
      preferences.sync(control.name);
      render();
    });
    $('#open-filters').onclick = () => editFilters();
    $('#close-filters').onclick = () => filtersPanel.close();
    form.addEventListener('submit', event => {
      event.preventDefault();
      seeResults();
    });
    form.addEventListener('reset', event => {
      event.preventDefault();
      const fromEmpty = document.activeElement?.closest('#empty');
      for (const control of form.querySelectorAll('input,select')) control.value = '';
      preferences.reset();
      $('#sort').value = 'distance';
      render();
      if (fromEmpty) seeResults();
    });
    $('#sort').addEventListener('change', render);
    const compactFilters = window.matchMedia('(max-width: 640px)');
    const quickFields = form.querySelector('.quick');
    const advancedFields = form.querySelector('.advanced');
    const typeFilter = $('#type-filter');
    const presets = form.querySelector('.presets');
    function syncFiltersLayout() {
      const focus = document.activeElement;
      const movedFocus = typeFilter.contains(focus) || presets.contains(focus);
      if (compactFilters.matches) {
        if (movedFocus) $('#more-filters').open = true;
        advancedFields.prepend(typeFilter);
        $('#mobile-presets').append(presets);
      } else {
        quickFields.append(typeFilter);
        $('#desktop-presets').append(presets);
      }
      if (movedFocus) focus.focus({ preventScroll: true });
    }
    compactFilters.addEventListener('change', syncFiltersLayout);
    syncFiltersLayout();

    const mapPanel = $('#map-panel');
    const compactMap = window.matchMedia('(max-width: 1180px)');
    const results = $('#resultados');
    const workspace = $('.workspace');
    function sizeMap() {
      if (compactMap.matches) return;
      const top = Math.max(10, workspace.getBoundingClientRect().top);
      mapPanel.style.setProperty('--map-top', top + 'px');
    }
    new ResizeObserver(sizeMap).observe($('.masthead'));
    new ResizeObserver(sizeMap).observe($('.result-bar'));
    new ResizeObserver(sizeMap).observe($('#active'));
    window.addEventListener('resize', sizeMap);
    window.addEventListener('scroll', sizeMap, {passive:true});
    sizeMap();
    let mapTrigger;
    function returnToList() {
      mapPanel.open = false;
      const target = mapTrigger?.isConnected ? mapTrigger : results;
      target.focus({preventScroll:true});
      if (target !== results) target.scrollIntoView({block:'center'});
      else results.scrollIntoView();
      mapTrigger = null;
    }
    $('#back-list').onclick = returnToList;
    function syncMapLayout() {
      if (compactMap.matches) results.before(mapPanel);
      else results.after(mapPanel);
      mapPanel.open = !compactMap.matches;
    }
    compactMap.addEventListener('change', syncMapLayout);
    mapPanel.addEventListener('toggle', () => {
      if (!mapPanel.open) return;
      if (!map) buildMap();
      showMap(true);
    });
    $('#map-card-link').addEventListener('click', event => {
      const heading = document.getElementById('heading-' + $('#map-select').value);
      if (!heading) return;
      event.preventDefault();
      if (compactMap.matches) {
        mapPanel.open = false;
        mapTrigger = null;
      }
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    });
    $('#map-select').addEventListener('change', () => showMap());
    $('#map-destination').addEventListener('change', () => showMap());
    document.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button?.dataset.map) {
        mapTrigger = button;
        $('#map-select').value = button.dataset.map;
        if (mapPanel.open) showMap();
        else mapPanel.open = true;
        $('#map-select').focus({preventScroll:true});
        if (compactMap.matches) mapPanel.scrollIntoView();
        return;
      }
      if (button?.dataset.photos) {
        const {residence, offer} = items.find(item => item.offer.id === button.dataset.photos);
        openGallery(residence, offer, button);
        return;
      }
      const id = button?.dataset.save;
      if (!id) return;
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      try { localStorage.setItem('graz-selection', JSON.stringify([...saved])); } catch {}
      const row = residenceList.querySelector('[data-save="' + id + '"]');
      if (row) {
        row.querySelector('.action-label').textContent = saved.has(id) ? 'Guardada' : 'Guardar';
        row.setAttribute('aria-pressed', String(saved.has(id)));
      }
      renderSaved();
      if (button !== row) ($('#saved button') ?? $('#saved-heading')).focus();
    });
    $('#saved-heading').tabIndex = -1;
    renderRecommendations();
    renderSaved();
    $('#load-status').hidden = true;
    $('#explorer').hidden = false;
    syncMapLayout();
    if (mapPanel.open) buildMap();
    render();
    if (location.hash === '#resultados') {
      results.focus({ preventScroll: true });
      results.scrollIntoView();
    }
  } catch (error) {
    console.error(error);
    $('#load-status').textContent = 'No se pudo cargar el catálogo. Recarga la página para volver a intentarlo.';
  }
}

start();
