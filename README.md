# Alojamiento estudiantil en Graz

Comparador en español para un intercambio del 1 de febrero al 31 de julio de 2027. El destino común es el edificio principal de la Karl-Franzens-Universität Graz, Universitätsplatz 3, 8010 Graz.

## Uso

Desde la raíz del repositorio, ejecuta `python3 -m http.server 8765 --directory dist` y abre [la vista local](http://127.0.0.1:8765). El sitio es estático y no requiere compilación. Se sirve por HTTP para cargar el catálogo JSON.

- **Operativo.** Búsqueda sin distinción de mayúsculas ni tildes, filtros combinables, contador de resultados, fichas desplegables, ordenación, mapa y selección guardada en el navegador. El estado sin resultados permite restablecer los filtros.
- **Datos publicados.** El catálogo recoge residencias de la [guía de intercambio](https://orientation.uni-graz.at/de/planning-the-arrival/housing/) y del [directorio universitario](https://www.uni-graz.at/en/study/studying-at-the-university-of-graz/accommodation/), además de sedes adicionales publicadas por los operadores consultados. Cada ficha incluye la fuente, fecha, vigencia y acceso a reserva o contacto. La tabla distingue disponibilidad y duración contractual. Los filtros numéricos excluyen los valores pendientes. El límite de precio se aplica al mínimo indicado en rangos y precios «desde».
- **Trayectos.** Las rutas con medida proceden de Valhalla en modo peatonal y enlazan con OpenStreetMap. Se consultaron desde una entrada identificada del inmueble hasta una entrada registrada del edificio principal. La ficha de datos conserva las referencias a ambos nodos, la consulta del motor, los segundos y la geometría. La interfaz muestra minutos redondeados y destaca rutas de hasta 15 minutos. Si la entrada es ambigua, la distancia y el tiempo quedan en `null` y el enlace abre una búsqueda de ruta por dirección. Los valores desconocidos se ordenan al final. Los marcadores de edificios a los que no se pudo asignar una entrada peatonal indican únicamente la ubicación. Si la ubicación también es ambigua, la opción sigue disponible en la tabla y en el selector por dirección.
- **Pendiente de confirmación.** Las plazas, fechas contractuales y coste final de los seis meses requieren oferta del operador. Se conserva `null` para el total cuando no puede acreditarse el importe completo. Las recomendaciones son candidatas para solicitar oferta. Los datos no se actualizan automáticamente y la web no tramita reservas.
- **Demostrativo.** El sitio usa datos de la investigación y no incluye fichas de muestra.
- **Previsto.** Activación en Sites al identificar el Site con el enlace que facilite Carlos.

El mapa usa Leaflet 1.9.4 y teselas de OpenStreetMap. La tabla, los filtros y la selección siguen disponibles si falla la conexión cartográfica. Cada ubicación ofrece un enlace externo.

## Mantener el catálogo

Edita `dist/data.json`. Usa un identificador estable para cada residencia y modalidad, conserva las referencias a las fuentes y actualiza la fecha de consulta. Si el operador confirma una plaza, registra las fechas exactas únicamente tras comprobar febrero y julio. Anota si el cargo es fijo, mensual o condicional. Separa la fianza reembolsable del coste y deja `null` ante un importe sin respaldo. Si incorporas una medición peatonal, registra el punto de entrada, el destino, el motor, la fecha, la distancia y la duración del servicio.

## Preparación de Sites

El contenido que se desplegará está en `dist/`. Cuando se facilite el enlace, identifica el proyecto real de Sites, conserva su configuración y registra su identificador en `.openai/hosting.json` con `static.directory` igual a `dist`. Después, usa el flujo de Sites para empaquetar y desplegar el sitio con ese proyecto. El repositorio no contiene identificadores ficticios ni una URL pública supuesta.

## Comprobaciones de entrega

Se probó en Chromium a 1440 × 1000 y con emulación táctil de iPhone 13. Se revisaron filtros abiertos, textos largos en fichas, orden de rutas y precios, selección guardada después de recargar, marcadores y trazado sobre el mapa, contador, eliminación de filtros y pantalla sin coincidencias. Se comprobaron los destinos y el modo peatonal de los enlaces de ruta. Los enlaces de KHG, las condiciones de OeAD y algunos recursos de ÖJAB devolvieron restricciones HTTP o de certificado en el control directo. Se conservaron las referencias oficiales que pudieron contrastarse mediante el buscador y el directorio universitario.
