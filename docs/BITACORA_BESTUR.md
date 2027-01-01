# Bitácora operativa BESTUR

Esta bitácora concentra los cambios digitales y los resultados comerciales de bestur.mx.

## 1. Cambios en páginas

| Fecha | Página / PAGE_CODE | Cambio | Motivo | Estado | Verificación |
|---|---|---|---|---|---|
| 2026-12-31 | Tarifario 2027: HOME, aeropuertos ES/EN, tours ES, traslado Guanajuato ES/EN | Cotejo con catálogo 2027 (págs. 3–4) y ajuste al candidato: Hiace CDMX/AIFA $8,662.50; tour combinado sedán $5,250, Suburban $6,825; importes MXN/USD coherentes | Preparar publicación del 1 de enero sin adelantar vigencia y preservar calendario redondo y suplemento 25 dic–6 ene | Preparado en PR #2, no publicado | 333 comprobaciones numéricas de tarifas, fichas y fechas; sintaxis 39 scripts. Conservados los datos de viñedos locales y sus horas adicionales hasta confirmar nueva base; Monarca sigue cotización personalizada: catálogo 12 h y ficha 11 h, accesos sujetos a operación. Los cambios de main y bitácora se incorporan sin activar el tarifario 2027. |
| 2026-12-28 | Inicio y aeropuertos ES/EN, seis tours ES y regla de alta demanda | Candidato 2027 integrado con la versión actual de main; efectivo, tarjeta/factura y USD redondeados desde la misma tarifa ajustada por fecha; suplemento de $500 para todos del 25 dic al 6 ene inclusive | Preservar cotizadores, retorno, ubicación, pin y reglas vigentes | Preparado y probado, no publicado | PR #2, sin fusionar. 1,341 aserciones DOM y 1,782 aserciones en Chromium local (24/25 dic y 1/6/7 ene; 18 combinaciones de ruta/idioma y siete modalidades de tour, tarifas visibles, previsualizaciones y regreso cruzando fechas). Sin errores de JS o envíos de prueba; no se modificaron tarifas no autorizadas. Revisión final de main, despliegue y verificación pública pendientes para el 1 de enero. |
| 2026-12-11 | Inicio y aeropuertos ES/EN; AICM, BJX y QRO; seis fichas de tours ES | Precios web 2027 en MXN y USD, USD entero a 17; CDMX con referencias directas confirmadas | Unificar fichas y cotizadores con el tarifario | Preparado en rama, no publicado | Se validaron los cálculos de seis fichas de aeropuerto y la sintaxis de JavaScript. Pendiente revisar el flujo en navegador y definir vigencia y cruce con temporada alta. |
| 2026-12-30 | Candidato tarifas 2027 (PR #2) | Reconciliar con el nuevo cotizador principal ES/EN autorizado y fusionado en PR #3 | Conservar redondo por fecha y experiencias, ubicación manual fuera de ciudad, capturas y tarifas 2027 sin adelantar vigencia | Candidato probado, no publicado | 210 aserciones Chromium adicionales (105 ES + 105 EN), 4 aeropuertos × 4 capacidades × 3 fechas, efectivo/tarjeta/USD, regreso que cruza 6/7 enero, captura interceptada y cotización especial; se conservan los cambios del inicio. No se fusionaron las tarifas a main. |
| 2026-12-31 | HOME-ES / HOME-EN | Viaje redondo: el segundo traslado siempre puede elegirse en la misma fecha o después del primero, tanto llegada→salida como salida→llegada; sin fecha máxima. | Corregir selector que bloqueaba fechas posteriores (enero/febrero) | Publicado y verificado | [Commit](https://github.com/crypto3690/Bestur/commit/f0f0113d490134f89bf40e8000d2b41bdc9ab2d6) · [Despliegue](https://github.com/crypto3690/Bestur/actions/runs/53024418588). 14 regresiones de fechas, vuelos y precios por tramo. En vivo ES/EN, salidas del 8 ene con segundo traslado en febrero sin máximo, llegada del 8 ene a febrero, 6→7 ene con suplemento solo del primer tramo ($4,490 efectivo / $5,208 tarjeta, sedán QRO). Fecha anterior rechazada y mismo día permitido; no se enviaron solicitudes ni se alteraron tarifas. [PR 2027](https://github.com/crypto3690/Bestur/pull/2) conserva el mismo arreglo sin fusionarse. |
| 2026-12-24 | Cotizadores y tarifas web de BESTUR ES/EN | Suplemento temporal de $500 MXN por servicio del 25 dic 2026 al 6 ene 2027, según fecha del viaje, para todas las tarifas numéricas publicadas. | Alta demanda; evitar dobles recargos e importes distintos por canal | Publicado y verificado | [Commit](https://github.com/crypto3690/Bestur/commit/b98a98311483bebdcfb6ef96ad4b9c016bccfb79) · [Despliegue](https://github.com/crypto3690/Bestur/actions/runs/51652661401). Sintaxis de 34 scripts y 120 pruebas de límites de fecha y capacidad; en vivo, inicio ES/EN y ficha QRO ES dieron Hiace $4,175 efectivo / $4,843 tarjeta el 28 dic; ficha QRO EN dio sedán $2,495 / $2,894 el 6 ene; tour Guanajuato, Suburban $5,500 / $6,380 el 25 dic. Se comprobó regreso a tarifa base el 7 ene en QRO y tour. Preservadas bases, IVA, recargo previo en dos portadas ES y horas adicionales. Sin envíos de prueba ni fusión del PR 2027. Cotizaciones personalizadas siguen sin importes automáticos. |
| 2026-12-12 | WED-EN | Alinear la portada de bodas en inglés con el diseño de BESTUR en español | Mantener una experiencia visual consistente entre idiomas | Preparado para publicar | Cabecera, tipografías, paleta, collage y tarjetas del diseño original. Fotografías optimizadas sin cambiar el resto del sitio ni los flujos de cotización. |
| 2026-12-12 | WED-EN | Página de bodas en inglés, con flujos de contacto separados para organizadores e invitados | Captar solicitudes en inglés y orientar a cada persona a la cotización correcta | Publicado y verificado | [Página](https://bestur.mx/en/wedding-transportation-san-miguel-de-allende/). Incluye WhatsApp y correo con mensajes distintos, enlace a aeropuertos y cambio de idioma recíproco. Sin cambios de tarifas ni envíos de prueba. Se cotejaron los tres HTML en el sitio público, los cuatro enlaces de contacto y la generación local de eventos. No se comprobó recepción de eventos en producción. |
| 2026-12-12 | GTO-SMA-ES / GTO-SMA-EN | Página de traslado directo en ambos sentidos con regreso opcional, contacto por WhatsApp/correo y precios para viajes desde el 1 de enero de 2027 | Captar solicitudes de traslado sin confundirlas con un tour o con BJX | Publicado y verificado | [ES](https://bestur.mx/traslados/guanajuato-san-miguel-de-allende/) · [EN](https://bestur.mx/en/guanajuato-city-to-san-miguel-de-allende/). Base: fila Ciudad de Guanajuato del Catálogo 2027, pág. 3; se aplicaron las reglas comerciales web. [Despliegue](https://github.com/crypto3690/Bestur/actions/runs/48998136474). Siete archivos públicos cotejados con el repositorio, imagen 200 y prueba local de ida/regreso y ambos canales. Sin solicitudes de prueba; recepción de eventos en producción no validada. |
| 2026-12-12 | Páginas públicas ES/EN: inicio, aeropuertos, tours, flotilla, bodas, viñedos y página de prueba | Simplificar avisos de tarifas y horarios, ocultar el contador referencial de Monarca y retirar instrucciones de carga de imágenes | Mostrar solo información útil al viajero | Publicado y verificado | [Despliegue](https://github.com/crypto3690/Bestur/actions/runs/48995403592). 25 páginas revisadas; el HTML público de las 21 editadas coincide con la versión publicada. Sin cambios en importes, fórmulas, rutas, botones ni campos. No se enviaron solicitudes de prueba. |
| 2026-12-11 | Portadas, aeropuertos y rutas BJX/QRO/AICM en ES/EN; Tours | Cotización de ida y regreso en una solicitud, ofertas de experiencias y página de tours en inglés; corrección de enlaces de Bernal, recorrido a pie, ruta combinada y viñedos | Reducir reinicios del formulario y ofrecer actividades después de abrir el canal de contacto | Publicado y verificado | [Despliegue](https://github.com/crypto3690/Bestur/actions/runs/48900278676). Diez formularios probados sin enviar datos reales, destinos públicos y enlaces corregidos comprobados. No se cambian tarifas ni se integra Google Maps. Sin envíos de prueba. Para ambos tramos, la tarifa visible corresponde al primero y BESTUR cotiza el total. |
| 2026-12-11 | BJX/QRO — inglés | Corregir enlaces ES/EN en encabezado, menú y pie afectados | Mantener la misma ruta al cambiar el idioma | Publicado y verificado | [Despliegue](https://github.com/crypto3690/Bestur/actions/runs/48898957164). Verificados los enlaces públicos y sus destinos en BJX y QRO, en ambos idiomas; AICM ya era correcto. Sin cambios de precios ni cotizador. |
| 2026-12-11 | Inicio, aeropuertos, BJX/QRO/AICM ES/EN | Ubicación de recogida/destino, enlace Maps y tarifa BJX Suburban $2,835 | Evitar cotizaciones incorrectas fuera de la ciudad | Publicado y verificado | [Despliegue](https://github.com/crypto3690/Bestur/actions/runs/48886452939). BJX probado en español e inglés: ciudad $2,835; viñedo a cotizar con Maps. Sin prueba de envío. |
| 2026-09-08 | HOME-ES | Integración de chatbot y atribución | Reunir solicitudes completas y medir origen | En prueba | Pendiente validar publicación |

| 2026-09-08 | /prueba/ — HOME-ES | Conectar eventos existentes del formulario y minibot con receptor Sheets; medir enlaces de correo | Corregir ausencia de transporte en la copia publicada | Publicado en prueba; integración pendiente | Commit 3d35402d023166531e13753fc86800c9f9e3851d; sintaxis JS validada y marcador comprobado en URL pública. POST técnico devolvió página de error de Google Drive, no confirmación JSON. No se acredita registro en Sheets. Home principal sin cambios. |

| 2026-09-08 | /prueba/ — HOME-ES | Identificar botones de WhatsApp por ubicación y envíos del formulario por canal; añadir whatsapp_click al formulario | Separar clics de solicitudes completas | Código actualizado; despliegue pendiente de comprobar | Commit 13ff4386946c46dbef3ac627fe8b7b2f73cb228a; sintaxis JS válida. Conexión del minibot verificada mediante lectura de LEADS y EVENTS; pendiente prueba de cada botón y fecha del minibot. Sin cambios visuales. |

| 2026-09-10 | / — HOME-ES | Publicar en la home la versión de /prueba/ con asistente guiado, folios y envío directo a Sheets de solicitudes y clics WhatsApp/correo | Habilitar captación desde la principal por instrucción del responsable | Publicado; contenido público verificado | Commit 074d5e2dea974def51337e0765fa7dd115a6aed0. Copia exacta de /prueba/index.html (blob b3ad1607635f2d5dfa5d2fd2514b0752b3287a43), sintaxis JavaScript validada. Contenido HTML público de https://bestur.mx/?release=074d5e2 comprobado idéntico al archivo publicado el 10 de septiembre a las 21:35 (México). Se conserva diseño y tarifas. La respuesta opaca del navegador no acredita guardado; no se generaron leads de prueba reales. |

| 2026-10-29 | BJX — español | Actualizar Suburban a $2,835 MXN en tarjeta y cotizador; importe con IVA redondeado a $3,289 MXN conforme al cálculo existente | Tarifa autorizada por responsable | Actualizado en GitHub; despliegue pendiente de verificar | Commit 44393f4abc532566f372df10e21d09fcb05eb88e. Lectura posterior idéntica al cambio preparado; solo tres sustituciones de tarifa. Siguiente paso: comprobar despliegue público. |

| 2026-10-29 | BJX — inglés | Suburban $2,835 MXN efectivo/transferencia y $3,289 MXN con IVA; tarjeta, cotizador y datos estructurados actualizados | Igualar tarifa autorizada en español | Actualizado y verificado en GitHub; despliegue público pendiente | Commit 776dba55171ae37d02e11bb35395848d913af781. Lectura posterior coincide exactamente. Siguiente paso: verificar página pública. |

| 2026-12-30 | Inicio ES/EN — HOME-ES, HOME-EN | Cotizador simplificado en tres bloques: ida/redondo, tarifas por trayecto y experiencias según estancia. Alojamiento y vuelo opcionales; sin campo Maps ni aerolínea. Ubicación fuera de ciudad sujeta a cotización. | Reducir fricción y mejorar venta cruzada sin alterar tarifarios ni contenido SEO | Publicado y verificado (30 dic, 18:35 h) | Pruebas locales Chromium ES/EN de ida, redondo con fechas distintas, aeropuerto y pasajeros alternos, ubicación especial, validación, captura aislada y diseño móvil. EN incorpora registro con esquema existente; no se enviaron solicitudes reales. PR #3 y ajuste en main 21c753f; workflow #269 exitoso. Verificación pública de ambos idiomas y assets 200, con hashes coincidentes; no se enviaron solicitudes. |
| 2026-12-30 | Inicio ES/EN — HOME-ES, HOME-EN | Se oculta el selector de zona y se deja alojamiento opcional; una casilla permite cotizar recorridos fuera de San Miguel ciudad sin importe automático. | Reducir pasos y evitar tarifas incorrectas | Publicado y verificado (30 dic, 18:35 h) | 222 comprobaciones locales ES/EN con tarifas vigentes, ida/redondo, móvil, cotización especial y captura aislada; 216 comprobaciones en candidato 2027. Sin solicitudes reales ni cambios de precios. En producción ES/EN: alojamiento opcional, sin selector de zona, redondo BJX 3–5 ene (2 pax) $4,990 efectivo / $5,788 tarjeta; casilla especial quita precios automáticos. |

## 2. Redes sociales

| Fecha | Canal | Publicación / campaña | Objetivo | Inversión | Resultado | Próximo paso |
|---|---|---|---|---:|---|---|

| 2026-12-31 13:07 (MX) | Facebook e Instagram | Saludo bilingüe Feliz Año Nuevo 2027, imagen con logo BESTUR y Suburban blanca | Agradecimiento y presencia de marca | $0 MXN | Publicado y verificado en Meta Business Suite, publicación cruzada en ambas cuentas; métricas todavía no evaluadas | Revisar alcance e interacción en siguiente corte semanal. |

## 3. Solicitudes web y servicios

La hoja maestra de Google Sheets es la fuente operativa de solicitudes y eventos:

- LEADS: oportunidades comerciales recibidas desde la web.
- EVENTS: comportamiento y acciones realizadas en las páginas.

Estados comerciales:

Lead → Cotizado → Pagado → Confirmado → Realizado

Una solicitud web no confirma por sí sola el servicio. La confirmación se registra únicamente cuando BESTUR envía la confirmación formal con folio y datos operativos definitivos.

## 4. Revisión semanal

Cada viernes revisar:

- solicitudes nuevas;
- folios duplicados;
- páginas que generan más contactos;
- origen de cada contacto;
- solicitudes cotizadas y pagadas;
- servicios confirmados y realizados;
- campañas y publicaciones realizadas;
- cambios pendientes en páginas.

## Regla de actualización

Cada cambio digital debe registrarse con fecha, página o canal, objetivo, estado y resultado. Cada servicio procedente de la web debe conservar su request_id para relacionarlo con WhatsApp, Google Sheets y el seguimiento operativo.
