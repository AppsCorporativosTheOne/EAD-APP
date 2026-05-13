import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { CursoDetalhe } from '../models/course.models';
import type { CursoEadResumoAdmin } from '../models/admin-curriculum.models';
import {
  mockAdminCriarConteudo$,
  mockAdminCriarCurso$,
  mockAdminCriarDisciplina$,
  mockAdminCurriculumDetalhe$,
  mockAdminCurriculumListarCursos$,
} from '../mock/ead-api-mock';

export interface CriarCursoEadBody {
  cursoAcademicoId: number;
  nome: string;
  sequencial: boolean;
}

export interface CriarDisciplinaBody {
  nome: string;
  ordem: number;
}

export interface CriarConteudoBody {
  titulo: string;
  tipo: number;
  ordem: number;
  urlVideo?: string | null;
  urlSlides?: string | null;
  conteudoTexto?: string | null;
  duracaoSegundos?: number | null;
}

@Injectable({ providedIn: 'root' })
export class AdminCurriculumService {
  private readonly http = inject(HttpClient);

  listarCursosEad(): Observable<CursoEadResumoAdmin[]> {
    if (environment.useData) return mockAdminCurriculumListarCursos$();
    return this.http.get<CursoEadResumoAdmin[]>(`${environment.apiBaseUrl}/admin/cursos`);
  }

  obterDetalhe(cursoEadId: number): Observable<CursoDetalhe> {
    if (environment.useData) return mockAdminCurriculumDetalhe$(cursoEadId);
    return this.http.get<CursoDetalhe>(`${environment.apiBaseUrl}/admin/cursos/${cursoEadId}/detalhe`);
  }

  criarCurso(body: CriarCursoEadBody): Observable<number> {
    if (environment.useData) return mockAdminCriarCurso$(body);
    return this.http.post<number>(`${environment.apiBaseUrl}/admin/cursos`, body);
  }

  criarDisciplina(cursoEadId: number, body: CriarDisciplinaBody): Observable<number> {
    if (environment.useData) return mockAdminCriarDisciplina$(cursoEadId, body);
    return this.http.post<number>(`${environment.apiBaseUrl}/admin/cursos/${cursoEadId}/disciplinas`, body);
  }

  criarConteudo(disciplinaEadId: number, body: CriarConteudoBody): Observable<number> {
    if (environment.useData) return mockAdminCriarConteudo$(disciplinaEadId, body);
    return this.http.post<number>(`${environment.apiBaseUrl}/admin/disciplinas/${disciplinaEadId}/conteudos`, body);
  }
}
