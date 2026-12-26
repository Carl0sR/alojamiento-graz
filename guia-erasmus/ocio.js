// Fotografías identificadas en Wikimedia Commons; se mantienen en el proveedor original.
const leisurePhotos = {
  'Jardín Botánico': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Bot_Garten_Altes_Glashaus_Graz_0001.jpg/960px-Bot_Garten_Altes_Glashaus_Graz_0001.jpg', 'Invernadero histórico del Jardín Botánico', 'Christian Pirkl', 'https://commons.wikimedia.org/wiki/File:Bot_Garten_Altes_Glashaus_Graz_0001.jpg', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  'UniGraz@Museum': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Uni_Graz_Hauptgeb%C3%A4ude_Ostern_2023.jpg/960px-Uni_Graz_Hauptgeb%C3%A4ude_Ostern_2023.jpg', 'Edificio principal de la Universidad de Graz, donde se encuentra el museo', 'UniversitätGraz / Uni Graz–Angele', 'https://commons.wikimedia.org/wiki/File:Uni_Graz_Hauptgeb%C3%A4ude_Ostern_2023.jpg', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  'Kunsthaus Graz': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Kunsthaus_Graz.JPG/960px-Kunsthaus_Graz.JPG', 'Kunsthaus Graz visto desde el Schlossberg', 'Georg Mittenecker', 'https://commons.wikimedia.org/wiki/File:Kunsthaus_Graz.JPG', 'https://creativecommons.org/licenses/by-sa/2.5/'],
  'Mensa Space': ['https://i.ytimg.com/vi/OgCwv7AFgVw/hqdefault.jpg', 'Vista previa del vídeo de Mensa Space', 'Universidad de Graz · vídeo en YouTube', 'https://www.youtube.com/watch?v=OgCwv7AFgVw', null],
  'Uni Vibes': ['https://i.ytimg.com/vi/BHrmPV12GKY/hqdefault.jpg', 'Vista previa de Uni Vibes 2025', 'Universidad de Graz · vídeo de 2025', 'https://www.youtube.com/watch?v=BHrmPV12GKY', null],
};
function leisureView(html) {
  const source = document.createElement('div'); source.innerHTML = html;
  const sections = [...source.querySelectorAll('h2')];
  const records = [];
  const eventText = sections[0].nextElementSibling;
  const eventLinks = eventText.nextElementSibling;
  records.push({group:'Festival', title:'Zinzengrinsen Streetfestival', meta:'22 may 2027 · fecha por confirmar en la web oficial', content:eventText.outerHTML + eventLinks.outerHTML});
  for (const section of sections.slice(1,4)) {
    const list = section.nextElementSibling;
    if (!list || list.tagName !== 'UL') continue;
    for (const li of list.children) {
      const strong = li.querySelector('strong');
      if (!strong) continue;
      const title = strong.textContent.split(' · ')[0];
      const meta = strong.textContent.split(' · ').slice(1).join(' · ') || 'Consultar condiciones';
      const detail = li.cloneNode(true); detail.querySelector('strong')?.remove();
      records.push({group:section.textContent,title,meta,content:detail.innerHTML});
    }
  }
  main.innerHTML = `<a class="back" href="#">${icon('arrow-left')} Guía práctica</a><section class="leisure"><header class="leisure-head"><div><h1>${icon('music')} Ocio y cultura</h1><p>Elige un plan y consulta sus detalles.</p></div><label>Mostrar <select id="leisure-filter"><option value="">Todos los planes</option>${join([...new Set(records.map(r=>r.group))],g=>`<option>${g}</option>`)}</select></label></header><div class="leisure-grid" id="leisure-grid"></div><p class="leisure-note">Precios y datos consultados el 19 de diciembre de 2026. Las rutas parten de Liebiggasse 4, residencia provisional.</p><p><a href="agenda/">Abrir la agenda de actividades →</a> · <a href="agenda/#buddy">Buddy Programme</a> · <a href="agenda/#esn">ESN</a> · <a href="agenda/#usi">Deporte universitario</a></p></section><dialog id="leisure-detail" aria-labelledby="leisure-title"><div class="leisure-dialog-head"><span>Ocio y cultura</span><button type="button" id="leisure-close" aria-label="Cerrar detalles">Cerrar ✕</button></div><div id="leisure-body"></div><div class="leisure-navigation"><button type="button" id="leisure-prev">← Anterior</button><span id="leisure-position" aria-live="polite"></span><button type="button" id="leisure-next">Siguiente →</button></div></dialog>`;
  const panel = $('#leisure-detail'); let trigger, active = 0;
  const visible = () => records.map((r,i)=>({...r,i})).filter(r=>!$('#leisure-filter').value||r.group===$('#leisure-filter').value);
  function draw() {
    const filter = $('#leisure-filter').value;
    $('#leisure-grid').innerHTML = join(records.map((r,i)=>({...r,i})).filter(r=>!filter||r.group===filter),r=>{
      const photo=leisurePhotos[r.title];
      return `<button type="button" class="leisure-card" data-index="${r.i}">${photo?`<img src="${photo[0]}" alt="" loading="lazy">`:`<span class="leisure-placeholder" aria-hidden="true">${icon(r.group==='Encuentros y música'?'users':'calendar-days')}</span>`}<span class="leisure-card-body"><small>${r.group}</small><strong>${r.title}</strong><span>${r.meta}</span><b>Ver detalles →</b></span></button>`;
    });
    document.querySelectorAll('.leisure-card').forEach(button=>button.onclick=()=>open(Number(button.dataset.index),button));
  }
  function open(index,button) {
    if (button) trigger=button; active=index; const r=records[index], photo=leisurePhotos[r.title];
    $('#leisure-body').innerHTML=`${photo?`<img class="leisure-detail-image" src="${photo[0]}" alt="${photo[1]}"><small class="leisure-credit">Imagen: <a href="${photo[3]}">${photo[2]}</a>${photo[4]?` · <a href="${photo[4]}">CC BY-SA ${photo[4].includes('2.5')?'2.5':'4.0'}</a> · encuadre adaptado`:''}</small>`:''}<h2 id="leisure-title">${r.title}</h2><div class="leisure-detail-content">${r.content}</div>`;
    const items=visible(), position=items.findIndex(item=>item.i===index);
    $('#leisure-position').textContent=(position+1)+' de '+items.length;
    $('#leisure-prev').disabled=position<=0;
    $('#leisure-next').disabled=position>=items.length-1;
    if (!panel.open) { panel.showModal(); $('#leisure-close').focus(); }
    else { panel.scrollTop=0; }
  }
  function step(direction) {
    const items=visible(), position=items.findIndex(item=>item.i===active);
    const next=items[position+direction];
    if (next) open(next.i);
  }
  $('#leisure-prev').onclick=()=>step(-1);
  $('#leisure-next').onclick=()=>step(1);
  panel.addEventListener('keydown',e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault(); step(e.key==='ArrowLeft'?-1:1);
    }
  });
  $('#leisure-close').onclick=()=>panel.close();
  panel.addEventListener('close',()=>trigger?.focus());
  $('#leisure-filter').onchange=draw; draw();
}

