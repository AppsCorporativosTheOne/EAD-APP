import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import type { ForumConteudoContexto, ForumThread } from '../../core/models/forum.models';
import { ForumService } from '../../core/services/forum.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';

@Component({
  selector: 'ead-forum-conteudo',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    GlassCardComponent,
    PageHeroComponent,
  ],
  templateUrl: './forum-conteudo-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForumConteudoPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly forum = inject(ForumService);
  private readonly snacks = inject(MatSnackBar);

  readonly conteudoId = signal<number | null>(null);
  readonly contexto = signal<ForumConteudoContexto | null>(null);
  readonly threads = signal<ForumThread[]>([]);
  readonly loading = signal(true);
  readonly busy = signal(false);

  novoTopico = '';
  readonly respostaPorThread = signal<Record<string, string>>({});

  ngOnInit(): void {
    const raw = this.route.snapshot.paramMap.get('conteudoId');
    const id = raw != null ? Number(raw) : Number.NaN;
    if (!Number.isFinite(id)) {
      this.loading.set(false);
      return;
    }
    this.conteudoId.set(id);
    this.reload(id);
  }

  reload(conteudoId: number): void {
    this.loading.set(true);
    forkJoin({
      ctx: this.forum.contextoConteudo(conteudoId),
      th: this.forum.listar('conteudo', conteudoId),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ ctx, th }) => {
          this.contexto.set(ctx);
          this.threads.set(th ?? []);
        },
        error: () => this.snacks.open('Não foi possível carregar o fórum.', 'Fechar', { duration: 5000 }),
      });
  }

  autorPrincipal(t: ForumThread): string {
    if (t.autorLogin?.trim()) return t.autorLogin.trim();
    return `Aluno #${t.alunoId}`;
  }

  autorResposta(r: { alunoId: number; autorLogin?: string | null }): string {
    if (r.autorLogin?.trim()) return r.autorLogin.trim();
    return `Participante #${r.alunoId}`;
  }

  patchResposta(threadId: string, v: string): void {
    this.respostaPorThread.update((m) => ({ ...m, [threadId]: v }));
  }

  enviarTopico(): void {
    const cid = this.conteudoId();
    const msg = this.novoTopico.trim();
    if (cid == null || !msg) return;
    this.busy.set(true);
    this.forum
      .postar('conteudo', cid, msg)
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => {
          this.novoTopico = '';
          this.reload(cid);
        },
        error: () => this.snacks.open('Falha ao publicar.', 'Fechar'),
      });
  }

  enviarResposta(threadId: string | null | undefined): void {
    const cid = this.conteudoId();
    if (!threadId || cid == null) return;
    const msg = (this.respostaPorThread()[threadId] ?? '').trim();
    if (!msg) return;
    this.busy.set(true);
    this.forum
      .responderThread(threadId, msg)
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => {
          this.patchResposta(threadId, '');
          this.reload(cid);
        },
        error: () => this.snacks.open('Falha ao responder.', 'Fechar'),
      });
  }
}
