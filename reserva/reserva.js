(() => {
  const grid = document.querySelector('.terms-grid');
  const jump = document.querySelector('.jump');
  const layout = document.querySelector('.layout');
  if (!grid || !jump || !layout) return;
  const sources = ['Contrato de muestra, apartados III y VIII, páginas 1–2; información específica, «Moving in», pág. 7.', 'Contrato de muestra, apartado VI, página 1; reglamento general, VI «Payment methods», pág. 13.', 'Contrato de muestra, apartado VII, página 2.', 'Contrato de muestra, apartados VII y VIII, página 2.', 'Contrato de muestra, apartado V, página 1; FAQ oficial de reserva.', 'Reglamento general, V «Mandatory Residence Registration», pág. 13; información específica de Steiermark, pág. 7; categorías ÖJAB, «Single», «Comfort» y «XL».'];
  const sectionSets = {
    pasos: [document.querySelector('.steps'), document.querySelector('.stay')],
    condiciones: [document.querySelector('.terms')],
    pendiente: [document.querySelector('.notice'), document.querySelector('.layout aside > details:not(#fuentes)')],
    fuentes: [document.querySelector('#fuentes')]
  };
  const shell = document.createElement('div'); shell.className = 'workspace';
  const nav = document.createElement('aside'); nav.className = 'workspace-nav';
  const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'nav-toggle'; toggle.setAttribute('aria-expanded','true'); toggle.textContent = 'Menú de reserva';
  jump.before(shell); nav.append(toggle, jump); shell.append(nav);
  const center = document.createElement('div'); center.className = 'workspace-center'; center.id = 'contenido-reserva'; center.tabIndex = -1; shell.append(center);
  const panels = {};
  for (const [key, elements] of Object.entries(sectionSets)) {
    const panel = document.createElement('div'); panel.className = 'workspace-section'; panel.dataset.section = key;
    elements.forEach(el => { if (el) panel.append(el); });
    if (key === 'fuentes') { const d = panel.querySelector('details'); if (d) d.open = true; }
    center.append(panel); panels[key] = panel;
  }
  layout.remove();
  const detail = document.createElement('aside'); detail.className = 'workspace-detail'; detail.hidden = true; detail.setAttribute('aria-labelledby','detail-title');
  detail.innerHTML = '<div class="detail-heading"><div><span class="detail-kicker">CONDICIONES</span><h2 id="detail-title"></h2></div><button type="button" class="detail-close" aria-label="Cerrar detalle">Cerrar ✕</button></div><div class="detail-content"></div>';
  shell.append(detail);
  let opener = null;
  const closeDetail = (restore=true) => { detail.hidden=true; shell.classList.remove('has-detail'); grid.querySelectorAll('.term-open').forEach(b=>b.removeAttribute('aria-current')); if(restore && opener) opener.focus({preventScroll:true}); };
  detail.querySelector('.detail-close').addEventListener('click',()=>closeDetail());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!detail.hidden){e.preventDefault();closeDetail();}});
  grid.querySelectorAll('article').forEach((article,i)=>{
    const original=article.querySelector('details'); if(!original)return;
    const button=document.createElement('button'); button.type='button';button.className='term-open';button.textContent=original.querySelector('summary').textContent+' →';button.setAttribute('aria-controls','detalle-condicion');
    button.addEventListener('click',()=>{
      opener=button; grid.querySelectorAll('.term-open').forEach(b=>b.removeAttribute('aria-current')); button.setAttribute('aria-current','true');
      detail.querySelector('h2').textContent=article.querySelector('h3').textContent;
      const content=detail.querySelector('.detail-content');content.replaceChildren(...Array.from(original.children).filter(el=>el.tagName!=='SUMMARY').map(el=>el.cloneNode(true)));
      if(sources[i]){const source=document.createElement('p');source.className='origin';source.textContent='Origen: '+sources[i]+' Documentos recibidos por correo; consulta la copia original.';content.append(source)}
      detail.hidden=false;shell.classList.add('has-detail');detail.scrollTop=0;detail.querySelector('.detail-close').focus({preventScroll:true});
    });
    original.hidden=true;original.before(button);
  });
  detail.id='detalle-condicion';
  const select = (id,focus=false) => {
    if(!panels[id]) id='pasos'; closeDetail(false);
    Object.entries(panels).forEach(([key,p])=>p.hidden=key!==id);
    jump.querySelectorAll('a').forEach(a=>{if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    const activeLink=jump.querySelector('a[aria-current]'); toggle.textContent='Menú · '+(activeLink?.textContent || 'Reserva');
    if(focus || window.matchMedia('(max-width:760px)').matches){nav.classList.add('collapsed');toggle.setAttribute('aria-expanded','false')}
    if(focus) center.focus({preventScroll:true});
  };
  toggle.addEventListener('click',()=>{const collapsed=nav.classList.toggle('collapsed');toggle.setAttribute('aria-expanded',String(!collapsed));});
  jump.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return; e.preventDefault();const id=a.hash.slice(1);history.pushState(null,'','#'+id);select(id,true)});
  window.addEventListener('popstate',()=>select(location.hash.slice(1)));
  select(location.hash.slice(1));
})();
