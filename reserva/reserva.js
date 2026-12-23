(() => {
  const grid = document.querySelector('.terms-grid');
  if (!grid || typeof HTMLDialogElement === 'undefined') return;
  const sources = ['Contrato de muestra, apartados III y VIII, páginas 1–2; información específica, «Moving in», pág. 7.', 'Contrato de muestra, apartado VI, página 1; reglamento general, VI «Payment methods», pág. 13.', 'Contrato de muestra, apartado VII, página 2.', 'Contrato de muestra, apartados VII y VIII, página 2.', 'Contrato de muestra, apartado V, página 1; FAQ oficial de reserva.', 'Reglamento general, V «Mandatory Residence Registration», pág. 13; información específica de Steiermark, pág. 7; categorías ÖJAB, «Single», «Comfort» y «XL».'];
  const dialog = document.createElement('dialog');
  dialog.className = 'terms-dialog';
  dialog.setAttribute('aria-labelledby', 'terms-dialog-title');
  dialog.innerHTML = '<div class="dialog-head"><h2 id="terms-dialog-title"></h2><button type="button" class="dialog-close" aria-label="Cerrar detalle">Cerrar ✕</button></div><div class="dialog-body"></div>';
  document.body.append(dialog);
  let opener;
  grid.querySelectorAll('article').forEach((article, i) => {
    const details = article.querySelector('details');
    const button = document.createElement('button');
    button.className = 'term-open';
    button.textContent = details.querySelector('summary').textContent + ' →';
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      opener = button;
      dialog.querySelector('h2').textContent = article.querySelector('h3').textContent;
      const body = dialog.querySelector('.dialog-body');
      body.replaceChildren(...Array.from(details.children).filter(el => el.tagName !== 'SUMMARY').map(el => el.cloneNode(true)));
      if (sources[i]) { const source = document.createElement('p'); source.className = 'origin'; source.textContent = 'Origen: ' + sources[i] + ' Documentos recibidos por correo; consulta la copia original.'; body.append(source); }
      dialog.showModal();
      dialog.querySelector('.dialog-close').focus();
    });
    details.hidden = true;
    details.before(button);
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
})();
