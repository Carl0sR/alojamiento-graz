# Diseño del comparador

La tarea principal es reducir una lista de residencias a opciones que el estudiante pueda consultar. La búsqueda y el precio máximo abren el comparador. El tipo de alojamiento también se muestra en esa primera fila en escritorio. Los filtros menos frecuentes caben en un desplegable y cada filtro activo se puede quitar de forma individual.

La superficie de trabajo usa blanco y verde muy claro. La cabecera verde bosque reúne título, estancia, campus y navegación con iconos Tabler acompañados de texto. El verde marca acciones y los estados pendientes llevan texto y fondo ámbar. Los importes se alinean visualmente con cifras tabulares. Cada modalidad tiene su propio detalle desplegable.

En móvil, las fichas mantienen juntas las modalidades de la misma residencia. La búsqueda y el precio máximo comparten línea. El tipo y los atajos se consultan en «Más filtros» en móvil y quedan visibles en escritorio. «Ir a los resultados» lleva el foco al listado. La referencia al importe mínimo publicado sigue visible y la metodología se consulta en «Cómo se comparan las opciones». Los campos de introducción de texto usan al menos 16 px en pantallas estrechas.

La orientación se abre junto al comparador y mantiene visibles los controles principales. Los tres filtros rápidos se pueden combinar o desactivar y comparten estado con los campos avanzados. La guía se despliega junto al recuento y la metodología. La sección de fuentes usa desplegables para el directorio universitario y los recursos de alquiler.

La cabecera reúne título, estancia, campus y navegación en una barra. En móvil puede distribuirlos en varias líneas y conserva áreas táctiles de 44 px. La fecha de consulta está en Fuentes y criterios.
La búsqueda y los campos principales preceden a los atajos en el orden de lectura y de teclado.

En escritorio, el mapa ocupa el 46 % del área de comparación y sigue visible al recorrer las filas. Su altura se adapta a la ventana. Hasta 1180 px queda plegado encima del listado y se abre desde «Mapa de ubicaciones» o desde la cabecera de una residencia. Así se llega antes a las opciones y el mapa puede usar todo el ancho cuando hace falta.

El asistente lateral presenta cuatro preguntas iniciales, una por paso. Los requisitos, pesos y criterios adicionales se consultan al revisar o editar las respuestas. A pantalla estrecha ocupa todo el ancho, con el contenido desplazable y las acciones accesibles al final. Al aplicar, el resumen de cada criterio queda disponible junto a los filtros y las razones de afinidad aparecen en la fila de cada opción.

Campus y centro aparecen juntos en la cabecera de cada residencia. Los minutos destacan en cifras tabulares y los metros quedan como referencia secundaria. El visor identifica Hauptplatz y permite alternar ambos destinos al seleccionar una residencia. La densidad y el énfasis en las cifras comparables toman como referencia la [guía Data Dashboard](https://github.com/TrustOtc/awesome-mobile-design-md/blob/main/design-md/data-dashboard.md).

En escritorio ancho, el listado, el mapa y el resumen de preferencias comparten una fila. En pantallas estrechas el resumen aparece antes del mapa y el listado. La fila presenta la puntuación en un control desplegable con texto y formas para distinguir niveles y datos pendientes.

Cada ficha reúne una cabecera verde suave y modalidades en blanco, separadas por líneas finas. Las rentas se alinean a la derecha y cada modalidad repite la posición de la afinidad y las acciones. La afinidad usa una insignia con forma, nivel y puntuación, un aviso separado para datos pendientes y un desglose que se abre desde la propia insignia.

La afinidad usa iconos Tabler de contorno para los tres niveles y para datos pendientes. La leyenda y cada insignia incluyen texto visible, y las formas conservan contraste en el modo de colores forzados.

Guardar y Ver fotos son acciones de cada modalidad. Ver mapa aparece una vez por residencia, junto a los trayectos. Las tres acciones combinan texto con iconos Tabler. El marcador cambia a relleno en el estado Guardada. El visor lateral conserva contexto de residencia y modalidad, agrupa las fotos por procedencia y ocupa el ancho disponible en móvil. El foco vuelve a Ver fotos al cerrar.

La cabecera muestra la dirección, los trayectos, la disponibilidad y el acceso al mapa. En móvil, el precio permanece al lado de la modalidad y las dos acciones pasan a una fila táctil y sus controles alcanzan 44 px.

El mapa Leaflet conserva los trayectos y los dos destinos. Las etiquetas muestran la menor tarifa visible y se ocultan cuando se solapan. La etiqueta seleccionada tiene prioridad. Todos los marcadores conservan su nombre y su precio accesibles mediante teclado. El enlace «Ir a la ficha» mueve el foco al nombre de la residencia.

## Navegación de la estancia

Alojamiento, Guía práctica y Agenda son páginas independientes enlazadas mediante navegación común. La página actual se identifica con `aria-current="page"`. Dentro de la guía, el índice da acceso a sus temas. La agenda reúne las reservas de actividades y el Buddy Programme.

Mientras se busca alojamiento, la página de entrada muestra el comparador. Su lista y su mapa usan el ancho disponible en escritorio. La guía usa dos columnas para consultas independientes y limita la longitud de los párrafos a 76 caracteres aproximados para mantener la lectura cómoda. La agenda distribuye los organizadores en columnas según el espacio. En móvil, los contenidos mantienen el orden de lectura y los enlaces principales tienen una altura mínima de 44 px. La [referencia móvil Data Dashboard](https://github.com/TrustOtc/awesome-mobile-design-md/blob/main/design-md/data-dashboard.md) orienta la densidad y el tamaño de los controles.

Cada modalidad presenta baño y cocina en una línea compacta con iconos Tabler del catálogo local de DIKAIO y texto visible. Los datos sin confirmación se identifican en la propia ficha.

Los filtros se abren desde una barra plegable. El listado y el mapa comparten una fila alineada en escritorio y pasan a una columna en pantallas estrechas.

En escritorio el mapa recibe aproximadamente el 60 % del espacio de comparación. Su altura se adapta a la ventana para mostrar el visor y sus controles sin reducir el zoom del navegador.
