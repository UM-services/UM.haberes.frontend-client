import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { mensajeDeError } from '@haberes/shared-api';

import { ReciboPublico } from './recibo.models';
import { ReciboService } from './recibo.service';

/**
 * Portal del trabajador: acceso con el código impreso en el recibo (token de capacidad).
 * No requiere sesión; el código no se puede adivinar y sólo habilita ese recibo.
 */
@Component({
  selector: 'haberes-mi-recibo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mi-recibo.component.html',
})
export class MiReciboComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(ReciboService);

  readonly codigo = signal('');
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly recibo = signal<ReciboPublico | null>(null);

  ngOnInit(): void {
    const codigo = this.route.snapshot.paramMap.get('codigo');
    if (codigo) {
      this.codigo.set(codigo.toUpperCase());
      this.buscar();
    }
  }

  buscar(): void {
    const codigo = this.codigo().trim().toUpperCase();
    if (!codigo) {
      this.error.set('Ingresá el código que figura en tu recibo.');
      return;
    }
    this.router.navigate(['/mi-recibo', codigo]);
    this.cargando.set(true);
    this.error.set('');
    this.service.verificarPublico(codigo).subscribe({
      next: (recibo) => {
        this.recibo.set(recibo);
        this.cargando.set(false);
      },
      error: (err) => {
        this.recibo.set(null);
        this.error.set(mensajeDeError(err, 'No se encontró un recibo con ese código'));
        this.cargando.set(false);
      },
    });
  }

  descargar(): void {
    const recibo = this.recibo();
    if (!recibo) {
      return;
    }
    this.service.pdfPublico(this.codigo()).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `recibo-${recibo.numero}.pdf`;
        enlace.click();
        URL.revokeObjectURL(url);
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo descargar el recibo')),
    });
  }
}
