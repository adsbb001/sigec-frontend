import { Component, EventEmitter, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlcanceEmision, EmisionMasivaForm, PrevisualizacionEmision } from '../../models/lote-emision';
import { ConceptoCobro } from '../../models/concepto-cobro';
import { Socio } from '../../models/socio';
import { LoteEmisionService } from '../../services/lote-emision';
import { ConceptoCobroService } from '../../services/concepto-cobro';
import { PuestoService } from '../../services/puesto';
import { SocioService } from '../../services/socio';
import { Router } from '@angular/router';
const USUARIO_ID = 2;

@Component({
  selector: 'app-carga-masiva',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './carga-masiva.html',
  styleUrl: './carga-masiva.css',
})
export class CargaMasivaComponent implements OnInit {
  @Output() generado = new EventEmitter<string>();
  @Output() cancelado = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private loteService = inject(LoteEmisionService);
  private conceptoService = inject(ConceptoCobroService);
  private puestoService = inject(PuestoService);
  private socioService = inject(SocioService);
  private router = inject(Router);

  mensajeError = signal('');
  enviando = signal(false);
  conceptos = signal<ConceptoCobro[]>([]);
  secciones = signal<string[]>([]);
  socios = signal<Socio[]>([]);
  alcance = signal<AlcanceEmision>('TODOS');
  previsualizacion = signal<PrevisualizacionEmision | null>(null);

  formulario = this.fb.group({
    conceptoId: [null as number | null, Validators.required],
    monto: [null as number | null, [Validators.required, Validators.min(0.01)]],
    periodo: [
      this.periodoActual(),
      [Validators.required, Validators.pattern(/^\d{4}-(0[1-9]|1[0-2])$/)],
    ],
    alcance: ['TODOS' as AlcanceEmision, Validators.required],
    seccion: [null as string | null],
    socioId: [null as number | null],
  });

  ngOnInit(): void {
    this.conceptoService.listarActivos().subscribe({
      next: (datos) => this.conceptos.set(datos),
      error: () => this.mensajeError.set('No se pudo cargar la lista de conceptos'),
    });

    // Las secciones salen de los puestos activos
    this.puestoService.listar().subscribe({
      next: (datos) => {
        const secciones = datos.filter((p) => p.activo).map((p) => p.seccion);
        this.secciones.set(Array.from(new Set(secciones)).sort());
      },
      error: () => this.mensajeError.set('No se pudo cargar la lista de secciones'),
    });

    this.socioService.listar().subscribe({
      next: (datos) => this.socios.set(datos.filter((s) => s.activo)),
      error: () => this.mensajeError.set('No se pudo cargar la lista de socios'),
    });

    // Al elegir un concepto, se propone su monto sugerido
    this.formulario.get('conceptoId')?.valueChanges.subscribe((id) => {
      const concepto = this.conceptos().find((c) => c.id === id);
      if (concepto) {
        this.formulario.patchValue({
          monto: concepto.montoSugerido > 0 ? concepto.montoSugerido : null,
        });
      }
    });

    this.formulario.valueChanges.subscribe(() => this.previsualizacion.set(null));
  }

  // Muestra u oculta sección / socio según el alcance
  alCambiarAlcance(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value as AlcanceEmision;
    this.alcance.set(valor);
    this.formulario.get('alcance')?.setValue(valor);

    const seccion = this.formulario.get('seccion');
    const socio = this.formulario.get('socioId');
    seccion?.setValue(null);
    socio?.setValue(null);
    seccion?.setValidators(valor === 'SECCION' ? [Validators.required] : []);
    socio?.setValidators(valor === 'SOCIO' ? [Validators.required] : []);
    seccion?.updateValueAndValidity();
    socio?.updateValueAndValidity();
  }

  campoInvalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return !!control && control.invalid && control.touched;
  }

  previsualizar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.mensajeError.set('');

    this.loteService.previsualizar(this.armarSolicitud()).subscribe({
      next: (resultado) => this.previsualizacion.set(resultado),
      error: (err) => {
        this.previsualizacion.set(null);
        this.mensajeError.set(err?.error?.message || 'No se pudo previsualizar');
      },
    });
  }

  generar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const p = this.previsualizacion();
    const pregunta = p
      ? `¿Generar ${p.cargosACrear} cargos por S/ ${p.montoTotal.toFixed(2)}?`
      : '¿Generar los cargos para el alcance elegido?';
    if (!confirm(pregunta)) return;

    this.mensajeError.set('');
    this.enviando.set(true);

    this.loteService.emitir(this.armarSolicitud()).subscribe({
      next: (lote) => {
        this.enviando.set(false);
        this.generado.emit(
          `${lote.creados} cargos generados · ${lote.omitidos} omitidos por ya existir`,
        );
        this.router.navigate(['/cargos']);
      },
      error: (err) => {
        this.enviando.set(false);
        this.mensajeError.set(err?.error?.message || 'Error al generar los cargos');
      },
    });
  }

  cancelar(): void {
    this.cancelado.emit();
    this.router.navigate(['/cargos']);
  }

  private armarSolicitud(): EmisionMasivaForm {
    const v = this.formulario.value;
    return {
      conceptoId: v.conceptoId!,
      periodo: v.periodo!,
      monto: Number(v.monto),
      alcance: v.alcance!,
      seccion: v.alcance === 'SECCION' ? v.seccion! : null,
      socioId: v.alcance === 'SOCIO' ? v.socioId! : null,
      usuarioId: USUARIO_ID,
    };
  }

  private periodoActual(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
}
