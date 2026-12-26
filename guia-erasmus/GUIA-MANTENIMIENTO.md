# Guía y agenda de Graz

## Objetivo y alcance

Herramienta cotidiana para un estudiante español de grado, admitido para febrero–agosto de 2027. La residencia de Liebiggasse 4 es provisional. El comparador conserva su entrada y sus datos propios. Guía y agenda tienen rutas independientes y navegación compartida.

## Diseño aprobado en la reconstrucción

La entrada de la guía está organizada por tareas de la etapa y accesos a consultas frecuentes. La ilustración del reloj de Graz, el verde oscuro, los fondos claros, el ámbar para fechas y los iconos Lucide componen la identidad. Los textos de lectura tienen ancho limitado, mientras que en escritorio las consultas relacionadas ocupan la columna lateral. En móvil se apilan y los controles conservan tamaño táctil. Los enlaces contienen texto y las fechas y estados no dependen exclusivamente del color. Penpot conserva las tres alternativas exploradas en el proyecto Graz · Erasmus 2027. No cambiar estos criterios de forma accidental al ampliar contenido.

## Funcionamiento

Las etapas se seleccionan según la fecha de Graz y pueden cambiarse mediante los controles de etapa. La barra indica el progreso de las tareas de la etapa elegida. Las tareas y los favoritos se guardan en localStorage del navegador, clave graz27. Cambiar de navegador o borrar sus datos pierde esa selección. La búsqueda reúne fichas de la guía y planes de agenda. La agenda agrupa las actividades fechadas por mes de inicio. El calendario permite elegir un mes o un día con inicios o fechas puntuales. Los intervalos que coinciden con el periodo seleccionado se incluyen en los resultados. El tipo, el fin de semana y los guardados se pueden filtrar. El calendario se pliega inicialmente en pantallas estrechas. Las convocatorias sin fecha fija se separan de los eventos fechados. Guardar no reserva plaza. Las rutas abren Google Maps con los puntos de referencia, sin tiempos inventados.

Los datos editables están en topics.js para consultas y restaurantes, plans.js para etapas, lugares y planes, y organizers.js para fuentes y reservas. app.js representa ambas vistas y guide.css define los estilos. El HTML editorial debe proceder de fuentes fiables. Las URL y fechas del periodo deben comprobarse antes de publicar. Mantén identificadores estables para que funcionen enlaces y favoritos existentes. No conviertas una fecha de festival en una sesión confirmada ni infieras precio, disponibilidad o requisitos.

## Actualización de la agenda

La agenda actual es editorial y no se actualiza automáticamente. ESN muestra un calendario y remite las reservas a Kide. La agenda universitaria contiene varias páginas y también actividades internas ajenas al estudiante. USI requiere revisar su catálogo de cursos. Estos formatos no garantizan que un lector genérico pueda distinguir título, fechas, cancelaciones, plazas y condiciones.

Una automatización viable debería consultar periódicamente fuentes o calendarios oficiales identificados, almacenar cada dato con su URL y fecha de consulta, filtrar febrero–agosto de 2027, detectar altas, modificaciones y cancelaciones, y generar propuestas para revisión. Debe señalar errores por fuente y conservar los datos anteriores si una consulta falla. Publicar automáticamente exige probar antes un adaptador específico para cada fuente y comprobar que el evento, su enlace y sus fechas se extraen correctamente. Las plazas y los precios deben quedar pendientes cuando el organizador no los publique. No interpretar una lista vacía o inaccesible como cancelación general.

## Comprobaciones al ampliar

Probar las dos vistas en móvil y escritorio, incluida navegación por teclado, búsqueda, filtros combinados, fichas abiertas, enlaces oficiales, rutas y persistencia de tareas y favoritos. Revisar textos largos, contraste y desbordamientos. Comprobar la publicación en GitHub Pages después del push. El comparador no debe modificarse al editar estas vistas.

Desde esta versión GitHub Actions consulta las páginas de Zinzengrinsen, ESN, USI y la universidad los lunes y jueves y registra el resultado en `seguimiento/fuentes.json`. El estado compara el contenido completo de cada fuente, por lo que un cambio puede ser ajeno a actividades. Los errores conservan el último hash conocido. El calendario de ESN debe responder como iCalendar válido. La revisión también puede lanzarse con `workflow_dispatch` o `python scripts/revisar-agenda.py`.

Esta comprobación detecta cambios de página, no extrae actividades ni modifica la agenda pública. Quedan pendientes adaptadores y validación de datos para cada fuente. No interpretar «consultada» como ausencia de novedades para 2027.

Las fichas pueden incorporar una vista previa visual cuando ayude a reconocer un lugar o actividad. Las dos vistas de vídeo actuales enlazan a YouTube y usan miniaturas alojadas por YouTube. Al cargar la guía se solicitan esas miniaturas al proveedor, aunque el vídeo se abre solo al pulsar. El vídeo de Uni Vibes identifica expresamente la edición de 2025. Mantén visibles el origen y el año de cualquier material de referencia y comprueba su uso antes de incorporar fotografías al repositorio.

## Catálogo de ocio

La vista de ocio usa fichas filtrables y un panel de detalle. En las fichas se priorizan nombre, categoría y precio o fecha. El panel conserva las condiciones, rutas, fuentes y vídeos. `ocio.js` construye la vista a partir del contenido de ocio de `topics.js`, por lo que las nuevas entradas deben mantener el patrón de encabezado de sección, lista y título en `strong`. Las imágenes se asignan por nombre en `leisurePhotos`. Para reutilizar una fotografía, documenta autor, origen, licencia y modificaciones, y enlaza su ficha. Las fotografías CC BY-SA se cargan desde Wikimedia Commons y los fotogramas de vídeo desde YouTube. El panel permite recorrer las fichas del filtro con botones Anterior y Siguiente o con las flechas del teclado. Al cerrar el panel se recupera el foco de la ficha de origen. El catálogo y el panel se adaptan a móvil.
