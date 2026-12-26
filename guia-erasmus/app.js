const $ = (s) => document.querySelector(s),
  agenda = document.body.dataset.view === "agenda",
  base = agenda ? "../" : "./";
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const day = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Vienna",
}).format(new Date());
const current =
  day < "2027-02" ? 0 : day < "2027-03" ? 1 : day < "2027-07" ? 2 : 3;
const join = (items, fn) => items.map(fn).join("");
let data = {};
try {
  data = JSON.parse(localStorage.graz27 || "{}");
} catch {}
function save(key, v) {
  data[key] = v;
  try {
    localStorage.graz27 = JSON.stringify(data);
  } catch {
    $("#status").textContent = "Solo se conservará en esta página.";
  }
}
const tower = `<svg aria-hidden="true" viewBox="0 0 180 140" class="tower">
<circle cx="112" cy="68" r="52" fill="#ffd785"/>
<path fill="#559f89" d="M0 140Q90 62 180 94V140"/>
<path fill="#fff4dd" d="M77 122V60H127V126"/>
<path fill="#e87651" d="M66 54L85 37L89 23L95 20L101 2L108 20L114 23L119 38L138 54Z"/>
<path fill="#123d3b" d="M66 54H138L132 65H72ZM94 25H110V34H94Z"/>
<circle cx="102" cy="85" r="17" fill="#174440"/><path stroke="white" stroke-width="3" d="M102 73V85L111 89" fill="none"/>
<path fill="#087366" d="M0 140Q72 88 180 120V140Z"/></svg>`;
$("header").innerHTML =
  `<div class="bar"><a class="brand" href="${base}">${tower}Graz</a><nav><a href="${base}" ${!agenda ? 'aria-current="page"' : ""}>Guía</a><a href="${base}agenda/" ${agenda ? 'aria-current="page"' : ""}>Agenda</a><a href="${base}../">Alojamiento</a><a href="${base}../reserva/">Reserva</a></nav></div>`;
const main = $("main");
const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const searchIndex = Object.entries(topics)
  .map(([id, [i, t, s, h]]) => [
    id,
    i,
    t,
    s,
    h +
      ({
        rutas: " llegar a clase mapa universidad casa residencia ",
        comer:
          " restaurantes mensa cafetería " +
          food.map((f) => [f.name, f.address, f.dish].join(" ")).join(" "),
        billetes: " bus transporte bono ",
        tramites: " empadronamiento registro ",
        "marketing-en-ingles": " clases asignaturas horario ",
      }[id] || "") +
      (id === "rutas" ? Object.values(places).join(" ") : ""),
  ])
  .concat(
    plans.map(([id, t, s, o, d, k]) => [
      "agenda/#" + id,
      "calendar-days",
      t,
      "Agenda · " + s,
      o + " " + d + " " + (organizers[k] || ""),
    ]),
  );
const row = ([id, i, t, s]) =>
  `<a class="row" href="${id.includes("/") ? id : "#" + id}">${icon(i)}<span>${t}<small>${s}</small></span>${icon("chevron-right")}</a>`;
