# Changelog

## [0.42.0] - 2026-12-27

### Added

- **feat(`feature-movimientos`):** la generación masiva de archivos bancarios incorpora el **Control de cobertura** (`ControlCoberturaAcreditacionComponent`): consulta `POST /core/acreditacion/archivo/control` con los filtros del período (fecha de pago, salida, dependencia, código y CCI), muestra el total general, el esperado generado por banco (Santander y Otros Bancos) con su diferencia, y lista los faltantes con legajo, apellido y nombre, documento, dependencia, salida, importe neto, motivo, detalle y banco sugerido, con exportación a CSV. Requiere el permiso `movimientos.acreditacion_control.consultar` y se refresca al completarse un job de generación.
- **feat(`feature-movimientos`):** nuevos modelos `ControlAcreditacionRequest`, `ControlCoberturaAcreditacion`, `ControlResumen`, `ControlJob`, `ControlBanco`, `ControlFaltante` y `CoberturaControl` en `movimientos.models.ts`, y método `control(request)` en `AcreditacionArchivoService`.

### Changed

- **feat(`feature-movimientos`):** la modalidad **CCI** ahora es un checkbox visible y editable tanto para Santander como para Otros Bancos, tildado por defecto (`cci = true`), y se envía siempre con el valor elegido al crear el job y al consultar el control de cobertura (antes sólo se mostraba para Otros Bancos y por defecto era `false`).

### Tests

- `acreditacion-archivo.service.spec.ts`: cubre el `POST` a `/core/acreditacion/archivo/control`.
- `archivo-masivo.component.spec.ts`: cubre el valor por defecto de CCI en ambos bancos, la consulta del control con los filtros seleccionados y el envío de `cci: true` en el alta del job.
- `control-cobertura-acreditacion.component.spec.ts`: cubre la alerta de faltantes, el listado de bancos, la tabla de faltantes y la emisión de la acción de analizar.

## [0.41.1] - 2026-12-15

### Fixed

- **fix(`feature-liquidacion`):** en **Liquidación Individual**, el alta de novedades envía `observaciones: ""` cuando el campo está vacío, en lugar de `null`, manteniendo el texto recortado cuando tiene contenido.

### Tests

- `liquidacion-individual.component.spec.ts`: cubre el `POST` de novedad con `observaciones` vacías enviadas como cadena vacía.

## [0.41.0] - 2026-12-15

### Added

- **feat(`feature-liquidacion`):** la carga de **Novedades** por planilla (`.xlsx`) muestra el detalle de los errores bloqueantes devueltos por `POST /api/haberes/core/novedadfile/upload` en un `422`: lista hoja, fila, columna, legajo y código (cuando existen) y motivo de cada error, y mantiene el mensaje general como cabecera. El detalle se limpia al seleccionar otro archivo y al iniciar una nueva operación. Se agregan los modelos `ErrorPlanilla` y `RespuestaErroresPlanilla` en `novedades.models.ts`.
- **chore(`ci`):** se actualizan las versiones de las actions de `.github/workflows/generate-docs.yml`: `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-pages-artifact@v5` y `actions/deploy-pages@v5`.

### Tests

- `novedades.component.spec.ts`: cubre la respuesta `422` con errores bloqueantes de la planilla, el formato del detalle con y sin legajo/código, que no se declare éxito ni avisos, y que el detalle se limpie al seleccionar un archivo nuevo.

## [0.40.1] - 2026-12-13

### Changed

- **chore(`workspace`):** actualización mayor del toolchain del monorepo: **Nx 23.3.0 → 24.1.1** (raíz y todos los paquetes `@nx/*`), **Angular 22.1.8/22.1.9 → 22.3.3** (`@angular/cdk`, `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`, `@angular/platform-browser`, `@angular/router`; `@angular/build`, `@angular/cli`, `@angular-devkit/*` y `@schematics/angular` en `^22.3.1`), **ESLint 9 → 10.17.0** con `@eslint/js ^10.0.1`, `angular-eslint ^22.8.0` y `typescript-eslint ^8.75.0`, **Vitest 4.0.8 → 5.1.2**, **Playwright 1.63 → 1.66.0**, `@tailwindcss/postcss`/`tailwindcss ^4.3.5`, `jsdom ^30.1.3`, `prettier ^3.10.2`, `postcss ^8.5.35`, `@swc/core ^1.16.30` y `@swc-node/register ^1.12.1`. TypeScript permanece en `6.0.3` y `engines.node` en `>=24.15.0`. Se retira `@oxc-project/runtime`, que ya no se declara ni se usa. `package-lock.json` se resuelve completo con las versiones anteriores (`@angular/core 22.3.3`, `nx 24.1.1`, `vitest 5.1.2`, `eslint 10.17.0`).
- **chore(`nx`):** el target `lint` de las 4 apps y de las 25 librerías deja de declarar el executor `@nx/eslint:lint` y pasa a inferirse con `@nx/eslint/plugin` (`cwd: workspaceRoot`) sobre una lista `include` explícita; cada `project.json` conserva sólo las entradas del target (`default`, `^default`, la configuración de ESLint del workspace y `externalDependencies: ["eslint"]`).
- **chore(`nx`):** `nx.json` habilita `affected.legacy: true` para mantener el comportamiento de `nx affected` que usa el CI (`ci.yml`, `deploy-pipeline.yml`) y compacta el formato de `namedInputs`/`targetDefaults`; se retira el `targetDefaults` de `@nx/eslint:lint`, ahora resuelto por el plugin.
- **chore(`nx`):** los targets `serve` de las apps esperan la señal de listo (`readyWhen: { signal: true }`) y los `e2e` (Playwright) esperan la señal y declaran `dependsOn: ["build"]` en lugar de servir sobre un build implícito; `defaultConfiguration` queda declarado dentro de cada target.
- **docs(`workspace`):** `AGENTS.md` documenta el toolchain vigente: Nx 24.1.1, Angular 22.3.3, TypeScript 6.0.3, Vitest 5.1.2 y ESLint 10.17 (antes Nx 23.3.0, Angular 22, Vitest 4).
- **docs:** `README.md` actualiza los badges de Angular (`22.3.3`), Nx (`24.1.1`), Tailwind CSS (`4.3.5`), Vitest (`5.1.2`) y Playwright (`1.66.0`), agrega el badge de ESLint (`10.17.0`, declarado en `package.json` y usado por `eslint.config.mjs`) y actualiza la lista de **Tecnologías**.

## [0.40.0] - 2026-12-08

### Added

- **feat(`feature-recibo-config`):** nueva librería `@haberes/feature-recibo-config` (tag `type:feature`, `scope:liquidacion`) que agrupa la configuración del recibo y su emisión: **Contribuciones**, **Empresa emisora**, **Conciliación F.931**, **Recibo de Haberes**, **Recibos Emitidos**, **Emisión por lote**, **verificación pública** y **portal del trabajador**. Se registra el alias en `tsconfig.base.json` y las rutas lazy en Liquidación.
- **feat(`feature-recibo-config`):** **Recibo de Haberes** (`/consultas/recibo-individual`, `ReciboComponent`): búsqueda estándar de personas (`ui-persona-search` + `ui-persona-exacta`) con `LegajoActivoService`, tipos `MENSUAL`, `SAC`, `VACACIONES` y `AJUSTE`, período con navegación anterior/siguiente, emisión por `POST /core/recibo/{anho}/{mes}/emitir/{legajoId}` (body `{ tipo }`) y descarga del PDF por `GET /report/ui/recibo/pdf/{reciboId}`. La emisión muestra número, estado, neto, contribuciones, hash SHA-256 y código de verificación. El bono existente no se modifica.
- **feat(`feature-recibo-config`):** **Recibos Emitidos** (`/consultas/recibos`, `RecibosComponent`): listado del período por `GET /core/recibo/periodo/{anho}/{mes}` con número, legajo, tipo, estado, neto, contribuciones y código de verificación; la descarga del PDF registra la puesta a disposición con `POST /core/recibo/{reciboId}/entrega` (`medio: PORTAL`).
- **feat(`feature-recibo-config`):** **Emisión por lote** (`/consultas/recibos-lote`, `ReciboLoteComponent`): job asíncrono `POST /core/recibo/lote/{anho}/{mes}` con tipo y `legajoIds`, seguimiento cada 1,5 s por `GET /core/recibo/lote/{jobId}` (estado, total, procesados, emitidos y errores), reintento `POST /core/recibo/lote/{jobId}/reintentar` y descarga de un ZIP con los PDFs por `GET /report/ui/recibo/zip/{jobId}`.
- **feat(`feature-recibo-config`):** **verificación pública y portal del trabajador** en rutas sin sesión: `/verificar-recibo/:codigo`, `/mi-recibo` y `/mi-recibo/:codigo`. `GET /core/recibo/publico/{codigo}` devuelve sólo número, período, tipo, estado y hash SHA-256 (sin datos personales ni importes) y `GET /report/publico/recibo/pdf/{codigo}` descarga el PDF; el portal normaliza el código a mayúsculas y navega a `/mi-recibo/{codigo}`.
- **feat(`feature-recibo-config`):** **Contribuciones** (`/contabilidad/contribuciones`, `ContribucionesComponent` + `ContribucionesService`): catálogo por período en una tabla nueva (`control_contribucion`) separada de Control del Período, con código, nombre, base AFIP (1, 4, 5, 8, 9, 10 o fija), tasa, importe fijo, tipo (legal/convencional/otro), rubro (seguridad social, obra social, INSSJP, ART, sindical, cámara, otro), orden, activo y observación. Expone `GET/PUT /core/contribucion/{anho}/{mes}` (el PUT reemplaza el período), `POST .../seed` (desde Control), `POST .../copiar` (desde el período anterior) y `POST .../validar`; seed y copia piden confirmación si el período ya tiene filas y la pantalla avisa cuando hay cambios sin guardar.
- **feat(`feature-recibo-config`):** **Empresa emisora** (`/contabilidad/empresa`, `EmpresaComponent` + `EmpresaService`): datos del empleador que emite el recibo y el archivo LSD (razón social, CUIT, domicilio, localidad, rutas de logo y certificado, activo), con `GET /core/empresa/actual`, alta `POST /core/empresa` y edición `PUT /core/empresa/{empresaId}`; valida razón social, CUIT de 11 dígitos y domicilio.
- **feat(`feature-recibo-config`):** **Conciliación F.931** (`/contabilidad/conciliacion`, `ConciliacionComponent` + `ConciliacionService`): cálculo por período con `POST /core/contribucion/{anho}/{mes}/conciliar` y `legajoIds` opcionales; compara el total calculado con los totales del Formulario 931, informa diferencia y tolerancia, y lista por legajo las bases 1, 5, 8 y 9, contribuciones y líneas. Estados `OK` (conciliado), `DIFERENCIA` (con diferencia) y `SIN_F931` (sin F.931); no persiste datos.
- **feat(`feature-movimientos`):** la **emisión individual** muestra el **Total a acreditar** de la lista en curso (sumado en centavos, igual criterio que el trailer del archivo) en el encabezado y en el pie de la tabla, y el total del período del legajo preparado (`preparacion.totalAcreditado`). Avisa cuando hay un importe tipeado que todavía no se agregó a la lista, normaliza el valor tipeado y descarta importes no numéricos o no finitos; los importes usan el pipe `umImporte`.
- **feat(`liquidacion`):** seis rutas protegidas nuevas con `authGuard`, `moduloGuard` y `permisoRutaGuard`: `/contabilidad/contribuciones`, `/contabilidad/empresa`, `/contabilidad/conciliacion`, `/consultas/recibo-individual`, `/consultas/recibos` y `/consultas/recibos-lote`; se agregan al menú y a `RUTAS_MIGRADAS`. Las tres rutas públicas de verificación y portal se registran sin guards.
- **feat(`shared-api`):** `rutas-permisos` incorpora la verificación de recibos con semántica OR (`consultas.recibo.ver`, `consultas.recibo.generar` y `liquidacion.recibo.emitir`), la emisión por lote con `liquidacion.recibo.emitir`, el listado con `consultas.recibo.ver`, Contribuciones y Conciliación con `contabilidad.contribucion.ver`/`.gestionar` y Empresa emisora con `contabilidad.empresa.ver`/`.gestionar`.

### Changed

- **refactor(`feature-codigos`):** el ABM de códigos deja de mostrar la columna y el checkbox **ETEC** y de enviar `incluidoEtec`; el backend eliminó el flag `codigo.incluido_etec`.
- **docs(`feature-liquidacion`):** la descripción de la variante **ETEC** del SIJP ahora indica que el tratamiento se aplica a los legajos con **Jubilación Secundario (código 70)**.
- **chore(`workspace`):** se actualizan las skills locales de Nx y CI (`.opencode/skills`): se agregan `nx-cloud-api`, `nx-cloud-cache-investigator` y `nx-cloud-ci-failure-review`, se ajustan `nx-generate` y `nx-workspace`, y `monitor-ci` trata un contador inválido como presupuesto agotado.

### Tests

- `feature-recibo-config`: `contribuciones.service.spec.ts` y `contribuciones.component.spec.ts` cubren período, guardado completo, seed, copia, validación y alta de filas; `empresa.service.spec.ts` y `empresa.component.spec.ts` cubren consulta, alta, edición y validaciones; `conciliacion.service.spec.ts` y `conciliacion.component.spec.ts` cubren cálculo, estado sin F.931 y navegación; `recibo.service.spec.ts` cubre emisión, PDF, listado, entrega, verificación pública, lote, ZIP y PDF público.
- `archivo-individual.component.spec.ts`: total del período al preparar el legajo, acumulación y resta del total de filas, suma en centavos, totales en encabezado y pie, aviso de importe sin agregar, normalización del importe tipeado y rechazo de valores no finitos.
- `apps/liquidacion/src/app/app.routes.spec.ts`: valida que la verificación pública y el portal del trabajador no exigen sesión y que el resto de las rutas mantiene los guards.

## [0.39.0] - 2026-12-03

### Added

- **feat(`feature-liquidacion`):** nueva pantalla **Planilla No Docentes** (`/liquidacion/planilla-no-docentes`, migración de `frmPlNoDocentes.frm`): período con mes/año numéricos y navegación `<` `>`, y dos descargas XLSX independientes de categorías y códigos (`GET /core/planilla-no-docentes/{categorias|codigos}/{anho}/{mes}`).
- **feat(`feature-liquidacion`):** nueva pantalla **Generar SAC** (`/liquidacion/sac`, migración de `frmGeneraSAC.frm`): año, semestre 1/2 y check de adelanto; **Simular** descarga el XLSX (`GET /core/sac/simular/{anho}/{semestre}`) y **Generar** pide confirmación y ejecuta `POST /core/sac/generar/{anho}/{semestre}/{adelanto}` (204). El semestre inicial se calcula correctamente (1 de enero a junio, 2 de julio a diciembre).
- **feat(`feature-liquidacion`):** nueva pantalla **Generar AFIP (SICORE)** (`/liquidacion/afip-sicore`, migración de `frmGenSICORE.frm`): tres variantes (`sicore`, `registral-docente`, `registral-no-docente`), generación por período y descarga del TXT desde Base64 (`GET /core/afip/{variante}/{anho}/{mes}`). Muestra cantidad de registros, legajos omitidos y advertencias.
- **feat(`feature-liquidacion`):** nueva pantalla **Libro Sueldos Digital** (`/liquidacion/libro-sueldos-digital`, migración de `frmGenLSD.frm`): búsqueda estándar de personas (`ui-persona-search` + `ui-persona-exacta`), grupo de legajos con alta/eliminación, **Generar Grupo** y **Generar Todos** (`POST /core/libroSueldo/generate/{anho}/{mes}`; lista vacía = todos los liquidados).
- **feat(`liquidacion`):** las cuatro rutas se registran con `authGuard`, `moduloGuard` y `permisoRutaGuard`, y se agregan a `RUTAS_MIGRADAS` (50/50 opciones del menú; ya no quedan placeholders en Liquidación).
- **feat(`feature-liquidacion`):** `shared/descarga-archivo.ts` centraliza la descarga de Blob y de Base64 para las pantallas nuevas.

### Tests

- `planilla-no-docentes.component.spec.ts`, `sac.component.spec.ts`, `sicore.component.spec.ts` y `libro-sueldos-digital.component.spec.ts` cubren período, navegación, descargas, confirmación de SAC, variantes y omitidos de AFIP, alta/eliminación del grupo y errores. `feature-liquidacion` queda con 100 tests verdes.

## [0.38.1] - 2026-12-01

### Changed

- **chore(`workspace`):** el entorno de desarrollo y CI pasa a **Node.js 24.15+** (mínimo soportado por Angular CLI 22), alineado con la imagen Docker que ya compilaba con `NODE_VERSION=24`. `package.json` declara `engines.node: ">=24.15.0"` y el lockfile refleja el mismo requisito; `ci.yml`, `deploy-pipeline.yml` y `generate-docs.yml` usan `actions/setup-node@v5` con `node-version: '24'`. `AGENTS.md` documenta la nueva versión mínima. El lockfile también registra las dependencias opcionales empaquetadas de `@tailwindcss/oxide-wasm32-wasi` que npm 11 incorpora al refrescar el árbol, sin cambiar versiones ya resueltas.
- **docs:** el badge de Node.js del `README.md` pasa a `24.15+`.

### Fixed

- **fix(`feature-liquidacion`):** las especificaciones de **Liquidación General** y **Liquidación Individual** dejan de fijar el período `2026/11` y derivan año y mes del período en curso, por lo que los endpoints esperados por el `HttpTestingController` coinciden con el par que carga la pantalla al iniciar.

### Tests

- `liquidacion-general.component.spec.ts`: el padrón y las acciones usan el período en curso (`anho`/`mes` calculados desde la fecha actual) en lugar de un período fijo.
- `liquidacion-individual.component.spec.ts`: la ficha, el control y las URLs de ficha usan el período en curso, incluidos los casos de restauración del legajo activo, novedades y antigüedades.

## [0.38.0] - 2026-12-01

### Added

