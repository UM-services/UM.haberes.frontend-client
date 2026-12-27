# Um Haberes Frontend Client

![Angular](https://img.shields.io/badge/Angular-22.3.3-DD0031?logo=angular&logoColor=white)
![Nx](https://img.shields.io/badge/Nx-24.1.1-143055?logo=nx&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3.5-06B6D4?logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5.1.2-6E9F18?logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-1.66.0-2EAD33?logo=playwright&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-10.17.0-4B32C3?logo=eslint&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24.15%2B-5FA04E?logo=nodedotjs&logoColor=white)
![npm](https://img.shields.io/badge/npm-11.6.2-CB3837?logo=npm&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-multietapa-2496ED?logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-SSL-009639?logo=nginx&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-CI%2FCD-2088FF?logo=githubactions&logoColor=white)

Frontend corporativo para la gestión de haberes universitarios. Monorepo Nx con aplicaciones Angular 22 standalone.

## Estructura del Proyecto

```
um.haberes.frontend-client/
├── apps/
│   ├── administrador/        # App de Administración de parámetros de Haberes
│   ├── liquidacion/          # App de Liquidación de Haberes
│   ├── novedades/            # App de Gestión de Novedades, Designaciones, Anotaciones y Cargos
│   ├── simulador-novedades/  # Réplica de Novedades con selector de facultad (administradores)
│   ├── novedades-e2e/        # Tests E2E (Playwright) de novedades
│   └── simulador-novedades-e2e/ # Tests E2E (Playwright) del simulador
├── libs/
│   ├── ui-layout/            # @haberes/ui-layout — Shell institucional J2 unificado (ui-shell, ui-opciones-panel)
│   ├── ui-auth/              # @haberes/ui-auth — Login y cambio de clave J2
│   ├── shared-api/           # @haberes/shared-api — Auth con token firmado, permisos efectivos y guards
│   ├── novedades-menu/       # @haberes/novedades-menu — Menú y directorio compartidos de Novedades
│   ├── feature-designaciones/# @haberes/feature-designaciones — Designaciones, asignación de cursos y transferencia de novedades
│   ├── feature-anotador/     # @haberes/feature-anotador — Anotaciones docentes
│   ├── feature-cargos/       # @haberes/feature-cargos — Cargos del legajo, docentes sede y asignación de cargos
│   ├── feature-etec-asignaciones/ # @haberes/feature-etec-asignaciones — Cargos ETEC por puntos y presentismo del período
│   ├── feature-bonos/        # @haberes/feature-bonos — Bono individual del docente
│   ├── feature-liquidacion/  # @haberes/feature-liquidacion — Liquidación individual, general, novedades y declaraciones del período (SIJP, SAC, SICORE, Libro de Sueldos Digital y planilla No Docentes)
│   ├── feature-consultas/    # @haberes/feature-consultas — Consultas y reportes de liquidación
│   ├── feature-contabilidad/ # @haberes/feature-contabilidad — Imputación individual, masiva y parametrización contable, asientos y totales del F.931
│   ├── feature-recibo-config/ # @haberes/feature-recibo-config — Configuración del recibo (contribuciones, empresa emisora, conciliación F.931) y emisión, consulta y verificación de recibos
│   ├── feature-movimientos/  # @haberes/feature-movimientos — Archivos bancarios, emisión individual y excluidos
│   ├── feature-personas/     # @haberes/feature-personas — Datos personales, alta de legajo y CBU
│   ├── feature-categorias/   # @haberes/feature-categorias — Categorías y básicos
│   ├── feature-codigos/      # @haberes/feature-codigos — Códigos de concepto y grupos
│   ├── feature-clases/       # @haberes/feature-clases — Clases y valor hora
│   ├── feature-cargos-clase/ # @haberes/feature-cargos-clase — Cargos con clase
│   ├── feature-adicionales/  # @haberes/feature-adicionales — Adicional carga horaria
│   ├── feature-sedes/       # @haberes/feature-sedes — Sedes y desarraigo
│   ├── feature-control-periodo/ # @haberes/feature-control-periodo — Control del período
│   ├── feature-limite-novedades/ # @haberes/feature-limite-novedades — Límite de carga de novedades del período
│   ├── feature-usuarios/     # @haberes/feature-usuarios — Usuarios y flag administrador
│   └── feature-seguridad/    # @haberes/feature-seguridad — RBAC: permisos por usuario, roles, catálogo y simulador
└── docs/
    └── architecture.mermaid  # Diagrama de arquitectura
```

## Aplicaciones

| App | Puerto Dev | Descripción |
|---|---|---|
| `novedades` | 4208 | Módulo de novedades, designaciones, anotaciones y reportes de cargos docentes |
| `liquidacion` | 4209 | Módulo de liquidación de haberes y catálogo central de operaciones |
| `administrador` | 4211 | Módulo de administración de parámetros, restringido a usuarios sin facultad asignada y con el flag `administrador` de Haberes habilitado |
| `simulador-novedades` | 4212 | Réplica del módulo Novedades para administradores: mismas pantallas con un selector de facultad, para soporte y diagnóstico |

## Librerías

| Librería | Alias | Propósito |
|---|---|---|
| `ui-layout` | `@haberes/ui-layout` | Layout compartido: shell institucional oscuro J2 (`ui-shell`), soporte polimórfico (menú lineal o acordeón), badge de entorno, usuario y cambio de clave; buscador con desplegable en overlay del CDK (`ui-autocomplete`), buscador estándar (`ui-persona-search`) y campos exactos de legajo y documento (`ui-persona-exacta`), panel de opciones (`ui-opciones-panel`), pantalla de acceso restringido (`ui-no-acceso`), aviso de inactividad (`ui-inactividad`), botón de solicitud de acceso (`ui-solicitar-acceso`), pipes `umImporte`/`umFecha`, input de fecha `ui-input-fecha` y directiva `[uiStickyFooter]` |
| `ui-auth` | `@haberes/ui-auth` | Formulario de login corporativo bajo diseño J2 (marca sólo texto) y modal de cambio de clave (`lib-cambio-clave-modal`) |
| `shared-api` | `@haberes/shared-api` | Autenticación con token firmado (login y pre-login), `authInterceptor` (Bearer sólo para la API propia), interceptores de error, indicador de entorno (`APP_ENV_INFO`), guards de rutas (`authGuard`, `moduloGuard`, `administradorGuard`, `facultadSimuladaGuard`, `confirmarSalida`, `permisoGuard`/`permisoRutaGuard`), `PermisosService` con el bundle efectivo y el mapa `rutas-permisos` espejo del backend, `PersonaSearchService` (buscador y claves exactas contra `haberes-core`) y `LegajoActivoService`, que recuerda entre opciones la persona en trabajo (sólo `legajoId` y nombre en `sessionStorage`, con la persona recargada por legajo y descartada en logout/401) |
| `novedades-menu` | `@haberes/novedades-menu` | Menú lateral y directorio del panel principal de Novedades, compartidos entre `novedades` y `simulador-novedades` |
| `feature-designaciones` | `@haberes/feature-designaciones` | Búsqueda y visualización de designaciones, asignación de cursos docentes (altas/bajas/cambios) con encabezado institucional y la antigüedad docente, administrativa y ETEC del legajo en el alta de cargos con clase, autorización de novedades con el cargo vigente del curso y el alcance de la resolución por docente, y transferencia de novedades entre períodos (`/liquidacion/transferir-novedades`) |
| `feature-anotador` | `@haberes/feature-anotador` | Anotaciones docentes: bandeja de pendientes y revisadas con filtro local, historial por período, alta y visado con cambio de decisión |
| `feature-cargos` | `@haberes/feature-cargos` | Reportes de cargos por legajo y docentes por sede (descarga PDF), más la asignación de cargos **no docentes** y facultades habilitadas del legajo (`/liquidacion/asig-cargos`) |
| `feature-etec-asignaciones` | `@haberes/feature-etec-asignaciones` | Asignación de cargos ETEC (cargo por puntos): catálogo de cargos con los puntos vigentes del período seleccionado, alta y baja con dependencia, fechas, observaciones, horas del cargo, veces del básico del maestro de grado, valor del punto y monto fijo del período e importe estimado (`puntos × valor del punto + monto fijo`); registro de la pérdida de presentismo del período por cargo y por los cargos ETEC por horas, con bloqueo en períodos acreditados (`/liquidacion/etec/asig-cargos`) |
| `feature-bonos` | `@haberes/feature-bonos` | Bono individual: integridad, PDF, auditoría y envío por email |
| `feature-liquidacion` | `@haberes/feature-liquidacion` | Liquidación individual por legajo y período: ficha con antigüedad docente, administrativa y ETEC, cargos, novedades, generación de cargos, liquidación y totales por bloque (remunerativos, no remunerativos y descuentos); liquidación general del universo liquidable con procesos masivos; novedades mensuales por concepto con carga individual y por planilla (`.xlsx`); generación de declaraciones del período (archivo SIJP variantes normal y ETEC, **SAC** con simulación y generación, **AFIP/SICORE** con variantes SICORE y registrales, **Libro de Sueldos Digital** por grupo o todos los liquidados y **Planilla No Docentes** por categorías y códigos) |
| `feature-consultas` | `@haberes/feature-consultas` | Consultas y reportes de liquidación: totales, comparaciones, planillas académicas y bonos por dependencia, con tabla y descargas PDF/XLSX del mismo contenido |
| `feature-contabilidad` | `@haberes/feature-contabilidad` | Imputación contable por legajo, balances Debe/Haber y asientos individuales; **imputación masiva** del período con propuesta, ajuste y generación del asiento de sueldos, borrado separado de asiento/imputaciones, generación individual como job asíncrono con reintento y cancelación, y descarga de la planilla comparativa y del cruce; **parametrización contable** de cuentas por cargos, cargos con clase y códigos, con marcado de imputaciones pendientes y edición según `contabilidad.imputaciones_*.editar`; totales del Formulario 931 por período (`/contabilidad/formulario-931`) |
| `feature-recibo-config` | `@haberes/feature-recibo-config` | Configuración y emisión del recibo de haberes: **Contribuciones** del período (`/contabilidad/contribuciones`) con tasas, bases AFIP, seed desde Control y copia del período anterior; **Empresa emisora** (`/contabilidad/empresa`); **Conciliación F.931** (`/contabilidad/conciliacion`); **Recibo de Haberes** individual con PDF verificable (`/consultas/recibo-individual`); **Recibos Emitidos** con registro de entrega (`/consultas/recibos`); **Emisión por lote** como job asíncrono con ZIP (`/consultas/recibos-lote`); y **verificación pública** / **portal del trabajador** por código, sin sesión (`/verificar-recibo/:codigo`, `/mi-recibo`) |
| `feature-movimientos` | `@haberes/feature-movimientos` | Archivos bancarios del período: generación masiva Santander y Otros Bancos como job asíncrono con progreso, historial del período, descarga binaria y reintento, con modalidad CCI visible y tildada por defecto en ambos bancos y **Control de cobertura** (`movimientos.acreditacion_control.consultar`) que compara el total general contra lo generado por banco y lista los faltantes con exportación CSV; orden de pago del período en un paso separado (estado por banco, generación total o parcial con permiso `movimientos.orden_pago.generar`); emisión individual por legajo o documento con ajuste de importe no persistido; y ABM de excluidos con reportes PDF/XLSX (`/movimientos/...`) |
| `feature-personas` | `@haberes/feature-personas` | Ficha de la persona con **alta de legajo** desde el número informado, alta ETEC y antigüedad docente, administrativa y ETEC; contacto y CBU por período |
| `feature-categorias` | `@haberes/feature-categorias` | Categorías, básicos, puntos ETEC, flags (incluida **horas ETEC**) y vigencia mensual, con buscador paginado server-side |
| `feature-codigos` | `@haberes/feature-codigos` | Códigos de concepto, grupo contable y conceptos AFIP |
| `feature-clases` | `@haberes/feature-clases` | Clases de hora cátedra y valor hora |
| `feature-cargos-clase` | `@haberes/feature-cargos-clase` | Cargos con clase y asignaciones por período |
| `feature-adicionales` | `@haberes/feature-adicionales` | Rangos de adicional por carga horaria |
| `feature-sedes` | `@haberes/feature-sedes` | Sedes, desarraigo y sede de reemplazo |
| `feature-control-periodo` | `@haberes/feature-control-periodo` | Control del período: fechas, alícuotas, topes SIJP, modo de liquidación, parámetros **ETEC** por puntos (valor del punto, monto fijo, horas de referencia del cargo por puntos, básico del maestro de grado, presentismo, carrera, garantía y carga horaria), escala de horas de clase del período por tramos (cada tramo con la categoría que liquida sus horas) y escala global de arraigo |
| `feature-usuarios` | `@haberes/feature-usuarios` | Usuarios de Haberes y habilitación del flag `administrador` (`/usuarios`) |
| `feature-seguridad` | `@haberes/feature-seguridad` | RBAC de Haberes: permisos por usuario con roles heredados y excepciones, roles y matriz rol × permiso, catálogo con sincronización del manifiesto y simulador de permisos efectivos (`/seguridad/*`) |
| `feature-limite-novedades` | `@haberes/feature-limite-novedades` | Límite de carga de novedades del período (`/limite-novedades` del módulo Administrador) con alta y edición parcial del registro de acreditación y estado de la carga en sólo lectura |

## Seguridad y Permisos (RBAC)

- **Login con token firmado**: el ingreso se resuelve contra `POST /api/haberes/core/auth/login`, que devuelve un token firmado. La sesión persistida (`haberes_user`, versión 3) guarda **sólo `legajoId` y el token**; facultad, flag administrador y permisos se revalidan siempre contra el backend. El `authInterceptor` agrega `Authorization: Bearer <token>` únicamente a las peticiones de la API propia.
- **Pre-login mínimo**: la pantalla de login usa `GET /api/haberes/core/auth/legajo/{legajoId}`, que informa nombre, si el usuario está habilitado y si es primer ingreso, sin exponer documento, CUIL, facultad ni permisos.
- **Bundle efectivo**: `PermisosService` carga `GET /api/haberes/core/permisoEfectivo/usuario/{legajoId}` al iniciar sesión y lo limpia al cerrarla. Sin bundle (error o sin sesión) todo lo que declara permiso queda oculto (**fail-closed**); para `ADMIN_HABERES` el backend devuelve todas las claves.
- **Gating de rutas y menú**: cada ruta protegida incluye `permisoRutaGuard`, que traduce la URL a claves con el mapa `rutas-permisos` (espejo del mapa del backend, semántica OR y prefijo más específico primero). Sin permiso se informa en `AccesoDenegadoService` y se redirige a `sin-acceso`. Los menús y paneles de inicio filtran sus opciones con el mismo mapa.
- **Rutas públicas de recibo**: en la app Liquidación, la verificación (`/verificar-recibo/:codigo`) y el portal del trabajador (`/mi-recibo`, `/mi-recibo/:codigo`) se registran sin guards. El código impreso en el recibo actúa como capacidad de acceso; la API pública devuelve sólo número, período, tipo, estado y hash, sin datos personales ni importes.
- **Administración del RBAC**: el módulo Administrador expone `/seguridad/permisos` (roles heredados y excepciones por usuario), `/seguridad/roles` (roles y matriz rol × permiso, con `ADMIN_HABERES` protegido), `/seguridad/catalogo` (inventario y sincronización con el manifiesto, con `dryRun`) y `/seguridad/simulador` (permisos efectivos y su origen), cada una protegida por su clave `seguridad.*`.

## Sistema de Diseño Institucional (J2)

Todas las aplicaciones comparten el tema visual **J2** institucional de 4 capas, definido en `libs/ui-layout/src/styles/tokens.css` e importado por cada `apps/<app>/src/styles.css`:

- **Tokens (`@theme static`)**: Paleta `um-*` (`bg-um-sidebar`, `text-um-ink`, `border-um-border`, `bg-um-surface`, `text-um-primary`), tipografía Inter institucional, espaciados y radios. Es la única fuente de colores corporativos.
- **Base y Densidad (`@layer base`)**: Escala global del `87.5%` (~14px base) para maximizar la densidad visual en escritorio, normalización de spinners numéricos y cifras tabulares (`tabular-nums`) para alineación contable precisa.
- **Shell Estructural (`<ui-shell>`)**: Shell J2 (`@haberes/ui-layout`) con sidebar oscuro institucional, badge de ambiente coloreado según entorno (`APP_ENV_INFO`), usuario, sede, cambio de clave, logout y menú polimórfico (lineal para `novedades` y agrupado para `liquidacion`).
- **Utilidades de Componentes (`@layer components`)**: Clases semánticas `.um-*`: `.um-page-header`, `.um-eyebrow`, `.um-page-title`, `.um-page-desc`, `.um-label`, `.um-input` (`.um-input-invalid`), `.um-btn-primary`, `.um-btn-secondary`, `.um-card`, `.um-badge`, `.um-alert` (`-error`, `-warn`, `-success`), `.um-progress`/`.um-progress-bar` (progreso indeterminado), `.um-table` y `.um-sticky-footer`.
- **Pipes y controles compartidos**: `umImporte` (importes en `1.234.567,89`, con modo `'simbolo'` y decimales configurables para valores como el punto ETEC), `umFecha` (`dd/MM/yyyy` con hora opcional, calculado en UTC para que la fecha no se corra de día), `ui-autocomplete` (campo de búsqueda con panel en el overlay del CDK: no lo recorta el `overflow-hidden` de una tarjeta y es obligatorio para todo desplegable de opciones; lo usa `ui-persona-search`), `ui-input-fecha` (fecha `dd/mm/aaaa` estable, valor ISO) y `[uiStickyFooter]` (barra de acciones fija al pie) viven en `@haberes/ui-layout`; no se reimplementan por pantalla.
- **Marca institucional**: La marca del shell y del login es siempre texto (`UM · Haberes` + nombre del módulo en el sidebar; `um-eyebrow`/`um-page-title` en login), espejo de tesoreria-frontend; no se usan logos ni imágenes de marca.
- **Nomenclatura limpia**: Prohibición de términos o referencias a Visual Basic 6 (`.frm`, `.vbp`, etc.) en cualquier título, badge o etiqueta visible al usuario. Ver detalle completo en [AGENTS.md](AGENTS.md).

## Comandos de Desarrollo

```bash
# Servir app en desarrollo
nx serve liquidacion
nx serve novedades
nx serve administrador
nx serve simulador-novedades

# Build producción
nx build liquidacion --configuration=production
nx build novedades --configuration=production
nx build administrador --configuration=production
nx build simulador-novedades --configuration=production

# Tests
nx test liquidacion
nx test novedades
nx test administrador
nx test simulador-novedades

# Tests E2E (levantan la app en 4208 / 4212; BASE_URL apunta a una app desplegada)
nx e2e novedades-e2e
nx e2e simulador-novedades-e2e

# Linting
nx lint liquidacion
nx lint novedades

# Graph de dependencias Nx
nx graph
```

## Arquitectura

Cada app es un SPA independiente servido por Nginx con SSL. Las peticiones `/api/` se redirigen al backend `haberes-gateway-service:8091`. La URL del backend se inyecta en runtime mediante variables de entorno. La imagen se construye con el multinodo `docker/app.Dockerfile` (ver sección Docker).

Ver [docs/architecture.mermaid](docs/architecture.mermaid) para el diagrama de arquitectura.

## Docker

La imagen es **multietapa**: compila la app con Nx *dentro* del contenedor, por
lo que depende sólo del código fuente y nunca de un `dist/` local (reconstruir
la imagen siempre refleja el working tree).

```bash
# Build de una app (requiere exportar LOCAL_RESOURCE si usás compose)
docker build -f docker/app.Dockerfile --build-arg APP=novedades -t um-haberes-novedades-client .

# O vía compose, conservando nombre de imagen y red del stack:
npm run docker:app -- novedades        # build + up -d
npm run docker:app -- liquidacion --no-up
npm run docker:app -- administrador    # módulo administrador (4211)
npm run docker:app -- simulador-novedades  # simulador de Novedades (4212)

# Ejecutar con backend personalizado + entorno/version
docker run -e BACKEND_URL=http://backend:8091 -e ENV_NAME=develop -e APP_VERSION=abc123 -p 443:443 um-haberes-novedades-client
```

La config propia de cada app (`nginx.conf`, `entrypoint.sh`) sigue viviendo en
`apps/<app>/`; `docker/app.Dockerfile` sólo parametriza el nombre con `APP=`.

## Indicador de entorno (runtime)

La SPA se compila **una sola vez** con placeholders y cada contenedor los
sustituye al arrancar (misma imagen en todos los entornos). El `entrypoint.sh`
del Nginx reemplaza en los `.js` servidos:

| Placeholder | Variable de entorno | Default si falta |
|---|---|---|
| `BACKEND_URL_PLACEHOLDER` | `BACKEND_URL` | se deja intacto (aviso en log) |
| `ENV_NAME_PLACEHOLDER` | `ENV_NAME` | `desconocido` → badge rojo |
| `APP_VERSION_PLACEHOLDER` | `APP_VERSION` | `sin-version` |

El valor de `ENV_NAME` se normaliza y muestra como badge junto al usuario y como
prefijo del `document.title`: `local`→LOCAL, `develop/dev`→DESARROLLO,
`staging`→STAGING, `production/prod`→PRODUCCIÓN; cualquier otro valor (incluido
el placeholder sin reemplazar) se muestra como **SIN DEFINIR** en rojo.

En el `.env` de cada server (donde ya vive `BACKEND_URL`) agregar:

```dotenv
# compose local   → ENV_NAME=local
# env-develop/.env    → ENV_NAME=develop
# env-staging/.env    → ENV_NAME=staging
# env-production/.env → ENV_NAME=production
```

Y propagar las variables en el bloque `environment` del servicio frontend del
`docker-compose.yml` (usar `${GITHUB_SHA}` del pipeline como `APP_VERSION`):

```yaml
services:
  novedades:
    environment:
      BACKEND_URL: ${BACKEND_URL}
      ENV_NAME: ${ENV_NAME}
      APP_VERSION: ${APP_VERSION}
```

> En `ng serve` / build `development` no interviene Docker: se usa
> `environment.development.ts` (`env: 'local'`) vía `fileReplacements` en el
> `project.json` de cada app, por lo que el badge muestra LOCAL en local.

## CI/CD

Los tres entornos comparten un único pipeline reutilizable (`deploy-pipeline.yml`)
que ejecuta `verify` (`npm ci` + lint + test, y build de producción sólo en PR),
`publish-docker` (Buildx + push a Docker Hub compilando dentro de la imagen
multietapa `docker/app.Dockerfile`, matriz desde el input `apps`) y `deploy`
(matriz de runners self-hosted vía `deployRunners`, sólo `develop`/`staging`;
`develop` despliega en un runner y `staging` en dos: `staging` y `staging-new`).

| Workflow | Trigger | Descripción |
|---|---|---|
| `ci.yml` | PR a `main` | Validación affected con `npm ci`: lint, test y build de los proyectos impactados. |
| `deploy-pipeline.yml` | `workflow_call` | Pipeline reutilizable de verify + publish (imagen multietapa) + deploy (fuente única para los tres entornos). |
| `docker-publish.yml` | Push a `main` | Llama al pipeline con environment `production`; publica imágenes Docker Hub con tags `<sha>` + `latest`. |
| `deploy-develop.yml` | PR/push a `develop` | Llama al pipeline con environment `develop`; publica `<sha>` y despliega vía runner self-hosted. |
| `deploy-staging.yml` | PR/push a `staging` | Llama al pipeline con environment `staging`; publica `<sha>` y despliega vía runner self-hosted. |
| `generate-docs.yml` | Push a `main` | Genera dashboard documental en GitHub Pages con grafo Nx, historial de commits/PRs y diagrama de arquitectura. |

## Tecnologías

- Node.js 24.15+ (mínimo requerido por Angular CLI 22)
- Angular 22.3.3 (standalone components)
- Nx 24.1.1
- Tailwind CSS 4.3.5
- TypeScript 6.0.3
- Vitest 5
- Playwright 1.66 (E2E)
- ESLint 10
- Docker + Nginx
