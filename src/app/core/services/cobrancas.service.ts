import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { CobrancaParcela } from '../models/cobrancas.models';
import { mockListarMinhasCobrancas$ } from '../mock/ead-api-mock';

@Injectable({ providedIn: 'root' })
export class CobrancasService {
  private readonly http = inject(HttpClient);

  listarMinhas(): Observable<CobrancaParcela[]> {
    if (environment.useData) {
      return mockListarMinhasCobrancas$();
    }
    return this.http.get<CobrancaParcela[]>(`${environment.apiBaseUrl}/cobrancas/minhas`);
  }
}