- **feat(`feature-contabilidad`):** nueva pantalla **Generar Imputación Masiva** (`ImputacionMasivaComponent`, ruta `/contabilidad/imputacion-masiva`) para el asiento de sueldos del período. `ImputacionMasivaService` (bajo `API_URL`, por defecto `/api/haberes`) cubre `GET /core/contable/asientoSueldos/periodo/{anho}/{mes}` (acreditación, totales, asiento vigente y diferencias), `POST /preview` para proponer el asiento sin persistir, `POST` a la ruta raíz para generarlo/reemplazarlo, y dos borrados separados: `DELETE /{anho}/{mes}` (sólo el asiento) y `DELETE /imputaciones/{anho}/{mes}` (imputaciones y diferencias del período). La pantalla navega el período con los dos inputs numéricos de mes y año más botones anterior/siguiente, muestra los totales del período (sueldos original, ajustado editable, contribuciones, remunerativo, no remunerativo, neto, asiento y diferencias), permite **Proponer**, **Ajustar** y **Generar** con el balance Debe/Haber y el estado *Cuadrado*/*Descuadrado* (si no cuadra pide confirmación antes de guardar), y edita líneas manuales con `ui-autocomplete` de cuentas contables (`POST /core/cuenta/search/true`). Incluye la tabla de movimientos con totales, la lista de advertencias de la propuesta y la tabla de diferencias de imputación por legajo.
- **feat(`feature-contabilidad`):** la **generación individual** del período se ejecuta como **job asíncrono**: `POST /individuales` devuelve `InicioAsientoSueldosJob` y, si ya hay un proceso en curso, la pantalla se engancha a ese job; el avance se consulta cada 1,5 s (`GET /individuales/jobs/{jobId}`) con barra de progreso, legajos procesados, etapa y errores por legajo, más `POST /individuales/jobs/{jobId}/reintentar` y `/cancelar`. Al completarse recarga el período. También descarga la planilla comparativa de imputaciones (`GET /core/sheet/comparaImputacionSueldos/{anhoDesde}/{mesDesde}/{anhoHasta}/{mesHasta}`) y el cruce del período (`GET /core/sheet/cruceImputaciones/{anho}/{mes}`) como `.xlsx`.
- **feat(`feature-contabilidad`):** `imputacion-masiva.models.ts` incorpora `AsientoSueldosLinea`, `AdvertenciaAsiento`, `AcreditacionPeriodo`, `TotalesSueldosPeriodo`, `EjercicioPeriodo`, `AsientoActual`, `DiferenciaPeriodo`, `AsientoSueldosPeriodo`, `AsientoSueldosPropuesta`, `AsientoSueldosResultado`, `AsientoSueldosPropuestaRequest`, `AsientoSueldosGenerarRequest`, `EstadoAsientoSueldosJob`, `EtapaAsientoSueldosJob`, `AsientoSueldosJob`, `InicioAsientoSueldosJob`, `CuentaContable` y los helpers de período (`mesAnterior`, `mesSiguiente`, `textoPeriodo`, `conceptoPeriodo`).
- **feat(`feature-contabilidad`):** nueva pantalla compartida de **parametrización contable** (`ParametrizacionContableComponent` + `ParametrizacionContableService`) que sirve las tres variantes por `data.tipo` de la ruta: **Cargos** (`categoriaimputacion`, cuentas de sueldos y aportes por categoría), **Cargos con Clase** (`cargoclaseimputacion`, por cargo con clase) y **Códigos** (`codigoimputacion`, sueldos/aportes docente y no docente por código). `CONFIGURACIONES` centraliza título, endpoint, campo identificador, dimensión, etiqueta y cuentas de cada variante. La pantalla carga los catálogos de dependencia, facultad, geográfica y dimensión, busca cuentas con `ui-autocomplete`, lista las filas con facultad/sede/dimensión derivadas de la dependencia, marca **Pendiente** las imputaciones cuya cuenta quedó igual al identificador de la fila (las que genera la imputación individual sin configuración) y **Configurada** el resto, permite alta y edición (el CRUD del backend no tiene DELETE) y filtra por dependencia.
- **feat(`liquidacion`):** cuatro rutas nuevas registradas con `authGuard`, `moduloGuard` y `permisoRutaGuard`: `/contabilidad/imputacion-masiva`, `/contabilidad/imputaciones-cargos`, `/contabilidad/imputaciones-cargos-clase` y `/contabilidad/imputaciones-codigos` (las tres de parametrización con `data: { ...DATOS_MODULO, tipo }`), marcadas como migradas en `RUTAS_MIGRADAS` del menú de Liquidación.
- **feat(`shared-api`):** `rutas-permisos` acepta la clave de **edición** además de la de consulta en las tres rutas de parametrización contable: `contabilidad.imputaciones_cargos.ver` + `.editar`, `contabilidad.imputaciones_cargos_clase.ver` + `.editar` y `contabilidad.imputaciones_codigos.ver` + `.editar` (semántica OR). La pantalla usa `PermisosService.hasPermisoSignal` para habilitar el formulario y el botón de guardado sólo con el permiso de edición, y muestra un aviso a los usuarios de consulta.

### Changed

- **chore(`feature-contabilidad`):** el barril `@haberes/feature-contabilidad` exporta `ImputacionMasivaService`/`ImputacionMasivaComponent` y `ParametrizacionContableService`/`ParametrizacionContableComponent` para las rutas lazy de Liquidación.

### Tests

- `imputacion-masiva.service.spec.ts`: período por año y mes, body del `preview`, generación en la ruta raíz, separación del borrado del asiento y de las imputaciones, alta y consulta del job individual, búsqueda de cuentas por condiciones y descarga de planilla/cruce como blob.
- `imputacion-masiva.component.spec.ts`: carga del período con líneas y diferencias, propuesta con advertencias, generación con el orden del período, cancelación de un asiento descuadrado y arranque del job de generación individual.
- `parametrizacion.service.spec.ts`: listado por el endpoint de cada configuración, alta y actualización con el body del tipo, y carga de catálogos con búsqueda de cuentas.

## [0.37.0] - 2026-11-30

### Added

- **feat(`feature-movimientos`):** la **generación masiva** del archivo de acreditación (Santander y Otros Bancos) pasa a ejecutarse como **job asíncrono**. `AcreditacionArchivoService.crearJob` hace `POST /api/haberes/core/acreditacion/archivo/jobs/{banco}` y la pantalla sigue el job cada 1,5 s con `GET /jobs/{jobId}` (`PENDIENTE`, `EN_PROCESO`, `COMPLETADO`, `ERROR`, `CANCELADO`; etapas `ENCOLADO`, `PREPARANDO`, `GENERANDO`, `GUARDANDO`), mostrando estado, etapa, legajos procesados y barra de progreso. Al completarse descarga el archivo por `GET /jobs/{jobId}/contenido` (binario), carga los rechazos por `GET /jobs/{jobId}/rechazos` y refresca el historial; si el job termina en `ERROR` permite `POST /jobs/{jobId}/reintentar`. Un `POST` que responde **409** con un job en curso se engancha a ese job en lugar de mostrar error.
- **feat(`feature-movimientos`):** nuevo panel **Historial del período** con los jobs del banco y período (`GET /jobs/periodo/{anho}/{mes}/{banco}`): fecha, estado, legajos, total y archivo, con descarga para los completados y reintento para los fallidos.
- **feat(`feature-movimientos`):** la **orden de pago** se genera en un paso separado a partir de los archivos completos. `GET /api/haberes/core/acreditacion/orden-pago/{anho}/{mes}/{fechaPago}` informa el estado por banco y la orden existente (PV, número de comprobante, totales Santander y Otros Bancos), y `POST /orden-pago/` la genera o regenera. La tarjeta muestra la tabla por banco, la orden vigente y los bancos con archivo faltante; si falta uno se pide confirmación y se envía `forzarParcial`. El botón requiere el permiso **`movimientos.orden_pago.generar`** (`PermisosService`), además de al menos un archivo completo.
- **feat(`feature-movimientos`):** `movimientos.models.ts` incorpora `EstadoArchivoAcreditacionJob`, `EtapaArchivoAcreditacionJob`, `ArchivoAcreditacionJobRequest`, `ArchivoAcreditacionJob`, `OrdenPagoAcreditacionBanco`, `OrdenPagoAcreditacionOrden`, `OrdenPagoAcreditacionEstado` y `OrdenPagoAcreditacionRequest`.

### Changed

- **refactor(`feature-movimientos`):** el masivo deja de usar el `POST` sincrónico `/archivo/{banco}` y la descarga Base64; el endpoint sincrónico queda documentado para la **emisión individual** (legajo puntual). La descarga del job usa `descargarBlob` sobre los bytes recibidos.
- **fix(`feature-movimientos`):** el botón de eliminación de CBUs del período se deshabilita mientras hay un job en curso, y al borrar los CBUs se refrescan el historial y la orden de pago.

### Tests

- `acreditacion-archivo.service.spec.ts`: `crearJob` (`POST /jobs/santander` y body del período), `job`, `jobs` por período/banco, `descargar` con `responseType: 'blob'` y `ordenEstado`/`generarOrden` (`forzarParcial`).
- `archivo-masivo.component.spec.ts`: el body del job (sin `individual`) con rechazos y mensaje al completar, enganche al job existente ante `409`, exigencia de fecha de pago, detalle del error `422` y generación de la orden con los dos archivos completos (`PV 15-9`). El servicio y `PermisosService` se reemplazan por stubs.

## [0.36.0] - 2026-11-29

### Added

- **feat(`ui-layout`):** nuevo componente **`ui-autocomplete`** (`UiAutocompleteComponent`) para todo campo que busque y muestre opciones. El panel se renderiza en el **overlay del CDK** (`OverlayModule`, posición debajo/arriba del input), fuera del DOM de la pantalla, por lo que ya no lo recorta el `overflow-hidden` de una tarjeta; abre y cierra con `Escape`/`Tab`, flechas mueven el resaltado con desplazamiento al ítem activo y `Enter` confirma. No hace HTTP: el padre resuelve `[opciones]` (`OpcionAutocomplete` con `id`, `etiqueta`, `detalle` y flags de monoespaciado) y `[cargando]`, recibe `(escrito)` en cada tecla, `(buscar)` con debounce desde `[minCaracteres]` y `(seleccionada)`; `[formatear]` define el texto que queda en el campo, `[texto]` precarga sin disparar búsqueda y `limpiar()`/`cerrar()` lo resetean. El ancho del panel se calcula al abrir y al redimensionar (`anchoMinimo` 320, `anchoMaximo` 560, alto `maxAlto` 320) con recorte al viewport, y expone `role="combobox"`/`listbox` con `aria-activedescendant`. Se exporta desde el barril `@haberes/ui-layout`.
- **feat(`feature-liquidacion`):** la búsqueda de **Concepto** en **Novedades** pasa a `ui-autocomplete` con panel ancho (`anchoMinimo` 560), resultados como código monoespaciado + nombre, formato *código - nombre* al elegir, texto de carga y de "sin coincidencias". Las consultas se serializan con `switchMap` (gana el último término, sin respuestas fuera de orden) y sólo se disparan desde **2 caracteres**; por debajo se limpia la grilla igual que antes.

### Changed

- **refactor(`ui-layout`):** **`ui-persona-search`** delega campo, panel, teclado y accesibilidad en `ui-autocomplete`: conserva la búsqueda desde el primer carácter, el formato *Apellido, Nombre (legajo)*, la recarga de la persona por legajo al elegir y la emisión de `null` al editar una selección, pero el debounce (250 ms) y el cierre del panel viven ahora en el componente compartido. Se elimina el input **`panelClases`**; los usos de Asignación de Cursos y Personas dejan de pasar `z-50 max-h-*`, ya que el overlay no depende del layout de la tarjeta.
- **docs(`AGENTS.md`):** se documenta `ui-autocomplete` como estándar obligatorio para búsquedas con desplegable, se prohíbe reimplementar el panel con `position: absolute` dentro de tarjetas o mitigarlo con `max-h-40`/`panelClases`, y se describe el contrato y los inputs de ancho/alto. La lista de inputs de `ui-persona-search` ya no incluye `panelClases`.
- **chore(`deps`):** `@angular/cdk` (`^22.1.8`) pasa a ser dependencia directa para usar el overlay; el lockfile incorpora el paquete y ajusta `parse5`/`entities` al árbol de producción.

### Fixed

- **fix(`feature-liquidacion`):** el desplegable de **Código** de **Liquidación Individual** ya no queda recortado a ~20 px por el `overflow-hidden` de la tarjeta: la tarjeta vuelve a `um-card` sin recorte y el buscador usa `ui-autocomplete` con panel de 520 px de ancho. La búsqueda exige **2 caracteres** (antes 1), serializa las consultas con `switchMap` y descarta respuestas fuera de orden, muestra `buscandoCodigos()` mientras consulta y deja limpio el editor con `limpiar()` del componente.

### Tests

- `autocomplete.component.spec.ts`: apertura del panel en el overlay (las opciones no quedan en el DOM del componente), emisión única de `(buscar)` tras el debounce y `(escrito)` por tecla, umbral `minCaracteres` con cierre del panel, navegación con flechas y `Enter` escribiendo el texto formateado, `Escape` sin borrar el texto, estados de carga y vacío, `[texto]` externo sin búsqueda, `limpiar()` sin emisión y ancho del panel entre `anchoMinimo` y `anchoMaximo`.
- `persona-search.component.spec.ts`: los casos de panel y teclado leen el estado del `ui-autocomplete` interno, el formato de opciones *Apellido, Nombre (legajo)* y la limpieza del overlay entre pruebas.
- `novedades.component.spec.ts`: la selección de código carga primero las opciones y luego resuelve la fila desde la opción elegida.

## [0.35.0] - 2026-11-29

### Added

- **feat(`shared-api`):** **legajo activo** compartido entre las opciones de la app. El nuevo `LegajoActivoService` recuerda la persona con la que se está trabajando, persiste sólo `legajoId` + nombre para mostrar en `sessionStorage` (`haberes_legajo_activo`) y recarga la persona completa por legajo. `AuthService.clearSession()` lo descarta en logout, 401 o cambio de usuario. Al abrir otra opción, el legajo se restaura y la pantalla ejecuta su consulta normal, sin volver a buscarlo.
- **feat(`feature-cargos`, `feature-designaciones`, `feature-anotador`, `feature-liquidacion`, `feature-bonos`, `feature-movimientos`, `feature-etec-asignaciones`, `feature-contabilidad`):** las pantallas individuales publican la persona elegida (buscador estándar, campos de legajo/DNI o filas de grilla) y restauran el legajo activo al iniciar: Cargos x Legajo, Asignación de Cargos, Asignación de Cargos con Clase, Asignación de Cursos, Anotador, Designaciones, Liquidación Individual, Novedades, Bono Individual, Archivo Individual (Santander/Otros Bancos), Excluidos, Asignación de Cargos ETEC e Imputación Individual. Administrador, Seguridad y Usuarios quedan fuera.
- **feat(`ui-layout`):** nuevo componente **`ui-persona-exacta`** con los campos **Legajo** y **Documento** para todas las pantallas de personas. Busca por legajo (`GET /persona/{legajoId}`) o documento (`GET /persona/documento/{documento}`) con ENTER/blur, valida dígitos, evita repetir el GET del valor actual, sincroniza los campos con `[persona]`, muestra el error inline respetando el mensaje del core y emite `(seleccionada)` / `(errorBusqueda)`. Se usa junto al `ui-persona-search` estándar, nunca en su lugar.
- **feat(`feature-cargos`, `feature-designaciones`, `feature-anotador`, `feature-liquidacion`, `feature-bonos`, `feature-movimientos`, `feature-etec-asignaciones`):** **unificación de la búsqueda de persona** en las 12 pantallas operativas. Las que sólo tenían buscador —Cargos x Legajo, Anotador, Designaciones, Cargos con Clase y Asignación de Cursos— incorporan el bloque exacto; las que duplicaban la lógica —Asignación de Cargos, ETEC, Novedades, Liquidación Individual, Bono Individual, Archivo Individual y Excluidos— la reemplazan por `ui-persona-exacta`. Las tres vías (apellido/nombre, legajo y documento) emiten al mismo funnel, por lo que el legajo activo y las cargas automáticas no cambian. En Bono Individual los campos pasan junto al buscador y la tarjeta de identificación queda como lectura. Imputación Individual, Administrador y Seguridad no se modifican.

### Changed

- **perf(`liquidacion`, `novedades`, `administrador`, `simulador-novedades`):** el arranque de las apps importa `UiShellComponent` y `NoAccesoComponent` por los entry points secundarios `@haberes/ui-layout/ui-shell` y `@haberes/ui-layout/no-acceso`, en lugar del barril `@haberes/ui-layout`. Así el chunk inicial no arrastra los componentes que sólo usan las rutas lazy (persona search/exact, opciones-panel, input-fecha, etc.). Liquidación pasa de **506.41 kB a 489.83 kB** y deja de emitir el warning de presupuesto inicial de 500 kB; el resto de las apps también reduce su inicial.
- **fix(`feature-control-periodo`):** se elimina el campo **Código del adicional directivo** de los parámetros ETEC del período. El adicional directivo vuelve a usar el código fijo **990**, administrado desde la pantalla de Códigos; `ControlEtec`, `ControlEtecRequest`, `CAMPOS_CONTROL_ETEC`, el payload y los specs ya no incluyen `codigoAdicionalDirectivo`.

### Tests

- `legajo-activo.service.spec.ts`: persistencia sólo del legajo, restauración desde memoria y desde `sessionStorage`, 404, error de red, respuesta vieja descartada, idempotencia y limpieza.
- `auth.service.spec.ts`: `logout` limpia el legajo activo.
- `liquidacion-individual.component.spec.ts` / `cargos-legajo.component.spec.ts`: restauración al iniciar, cambio de legajo y `null` transitorio del buscador.
- `persona-exacta.component.spec.ts`: etiquetas, sincronización desde `[persona]`, búsqueda por legajo y documento, no-op del mismo valor, validación de dígitos, error con mensaje del core y `limpiar()`.
- `bono-individual.component.spec.ts` / `liquidacion-individual.component.spec.ts` / `cargos-legajo.component.spec.ts`: se retiran los casos de los métodos exactos duplicados y se agrega la verificación de que el bloque exacto emite al funnel de la pantalla.

## [0.34.0] - 2026-11-28

### Added

- **feat(`feature-anotador`):** la pantalla de **Anotaciones** pasa a un esquema de bandeja + detalle para el visado. Cada novedad de la bandeja muestra docente, legajo, texto y facultad, con un **filtro local multi-palabra** (sin distinguir mayúsculas ni tildes) sobre apellido/nombre, legajo, texto de la novedad y facultad, contador de coincidencias y estados vacíos propios. El panel derecho muestra el historial del docente separado por el **período en revisión** y un bloque colapsable con los períodos anteriores agrupados por mes/año.
- **feat(`feature-anotador`):** el visado permite **cambiar una decisión ya registrada** (**Cambiar decisión**, con confirmación y aviso de que se modifica una resolución existente); la respuesta registrada se precarga y el estado **Autorizada / Rechazada / Pendiente** se muestra en la bandeja, el detalle y el historial.
- **feat(`feature-designaciones`):** **Autorizar Novedades** pasa a bandeja + detalle lateral. La grilla muestra el tipo de la novedad como chips que pueden combinarse (**Alta**, **Cambio**, **Baja**), y el detalle informa curso, cargo, horas, desarraigo, solicitud de la facultad y respuesta registrada. Antes de autorizar se consulta el **cargo vigente** del docente en el curso (`GET /api/haberes/core/cursoCargo/curso/{cursoId}/{anho}/{mes}`, cacheado por curso y período) y se describe en lenguaje llano el **efecto de autorizar**, comparándolo con ese cargo.
- **feat(`feature-designaciones`):** el detalle informa el **alcance de la decisión**: las novedades pendientes del mismo legajo + curso + período que el backend resuelve junto con la seleccionada, y cuántas novedades revierte **Anular novedad** del mismo grupo ya resuelto.

### Changed

- **refactor(`feature-anotador`):** `AnotadorService` tipa sus lecturas con `AnotadorRow` en lugar de `any[]`. Los tipos `AnotadorRow`, `EstadoAnotacion`, `GrupoHistorial` y `TabAnotador` y las funciones de estado, filtro y agrupación viven en `anotador.models.ts` / `anotador.lista.ts`. El historial no se vuelve a pedir al cambiar de novedad del mismo legajo y las respuestas fuera de orden se descartan.
- **refactor(`feature-designaciones`):** las novedades se deduplican por id y el nuevo tipo `CursoCargoActual` cubre los cargos vigentes del curso, cuya caché se invalida al autorizar, rechazar o anular.

### Tests

- `anotador.lista.spec.ts`: estado derivado de los flags, etiquetas, filtro por texto/legajo/facultad con AND de palabras y agrupación del histórico anterior.
- `autorizar-novedades.lista.spec.ts`: deduplicación, grupo de novedades por legajo/curso/período, cargo vigente y descripción del efecto de autorizar.
- `autorizar-novedades.service.spec.ts`: `getCargosCurso` hace `GET /api/haberes/core/cursoCargo/curso/{cursoId}/{anho}/{mes}`.

## [0.33.0] - 2026-11-28

### Added

- **feat(`feature-control-periodo`):** los parámetros ETEC del período suman el **Código del adicional directivo** (`codigoAdicionalDirectivo`), que referencia el `codigo_id` de la liquidación creado o elegido en **Códigos**; `0` o vacío indica que el período no liquida el adicional. El campo se incorpora a `ControlEtec` / `ControlEtecRequest`, se persiste con el resto del control del período y el nuevo tipo de campo `codigo` lo muestra en el resumen como `Código <n>` o *Sin configurar* en lugar del formato numérico.

### Tests

- `control-periodo.component.spec.ts` / `control-periodo.service.spec.ts`: los fixtures del control ETEC incluyen `codigoAdicionalDirectivo`.

## [0.32.0] - 2026-11-27

### Added

- **feat(`feature-designaciones`):** la pantalla **Asignación de Cursos** incorpora el encabezado institucional (`um-page-header`) con la sección *Designaciones Docentes*, el título y una descripción según el contexto: para usuarios globales describe el alta, actualización y baja de cursos con asignación directa de cargos del plantel, y para usuarios de facultad describe la consulta de cursos de su facultad y sede con propuesta de altas, bajas y cambios de cargos docentes para autorización. El contenedor pasa de alto fijo a `min-h-[calc(100vh-6rem)]` para acompañar el encabezado.
- **feat(`feature-designaciones`):** la antigüedad del panel de **Asignación de cargos con clase** se muestra etiquetada por tipo: **Docente**, **Administrativa** y **ETEC**. El tipo `Antiguedad` suma `mesesEtec` opcional y la ETEC se informa como `0` cuando el backend no la envía.
- **feat(`feature-liquidacion`):** la ficha de **Liquidación individual** muestra las tres antigüedades etiquetadas —**Docente**, **Administrativa** y **ETEC**— junto a los índices docente y administrativo. El tipo `AntiguedadFicha` suma `mesesEtec` opcional y, sin dato, la ETEC se muestra como `—` igual que el resto de los valores ausentes.

### Tests

- `liquidacion-individual.component.spec.ts`: caso que verifica las tres antigüedades etiquetadas en `antiguedadTexto()`.
- `cargos-clase.service.spec.ts` / `liquidacion-individual.service.spec.ts`: los fixtures de antigüedad incluyen `mesesEtec`.

## [0.31.0] - 2026-11-25

### Added

- **feat(`feature-personas`):** **alta de legajo** desde la pantalla de Personas. El botón **Nuevo legajo** abre la ficha vacía con el número de legajo editable y la crea con `POST /api/haberes/core/persona/` (`PersonasService.crearPersona` y el nuevo payload `PersonaRequest`). Valida legajo, documento, apellido, nombre y dependencia obligatorios, y CUIL de 11 dígitos cuando se informa; al crear recarga la persona y recalcula la antigüedad del período. En modo alta se ocultan Contacto, Antigüedad y CBU por período, y el botón secundario pasa a **Cancelar**.
- **feat(`feature-personas`):** campo **Alta ETEC** en la ficha: se envía en el alta, en el `PATCH` parcial sólo cuando cambia, y se incorpora como `altaEtec` al tipo `Persona` de `shared-api`.
- **feat(`feature-personas`):** el panel **Antigüedad** suma el bloque **ETEC** con `mesesEtec` del período (grilla de tres columnas junto a Docente y Administrativo).
- **feat(`feature-etec-asignaciones`):** las asignaciones de cargos ETEC guardan **Horas del cargo** (`horasCargo`) y **Veces básico maestro de grado** (`vecesBasicoMaestroGrado`) como datos de configuración del cargo: se cargan en el formulario y se muestran en dos columnas nuevas de la grilla. El importe del cargo sigue siendo `puntos × valor del punto + monto fijo` del período.
- **feat(`feature-control-periodo`):** los parámetros ETEC del período suman **Horas de referencia del cargo por puntos** (`horasReferenciaCargo`) y **Básico del maestro de grado** (`basicoMaestroGrado`), incluidos en `ControlEtec` / `ControlEtecRequest` y persistidos con el resto del control.

### Fixed

- **fix(`feature-personas`):** al editar un CBU existente se conserva el importe **acreditado** (`acreditado`) en el `PUT` de `legajoBanco`; antes se enviaba en cero y se perdía el valor registrado.
- **fix(`feature-control-periodo`):** la ayuda de la escala de arraigo describe la antigüedad **ETEC** (`meses ETEC / 12`) en lugar de la antigüedad docente; el cálculo de los tramos no cambia.

### Tests

- `personas.component.spec.ts`: alta de legajo con `POST` y número informado, envío de `altaEtec` en el parche parcial con recálculo de antigüedad, y conservación del `acreditado` al editar un CBU.
- `personas.service.spec.ts`: `crearPersona` hace `POST /api/haberes/core/persona/` con el payload recibido.
- `asignaciones-etec.component.spec.ts` / `asignaciones-etec.service.spec.ts`: `horasCargo` y `vecesBasicoMaestroGrado` viajan en el cuerpo del alta y en las respuestas.
- `control-periodo.component.spec.ts` / `control-periodo.service.spec.ts`: los fixtures de control ETEC incluyen `horasReferenciaCargo` y `basicoMaestroGrado`.

## [0.30.0] - 2026-11-25

### Added

- **feat(`shared-api`):** la sesión pasa a un **token firmado** emitido por `POST /api/haberes/core/auth/login` (respuesta `{ token, expiresAt, legajoId, administrador }`). El nuevo `authInterceptor` agrega `Authorization: Bearer <token>` **sólo** a las peticiones cuya URL empieza con `API_URL`, de modo que el token nunca se filtra a backends de otros módulos. Un `401` en el login se traduce a *Password INCORRECTO* y limpia el token.
- **feat(`shared-api`):** `AuthService.getDatosLegajo(legajoId)` consume el endpoint público de pre-login `GET /api/haberes/core/auth/legajo/{legajoId}`, que devuelve sólo `legajoId`, `apellidoNombre`, `habilitado` y `primerIngreso` (sin documento, CUIL, facultad ni permisos); el login ya no arma el estado inicial con la persona y el usuario completos.
- **feat(`shared-api`):** `PermisosService` carga el bundle de permisos efectivos con `GET /api/haberes/core/permisoEfectivo/usuario/{legajoId}` al iniciar sesión, lo limpia al cerrar y lo recarga con `recargar()`. Si la carga falla el bundle queda vacío (**fail-closed**) y no hay bypass de administrador en el frontend: el backend devuelve todas las claves para `ADMIN_HABERES`.
- **feat(`shared-api`):** guards **`permisoGuard(claves)`** (claves explícitas) y **`permisoRutaGuard`** (deduce el permiso de la URL con el mapa `rutas-permisos`, espejo del mapa del backend), con semántica OR entre claves y evaluación del prefijo más específico primero. Sin permiso, informan a `AccesoDenegadoService` (`tipo: 'permiso'`) y redirigen a `sin-acceso`. Se exporta `PERMISOS` con las claves de seguridad.
- **feat(`feature-seguridad`):** nueva librería `@haberes/feature-seguridad` con cuatro pantallas sobre los endpoints `/core/{permiso,rol,rolPermiso,usuarioRol,usuarioPermiso,permisoEfectivo}`: **Permisos de usuario** (buscador estándar, roles heredados, excepciones otorgadas/revocadas, checkbox por permiso con el estado efectivo, contador por módulo y aviso de acceso total para administradores), **Roles y matriz rol × permiso** (alta, edición y baja de roles, con `ADMIN_HABERES` protegido), **Catálogo de permisos** (inventario y sincronización con el manifiesto, con previsualización `dryRun` y aplicación, más el detalle de creados/actualizados/retirados y advertencias) y **Simulador de permisos** (permisos efectivos de un usuario con el origen de cada clave).
- **feat(`feature-seguridad`):** `SeguridadService` cubre el ciclo completo de altas, bajas y modificaciones de permisos, roles, asignaciones rol × permiso, roles por usuario y overrides por usuario (`PUT .../usuarioPermiso/usuario/{legajoId}/permiso/{permisoId}` con `otorgado: 1 | 0 | null`).
- **feat(`administrador`):** rutas lazy `/seguridad/permisos`, `/seguridad/roles`, `/seguridad/catalogo` y `/seguridad/simulador` protegidas con `authGuard`, `administradorGuard` y la clave correspondiente (`seguridad.*`), más las opciones en el menú lateral y en el directorio de inicio.
- **feat(`ui-layout`):** utilidades `.um-progress` / `.um-progress-bar` para operaciones en curso sin porcentaje conocido, animadas con `um-progress-slide`.
- **feat(`feature-anotador`):** encabezado de pantalla con sección, título y ayuda según el contexto (`Novedades` para la facultad, `Revisar Anotador` para Liquidación) y chip con el legajo de la persona seleccionada.
- **feat(`feature-liquidacion`):** la transferencia de novedades del mes anterior muestra una barra de progreso indeterminada con cronómetro y aviso de no cerrar la pantalla, que se detiene al finalizar o fallar y se limpia en `ngOnDestroy`.

### Changed

- **feat(`novedades`, `liquidacion`, `simulador-novedades`, `administrador`):** todas las rutas protegidas suman `permisoRutaGuard` y los menús laterales y paneles de inicio filtran sus opciones con `PermisosService.tieneAcceso(path)`, ocultando los grupos que quedan vacíos.
- **feat(`feature-liquidacion`):** la transferencia desde el mes anterior usa `POST /api/haberes/core/novedadfile/transfer/{anho}/{mes}` (antes `GET`) y consume `NovedadesTransferencia` (`nuevas`, `actualizadas`, `sinCambios`, `total`) para informar el resultado: detalle de nuevas/actualizadas, *Sin cambios* cuando no hubo escrituras y *No hay novedades transferibles* cuando el origen está vacío.
- **feat(`shared-api`):** la sesión persistida en `localStorage` (`haberes_user`) pasa a la **versión 3** y guarda `legajoId` + `token`; las sesiones v2 y anteriores se migran con `token: null` y el usuario vuelve a loguearse cuando el backend exige token. `clearSession()` descarta ambos datos y sigue sin persistir facultad, flag administrador ni permisos.
- **docs:** `AGENTS.md` documenta el token firmado, la sesión v3, `PermisosService` y el doble control de acceso por facultad y por permiso de ruta.

### Tests

- `rutas-permisos.spec.ts`: rutas libres, prefijo más específico primero, normalización de query string y barra final, y OR entre claves.
- `seguridad.service.spec.ts`: catálogo, permisos efectivos y sincronización con `dryRun`.
- `auth.service.spec.ts`: la sesión persistida queda en versión 3 con `token: null` en los escenarios de revalidación y migración.
- `novedades.service.spec.ts`: la transferencia es `POST` con el header de auditoría y devuelve el conteo del backend.
- `novedades.component.spec.ts`: barra de transferencia, mensaje con el detalle de nuevas/actualizadas y aviso cuando no hay cambios.
- `app.spec.ts` del simulador: el menú calculado expone las opciones compartidas con Novedades usando un `PermisosService` de prueba.

## [0.29.1] - 2026-11-25

### Fixed

- **fix(`ui-layout`):** `umFecha` y `formatearFechaUm` interpretan y muestran las fechas en **UTC**, sin depender de la zona horaria del navegador: los valores con zona (`Z` o `±hh:mm`) ya no se corren al día anterior en hora argentina (un `2026-11-01T00:00:00Z` se muestra `01/11/2026`) y la hora se calcula también en UTC. Los ISO sin zona se siguen tomando como componentes literales del calendario, ahora armados con `Date.UTC` para que la medianoche no se desplace.
- **fix(`feature-cargos`):** las columnas **Fecha alta** y **Fecha baja** de la grilla de Asignación de Cargos No Docentes usan `umFecha: 'nunca'` para mostrar sólo la fecha.
- **fix(`feature-etec-asignaciones`):** las columnas **Fecha alta** y **Fecha baja** de la grilla de Cargos ETEC usan `umFecha: 'nunca'` para mostrar sólo la fecha.

### Tests

- `fecha.pipe.spec.ts`: los valores con zona se validan en UTC (`2026-11-01T00:00:00Z`, `13:45Z` y `+00:00` conservan el día) y los casos de `Date`/epoch se construyen con `Date.UTC`.

## [0.29.0] - 2026-11-24

### Added

- **feat(`feature-etec-asignaciones`):** el **monto fijo del cargo** del período se suma al importe de referencia de los cargos ETEC por puntos: `puntos × valor del punto + montoFijoCargo`. Se lee junto con el valor del punto en `GET /api/haberes/etec/control/{anho}/{mes}/opcional` (`ControlPeriodo.montoFijoCargo`), se muestra en un campo propio del resumen del período y en la nueva columna **Monto fijo ({período})** de la grilla de cargos ETEC del legajo; sin monto fijo informado el importe mantiene el cálculo anterior.
- **feat(`ui-layout`):** `umImporte` y `formatearImporteUm` aceptan un tercer parámetro con la cantidad de decimales (por defecto `IMPORTE_DECIMALES = 2`) y cachean el `Intl.NumberFormat` por cantidad. El **valor del punto ETEC** se muestra con 4 decimales (`{{ valorPunto() | umImporte:'numero':4 }}`), sin perder precisión en el importe calculado.

### Changed

- **refactor(nomenclatura):** los textos visibles pasan de «agente» a «legajo» en Asignación de Cargos No Docentes, Asignación de Cargos ETEC, Designación de Docentes, Archivo Individual y Excluidos, y en las descripciones de los menús de Liquidación y Novedades; el buscador de personas se rotula «Buscar por legajo o apellido».

### Tests

- `importe.pipe.spec.ts`: decimales configurables (4 y 0) en `formatearImporteUm` y en el pipe.
- `asignaciones-etec.component.spec.ts`: el monto fijo del período se toma del control y se suma al importe del cargo; los fixtures de control incluyen `montoFijoCargo`.
- `asignacion-cargos.component.spec.ts`: el mensaje de facultad ya habilitada nombra al legajo.

## [0.28.0] - 2026-11-23

### Added

- **feat(`feature-etec-asignaciones`):** el catálogo de cargos ETEC se lee con los puntos vigentes en el período seleccionado (`GET /api/haberes/etec/cargo/{anho}/{mes}`). El combo de cargos y el importe de referencia (`puntos × valor del punto`) usan el puntaje del período; al cambiar de mes/año se recarga el catálogo junto con el valor del punto.

### Changed

- **feat(`feature-etec-asignaciones`):** `AsignacionesEtecService.catalogos(anho, mes)` recibe el período en la ruta; `AsignacionesEtecComponent.cargarCatalogos()` lo toma de `periodo()` y `cambiarPeriodo()` vuelve a cargarlo. El ABM de cargos ETEC (app Administrador) no cambia.

### Tests

- `asignaciones-etec.service.spec.ts`: la ruta del catálogo incluye año y mes.
- `asignaciones-etec.component.spec.ts`: la carga inicial y el cambio de período esperan el catálogo del período.

## [0.27.0] - 2026-11-23

### Added

- **feat(`feature-categorias`):** la grilla de categorías pasa a un **buscador paginado server-side** contra `POST /api/haberes/core/categoria/search` (body `{ texto, condiciones, pagina, tamano }`, 50 filas por página). El filtro busca por ID o nombre con debounce de 300 ms, muestra el rango `inicio–fin de total`, permite limpiar el filtro, deshabilita *Anterior*/*Siguiente* en los extremos, avisa cuando la página quedó fuera de rango (retrocediendo a la última válida), vuelve a la página anterior al borrar la última fila de una página y regresa a la primera página al dar de alta conservando el filtro. `CategoriasService.search` agrega el contrato `CategoriaPage` (`filas`, `total`, `pagina`, `tamano`) y `CategoriaFiltro`/`CondicionCategoria`.
- **feat(`feature-categorias`):** el ID de una categoría nueva se sugiere con `GET /categoria/last` y ya no con la grilla cargada, porque la grilla es una página y no el catálogo; la duplicación del ID la rechaza el backend y su mensaje se muestra en el formulario.
- **feat(`feature-categorias`):** nueva condición **Horas ETEC (escala de horas)** sobre el campo `etecHoras` de `Categoria`/`CategoriaRequest`, con columna **Horas ETEC** en la grilla. Al marcarla, la categoría queda docente, no no-docente, no liquida por hora y anula básico y puntos, porque el importe sale de la escala de horas del período (`monto fijo + horas × valor hora`).
- **feat(`feature-control-periodo`):** cada tramo de la **escala de horas de clase** exige ahora una **categoría** (`categoriaId`) elegida entre las categorías marcadas como horas ETEC, que se leen con `GET /api/haberes/core/categoria/` y se filtran por `etecHoras === 1`. El tramo nuevo hereda la categoría del anterior y el guardado valida *«Cada tramo de horas debe indicar la categoría que liquida sus horas»* antes de enviar `PUT /etec/hora/escala/{anho}/{mes}`.