function home() {
  main.innerHTML = `<div class="heading"><h1>Guía práctica</h1><label class="search">${icon("search")}<input type="search" aria-label="Buscar en guía y agenda" placeholder="Buscar en guía y agenda"></label></div><div id="status" role="status"></div><div id="found" class="tiles"></div>
<div class="layout"><div><section id="tasks"></section><a class="next" href="agenda/">${icon("calendar-days")}<span>Agenda de Graz<small>Encuentros, deporte y excursiones</small></span>${icon("chevron-right")}</a></div>
<div><h2>A mano</h2><div class="tiles">${join(searchIndex.slice(0, 9), row)}</div>
<details id="more"><summary>Más consultas · carnés, contactos y fechas</summary><div class="tiles">${join(searchIndex.slice(9, Object.keys(topics).length), row)}</div></details></div></div>`;
  tasks(data.forPeriod === current ? data.phase : current);
  $(".search input").oninput = (e) => {
    const q = normalize(e.target.value.trim());
    $(".layout").hidden = !!q;
    let hits = q
      ? searchIndex.filter(([id, i, t, s, h]) =>
          q
            .split(/\s+/)
            .every((w) =>
              normalize([t, s, h.replace(/<[^>]*>/g, " ")].join(" ")).includes(
                w,
              ),
            ),
        )
      : [];
    $("#found").innerHTML = join(hits, row);
    $("#status").textContent = q
      ? hits.length
        ? hits.length + " resultados"
        : "Sin resultados. Prueba «tranvía» o «ESN»."
      : "";
  };
}
function tasks(p) {
  const [title, ...list] = phases[p];
  $("#tasks").innerHTML =
    `<div class="hero"><b>FEB – AGO 2027</b><h2>Tu estancia</h2><div class="phase-track" aria-label="Etapa de la estancia">${join(phases, ([name], i) => `<button type="button" data-phase="${i}" aria-pressed="${i === p}"><span class="phase-number">${i + 1}</span><span>${name}</span></button>`)}</div></div>
    <div class="task-heading"><h2>${title}</h2><span id="count" aria-live="polite"></span><progress id="task-progress" max="${list.length}" value="0" aria-label="Progreso de tareas"></progress></div>
    ${join(list, ([t, id]) => `<div class="task"><label><input type="checkbox" ${data[t] ? "checked" : ""} aria-label="Hecho · ${t}"></label><a href="#${id}">${t} ${icon("chevron-right")}</a></div>`)}<small>Progreso guardado en este dispositivo.</small>`;
  function update() {
    const done = list.filter(([t]) => data[t]).length;
    $("#count").textContent = done + " de " + list.length + " tareas hechas";
    $("#task-progress").value = done;
  }
  update();
  document.querySelectorAll("[data-phase]").forEach(button => {
    button.onclick = () => {
      const phase = +button.dataset.phase;
      save("forPeriod", current);
      save("phase", phase);
      tasks(phase);
      $(`[data-phase="${phase}"]`).focus();
    };
  });
  document.querySelectorAll(".task input").forEach(
    (el, i) =>
      (el.onchange = () => {
        save(list[i][0], el.checked);
        update();
      }),
  );
}
function routes() {
  const from = $("#origin").value;
  $("#dest").innerHTML = join(
    Object.entries(places).filter(([n]) => n !== from),
    ([n, address]) => {
      let params = new URLSearchParams({
        api: 1,
        origin: places[from] + ", Graz, Austria",
        destination: address + ", Graz, Austria",
        travelmode: "walking",
      });
      return `<a class="row" href="https://www.google.com/maps/dir/?${params}">${icon("map-pin")}<span>${n}<small>${address}</small></span>${icon("arrow-up-right")}</a>`;
    },
  );
}
function restaurants() {
  const groups = [...new Set(food.map((f) => f.group))];
  $("#restaurants").innerHTML =
    `<label>Tipo de comida <select id="meal"><option value="">Todos</option>${join(groups, (g) => `<option>${g}</option>`)}</select></label><div class="food-groups"></div>`;
  const select = $("#meal");
  function update() {
    $(".food-groups").innerHTML = join(
      groups.filter((g) => !select.value || select.value === g),
      (g) =>
        `<div class="food-group"><h2>${g}</h2>${join(
          food.filter((f) => f.group === g),
          (f) =>
            `<div class="food-card"><h3>${f.name}</h3><p class="food-address">${f.address}</p><p>${f.dish}</p><p class="food-price">${f.price}</p><p class="food-detail">${f.note}</p><div class="food-links"><a href="${f.menu}" aria-label="${f.label} · ${f.name}">${f.label}</a><a href="${f.map}" aria-label="Mapa a pie · ${f.name}">Mapa a pie</a></div></div>`,
        )}</div>`,
    );
  }
  select.onchange = update;
  update();
}

