import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs/operators';
import type { CursoDetalhe, DisciplinaDetalhe } from '../../core/models/course.models';
import type { CursoEadResumoAdmin } from '../../core/models/admin-curriculum.models';
import { AdminCurriculumService } from '../../core/services/admin-curriculum.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';

@Component({
  selector: 'ead-admin-curriculum',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    GlassCardComponent,
    PageHeroComponent,
  ],
  templateUrl: './admin-curriculum-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminCurriculumPageComponent implements OnInit {
  private readonly api = inject(AdminCurriculumService);
  private readonly snacks = inject(MatSnackBar);

  readonly cursos = signal<CursoEadResumoAdmin[]>([]);
  readonly detalhe = signal<CursoDetalhe | null>(null);
  readonly cursoSelecionadoId = signal<number | null>(null);
  readonly loadingLista = signal(true);
  readonly loadingDetalhe = signal(false);
  readonly saving = signal(false);

  novoCursoAcademicoId: number | null = 9100;
  novoCursoNome = '';
  novoCursoSequencial = true;

  novaDisciplinaNome = '';
  novaDisciplinaOrdem: number | null = 1;

  readonly conteudoForms = signal<Record<number, ConteudoFormState>>({});

  ngOnInit(): void {
    this.carregarLista();
  }

  carregarLista(): void {
    this.loadingLista.set(true);
    this.api
      .listarCursosEad()
      .pipe(finalize(() => this.loadingLista.set(false)))
      .subscribe({
        next: (list) => {
          this.cursos.set(list ?? []);
          let sid = this.cursoSelecionadoId();
          if (sid != null && !list?.some((c) => c.cursoEadId === sid)) {
            sid = null;
            this.cursoSelecionadoId.set(null);
          }
          if (sid != null) this.carregarDetalhe(sid);
          else if ((list?.length ?? 0) > 0) this.selecionarCurso(list![0].cursoEadId);
        },
        error: () => this.snacks.open('Não foi possível listar os cursos EAD.', 'Fechar', { duration: 5000 }),
      });
  }

  selecionarCurso(id: number): void {
    this.cursoSelecionadoId.set(id);
    this.carregarDetalhe(id);
  }

  carregarDetalhe(cursoEadId: number): void {
    this.loadingDetalhe.set(true);
    this.api
      .obterDetalhe(cursoEadId)
      .pipe(finalize(() => this.loadingDetalhe.set(false)))
      .subscribe({
        next: (d) => {
          this.detalhe.set(d);
          const map: Record<number, ConteudoFormState> = {};
          for (const disc of d.disciplinas) {
            map[disc.id] = emptyForm(disc);
          }
          this.conteudoForms.set(map);
        },
        error: () => this.snacks.open('Não foi possível carregar a matriz do curso.', 'Fechar', { duration: 5000 }),
      });
  }

  criarCurso(): void {
    const nome = this.novoCursoNome.trim();
    const caid = this.novoCursoAcademicoId;
    if (!nome || caid == null || !Number.isFinite(caid)) {
      this.snacks.open('Informe nome e curso acadêmico (número).', 'OK');
      return;
    }
    this.saving.set(true);
    this.api
      .criarCurso({ cursoAcademicoId: caid, nome, sequencial: this.novoCursoSequencial })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.novoCursoNome = '';
          this.snacks.open('Curso EAD criado. Você pode ir preenchendo a matriz aos poucos.', 'OK', { duration: 4000 });
          this.carregarLista();
        },
        error: () => this.snacks.open('Falha ao criar curso.', 'Fechar'),
      });
  }

  criarDisciplina(): void {
    const cursoId = this.cursoSelecionadoId();
    const nome = this.novaDisciplinaNome.trim();
    const ordem = this.novaDisciplinaOrdem;
    if (cursoId == null || !nome || ordem == null || !Number.isFinite(ordem)) {
      this.snacks.open('Selecione um curso e preencha nome e ordem da disciplina.', 'OK');
      return;
    }
    this.saving.set(true);
    this.api
      .criarDisciplina(cursoId, { nome, ordem })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.novaDisciplinaNome = '';
          this.snacks.open('Disciplina adicionada.', 'OK');
          this.carregarDetalhe(cursoId);
          this.carregarLista();
        },
        error: () => this.snacks.open('Falha ao criar disciplina.', 'Fechar'),
      });
  }

  formDisc(disc: DisciplinaDetalhe): ConteudoFormState {
    return this.conteudoForms()[disc.id] ?? emptyForm(disc);
  }

  patchForm(discId: number, patch: Partial<ConteudoFormState>): void {
    this.conteudoForms.update((m) => ({
      ...m,
      [discId]: { ...emptyFormFrom(m[discId]), ...patch },
    }));
  }

  criarConteudo(disc: DisciplinaDetalhe): void {
    const cursoId = this.cursoSelecionadoId();
    const f = this.formDisc(disc);
    const titulo = f.titulo.trim();
    const ordem = f.ordem;
    if (!titulo || ordem == null || !Number.isFinite(ordem)) {
      this.snacks.open('Título e ordem são obrigatórios.', 'OK');
      return;
    }
    this.saving.set(true);
    this.api
      .criarConteudo(disc.id, {
        titulo,
        tipo: f.tipo,
        ordem,
        urlVideo: f.urlVideo?.trim() || null,
        urlSlides: f.urlSlides?.trim() || null,
        conteudoTexto: f.conteudoTexto?.trim() || null,
        duracaoSegundos: f.duracaoSegundos,
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.patchForm(disc.id, {
            titulo: '',
            urlVideo: '',
            urlSlides: '',
            conteudoTexto: '',
            duracaoSegundos: null,
          });
          this.snacks.open('Conteúdo adicionado à trilha.', 'OK');
          if (cursoId != null) this.carregarDetalhe(cursoId);
        },
        error: () => this.snacks.open('Falha ao criar conteúdo.', 'Fechar'),
      });
  }
}

export interface ConteudoFormState {
  titulo: string;
  tipo: number;
  ordem: number | null;
  urlVideo: string;
  urlSlides: string;
  conteudoTexto: string;
  duracaoSegundos: number | null;
}

function emptyForm(disc: DisciplinaDetalhe): ConteudoFormState {
  const nextOrdem = (disc.conteudos?.reduce((m, c) => Math.max(m, c.ordem), 0) ?? 0) + 1;
  return {
    titulo: '',
    tipo: 1,
    ordem: nextOrdem,
    urlVideo: '',
    urlSlides: '',
    conteudoTexto: '',
    duracaoSegundos: null,
  };
}

function emptyFormFrom(f?: ConteudoFormState): ConteudoFormState {
  return f ?? { titulo: '', tipo: 1, ordem: 1, urlVideo: '', urlSlides: '', conteudoTexto: '', duracaoSegundos: null };
}