### Changed

- **feat(`feature-control-periodo`):** el tramo de la escala de horas ya no genera siempre un cargo «Docente ETEC Horas»: el cargo se crea con la categoría asignada al tramo. La grilla suma la columna **Categoría** y los tramos guardados sin `categoriaId` no se pueden volver a enviar hasta completarla.

### Tests

- `categorias.service.spec.ts`: búsqueda paginada con el filtro en el body del `POST`.
- `categorias.component.spec.ts`: primera página sin filtro, sugerencia de ID con `last`, debounce de 300 ms que reinicia la página, paginación de a 50 con *Siguiente* deshabilitado en la última, `Anterior` bloqueado en la primera, limpieza del filtro, estado vacío, alta que vuelve a la página 1, mensaje del backend por ID duplicado y retroceso de página al borrar la última fila.
- `control-periodo.service.spec.ts`: filtrado de las categorías marcadas como horas ETEC.
- `control-periodo.component.spec.ts`: la escala de horas se lee y se envía con `categoriaId`, el tramo nuevo hereda la categoría del anterior y las cargas del período esperan también `GET /categoria/`.

## [0.26.0] - 2026-11-22

### Added

- **feat(`feature-etec-asignaciones`):** bloque **Presentismo del período** sobre el cargo ETEC seleccionado: checkbox *Pierde el presentismo del período* con **motivo** obligatorio (máx. 255), alta contra `POST /api/haberes/etec/presentismo/`, edición del motivo contra `PUT /api/haberes/etec/presentismo/{presentismoId}` y restitución con `DELETE .../{presentismoId}` al destildar. La grilla de cargos suma la columna **Presentismo ({período})** con el badge **Pierde** y el bloque informa que la liquidación emite el 985 PRESENTISMO ETEC bruto y el 984 DESCUENTO PRESENTISMO ETEC por el mismo importe en negativo.
- **feat(`feature-etec-asignaciones`):** bloque **Presentismo ETEC por horas** para todos los cargos ETEC por horas del legajo en el período. Lee `GET /api/haberes/etec/presentismo-horas/legajo/{legajoId}/periodo/{anho}/{mes}`, que además informa `tieneCargosHoras`; sólo habilita el alta cuando el legajo tiene horas en el período, permite editar el motivo (`PUT`) y quitar el registro existente (`DELETE`) aunque el legajo ya no tenga cursos por horas, y sugiere quitarlo con un aviso ámbar en ese caso.
- **feat(`feature-etec-asignaciones`):** el período acreditado deja ambos bloques de presentismo en **modo consulta**. La pantalla verifica `GET /api/haberes/core/acreditacion/periodo/{anho}/{mes}` (un 404 se interpreta como período abierto y devuelve `null`) y deshabilita las escrituras cuando `acreditado = 1` o cuando la verificación falla, con avisos diferenciados.
- **feat(`feature-etec-asignaciones`):** modelos `PresentismoEtec`, `PresentismoEtecRequest`, `PresentismoEtecUpdateRequest`, `PresentismoHorasEtec`, `PresentismoHorasRequest`, `PresentismoHorasUpdateRequest` y `AcreditacionPeriodo`; `AsignacionesEtecService` expone `presentismos`, `crearPresentismo`, `actualizarPresentismo`, `eliminarPresentismo`, `presentismoHoras`, `crearPresentismoHoras`, `actualizarPresentismoHoras`, `eliminarPresentismoHoras` y `acreditacionDelPeriodo`. Las escrituras conservan el header de auditoría `X-Legajo-Solicitante`.

