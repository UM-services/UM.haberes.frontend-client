import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpcionAutocomplete, UiAutocompleteComponent } from './autocomplete.component';

const opciones: OpcionAutocomplete[] = [
  { id: 101, etiqueta: '101', detalle: 'Sueldo básico', monoEtiqueta: true },
  { id: 102, etiqueta: '102', detalle: 'Antigüedad', monoEtiqueta: true }
];

describe('UiAutocompleteComponent', () => {
  let fixture: ComponentFixture<UiAutocompleteComponent>;
  let component: UiAutocompleteComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [UiAutocompleteComponent] });
    fixture = TestBed.createComponent(UiAutocompleteComponent);
    component = fixture.componentInstance;
    component.label = 'Código';
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    // El overlay vive fuera del fixture: se limpia al destruir el contenedor del CDK.
    fixture.destroy();
    document.querySelectorAll('.cdk-overlay-container').forEach((nodo) => nodo.remove());
  });

  function escribir(valor: string): void {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function setInput(nombre: string, valor: unknown): void {
    fixture.componentRef.setInput(nombre, valor);
    fixture.detectChanges();
  }

  function panel(): HTMLElement | null {
    return document.querySelector('.cdk-overlay-container [role="listbox"]');
  }

  it('abre el panel y emite la búsqueda una sola vez pasado el debounce', () => {
    vi.useFakeTimers();
    const buscados: string[] = [];
    component.buscar.subscribe((termino) => buscados.push(termino));

    escribir('10');
    expect(component.panelAbierto()).toBe(true);
    expect(buscados).toEqual([]);

    vi.advanceTimersByTime(250);
    expect(buscados).toEqual(['10']);
  });

  it('emite cada tecla sin debounce para invalidar la selección previa', () => {
    const escritos: string[] = [];
    component.escrito.subscribe((termino) => escritos.push(termino));

    escribir('1');
    escribir('10');

    expect(escritos).toEqual(['1', '10']);
  });

  it('por debajo de minCaracteres cierra el panel y avisa vacío', () => {
    const buscados: string[] = [];
    component.buscar.subscribe((termino) => buscados.push(termino));
    setInput('minCaracteres', 2);

    vi.useFakeTimers();
    escribir('1');
    expect(component.panelAbierto()).toBe(false);

    vi.advanceTimersByTime(250);
    expect(buscados).toEqual(['']);
  });

  it('renderiza las opciones en el overlay, fuera del DOM de la pantalla', () => {
    setInput('opciones', opciones);
    escribir('10');
    fixture.detectChanges();

    const lista = panel();
    expect(lista).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[role="option"]')).toBeNull();
    expect(lista!.querySelectorAll('[role="option"]').length).toBe(2);
    expect(lista!.textContent).toContain('Sueldo básico');
  });

  it('navega con flechas y confirma con ENTER escribiendo el texto formateado', () => {
    setInput('opciones', opciones);
    setInput('formatear', (opcion: OpcionAutocomplete) => `${opcion.etiqueta} - ${opcion.detalle}`);
    const elegidas: OpcionAutocomplete[] = [];
    component.seleccionada.subscribe((opcion) => elegidas.push(opcion));

    escribir('10');
    component.onTecla(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(component.indiceActivo()).toBe(0);

    component.onTecla(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(component.indiceActivo()).toBe(1);

    component.onTecla(new KeyboardEvent('keydown', { key: 'Enter' }));

    expect(elegidas).toEqual([opciones[1]]);
    expect(component.termino()).toBe('102 - Antigüedad');
    expect(component.panelAbierto()).toBe(false);
  });

  it('ESC cierra el panel sin borrar el texto', () => {
    setInput('opciones', opciones);
    escribir('10');

    component.onTecla(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(component.panelAbierto()).toBe(false);
    expect(component.termino()).toBe('10');
  });

  it('muestra el estado vacío cuando la consulta terminó sin coincidencias', () => {
    escribir('zz');
    setInput('opciones', []);
    setInput('cargando', false);

    expect(panel()?.textContent).toContain('Sin coincidencias');
  });

  it('muestra el texto de carga mientras el padre consulta', () => {
    escribir('zz');
    setInput('cargando', true);

    expect(panel()?.textContent).toContain('Buscando...');
  });

  it('el texto externo no dispara búsqueda y limpia el panel', () => {
    const buscados: string[] = [];
    component.buscar.subscribe((termino) => buscados.push(termino));
    escribir('10');
    setInput('opciones', opciones);

    setInput('texto', '101');

    expect(component.termino()).toBe('101');
    expect(component.panelAbierto()).toBe(false);
    expect(buscados).toEqual([]);
  });

  it('limpiar deja el campo vacío sin emitir selección', () => {
    const elegidas: OpcionAutocomplete[] = [];
    component.seleccionada.subscribe((opcion) => elegidas.push(opcion));
    escribir('10');

    component.limpiar();

    expect(component.termino()).toBe('');
    expect(component.panelAbierto()).toBe(false);
    expect(elegidas).toEqual([]);
  });

  it('el panel se estira al ancho mínimo configurado, mayor que el input', () => {
    setInput('anchoMinimo', 480);

    escribir('10');

    expect(component.anchoPanel()).toBe(480);
  });

  it('el panel respeta el ancho máximo aunque el mínimo sea mayor', () => {
    setInput('anchoMinimo', 900);

    escribir('10');

    expect(component.anchoPanel()).toBe(560);
  });
});
