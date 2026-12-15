# Repository Instructions

## Workspace

- This is an Nx 24.1.1 monorepo using Angular 22.3.3, TypeScript 6.0.3, Vitest 5.1.2, ESLint 10.17, and npm 11.6.2; use Node.js 24.15+ (the minimum supported by Angular CLI 22).
- Install from the lockfile with `npm ci`; do not use another package manager.
- Applications live under `apps/`: `novedades` (port 4208), `liquidacion` (port 4209), `administrador` (port 4211, restricted to users without an assigned faculty **and** with the `administrador` flag enabled) and `simulador-novedades` (port 4212, the Novedades screens with a faculty selector, for the same administrators). Apps are thin shells: root component with `<ui-shell>`, `app.config.ts`, and `app.routes.ts` only; feature views never live inside `apps/<app>/src/app/`.
- Shared libraries live under `libs/`: `shared-api`, `ui-auth`, `ui-layout`, `novedades-menu`, `feature-designaciones`, `feature-anotador`, `feature-cargos`, `feature-bonos`, `feature-liquidacion`, `feature-etec-asignaciones`, `feature-consultas`, `feature-contabilidad`, `feature-recibo-config`, `feature-movimientos`, and the `administrador` feature set (`feature-personas`, `feature-categorias`, `feature-codigos`, `feature-clases`, `feature-cargos-clase`, `feature-adicionales`, `feature-sedes`, `feature-control-periodo`, `feature-limite-novedades`, `feature-usuarios`). Each feature library owns its screens and services and is consumed by the app whose scope tag it carries.
- `apps/novedades-e2e` and `apps/simulador-novedades-e2e` are Playwright projects (chromium); their generated `e2e` targets start the matching dev server on 4208 / 4212. Set `BASE_URL` to test an already deployed app.
- Use the configured `@haberes/*` path aliases for shared libraries and import public symbols through each library's `src/index.ts`. Nx ESLint enforces module boundaries using project tags (`type:*` and `scope:*`) and dependency direction rules.
  - **Exception for app bootstraps:** import `UiShellComponent` from `@haberes/ui-layout/ui-shell` and `NoAccesoComponent` from `@haberes/ui-layout/no-acceso`, not from the `ui-layout` barrel. Importing the barrel in `app.ts`/`app.routes.ts` pulls every lazy-only component (persona search/exact, opciones-panel, input-fecha, etc.) into the initial bundle; the secondary entry points keep the initial chunk lean. Type-only imports from the barrel are fine (`import type`).

## Commands