### Fixed

- **fix(`feature-etec-asignaciones`):** el **valor del punto ETEC** del período se lee de `GET /api/haberes/etec/control/{anho}/{mes}/opcional` (servicio `haberes-etec`) en lugar de `/api/haberes/core/etec/control/...`, que dejaba el importe de referencia sin datos.

### Tests

- `asignaciones-etec.service.spec.ts`: pérdidas del legajo en el período, `POST`/`PUT`/`DELETE` del presentismo por cargo y por horas con y sin header de auditoría, estado del presentismo por horas y acreditación del período (incluido el 404 traducido a `null`), más la ruta corregida del valor del punto.
- `asignaciones-etec.component.spec.ts`: alta y baja de la pérdida por cargo, bloqueo con período acreditado, alta y baja de la pérdida por horas, y ausencia de cargos por horas sin habilitar el registro; la carga inicial ahora espera también la acreditación del período.

## [0.25.0] - 2026-11-19

### Added

- **feat(`feature-liquidacion`):** nueva pantalla **Generar SIJP** (`/liquidacion/sijp`) que reemplaza el placeholder del menú y migra `frmGenSIJP.frm`. Permite elegir período (`<`/`>` con rollover de año) y variante (`Normal`/`ETEC`), genera el archivo contra `GET /api/haberes/core/sijp/{anho}/{mes}/{variante}` y lo descarga como `.txt`; muestra cantidad de registros, omitidos y advertencias, y permite volver a descargar el último archivo. `SijpService` + `SijpComponent` con 3 casos de servicio y 10 de componente.
- **feat(`liquidacion`):** ruta lazy `liquidacion/sijp` protegida con `authGuard` + `moduloGuard` y `requireFacultadId: false`; `/liquidacion/sijp` se incorpora a `RUTAS_MIGRADAS` para que el inicio lo marque como disponible.

## [0.24.0] - 2026-11-17

### Added

- **feat(`shared-api`):** guard reutilizable **`confirmarSalida(pregunta)`** (`canDeactivate`) para pantallas con cambios sin guardar; cubre enlaces y el botón atrás del navegador porque ambos pasan por el Router. Aplicado a **Control del Período** (`/control-periodo` del app Administrador), que ahora avisa antes de abandonar el formulario con cambios pendientes (`hayCambiosSinGuardar()`).
- **test(`shared-api`):** `confirmar-salida.guard.spec.ts` (sin método, sin cambios, acepta y rechaza la confirmación) y caso de `hayCambiosSinGuardar()` en `control-periodo.component.spec.ts`.

### Fixed

- **fix(`ui-layout`, `shared-api`, `ui-auth`):** el **botón atrás del navegador** ya no vuelve a pantallas privadas cerradas. El logout del shell navega a `/login` con `replaceUrl: true`, el 401 del interceptor hace lo mismo con el motivo de sesión expirada, y el login también reemplaza la entrada del historial al entrar.

## [0.23.0] - 2026-11-16

### Added

- **feat(`feature-contabilidad`):** nueva pantalla **Totales Formulario 931** (`/contabilidad/formulario-931`) con el registro único por período de los seis totales informados en el F.931 (códigos 351, 301, 352, 302, 312 y 028), navegación `<` / `>` por mes con rollover de año, año y mes numéricos con recarga por Enter o al salir del campo, y guardado contra `POST /api/haberes/core/seguridadSocial/` o `PUT .../{seguridadSocialId}` según el período ya exista. La pantalla conserva el orden visual del formulario legado (351/301/352 y 302/312/028) y las etiquetas «Código NNN», sin inventar la semántica AFIP de cada código.
- **feat(`feature-contabilidad`):** el período sin datos se lee con `GET /api/haberes/core/seguridadSocial/unique/{anho}/{mes}/opcional` (200 con cuerpo vacío) y se muestra como **Período nuevo** con aviso y ceros, en lugar del silencio del legacy. Un período existente muestra su `seguridadSocialId` y el badge **Período existente**.
- **feat(`feature-contabilidad`):** tarjeta de **totales de control** calculados en pantalla y no persistidos, con las fórmulas de la imputación masiva: **Aportes** = 351 + 352 + 312 + 028 y **Leyes sociales** = 028 + 301 + 302 + 312 + 351 + 352.
- **feat(`feature-contabilidad`):** los importes negativos se permiten (rectificativas y ajustes) con aviso ámbar y confirmación al guardar; al navegar o cambiar de período se pide confirmación si hay cambios sin guardar. Los errores del backend se muestran con `mensajeDeError` y, tras guardar, la pantalla relee el período.
- **feat(`liquidacion`):** la ruta `contabilidad/formulario-931` se registra con `authGuard`, `moduloGuard` y `DATOS_MODULO`, y la opción se suma a `RUTAS_MIGRADAS`, por lo que deja de abrir el placeholder y figura como disponible en el panel de inicio.

### Tests

- `formulario-931.service.spec.ts`: consulta por el endpoint opcional, cuerpo vacío traducido a `null`, `POST` del payload completo y `PUT` con el id en la ruta y sin id en el cuerpo.
- `formulario-931.component.spec.ts`: período nuevo y existente, totales de aportes y leyes sociales, navegación con rollover de año, recarga por año/mes, período escrito inválido, confirmación por cambios sin guardar, alta contra `POST`, modificación contra `PUT`, rechazo de negativos sin confirmación, bloqueo cuando el período escrito no es el cargado y error de carga del backend.

## [0.22.0] - 2026-11-16

### Added

- **feat(`feature-movimientos`):** nueva librería con las cinco pantallas del grupo **Movimientos y Bancos** del módulo Liquidación, que reemplazan los formularios de `bonos.vb6` y salen del placeholder de opciones no migradas: **Archivo Santander** (`/movimientos/santander`), **Archivo Otros Bancos** (`/movimientos/otros-bancos`), **Santander Individual** (`/movimientos/santander-individual`), **Otros Bancos Individual** (`/movimientos/otros-bancos-individual`) y **Excluidos** (`/movimientos/excluidos`), todas con `authGuard`, `moduloGuard` y `DATOS_MODULO`.
- **feat(`feature-movimientos`):** generación masiva con período, fecha de pago, número de envío, filtro de salida (administrativos/docentes; ambos o ninguno incluyen todo), dependencia, universo por novedades de un código y CCI para Otros Bancos. Descarga el `.txt` bancario desde el Base64 del backend preservando los bytes (CP1252 y CRLF) y muestra cantidad, total, si el período quedó acreditado y la grilla de rechazos con los motivos del circuito.
- **feat(`feature-movimientos`):** emisión individual con el buscador estándar de personas (`ui-persona-search`) o legajo/documento exactos, CBUs del período filtrados por banco, importe editable que no se persiste (ajuste de la emisión), colección en memoria con alta sin duplicados y baja por la fila seleccionada, y generación sin marcar el período.
- **feat(`feature-movimientos`):** pantalla **Excluidos** con período, alta y actualización por legajo (observaciones y fecha), baja por legajo con confirmación, grilla con el importe del código 99 y descargas PDF/XLSX del reporte de `haberes-report`.
- **feat(`feature-movimientos`):** componentes compartidos `periodo-nav` (mes/año numérico con rollover), `rechazos-grid` con exportación CSV —reemplazo del inexistente `rptNoAsignado`— y helpers de descarga Base64/Blob/CSV.
- **feat(`liquidacion`):** las cinco rutas se registran en `RUTAS_MIGRADAS`, por lo que dejan de abrir el placeholder; los nombres `.frm` del legacy quedan sólo en `origenVb6` como dato interno.

## [0.21.0] - 2026-11-16

### Added

- **feat(`feature-liquidacion`):** nueva pantalla **Liquidación General** (`/liquidacion/general`) con el padrón agregado de todo el universo liquidable del período: legajo, apellido y nombre, estado/liquida, marcas `nd`/`dc`/`nv`/`lq`/`bl`, remunerativo, no remunerativo, deducciones y neto (negativo en rojo, cero en verde). Consume `GET /api/haberes/core/liquidacion-general/{anho}/{mes}`.
- **feat(`feature-liquidacion`):** procesos masivos asíncronos **Generar cargos del período**, **Liquidar período** y **Eliminar liquidaciones del período**, con confirmación en las operaciones destructivas y switch **Forzar liquidaciones bloqueadas** (la generación de cargos nunca fuerza). Cada inicio devuelve el proceso y la pantalla sigue su avance cada 1,5 s.
- **feat(`feature-liquidacion`):** panel de proceso con barra de progreso, contadores de exitosos/omitidos/fallidos y listas de legajos omitidos y fallidos con su motivo y detalle, más descargas XLSX de **Datos personales** y **Salida del período**.
- **feat(`feature-liquidacion`):** filtros locales del padrón por texto (legajo o apellido), sólo bloqueados y sólo neto negativo, con el contador de filas visibles.
- **feat(`feature-liquidacion`):** nueva pantalla **Novedades** (`/liquidacion/novedades`) con el circuito operativo completo por código y período: búsqueda de concepto por código o nombre, alta y actualización por clave única (legajo + período + código + dependencia), bajas individuales y baja total del período con confirmación `MM/AAAA`, e importe que acepta `S`/`N` además de un número. La persona se elige con el buscador estándar (`ui-persona-search`) o por legajo/DNI con ENTER y blur, y el total de las novedades listadas se muestra al pie. El período acreditado (`acreditado = 1`) deja la pantalla en modo consulta y, si el estado del período no se puede verificar, las escrituras también quedan deshabilitadas; además se avisa cuando el plazo de carga ya venció pero el período sigue abierto.
- **feat(`feature-liquidacion`):** carga masiva de novedades desde planilla `.xlsx` con el flujo subir → revisar pendientes → importar → desimportar, opción de procesamiento paso a paso, avisos del backend y listado de legajos inexistentes agrupados; la transferencia de las novedades del mes anterior también se inicia desde la misma pantalla.
- **feat(`feature-designaciones`):** nueva pantalla **Transferir Novedades** (`/liquidacion/transferir-novedades`) que mueve al período seleccionado las anotaciones de facultades del mes anterior (`PUT` con `transferido = 1`, conservando el estado pendiente) y clona los cargos pendientes (`POST`) salteando las claves que ya existen en el destino. Cada proceso se confirma antes de ejecutarse, muestra progreso procesados/total y un resumen de exitosos, salteados y errores con su detalle, sin abortar el lote ante un fallo individual. El destino acreditado bloquea las acciones; el origen acreditado sólo se advierte porque mover registros altera un período ya cerrado.
- **feat(`feature-limite-novedades`):** nueva librería y pantalla **Límite de Novedades** (`/limite-novedades` del módulo Administrador) que fija hasta qué día se pueden cargar novedades del período y muestra en sólo lectura el estado del registro de acreditación. Alta del período con `POST /api/haberes/core/acreditacion/` y edición con `PATCH /api/haberes/core/acreditacion/{acreditacionId}` enviando sólo `limiteNovedades`, para no pisar los datos contables. El límite se persiste como fin del día elegido en hora de Argentina y la lectura reconoce los registros heredados guardados a medianoche UTC; el panel indica si la carga está abierta, cerrada, acreditada o sin límite. La navegación de período pide confirmación cuando hay cambios sin guardar.

### Changed

- **feat(`feature-consultas`):** los importes de las consultas se muestran con el formato institucional (`$ 1.234.567,89`, negativos `-$`): dos decimales fijos y separador de miles, sin depender de cuántos decimales entregue el backend. La tabla compartida `ReporteTablaComponent` suma los tipos de columna `moneda` y `porcentaje`, se aplican a Comparación entre Meses Consecutivos (incluida la columna `%`, a dos decimales), Totales Generales, Libro de Sueldos, Totales por Código, Detalle de Código, Básicos, Cursos y Fusión Docente, y el subtotal de Totales Generales hereda ese formato. Las columnas de horas conservan su presentación numérica sin símbolo.
- **feat(`liquidacion`):** las entradas de menú **Liquidación General**, **Novedades** y **Transferir Novedades** quedan marcadas como migradas (`RUTAS_MIGRADAS`) y sus rutas se registran con `authGuard`, `moduloGuard` y `DATOS_MODULO`; la descripción de Liquidación General pasa a «Liquidación y recálculo masivo del período».
- **feat(`administrador`):** la configuración del límite de novedades deja el menú de Liquidación y se muda al módulo Administrador como **Límite de Novedades**, con su ruta protegida por `authGuard` y `administradorGuard` y su tarjeta en el panel de opciones.

### Tests

- `liquidacion-general.service.spec.ts`: `GET` del padrón, `POST` de liquidar con `forzar` y `X-Legajo-Solicitante`, generación de cargos sin `forzar`, proceso y detalle, y descarga de la salida como `Blob`.
- `liquidacion-general.component.spec.ts`: carga inicial del padrón, filtros locales, inicio rechazado por falta de control y navegación de período con wrap de año.
- `importe-reporte.spec.ts`: formato de importes de reporte (`$` y dos decimales, negativos con `-$`), porcentajes a dos decimales y lectura de los valores ya formateados en es-AR que entrega `haberes-report` (`1.400.000`, `1.234,56`).
- `reporte-tabla.component.spec.ts`: render de columnas `moneda` y `porcentaje` y del subtotal con el formato institucional.
- `novedades.service.spec.ts`: consulta por código, clave única con `dependencia` nula y 400 traducido a `null`, altas y actualizaciones con `X-Legajo-Solicitante`, `DELETE` individual y del período, importadas y pendientes, subida de planilla como texto plano, importar/transferir, acreditación con 404 y búsqueda de códigos con el término codificado.
- `novedades.component.spec.ts`: alta cuando la clave única no existe, actualización preservando `importado` y `novedadUploadId`, interpretación de `S`/`N`, subida de planilla con paso a paso, 409 por clave duplicada, desimportación del período, baja total con confirmación exacta, transferencia del mes anterior y bloqueo de escrituras con período acreditado o acreditación no verificable.
- `transferir-novedades.service.spec.ts`: lecturas de anotaciones y cargos, `PUT` de la anotación con período destino y `transferido`, `POST` del cargo sin id ni objetos embebidos, y traducción del 404 de acreditación a `null`.
- `transferir-novedades.component.spec.ts`: origen en el mes anterior con cruce de año, bloqueo por destino acreditado, advertencia por origen acreditado, continuación del lote ante un error y clonado sólo de las claves faltantes.
- `limite-novedades.models.spec.ts`: fecha visible de registros heredados y de valores nuevos en hora de Argentina, payload de fin de día, cálculo del cierre y estado `acreditado`/`cerrada`/`abierta`/`sin-limite`.
- `limite-novedades.component.spec.ts`: `POST` de alta y `PATCH` de edición parcial, rechazo sin llamada HTTP sin fecha, error del backend y confirmación al cambiar de período con cambios sin guardar.

## [0.20.0] - 2026-11-15

### Added

- **feat(`feature-control-periodo`):** la tarjeta ETEC suma la **escala de horas de clase** del período (`etec_hora_escala`): tramos de `horas desde` / `horas hasta` con `monto fijo` y `valor hora`, donde cada tramo paga `monto fijo + horas × valor hora` y la tabla muestra ese importe calculado al tope del rango. `Agregar tramo` arranca en el `hasta` del tramo anterior y cada fila se puede quitar. La escala se lee y se reemplaza con `GET`/`PUT /api/haberes/core/etec/hora/escala/{anho}/{mes}`.
- **feat(`feature-control-periodo`):** la escala de horas valida que cada tramo tenga desde y hasta, que las horas no sean negativas, que el hasta no sea menor que el desde, que `monto fijo` y `valor hora` no sean negativos y que los tramos no se superpongan; además exige los parámetros ETEC del período ya guardados antes de enviarla, porque la escala cuelga de `control_etec`.
- **feat(`feature-control-periodo`):** `EscalaHoraEtec` / `EscalaHoraEtecRequest` y el helper `tramoHoraVacio()` en los modelos; `ControlPeriodoService.getEscalaHora()` y `guardarEscalaHora()`.

### Changed

- **feat(`feature-control-periodo`):** la sección pasa a llamarse **ETEC (cargos por puntos y horas)** y se documenta en pantalla que las horas semanales de los cursos ETEC se suman por sede para generar el cargo «Docente ETEC Horas», que un legajo fuera de todos los tramos hace fallar la generación con el detalle y que la escala se copia junto con el control ETEC.
- **feat(`feature-control-periodo`):** los parámetros de carga horaria se rotulan con su alcance real: **Horas adicionales del cargo por puntos** y **Valor hora del adicional de carga horaria**.

### Tests

- `control-periodo.component.spec.ts`: carga inicial de la escala de horas del período, importe al tope, `agregarTramoHora` continuando desde el `hasta` anterior, `PUT` con el payload de tramos y rechazo sin llamada HTTP cuando los tramos se superponen o falta el control ETEC.
- `control-periodo.service.spec.ts`: `GET` y `PUT` de `/api/haberes/core/etec/hora/escala/{anho}/{mes}`.

## [0.19.0] - 2026-11-15

### Added

- **feat(`feature-liquidacion`):** el detalle de **Liquidación del período** separa los conceptos en bloques **Remunerativos**, **No remunerativos**, **Descuentos** y **Otros**, cada uno con su total, y deja el **Neto** al pie. Los códigos de total (96–99) dejan de listarse como conceptos y el catálogo `codigo_grupo` se refresca con cada ficha, de modo que un código nuevo se clasifica sin recargar la página; si el catálogo no está disponible, la pantalla mantiene la tabla plana anterior.
- **feat(`feature-control-periodo`):** nueva sección **ETEC (cargos por puntos)** dentro de Control del período, con los siete parámetros de `control_etec` (valor del punto con cuatro decimales, monto fijo del cargo, presentismo, adicional carrera docente, garantía, horas adicionales y valor hora adicional). Se guarda junto con el período (`POST /api/haberes/core/etec/control/{anho}/{mes}`), se copia al copiar el período anterior y muestra un badge **Configurado / Sin configurar**. El campo **Valor punto ETEC** sale del control general porque el valor ahora vive en `control_etec`.
- **feat(`feature-control-periodo`):** la misma tarjeta ETEC incluye el editor de la **escala global de arraigo** (tramos de antigüedad mínima → porcentaje, con agregar/quitar y guardado contra `PUT /api/haberes/core/etec/arraigo/escala`). Valida años mayores o iguales a 1, antigüedades repetidas y porcentajes entre 0 y 100, y no depende del período seleccionado.

### Changed

- **refactor(`feature-control-periodo`, `feature-personas`):** se retiran los datos de ETEC que sólo alimentaban el desglose del bono: desaparece **Hora referencia ETEC** del control de período y el checkbox **Directivo ETEC** del formulario de personas, junto con sus modelos, requests y specs.
- **feat(`feature-etec-asignaciones`):** el encabezado de la pantalla lee el valor del punto de `GET /api/haberes/core/etec/control/{anho}/{mes}/opcional` en lugar de `control/periodo`.

### Fixed

- **fix(`feature-etec-asignaciones`, `feature-cargos`):** Las fechas de **Alta** y **Baja** de las pantallas *Asignación de Cargos ETEC* y *Asignación de Cargos No Docentes* usan `<ui-input-fecha>` en vez de `<input type="date">`, así que se ven siempre `dd/mm/aaaa` sin depender del locale del navegador; las grillas pasan a `| umFecha` y se elimina el helper `textoFecha` duplicado en cada librería. El valor del formulario sigue siendo ISO `yyyy-MM-dd`.

