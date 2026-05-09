import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { mockConcluir$, mockListarMatriculas$, mockObterCurso$ } from '../mock/ead-api-mock';
import type { CursoDetalhe, CursoListagem } from '../models/course.models';

@Injectable({ providedIn: 'root' })
export class CoursesService {
  private readonly http = inject(HttpClient);

  listarMatriculas(): Observable<CursoListagem[]> {
    if (environment.useData) {
      return mockListarMatriculas$();
    }
    return this.http.get<CursoListagem[]>(`${environment.apiBaseUrl}/cursos`);
  }

  obterCurso(cursoEadId: number): Observable<CursoDetalhe> {
    if (environment.useData) {
      return mockObterCurso$(cursoEadId);
    }
    return this.http.get<CursoDetalhe>(`${environment.apiBaseUrl}/cursos/${cursoEadId}`);
  }

  marcarConteudoConcluido(cursoEadId: number, conteudoId: number): Observable<void> {
    if (environment.useData) {
      return mockConcluir$(cursoEadId, conteudoId);
    }
    return this.http.post<void>(
      `${environment.apiBaseUrl}/cursos/${cursoEadId}/conteudos/${conteudoId}/concluir`,
      {},
    );
  }
}
