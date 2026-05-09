import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { mockListarForum$, mockPostForum$ } from '../mock/ead-api-mock';
import type { ForumThread, ForumTipoPath } from '../models/forum.models';

@Injectable({ providedIn: 'root' })
export class ForumService {
  private readonly http = inject(HttpClient);

  listar(tipo: ForumTipoPath, id: number): Observable<ForumThread[]> {
    if (environment.useData && tipo.toLowerCase() === 'conteudo') {
      return mockListarForum$(id);
    }
    const t = tipo.toLowerCase();
    return this.http.get<ForumThread[]>(`${environment.apiBaseUrl}/forum/${t}/${id}`);
  }

  postar(tipo: ForumTipoPath, id: number, mensagem: string): Observable<{ id: string }> {
    if (environment.useData && tipo.toLowerCase() === 'conteudo') {
      return mockPostForum$(id, mensagem);
    }
    const t = tipo.toLowerCase();
    return this.http.post<{ id: string }>(`${environment.apiBaseUrl}/forum/${t}/${id}`, { mensagem });
  }
}
