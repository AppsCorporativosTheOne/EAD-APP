import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { finalize } from 'rxjs/operators';
import type { CursoListagem } from '../../core/models/course.models';
import { CoursesService } from '../../core/services/courses.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';

@Component({
  selector: 'ead-courses-list',
  standalone: true,
  imports: [
    DecimalPipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    GlassCardComponent,
    PageHeroComponent,
  ],
  templateUrl: './courses-list-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoursesListPageComponent implements OnInit {
  private readonly api = inject(CoursesService);
  readonly loading = signal(true);
  readonly courses = signal<CursoListagem[]>([]);

  ngOnInit(): void {
    this.api
      .listarMatriculas()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((c) => this.courses.set(c ?? []));
  }
}
