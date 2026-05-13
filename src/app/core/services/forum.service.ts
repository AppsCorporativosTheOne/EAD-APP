import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  mockForumContextoConteudo$,
  mockListarForum$,
  mockListarMinhasInteracoesForum$,
  mockPostForum$,
  mockResponderForumThread$,
} from '../mock/ead-api-mock';
import type { ForumConteudoContexto, ForumMinhaInteracao, ForumThread, ForumTipoPath } from '../models/forum.models';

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

  responderThread(threadId: string, mensagem: string): Observable<void> {
    if (environment.useData) return mockResponderForumThread$(threadId, mensagem);
    return this.http.post<void>(`${environment.apiBaseUrl}/forum/threads/${encodeURIComponent(threadId)}/respostas`, {
      mensagem,
    });
  }

  minhasInteracoes(limite = 50): Observable<ForumMinhaInteracao[]> {
    if (environment.useData) return mockListarMinhasInteracoesForum$();
    const params = new HttpParams().set('limite', String(limite));
    return this.http.get<ForumMinhaInteracao[]>(`${environment.apiBaseUrl}/forum/minhas-interacoes`, { params });
  }

  contextoConteudo(conteudoId: number): Observable<ForumConteudoContexto> {
    if (environment.useData) return mockForumContextoConteudo$(conteudoId);
    return this.http.get<ForumConteudoContexto>(`${environment.apiBaseUrl}/forum/conteudo/${conteudoId}/contexto`);
  }
}
