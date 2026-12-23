# Diseño del comparador

La tarea principal es reducir una lista de residencias a opciones que el estudiante pueda consultar. La búsqueda y el precio máximo abren el comparador. El tipo de alojamiento también se muestra en esa primera fila en escritorio. Los filtros menos frecuentes caben en un desplegable y cada filtro activo se puede quitar de forma individual.

La superficie de trabajo usa blanco y verde muy claro. La cabecera verde bosque reúne título, estancia, campus y navegación con iconos Tabler acompañados de texto. El verde marca acciones y los estados pendientes llevan texto y fondo ámbar. Los importes se alinean visualmente con cifras tabulares. Cada modalidad tiene su propio detalle desplegable.


La orientación se abre junto al comparador y mantiene visibles los controles principales. Los tres filtros rápidos se pueden combinar o desactivar y comparten estado con los campos avanzados. La guía se despliega junto al recuento y la metodología. La sección de fuentes usa desplegables para el directorio universitario y los recursos de alquiler.

La cabecera reúne título, estancia, campus y navegación en una barra. En móvil puede distribuirlos en varias líneas y conserva áreas táctiles de 44 px. La fecha de consulta está en Fuentes y criterios.
La búsqueda y los campos principales preceden a los atajos en el orden de lectura y de teclado.


El asistente lateral presenta cuatro preguntas iniciales, una por paso. Los requisitos, pesos y criterios adicionales se consultan al revisar o editar las respuestas. A pantalla estrecha ocupa todo el ancho, con el contenido desplazable y las acciones accesibles al final. Al aplicar, el resumen de cada criterio queda disponible junto a los filtros y las razones de afinidad aparecen en la fila de cada opción.