- Run one app with `npx nx serve <app>`; configured ports are novedades 4208, liquidacion 4209, administrador 4211 and simulador-novedades 4212 (matching docker-compose.yml).
- Run all local app servers with `npm run serve:all`.
- Build one project with `npx nx build <project>` or all projects with `npx nx run-many -t build`.
- Lint one project with `npx nx run <project>:lint` or all lint targets with `npx nx run-many -t lint`.
- Test one project with `npx nx test <project>` or all test targets with `npx nx run-many -t test --watch=false`. Library unit tests use the `@angular/build:unit-test` executor wired to the build of their app (`novedades:build:development` for Novedades/Liquidación scope, `administrador:build:development` for the Administrador feature libs; see each lib's `test` target and `tsconfig.spec.json`).
- Run E2E with `npx nx e2e novedades-e2e`; set `BASE_URL` to point at a deployed app instead of booting the dev server.
- Rebuild one app's image with `npm run docker:app -- <app>` (multistage `docker/app.Dockerfile`, compiles inside the image); `--no-up` only builds. Requires the compose stack or `docker build -f docker/app.Dockerfile --build-arg APP=<app> .` as fallback.
- Routes use standalone `loadComponent` lazy loading for shared login and feature components; preserve this instead of reintroducing eager imports.
- UI design follows the shared J2 theme: tokens and component utilities live in `libs/ui-layout/src/styles/tokens.css`, every app shell is `@haberes/ui-layout`'s `<ui-shell>`, and views use `um-*` classes (`.um-input`, `.um-btn-primary`, `.um-table`, ...) instead of ad-hoc palettes or one-off class strings.

## Verification And Deployment

- TypeScript and Angular template checking are strict (`strict`, `strictTemplates`, strict injection parameters); preserve those checks rather than loosening compiler options.
- Production builds enforce initial bundle limits of 500 kB warning / 1 MB error and component-style limits of 4 kB warning / 8 kB error.
- All applications build from the shared multistage `docker/app.Dockerfile` with `--build-arg APP=<app>`: the Node stage runs `npm ci` and `npx nx build <app> --configuration=production`, and the Nginx stage copies that build. Images depend only on source, never on a local `dist/apps/`, so do not reintroduce runtime-only Dockerfiles that `COPY dist/`. Per-app config (`nginx.conf`, `entrypoint.sh`) stays in `apps/<app>/`. Keep `node_modules`, `dist`, `.angular`, `.nx` and `.git` out of the build context in `.dockerignore`. Rebuilding through Compose requires `--build` (or `npm run docker:app -- <app>`) because `up -d` reuses an existing image without looking at the source.
- CI criteria (shared with um.tesoreria.frontend-client): PRs to `main` run affected lint/test/build via `ci.yml`; `develop`/`staging` PRs run full verify and pushes additionally publish images, while `main` pushes publish with `latest`. All environments flow through the reusable `.github/workflows/deploy-pipeline.yml`, which takes `apps` (JSON list) and never builds `dist/` in CI to copy into images (the multistage Dockerfile is the compile check on push). Image tags: full commit sha, plus `latest` only on main.
- Each app registers the shared `errorInterceptor` and `API_URL` provider. **HTTP 401** clears the session and returns to `/login?motivo=sesion-expirada`; **HTTP 403 must not clear the session** — it publishes `AccesoDenegadoService` and the shell shows a banner. Every app registers the public `SIN_ACCESO_RUTA` route (`sin-acceso`, `NoAccesoComponent` from `@haberes/ui-layout`) before the wildcard, and `moduloGuard`/`administradorGuard` deny there without calling `clearSession()`. Haberes auth now issues a signed bearer token from `POST /api/haberes/core/auth/login`; `authInterceptor` adds it to every `API_URL` request (never to other backends). Do not bypass it with direct `HttpClient` calls to the core.
- Session persistence stores **`legajoId` and the signed token** in `localStorage` (`haberes_user`, version 3). Never persist `facultadId`, `administrador`, permissions or any other derived field: `AuthService.ensureSession()` revalidates the user and its faculty against `haberes-core` on every app boot, and `PermisosService` loads the effective permission bundle from `/permisoEfectivo/usuario/{legajoId}`. Route guards (`authGuard`, `unauthGuard`, `administradorGuard`, `moduloGuard`, `permisoRutaGuard`) must call `ensureSession()` instead of reading `currentUser$` synchronously. Module access by faculty is checked twice: at login (`data: { requireFacultadId }`: `true` for **Novedades**, `false` for **Liquidación** and **Administrador**) and on every protected route through `moduloGuard`, which reads the same `data.requireFacultadId` (`true` requires `facultadId != null`, `false` requires it to be null; missing data only requires a session). Every new route in those apps must declare `data: DATOS_MODULO`, include `moduloGuard` (the `app.routes.spec.ts` of each app enforces it) and `permisoRutaGuard` for the RBAC gate. **Administrador** adds an explicit flag on top of the faculty rule (additive, `PLANIFICACION_CAMPO_ADMINISTRADOR_USUARIO_HABERES.md`): its login declares `requireAdministrador: true` and `administradorGuard` requires `facultadId == null && usuario.administrador === 1`. The flag is set from the **Usuarios** screen (`feature-usuarios`): only users without faculty can be enabled, self-revocation is blocked in the UI and the backend refuses to leave the system with zero administrators. The RBAC catalog/roles/overrides live in `feature-seguridad` (routes `/seguridad/*`).
- **Simulador Novedades** (`apps/simulador-novedades`) is a separate app for the same administrators: login declares `requireFacultadId: false` + `requireAdministrador: true`; every route uses `[authGuard, moduloGuard, administradorGuard]` with `data.requireFacultadId = false`, and the Novedades screens add `facultadSimuladaGuard`, which requires a faculty chosen in the selector. `AuthService.facultadId` returns the simulated faculty while `simularFacultad()` is active (admin-only, in memory, cleared on logout); access guards must keep reading `user.facultadId` from `ensureSession()`, never the computed, so a simulation can never grant module access. Menu and directory data are shared with Novedades through `@haberes/novedades-menu`.

## UI & Enterprise Design System (Estándares Visuales Institucionales)

- **Aesthetic Philosophy**: Modern enterprise university portal ("anti-vibecoding"). Interfaces must convey institutional solidity, high data density, clear visual hierarchy, and sober elegance. Avoid decorative gimmicks, toy-like floating cards, excessive borders, or gratuitous heavy gradients.
- **Styling Architecture**: Tailwind CSS v4 (`@tailwindcss/postcss`). Keep custom CSS minimal in `styles.css` (custom scrollbars); the shared J2 theme `libs/ui-layout/src/styles/tokens.css` is the single source of corporate tokens. Component templates must use the semantic `um-*` classes (`.um-input`, `.um-btn-primary`, `.um-card`, `.um-table`, ...) first and utility classes with theme tokens for layout, instead of ad-hoc palettes or one-off class strings.
- **Color Palette & Semantic Roles**:
  - *Neutrals (um tokens)*: Page canvas `bg-um-canvas`, secondary surfaces `bg-um-surface`, cards `bg-white`, hairline borders `border-um-border` / `border-um-border-strong`, primary text `text-um-ink`, secondary `text-um-text`, muted micro-copy `text-um-muted`; dark shell sidebar `bg-um-sidebar` with `text-um-sidebar-text` / `text-um-sidebar-muted`.
  - *Brand & Primary Accent*: Universidad de Mendoza deep cobalt/royal blue via um tokens (`text-um-primary`, `bg-um-primary hover:bg-um-primary-hover`, selected states `bg-um-selected text-um-primary`, sidebar active `bg-um-sidebar-active text-white`).
  - *Semantics*: Emerald for positive balances/reconciled entries (`text-emerald-700 bg-emerald-50 border-emerald-200`), Amber for pending/auditing (`text-amber-700 bg-amber-50 border-amber-200`), Rose for errors/unbalanced entries (`text-rose-700 bg-rose-50 border-rose-200`).
- **Typography & Numerical Data**:
  - Global font: **Inter** (`var(--font-um)`), subpixel rendering (`antialiased text-um-ink`).
  - Numeric & currency alignment: Always use tabular numbers (`tabular-nums`) and monospace font (`font-mono`) for monetary amounts, legajo numbers, accounting codes, and balance totals. Right-align all numerical and financial columns in data tables.
  - Micro-labels and section headers: Crisp, compact metadata using `text-[10px]` or `text-[11px]`, `font-bold` or `font-semibold`, uppercase, with `tracking-wider`.
- **Data Tables & Density**:
  - Design for enterprise workflows: use the semantic `.um-table` (compact `text-sm`, uppercase micro-headers in `text-um-muted`, hairline `border-um-border` row dividers); for bespoke tables keep sticky `thead`, compact cell padding (`py-2 px-3`) and subtle hover feedback.
- **Form Controls & Inputs**:
  - Use `.um-input` (`.um-input-invalid` for error state), `.um-label`, `.um-btn-primary` and `.um-btn-secondary` instead of per-field class strings; compact height and subdued focus rings come from the theme.
- **Búsquedas con desplegable (`ui-autocomplete`)**:
  - Todo campo que busque y muestre opciones (códigos, conceptos, personas) usa `<ui-autocomplete>` de `@haberes/ui-layout`. El panel se renderiza en el overlay del CDK, fuera del DOM de la pantalla: por eso **nunca** lo recorta un `overflow-hidden` de una tarjeta.
  - Está prohibido volver a implementar el panel con `position: absolute` dentro de tarjetas ni "mitigarlo" con `max-h-40`/`panelClases`: el recorte deja visible ~20 px (menos de una fila) y fue el defecto del buscador de códigos de Liquidación Individual.
  - Contrato: el componente no hace HTTP; el padre resuelve `[opciones]` y `[cargando]`, escucha `(buscar)` (debounced desde `[minCaracteres]`), `(escrito)` (cada tecla, para invalidar la selección) y `(seleccionada)`; `[formatear]` define el texto que queda en el campo. Alto por defecto `maxAlto = 320` (≈10 filas); no bajarlo de 240. El panel puede ser más ancho que el input: `anchoMinimo` (default 320) y `anchoMaximo` (default 560), con clamp al viewport y recálculo al abrir y al redimensionar.
  - Si una pantalla necesita un panel más ancho o más alto, se ajustan los inputs `anchoMinimo`/`maxAlto` del componente, no el layout de la tarjeta.
- **Period Selectors (Mes / Año)**:
  - Every period selector uses two numeric inputs, never a dropdown of month names: mes `type="number" min="1" max="12"` with `um-input w-20 text-center font-mono tabular-nums`, año `type="number" min="2000" max="2100"` with `um-input w-24 text-center font-mono tabular-nums`; reload on `(change)` and `(keydown.enter)`.
  - Month names appear only in descriptive text (headers, footers, messages), never as the input control. Reference implementation: `libs/feature-control-periodo`.
- **Conventions Before Novelty**: When a screen needs an interaction that does not exist yet, or an existing convention seems improvable, present the options to the user and wait for an answer before implementing. Do not introduce a new pattern (a select instead of a numeric input, a new endpoint shape, a different date format) on your own judgement.

## Standard Person Search (Buscador de Personas Estándar)

- Every screen that looks up a person MUST use the standard search: the `<ui-persona-search>` component from `@haberes/ui-layout`, backed by `PersonaSearchService` from `@haberes/shared-api`. Do NOT re-implement search pipelines (Subject/debounce/dropdown wiring) inside feature libs, and do NOT add persona-search methods to feature services.
- `PersonaSearchService` is the only client for haberes-core's `/api/haberes/core/persona` endpoints; the backend already implements the query semantics, so it must not be modified for UI search needs:
  - `searchPersonas(termino)` / `buscar(termino)`: `POST /search` with the term split by spaces into an array of words (each one is an AND `LIKE '%word%'` condition over `vw_persona_search.search`, ordered by apellido/nombre, top 50 server-side). `buscar` searches from the first character (no minimum length) and only falls back to the exact legajo when the term is numeric and the text search found nothing.
  - `getPersonaByLegajo(legajoId)` → `GET /persona/{legajoId}`; `getPersonaByDocumento(documento)` → `GET /persona/documento/{documento}`.
- `<ui-persona-search>` behavior (mirrors the legacy typeahead modal: multi-word list, keyboard selection):
  - Results render as `Apellido, Nombre (legajo)`; ArrowDown/ArrowUp move the highlight, ENTER confirms, ESC closes the panel.
  - On selection it re-fetches the complete persona by legajo before emitting `(seleccionada)`; when the user edits the text after a selection it emits `null` once and keeps the typed text intact (parent echoes through `[persona]` are ignored).
  - Inputs: `label`, `placeholder`, `buscandoLabel`, `[persona]` for parent-side preselections, and the `limpiar()` method to reset the field without emitting.
- `<ui-persona-exacta>` renders the Legajo and Documento fields together (responsive grid). Inputs: `[persona]` (syncs both fields, no emission), `labelLegajo`, `labelDocumento`, `placeholderLegajo`, `placeholderDocumento`; outputs: `(seleccionada)` and `(errorBusqueda)`; method `limpiar()`. Use it next to `ui-persona-search`, never instead of it.
- **Every person screen offers both the standard search and the exact-key fields.** Compose `<ui-persona-search>` with `<ui-persona-exacta>` (from `@haberes/ui-layout`) and bind both `(seleccionada)` outputs to the screen's same funnel. `ui-persona-exacta` owns the legajo/documento ENTER-and-blur lookups (`getPersonaByLegajo` / `getPersonaByDocumento`), the digit validation and the error message; it emits `(seleccionada)` on success and `(errorBusqueda)` for the screen banner, and shows the error inline. Never re-implement exact-key lookups or numeric branches inside feature services/components.
- The shared type is `Persona` (`@haberes/shared-api`, defined in `auth.service.ts`, with `documento`, `estado` and `dependenciaId`); do not define per-feature duplicate persona interfaces.
- Partial persona updates from the `administrador` module **must** use `PATCH /api/haberes/core/persona/{legajoId}` with only the changed fields (`PersonasService.patchPersona`). Never use the full-replacement `PUT /persona/{legajoId}` for partial edits: it nulls every field omitted from the body.
- **Legajo activo entre opciones:** las pantallas que operan sobre una persona conservan el legajo con `LegajoActivoService` (`@haberes/shared-api`). Cada pantalla inyecta el servicio, publica la persona elegida en su funnel de selección con `fijar(persona)` y, al iniciar, llama a `restaurar()` y aplica la persona resultante con el mismo funnel. No publicar `null` por ediciones transitorias del buscador ni limpiar el legajo en los resets internos: sólo cambia con una selección positiva o con `olvidar()` (lo invoca `AuthService.clearSession()`). El servicio persiste sólo `legajoId` + `apellidoNombre` en `sessionStorage` (`haberes_legajo_activo`) y recarga la persona completa por legajo. Una pantalla nueva que busque personas debe seguir este patrón.
- Exception: `feature-contabilidad` belongs to another backend and keeps its own service; do not migrate it to the standard search or "unify" its endpoints. It participates in the active legajo by calling `LegajoActivoService` from its own selection funnel.

## Brand Display Standards (Marca Institucional)

- **Text Brand Mark, No Logos**: The `<ui-shell>` brand is always text — there is no `logoUrl` input and no institutional logo image anywhere in the shell or login (mirrors the tesoreria-frontend shell).
- **Desktop Sidebar**: `UM · Haberes` (`text-lg font-bold leading-6`) stacked over the module name (`text-sm text-um-sidebar-muted`), inside the `border-b border-white/20 px-3 pb-6` block.
- **Mobile Header**: brand text `UM · Haberes` plus the environment badge; no logo and no module name, same as tesorería.
- **Login**: text-only header (`um-eyebrow` "Haberes" + `um-page-title` "UM Haberes"); do not reintroduce a `logo.png` image.

## Nomenclature & Legacy VB6 Strict Ban (Nomenclatura y Limpieza de UI)

- **Strict UI Ban**: NEVER expose Visual Basic 6 legacy artifacts in user-facing UI. This includes:
  - No `.frm` or `.vbp` file extensions in titles, cards, directory tables, or badges.
  - No phrases mentioning "migración desde VB6", "formulario VB6", or legacy project names (`prjBonos.vbp`).
- **Modern Institutional Copy**:
  - Use clean domain terminology: "Módulo Contable", "Asiento Individual", "Operaciones de Liquidación", "Catálogo Unificado", "Módulo en Desarrollo".
  - Status indicators must use product terminology: e.g. "Planificado en Desarrollo" instead of "Pendiente de migración".
- **Internal Backward Compatibility**: Internal routing or model fields named `origenVb6` may be retained in TypeScript data structures/routing definitions for backend protocol mapping or search fallback, but they MUST NEVER be rendered into HTML templates or exposed to users.


<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

## General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->
