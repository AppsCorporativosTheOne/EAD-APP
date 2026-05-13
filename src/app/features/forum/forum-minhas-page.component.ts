import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs/operators';
import type { ForumMinhaInteracao } from '../../core/models/forum.models';
import { ForumService } from '../../core/services/forum.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';

@Component({
  selector: 'ead-forum-minhas',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
    GlassCardComponent,
    PageHeroComponent,
  ],
  templateUrl: './forum-minhas-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForumMinhasPageComponent implements OnInit {
  private readonly forum = inject(ForumService);
  private readonly snacks = inject(MatSnackBar);

  readonly itens = signal<ForumMinhaInteracao[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.loading.set(true);
    this.forum
      .minhasInteracoes(80)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (rows) => this.itens.set(rows ?? []),
        error: () => this.snacks.open('Não foi possível carregar suas interações no fórum.', 'Fechar', { duration: 5000 }),
      });
  }

  linkConteudo(row: ForumMinhaInteracao): string[] | null {
    const cid = row.conteudoId ?? (row.tipo?.toLowerCase() === 'conteudo' ? row.referenciaId : null);
    if (cid == null) return null;
    return ['/forum/conteudo', String(cid)];
  }
}
