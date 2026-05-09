import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { finalize } from 'rxjs/operators';
import type { TarefaPendente } from '../../core/models/tasks.models';
import { TasksService } from '../../core/services/tasks.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';

@Component({
  selector: 'ead-tasks',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, GlassCardComponent, PageHeroComponent],
  templateUrl: './tasks-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasksPageComponent implements OnInit {
  private readonly tasksApi = inject(TasksService);
  readonly lista = signal<TarefaPendente[]>([]);
  readonly loading = signal(true);
  readonly busyIds = signal(new Set<number>());

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading.set(true);
    this.tasksApi
      .listarPendentes()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((tasks) => this.lista.set(tasks ?? []));
  }

  entregar(t: TarefaPendente): void {
    const id = t.conteudoId;
    this.busyIds.update((prev) => new Set(prev).add(id));
    this.tasksApi
      .entregar(id, {})
      .pipe(
        finalize(() =>
          this.busyIds.update((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          }),
        ),
      )
      .subscribe(() => this.refresh());
  }

  isBusy(id: number): boolean {
    return this.busyIds().has(id);
  }

  estudarSegments(t: TarefaPendente): (string | number)[] {
    return ['/estudar', t.cursoEadId, 'disciplina', t.disciplinaEadId, 'conteudo', t.conteudoId];
  }
}