function guide() {
  const hash = location.hash.slice(1),
    key = hash === "primera-semana" ? "calendario-erasmus" : hash;
  if (!Object.hasOwn(topics, key)) {
    home();
    return;
  }
  let [i, t, s, h] = topics[key];
  if (key === "ocio") { leisureView(h); return; }
  main.innerHTML = `<a class="back" href="#">${icon("arrow-left")} Guía práctica</a><div class="layout read"><article class="answer"><h1>${icon(i)}${t}</h1>${key === "rutas" ? `<label>Ruta a pie desde <select id="origin">${join(Object.keys(places), (n) => `<option>${n}</option>`)}</select></label><div id="dest"></div><p>Elige destino para abrir Google Maps. La residencia ÖJAB de Liebiggasse 4 es provisional. Comprueba el aula en <a href="#marketing-en-ingles">Horarios</a>.</p>` : h}
${["billetes", "viajes", "descuentos", "esncard"].includes(key) ? "<small>Tarifas consultadas en diciembre de 2026. Comprueba el precio al comprar.</small>" : ""}</article><aside><h2>Otras consultas</h2>${join(searchIndex.filter(([k]) => k !== key).slice(0, 6), row)}<a class="back" href="#">Todas las consultas →</a></aside></div>`;
  if (key === "comer") restaurants();
  const directs = {
    "inscripcion-marketing": day < "2027-02" ? 0 : 2,
    "erasmus-admitido": day < "2027-02" ? 0 : day < "2027-07" ? 1 : 2,
  };
  if (Object.hasOwn(directs, key))
    document.querySelectorAll(".answer details")[directs[key]].open = true;
  if (key === "rutas") {
    routes();
    $("#origin").onchange = routes;
  }
}
function render() {
  if (agenda) showAgenda();
  else guide();
  document.title = $("h1").textContent + " · Graz 2027";
  $("h1").tabIndex = -1;
  $("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
window.onhashchange = render;
const months = [
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
];
const stamp = (d) => +d.slice(3) + " " + months[+d.slice(0, 2) - 2].slice(0, 3);
function showAgenda() {
  const target = plans.find(([id]) => "#" + id === location.hash);
  let mode = "", selectedDay = "", periodMonth = 2, calendarMonth = day >= "2027-02" && day < "2027-09" ? +day.slice(5,7) : 2;
  main.innerHTML = `<div class="heading"><h1>Agenda</h1><a class="back" href="../#calendario-erasmus">${icon("graduation-cap")} Calendario académico</a></div>
  <div class="agenda-layout"><div class="agenda-main">
    <div class="agenda-tools"><label>Tipo de actividad <select id="kind"><option value="">Todos los tipos</option>${join([...new Set(plans.map(p=>p[2]))],t=>`<option>${t}</option>`)}</select></label>
    <button id="weekend" aria-pressed="false">Fin de semana</button>
    <button id="saved" aria-pressed="false">${icon("bookmark")} Guardados</button></div>
    <div class="agenda-selection"><span id="selection-label"></span><button id="clear-period" hidden>Ver toda la estancia</button></div>
    <div role="status" id="status"></div><div id="timeline"></div>
  </div><aside class="agenda-aside"><details class="calendar-panel"><summary>Calendario</summary><div id="calendar"></div></details>
  <p class="agenda-note">Las fechas de los festivales indican su intervalo general. Consulta las sesiones y plazas en la web del organizador.</p></aside></div>
  <small>Revisión del 19 de diciembre de 2026 · Los guardados se conservan en este dispositivo.</small>`;
  const kind = $("#kind"), saved = $("#saved"), weekend = $("#weekend");
  $(".calendar-panel").open = matchMedia("(min-width:761px)").matches;
  const iso = (m,d) => "2027-" + String(m).padStart(2,"0") + "-" + String(d).padStart(2,"0");
  const only = () => saved.getAttribute("aria-pressed") === "true";
  const overlaps = (p,start,end) => p[6] && "2027-"+p[7] >= start && "2027-"+p[6] <= end;
  const monthEnd = m => new Date(Date.UTC(2027,m,0)).getUTCDate();
  function calendar() {
    const m=calendarMonth, first=(new Date(Date.UTC(2027,m-1,1)).getUTCDay()+6)%7;
    const days=Array.from({length:monthEnd(m)},(_,i)=>i+1);
    $("#calendar").innerHTML = `<div class="calendar-heading"><button id="cal-prev" aria-label="Mes anterior" ${m===2?"disabled":""}>‹</button><strong>${months[m-2]} 2027</strong><button id="cal-next" aria-label="Mes siguiente" ${m===8?"disabled":""}>›</button></div>
    <div class="calendar-grid">${join(["L","M","X","J","V","S","D"],n=>`<span class="weekday">${n}</span>`)}${"<span></span>".repeat(first)}
    ${join(days,d=>{
      const date=iso(m,d), starts=plans.filter(p=>p[6] && "2027-"+p[6]===date && (!kind.value||p[2]===kind.value) && (!only()||data[p[0]]));
      return starts.length ? `<button class="calendar-day has-start" data-day="${date}" aria-label="${d} de ${months[m-2]}, ${starts.length} inicio(s) o fecha(s) puntual(es)" aria-pressed="${selectedDay===date}">${d}</button>`
      : `<span class="calendar-day">${d}</span>`;
    })}</div><p class="calendar-legend"><i></i> Inicio o fecha puntual</p><button id="view-month">Ver ${months[m-2]}</button>`;
    $("#cal-prev").onclick=()=>moveMonth(-1);
    $("#cal-next").onclick=()=>moveMonth(1);
    $("#view-month").onclick=()=>{ mode="month"; periodMonth=calendarMonth; selectedDay=""; weekend.setAttribute("aria-pressed","false"); draw(); revealPeriod("#view-month"); };
    document.querySelectorAll("[data-day]").forEach(btn=>btn.onclick=()=>{
      mode="day"; periodMonth=calendarMonth; selectedDay=btn.dataset.day; weekend.setAttribute("aria-pressed","false"); draw(); revealPeriod(`[data-day="${selectedDay}"]`);
    });
  }
  function focusCalendar(selector) { $(selector)?.focus({preventScroll:true}); }
  function revealPeriod(selector) {
    if (matchMedia("(max-width:760px)").matches) {
      $(".calendar-panel").open=false;
      $("#selection-label").tabIndex=-1;
      $("#selection-label").focus();
    } else focusCalendar(selector);
  }
  function moveMonth(delta) {
    calendarMonth=Math.max(2,Math.min(8,calendarMonth+delta));
    calendar(); focusCalendar(calendarMonth===2?"#cal-next":calendarMonth===8?"#cal-prev":delta<0?"#cal-prev":"#cal-next");
  }
  function weekendRange() {
    const sat=new Date(day+"T12:00Z");
    const weekday=sat.getUTCDay();
    sat.setUTCDate(sat.getUTCDate()+(weekday===0?-1:6-weekday));
    return [sat.toISOString().slice(0,10),new Date(+sat+86400000).toISOString().slice(0,10)];
  }
  function draw() {
    let start="2027-02-01",end="2027-08-31",label="Toda la estancia · febrero–agosto";
    if (mode==="month") {
      start=iso(periodMonth,1); end=iso(periodMonth,monthEnd(periodMonth)); label=months[periodMonth-2]+" 2027";
    } else if (mode==="day") {
      start=end=selectedDay; label=+selectedDay.slice(-2)+" de "+months[periodMonth-2];
    } else if (mode==="weekend") {
      [start,end]=weekendRange(); label="Fin de semana · "+start.split("-").reverse().join("/")+" – "+end.split("-").reverse().join("/");
    }
    const matches=plans.filter(p=>(!kind.value||p[2]===kind.value)&&(!only()||data[p[0]]));
    const dated=matches.filter(p=>overlaps(p,start,end)).sort((a,b)=>a[6].localeCompare(b[6])||a[1].localeCompare(b[1]));
    const other=matches.filter(p=>!p[6]);
    $("#selection-label").textContent=label;
    $("#clear-period").hidden=!mode;
    $("#status").textContent=dated.length+" actividades con fecha · "+other.length+" sin fecha fija";
    const groups=new Map();
    dated.forEach(p=>{
      const group=mode==="month"||mode==="day" ? periodMonth : Math.max(2,+p[6].slice(0,2));
      if (!groups.has(group)) groups.set(group,[]);
      groups.get(group).push(p);
    });
    $("#timeline").innerHTML = (groups.size ? [...groups].map(([m,items])=>`<section class="timeline-month" id="month-${m}"><h2><span>${months[m-2]} 2027</span><small>${items.length} ${items.length===1?"actividad":"actividades"}</small></h2>${join(items,eventCard)}</section>`).join("") : '<p class="agenda-empty">No hay actividades fechadas para esta selección. Prueba otro periodo o tipo.</p>')+
      (other.length ? `<section class="timeline-undated"><h2>Sin fecha fija</h2><p>Consulta la convocatoria con el organizador. Estos planes no tienen fecha asignada en la guía.</p>${join(other,eventCard)}</section>` : "");
    document.querySelectorAll(".mark").forEach(btn=>btn.onclick=()=>{
      const id=btn.dataset.key; save(id,!data[id]); btn.setAttribute("aria-pressed",!!data[id]);
      if (only()) { draw(); saved.focus(); }
    });
    calendar();
  }
  $("#clear-period").onclick=()=>{ mode=""; selectedDay=""; weekend.setAttribute("aria-pressed","false"); draw(); kind.focus(); };
  weekend.onclick=()=>{
    mode=mode==="weekend"?"":"weekend"; selectedDay="";
    weekend.setAttribute("aria-pressed",mode==="weekend"); draw();
  };
  saved.onclick=()=>{ saved.setAttribute("aria-pressed",!only()); draw(); };
  kind.onchange=draw;
  draw();
  if (target) {
    const el=document.getElementById(target[0]);
    if (el) {
      el.open=true;
      requestAnimationFrame(()=>{el.scrollIntoView(); el.querySelector("summary").focus({preventScroll:true});});
    }
  }
}
function eventCard([id, t, c, o, d, k, a, b]) {
  let detail =
    k === null
      ? '<a href="../#calendario-erasmus">Calendario y programa de orientación</a>'
      : typeof k === "number"
        ? organizers[k]
        : `<a href="${k}">Ver fuente oficial ↗</a>`;
  return `<article class="event"><details id="${id}"><summary><span class="date">${a ? stamp(a) + (a !== b ? "<br>– " + stamp(b) : "") : icon({ usi: "bike", buddy: "users", esn: "compass", visitas: "map-pin", zinzengrinsen: "music" }[id])}</span><span><small>${c}</small><strong>${t}</strong><small>${o}</small></span></summary><p>${d}</p>${detail}${id === "styriarte" ? '<a href="https://shop.styriarte.com/">Entradas de Styriarte ↗</a>' : ""}${k !== null ? "<small>Confirma precio y plazas con la organización antes de reservar.</small>" : ""}</details><button class="mark" data-key="${id}" aria-label="Guardar ${t}" aria-pressed="${!!data[id]}">${icon("bookmark")}</button></article>`;
}
render();