### Tests

- `control-periodo.component.spec.ts`: el guardado encadena el control del período con el ETEC, la copia incluye el control ETEC anterior, la escala de arraigo se carga y se reemplaza con `PUT`, y no se envía con antigüedades repetidas o años menores a 1.
- `control-periodo.service.spec.ts`: lectura opcional del control ETEC, guardado con `POST /etec/control/{anho}/{mes}`, copia sin body y `GET`/`PUT` de la escala de arraigo.
- `liquidacion-individual.component.spec.ts`: agrupación por catálogo, total por bloque, exclusión de los códigos de total, tabla plana cuando falta el catálogo y refresco del catálogo al recargar la ficha.
- `liquidacion-individual.service.spec.ts`: `grupos()` consulta `GET /api/haberes/core/codigogrupo/`.
- `asignaciones-etec.service.spec.ts` y `asignaciones-etec.component.spec.ts`: el valor del punto se lee de `/api/haberes/core/etec/control/{anho}/{mes}/opcional`.

## [0.18.0] - 2026-11-13

### Added

- **feat(`simulador-novedades`):** Nueva app (`:4212`) que replica las pantallas del módulo Novedades para administradores globales. Su login declara `requireFacultadId: false` + `requireAdministrador: true`; todas las rutas usan `[authGuard, moduloGuard, administradorGuard]`, las pantallas suman `facultadSimuladaGuard` y `/inicio` queda fuera de esa guard porque es donde se elige la facultad.
- **feat(`simulador-novedades`):** Barra `app-facultad-bar` proyectada dentro de `<ui-shell>`, visible en todas las pantallas: selector con el catálogo de haberes-core (`GET /api/haberes/core/facultad/`, cacheado con `shareReplay(1)` por `FacultadesSimuladorService`), aviso ámbar «Simulando como *facultad*» con la advertencia de que los cambios impactan datos reales, y estado de error con `mensajeDeError` si el catálogo no carga. Al cambiar de facultad se re-monta la pantalla activa (`onSameUrlNavigation: 'reload'`) y se limpia el aviso de acceso denegado.
- **feat(`simulador-novedades`):** Panel `/inicio` explica el paso pendiente mientras no hay facultad elegida y habilita el directorio de operaciones en cuanto se selecciona una.
- **feat(`shared-api`):** `AuthService.simularFacultad()`, `facultadSimuladaNombre` y `simulandoFacultad`; `facultadId` devuelve la facultad simulada mientras la simulación está activa. Sólo un usuario con `administrador === 1` puede fijarla (en otra sesión es no-op), vive en memoria, nunca se persiste en `localStorage` y `clearSession()` la descarta. Los guards siguen leyendo `user.facultadId` de `ensureSession()`, así que la simulación no otorga acceso a otro módulo.
- **feat(`shared-api`):** `facultadSimuladaGuard`: exige una facultad simulada activa y, si falta, vuelve a `/inicio` sin cerrar la sesión; sin sesión redirige a `/login`.
- **feat(`novedades-menu`):** Nueva librería `@haberes/novedades-menu` (`type:ui`, `scope:shared`) con `NOVEDADES_MENU_ITEMS` y `NOVEDADES_GRUPOS`, el menú lateral y el directorio del panel principal de Novedades.
- **feat(`ui-layout`):** `<ui-shell>` proyecta el contenido de la app (`<ng-content>`) al inicio del área principal; las apps que no proyectan nada no cambian.
- **feat(`simulador-novedades-e2e`):** Proyecto Playwright (chromium) con `BASE_URL` sobre `http://localhost:4212`: rechazo de usuarios con facultad y de usuarios sin el flag, ingreso del administrador con el pedido de facultad, habilitación del directorio y del aviso al seleccionar, y retorno al directorio cuando falta la selección.
- **feat(CI):** `simulador-novedades` se suma a las matrices `apps` de `deploy-develop.yml`, `deploy-staging.yml` y `docker-publish.yml`; `npm run serve:all` lo levanta en `4212`.

### Changed

- **feat(`novedades`):** El menú lateral y el directorio del panel dejan de vivir en la app (`menu-options.data.ts` se elimina) y pasan a `@haberes/novedades-menu`, para que `novedades` y `simulador-novedades` muestren exactamente las mismas opciones y en el mismo orden.
- **chore(build):** Nuevo alias `@haberes/novedades-menu` en `tsconfig.base.json`.
- **docs:** `README.md` documenta la app, la librería compartida, el puerto `4212` y los comandos de desarrollo; `libs/ui-layout/README.md` documenta la proyección de contenido de `<ui-shell>` y el uso de una librería compartida para los grupos del panel; `docs/architecture.mermaid` suma `simulador-novedades` y `novedades-menu`.

### Tests

- `facultad-simulada.guard.spec.ts`: acceso con facultad activa, retorno a `/inicio` sin cerrar la sesión y redirección a `/login` sin sesión.
- `auth.service.spec.ts`: un administrador simula otra facultad sin alterar la sesión ni `localStorage`, un usuario con facultad no puede simular, y `logout()` descarta la simulación.
- `ui-shell.spec.ts`: el contenido proyectado por la app aparece en la vista autenticada.
- `novedades-menu.data.spec.ts`: el menú cubre todas las pantallas, cada opción tiene label e ícono, el directorio replica el menú sin el panel y todas sus opciones están disponibles.
- `app.routes.spec.ts` (simulador): login con `requireFacultadId: false` + `requireAdministrador: true`, ruta pública de acceso restringido, guards en todas las rutas, `facultadSimuladaGuard` en cada pantalla, `/inicio` sin esa guard y pantallas idénticas a `NOVEDADES_MENU_ITEMS`.
- `app.spec.ts` (simulador): la app se crea y reutiliza el menú del módulo Novedades.
- `simulador.spec.ts` (E2E): usuario con facultad y usuario sin flag terminan en `/sin-acceso` conservando la sesión, el administrador entra y ve el pedido de facultad, la selección habilita el directorio y una pantalla sin facultad vuelve a `/inicio`.

## [0.17.0] - 2026-11-12

### Added

- **feat(`feature-control-periodo`):** Nueva librería y pantalla **Control del período** (`/control-periodo`): registro único por mes con los parámetros que consume la liquidación (fechas de liquidación, pago y depósito, alícuotas, topes SIJP, adicionales, estados docentes y modo de liquidación). Navegación `<`/`>` con rollover de año, recarga al cambiar año/mes, aviso de «período nuevo», badge de estado, `controlId` visible y confirmación cuando se descartan cambios sin guardar.
- **feat(`feature-control-periodo`):** **Copiar período anterior** con confirmación previa, aviso ámbar cuando las fechas copiadas no pertenecen al período destino y mensajes de negocio ante `409` (el período ya tiene datos) y `404` (el mes anterior está vacío).
- **feat(`feature-control-periodo`):** Validaciones de guardado: modo de liquidación y las cuatro fechas obligatorias, `desde ≤ hasta` e importes no negativos. El formulario envía siempre el registro completo y recarga desde el backend después de guardar.
- **feat(`feature-usuarios`):** Nueva librería y pantalla **Usuarios** (`/usuarios`, grupo **Seguridad** del módulo Administrador): listado de usuarios de Haberes (`GET /api/haberes/core/usuario/`) con legajo, apellido y nombre (resueltos con `POST /api/haberes/core/persona/legajos`), alcance (facultad o **Global**) y filtro en vivo por legajo, apellido o nombre. Cada fila habilita o revoca el flag `administrador` con `PUT /api/haberes/core/usuario/{legajoId}/administrador/{valor}`; la sesión actual queda marcada y no puede revocarse el flag a sí misma.
- **feat(`feature-usuarios`):** Sólo los usuarios sin facultad asignada pueden recibir el flag: el botón queda deshabilitado para el resto, el backend rechaza la habilitación y el sistema conserva siempre al menos un administrador. `UsuariosService` es el único cliente de los endpoints de usuarios y de personas por legajo.
- **feat(`shared-api`):** `Persona.administrador` (flag que viene de `usuario`, no de la persona) y `AuthService.esAdministrador`; la sesión revalida el flag contra haberes-core en cada arranque y **no** lo persiste en `localStorage`, igual que `facultadId`.
- **feat(`ui-layout`):** Pipes del design system `umImporte` (formato argentino fijo `1.234.567,89`, modo `'simbolo'` para anteponer `$` y `—` para valores vacíos) y `umFecha` (`dd/MM/yyyy`, con `HH:mm` cuando el dato trae hora real y modos `auto`/`siempre`/`nunca`), independientes de `LOCALE_ID`.
- **feat(`ui-layout`):** Componente `ui-input-fecha`, `ControlValueAccessor` que muestra siempre `dd/mm/aaaa` sin depender del locale del navegador, conserva el valor ISO `yyyy-MM-dd` y mantiene el calendario nativo opcional.
- **feat(`ui-layout`):** Directiva `[uiStickyFooter]` (clase de tema `.um-sticky-footer`) para barras de acciones fijas al pie con `position: sticky`: quedan visibles durante el scroll y no tapan el final del contenido.
- **feat(`feature-categorias`):** Soporte de **puntos ETEC** en el catálogo: columna en la grilla y campo en el formulario. Una categoría con `puntos > 0` se marca como docente, sin básico y sin liquidación por hora, porque se liquida como `puntos × valor del punto`.
- **feat(`feature-etec-asignaciones`):** Nueva pantalla **Asignación de Cargos ETEC** (`/liquidacion/etec/asig-cargos`): búsqueda estándar de persona (`<ui-persona-search>` + legajo/DNI exactos), alta, actualización y baja de asignaciones en `etec_asignacion_cargo` a través de `haberes-etec`. El select de cargos usa `GET /api/haberes/etec/cargo/` filtrado a `puntos > 0 && docente = 1`, la dependencia es obligatoria, y la lista muestra cargo, puntos, dependencia, alta, baja, estado, observaciones e importe del período.
- **feat(`feature-etec-asignaciones`):** Selector de período (año/mes con `<`/`>`) que consulta `GET /api/haberes/core/control/periodo/{anho}/{mes}/opcional` y calcula el importe de referencia como `puntos × valorPuntoEtec`, con aviso cuando el período no tiene valor de punto cargado.
- **feat(`liquidacion`):** Ruta lazy `liquidacion/etec/asig-cargos` con `authGuard` + `moduloGuard` y `DATOS_MODULO`; nueva opción **Asignación de Cargos ETEC** en el menú y en `RUTAS_MIGRADAS`.
- **feat(`administrador`):** Ruta lazy `control-periodo` con `canActivate: [authGuard, administradorGuard]`, ítem **Control del Período** al frente del grupo **Parámetros de cálculo**, y ruta lazy `usuarios` (`feature-usuarios`) con el grupo **Seguridad**; ambas con tarjeta en el panel de inicio.
- **feat(`shared-api`):** `lib/util/fecha.ts` expone `fechaInput` y `fechaPayload` para reconstruir el horario y el offset que devuelve el backend (`yyyy-MM-dd'T'HH:mm:ssXX`) sin correr el día; `fechaPayload` devuelve cadena vacía sin fecha.
- **feat(`haberes-core`):** `GET /api/haberes/core/control/periodo/{anho}/{mes}/opcional` devuelve `200` con el registro o con cuerpo vacío cuando el período es nuevo, sin el `400` del endpoint existente.
- **feat(`haberes-core`):** `POST /api/haberes/core/control/copiar/{anho}/{mes}` crea el período copiando literalmente el mes anterior (incluidas sus fechas); responde `409` si el período destino ya tiene datos y `404` si el anterior no existe. Nuevas excepciones `ControlYaExisteException` y `ControlOrigenException`.
- **feat(`haberes-etec`):** `FeignAuditActorConfig` propaga `X-Usuario-Legajo` / `X-Legajo-Solicitante` de la request entrante a las llamadas Feign hacia `haberes-core`, para que las escrituras ETEC queden auditadas con actor.

### Changed

- **feat(`administrador`):** El acceso al módulo deja de depender sólo de `facultadId == null`: `administradorGuard` exige `facultadId == null` **y** `usuario.administrador === 1`, y el login declara `requireAdministrador: true` para rechazar el ingreso de usuarios sin el flag. La regla es aditiva e implementa `PLANIFICACION_CAMPO_ADMINISTRADOR_USUARIO_HABERES.md` (D1); quienes ya usaban el módulo sin el flag necesitan habilitarlo desde **Usuarios**.
- **feat(`feature-categorias`):** El alta sugiere el siguiente `categoriaId` (máximo de la grilla y `getLast`) en un campo editable, con control de ID duplicado; en edición el ID queda fijo. El período deja de elegirse en pantalla y usa el año/mes del sistema, igual que el cliente anterior. Básico y estado docente muestran vista previa con `umImporte` y el panel de edición queda `sticky` en pantallas anchas.
- **feat(`feature-personas`, `feature-clases`, `feature-sedes`, `feature-cargos-clase`):** Los importes de grilla y formularios pasan a `umImporte` y las fechas de **Personas** a `ui-input-fecha`, en lugar de `number: '1.2-2'` y `<input type="date">`.
- **feat(`liquidacion`):** La opción y la pantalla existentes pasan a llamarse **Asignación de Cargos No Docentes** (`/liquidacion/asig-cargos`); la ruta, el circuito de `cargo` y la grilla (todos los cargos con badge Docente/No docente) no cambian.
- **feat(`liquidacion`):** `OpcionSistema.origenVb6` pasa a ser opcional: la opción ETEC no tiene formulario legacy de origen.
- **feat(`liquidacion`):** se elimina la opción placeholder **Control de Liquidación** (`/liquidacion/control`), que apuntaba al mismo formulario ya migrado al módulo Administrador y no tenía ruta implementada.
- **fix(`feature-control-periodo`):** el campo **Jubilación patronal** se guarda en `jubilpat`; el cliente anterior lo escribía en `osocipat` y lo pisaba, por lo que nunca se persistía.
- **docs:** `README.md` y `AGENTS.md` suman `feature-control-periodo`, `feature-usuarios` y `feature-etec-asignaciones`, y documentan la regla del flag `administrador`; `libs/ui-layout/README.md` documenta las pipes, `ui-input-fecha` y `[uiStickyFooter]`; `docs/architecture.mermaid` agrega las dependencias `administrador → feature-control-periodo`, `administrador → feature-usuarios` y `liquidacion → feature-etec-asignaciones`.

### Tests

- `ControlControllerTest`: período opcional con y sin datos, copia exitosa, `409` cuando el destino existe y `404` cuando falta el mes anterior.
- `ControlServiceTest`: copia campo por campo de los 40 importes, las fechas, los textos y el modo; período destino ocupado sin `save`; origen ausente sin `save`; rollover enero → diciembre.
- `control-periodo.service.spec.ts`: endpoint opcional y `null` para cuerpo vacío, catálogo de modos, `POST`/`PUT` con payload completo, copia sin body y propagación del `409`.
- `control-periodo.component.spec.ts`: período nuevo y existente, aviso de fechas fuera del período, navegación `<`/`>`, descarte cancelado, copia exitosa y bloqueada, mensaje de `409`, validaciones, guarda bloqueada cuando el año escrito no coincide con el período cargado y `POST` vs `PUT` conservando el offset de las fechas.
- `usuarios.component.spec.ts`: listado con nombres y alcance, filtro por legajo, apellido y nombre, y bloqueo de edición de la sesión actual y de los usuarios con facultad.
- `usuarios.service.spec.ts`: listado de usuarios, personas por legajo y `PUT` del flag con el valor en la ruta.
- `administrador.guard.spec.ts`: acceso con `facultadId == null` y `administrador == 1`, denegación sin el flag, denegación con facultad y sin sesión, siempre sin `clearSession()`.
- `auth.service.spec.ts`: el flag se expone desde la sesión revalidada, queda en `false` sin el flag y no se persiste en `localStorage`.
- `fecha.spec.ts`: recorte a `yyyy-MM-dd`, conservación de horario/offset (incluido `Z`), medianoche UTC en altas y cadena vacía.
- `importe.pipe.spec.ts`, `fecha.pipe.spec.ts`, `fecha-input.util.spec.ts`, `input-fecha.spec.ts` y `sticky-footer.directive.spec.ts`: formato argentino de importes y fechas, parseo/emisión ISO del input y clase de tema de la barra fija.
- `categorias.component.spec.ts`: sugerencia del siguiente `categoriaId` al crear.
- `asignaciones-etec.service.spec.ts`: catálogos en paralelo con filtro de cargos ETEC, listado por legajo, `POST` con barra final y `X-Legajo-Solicitante`, `PUT`/`DELETE` por id y valor del punto opcional (con y sin control).
- `asignaciones-etec.component.spec.ts`: catálogos y valor inicial, carga de asignaciones por persona, selector de período con recálculo de importe, aviso sin valor de punto, edición, dependencia obligatoria, `POST`/`PUT` con offset de fechas, baja cancelada y `409` de solape.
- `acceso-facultad.spec.ts` (E2E): el usuario simulado declara `administrador: 0`, acorde a la sesión que valida el `administradorGuard`.
- `FeignAuditActorConfigTest`: copia de headers con request asociada, sin request y respetando un header ya presente.

## [0.16.0] - 2026-11-10

### Added

- **feat(`feature-cargos`):** Nueva pantalla **Asignación de Cargos y Facultades** (`/liquidacion/asig-cargos`): búsqueda estándar con `<ui-persona-search>` más accesos exactos por legajo y DNI (`getPersonaByLegajo` / `getPersonaByDocumento`, disparados con ENTER y blur), grilla de cargos del agente con categoría, dependencia, básico, horas, jornada, presentismo y tipo (docente/no docente). El formulario permite **alta**, **actualización** y **baja** (con confirmación explícita); las fechas se envían con el horario y offset que devolvió el backend para no correr el día.
- **feat(`feature-cargos`):** Panel de **facultades habilitadas**: alta y baja de `personaFacultad` con confirmación, select limitado a las facultades que el agente todavía no tiene y mensaje específico ante `409` (facultad ya habilitada).
- **feat(`feature-cargos`):** Reglas de jornada y horas según la categoría: con `liquidaPorHora` la jornada queda en **Media** y las horas son editables; sin liquidación por hora las horas se envían en cero y la jornada se elige entre Media y Completa.
- **feat(`feature-cargos`):** `AsignacionCargosService` es el único cliente de `/api/haberes/core/cargo`, `/personaFacultad`, `/categoria/asignables`, `/dependencia` y `/facultad`; los catálogos se piden en paralelo con `forkJoin` y cada escritura envía `X-Legajo-Solicitante` para que haberes-core resuelva el actor de auditoría. `asignacion-cargos.models.ts` define el contrato tipado (`Cargo`, `CargoRequest`, `PersonaFacultad`, catálogos) y los helpers `fechaInput`, `fechaPayload`, `textoFecha`, `textoJornada` y `fechaHoy`.
- **feat(`liquidacion`):** Ruta lazy `liquidacion/asig-cargos` con `canActivate: [authGuard, moduloGuard]` y `data: DATOS_MODULO`, más su alta en `RUTAS_MIGRADAS`; la opción del menú deja de ser placeholder y su descripción pasa a "Alta, baja y actualización de cargos del agente y sus facultades habilitadas".
- **feat(`nx`):** `feature-cargos` pasa de `scope:novedades` a `scope:shared` (la consumen `novedades` y `liquidacion`) y `@haberes/feature-cargos` exporta la nueva pantalla, sus modelos y su servicio.

### Tests

