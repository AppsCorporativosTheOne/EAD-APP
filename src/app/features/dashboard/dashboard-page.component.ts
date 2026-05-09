import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { CoursesService } from '../../core/services/courses.service';
import { TasksService } from '../../core/services/tasks.service';
import { GamificationService } from '../../core/services/gamification.service';
import type { CursoListagem } from '../../core/models/course.models';
import type { TarefaPendente } from '../../core/models/tasks.models';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';
import { StatPillComponent } from '../../shared/ui/stat-pill/stat-pill.component';
import { ProgressRingComponent } from '../../shared/ui/progress-ring/progress-ring.component';

@Component({
  selector: 'ead-dashboard',
  standalone: true,
  imports: [
    DecimalPipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    GlassCardComponent,
    PageHeroComponent,
    StatPillComponent,
    ProgressRingComponent,
  ],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPageComponent implements OnInit {
  private readonly coursesApi = inject(CoursesService);
  private readonly tasksApi = inject(TasksService);
  readonly gamification = inject(GamificationService);

  readonly loading = signal(true);
  readonly courses = signal<CursoListagem[]>([]);
  readonly tasks = signal<TarefaPendente[]>([]);
  readonly avgProgress = signal(0);

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    forkJoin({ courses: this.coursesApi.listarMatriculas(), tasks: this.tasksApi.listarPendentes() })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ courses, tasks }) => {
          this.courses.set(courses ?? []);
          this.tasks.set(tasks ?? []);
          const avg =
            courses.length === 0
              ? 0
              : Math.round(courses.reduce((acc, c) => acc + Number(c.percentual ?? 0), 0) / courses.length);
          this.avgProgress.set(avg);

          /* Aproximação de lições para XP até termos métricas agregadas na API */
          const lessonsApprox = (courses ?? []).reduce(
            (acc, c) => acc + Math.min(120, Math.round(Number(c.percentual) * 1.2)),
            0,
          );
          this.gamification.refreshFromLessons(lessonsApprox);
        },
      });
  }

  nextTask(): TarefaPendente | null {
    const list = this.tasks();
    return list.length ? list[0] : null;
  }
}
