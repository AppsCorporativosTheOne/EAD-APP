import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs/operators';
import type { TarefaEntregaCorrecaoItem } from '../../core/models/correcao.models';
import { TarefasCorrecaoService } from '../../core/services/tarefas-correcao.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';

@Component({
  selector: 'ead-correcoes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    GlassCardComponent,
    PageHeroComponent,
  ],
  templateUrl: './correcoes-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CorrecoesPageComponent implements OnInit {
  private readonly api = inject(TarefasCorrecaoService);
  private readonly snacks = inject(MatSnackBar);

  readonly lista = signal<TarefaEntregaCorrecaoItem[]>([]);
  readonly loading = signal(true);
  readonly savingId = signal<string | null>(null);
  readonly mostrarTodas = signal(false);

  readonly notasRascunho = signal<Record<string, string>>({});
  readonly comentariosRascunho = signal<Record<string, string>>({});

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading.set(true);
    this.api
      .listar({ todas: this.mostrarTodas(), limite: 200 })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (rows) => {
          this.lista.set(rows ?? []);
          const n: Record<string, string> = {};
          const c: Record<string, string> = {};
          for (const r of rows ?? []) {
            n[r.id] = r.nota != null ? String(r.nota) : '';
            c[r.id] = r.comentarioCorrecao ?? '';
          }
          this.notasRascunho.set(n);
          this.comentariosRascunho.set(c);
        },
        error: () => this.snacks.open('Não foi possível carregar entregas.', 'Fechar', { duration: 5000 }),
      });
  }

  toggleFila(): void {
    this.mostrarTodas.update((v) => !v);
    this.refresh();
  }

  patchNota(id: string, v: string): void {
    this.notasRascunho.update((m) => ({ ...m, [id]: v }));
  }

  patchComentario(id: string, v: string): void {
    this.comentariosRascunho.update((m) => ({ ...m, [id]: v }));
  }

  avaliar(item: TarefaEntregaCorrecaoItem): void {
    const raw = this.notasRascunho()[item.id]?.trim();
    const nota = raw != null && raw !== '' ? Number(raw.replace(',', '.')) : Number.NaN;
    if (!Number.isFinite(nota)) {
      this.snacks.open('Informe uma nota numérica.', 'OK');
      return;
    }
    const comentario = this.comentariosRascunho()[item.id]?.trim() || null;
    this.savingId.set(item.id);
    this.api
      .avaliar(item.id, { nota, comentarioCorrecao: comentario })
      .pipe(finalize(() => this.savingId.set(null)))
      .subscribe({
        next: () => {
          this.snacks.open('Avaliação registrada.', 'OK');
          this.refresh();
        },
        error: () => this.snacks.open('Falha ao registrar avaliação.', 'Fechar'),
      });
  }

  isSaving(id: string): boolean {
    return this.savingId() === id;
  }
}