- `asignacion-cargos.service.spec.ts`: catálogos en paralelo, listado por legajo, `POST`/`PUT`/`DELETE` de cargos con cabecera de auditoría, facultades habilitadas del legajo y alta/baja por `unique`.
- `asignacion-cargos.component.spec.ts`: estado inicial con catálogos, carga de cargos y facultades al elegir agente, jornada forzada y horas editables con categoría por hora, precarga del formulario al seleccionar un cargo, alta con recarga de grilla, edición conservando el offset de la fecha original, baja cancelada sin llamada al backend y mensaje de duplicado al habilitar una facultad existente.

### Changed

- **docs:** `README.md` describe `feature-cargos` como reportes de cargos y docentes por sede **más** la asignación de cargos y facultades, y el bloque de badges suma `npm` y GitHub Actions; `docs/architecture.mermaid` agrega la dependencia `liquidacion → feature-cargos (AsignacionCargos)`.

## [0.15.0] - 2026-11-09

### Added

- **feat(`feature-liquidacion`):** Nueva librería (`type:feature`, `scope:liquidacion`) para la pantalla **Liquidación Individual** (`/liquidacion/individual`). `LiquidacionIndividualService` es el único cliente del slice `/api/haberes/core/liquidacion-individual` (ficha del período, generar cargos, liquidar, eliminar liquidación, registrar y eliminar novedades) y de `/api/haberes/core/codigo/search`; las escrituras envían `X-Legajo-Solicitante` para que el backend resuelva actor e IP de auditoría. `liquidacion-individual.models.ts` define el contrato tipado de la ficha, sus cargos, novedades, ítems, acciones y respuestas de proceso.
- **feat(`feature-liquidacion`):** Pantalla **Liquidación Individual** (migración de `frmLiqIndividual.frm`): búsqueda estándar con `<ui-persona-search>` y accesos exactos por legajo y DNI, período con navegación `<` `>` y ajuste de año, y ficha con persona, control, antigüedad, liquidación, cargos no docentes, docentes y con clase, novedades e ítems calculados con totales remunerativo, no remunerativo, deducciones y neto. Las acciones (**Generar Cargos**, **Liquidar**, **Eliminar liquidación**, alta y baja de novedades) se habilitan según `acciones` del backend, respetan el bloqueo informado y permiten **Forzar** con confirmación explícita; cada operación muestra el mensaje de resultado o de negocio devuelto por el backend.
- **feat(`liquidacion`):** Ruta lazy `liquidacion/individual` con `canActivate: [authGuard, moduloGuard]` y `data: DATOS_MODULO`, y alta en `RUTAS_MIGRADAS`; el menú deja de abrir el placeholder y su descripción pasa a "Cálculo y recálculo de la liquidación de un legajo".
- **feat(`nx`):** Alias `@haberes/feature-liquidacion` en `tsconfig.base.json` y target `test` con `@angular/build:unit-test` atado a `liquidacion:build:development`.

### Changed

- **docs:** `README.md` incorpora `feature-liquidacion` al árbol del monorepo y a la tabla de librerías, `AGENTS.md` la suma al mapa del workspace y `docs/architecture.mermaid` agrega la dependencia `liquidacion → feature-liquidacion`.

### Fixed

- **fix(`feature-designaciones`):** **Fusionar Todos** separa la duplicación de la fusión: primero procesa los lotes de duplicación del mes anterior y luego relee los docentes del período, igual que el formulario legado (G1). Antes ambas lecturas salían en paralelo, por lo que un período vacío (el único caso donde se permite duplicar) terminaba con una fase de fusión sin legajos.
- **fix(`feature-designaciones`):** La verificación de cargos del período distingue `cargando`, `ok` y `error`: el botón **Fusionar Todos** y la casilla **Duplicar mes anterior** quedan deshabilitados mientras se verifica o si la consulta falla (fail closed), con badge *Verificando cargos del período...* / *Período sin verificar* (G2).
- **fix(`feature-designaciones`):** La cancelación se evalúa entre lotes: el lote ya encolado no se envía y el proceso no depura fusiones cuando se canceló.
- **fix(`feature-designaciones`):** Si falla la depuración de fusiones huérfanas, la pantalla informa **depuración pendiente** y pide reintentar el proceso (G3); el error de lectura de legajos con desarraigo usa ahora el mensaje específico en lugar del genérico del recálculo.

### Tests

- Especificaciones nuevas de `feature-liquidacion`: `LiquidacionIndividualService` (URLs de la ficha, cabecera `X-Legajo-Solicitante` en escrituras, `forzar` en el path y codificación de la búsqueda de códigos) y `LiquidacionIndividualComponent` (estado inicial, carga de ficha al seleccionar legajo, navegación de período con cambio de año, formato de antigüedad, alta de novedad S/N, mensaje de bloqueo y de éxito al liquidar).
- `fusion-todos.component.spec.ts` cubre la duplicación seguida de la relectura del período (G1), la no ejecución ante fallo de lectura y la verificación fallida del período (G2), la cancelación entre lotes, la acumulación de fallos, la depuración pendiente (G3) y el recálculo de desarraigo.

## [0.14.0] - 2026-11-08

### Added

- **feat(`shared-api`):** `AccesoDenegadoService` publica el último acceso denegado como señal (`tipo`: `permiso` | `modulo`, `mensaje`, `clave`, `modulo`, `origen` y `timestamp`) y descarta reportes idénticos repetidos dentro de 5 s. Es la vía no destructiva para explicar un 403 o una denegación de guard sin cerrar la sesión.
- **feat(`shared-api`):** `SIN_ACCESO_RUTA` (`sin-acceso`) es la ruta pública que cada app registra antes del wildcard; `moduloGuard` y `administradorGuard` redirigen allí con `router.parseUrl` en lugar de limpiar la sesión.
- **feat(`shared-api`):** `INACTIVIDAD_CONFIG` (`enabled`, `avisoMs`, `graciaMs`; por defecto 25 minutos de aviso y 2 minutos de gracia) y `SOPORTE_EMAIL` (vacío por defecto) permiten configurar el aviso de inactividad y el correo de la mesa de ayuda sin tocar los componentes.
- **feat(`ui-layout`):** `NoAccesoComponent` (`ui-no-acceso`) explica la denegación, ofrece **Volver**, **Ir al inicio** y el cierre de sesión explícito; `SolicitarAccesoComponent` (`ui-solicitar-acceso`) arma un `mailto:` con módulo, legajo y fecha cuando `SOPORTE_EMAIL` está configurado, y si no lo está indica pedir la habilitación a la mesa de ayuda.
- **feat(`ui-layout`):** `InactividadComponent` (`ui-inactividad`) escucha actividad del documento y, tras `avisoMs` sin interacción, muestra un modal con cuenta regresiva y las acciones **Seguir conectado** y **Cerrar sesión**. Al agotarse la gracia no expulsa al usuario: la sesión de Haberes no tiene token con `exp`, así que el cierre sólo ocurre por decisión explícita.
- **feat(`ui-layout`):** `<ui-shell>` monta `<ui-inactividad>` y muestra un banner `.um-alert-warn` con el mensaje del 403 (`avisoBanner`), su botón **Solicitar acceso** y **Cerrar**.
- **feat(`feature-consultas`):** **Bonos por Dependencia** genera el PDF consolidado en segundo plano. Tras `printPrepareDependencia` en el core, `ConsultasReportService.iniciarPdfBonoDependencia` (`POST /ui/bonoDependencia/pdf/{anho}/{mes}/{dependenciaId}/{salida}`) devuelve un `jobId`; la pantalla consulta `estadoPdfBonoDependencia` cada 1,5 s, muestra el avance (`X de Y`), lista los legajos que quedaron fuera del PDF y descarga el archivo con `descargarPdfBonoDependencia` al quedar `LISTO`. Si el job termina en `ERROR` muestra el mensaje del backend.

### Changed

- **feat(`shared-api`):** `errorInterceptor` separa **401** de **403**: un 401 de datos cierra la sesión y navega a `/login?motivo=sesion-expirada&returnUrl=…` (sin navegar si ya está en el login), mientras que un 403 no toca la sesión y publica su mensaje en `AccesoDenegadoService`. Las rutas `/login` e `/isuservalid` quedan excluidas para no destruir una sesión existente por credenciales inválidas.
- **fix(`ui-auth`):** el login muestra un aviso informativo (`um-alert-warn`) cuando vuelve con `motivo=sesion-expirada`.
- **fix(`liquidacion`):** el `nginx` del módulo amplía `proxy_read_timeout`/`proxy_send_timeout` a 180 s, porque la preparación del lote de bonos sigue siendo sincrónica aunque el PDF se genere en segundo plano.
- **docs:** `AGENTS.md` documenta la separación 401/403, la ruta pública `sin-acceso` y la regla de que las guards deniegan sin `clearSession()`; el README de `feature-consultas` actualiza los endpoints de Bonos por Dependencia al flujo por job.

### Fixed

- **fix(`shared-api`):** `moduloGuard` y `administradorGuard` ya no llaman a `clearSession()` al rechazar por facultad: redirigen a `sin-acceso`, de modo que un usuario autenticado no pierde la sesión por visitar un módulo que no le corresponde.

### Tests

- `error.interceptor.spec.ts` (401 con `returnUrl`, 403 que no navega y excluye login/`isuservalid`), `modulo.guard.spec.ts` actualizado a `UrlTree` hacia `sin-acceso` sin `clearSession`, `no-acceso.spec.ts` (mensaje y ausencia de `mailto:` sin soporte), `inactividad.spec.ts` (aviso, reinicio y cierre sólo explícito) y la especificación de **Bonos por Dependencia** cubriendo prepare → job → progreso → fallidos → descarga y el estado `ERROR`.

## [0.13.1] - 2026-11-03

### Fixed

- **fix(`docker`):** El cache mount de `npm` en la etapa de compilación de `docker/app.Dockerfile` pasa a `id=haberes-frontend-npm,sharing=locked`. El compose compila varias apps en paralelo y todas escribían el mismo cache sin serializar; con escritores simultáneos `npm ci` podía dejar incompleta una dependencia opcional (`npm/cli#4828`) y el build moría al final con "Chunk optimization failed - Cannot find native binding".
- **fix(`docker`):** Después de `npm ci`, la etapa de compilación verifica los binarios nativos con `node -e "require('rolldown'); require('oxc-parser')"`. Esos binarios se cargan recién en la fase "Chunk optimization", así que un `npm ci` incompleto ahora falla en segundos y con un mensaje claro en lugar de abortar al final de la compilación de Nx.

### Removed

- **chore(`liquidacion`):** El menú de Liquidación deja de ofrecer **Mailing de Recibos** (`/movimientos/mailing`). La opción nunca tuvo componente migrado (no figuraba en `RUTAS_MIGRADAS`) y abría el placeholder genérico, de modo que su ruta autogenerada en `app.routes.ts` también desaparece; no queda código de mailing en el repositorio.

## [0.13.0] - 2026-11-02

### Added

- **feat(`shared-api`):** `moduloGuard` restringe una ruta según la asignación de facultad de la sesión validada con `ensureSession()`. Lee `data.requireFacultadId`: `true` exige `facultadId != null`, `false` lo exige nulo y ausente sólo exige sesión. Reutiliza la validación cacheada, por lo que no agrega llamadas HTTP ni toca los servicios de las pantallas.

### Fixed

- **fix(`novedades` / `liquidacion`):** la regla de facultad sólo se evaluaba en el login y podía saltearse con una sesión revalidada (por ejemplo, una facultad asignada o quitada después del login), permitiendo entrar a Novedades sin facultad o a Liquidación con facultad. Todas las rutas de ambas apps aplican `moduloGuard` con `data: DATOS_MODULO` (`requireFacultadId: true` en Novedades, `false` en Liquidación), incluidos los placeholders. Tests nuevos: `modulo.guard.spec.ts`, `app.routes.spec.ts` por app y `acceso-facultad.spec.ts` en `novedades-e2e` (con respuestas de haberes-core simuladas).

### Changed

- **docs:** `libs/shared-api/README.md`, `AGENTS.md` y `docs/architecture.mermaid` documentan `moduloGuard` y la regla `data.requireFacultadId` aplicada al login y a cada ruta protegida de Novedades y Liquidación.

## [0.12.0] - 2026-10-25

### Added

- **feat(`feature-consultas`):** Nueva librería (`type:feature`, `scope:liquidacion`) para el grupo **Consultas y Reportes** del módulo Liquidación. Incluye `ConsultasReportService` (único acceso a `/api/haberes/report/ui/{reporte}/{data|pdf|xlsx}/{params}`, con mensaje de negocio para 401), `ConsultaPeriodoComponent` (mes/año con navegación `<` `>`) y `ReporteTablaComponent` (tabla presentacional: recibe columnas tipadas y secciones con subtotal, sin conocer ningún reporte).
- **feat(`feature-consultas`):** Pantalla **Totales Generales** (`/consultas/totales-generales`, migración de `frmRpTotGeneral.frm`): consulta los grupos y subtotales del período, los muestra en tabla con importes alineados y descarga el PDF y el XLSX del mismo contenido. `totales-generales.models.ts` define el DTO tipado del backend.
- **feat(`feature-consultas`):** Pantalla **Totales Generales por Código** (`/consultas/totales-codigo`, migración de `frmRpTotCodigo.frm`) con las dos salidas del formulario como vistas: **Totales** (códigos con novedad) y **Comparación** (todos los códigos con diferencia). La tabla y las descargas PDF/XLSX siguen la vista elegida.
- **feat(`feature-consultas`):** Pantalla **Comparación entre Meses Consecutivos** (`/consultas/comparacion-meses`, migración de `frmCompEntreMesesConsec.frm`): compara brutos y netos contra el mes anterior (enero usa diciembre del año previo), agrupa por dependencia y descarga PDF/XLSX. Avisa que la comparación de designaciones del sistema anterior no está disponible.
- **feat(`feature-consultas`):** Cuatro pantallas académicas con tabla agrupada y descargas PDF/XLSX del mismo contenido: **Docentes por Sede** (`/consultas/docentes-sede`, facultad + sede), **Designación de Docentes** (`/consultas/designacion-docentes`), **Cursos por Docente** (`/consultas/cursos-docente`) y **Fusión por Docente** (`/consultas/fusion-docente`).
- **feat(`feature-consultas`):** Pantalla **Cargos con Clase por Facultad** (`/consultas/cargos-clase-facultad`) con filtro de facultad, agrupación por sede y períodos desde/hasta en formato MM/AAAA.
- **feat(`feature-consultas`):** `ConsultasCatalogosService` (facultades y sedes) para los filtros de Docentes por Sede y Cargos con Clase.
- **feat(`feature-consultas`):** `ReporteTablaComponent` agrega scroll horizontal para tablas anchas.
- **feat(`liquidacion`):** Rutas lazy `consultas/totales-generales`, `consultas/totales-codigo`, `consultas/comparacion-meses`, `consultas/docentes-sede`, `consultas/designacion-docentes`, `consultas/cursos-docente`, `consultas/fusion-docente` y `consultas/cargos-clase-facultad`, y sus altas en `RUTAS_MIGRADAS`, por lo que el menú y el panel de inicio dejan de mostrar el placeholder.
- **feat(`feature-consultas`):** Ocho **planillas** con tabla y descargas PDF/XLSX del mismo contenido: **Planilla de Liquidables** (`/consultas/planilla-liquidables`, sin filtros: sale del estado vigente y se consulta al abrir), **Cantidad de Cargos** (`/consultas/cantidad-cargos`), **Detalle por Código** (`/consultas/detalle-codigo`, con selector de código), **Cargos por Período** (`/consultas/cargos-periodo`), **Cursos por Período** (`/consultas/cursos-periodo`), **Libro de Sueldos** (`/consultas/libro-sueldos`), **Básicos por Período** (`/consultas/basicos-periodo`) y **Cursos por Contratado** (`/consultas/cursos-contratado`).
- **feat(`feature-consultas`):** **Libro de Sueldos** agrega el botón **LSD (ZIP)** que descarga el Libro de Sueldos Digital de AFIP de los legajos que se están viendo (`ConsultasReportService.descargarLibroSueldosDigital`, `POST` con la lista en el cuerpo y `responseType: 'blob'`).
- **feat(`feature-consultas`):** Pantalla **Bonos por Dependencia** (`/consultas/bonos-dependencia`, migración de `frmImprimir.frm`): filtros Dependencia + Filtro A/D + período, grilla propia con legajo, apellido y nombre, mail institucional y marca de **enviado** (el botón envía los legajos sin marca que tengan mail, como el formulario original), **Imprimir** (prepara y audita el lote en el core y descarga el PDF consolidado, avisando los legajos que fallaron) y **Enviar seleccionados** con progreso X/Y y resultado por legajo.
- **feat(`feature-consultas`):** Pantalla **Histórico de Asignación de Cargos** (`/consultas/historico-cargos`, migración de `frmCargoHist.frm`): selector de categoría, aviso explícito de que el reporte no tiene cuerpo implementado y descarga del PDF del encabezado. No ofrece tabla ni XLSX.
- **feat(`feature-consultas`):** `ConsultasCatalogosService` suma los catálogos de **dependencias**; `ConsultasReportService` suma `enviarBonoDependencia` (envío de un bono del lote).
- **feat(`feature-bonos`):** `BonoReportService.printPrepareDependencia` llama al nuevo `POST /api/haberes/core/bono/dependencia/{dependenciaId}/{anho}/{mes}/{salida}/print-prepare`, que prepara la actividad y audita cada legajo con la IP resuelta en el servidor.
- **feat(`feature-consultas`):** `ConsultasCatalogosService` suma el catálogo de **códigos** para el filtro de Detalle por Código.
- **feat(`liquidacion`):** Rutas lazy y altas en `RUTAS_MIGRADAS` de las ocho planillas, de modo que el menú y el panel de inicio ya no muestran el placeholder en esas opciones.
- **feat(`liquidacion`):** Rutas lazy `consultas/bonos-dependencia` y `consultas/historico-cargos` con sus altas en `RUTAS_MIGRADAS`: el grupo Consultas queda completo (19 de 19 sin placeholder).

### Changed

- **refactor(`feature-bonos`):** El bono individual consume el namespace `/api/haberes/report/ui/bono/**` (antes `/api/haberes/report/bono/ui/**`), que queda detrás de la API key del gateway. Las rutas legacy con IP no cambian.
- **docs:** `README.md` incorpora `feature-consultas` al árbol del monorepo y a la tabla de librerías, `AGENTS.md` la suma al mapa del workspace y `docs/architecture.mermaid` agrega la dependencia `liquidacion → feature-consultas`.

### Fixed

- **fix(`feature-consultas`):** `ConsultasReportService` no agrega la barra final al path cuando un reporte no lleva parámetros (Liquidables), que con el mapeo por defecto de Spring daba 404.

### Tests

- Especificaciones de `ConsultasReportService` (URLs de data/descarga y error 401), de `TotalesGeneralesComponent`, `TotalesCodigoComponent` (vistas Totales/Comparación y descarga de la vista activa) y `ComparacionMesesComponent` (mes anterior, enero → diciembre, descarga y cambio de período), de las cinco pantallas académicas (consulta, agrupación por docente/sede, catálogos, guardas de filtros y descargas) y de `ReporteTablaComponent` (secciones, subtotal, vacío y carga).
- Especificaciones de las ocho planillas: consulta del período, estado vacío, descarga PDF/XLSX y casos propios (guarda sin código en Detalle por Código, consulta sin parámetros en Liquidables, LSD con los legajos visibles y sin datos en Libro de Sueldos), más el caso de URL sin barra final en `ConsultasReportService`.
- Especificaciones de **Bonos por Dependencia** (catálogo de dependencias, guarda sin dependencia, marca de enviados, cálculo de los legajos a enviar, prepare del lote con solicitante, fallidos sin descarga, descarga forzada, envío con progreso y error por legajo) y de **Histórico de Asignación de Cargos** (categorías, guarda, aviso y PDF).

