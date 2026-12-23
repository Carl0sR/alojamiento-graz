# Alojamiento estudiantil en Graz

Comparador en español para un intercambio del 1 de febrero al 31 de julio de 2027. El destino común es el edificio principal de la Karl-Franzens-Universität Graz, Universitätsplatz 3, 8010 Graz.

## Uso

Desde la raíz del repositorio, ejecuta `python3 -m http.server 8765` y abre [la vista local](http://127.0.0.1:8765). El sitio es estático y no requiere compilación. Se sirve por HTTP para cargar el catálogo JSON.

- **Operativo.** Búsqueda sin distinción de mayúsculas ni tildes, filtros combinables, contador de resultados, fichas desplegables, ordenación, mapa y selección guardada en el navegador. El estado sin resultados permite restablecer los filtros.
- **Datos publicados.** El catálogo recoge residencias de la [guía de intercambio](https://orientation.uni-graz.at/de/planning-the-arrival/housing/) y del [directorio universitario](https://www.uni-graz.at/en/study/studying-at-the-university-of-graz/accommodation/), además de sedes adicionales publicadas por los operadores consultados. Cada ficha incluye la fuente, fecha, vigencia y acceso a reserva o contacto. La tabla distingue disponibilidad y duración contractual. Los filtros numéricos excluyen los valores pendientes. El límite de precio se aplica al mínimo indicado en rangos y precios «desde».
- **Trayectos.** Las rutas con medida proceden de Valhalla en modo peatonal y enlazan con OpenStreetMap. Se parte de una entrada identificada cuando se conoce. En los demás casos se mide desde el punto transitable asociado a la dirección en OpenStreetMap. Si una residencia ocupa varios portales, se identifica cuál se ha usado. La ficha y el visor indican el origen y ambos tipos de ruta cuentan igual en los filtros, el orden y la afinidad. Solo se conserva `null` si la dirección no se puede localizar o el motor no devuelve una ruta utilizable.
- **Pendiente de confirmación.** Las plazas, fechas contractuales y coste final de los seis meses requieren oferta del operador. Se conserva `null` para el total cuando no puede acreditarse el importe completo. Las recomendaciones son candidatas para solicitar oferta. Los datos no se actualizan automáticamente y la web no tramita reservas.
- **Demostrativo.** El sitio usa datos de la investigación y no incluye fichas de muestra.
- **Alojamiento público.** [GitHub Pages](https://carl0sr.github.io/alojamiento-graz/) publica desde la raíz de la rama `main`.

El mapa usa Leaflet 1.9.4 y teselas de OpenStreetMap. La tabla, los filtros y la selección siguen disponibles si falla la conexión cartográfica. Cada ubicación ofrece un enlace externo.

## Mantener el catálogo

Edita `data.json`. Usa un identificador estable para cada residencia y modalidad, conserva las referencias a las fuentes y actualiza la fecha de consulta. Si el operador confirma una plaza, registra las fechas exactas únicamente tras comprobar febrero y julio. Anota si el cargo es fijo, mensual o condicional. Separa la fianza reembolsable del coste y deja `null` ante un importe sin respaldo. Si incorporas una medición peatonal, registra el punto de partida, el destino, el motor, la fecha, la distancia y la duración del servicio. Para un origen por dirección, conserva el elemento de OpenStreetMap y el desplazamiento del inicio transitable respecto a la coordenada consultada.

## Publicación

GitHub Pages sirve los archivos estáticos desde la raíz de `main`. El archivo `.nojekyll` indica que se publican tal como están. Si se incorpora OpenAI Sites en el futuro, prepara su carpeta de salida estática con `index.html`, `style.css`, `app.js` y `data.json`.

## Comprobaciones de entrega

Se probó en Chromium a 1440 × 1000 y con emulación táctil de iPhone 13. Se revisaron filtros abiertos, textos largos en fichas, orden de rutas y precios, selección guardada después de recargar, marcadores y trazado sobre el mapa, contador, eliminación de filtros y pantalla sin coincidencias. Se comprobaron los destinos y el modo peatonal de los enlaces de ruta. Los enlaces de KHG, las condiciones de OeAD y algunos recursos de ÖJAB devolvieron restricciones HTTP o de certificado en el control directo. Se conservaron las referencias oficiales que pudieron contrastarse mediante el buscador y el directorio universitario.

## Orientación para elegir

La guía desplegable del comparador relaciona estancia, llegada, presupuesto, fianza, espacios compartidos y solicitud con los controles correspondientes. Los filtros rápidos de habitación individual, trayectos medidos de hasta 15 minutos y estancia flexible o Erasmus se combinan con los demás filtros y se sincronizan con los campos y las etiquetas activas. La sección de fuentes enlaza los dos directorios de residencias y documenta la correspondencia con los operadores del directorio universitario. Los portales de alquiler y asesoramiento se enlazan como recursos externos.

En móvil, la cabecera prioriza el periodo y la dirección del campus para acercar la búsqueda a la primera pantalla. La fecha de consulta del catálogo está en Fuentes y criterios.



## Asistente de preferencias

El asistente empieza con cuatro preguntas opcionales sobre presupuesto, privacidad y tiempo a pie al campus y al centro. En «Tus criterios» puedes editar cada respuesta, quitarla o abrir «Requisito e importancia». Las respuestas nuevas empiezan como preferencias de peso medio. «Otros criterios» permite añadir gastos incluidos o residencias concretas. Aplicar guarda los criterios en la URL de la consulta. Los campos compartidos del formulario siguen siendo editables y conservan la prioridad asignada. Restablecer elimina también los criterios del asistente.

Un requisito incompatible excluye la opción. Un requisito sin datos suficientes deja la opción visible como pendiente de verificación. Para el presupuesto, se considera pendiente una tarifa sin vigencia aplicable, un precio «desde» que entra en el límite o un rango que lo rebasa. La afinidad suma los pesos de las preferencias comprobadas y muestra la puntuación sobre el total posible. Las preferencias pendientes no suman puntos. Al ordenar por afinidad, las opciones con requisitos pendientes aparecen después de las opciones que cumplen los requisitos, y cada grupo se ordena por puntos. El estado de plaza se consulta por separado. Si la ficha no aclara si un servicio está incluido, ese criterio queda pendiente. El código postal sigue disponible en los filtros avanzados y las consultas anteriores conservan la zona que tuvieran guardada.

## Campus y centro histórico

La tabla y el mapa distinguen el trayecto al campus del trayecto a Hauptplatz, la plaza principal del casco histórico. La cercanía a cualquiera de los dos destinos se puede usar por separado como requisito o preferencia. El selector de destino del mapa alterna el trazado para la residencia elegida. Los trayectos medidos hacia Hauptplatz usan el entorno de la fuente del archiduque Johann como punto de llegada, con el mismo criterio de partida por entrada o dirección que para el campus. Las opciones con medición pendiente conservan enlace por dirección y valores en `null`.

Al aplicar preferencias, el resumen común muestra sus pesos y permite volver a editarlos. Cada fila indica el nivel y los puntos obtenidos. La leyenda usa alta a partir del 75 %, media desde el 40 % hasta menos del 75 %, y baja por debajo del 40 %. Los datos pendientes se señalan por separado. Abre la puntuación de una fila para consultar las aportaciones y el estado de cada requisito.

En el listado, cada opción y sus condiciones forman un bloque. Abre la insignia de afinidad para ver el desglose. La puntuación y los avisos conservan su significado en la leyenda común.

Los iconos de afinidad y de su leyenda proceden del catálogo local Tabler Icons 3.51.0 de DIKAIO. Se sirven los cuatro SVG originales junto con [su licencia MIT](vendor/tabler/LICENSE).

## Fotos de las residencias

«Ver fotos» abre el visor lateral. Cuando una foto se puede asociar a la modalidad elegida, se muestra antes de la galería general. Cada grupo enlaza a su ficha oficial. Si solo se han verificado fotos generales, se indica en el visor. Si faltan imágenes verificadas, se ofrece el enlace oficial. Las flechas del teclado y los botones Anterior y Siguiente recorren la galería. Escape o Cerrar devuelven el foco al resultado y conservan la posición del listado.

El archivo `photos.json` registra las URLs originales, sus fuentes y la fecha de consulta. Los grupos de modalidad se asignan por el identificador de la opción. Las imágenes se cargan desde el operador al abrir el visor. Los botones del listado usan cuatro SVG de Tabler servidos localmente, incluido el marcador relleno para las opciones guardadas.

## Home4students en Graz · curso 2026/27

El [tarifario oficial, edición de enero de 2026](https://www.home4students.at/wp-content/uploads/2026/03/Home4students-Prices-2026_2027-EN_einseitig.pdf), publica importes mensuales con IVA. Las fichas por sede identifican las modalidades dentro de cada rango.

| Sede | Individuales (€/mes) | Doble (€/persona y mes) |
| --- | --- | --- |
| [Leechgasse 1](https://www.home4students.at/en/our-dormitories/dormitories-graz/dormitory-leechgasse/) | En piso compartido 456; variante, algunas con cama elevada, 468–481; individual 498; individual grande 505 | Sin tarifa publicada |
| [Neutorgasse 46](https://www.home4students.at/en/our-dormitories/dormitories-graz/dormitory-neutorgasse/) | En piso compartido 434 o 450; individual grande 475 | 303 en piso compartido; 314 en habitación doble |

La tarifa incluye mobiliario, calefacción, electricidad, agua caliente, internet, conexión de TV, limpieza, soporte técnico y zonas comunes. La inscripción es gratuita. Se publican 100 € de gestión, limpieza final desde 55 € y una fianza de dos mensualidades. Las tarifas dobles de Neutorgasse son por plaza y se documentan aquí como referencia. El comparador mantiene su alcance de uso exclusivo.

El contrato ordinario de Neutorgasse va del 1 de septiembre al 30 de junio. Julio se tramita como [plaza de verano](https://www.home4students.at/sommerheimplatze/), con plaza y tarifa por confirmar. El catálogo no calcula un total cerrado para las dos sedes porque la limpieza se publica desde un mínimo y Neutorgasse requiere además confirmar julio.

Cada residencia ocupa una ficha con su dirección, disponibilidad, trayectos y acceso al mapa. Cada modalidad tiene su propio precio, afinidad, condiciones, fotos y guardado. Para el orden elegido, la mejor modalidad visible determina la posición de la residencia.

El pin muestra la renta mensual con el importe inferior más bajo entre las modalidades visibles. «Desde» identifica el mínimo de un rango o de una tarifa publicada desde un importe. Al filtrar, se actualizan los pines y los precios. Acerca el mapa para ver las etiquetas que se solapan. Selecciona un pin para consultar el trayecto y usa «Ir a la ficha» para volver a esa residencia.

## Entrada y vistas de la estancia

- `index.html` abre el comparador de alojamiento.
- `guia-erasmus/index.html` reúne trámites, transporte, descuentos, comida y viajes.
- `guia-erasmus/agenda/index.html` reúne actividades, reservas y Buddy Programme.

Cuando el alojamiento esté confirmado, mueve el comparador a `alojamiento.html` en la raíz y convierte `index.html` en una entrada a `guia-erasmus/`. Actualiza los enlaces de alojamiento y el orden de la navegación en las tres vistas. Al mantener el comparador en la raíz del repositorio, sus rutas relativas de recursos y datos siguen funcionando. La agenda conserva su URL directa.

En cada modalidad, el listado indica el uso del baño y la cocina. «Por confirmar» significa que la fuente consultada no permite atribuirlo con seguridad a esa modalidad. Las residencias pueden ofrecer dormitorios individuales en unidades compartidas y apartamentos completos de uso exclusivo dentro del mismo edificio.

«Filtros» y «Asistente» se abren desde la cabecera. Los filtros se actualizan al editar y «Ver resultados» cierra el panel lateral y lleva el foco al listado. Cada criterio activo se puede editar pulsando su texto o eliminar con la cruz. La leyenda se consulta en «Afinidad».

En escritorio, el listado dispone del 56 % del ancho y el mapa del 44 % restante. El mapa ajusta su altura al espacio disponible. Hasta 1180 px, «Ver mapa» abre el visor encima del listado y «Volver a la lista» recupera la ficha de origen. «Ir a la ficha» lleva a la residencia seleccionada en el mapa.

### Consultar Graz durante el intercambio

La guía adapta las tareas a la fecha local de Graz. Puedes elegir otra etapa y marcar tareas. Cuando cambia el periodo natural, la guía vuelve a elegir la etapa según la fecha. La búsqueda incluye las convocatorias de la agenda. Los horarios de grado, las cartas y los trayectos abren sus fuentes externas.

En Agenda, combina tipo y mes o el fin de semana de la semana actual en Graz. Los intervalos de festival pueden incluir días sin sesión. Las convocatorias sin fecha fija se separan de los resultados fechados. La marca guarda el plan en este navegador, sin reservar plaza. Abre la ficha para consultar al organizador. El catálogo es editorial, sin sincronización en tiempo real.

Para actualizar contenido en `guia-erasmus/`, edita las fichas y los establecimientos en `topics.js`, las etapas, lugares y planes en `plans.js` y los enlaces de inscripción en `organizers.js`. Los planes llevan identificador estable, nombre, categoría, organizador, descripción y fuente (índice de organizador, URL o null para el calendario académico). Usa fechas MM-DD de 2027 o déjalas sin indicar si no hay convocatoria fechada. Revisa las fuentes antes de cambiar precios o fechas. Las fichas admiten HTML editorial de confianza. Las dos vistas necesitan JavaScript y comparten `app.js` y `guide.css`. Los datos personales de progreso usan localStorage, clave graz27.

El diseño aprobado, las funciones, las reglas de edición y el estado de la actualización de la agenda se documentan en [Guía de mantenimiento](guia-erasmus/GUIA-MANTENIMIENTO.md).

La sección Reserva reúne los pasos para la oferta de ÖJAB-Haus Steiermark, las condiciones del contrato de muestra, los importes estimados y las comprobaciones pendientes. Sus fuentes y fecha de consulta aparecen en la propia página.
