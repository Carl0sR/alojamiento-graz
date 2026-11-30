const types = { individual: 'Habitación individual', estudio: 'Estudio o apartamento privado', twin: 'Twin de uso exclusivo' };
const defaultSteps = [
  { key: 'type', title: 'Tipo de habitación', help: 'Una habitación individual puede tener cocina o baño compartidos.' },
  { key: 'price', title: 'Presupuesto mensual', help: 'Introduce el máximo para la renta mensual en euros. La fianza y los cargos se consultan en cada ficha.' },
  { key: 'included', title: '¿Qué quieres que incluya la renta?', help: 'Elige el gasto o servicio que más te importa. Si el operador no indica si está incluido, lo verás como pendiente.' },
  { key: 'time', title: '¿A cuánto del campus?', help: 'Indica cuántos minutos como máximo caminarías hasta Universitätsplatz 3.' },
  { key: 'centerTime', title: '¿A cuánto del centro?', help: 'Indica cuántos minutos como máximo caminarías hasta Hauptplatz, la plaza principal del casco histórico.' },
  { key: 'residences', title: 'Residencias que te interesan', help: 'Si ya tienes alguna residencia en mente, puedes marcarla aquí. Si es tu primera búsqueda en Graz, puedes saltar este paso.' }
];

const legacyZone = {key:'zone', title:'Zona postal guardada', help:'Este criterio viene de una consulta anterior. Puedes quitarlo o ajustarlo en Más filtros.'};

export function includesService(published, service) {
  const text = (published ?? '').toLowerCase();
  return text.includes(service) || (service === 'suministros' && text.includes('agua') && /luz|electricidad/.test(text));
}

