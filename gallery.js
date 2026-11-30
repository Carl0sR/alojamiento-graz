export function createPhotoGallery(dialog) {
  const closeButton = dialog.querySelector('[data-gallery-close]');
  const source = dialog.querySelector('#gallery-source');
  const notice = dialog.querySelector('#gallery-notice');
  const slide = dialog.querySelector('#gallery-slide');
  const image = dialog.querySelector('#gallery-image');
  const status = dialog.querySelector('#gallery-image-status');
  const position = dialog.querySelector('#gallery-position');
  const description = dialog.querySelector('#gallery-caption');
  const prev = dialog.querySelector('[data-gallery-prev]');
  const next = dialog.querySelector('[data-gallery-next]');
  const roomButton = dialog.querySelector('[data-gallery-room]');
  const generalButton = dialog.querySelector('[data-gallery-general]');
  let catalog;
  let opener;
  let revision = 0;
  let photos = [];
  let roomCount = 0;
  let index = 0;

  function load() {
    catalog ??= fetch('photos.json').then(response => {
      if (!response.ok) throw new Error('Galería no disponible');
      return response.json();
    }).catch(error => {
      catalog = undefined;
      throw error;
    });
    return catalog;
  }

  function showPhoto(at) {
    if (!photos.length) return;
    index = (at + photos.length) % photos.length;
    const photo = photos[index];
    const isRoom = index < roomCount;
    const label = isRoom ? 'Fotos de la modalidad' : 'Fotos generales';
    const groupPosition = isRoom ? index + 1 : index - roomCount + 1;
    const count = isRoom ? roomCount : photos.length - roomCount;
    roomButton.setAttribute('aria-pressed', String(isRoom));
    generalButton.setAttribute('aria-pressed', String(!isRoom));
    position.textContent = label + ' · ' + groupPosition + ' de ' + count;
    description.textContent = photo.label;
    image.alt = photo.label;
    if (image.getAttribute('src') !== photo.url) {
      status.textContent = 'Cargando foto…';
      image.hidden = true;
      image.src = photo.url;
    }
    source.href = photo.source;
    source.textContent = isRoom ? 'Fuente oficial de la modalidad ↗' : 'Fuente oficial de la residencia ↗';
  }

  image.addEventListener('load', () => {
    image.hidden = false;
    status.textContent = '';
  });
  image.addEventListener('error', () => {
    image.hidden = true;
    status.textContent = 'No se pudo cargar esta foto. Puedes consultarla en la fuente oficial o pasar a otra.';
  });
  closeButton.onclick = () => dialog.close();
  prev.onclick = () => showPhoto(index - 1);
  next.onclick = () => showPhoto(index + 1);
  roomButton.onclick = () => showPhoto(0);
  generalButton.onclick = () => showPhoto(roomCount);
  dialog.addEventListener('keydown', event => {
    if (photos.length < 2 || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showPhoto(index + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('close', () => {
    revision += 1;
    photos = [];
    image.removeAttribute('src');
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });

  return async function openGallery(residence, offer, button) {
    const opening = ++revision;
    opener = button;
    dialog.querySelector('#gallery-title').textContent = residence.name;
    dialog.querySelector('#gallery-room-name').textContent = offer.label;
    source.href = residence.source;
    source.textContent = 'Consultar ficha oficial ↗';
    notice.textContent = 'Buscando fotos oficiales…';
    slide.hidden = true;
    photos = [];
    dialog.showModal();
    closeButton.focus({ preventScroll: true });

    try {
      const data = await load();
      if (opening !== revision || !dialog.open) return;
      const entry = data.residences[residence.id];
      const room = entry?.rooms?.[offer.id] ?? [];
      const general = entry?.general ?? [];
      roomCount = room.length;
      photos = [...room, ...general].map(photo => ({...photo, source: photo.source ?? entry.source ?? residence.source}));
      roomButton.hidden = !roomCount;
      generalButton.hidden = !general.length;
      prev.disabled = next.disabled = photos.length < 2;
      notice.textContent = roomCount ? (general.length ? 'Las fotos son ejemplos publicados por el operador.' :
        'Se han verificado fotos de esta modalidad. Consulta la fuente oficial para ver más instalaciones.') :
        general.length ? 'Solo hay fotos generales verificadas para esta modalidad.' : 'No hay fotos verificadas para mostrar. Consulta la ficha oficial.';
      slide.hidden = !photos.length;
      showPhoto(0);
    } catch {
      if (opening === revision && dialog.open) notice.textContent = 'No se pudo cargar la galería. Consulta la ficha oficial o vuelve a intentarlo.';
    }
  };
}
