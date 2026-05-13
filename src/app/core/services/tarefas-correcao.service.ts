import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, mergeMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import type { TarefaEntregaCorrecaoItem } from '../models/correcao.models';
import { mockListarCorrecoesEntregas$ } from '../mock/ead-api-mock';

const MOCK_API_DELAY_MS = 220;

export interface ListarCorrecoesParams {
  apenasPendentes?: boolean;
  todas?: boolean;
  cursoAcademicoId?: number;
  conteudoId?: number;
  estudanteId?: number;
  limite?: number;
}

@Injectable({ providedIn: 'root' })
export class TarefasCorrecaoService {
  private readonly http = inject(HttpClient);

  listar(p: ListarCorrecoesParams = {}): Observable<TarefaEntregaCorrecaoItem[]> {
    if (environment.useData) return mockListarCorrecoesEntregas$();
    let params = new HttpParams();
    if (p.todas) params = params.set('todas', 'true');
    else if (p.apenasPendentes === false) params = params.set('apenasPendentes', 'false');
    else params = params.set('apenasPendentes', 'true');
    if (p.cursoAcademicoId != null) params = params.set('cursoAcademicoId', String(p.cursoAcademicoId));
    if (p.conteudoId != null) params = params.set('conteudoId', String(p.conteudoId));
    if (p.estudanteId != null) params = params.set('estudanteId', String(p.estudanteId));
    if (p.limite != null) params = params.set('limite', String(p.limite));
    return this.http.get<TarefaEntregaCorrecaoItem[]>(`${environment.apiBaseUrl}/correcoes/tarefas/entregas`, { params });
  }

  obter(id: string): Observable<TarefaEntregaCorrecaoItem> {
    if (environment.useData) {
      return mockListarCorrecoesEntregas$().pipe(
        mergeMap((arr) => {
          const hit = arr.find((x) => x.id === id);
          return hit ? of(hit) : of({} as TarefaEntregaCorrecaoItem);
        }),
      );
    }
    return this.http.get<TarefaEntregaCorrecaoItem>(`${environment.apiBaseUrl}/correcoes/tarefas/entregas/${encodeURIComponent(id)}`);
  }

  avaliar(id: string, body: { nota: number; comentarioCorrecao?: string | null }): Observable<void> {
    if (environment.useData) return of(void 0).pipe(delay(MOCK_API_DELAY_MS));
    return this.http.post<void>(`${environment.apiBaseUrl}/correcoes/tarefas/entregas/${encodeURIComponent(id)}/avaliar`, body);
  }
}
