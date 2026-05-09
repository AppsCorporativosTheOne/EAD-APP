import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { mockEntregarTarefa$, mockListarTarefasPendentes$ } from '../mock/ead-api-mock';
import type { EntregarTarefaBody, TarefaPendente } from '../models/tasks.models';

@Injectable({ providedIn: 'root' })
export class TasksService {
  private readonly http = inject(HttpClient);

  listarPendentes(): Observable<TarefaPendente[]> {
    if (environment.useData) {
      return mockListarTarefasPendentes$();
    }
    return this.http.get<TarefaPendente[]>(`${environment.apiBaseUrl}/tarefas/pendentes`);
  }

  entregar(conteudoId: number, body?: EntregarTarefaBody): Observable<void> {
    if (environment.useData) {
      return mockEntregarTarefa$(conteudoId, body);
    }
    return this.http.post<void>(
      `${environment.apiBaseUrl}/tarefas/${conteudoId}/entregar`,
      body ?? {},
    );
  }
}
