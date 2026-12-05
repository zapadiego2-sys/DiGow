# DIGOW — Auditoría integral y plan de evolución

2026-12-05 · Copia del documento [DIGOW — Auditoría integral y plan de evolución](https://claude.ai/artifact/AhFANv4uu2metgKMTdpiWA). Si difieren, la versión del documento es la vigente.

## 1. Resumen ejecutivo

La separación entre cotizador y costos **no se cumple**: es un hallazgo crítico confirmado con evidencia (H01). La pantalla del cotizador oculta los costos, pero todos los costos, precios de compra y factores llegan a su navegador. Esto ocurre porque DIGOW no tiene servidor: es una aplicación que corre completa en el navegador, con datos simulados. Ningún control de permisos actual puede considerarse seguridad.

Las diez mejoras existen en la interfaz: dos se cumplen por completo, siete de forma parcial y una (la separación de roles) falla en lo que más importa. El detalle está en la sección 4.

**Decisión que se pide:** autorizar la Fase 1. Su núcleo es construir un servidor con autenticación real, que entregue a cada rol solo los datos que le corresponden. Sin ese servidor, las fases siguientes mejoran la experiencia, pero no la seguridad.

Hallazgos por gravedad: 3 críticos, 5 altos, 6 medios y 3 bajos (sección 5). Todas las pruebas se hicieron sin guardar datos, sin cambiar configuraciones y sin desplegar.

## 2. Estado actual observado

El sitio publicado corre la versión más reciente del código (commit `4430d18`), pero los enlaces directos siguen devolviendo 404. La auditoría combinó tres fuentes: el sitio público sin iniciar sesión, un recorrido por roles con la misma versión en un equipo local y la lectura del código fuente.

No se inició sesión en digow.onrender.com: la política de esta auditoría no permite escribir contraseñas en un sitio público, aunque sean de prueba. El recorrido local usa el mismo código, así que sus resultados valen para el sitio publicado. No se guardó ningún registro.

| ID | Fecha | Observación | Resultado |
| --- | --- | --- | --- |
| E01 | 2026-12-05 | Entrada por la raíz del sitio público | HTTP 200: carga el formulario de ingreso. |
| E02 | 2026-12-05 | Enlaces directos `/ingresar` y `/cotizaciones/quote-gondola-demo` | HTTP 404 «Not Found». Falta la regla de reescritura en Render. |
| E03 | 2026-12-05 | Contenido del JavaScript público (`assets/index-BJrhLnqO.js`) | Incluye la versión actual, costos de materiales, líneas de costo, la contraseña `demo1234` y los hashes de contraseñas. |
| E04 | 2026-12-05 | Formulario de ingreso local | Ofrece 5 cuentas de prueba: Sofía, Laura, Carlos, Marta y Pedro (analista2@demo.co). |
| E05 | 2026-12-05 | Sesión de Carlos (cotizador): lectura del módulo de datos desde su navegador | Se leen las 11 líneas de costo de «Carrito Demo» y las 4 de «Góndola Demo», ambas de Laura, y el precio de compra y factor de cada material. La sesión es solo `{userId: "user-asesor"}`. |
| E06 | 2026-12-05 | Carlos: listado y editor | Ve solo «Exhibidor Demo». El editor no muestra hoja de costos y queda en solo consulta. |
| E07 | 2026-12-05 | Laura: listado | Ve «Góndola Demo» ($ 6.604.500) y «Carrito Demo» ($ 2.856.000), con acciones de vista para el cliente y duplicar. |
| E08 | 2026-12-05 | Laura en «Góndola Demo», enviada y con flujo terminado | Cantidad, medidas y estado habilitados, con botón Guardar. Sin hoja de costos ni campo de valor unitario; muestra «Valor unitario aprobado: $ 1.850.000». El asesor está bloqueado. |
| E09 | 2026-12-05 | Marta en «Exhibidor Demo», paso Aprobar medidas | Ve y puede editar la hoja de costos, el valor unitario y la sugerencia de costos antes de aprobar las medidas. |
| E10 | 2026-12-05 | Cambio de usuario | Tras cerrar la sesión de Laura en «Góndola Demo», Marta entró directamente a esa misma cotización. |
| E11 | 2026-12-05 | Sofía: administración | Menú con Usuarios, Roles y permisos, Flujos y pasos, Plantillas, Condiciones, Fórmulas y Productos. Hay 4 fórmulas en versión 1, 4 productos y 4 sub-ítems, y 2 plantillas de condiciones en versión 1. |
| E12 | 2026-11-24 | Pruebas automatizadas del repositorio | 610 pruebas pasan, incluidas las de permisos, fórmulas, migraciones y flujo. Prueban el comportamiento en el navegador, no un servidor, porque no existe. |

Las capturas de E07, E09 y E11 están en el equipo del auditor y se adjuntan en la entrega.

## 3. Inventario funcional por rol

Cada rol ve un menú distinto, calculado a partir de sus permisos y no del nombre del rol. Los permisos son configurables desde Roles y permisos.

| Rol | Menú | Qué puede hacer (observado) | Qué no ve |
| --- | --- | --- | --- |
| Cotizador (Laura, Carlos) | Mis tareas, Cotizaciones, Ajustes | Crear cotizaciones eligiendo plantilla. Elegir producto del catálogo y tipo de producto. Escribir medidas con medida estándar y unidad (mm, cm, m), cantidad, sub-ítems, campos del proyecto y condiciones. Enviar a Aprobar medidas. Ver la vista para el cliente con precio. Duplicar. Editar sus cotizaciones cuando el flujo terminó (E08). | Hoja de costos, valor unitario, IVA, utilidad, materiales, importación de Excel y administración. Las cotizaciones de otros asesores (E06). |
| Analista (Marta, Pedro) | Mis tareas, Cotizaciones, Materiales, Ajustes | Ver todas las cotizaciones. Aprobar medidas y aprobar costos, o devolver con motivo. Hoja de costos con líneas por unidad, área, mano de obra, valor directo y fórmula. Cantidades calculadas desde las medidas, sugerencia por historial y sub-ítems sugeridos. Fijar el precio de venta. Catálogo de materiales con unidad y regla de cantidad. Carga masiva por Excel. Importar cotizaciones. | Administración. Reasignar tareas y ver la carga de trabajo. |
| Super admin (Sofía) | Mis tareas, Cotizaciones, Materiales, Admin, Ajustes | Todo lo anterior. Además: usuarios (con cargo), roles y permisos, flujos con pasos y validación por paso, plantillas de cotización (campos, medidas, unidad, medidas estándar, condiciones), condiciones comerciales con versiones, fórmulas con versiones y catálogo de productos y sub-ítems. Cambiar el asesor, reasignar, ver la carga de trabajo y restablecer los datos de prueba. | — |

**Estados.** La cotización tiene un estado comercial (Borrador, Enviada, Aprobada, Rechazada) y, por separado, el paso del flujo: Solicitud → Aprobar medidas → Aprobar costos → Revisión y envío. Al terminar el flujo, la cotización queda como Enviada.

**Documentos y exportaciones.** Solo existe la vista para el cliente, que se imprime o guarda como PDF desde el navegador. No contiene costos, factores, utilidad, sub-ítems ni notas internas. No hay exportación de costos ni descarga de hojas de costos para ningún rol.

## 4. Matriz de cumplimiento de las diez mejoras

Dos mejoras están implementadas y verificadas, siete están parcialmente implementadas y la separación de roles falla en lo esencial. Fuente: recorrido local (E04–E11) y código; «código» indica lo leído en el repositorio sin ejecutarlo en pantalla.

| # | Mejora | Estado | Qué existe | Qué falta |
| --- | --- | --- | --- | --- |
| 1 | Medidas homogéneas | Parcialmente implementada | Una unidad por cotización (mm, cm, m) que viene de la plantilla y se puede cambiar, convirtiendo los valores. Medidas estándar por plantilla, copiables y editables. Medidas obligatorias por plantilla. Medidas derivadas (área, perímetro, volumen) para fórmulas. | Conservar el valor original escrito: al cambiar la unidad se sobrescribe (código). Medidas obligatorias por material, no solo por plantilla. Mostrar las medidas derivadas al usuario. |
| 2 | Asesor autocompletado | Parcialmente implementada | Se llena con el nombre y el cargo del usuario en sesión y queda bloqueado para el cotizador (E08). Solo el permiso «Cambiar el asesor» lo edita. | Validación en servidor: el bloqueo es solo de interfaz y al guardar no se protege el campo (código). Registro de quién cambió el asesor y cuándo. |
| 3 | Unidades administrables | Parcialmente implementada | Cada material define la unidad de su costo (unidad, cm², m², cm lineal, metro lineal) y la regla de cantidad (ancho × alto, superficie de la caja, perímetro, un lado o manual). | Unidad de entrada, unidad base y precisión decimal configurables. Rendimiento y desperdicio como atributos del material: hoy solo se logran con parámetros de una fórmula. Distinguir conversión dimensional de consumo. |
| 4 | Motor de fórmulas | Parcialmente implementada | Fórmulas administrables con variables y parámetros, validadas sin ejecutar código, con vista previa de resultado, versión automática y activación. La línea de costo guarda la fórmula y su versión y la muestra con sus valores. El panel del flujo lista las fórmulas aplicadas. | Asociar fórmulas a productos, materiales, ítems o sub-ítems. Validar compatibilidad de unidades. Separar borrador y publicación. Ocultar al cotizador las fórmulas: hoy viajan en el JavaScript (H01). |
| 5 | Clasificación de productos | Implementada y verificada | Interno, externo o híbrido en el catálogo y en cada ítem (E11). Aprobar medidas exige la clasificación. | Hoy es una etiqueta: no cambia el costeo (H17). |
| 6 | Separación estricta de roles | Parcialmente implementada; falla crítica | La interfaz oculta al cotizador la hoja de costos, el valor unitario, el IVA y la utilidad (E06, E08), y al guardar conserva los costos del analista. | Los costos llegan al navegador del cotizador (H01). Autenticación y permisos solo en el navegador (H02, H03). El cotizador puede alterar cotizaciones ya costeadas (H04, H05). |
| 7 | Condiciones versionadas | Parcialmente implementada | Plantillas de condiciones con versiones que no cambian. Cada edición publica una versión nueva; la cotización conserva la suya y avisa si hay una más reciente (E11). | Vigencias (desde/hasta). Activar o desactivar una versión, no solo la plantilla entera. |
| 8 | Flujo del analista en dos etapas | Parcialmente implementada | Pasos Aprobar medidas y Aprobar costos con validaciones que impiden avanzar con datos faltantes. Registro de quién avanzó y cuándo. Devolución con motivo. Cantidades calculadas desde las medidas, con confirmación. | Bloquear el trabajo económico durante Aprobar medidas (E09). Invalidar costos si cambian las medidas aprobadas (H06). Cola compartida con toma: hoy la asignación es automática. |
| 9 | Sub-ítems con costos y predicción | Parcialmente implementada | Varios sub-ítems por ítem, cada uno con su hoja de costos, que suman al ítem por su cantidad. Apartado «Este ítem puede tener costos en sub-ítems» con sugerencias del historial y del catálogo. El modelo no aprueba nada solo. | Unidad, medidas propias, origen del costo y estado de validación por sub-ítem. Control de doble conteo entre ítem y sub-ítem. Registro de aceptar, ajustar o rechazar (H12, H13). |
| 10 | Administración de ítems, sub-ítems y elegibilidad predictiva | Implementada y verificada | Crear productos y sub-ítems ligados o desligados, cambiar la liga después, desactivar sin perder histórico, marca predictiva por producto y por sub-ítem con efecto comprobado por pruebas automatizadas (E11, E12). | Un sub-ítem solo se liga a un producto. La marca se copia al ítem al elegirlo: cambiarla en el catálogo no afecta cotizaciones existentes. |

## 5. Hallazgos de seguridad y permisos

Los tres hallazgos críticos tienen una sola causa: DIGOW no tiene servidor, así que toda autorización ocurre en el navegador de quien la usa. Ocultar un campo en pantalla no impide leer el dato.

| ID | Gravedad | Hallazgo | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| H01 | Crítica | El cotizador recibe en su navegador todos los costos: líneas de costo de cualquier cotización (también de otros asesores), precio de compra y factor de los materiales, y fórmulas. | E03, E05. Código: el recorte de costos (`withoutCosts` en `src/features/quotes/useQuotes.ts`) solo se aplica al mostrar. | Servidor que entregue a cada rol solo sus campos y registros. Quitar los datos de costos del JavaScript público. |
| H02 | Crítica | La autenticación es simulada. La sesión es un identificador de usuario guardado en el navegador: cambiarlo da acceso como otro usuario, incluido el super admin. La contraseña de prueba se muestra en pantalla y viaja con los hashes en el JavaScript público. | E03, E05. Código: `src/infrastructure/mock/accessRepositories.ts`. Confirmado leyendo el código; no se ejecutó la suplantación. | Autenticación en servidor con sesión firmada. Quitar las cuentas y la contraseña de prueba del sitio público. |
| H03 | Crítica | No hay servidor ni base de datos compartida. Cada navegador tiene sus propios datos: una solicitud de Laura nunca llega al equipo de Marta, y ningún permiso se valida fuera del navegador. | Código: no hay llamadas de red a una API; `README.md` lo documenta como datos simulados. | Backend con API y base de datos, que valide permisos, pasos del flujo y asesor en cada operación. |
| H04 | Alta | El cotizador puede cambiar la cantidad, las medidas y el estado de una cotización ya costeada y enviada, y guardarla. El total cambia sin revisión del analista. | E08. Código: `canEditQuote` en `src/domain/quoteAccess.ts` deja editar al creador cuando el flujo terminó. | Bloquear la edición de cotizaciones con costos aprobados; un cambio abre una revisión nueva. |
| H05 | Alta | Duplicar una cotización aprobada crea una copia sin flujo que conserva precios y costos. El cotizador puede editarla y presentarla al cliente sin pasar por el analista. | E07 (botón visible). Código: `toDuplicateDraft` en `src/domain/quote.ts`. | La copia nace sin precios aprobados y entra al flujo desde Solicitud. |
| H06 | Alta | Cambiar las medidas después de aprobarlas no invalida los costos ni la aprobación económica. | Código: no existe lógica de invalidación en dominio ni repositorios. | Invalidar costos y aprobaciones afectadas al cambiar medidas aprobadas, y volver a Aprobar medidas. |
| H07 | Alta | Durante Aprobar medidas, el analista ya puede editar la hoja de costos y fijar el precio. | E09. | Hoja de costos en solo lectura hasta aprobar las medidas. |
| H08 | Alta | El asesor solo está protegido en la interfaz: al guardar no se valida y su cambio no queda registrado. | E08 (bloqueado en pantalla). Código: `mergeRestrictedEdit` no protege `managerName`. | Asignarlo en el servidor desde la sesión y registrar cada cambio autorizado. |
| H10 | Media | El cotizador cambia a mano el estado comercial (Borrador, Enviada, Aprobada, Rechazada). | E08. | El estado lo cambian el flujo y los roles autorizados. |

Los demás hallazgos medios y bajos (H09, H11–H17) son funcionales o de experiencia y están en las secciones 4 y 6.

## 6. Auditoría UI/UX

La identidad visual es consistente: tokens de diseño únicos, tablas con encabezado azul, panel ámbar "Interno" para todo dato de costo y badges de estado con texto. Los problemas están en lo que cada rol puede hacer, no en el estilo. No se propone cambiar el diseño general.

| ID | Pantalla | Rol | Problema | Impacto | Evidencia | Solución | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H09 | Cualquier enlace directo | Todos | Recargar o abrir un enlace a una pantalla interna devuelve «Not Found». | Se pierden los enlaces compartidos y cada recarga saca al usuario. | E02 | Regla de reescritura `/*` → `/index.html` en Render (ya documentada en el README). | Media |
| H11 | Admin → Fórmulas | Super admin | Una fórmula no se asocia a productos ni materiales y no valida unidades. | El analista elige entre todas las fórmulas; puede aplicar una a la unidad equivocada. | E11, código | Asociación opcional fórmula ↔ material o producto, y validación de unidades. | Media |
| H12 | Editor → Sub-ítems | Analista | Un sub-ítem no tiene unidad, medidas, origen del costo ni estado; nada avisa si un costo se cuenta en el ítem y en el sub-ítem. | Riesgo de doble conteo y de no saber de dónde salió un costo. | Código | Campos de unidad, origen y estado; aviso de líneas repetidas entre padre e hijo. | Media |
| H13 | Hoja de costos → Sugerencias | Analista | Aceptar o quitar una sugerencia no deja registro, y las no resueltas no bloquean la aprobación. | No hay trazabilidad de qué propuso el modelo y qué decidió el analista. | Código | Guardar la decisión (aceptar, ajustar, rechazar), quién y cuándo; bloquear la aprobación con pendientes. | Media |
| H14 | Admin → Condiciones | Super admin | No hay vigencias ni activación por versión. | No se puede programar unas condiciones nuevas ni retirar una versión puntual. | E11 | Fechas desde y hasta, y estado por versión. | Media |
| H15 | Ingreso tras cerrar sesión | Todos | El siguiente usuario entra a la última página del usuario anterior. | Confunde y muestra datos del anterior si el nuevo tiene acceso. | E10 | Al cerrar sesión, olvidar la ruta de origen. | Baja |
| H16 | Editor → Unidad de las medidas | Cotizador, analista | Cambiar la unidad reemplaza el valor escrito por el convertido; no queda el original. | No se puede auditar qué escribió el cotizador. | Código | Guardar valor original, unidad original y correcciones con motivo. | Baja |
| H17 | Editor y catálogo | Todos | El tipo de producto (interno, externo, híbrido) no cambia nada en el costeo. | La clasificación no aporta al cálculo. | E11, código | Usarla para proponer el tipo de líneas: proveedor y compra en externos, materiales y mano de obra en internos. | Baja |

Otras observaciones:

- El cotizador ve «$ 0» como total de las solicitudes sin costear (E06). Debería decir «Por costear».
- El cotizador ve un selector de estado comercial y puede reescribir condiciones en solicitudes propias; conviene dejarle solo lectura (H10).
- El analista ve la hoja de costos en Aprobar medidas, lo que mezcla las dos etapas (H07).
- Pendiente de verificar en esta ronda: navegación con teclado, contraste medido, lector de pantalla y celular. La versión anterior pasó una revisión de accesibilidad; las pantallas nuevas de administración no.

## 7. Flujo actual frente al flujo aprobado

De los 16 pasos aprobados, 10 existen, 4 existen en parte y 2 no existen: la cola compartida con toma (paso 6) y la aprobación del documento comercial (paso 15).

| Paso aprobado | Hoy | Brecha |
| --- | --- | --- |
| 1. El administrador parametriza | Existe | Faltan vigencias, precisión y asociación de fórmulas. |
| 2. El cotizador crea la solicitud con productos, materiales, medidas y cantidades | En parte | El cotizador no elige materiales: los define el analista en la hoja de costos. |
| 3. Asesor desde la sesión | En parte | Solo en la interfaz (H08). |
| 4. Medidas derivadas | En parte | Se calculan para fórmulas y cantidades, pero no se muestran como medidas. |
| 5. Ingreso a la cola compartida | Existe | Se asigna sola al analista con menos tareas. |
| 6. Un analista la toma | No existe | No hay toma: la asignación es automática, con reasignación por el super admin. |
| 7. El analista valida las medidas | Existe | — |
| 8. Corregir o devolver al cotizador | Existe | La corrección no guarda el valor original ni el motivo (H16). |
| 9. Aprobar las medidas vigentes | En parte | Se aprueban, pero un cambio posterior no invalida nada (H06). |
| 10. Costos por fórmulas | Existe | El analista elige la fórmula en cada línea. |
| 11. Sugerencias del modelo | Existe | — |
| 12. Resolver cada sugerencia | Existe | Sin registro de la decisión (H13). |
| 13. Revisar y aprobar costos | Existe | Se puede costear antes de aprobar medidas (H07). |
| 14. El analista define el precio | Existe | — |
| 15. Generar y aprobar el documento comercial | No existe | La vista para el cliente se genera en el momento; no hay aprobación ni versión del documento. |
| 16. El cotizador consulta el documento aprobado | Existe | Puede editar la cotización después (H04). |

## 8. Matriz de permisos recomendada

Se adopta la matriz del informe preliminar, aplicada en el servidor. La columna «Hoy» muestra el permiso que ya existe en DIGOW y que solo hay que hacer cumplir fuera del navegador.

| Operación | Cotizador | Analista | Administrador | Hoy |
| --- | --- | --- | --- | --- |
| Crear, enviar y consultar solicitud | Propia | Todas las de la cola | Todas | `quotes.create`, `quotes.viewAll` |
| Asignar o cambiar asesor | Automático, sin edición | Sin permiso | Solo con registro del cambio | `quotes.assignAdvisor` (sin registro) |
| Tomar, corregir, devolver y aprobar medidas | Corrige sus devueltas | Las suyas | Libera o reasigna | Responsable del paso; `workflow.manage` |
| Leer o editar costos, fórmulas, márgenes y utilidad | Denegado, también en datos | Sí | Parametriza; expedientes según política | `quotes.costing` (solo interfaz) |
| Resolver sugerencias y aprobar costos | Denegado | Sí, con medidas aprobadas | Sin permiso | Responsable del paso |
| Definir precio de venta | Denegado | Sí | Sin permiso | `quotes.costing` |
| Editar una cotización con costos aprobados | Denegado | Solo reabriendo revisión | Solo reabriendo revisión | Permitido al creador (H04) |
| Duplicar | Sin precios ni costos | Sí | Sí | Copia todo (H05) |
| Cambiar estado comercial | Denegado | Según flujo | Sí | Cualquiera que edite (H10) |
| Documento comercial | Solo lectura del aprobado, con precio | Genera | Según política | Vista para el cliente sin aprobación |
| Aprobar documento | Denegado | Por definir | Por definir | No existe |
| Parametrizar (catálogos, fórmulas, condiciones, flujos) | Denegado | Materiales | Sí | `admin.*`, `materials.manage` |

## 9. Propuesta de arquitectura funcional

No hace falta reconstruir: la lógica de negocio ya está separada de las pantallas y se puede llevar al servidor tal cual. Las pantallas dependen de contratos (`src/domain/ports.ts`), y la implementación se elige en un solo archivo (`src/app/createServices.ts`). Cambiar los repositorios simulados por una API no exige tocar las pantallas.

| Componente | Archivo | Decisión |
| --- | --- | --- |
| Motor del flujo (avanzar, devolver, asignar) | `src/domain/workflow.ts` | Reutilizar en el servidor. |
| Validaciones por paso | `src/domain/gates.ts` | Reutilizar en el servidor; agregar invalidación (H06). |
| Motor de fórmulas | `src/domain/formula.ts` | Reutilizar en el servidor; agregar unidades (H11). |
| Costos, materiales, unidades y cantidades | `src/domain/cost.ts`, `material.ts`, `units.ts`, `autoQuantities.ts` | Reutilizar. |
| Reglas de acceso | `src/domain/access.ts`, `quoteAccess.ts` | Reutilizar como política del servidor; corregir H04, H05 y H10. |
| Vista para el cliente sin costos | `src/domain/clientView.ts` | Reutilizar como respuesta de la API para el documento. |
| Contratos de datos | `src/domain/ports.ts` | Reutilizar; cada contrato pasa a ser un grupo de endpoints. |
| Repositorios simulados y datos semilla | `src/infrastructure/mock/`, `src/infrastructure/seed/` | Reemplazar por la API; dejar la semilla solo para pruebas. |
| Autenticación | `src/infrastructure/mock/accessRepositories.ts`, `src/features/auth/` | Nuevo en el servidor; la pantalla de ingreso se ajusta. |
| Sugerencia por historial | `src/infrastructure/suggestions/HistoricalCostSuggester.ts` | Mover al servidor, que ve el historial de todos. |
| Importadores de Excel | `src/infrastructure/xlsx/` | Pueden seguir en el navegador; el guardado pasa por la API. |
| Cola con toma, documento comercial aprobado, registro de decisiones | — | Nuevo. |

El servidor recorta los datos según el rol antes de responder. Para el cotizador, la API nunca incluye costos, fórmulas ni materiales, ni siquiera en campos ocultos.

## 10. Propuesta de estructura de datos

La estructura actual (`src/domain/quote.ts`) ya guarda en cada cotización copias de lo que no debe cambiar: los pasos del flujo, la versión de la fórmula, la versión de las condiciones y el costo del material. Se propone extenderla, no reemplazarla.

| Entidad | Hoy | Agregar | Regla |
| --- | --- | --- | --- |
| Medida del ítem | Ancho, alto, profundidad y unidad de la cotización | Valor original, unidad original, valor corregido, motivo, usuario, fecha | Un cambio tras la aprobación invalida los costos del ítem. |
| Aprobación de etapa | Evento «avanzó» con usuario y fecha en el historial | Etapa, ítems cubiertos, vigente o invalidada, motivo de invalidación | No hay aprobación de costos vigente sin aprobación de medidas vigente. |
| Línea de costo | Tipo, material, valores; copia de la fórmula y su versión | Origen (manual, fórmula, sugerencia, importación) y estado | Una línea aprobada no se recalcula sola por cambios de catálogo. |
| Sub-ítem | Nombre, cantidad, marca predictiva, líneas de costo | Unidad, medidas propias opcionales, origen, estado | Aviso si una línea del sub-ítem repite el material de una del padre. |
| Sugerencia | No se guarda | Valor sugerido, fuente, decisión (aceptar, ajustar, rechazar), valor final, analista, fecha | Una sugerencia pendiente bloquea Aprobar costos. |
| Documento comercial | No existe (vista generada al momento) | Versión, fecha, aprobador, contenido congelado, vigente o reemplazado | Se invalida si cambian medidas o costos. |
| Versión de condiciones | Contenido, versión, autor, fecha | Vigencia desde y hasta, activa o no | Las cotizaciones conservan su versión. |
| Fórmula | Expresión, parámetros, versión, activa | Unidad de resultado, materiales o productos asociados, borrador o publicada | Solo las publicadas se usan al costear. |
| Cambio de asesor | No se registra | Valor anterior, nuevo, usuario, fecha | Solo con permiso. |

Las migraciones del almacenamiento ya conservan los datos antiguos completando campos vacíos (`src/infrastructure/mock/migrations.ts`). La migración a la base de datos debe seguir la misma regla: nunca recalcular cotizaciones históricas.

## 11. Esquemas de pantallas a ajustar

Seis pantallas cambian; las demás se conservan. Los esquemas parten de los componentes actuales (tarjetas, panel «Interno», indicador de pasos) para no alterar la identidad de DIGOW.

- **Solicitud (cotizador).** Estado del flujo arriba, asesor fijo, productos y medidas. Debajo de cada medida, la medida derivada en solo lectura («2 m²», «1,5 m»). Sin selector de estado comercial ni total en $. Si la solicitud fue devuelta, el motivo aparece encima de los campos que debe corregir. Con costos aprobados, todo queda en solo lectura con el botón «Pedir cambio», que abre una revisión.
- **Cola del analista.** Tabla con estado, fecha, asesor, responsable y botón «Tomar». Si otro analista la tomó antes, aviso «Esta solicitud ya la tomó Pedro; actualiza la lista».
- **Validación técnica (Aprobar medidas).** Por medida: original, corregida (con motivo) y derivada. Acciones «Corregir», «Devolver al cotizador» y «Aprobar medidas». La hoja de costos no aparece, o aparece en solo lectura.
- **Análisis económico (Aprobar costos).** Medidas aprobadas en solo lectura arriba. Hoja de costos por ítem y sub-ítem, con el origen de cada línea. Bloque de sugerencias con «Aceptar», «Ajustar» y «Rechazar» y un contador de pendientes. El botón «Aprobar costos» queda deshabilitado mientras haya pendientes. Precio de venta y «Generar documento».
- **Documento aprobado.** La vista para el cliente actual, más versión, fecha y aprobador. Si las medidas o los costos cambian, una franja indica «Reemplazado por la versión N».
- **Administración.** Agrega vigencias en Condiciones; unidad de resultado, asociaciones y estado borrador o publicada en Fórmulas; y en Materiales, rendimiento, desperdicio y precisión.

## 12. Plan de implementación por fases

Se mantienen las ocho fases del informe preliminar. La Fase 1 cambia de peso: construir el servidor es su núcleo, porque sin él ninguna restricción de rol es real. Las fases 1 a 7 requieren autorización expresa, una por una.

| Fase | Alcance | Depende de | Archivos principales | Datos | Riesgo | Aceptación | Reversión | Complejidad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Auditoría y diagnóstico (este informe) | — | — | Ninguno | Ninguno | Informe aprobado y decisiones de la sección 15 resueltas | — | Media (hecha) |
| 1 | Servidor con API y base de datos; autenticación real; permisos por rol, registro y campo; asesor desde la sesión con registro; quitar datos y cuentas de prueba del sitio público; corregir H01–H05, H08, H10 y la regla de Render (H09) | F0; elegir proveedor (pregunta 1) | Nuevo servidor; `src/app/createServices.ts`; `src/infrastructure/` (repositorios por API); `src/domain/quoteAccess.ts` | Migrar la semilla y crear usuarios reales | Alto: cambia la base técnica | Un cotizador no obtiene costos en ninguna respuesta de la API (prueba sobre la API, no la pantalla) | Mantener la versión actual desplegada en paralelo hasta aceptar | Alta |
| 2 | Medidas originales y corregidas con motivo; medidas derivadas visibles; obligatorias por material; precisión | F1 | `src/domain/units.ts`, `material.ts`, `quote.ts`; `ItemEditor.tsx` | Nuevos campos; los históricos quedan con original = actual | Medio | 100 × 200 cm = 2 m²; 150 cm = 1,5 m; el original se conserva | Leer ambos formatos | Media |
| 3 | Fórmulas con unidades, asociaciones y publicación; condiciones con vigencias; sub-ítems con unidad, origen y estado; uso de la clasificación | F2 | `src/domain/formula.ts`, `conditions.ts`, `catalog.ts`; pantallas de Admin | Versiones nuevas; las aplicadas no cambian | Medio | Una fórmula de m² no se aplica a un material por unidad; una cotización antigua conserva su versión | Desactivar versiones nuevas | Alta |
| 4 | Cola con toma única; costos en solo lectura durante Aprobar medidas; invalidación por cambio de medidas | F1–F3 | `src/domain/workflow.ts`, `gates.ts`; `WorkflowPanel.tsx`; API | Estado de aprobación por etapa | Alto: concurrencia | Dos tomas simultáneas dejan un solo responsable; cambiar una medida aprobada invalida los costos | Volver a asignación automática conservando eventos | Alta |
| 5 | Registro de sugerencias; pendientes bloquean la aprobación; control de doble conteo; predicción en el servidor | F3, F4 | `HistoricalCostSuggester.ts` (al servidor); `CostSuggestions.tsx` | Decisiones de sugerencias | Medio | Ninguna sugerencia pendiente coexiste con costos aprobados; el modelo nunca aprueba | Desactivar el modelo, conservar decisiones | Alta |
| 6 | Documento comercial con versión, aprobación y bloqueo; cotizador en solo lectura | F1, F4, F5 | `clientView.ts`; `ClientQuoteScreen.tsx`; API | Documentos congelados | Medio | El documento no contiene datos internos; el cotizador no lo edita | Suspender nuevas publicaciones, conservar aprobados | Media |
| 7 | Regresión completa, migración de históricos, respaldos y despliegue controlado | Todas | `tests/`; `.github/workflows/deploy.yml`; `render.yaml` | Comparación antes y después | Medio | Históricos idénticos tras migrar; reversión ensayada | Respaldo previo | Alta |

## 13. Casos de prueba y criterios de aceptación

De 16 casos, 8 se ejecutaron (3 fallan), 4 se cubren con pruebas automatizadas del repositorio, 2 quedan propuestos para fases futuras y 2 bloqueados hasta que exista un servidor. Ningún caso guardó datos en el sitio publicado.

| Caso | Criterio de aceptación | Estado | Resultado |
| --- | --- | --- | --- |
| P01 El cotizador no consulta la hoja de costos | No la ve en pantalla ni la recibe en datos | Realizada | **Falla**: no la ve (E06, E08), pero los datos llegan a su navegador (E05) |
| P02 El cotizador no crea ni edita costos | No hay campos de costo ni precio | Realizada | Pasa en pantalla (E08); al guardar se conservan los costos del analista (prueba automatizada) |
| P03 El cotizador no altera una cotización costeada | Solo lectura con costos aprobados | Realizada | **Falla**: edita cantidad, medidas y estado (E08) |
| P04 El cotizador no cambia el asesor | Campo bloqueado y validado al guardar | Realizada | Pasa en pantalla (E08); sin validación al guardar (H08) |
| P05 Separación entre asesores | Carlos no ve las de Laura | Realizada | **Falla en datos**: pasa en pantalla (E06) y falla en datos (E05) |
| P06 No se aprueban costos antes que medidas | El paso de costos solo se abre tras aprobar medidas | Realizada | Pasa en el orden del flujo; los costos sí se pueden editar antes (E09) |
| P07 Separación de menús por rol | Cada rol ve solo sus secciones | Realizada | Pasa (E06, E11) |
| P08 Documento sin datos internos | La vista para el cliente no contiene costos | Realizada | Pasa (prueba automatizada que revisa el HTML completo) |
| P09 Conversiones | 100 × 200 cm = 2 m²; 150 cm = 1,5 m | Automatizada | Pasa en parte: 100 × 200 cm = 2 m² está probado (`tests/domain/formulas.test.ts`); 150 cm = 1,5 m usa la misma conversión, sin prueba propia |
| P10 Fórmulas reproducibles y versionadas | Mismo resultado con los mismos valores; la versión sube al cambiar | Automatizada | Pasa (`tests/domain/formulas.test.ts`, `tests/infrastructure/catalog.test.ts`) |
| P11 Bandera predictiva | Un ítem sin la marca no se usa ni recibe sugerencias | Automatizada | Pasa (`tests/infrastructure/process.test.ts`) |
| P12 Condiciones históricas | Publicar una versión nueva no cambia cotizaciones anteriores | Automatizada | Pasa (`tests/infrastructure/catalog.test.ts`) |
| P13 Invalidación por cambio de medidas | Cambiar una medida aprobada invalida los costos | Propuesta | No implementado (H06); se prueba en la Fase 4 |
| P14 Sub-ítems sin doble conteo | Un material no se suma en el padre y en el hijo | Propuesta | No implementado (H12); se prueba en la Fase 5 |
| P15 Permisos en la API | Cada endpoint niega a cada rol lo que la matriz deniega | Bloqueada | No existe la API |
| P16 Toma concurrente | Dos tomas simultáneas dejan un solo responsable | Bloqueada | No existe la cola ni el servidor |

La regresión general la cubren las 610 pruebas del repositorio (E12): deben seguir pasando en cada fase.

## 14. Archivos y accesos adicionales necesarios

El repositorio completo ya está disponible y se auditó; no faltan archivos de código. Lo que falta es infraestructura y autorizaciones:

- **Panel de Render** del sitio digow, para agregar la regla de reescritura (H09). La hace el responsable; no requiere código.
- **Decisión y acceso al proveedor del servidor y la base de datos** para la Fase 1 (pregunta 1).
- **Un ambiente de pruebas aislado**, con nombre de prueba (por ejemplo, staging), donde se puedan iniciar sesiones y guardar datos de prueba sin tocar el sitio publicado.
- **Autorización expresa** para cada fase de la 1 a la 7, y para cualquier prueba que guarde datos.
- **Ejemplos reales anonimizados** de fórmulas, rendimientos y desperdicios del Excel actual, para validar el motor de fórmulas y las unidades (Fases 2 y 3).

## 15. Preguntas pendientes para el responsable del negocio

La pregunta 1 bloquea la Fase 1; las demás se pueden responder mientras avanza.

1. ¿Qué servidor y base de datos se usarán, y quién los paga y administra? Por ejemplo, un servicio web y una base de datos Postgres en el mismo Render.
2. Mientras no exista el servidor, ¿se retiran del sitio público las cuentas y la contraseña de prueba, o queda como demostración sabiendo que no protege nada?
3. ¿Quién aprueba y publica el documento comercial: el analista que costeó, otro analista o un jefe?
4. ¿El cotizador puede descargar el documento aprobado en PDF, o solo verlo?
5. ¿Hay reglas comerciales vigentes: margen mínimo, descuentos por cantidad, redondeo del precio?
6. ¿Quién puede liberar o reasignar una solicitud ya tomada por un analista?
7. Cuando el cotizador corrige una solicitud devuelta, ¿vuelve al mismo analista o a la cola?
8. Si se invalida un documento ya enviado al cliente, ¿sigue vigente hasta emitir la nueva versión?
9. Si la marca predictiva del ítem y la de su sub-ítem difieren, ¿cuál manda?
10. ¿El cotizador debe elegir materiales en la solicitud (paso 2 del flujo aprobado), o solo productos y medidas?
11. ¿El tipo de producto (interno, externo, híbrido) debe cambiar cómo se costea? ¿Cómo?
12. ¿Quién registra que el cliente aprobó o rechazó la cotización?
