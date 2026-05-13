import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { ListarUsuariosEadResult } from '../models/admin-usuarios.models';
import { mockListarUsuariosEad$ } from '../mock/ead-api-mock';

@Injectable({ providedIn: 'root' })
export class AdminUsuariosEadService {
  private readonly http = inject(HttpClient);

  listar(busca: string, pagina: number, tamanhoPagina: number): Observable<ListarUsuariosEadResult> {
    if (environment.useData) return mockListarUsuariosEad$(busca, pagina, tamanhoPagina);
    let params = new HttpParams().set('pagina', String(pagina)).set('tamanhoPagina', String(tamanhoPagina));
    const b = busca?.trim();
    if (b) params = params.set('busca', b);
    return this.http.get<ListarUsuariosEadResult>(`${environment.apiBaseUrl}/admin/usuarios-ead`, { params });
  }

  atualizar(id: number, body: { login: string; perfil: number }): Observable<void> {
    if (environment.useData) return of(void 0);
    return this.http.patch<void>(`${environment.apiBaseUrl}/admin/usuarios-ead/${id}`, body);
  }

  alterarStatus(id: number, ativo: boolean): Observable<void> {
    if (environment.useData) return of(void 0);
    return this.http.patch<void>(`${environment.apiBaseUrl}/admin/usuarios-ead/${id}/status`, { ativo });
  }
}