## [0.11.0] - 2026-10-24

### Added

- **feat(`administrador`):** Nueva aplicación `apps/administrador` (puerto 4211) como cuarto proyecto del monorepo, con `project.json` propio (`@angular/build:application`, configuraciones production/development con los mismos budgets de 500 kB/1 MB y 4 kB/8 kB, `serve`, `serve-static`, `lint` y `test` con `@angular/build:unit-test`), entornos con `BACKEND_URL_PLACEHOLDER`/`ENV_NAME_PLACEHOLDER`/`APP_VERSION_PLACEHOLDER`, `nginx.conf` y `entrypoint.sh`. Shell delgado sobre `<ui-shell>` con tres bloques de menú (Personas, Catálogos de liquidación, Parámetros de cálculo), panel de inicio con `<ui-opciones-panel>` y rutas lazy a las siete pantallas del módulo, todas con `canActivate: [authGuard, administradorGuard]`. `npm run serve:all` levanta también la app en 4211.
- **feat(`shared-api`):** `administradorGuard`: revalida la sesión con `AuthService.ensureSession()` y sólo habilita el módulo cuando el usuario validado no tiene facultad asignada, limpiando la sesión y redirigiendo a `/login` en caso contrario. El login de la app `administrador` declara `data: { requireFacultadId: false }`, de modo que un usuario con facultad es rechazado desde el formulario.
- **feat(`shared-api`):** `AuthService` cambia el modelo de sesión: `localStorage` guarda sólo `{ version: 2, legajoId }` bajo `haberes_user` (antes se persistía la `Persona` completa, incluida `facultadId`) y `ensureSession()` revalida persona, usuario y facultad contra haberes-core una vez por arranque, cacheando el resultado y compartiendo la validación en curso entre guards concurrentes. El formato anterior se migra descartando todo lo que no sea el legajo. Se agrega la señal `computed` `facultadId` (null para usuarios sin facultad) y el campo opcional `dependencia` más los campos filiatorios/AFIP (`nacimiento`, `cuil`, `altaDocente`, `ajusteDocente`, `altaAdministrativa`, `ajusteAdministrativo`, `estadoCivil`, `situacionId`, `reemplazoDesarraigo`, `mitadDesarraigo`, `posgrado`, `liquida`, `estadoAfip`, `salida`, `obraSocial`, `actividadAfip`, `localidadAfip`, `situacionAfip`, `modeloContratacionAfip`, `directivoEtec`) en la interfaz compartida `Persona`.
- **feat(`shared-api`):** Helpers exportados desde el barrel: `mensajeDeError(error, porDefecto)` (`lib/util/api-error.ts`) extrae el mensaje de negocio de un `HttpErrorResponse` (status 0 → sin conexión, cuerpo plano o ProblemDetail con `detail`/`message`) y `periodoTexto(periodo)` (`lib/util/periodo.ts`) convierte un período `yyyymm` a `MM/AAAA` (guion para null/0). Ambas con especificación unitaria.
- **feat(`administrador`):** Siete librerías nuevas bajo el tag `scope:administrador`, cada una con componente standalone, servicio, especificación de componente y de servicio, README y target `test` atado a `administrador:build:development`:
  - `feature-personas` — Datos Personales: ficha filiatoria por legajo con búsqueda estándar `<ui-persona-search>`, edición parcial por `PATCH /persona/{legajoId}` (`PersonasService.patchPersona`, sólo los campos modificados), contacto (`/contacto`), validación de mail (`/tool/mailvalidate`), dependencias, CBU por período (`/legajobanco`) y antigüedad (`/antiguedad/last` y `/antiguedad/calculate`), con helpers `fechaInput`/`fechaPayload` que preservan el horario y offset del backend.
  - `feature-categorias` — Categorías: básicos versionados por año/mes (`POST`/`PUT /categoria/{anho}/{mes}`), borrado, y planilla xlsx del sistema (descarga desde `/sheet/generateCategorias` y carga desde archivo).
  - `feature-codigos` — Códigos: ABM de códigos de concepto, grupo contable (`codigo_grupo`: remunerativo, no remunerativo, deducción, total) y vínculo con conceptos AFIP por semestre (`POST /afipConceptoSueldo/search`).
  - `feature-clases` — Clases: ABM de clases de hora cátedra con valor hora y `last` para proponer la PK.
  - `feature-cargos-clase` — Cargos con Clase: ABM del catálogo y consulta de legajos asignados en el período (`/cargoclasedetalle/cargoclase/{id}/{anho}/{mes}`).
  - `feature-adicionales` — Adicional Carga Horaria: tablas (maestro de sólo lectura) con sus rangos de horas y porcentaje, alta y baja de rangos por tabla.
  - `feature-sedes` — Sedes: edición de `geografica` (`PUT /geografica/{id}`) con desarraigo y sede de reemplazo.
- **feat(`feature-designaciones`):** La pantalla `Designaciones` pasa a operar en dos modos sobre el mismo componente: **global** (sesión sin facultad, módulo Liquidación) con liquidadas del período anterior, cursos, fusionadas, totales y acciones Redesignar / Fusionar / Imprimir; y **facultad** (módulo Novedades) limitada a la facultad del usuario en modo consulta. `DesignacionesService` suma `getCargoLiquidacionDocente`, `getDiferenciaDesignaciones` (novedad 27 sin dependencia), `redesignar`, `fusionar(forzar)`, `descargarDetalle` (PDF) y la carga de catálogos (facultades, geográficas, dependencias, categorías, tipos de cargo y de designación); los cursos y fusionadas eligen endpoint por legajo o por facultad según el modo. Nuevo `designaciones.models.ts` exportado desde el barrel.
- **feat(`feature-designaciones`):** Cuatro procesos nuevos consumidos por Liquidación: `CargosClaseAsignacionComponent` (alta, baja y cambio de período hasta de cargos con clase de un docente, con historial de períodos y control de períodos acreditados por el servidor), `CargosClaseDuplicarComponent` (duplicación de los cargos del período origen al rango destino por filas marcadas), `CargosClaseActualizarComponent` (recálculo masivo de valores hora del período vía `cargoclasetool/update/periodo`) y `FusionTodosComponent` (proceso masivo en lotes de 50 legajos con duplicación opcional del mes anterior, fusión y recálculo de desarraigo, progreso, resumen de fallos y cancelación entre lotes).
- **feat(`feature-designaciones`):** `AutorizarNovedadesComponent` sobre `cursocargonovedad`: padrones de pendientes, autorizadas y rechazadas de alta y baja en una sola carga, autorización, rechazo y anulación con respuesta obligatoria, y reportes PDF del período y de pendientes. `CursosConsultaComponent` lista los cursos por facultad y sede con filtro por nombre con debounce, sin asignar nada (alcance real del formulario legado de asignación de materias).
- **feat(`feature-anotador`):** `AnotadorComponent` acepta un `input facultadId` opcional y resuelve la facultad efectiva contra la sesión: sin facultad opera en **modo global** (pendientes y revisados de todo el período vía endpoints `periodo`), permite visar la anotación seleccionada (autorizar/rechazar con respuesta obligatoria) y descarga los reportes PDF de pendientes y de autorizadas/rechazadas del período (por facultad o del período completo). En modo facultad el historial se sigue filtrando por la facultad de la sesión.
- **feat(`feature-designaciones`):** `AsigCursosComponent` gana el modo global (módulo Liquidación): selector de facultad, ABM de cursos (nombre, nivel, anual, semestres y adicional carga horaria), aviso de que actualizar un curso obliga a re-fusionar los legajos asignados, y resolución de nombres de facultad y sede con fallback para respuestas sin relación embebida.
- **feat(tests):** Especificaciones nuevas para las siete librerías del módulo Administrador (componente y servicio), para `AutorizarNovedadesService`, `FusionTodosService`, `CargosClaseActualizarService`, `CargosClaseService` y `DesignacionesService`, para `mensajeDeError`/`periodoTexto`, y ampliación de `auth.service.spec.ts` con los casos de sesión v2 (persistencia sólo del legajo, migración del formato viejo, facultad manipulada ignorada, sin legajo, usuario inexistente, cache de la validación, usuario sin facultad y logout).

### Changed

- **refactor(`shared-api`):** `authGuard` y `unauthGuard` dejan de leer `currentUser$` para pasar por `AuthService.ensureSession()`, de modo que una sesión vieja o manipulada en `localStorage` no alcanza para entrar. `CargosLegajoComponent`, `DocentesSedeComponent` y `AnotadorComponent` toman la facultad de la señal `AuthService.facultadId` en lugar de suscribirse a mano a `currentUser$`.
- **refactor(`liquidacion`):** El menú pierde el grupo "Parámetros y Tablas" (personas, contactos, adicional carga horaria, categorías, cargos con clase, clases, códigos y sedes), que pasa a la app `administrador`; "Asignación de Materias" se reemplaza por "Consulta de Cursos por Facultad y Sede" (`/designaciones/cursos`). `RUTAS_MIGRADAS` incorpora las nueve rutas de designaciones (`general`, `actualizar-cargos-clase`, `anotador`, `autorizar-novedades`, `asig-cursos`, `cargos-clase`, `duplicar-cargos-clase`, `fusionar-todos`, `cursos`) y el panel de inicio describe el alcance ampliado (designaciones y contabilidad).
- **chore(nx):** `feature-designaciones` y `feature-anotador` pasan de `scope:novedades` a `scope:shared` para poder ser consumidas por `liquidacion`, y `tsconfig.base.json` declara los alias `@haberes/feature-personas`, `-adicionales`, `-categorias`, `-cargos-clase`, `-clases`, `-codigos` y `-sedes` (paths reformateados a una línea por alias).
- **ci(deploy):** `docker-publish.yml`, `deploy-develop.yml` y `deploy-staging.yml` agregan `administrador` a la lista `apps` del pipeline reutilizable, por lo que la imagen de la nueva app se publica y despliega junto con `liquidacion` y `novedades`.
- **docs:** `README.md` documenta la app `administrador` (estructura, puerto 4211, comandos de serve/build/test y `docker:app`) y las siete librerías nuevas; `AGENTS.md` agrega la app y las libs al mapa del workspace, el criterio de `test` por app de origen, la sección de sesión v2 con `ensureSession` y la regla de `PATCH /persona/{legajoId}` para ediciones parciales; nuevos READMEs por librería y `libs/shared-api/README.md` describe la señal `facultadId`. `docs/architecture.mermaid` incorpora la app `administrador` con sus siete librerías y `administradorGuard`, y refleja que `liquidacion` también consume `feature-designaciones` y `feature-anotador`.

## [0.10.0] - 2026-10-11

### Changed

- **chore(deps):** **Actualización mayor del frontend a Angular 22.1.8 + Nx 23.3 + TypeScript 6.0.** Paquetes: `@angular/*` 21 → 22.1.8, `@angular/build`, `@angular/cli`, `@angular-devkit/*` y `@schematics/angular` 21 → 22.1.9; `nx` y `@nx/*` 22.7 → 23.3.0; `typescript` 5.9 → 6.0.3; `angular-eslint` 21 → 22.5.0; `typescript-eslint` y `@typescript-eslint/utils` 8.40 → 8.71. La migración: (a) agregó `ChangeDetectionStrategy.Eager` a los componentes (Angular 22 cambió el default a **OnPush**; `Eager` preserva el comportamiento previo, equivalente al `Default` anterior), (b) agregó `withXhr()` a `provideHttpClient` (Angular 22) y (c) dejó la regla nueva `@angular-eslint/prefer-on-push-component-change-detection` en **`warn`** (migrar los componentes a OnPush es una tarea aparte). No aplica el reemplazo de `vitest.workspace.ts` por `vitest.config.ts` de tesorería-frontend: haberes usa el executor `@angular/build:unit-test`. Verificado con `nx run-many -t lint test build` (2 apps + 8 libs) en verde.
- **ci(deploy):** `deploy-pipeline.yml` reemplaza el input `deployRunner` por `deployRunners` (lista JSON de labels): el job `deploy` usa una matriz con `fail-fast: false` y un leg por label, y el `environment` de GitHub toma el nombre del runner. `deploy-develop.yml` declara `["develop"]` y `deploy-staging.yml` declara `["staging", "staging-new"]`, habilitando el despliegue dual de staging.
- **docs:** `README.md`, `AGENTS.md` y las copias de la skill `frontend-guidelines` (`.agents/` y `.opencode/`) actualizan el stack (Angular 22.1.8, Nx 23.3.0, TypeScript 6.0.3), el pipeline de documentación (`generate-docs.yml`) cita Angular 22 y el README describe la matriz de runners del deploy.
- **chore(workspace):** `.gitignore` ignora `.nx/migrate-runs` y `.vitest`, artefactos de la migración a Nx 23 y de las corridas de Vitest.

## [0.9.0] - 2026-10-03

### Added
- **feat(`shared-api`):** Cambio de clave sobre haberes-core: `AuthService.changePassword(data)` (`PUT /api/haberes/core/usuario/cambiarclave`; la verificación de la clave anterior es server-side, responde 204 y la sesión local no se modifica) con el payload tipado `ChangePasswordRequest` en el nuevo `auth.models.ts` (exportados ambos desde el barrel), más el getter sincrónico `currentUserValue` (espejo del AuthService de tesoreria-frontend). Nueva `auth.service.spec.ts` con 3 casos (`HttpTestingController`: payload exacto del PUT, propagación del `detail` del ProblemDetail 400 e hidratación/inalterabilidad de la sesión).
- **feat(`ui-auth`):** `CambioClaveModalComponent` (`<lib-cambio-clave-modal>`, standalone y exportado desde el barrel), espejo del modal de tesoreria-frontend adaptado a Haberes: legajo y nombre precargados de la sesión en sólo lectura, validación de campos completos y de coincidencia de la nueva clave, éxito con "Cambio REALIZADO" y autocierre, y mapeo del error de negocio desde ProblemDetail `detail`, cuerpo en texto plano o `message`. Al abrirse (`isOpen`) resetea el formulario. Nueva especificación con 8 casos y target `test` de librería (`@angular/build:unit-test` atado a `novedades:build:development` + `tsconfig.spec.json`).
- **feat(`ui-layout`):** `UiOpcionesPanelComponent` (`<ui-opciones-panel>`, exportado desde el barrel): panel principal de opciones con la presentación del hub estático de tesorería — cabecera `um-page-header` con contador "disponibles de totales", búsqueda en vivo por nombre/descripción/grupo, secciones por grupo y grilla auto-fill de `um-card` con punto de estado (esmeralda "Disponible" / ámbar "En desarrollo") y badge monoespaciado con el código de la ruta. Tipos `OpcionPanel` y `GrupoPanel`; el estado es estático (lo definen los datos de cada app) porque las rutas internas no se pueden verificar con un ping.
- **feat(`novedades`):** Panel principal `/inicio` con el nuevo `InicioComponent` sobre `<ui-opciones-panel>` y su catálogo `menu-options.data.ts` (`NOVEDADES_GRUPOS`: Designaciones y Consultas, con las cinco opciones migradas marcadas `disponible`); nuevo ítem "Panel Principal" en el sidebar.
- **feat(`liquidacion`):** `RUTAS_MIGRADAS` como fuente única en `menu-options.data.ts`: alimenta a la vez la generación de placeholders de `app.routes.ts` y el estado "Disponible" del panel de `/inicio`.

### Changed
- **feat(`ui-layout`):** El `<ui-shell>` integra el modal de cambio de clave: botón "Cambiar clave" en el bloque de usuario del sidebar y en el header móvil, que abre `<lib-cambio-clave-modal>` (`@haberes/ui-auth`) vía la señal `isCambioClaveOpen` (la dependencia `ui-layout` → `ui-auth` está permitida por las etiquetas `type:ui`). La especificación del shell cubre apertura/cierre del modal.
- **refactor(`ui-layout`):** La marca del `<ui-shell>` pasa a ser siempre texto, espejo del shell de tesoreria-frontend: el sidebar muestra `UM · Haberes` (`text-lg font-bold`) sobre el nombre del módulo (eliminados el bloque horizontal logo + divisor + leyenda "Haberes UM" y el enlace "Ir al inicio") y el header móvil muestra la marca junto al badge de entorno, sin logo ni módulo. Se elimina el input `logoUrl`, cuyo default `/logo.png` renderizaba una imagen rota en `novedades` (el asset sólo existía en `liquidacion`). Actualizada la especificación del shell.
- **refactor(`ui-auth`):** El login prescinde de la imagen `logo.png` (rota en `novedades`) y conserva sólo la cabecera de texto (`um-eyebrow` "Haberes" + `um-page-title` "UM Haberes").
- **refactor(`novedades`):** `Designaciones` se reubicó de `/inicio` a la ruta propia `/designaciones` (menú incluido); `/inicio` pasa a ser el panel de opciones y sigue siendo el destino de la redirección por defecto.
- **refactor(`liquidacion`):** `InicioComponent` pasó de ~170 líneas de diseño propio (paleta slate/blue ad-hoc) a un envoltorio de ~35 líneas sobre `<ui-opciones-panel>` con clases `um-*`; la búsqueda y el filtrado por grupo viven ahora en el componente compartido.
- **docs:** `AGENTS.md` (sección "Brand Display Standards"), `README.md` y la skill `frontend-guidelines` reemplazan las reglas de escala del logotipo institucional por el estándar de marca de texto.

### Removed
- **chore(assets):** Eliminado `apps/liquidacion/public/logo.png`, sin consumidores tras quitar el logo del shell y del login; el favicon se conserva.

## [0.8.0] - 2026-10-03

### Added
- **feat(e2e):** Nuevo proyecto `apps/novedades-e2e` con Playwright (chromium) basado en `nxE2EPreset`: smoke de acceso (sin sesión el guard redirige a `/login` y el formulario renderiza usuario y contraseña sin backend), `webServer` que levanta `novedades:serve` en 4208 con `reuseExistingServer` y variable `BASE_URL` para probar una aplicación ya desplegada. Ejecución vía `npx nx e2e novedades-e2e`. Nuevas devDependencies `@nx/playwright`, `@playwright/test` y `eslint-plugin-playwright` con configuración ESLint flat propia del proyecto.
- **feat(docker):** Dockerfile multinodo compartido `docker/app.Dockerfile` para todas las apps (`--build-arg APP=<app>`): la etapa Node (`npm ci` con cache mount + `npx nx build <app> --configuration=production --skip-nx-cache`) compila dentro de la imagen y la etapa Nginx copia el bundle junto con la config propia de cada app (`nginx.conf`, `entrypoint.sh`), generando el certificado SSL auto-firmado al vuelo; la imagen pasa a ser función exclusiva del código fuente y nunca de un `dist/` local. Nuevo `.dockerignore` que excluye `node_modules`, `dist`, `.angular`, `.nx` y `.git` del contexto de build.
- **feat(`package.json`):** Script `docker:app` (`scripts/docker-image.mjs`) que reconstruye la imagen de una sola app: si encuentra el compose del stack (resuelto vía `LOCAL_RESOURCE`/`HABERES_COMPOSE`) usa `docker compose build` y luego `up -d --no-deps` —o sólo build con `--no-up`—, conservando nombre de imagen (`um-haberes-<app>-client`) y red; si no lo encuentra, cae a `docker build` suelto con `docker/app.Dockerfile`. Valida que el nombre pasado exista en `apps/` (ignora proyectos `-e2e`).
- **feat(tests):** Especificaciones unitarias de servicios de feature con `HttpTestingController`: `AnotadorService` (pendientes y revisados por facultad/año/mes, historial de anotaciones por legajo, acreditación del período y alta de la anotación como cuerpo del POST), `CargosReportService` (detalle de cargos y docentes por sede como blob de reporte, geográficas del core) y `AsignacionCursosService` (sedes, filtro de cursos partido en palabras AND sin condiciones si está vacío, plantel titular/contratado, novedades pendientes de alta/baja, envío de novedad y acreditación del período). `feature-anotador`, `feature-cargos` y `feature-designaciones` reciben el target `test` con executor `@angular/build:unit-test` atado a `novedades:build:development` y su `tsconfig.spec.json`.
- **chore(nx):** Registrados los plugins `@nx/playwright/plugin` (target `e2e`) y `@nx/eslint/plugin` (target `lint`); cache de tareas habilitado para `e2e`; generadores por defecto `e2eTestRunner: playwright` en aplicaciones y `unitTestRunner: vitest-angular` en aplicaciones y librerías; `analytics: false`.

