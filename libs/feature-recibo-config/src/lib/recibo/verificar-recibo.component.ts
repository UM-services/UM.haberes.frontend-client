import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { mensajeDeError } from '@haberes/shared-api';

import { ReciboPublico } from './recibo.models';
import { ReciboService } from './recibo.service';

/** Verificación pública de un recibo por código. No expone datos personales ni importes. */
@Component({
  selector: 'haberes-verificar-recibo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './verificar-recibo.component.html',
})
export class VerificarReciboComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(ReciboService);

  readonly cargando = signal(true);
  readonly error = signal('');
  readonly recibo = signal<ReciboPublico | null>(null);

  ngOnInit(): void {
    const codigo = this.route.snapshot.paramMap.get('codigo') ?? '';
    this.service.verificarPublico(codigo).subscribe({
      next: (recibo) => {
        this.recibo.set(recibo);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(mensajeDeError(err, 'No se encontró un recibo con ese código'));
        this.cargando.set(false);
      },
    });
  }
}
