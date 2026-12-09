import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_URL } from '@haberes/shared-api';

import { EmpresaComponent } from './empresa.component';
import { Empresa } from './empresa.models';

describe('EmpresaComponent', () => {
  let fixture: ComponentFixture<EmpresaComponent>;
  let component: EmpresaComponent;
  let http: HttpTestingController;

  const url = '/api/haberes/core/empresa';

  const empresa: Empresa = {
    empresaId: 1,
    razonSocial: 'Universidad de Mendoza',
    cuit: '30518594466',
    domicilio: 'Boulogne Sur Mer 683',
    localidad: 'Mendoza',
    logoPath: '',
    certificadoPath: '',
    activo: 1,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmpresaComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EmpresaComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('carga la empresa actual si existe', () => {
    http.expectOne(`${url}/actual`).flush(empresa);
    fixture.detectChanges();

    expect(component.esNuevo).toBe(false);
    expect(component.form.razonSocial).toBe('Universidad de Mendoza');
  });

  it('crea la empresa cuando no existe', () => {
    http.expectOne(`${url}/actual`).flush(null);
    fixture.detectChanges();

    component.form.razonSocial = 'Universidad de Mendoza';
    component.form.cuit = '30-51859446-6';
    component.form.domicilio = 'Boulogne Sur Mer 683';
    component.guardar();

    const request = http.expectOne(url);
    expect(request.request.method).toBe('POST');
    expect(request.request.body.cuit).toBe('30518594466');
    request.flush(empresa);
    fixture.detectChanges();

    expect(component.esNuevo).toBe(false);
    expect(component.mensaje()).toContain('guardados');
  });

  it('no envía una empresa sin datos obligatorios', () => {
    http.expectOne(`${url}/actual`).flush(null);
    fixture.detectChanges();

    component.guardar();

    http.expectNone(url);
    expect(component.error()).toContain('razón social');
  });
});