### Changed
- **ci(deploy):** El workflow reutilizable `deploy-pipeline.yml` recibe la matriz de apps como input `apps` (JSON list) y construye/publica las imágenes desde `docker/app.Dockerfile` en el push: eliminados el job `build-images` y el upload/download del artefacto `dist/apps` (la imagen depende sólo del commit chequeado); `nx run-many -t build --configuration=production` corre únicamente en PRs, porque en el push la compilación multietapa dentro de la imagen es el chequeo de compilación. `docker-publish.yml`, `deploy-develop.yml` y `deploy-staging.yml` pasan `apps: ["liquidacion", "novedades"]`; matriz con `fail-fast: false`.
- **ci(docs):** `generate-docs.yml` instala dependencias con `npm ci` en lugar de `npm install`, garantizando reproducibilidad desde el lockfile.
- **docs:** README: sección Docker reescrita con el build multinodo y el script `docker:app`, estructura y comandos documentan `apps/novedades-e2e`, y el párrafo de CI/CD describe el pipeline actualizado; `AGENTS.md` documenta el proyecto e2e, los tests de librerías vía `@angular/build:unit-test`, el comando `docker:app` y los criterios de CI multi-entorno (imagen multietapa como chequeo de compilación en push, tags `sha` y `latest` sólo en `main`).

### Removed
- **chore(docker):** Eliminados los Dockerfiles de runtime `apps/novedades/Dockerfile` y `apps/liquidacion/Dockerfile`, que sólo hacían `COPY dist/apps/<app>/browser` de un build previo y servían bundles obsoletos si no se reejecutaba `nx build`; los reemplaza `docker/app.Dockerfile`. El script `docker:app` y los workflows ya no dependen de `dist/` local.

## [0.7.0] - 2026-10-01

### Added
- **feat(`shared-api`):** `PersonaSearchService`, exportado desde el barrel como acceso único a `/api/haberes/core/persona` de haberes-core: `searchPersonas(termino)` (el término se parte por espacios y cada palabra viaja como condición AND a `POST /search`, equivalentes a `clsREPPersona.formSearch`), `buscar(termino)` (busca desde el primer carácter y sólo cae al legajo exacto si el término es numérico sin coincidencias), `getPersonaByLegajo(legajoId)` (`GET /{legajoId}`) y `getPersonaByDocumento(documento)` (`GET /documento/{documento}`), más el helper `textoPersona`. Especificación con 7 casos unitarios.
- **feat(`ui-layout`):** Buscador estándar `<ui-persona-search>` (`PersonaSearchComponent`, standalone) para todos los formularios del portal (equivale al modal `frmSearchREST` del legacy): coincidencias como `Apellido, Nombre (legajo)`, selección por teclado (flechas resaltan, ENTER confirma, ESC descarta), recarga de la persona completa por legajo antes de emitir `(seleccionada)`, binding `[persona]` para preselecciones del padre, método `limpiar()` y entradas `label`, `placeholder`, `buscandoLabel` y `panelClases`. Incluye especificación del componente.
- **feat(`shared-api`):** Campos opcionales `documento`, `estado` y `dependenciaId` en la interfaz compartida `Persona` (DTO `PersonaResponse`/`PersonaSearchResponse` de haberes-core), tipo único para todos los flujos de búsqueda de personas.
- **feat(`feature-bonos`):** Acceso exacto por legajo y documento en `bono-individual` mediante campos editables propios que consultan `getPersonaByLegajo` / `getPersonaByDocumento` al presionar ENTER o salir del campo.

### Changed
- **refactor(features):** Todas las pantallas que buscan personas migraron al buscador estándar (`<ui-persona-search>` + `PersonaSearchService`): `AnotadorComponent`, `BonoIndividualComponent`, `CargosLegajoComponent`, `DesignacionesComponent` y `AsigCursosComponent`, eliminando las pipelines duplicadas de Subject/debounce/dropdown dentro de cada feature y los imports cruzados a `@haberes/feature-designaciones` para buscar personas.
- **docs:** `AGENTS.md` documenta la nueva sección "Standard Person Search (Buscador de Personas Estándar)" (uso obligatorio del buscador, semántica de `PersonaSearchService`, comportamiento de teclado, accesos exactos por legajo/DNI, tipo compartido `Persona` y excepción de `feature-contabilidad`); actualizados los READMEs de `shared-api`, `ui-layout`, `feature-anotador`, `feature-bonos`, `feature-cargos` y `feature-designaciones`; `docs/architecture.mermaid` refleja ahora el servicio de personas en `shared-api` y `ui-persona-search` en `ui-layout`.

### Removed
- **refactor(`feature-designaciones`):** Eliminados `searchPersonas` y `getPersonaByLegajo` de `DesignacionesService`, que queda sólo con las consultas de cursos cargo y cursos fusión (la búsqueda de personas pertenece al buscador estándar).
- **refactor(`feature-bonos`):** Eliminada la interfaz duplicada `BonoPersona` y el helper local `textoPersona` del componente: se usa el tipo compartido `Persona` y el helper de `@haberes/shared-api`.

## [0.6.0] - 2026-09-28

### Added
- **feat(`ui-layout`):** Shell institucional unificado `UiShellComponent` (`<ui-shell>`) en `@haberes/ui-layout`, composición J2 que reemplaza el ensamblado `ui-navbar` + `ui-sidebar`: sidebar oscuro (`bg-um-sidebar`) con marca UM y nombre de módulo, menú polimórfico (lineal vía `menuItems` para `novedades`; acordeón colapsable vía `menuGroups` para `liquidación`), badge de entorno (`APP_ENV_INFO` con label, color y tooltip con versión), perfil de usuario con sede y facultad, cierre de sesión, header móvil accesible con menú desplegable y vista limpia del `router-outlet` para login/desautenticación.
- **feat(`ui-layout`):** Tema compartido J2 en `libs/ui-layout/src/styles/tokens.css`, importado por el `styles.css` de ambas apps: tokens `@theme static` (paleta `um-*`: `bg-um-sidebar`, `text-um-ink`, `border-um-border`, `bg-um-surface`, `text-um-primary`, tipografía Inter, escala tipográfica y radios) y capa `@layer components` con clases semánticas `.um-page-header`, `.um-eyebrow`, `.um-page-title`, `.um-page-desc`, `.um-label`, `.um-input` (`-invalid`), `.um-btn-primary`, `.um-btn-secondary`, `.um-card`, `.um-badge`, `.um-alert` (`-error`, `-warn`, `-success`) y `.um-table`.
- **feat(`ui-layout`):** Tipos `ShellMenuItem` y `ShellMenuGroup` exportados desde el barrel, con alias de compatibilidad `MenuItem`/`MenuGroup` para los datos de menú existentes (`menu-options.data.ts`).
- **feat(tests):** `ui-shell.spec.ts` que valida el renderizado del shell (menú lineal y agrupado, badge de entorno, usuario/logout y vista desautenticada), reemplazando la antigua especificación de navbar.

### Changed
- **refactor(apps):** `AppComponent` de `novedades` y `liquidación` reducida al uso declarativo de `<ui-shell>` (`moduleName`, `menuSectionLabel`, `menuItems`/`menuGroups`); el control de sesión (`isLoggedIn$`) ahora vive en el shell, eliminando los templates raíz `app.html`/`app.css` y los imports directos de `AuthService` en las apps.
- **refactor(ui):** Migración de todas las vistas al tema J2 con clases `um-*` (en lugar de cadenas de utilidades ad-hoc): `AnotadorComponent`, `BonoIndividualComponent`, `CargosLegajoComponent`, `DocentesSedeComponent`, `ImputacionIndividualComponent`, `AsigCursosComponent`, `DesignacionesComponent` y el login de `ui-auth` (encabezado `um-eyebrow`/`um-page-title`, alertas `um-alert` y logo `h-16 w-auto`).
- **docs:** `README.md` y `AGENTS.md` documentan el sistema de diseño J2 de cuatro capas (tokens, base/densidad, shell estructural y utilidades de componente); actualizados `libs/ui-layout/README.md`, `docs/architecture.mermaid` y el diagrama del pipeline `generate-docs.yml` para reflejar `ui-shell` en lugar de Navbar/Sidebar.

### Removed
- **refactor(`ui-layout`):** Eliminados `NavbarComponent` y `SidebarComponent` (componentes, templates y spec) del barrel público: su responsabilidad se unifica en `UiShellComponent`.

## [0.5.0] - 2026-09-24

### Added
- **feat(`feature-contabilidad`):** Nueva librería `@haberes/feature-contabilidad` para gestión de asientos contables individuales e imputación (`ImputacionIndividualComponent`, `ContabilidadService`, modelos y tests unitarios).
- **feat(skills):** Skill `frontend-guidelines` para lineamientos de diseño corporativo, patrones de tablas contables, uso del logo y prevención de terminología legacy.

### Changed
- **refactor(ui):** Refactorización estética corporativa moderna (Enterprise Institutional Design System):
  - Integración de tipografía Inter, cifras tabulares (`tabular-nums`) para montos y códigos contables, y paleta institucional Slate + Azul UM (`blue-700`).
  - Rediseño de tablas de datos de alta densidad operativa con cabeceras fijas (`backdrop-blur-xs`), bordes tenues y alineación financiera rigurosa.
  - Redimensionamiento y jerarquía del logotipo institucional (`logo.png`, 204×102 px): eliminación de contenedores cuadrados restrictivos y adopción de escala `h-11` (desktop sidebar), `h-20`/`h-24` (login) y `h-8` (móvil).
  - Erradicación integral de referencias a Visual Basic 6 (`.frm`, `.vbp`, "migración de VB6") en títulos, tarjetas, badges y buscadores de toda la interfaz de usuario.
- **docs:** Actualización de `AGENTS.md` y `README.md` con los lineamientos de diseño, reglas de logotipo y estándares de nomenclatura limpia.
- **docs(architecture):** Actualización de `docs/architecture.mermaid` con `feature-contabilidad` (ImputacionIndividual) en la app `liquidacion`.

## [0.4.0] - 2026-09-22


### Added
- **feat(`feature-bonos`):** Nueva librería `@haberes/feature-bonos` para el bono individual del docente (migración de `prjBonos` VB6).
  - `BonoIndividualComponent`: validación de integridad del bono, preparación, descarga de PDF, registro de auditoría con legajo solicitante y envío por email con validación de casilla.
  - `BonoReportService` sobre `/api/haberes/core/bono` y `/api/haberes/report/bono` (endpoints de front `/ui/generatePdf` y `/ui/sendBono`; la IP de auditoría la resuelve el backend, nunca el browser).
  - Modelos tipados (`IntegridadBonoResponse`, `ActividadResponse`, `BonoImpresionResponse`, etc.) exportados desde el barrel.
- **feat(`liquidacion`):** Nueva ruta lazy `/consultas/bono-individual` que monta `BonoIndividualComponent`.
- **feat(`liquidacion`):** Catálogo de opciones del sistema migrado de VB6 (`menu-options.data.ts`) con panel `/inicio` de búsqueda y filtrado por grupos funcionales, y rutas placeholder autogeneradas para las opciones aún no migradas.
- **feat(`ui-layout`):** Sidebar con menús colapsables por grupos (`MenuGroup`, input `menuGroups`); navbar con badge de entorno (label, color y tooltip con versión) junto al usuario.
- **feat(`shared-api`):** Indicador de entorno en runtime: token `APP_ENV_INFO` + `provideAppEnvInfo` (prefija el `document.title`) y `getEnvDisplay()` que normaliza `ENV_NAME` a LOCAL/DESARROLLO/STAGING/PRODUCCIÓN, mostrando "SIN DEFINIR" en rojo si falta.
- **feat(`shared-api`):** Token `API_URL` consumido por `AuthService` y `errorInterceptor` que cierra sesión y redirige a `/login` ante 401/403; ambos registrados en `app.config.ts` de las dos apps.
- **feat(apps):** `environment.development.ts` con `fileReplacements` en el target `build:development` de cada app: en `ng serve` el badge muestra LOCAL sin Docker.
- **feat(apps):** `entrypoint.sh` sustituye además `ENV_NAME_PLACEHOLDER` y `APP_VERSION_PLACEHOLDER` en los `.js` servidos, con defaults evidenciables (`desconocido`/`sin-version`).
- **feat(`package.json`):** Script `serve:all` que levanta novedades (4208) y liquidacion (4209) con concurrently.
- **feat(ci):** Nuevos workflows `ci.yml` (validación de PR a `main`: chequeo de sincronización package/lock, `npm ci`, `nx affected` de lint/test/build), `deploy-develop.yml` y `deploy-staging.yml` (verify + build + deploy multi-entorno).
- **chore(workspace):** Etiquetas `type:*`/`scope:*` en todos los proyectos y reglas `depConstraints` de dirección de dependencias en ESLint; path mapping `@haberes/feature-bonos`; targets de test (Vitest vía `@angular/build:unit-test`) para `shared-api`, `ui-layout` y `feature-bonos`.

### Changed
- **perf(`novedades`):** Todas las rutas pasan a lazy loading con `loadComponent`, eliminando los imports eager de las feature libraries.
- **ci(docker):** Los `Dockerfile` consumen el artefacto `dist/` pre-construido por el pipeline en lugar de compilar multi-stage en la imagen.
- **ci(nginx):** `proxy_pass` del gateway con variable y `resolver 127.0.0.11` para resolución DNS dinámica en Docker.
- **refactor(`shared-api`):** `AuthService.logout()` navega con `Router` en lugar de `window.location.href`; URLs derivadas de `API_URL`.
- **ui:** Puertos de desarrollo porteados a 4208 (novedades) y 4209 (liquidacion) alineados con `docker-compose.yml`; escala tipográfica global 87.5%; marca "Haberes" en navbar/sidebar.
- **chore(nx):** Inputs de lint/test limpiados de `karma.conf.js` obsoleto; fix de `npm ci` y lint en `package-lock.json` (PRs #11 y #12).

### Fixed
- **fix(`ui-layout`):** Especificación de `NavbarComponent` para el badge de entorno (label/color/tooltip y ausencia de badge sin `APP_ENV_INFO`).

## [0.3.1] - 2026-07-10

### Added
- **chore(ci):** Nuevo workflow `docker-publish.yml` para build y push automático de imágenes Docker a Docker Hub.
  - Pipeline matricial que construye imágenes para `liquidacion` y `novedades` en paralelo.
  - Trigger en push a `main`, con cache de capas via GitHub Actions Cache (GHA).
  - Tags automáticos: `latest` y `sha` del commit.
  - Autenticación via secrets `DOCKER_USERNAME` y `DOCKER_PASSWORD`.

### Changed
- **chore(docs):** Actualizado `actions/checkout` de `v4` a `v6` en `generate-docs.yml` para consistencia con `docker-publish.yml`.

## [0.3.0] - 2026-05-13

### Added
- **feat(`feature-designaciones`):** Nueva librería `AsigCursosComponent` para asignación de cursos docentes.
  - Componente `AsigCursosComponent` con gestión completa de altas, bajas y cambios de cargos docentes por curso.
  - Búsqueda de cursos por sede y filtro textual, con grilla de plantel docente actual (titulares y contratados).
  - Formularios de propuesta de novedades (alta/baja/cambio) con validación de acreditación y límite de novedades.
  - Auto-detección de cambios (horas, desarraigo, cambio de cargo) con baja automática del cargo anterior.
  - Servicio `AsignacionCursosService` para API REST de cursos, cargos tipos, geográficas, acreditación y novedades.
  - Reporte PDF de novedades docentes por facultad y período (`/api/haberes/report/novedades/novedadesDocentes`).
- **feat(`feature-cargos`):** Nuevo componente `DocentesSedeComponent` para reporte de docentes por sede.
  - Selector de sede geográfica con carga desde API (`/api/haberes/core/geografica`) y período (mes/año).
  - Descarga de reporte PDF de docentes por sede (`/api/haberes/report/docentes/docentesSede`).
  - Métodos `downloadDocentesSedeReport()` y `getGeograficas()` en `CargosReportService`.
- **feat(`novedades`):** Nuevas rutas `/docentes-sede` y `/asig-cursos` con ítems en el menú lateral.
  - Orden del menú: Asignación Cursos, Docentes por Sede, Cargos x Legajo, Anotador, Designaciones.

### Fixed
- **fix(`feature-cargos`):** Renombrada propiedad `reportUrl` a `cargosReportUrl` en `CargosReportService` para claridad semántica.

### Changed
- **chore(`feature-designaciones`):** Exportado `AsigCursosComponent` desde el barrel `index.ts`.
- **chore(`feature-cargos`):** Exportado `DocentesSedeComponent` desde el barrel `index.ts`.

## [0.2.0] - 2026-05-12

### Added
- **feat(`feature-anotador`):** Nueva librería para gestión de anotaciones docentes.
  - Componente `AnotadorComponent` con búsqueda de personas (por legajo o nombre), historial de anotaciones, lista de pendientes/revisados por facultad/período, y alta de nuevas anotaciones.
  - Integración con acreditación (validación de límite de novedades antes de permitir agregar).
- **feat(`feature-cargos`):** Nueva librería para reportes de cargos por legajo.
  - Componente `CargosLegajoComponent` con búsqueda de personas y descarga de reporte PDF detallado de cargos (`/api/haberes/report/bono/detalleCargos`).
- **feat(`novedades`):** Nuevas rutas `/anotador` y `/cargos` con ítems en el menú lateral de navegación.

### Fixed
- **fix(`feature-designaciones`):** Exportado `DesignacionesService` desde el barrel `index.ts` para permitir su reutilización por otras librerías.

### Changed
- **chore(`tsconfig.base.json`):** Agregados path mappings para `@haberes/feature-anotador` y `@haberes/feature-cargos`.

## [0.1.0] - 2026-05-11

### Added
- Initial release del proyecto `um.haberes.frontend-client`
- **Apps:**
  - `liquidacion`: Módulo de liquidación de haberes con autenticación y layout compartido
  - `novedades`: Módulo de gestión de designaciones con búsqueda de personas, visualización de cursos y designaciones fusionadas
- **Libraries:**
  - `@haberes/ui-layout`: Componentes compartidos de layout (navbar, sidebar)
  - `@haberes/ui-auth`: Componente de login con validación y cambio de contraseña
  - `@haberes/shared-api`: Servicios y guards de autenticación (AuthService, authGuard, unauthGuard)
  - `@haberes/feature-designaciones`: Feature module con DesignacionesComponent y DesignacionesService
- **Infraestructura:**
  - Monorepo Nx 22.7.1 con Angular 21.2 standalone
  - Dockerización multi-stage para cada app con Nginx + SSL + proxy reverso
  - Sustitución runtime de URL de backend via entrypoint script
  - Pipeline CI/CD con GitHub Actions para generación de documentación y deploy a GitHub Pages
  - Tailwind CSS 4 para estilos
  - Vitest para tests unitarios
  - ESLint con configuración flat para linting
