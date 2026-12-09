import { SIN_ACCESO_RUTA, authGuard, moduloGuard, unauthGuard } from '@haberes/shared-api';

import { appRoutes } from './app.routes';

describe('rutas del módulo Liquidación', () => {
  const login = appRoutes.find((ruta) => ruta.path === 'login');
  // Toda ruta con componente (no redirects, login ni la pantalla pública) debe estar protegida.
  const protegidas = appRoutes.filter(
    (ruta) =>
      ruta.path !== 'login' &&
      ruta.path !== SIN_ACCESO_RUTA &&
      ruta.path !== 'verificar-recibo/:codigo' &&
      ruta.path !== 'mi-recibo' &&
      ruta.path !== 'mi-recibo/:codigo' &&
      ruta.redirectTo === undefined,
  );

  it('el login evalúa la regla de facultad del módulo', () => {
    expect(login?.canActivate).toContain(unauthGuard);
    expect(login?.data?.['requireFacultadId']).toBe(false);
  });

  it('expone una pantalla pública para explicar el acceso restringido', () => {
    const sinAcceso = appRoutes.find((ruta) => ruta.path === SIN_ACCESO_RUTA);
    expect(sinAcceso).toBeDefined();
    expect(sinAcceso?.canActivate).toBeUndefined();
  });

  it('la verificación pública de recibos no exige sesión', () => {
    const publica = appRoutes.find((ruta) => ruta.path === 'verificar-recibo/:codigo');
    expect(publica).toBeDefined();
    expect(publica?.canActivate).toBeUndefined();
  });

  it('el portal del trabajador no exige sesión', () => {
    for (const path of ['mi-recibo', 'mi-recibo/:codigo']) {
      const publica = appRoutes.find((ruta) => ruta.path === path);
      expect(publica).toBeDefined();
      expect(publica?.canActivate).toBeUndefined();
    }
  });

  it('todas las rutas exigen sesión y el guard de facultad', () => {
    expect(protegidas.length).toBeGreaterThan(0);

    const sinGuard = protegidas.filter(
      (ruta) => !ruta.canActivate?.includes(authGuard) || !ruta.canActivate?.includes(moduloGuard),
    );
    expect(sinGuard.map((ruta) => ruta.path)).toEqual([]);
  });

  it('todas las rutas declaran requireFacultadId false', () => {
    const conDatosIncorrectos = protegidas.filter(
      (ruta) => ruta.data?.['requireFacultadId'] !== false,
    );
    expect(conDatosIncorrectos.map((ruta) => ruta.path)).toEqual([]);
  });
});