export function createPreferences({ form, residences, inPeriod, onApply }) {
  const panel = document.querySelector('#preference-panel');
  const wizard = panel.querySelector('form');
  const body = panel.querySelector('#preference-step');
  const openButton = document.querySelector('#open-preferences');
  const sharedKeys = defaultSteps.filter(({key}) => key !== 'residences').map(({key}) => key);
  const knownResidences = new Map(residences.map(r => [r.id, r.name]));
  let steps = defaultSteps;
  let current = {};
  let draft = {};
  let index = 0;
  let editing = false;

  function clean(key, rule) {
    if (!rule || !['required', 'preferred'].includes(rule.mode)) return;
    let { value } = rule;
    if (key === 'residences') {
      value = Array.isArray(value) ? [...new Set(value.filter(id => knownResidences.has(id)))] : [];
      if (!value.length) return;
    } else {
      if (typeof value !== 'string' || !value) return;
      const control = form.elements[key];
      if (control.tagName === 'SELECT' && ![...control.options].some(o => o.value === value)) return;
      if (control.type === 'number' && (!Number.isInteger(Number(value)) || Number(value) < 0)) return;
    }
    const weight = [1, 2, 3].includes(rule.weight) ? rule.weight : 2;
    return { value, mode: rule.mode, weight };
  }

  try {
    const incoming = JSON.parse(new URL(location.href).searchParams.get('preferencias') ?? '{}');
    for (const {key} of [...defaultSteps, legacyZone]) {
      const rule = clean(key, incoming?.[key]);
      if (rule) current[key] = rule;
    }
  } catch {}

  function persist() {
    const url = new URL(location.href);
    if (Object.keys(current).length) url.searchParams.set('preferencias', JSON.stringify(current));
    else url.searchParams.delete('preferencias');
    history.replaceState(history.state, '', url);
  }

  function titleFor(key, value) {
    if (key === 'type') return types[value];
    if (key === 'price') return 'Hasta ' + value + ' €/mes';
    if (key === 'time' || key === 'centerTime') return 'Hasta ' + value + ' min a pie al ' + (key === 'time' ? 'campus' : 'centro');
    if (key === 'zone') return 'Zona ' + value;
    if (key === 'included') return {internet:'Internet incluido', limpieza:'Limpieza incluida', suministros:'Suministros incluidos'}[value];
    return value.map(id => knownResidences.get(id)).join(', ');
  }

  function element(tag, text, props = {}) {
    const node = Object.assign(document.createElement(tag), props);
    if (text) node.textContent = text;
    return node;
  }

  function selectField(label, name, choices, value) {
    const wrapper = element('label', label);
    const select = element('select', '', { name });
    for (const [option, text] of choices) select.add(new Option(text, option));
    select.value = String(value);
    wrapper.append(select);
    return wrapper;
  }

  function show() {
    const step = steps[index];
    const heading = panel.querySelector('#preference-title');
    body.replaceChildren();
    wizard.querySelector('[data-step-back]').hidden = index === 0;
    wizard.querySelector('[data-step-next]').textContent = step ? (editing ? 'Guardar respuesta' : 'Siguiente') : 'Aplicar al comparador';
    wizard.querySelector('[data-step-skip]').hidden = !step;
    panel.querySelector('#preference-progress').textContent = step ? 'Paso ' + (index + 1) + ' de ' + steps.length : 'Revisa tus respuestas';
    heading.textContent = step?.title ?? 'Tus criterios';
    if (!step) {
      body.append(element('p', 'Los requisitos descartan las opciones incompatibles. Las preferencias ordenan las demás por afinidad.'));
      const list = element('ul', '', {className: 'preference-review'});
      for (const [position, {key, title}] of steps.entries()) {
        const rule = draft[key];
        const description = rule ? titleFor(key, rule.value) + ' · ' +
          (rule.mode === 'required' ? 'Requisito' : 'Preferencia ' + rule.weight + '/3') : 'Sin respuesta';
        const item = element('li');
        const text = element('div');
        text.append(element('strong', title), element('p', description));
        const edit = element('button', 'Editar', {type:'button'});
        edit.setAttribute('aria-label', 'Editar ' + title);
        edit.onclick = () => { index = position; editing = true; show(); };
        item.append(text, edit);
        list.append(item);
      }
      body.append(list);
    } else {
      const {key} = step;
      const previous = draft[key];
      body.append(element('p', step.help));
      if (key === 'residences') {
        const finder = element('label', 'Buscar residencia');
        const search = element('input', '', {type:'search', placeholder:'P. ej. Leechgasse'});
        finder.append(search);
        const choices = element('fieldset', '', {className: 'preference-residences'});
        choices.append(element('legend', 'Residencias'));
        for (const [id, name] of [...knownResidences].sort((a,b) => a[1].localeCompare(b[1], 'es'))) {
          const label = element('label');
          label.append(element('input', '', {type:'checkbox', name:'residence', value:id, checked:previous?.value.includes(id) ?? false}), document.createTextNode(name));
          choices.append(label);
        }
        search.addEventListener('input', () => {
          const normalize = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
          const query = normalize(search.value.trim());
          for (const label of choices.querySelectorAll('label')) {
            label.hidden = !normalize(label.textContent).includes(query);
          }
          choices.scrollTop = 0;
        });
        body.append(finder, choices);
      } else {
        const control = form.elements[key];
        if (control.tagName === 'SELECT') {
          const choices = [...control.options].map(o => [o.value, o.value ? o.text : 'Sin elegir']);
          body.append(selectField(key === 'included' ? 'Gasto o servicio' : step.title, 'answer', choices, previous?.value ?? ''));
        } else {
          const label = element('label', key === 'price' ? 'Máximo mensual (€)' : 'Máximo a pie (min)');
          label.append(element('input', '', {name:'answer', type:'number', min:'0', step:'1', value:previous?.value ?? ''}));
          body.append(label);
        }
      }
      const mode = selectField('Cómo usar este criterio', 'mode', [['required','Requisito obligatorio'],['preferred','Preferencia']], previous?.mode ?? 'preferred');
      const importance = selectField('Importancia', 'weight', [[1,'1 · Baja'],[2,'2 · Media'],[3,'3 · Alta']], previous?.weight ?? 2);
      const syncWeight = () => { importance.hidden = mode.querySelector('select').value === 'required'; };
      mode.addEventListener('change', syncWeight);
      syncWeight();
      body.append(mode, importance);
    }
    body.scrollTop = 0;
    heading.focus();
  }

  function saveStep(skip = false) {
    const {key} = steps[index];
    const values = new FormData(wizard);
    const value = key === 'residences' ? values.getAll('residence') : values.get('answer');
    const rule = !skip && clean(key, { value, mode: values.get('mode'), weight: Number(values.get('weight')) });
    if (rule) draft[key] = rule;
    else delete draft[key];
  }

  function open(key) {
    steps = current.zone ? [...defaultSteps, legacyZone] : defaultSteps;
    draft = { ...current };
    for (const sharedKey of sharedKeys) {
      const value = form.elements[sharedKey].value;
      if (!draft[sharedKey] && value) draft[sharedKey] = clean(sharedKey, { value, mode:'required', weight:2 });
    }
    const target = steps.findIndex(step => step.key === key);
    editing = target >= 0;
    index = editing ? target : Object.values(draft).some(Boolean) ? steps.length : 0;
    panel.showModal();
    show();
  }

  openButton.onclick = () => open();
  wizard.querySelector('[data-step-close]').onclick = () => panel.close();
  wizard.querySelector('[data-step-back]').onclick = () => {
    if (steps[index]) {
      if (!wizard.reportValidity()) return;
      saveStep();
    }
    index = editing ? steps.length : index - 1;
    editing = false;
    show();
  };
  wizard.querySelector('[data-step-skip]').onclick = () => {
    saveStep(true);
    index = editing ? steps.length : index + 1;
    editing = false;
    show();
  };
  wizard.onsubmit = event => {
    event.preventDefault();
    if (steps[index]) {
      saveStep();
      index = editing ? steps.length : index + 1;
      editing = false;
      show();
      return;
    }
    const hadZone = Boolean(current.zone);
    current = Object.fromEntries(Object.entries(draft).filter(([,rule]) => Boolean(rule)));
    for (const key of sharedKeys) form.elements[key].value = current[key]?.value ?? '';
    if (hadZone) form.elements.zone.value = current.zone?.value ?? '';
    persist();
    panel.close();
    onApply();
    openButton.focus();
  };

  function resultFor(key, { residence, offer }, value) {
    if (key === 'type') return offer.type == null ? null : offer.type === value;
    if (key === 'zone') return residence.zone == null ? null : residence.zone === value;
    if (key === 'included') return includesService(residence.included, value) ? true : null;
    if (key === 'time' || key === 'centerTime') {
      const minutes = (key === 'time' ? residence.route : residence.centerRoute).minutes;
      return minutes == null ? null : minutes <= Number(value);
    }
    if (key === 'residences') return value.includes(residence.id);
    if (offer.monthly == null || !inPeriod(residence.period)) return null;
    if (offer.monthly > Number(value)) return false;
    if (offer.from || (offer.max != null && offer.max > Number(value))) return null;
    return true;
  }

  for (const key of [...sharedKeys, 'zone']) if (current[key]) form.elements[key].value = current[key].value;

  return {
    active: () => Object.keys(current).length > 0,
    rule: key => current[key],
    open,
    descriptions: () => Object.entries(current).map(([key, rule]) => ({
      key, text: key === 'residences' && rule.value.length > 1 ? rule.value.length + ' residencias elegidas' : titleFor(key, rule.value),
      mode: rule.mode === 'required' ? 'Requisito' : 'Preferencia ' + rule.weight + '/3'
    })),
    sync(key) {
      if (!current[key]) return;
      const rule = clean(key, { ...current[key], value:form.elements[key].value });
      if (rule) current[key] = rule;
      else delete current[key];
      persist();
    },
    reset() {
      current = {};
      persist();
    },
    evaluate(item) {
      const result = { rejected:false, pendingRequired:[], pendingPreferred:[], contributions:[], score:0, total:0 };
      for (const [key, rule] of Object.entries(current)) {
        const match = resultFor(key, item, rule.value);
        const label = key === 'residences' ? 'Residencia de tu lista' : titleFor(key, rule.value);
        const required = rule.mode === 'required';
        const points = !required && match === true ? rule.weight : 0;
        result.contributions.push({ label, required, match, points });
        if (!required) result.total += rule.weight;
        if (match === true) {
          result.score += points;
        } else if (match === null) {
          (required ? result.pendingRequired : result.pendingPreferred).push(label);
        } else if (required) result.rejected = true;
      }
      return result;
    }
  };
}
