import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs/operators';
import type { ConteudoDetalhe, CursoDetalhe, DisciplinaDetalhe } from '../../core/models/course.models';
import type { ForumThread } from '../../core/models/forum.models';
import { CoursesService } from '../../core/services/courses.service';
import { ForumService } from '../../core/services/forum.service';
import { GamificationService } from '../../core/services/gamification.service';
import { TasksService } from '../../core/services/tasks.service';
import { extractYoutubeId, looksLikeVideoFile } from '../../core/utils/video-url';

@Component({
  selector: 'ead-learn',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './learn-page.component.html',
  styleUrl: './learn-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LearnPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly courses = inject(CoursesService);
  private readonly forum = inject(ForumService);
  private readonly tasks = inject(TasksService);
  private readonly snacks = inject(MatSnackBar);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly gamification = inject(GamificationService);

  readonly curso = signal<CursoDetalhe | null>(null);
  readonly loading = signal(true);
  readonly actionBusy = signal(false);
  readonly forumMsgs = signal<ForumThread[]>([]);
  readonly forumBusy = signal(false);
  novoComentario = '';
  readonly respostaPorThread = signal<Record<string, string>>({});

  readonly cursoId = signal<number | null>(null);
  readonly disciplinaId = signal<number | null>(null);
  readonly conteudoId = signal<number | null>(null);

  readonly breadcrumbDisciplina = computed(() => {
    const curso = this.curso();
    const did = this.disciplinaId();
    return curso?.disciplinas.find((d) => d.id === did) ?? null;
  });

  readonly conteudo = computed(() => {
    const d = this.breadcrumbDisciplina();
    const cid = this.conteudoId();
    if (!d || cid == null) return null;
    return d.conteudos.find((c) => c.id === cid) ?? null;
  });

  ngOnInit(): void {
    const cursoId = Number(this.route.snapshot.paramMap.get('cursoId'));
    const disciplinaId = Number(this.route.snapshot.paramMap.get('disciplinaId'));
    const conteudoId = Number(this.route.snapshot.paramMap.get('conteudoId'));
    this.cursoId.set(cursoId);
    this.disciplinaId.set(disciplinaId);
    this.conteudoId.set(conteudoId);
    if (![cursoId, disciplinaId, conteudoId].every((n) => Number.isFinite(n))) {
      this.loading.set(false);
      void this.router.navigate(['/cursos']);
      return;
    }
    this.courses
      .obterCurso(cursoId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (c) => {
          this.curso.set(c);
          this.gamification.registerStudyMoment();
          this.loadForum(conteudoId);
        },
        error: () => {
          this.snacks.open('Não foi possível carregar o curso.', 'Fechar', { duration: 4000 });
          void this.router.navigate(['/cursos']);
        },
      });
  }

  loadForum(conteudoId: number): void {
    this.forumBusy.set(true);
    this.forum.listar('conteudo', conteudoId).subscribe({
      next: (t) => {
        this.forumMsgs.set(t ?? []);
        this.forumBusy.set(false);
      },
      error: () => {
        this.forumBusy.set(false);
      },
    });
  }

  youtubeEmbed(url?: string | null) {
    if (!url) return null;
    const id = extractYoutubeId(url);
    if (!id) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube-nocookie.com/embed/${id}?rel=0`);
  }

  videoFile(url: string | null | undefined): boolean {
    return !!url && looksLikeVideoFile(url);
  }

  marcarFeito(): void {
    const c = this.curso();
    const cont = this.conteudo();
    if (!c || !cont || cont.bloqueado) return;
    this.actionBusy.set(true);
    this.courses
      .marcarConteudoConcluido(c.cursoEadId, cont.id)
      .pipe(finalize(() => this.actionBusy.set(false)))
      .subscribe({
        next: () => {
          const updatedCont = { ...cont, concluido: true };
          const curso = this.curso();
          if (!curso) return;
          const next = this.mergeConteudoUpdate(curso, updatedCont);
          this.curso.set(next);
          this.gamification.registerStudyMoment();
          this.snacks.open('Conteúdo marcado como concluído.', 'OK', { duration: 3000 });
        },
        error: (e: { status?: number }) =>
          this.snacks.open(e?.status === 403 ? 'Conteúdo bloqueado.' : 'Falha ao concluir.', 'Fechar', {
            duration: 4000,
          }),
      });
  }

  enviarForum(): void {
    const texto = this.novoComentario.trim();
    const cid = this.conteudoId();
    if (!texto || cid == null) return;
    this.forumBusy.set(true);
    this.forum.postar('conteudo', cid, texto).subscribe({
      next: () => {
        this.novoComentario = '';
        this.loadForum(cid);
      },
      error: () => {
        this.forumBusy.set(false);
        this.snacks.open('Não foi possível publicar.', 'Fechar');
      },
    });
  }

  autorThread(t: ForumThread): string {
    if (t.autorLogin?.trim()) return t.autorLogin.trim();
    return `Aluno #${t.alunoId}`;
  }

  autorRespostaForum(r: { alunoId: number; autorLogin?: string | null }): string {
    if (r.autorLogin?.trim()) return r.autorLogin.trim();
    return `Participante #${r.alunoId}`;
  }

  patchRespostaForum(threadId: string, texto: string): void {
    this.respostaPorThread.update((m) => ({ ...m, [threadId]: texto }));
  }

  enviarRespostaForum(threadId: string | null | undefined): void {
    const cid = this.conteudoId();
    if (!threadId || cid == null) return;
    const msg = (this.respostaPorThread()[threadId] ?? '').trim();
    if (!msg) return;
    this.forumBusy.set(true);
    this.forum.responderThread(threadId, msg).subscribe({
      next: () => {
        this.patchRespostaForum(threadId, '');
        this.loadForum(cid);
      },
      error: () => {
        this.forumBusy.set(false);
        this.snacks.open('Não foi possível enviar a resposta.', 'Fechar');
      },
    });
  }

  entregarTarefa(): void {
    const cid = this.conteudoId();
    if (cid == null) return;
    this.actionBusy.set(true);
    this.tasks
      .entregar(cid, {})
      .pipe(finalize(() => this.actionBusy.set(false)))
      .subscribe({
        next: () => {
          this.snacks.open('Tarefa entregue.', 'OK');
          void this.router.navigate(['/tarefas']);
        },
        error: () =>
          this.snacks.open('Falha na entrega. Verifique permissões.', 'Fechar', { duration: 5000 }),
      });
  }

  private mergeConteudoUpdate(curso: CursoDetalhe, cont: ConteudoDetalhe): CursoDetalhe {
    return {
      ...curso,
      disciplinas: curso.disciplinas.map((d) => ({
        ...d,
        conteudos: d.conteudos.map((x) => (x.id === cont.id ? cont : x)),
      })),
    };
  }

  navegarLista(): void {
    const id = this.cursoId();
    if (id) void this.router.navigate(['/cursos', id]);
    else void this.router.navigate(['/cursos']);
  }
}