Campus y centro aparecen juntos en la cabecera de cada residencia. Los minutos destacan en cifras tabulares y los metros quedan como referencia secundaria. El visor identifica Hauptplatz y permite alternar ambos destinos al seleccionar una residencia. La densidad y el énfasis en las cifras comparables toman como referencia la [guía Data Dashboard](https://github.com/TrustOtc/awesome-mobile-design-md/blob/main/design-md/data-dashboard.md).


Cada ficha reúne una cabecera verde suave y modalidades en blanco, separadas por líneas finas. Las rentas se alinean a la derecha y cada modalidad repite la posición de la afinidad y las acciones. La afinidad usa una insignia con forma, nivel y puntuación, un aviso separado para datos pendientes y un desglose que se abre desde la propia insignia.

La afinidad usa iconos Tabler de contorno para los tres niveles y para datos pendientes. La leyenda y cada insignia incluyen texto visible, y las formas conservan contraste en el modo de colores forzados.

Guardar y Ver fotos son acciones de cada modalidad. Ver mapa aparece una vez por residencia, junto a los trayectos. Las tres acciones combinan texto con iconos Tabler. El marcador cambia a relleno en el estado Guardada. El visor lateral conserva contexto de residencia y modalidad, agrupa las fotos por procedencia y ocupa el ancho disponible en móvil. El foco vuelve a Ver fotos al cerrar.

La cabecera muestra la dirección, los trayectos, la disponibilidad y el acceso al mapa. En móvil, el precio permanece al lado de la modalidad y las dos acciones pasan a una fila táctil y sus controles alcanzan 44 px.

El mapa Leaflet conserva los trayectos y los dos destinos. Las etiquetas muestran la menor tarifa visible y se ocultan cuando se solapan. La etiqueta seleccionada tiene prioridad. Todos los marcadores conservan su nombre y su precio accesibles mediante teclado. El enlace «Ir a la ficha» mueve el foco al nombre de la residencia.

## Navegación de la estancia

Guía y agenda mantienen URL propias y navegación con la página activa subrayada. El verde del Schlossberg y la ilustración del reloj identifican la etapa. Las fechas en ámbar y los iconos verdes distinguen eventos y convocatorias también mediante texto. Las fichas de lectura limitan el párrafo a 70 caracteres aproximados, con otras consultas al lado en escritorio. El móvil conserva acciones de 44 px y apila los grupos.

La comparación de bocetos a 375 y 1280 px y las seis mesas de Penpot dieron prioridad a la entrada por tarea. La cronología servía para la orientación, pero obligaba a situar consultas recurrentes en un mes. Las rutas por origen servían para llegar a clase, pero exigían conocer un destino. La entrada por tareas deja el billete y el horario a una pulsación y admite más contenido mediante búsqueda. Evaluación heurística, sin pruebas con estudiantes.

Referencias de interacción consultadas el 19/12/2026

- [Content First](https://github.com/TrustOtc/awesome-mobile-design-md/blob/main/design-md/content-first.md) e Impeccable para títulos breves, contraste y detalle progresivo. [NomadKit](https://designmd.ai/chef/nomadkit) y [99](https://designmd.app/en/brands/99) para contrastar paletas y acentos. Sin importar kits. Iconos de Lucide con licencia en guia-erasmus/LICENSE-lucide.
- [Todoist](https://www.todoist.com/features) para tareas por momento, [Eventbrite](https://www.eventbrite.com/) para el filtro de fin de semana y [Citymapper](https://citymapper.com/) y [Visit A City](https://www.visitacity.com/) para rutas por lugares. El acceso a horarios retoma la consulta de asignaturas de Studo, sin acceso a cuentas universitarias.

Mientras se busca alojamiento, la página de entrada muestra el comparador. Su lista y su mapa usan el ancho disponible en escritorio.

Cada modalidad presenta baño y cocina en una línea compacta con iconos Tabler del catálogo local de DIKAIO y texto visible. Los datos sin confirmación se identifican en la propia ficha.

«Filtros» y «Asistente» se abren desde la cabecera. Los filtros se actualizan al editar y «Ver resultados» cierra el panel lateral y lleva el foco al listado. Cada criterio activo se puede editar pulsando su texto o eliminar con la cruz. La leyenda se consulta en «Afinidad».

En escritorio, el listado dispone del 56 % del ancho y el mapa del 44 % restante. El mapa ajusta su altura al espacio disponible. Hasta 1180 px, «Ver mapa» abre el visor encima del listado y «Volver a la lista» recupera la ficha de origen. «Ir a la ficha» lleva a la residencia seleccionada en el mapa.

En «Comer», las secciones agrupan comida rápida, menús con descuento y almuerzos de restaurante. Las fichas mantienen el orden de plato, precio, carta y mapa. En pantallas estrechas los grupos se apilan y los enlaces conservan un área táctil de 44 px. Los mapas parten de Liebiggasse 4, señalada como dirección provisional.

Reserva presenta las acciones de aceptación y pago en orden, junto a un resumen económico y detalles desplegables. En móvil el resumen precede a los pasos.

Reserva reúne los pasos y las condiciones en la misma sección. En escritorio, los bloques contractuales se distribuyen en dos columnas y los pagos quedan a la derecha. En móvil se apilan y los detalles se abren mediante controles táctiles. Los iconos son Tabler del catálogo local de DIKAIO.

Reserva usa el ancho disponible. Los pasos y los puntos pendientes comparten la primera fila, mientras las condiciones ocupan hasta tres columnas. En móvil se sigue el orden del documento y los controles permanecen ampliables.

La página de reserva presenta las condiciones resumidas en fichas y abre el detalle en un diálogo lateral; en móvil aparece desde abajo. El cierre devuelve el foco al control de origen. Los documentos personales se conservan fuera de la web pública; cada detalle identifica su documento y apartado para consultarlo en la copia recibida.

La reserva usa navegación lateral plegable que selecciona una sola sección y conserva el enlace directo por URL. En escritorio el detalle de condiciones aparece al lado de las fichas; en pantallas estrechas ocupa un panel superpuesto. Al cerrarlo se devuelve el foco y se conserva la posición.
