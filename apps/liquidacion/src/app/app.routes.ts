import { Route, Routes } from '@angular/router';
import { SIN_ACCESO_RUTA, authGuard, moduloGuard, permisoRutaGuard, unauthGuard } from '@haberes/shared-api';
import { NoAccesoComponent } from '@haberes/ui-layout/no-acceso';
import { RUTAS_MIGRADAS, TODAS_LAS_OPCIONES } from './menu-options.data';

/** Liquidación es un módulo global: sólo entra un usuario sin facultad asignada. */
const DATOS_MODULO = { requireFacultadId: false } as const;

const bonoIndividualRoute: Route = {
  path: 'consultas/bono-individual',
  loadComponent: () => import('@haberes/feature-bonos').then(m => m.BonoIndividualComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const liquidacionIndividualRoute: Route = {
  path: 'liquidacion/individual',
  loadComponent: () =>
    import('@haberes/feature-liquidacion').then(m => m.LiquidacionIndividualComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const liquidacionGeneralRoute: Route = {
  path: 'liquidacion/general',
  loadComponent: () =>
    import('@haberes/feature-liquidacion').then(m => m.LiquidacionGeneralComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const novedadesRoute: Route = {
  path: 'liquidacion/novedades',
  loadComponent: () => import('@haberes/feature-liquidacion').then(m => m.NovedadesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const sijpRoute: Route = {
  path: 'liquidacion/sijp',
  loadComponent: () => import('@haberes/feature-liquidacion').then(m => m.SijpComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const transferirNovedadesRoute: Route = {
  path: 'liquidacion/transferir-novedades',
  loadComponent: () =>
    import('@haberes/feature-designaciones').then(m => m.TransferirNovedadesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const asigCargosRoute: Route = {
  path: 'liquidacion/asig-cargos',
  loadComponent: () =>
    import('@haberes/feature-cargos').then(m => m.AsignacionCargosComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const etecAsigCargosRoute: Route = {
  path: 'liquidacion/etec/asig-cargos',
  loadComponent: () =>
    import('@haberes/feature-etec-asignaciones').then(m => m.AsignacionesEtecComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const planillaNoDocentesRoute: Route = {
  path: 'liquidacion/planilla-no-docentes',
  loadComponent: () =>
    import('@haberes/feature-liquidacion').then(m => m.PlanillaNoDocentesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const sacRoute: Route = {
  path: 'liquidacion/sac',
  loadComponent: () => import('@haberes/feature-liquidacion').then(m => m.SacComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const sicoreRoute: Route = {
  path: 'liquidacion/afip-sicore',
  loadComponent: () => import('@haberes/feature-liquidacion').then(m => m.SicoreComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const libroSueldosDigitalRoute: Route = {
  path: 'liquidacion/libro-sueldos-digital',
  loadComponent: () =>
    import('@haberes/feature-liquidacion').then(m => m.LibroSueldosDigitalComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const totalesGeneralesRoute: Route = {
  path: 'consultas/totales-generales',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.TotalesGeneralesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const totalesCodigoRoute: Route = {
  path: 'consultas/totales-codigo',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.TotalesCodigoComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const comparacionMesesRoute: Route = {
  path: 'consultas/comparacion-meses',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.ComparacionMesesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const docentesSedeRoute: Route = {
  path: 'consultas/docentes-sede',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.DocentesSedeComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const designacionDocentesRoute: Route = {
  path: 'consultas/designacion-docentes',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.DesignacionDocentesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const cursosDocenteRoute: Route = {
  path: 'consultas/cursos-docente',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.CursosDocenteComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const fusionDocenteRoute: Route = {
  path: 'consultas/fusion-docente',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.FusionDocenteComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const cargosClaseFacultadRoute: Route = {
  path: 'consultas/cargos-clase-facultad',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.CargosClaseFacultadComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const liquidablesRoute: Route = {
  path: 'consultas/planilla-liquidables',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.LiquidablesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const cantidadCargosRoute: Route = {
  path: 'consultas/cantidad-cargos',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.CantidadCargosComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const detalleCodigoRoute: Route = {
  path: 'consultas/detalle-codigo',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.DetalleCodigoComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const cargosPeriodoRoute: Route = {
  path: 'consultas/cargos-periodo',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.CargosPeriodoComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const cursosPeriodoRoute: Route = {
  path: 'consultas/cursos-periodo',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.CursosPeriodoComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const libroSueldosRoute: Route = {
  path: 'consultas/libro-sueldos',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.LibroSueldosComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const basicosPeriodoRoute: Route = {
  path: 'consultas/basicos-periodo',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.BasicosPeriodoComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const cursosContratadoRoute: Route = {
  path: 'consultas/cursos-contratado',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.CursosContratadoComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const historicoCargosRoute: Route = {
  path: 'consultas/historico-cargos',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.HistoricoCargosComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const bonosDependenciaRoute: Route = {
  path: 'consultas/bonos-dependencia',
  loadComponent: () => import('@haberes/feature-consultas').then(m => m.BonosDependenciaComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const imputacionIndividualRoute: Route = {
  path: 'contabilidad/imputacion-individual',
  loadComponent: () => import('@haberes/feature-contabilidad').then(m => m.ImputacionIndividualComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const formulario931Route: Route = {
  path: 'contabilidad/formulario-931',
  loadComponent: () => import('@haberes/feature-contabilidad').then(m => m.Formulario931Component),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const contribucionesRoute: Route = {
  path: 'contabilidad/contribuciones',
  loadComponent: () =>
    import('@haberes/feature-recibo-config').then(m => m.ContribucionesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const empresaRoute: Route = {
  path: 'contabilidad/empresa',
  loadComponent: () =>
    import('@haberes/feature-recibo-config').then(m => m.EmpresaComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const conciliacionRoute: Route = {
  path: 'contabilidad/conciliacion',
  loadComponent: () =>
    import('@haberes/feature-recibo-config').then(m => m.ConciliacionComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const reciboIndividualRoute: Route = {
  path: 'consultas/recibo-individual',
  loadComponent: () =>
    import('@haberes/feature-recibo-config').then(m => m.ReciboComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const recibosRoute: Route = {
  path: 'consultas/recibos',
  loadComponent: () =>
    import('@haberes/feature-recibo-config').then(m => m.RecibosComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const reciboLoteRoute: Route = {
  path: 'consultas/recibos-lote',
  loadComponent: () =>
    import('@haberes/feature-recibo-config').then(m => m.ReciboLoteComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const verificarReciboRoute: Route = {
  path: 'verificar-recibo/:codigo',
  loadComponent: () =>
    import('@haberes/feature-recibo-config').then(m => m.VerificarReciboComponent)
};

const miReciboRoute: Route = {
  path: 'mi-recibo',
  loadComponent: () =>
    import('@haberes/feature-recibo-config').then(m => m.MiReciboComponent)
};

const miReciboCodigoRoute: Route = {
  path: 'mi-recibo/:codigo',
  loadComponent: () =>
    import('@haberes/feature-recibo-config').then(m => m.MiReciboComponent)
};

const imputacionMasivaRoute: Route = {
  path: 'contabilidad/imputacion-masiva',
  loadComponent: () => import('@haberes/feature-contabilidad').then(m => m.ImputacionMasivaComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const imputacionesCargosRoute: Route = {
  path: 'contabilidad/imputaciones-cargos',
  loadComponent: () =>
    import('@haberes/feature-contabilidad').then(m => m.ParametrizacionContableComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: { ...DATOS_MODULO, tipo: 'cargos' }
};

const imputacionesCargosClaseRoute: Route = {
  path: 'contabilidad/imputaciones-cargos-clase',
  loadComponent: () =>
    import('@haberes/feature-contabilidad').then(m => m.ParametrizacionContableComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: { ...DATOS_MODULO, tipo: 'clases' }
};

const imputacionesCodigosRoute: Route = {
  path: 'contabilidad/imputaciones-codigos',
  loadComponent: () =>
    import('@haberes/feature-contabilidad').then(m => m.ParametrizacionContableComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: { ...DATOS_MODULO, tipo: 'codigos' }
};

const designacionesGeneralRoute: Route = {
  path: 'designaciones/general',
  loadComponent: () => import('@haberes/feature-designaciones').then(m => m.DesignacionesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const actualizarCargosClaseRoute: Route = {
  path: 'designaciones/actualizar-cargos-clase',
  loadComponent: () => import('@haberes/feature-designaciones').then(m => m.CargosClaseActualizarComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const anotadorRoute: Route = {
  path: 'designaciones/anotador',
  loadComponent: () => import('@haberes/feature-anotador').then(m => m.AnotadorComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const autorizarNovedadesRoute: Route = {
  path: 'designaciones/autorizar-novedades',
  loadComponent: () => import('@haberes/feature-designaciones').then(m => m.AutorizarNovedadesComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const asigCursosRoute: Route = {
  path: 'designaciones/asig-cursos',
  loadComponent: () => import('@haberes/feature-designaciones').then(m => m.AsigCursosComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const cargosClaseAsignacionRoute: Route = {
  path: 'designaciones/cargos-clase',
  loadComponent: () => import('@haberes/feature-designaciones').then(m => m.CargosClaseAsignacionComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const cargosClaseDuplicarRoute: Route = {
  path: 'designaciones/duplicar-cargos-clase',
  loadComponent: () => import('@haberes/feature-designaciones').then(m => m.CargosClaseDuplicarComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const fusionTodosRoute: Route = {
  path: 'designaciones/fusionar-todos',
  loadComponent: () => import('@haberes/feature-designaciones').then(m => m.FusionTodosComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const cursosConsultaRoute: Route = {
  path: 'designaciones/cursos',
  loadComponent: () => import('@haberes/feature-designaciones').then(m => m.CursosConsultaComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const santanderMasivoRoute: Route = {
  path: 'movimientos/santander',
  loadComponent: () => import('@haberes/feature-movimientos').then(m => m.SantanderMasivoComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const otrosBancosMasivoRoute: Route = {
  path: 'movimientos/otros-bancos',
  loadComponent: () => import('@haberes/feature-movimientos').then(m => m.OtrosBancosMasivoComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const santanderIndividualRoute: Route = {
  path: 'movimientos/santander-individual',
  loadComponent: () =>
    import('@haberes/feature-movimientos').then(m => m.SantanderIndividualComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const otrosBancosIndividualRoute: Route = {
  path: 'movimientos/otros-bancos-individual',
  loadComponent: () =>
    import('@haberes/feature-movimientos').then(m => m.OtrosBancosIndividualComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const excluidosRoute: Route = {
  path: 'movimientos/excluidos',
  loadComponent: () => import('@haberes/feature-movimientos').then(m => m.ExcluidosComponent),
  canActivate: [authGuard, moduloGuard, permisoRutaGuard],
  data: DATOS_MODULO
};

const opcionesRoutes: Routes = TODAS_LAS_OPCIONES
  .filter(opcion => !RUTAS_MIGRADAS.has(opcion.path))
  .map(opcion => ({
    path: opcion.path.startsWith('/') ? opcion.path.slice(1) : opcion.path,
    loadComponent: () => import('./placeholder-opcion.component').then(m => m.PlaceholderOpcionComponent),
    canActivate: [authGuard, moduloGuard, permisoRutaGuard],
    data: {
      ...DATOS_MODULO,
      titulo: opcion.label,
      grupo: opcion.grupo,
      origenVb6: opcion.origenVb6,
      descripcion: opcion.descripcion
    }
  }));

export const appRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('@haberes/ui-auth').then(m => m.LoginComponent),
    canActivate: [unauthGuard],
    data: DATOS_MODULO
  },
  {
    // Ruta pública de las guards: explica la denegación sin cerrar la sesión.
    path: SIN_ACCESO_RUTA,
    component: NoAccesoComponent
  },
  {
    path: 'inicio',
    loadComponent: () => import('./inicio.component').then(m => m.InicioComponent),
    canActivate: [authGuard, moduloGuard, permisoRutaGuard],
    data: DATOS_MODULO
  },
  bonoIndividualRoute,
  liquidacionIndividualRoute,
  liquidacionGeneralRoute,
  novedadesRoute,
  sijpRoute,
  transferirNovedadesRoute,
  asigCargosRoute,
  etecAsigCargosRoute,
  planillaNoDocentesRoute,
  sacRoute,
  sicoreRoute,
  libroSueldosDigitalRoute,
  totalesGeneralesRoute,
  totalesCodigoRoute,
  comparacionMesesRoute,
  docentesSedeRoute,
  designacionDocentesRoute,
  cursosDocenteRoute,
  fusionDocenteRoute,
  cargosClaseFacultadRoute,
  liquidablesRoute,
  cantidadCargosRoute,
  detalleCodigoRoute,
  cargosPeriodoRoute,
  cursosPeriodoRoute,
  libroSueldosRoute,
  basicosPeriodoRoute,
  cursosContratadoRoute,
  historicoCargosRoute,
  bonosDependenciaRoute,
  imputacionIndividualRoute,
  formulario931Route,
  contribucionesRoute,
  empresaRoute,
  conciliacionRoute,
  reciboIndividualRoute,
  recibosRoute,
  reciboLoteRoute,
  verificarReciboRoute,
  miReciboRoute,
  miReciboCodigoRoute,
  imputacionMasivaRoute,
  imputacionesCargosRoute,
  imputacionesCargosClaseRoute,
  imputacionesCodigosRoute,
  designacionesGeneralRoute,
  actualizarCargosClaseRoute,
  anotadorRoute,
  autorizarNovedadesRoute,
  asigCursosRoute,
  cargosClaseAsignacionRoute,
  cargosClaseDuplicarRoute,
  fusionTodosRoute,
  cursosConsultaRoute,
  santanderMasivoRoute,
  otrosBancosMasivoRoute,
  santanderIndividualRoute,
  otrosBancosIndividualRoute,
  excluidosRoute,
  ...opcionesRoutes,
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' }
];
