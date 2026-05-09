import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { finalize } from 'rxjs/operators';
import type { CursoDetalhe } from '../../core/models/course.models';
import { CoursesService } from '../../core/services/courses.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';

@Component({
  selector: 'ead-course-detail',
  standalone: true,
  imports: [
    DecimalPipe,
    RouterLink,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    GlassCardComponent,
  ],
  templateUrl: './course-detail-page.component.html',
  styleUrl: './course-detail-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly courses = inject(CoursesService);
  readonly curso = signal<CursoDetalhe | null>(null);
  readonly loading = signal(true);
  readonly err = signal<string | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id)) {
      this.err.set('Curso inválido.');
      this.loading.set(false);
      return;
    }
    this.courses
      .obterCurso(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (c) => this.curso.set(c),
        error: () => this.err.set('Não foi possível carregar este curso.'),
      });
  }

  tipoChip(tipo: string): string {
    const m: Record<string, string> = {
      video: 'Vídeo',
      slide: 'Slides',
      texto: 'Texto',
      tarefa: 'Tarefa',
    };
    return m[tipo?.toLowerCase()] ?? tipo;
  }

}
