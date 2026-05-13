import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { CobrancaParcela, CriarCobrancasBody } from '../models/cobrancas.models';
import { mockAdminCobrancasCriar$, mockAdminCobrancasListar$, mockAdminCobrancaMarcarPago$ } from '../mock/ead-api-mock';

@Injectable({ providedIn: 'root' })
export class AdminCobrancasService {
  private readonly http = inject(HttpClient);

  listar(estudanteId?: number | null, cursoAcademicoId?: number | null): Observable<CobrancaParcela[]> {
    if (environment.useData) {
      return mockAdminCobrancasListar$(estudanteId ?? undefined, cursoAcademicoId ?? undefined);
    }
    let p = new HttpParams();
    if (estudanteId != null && estudanteId > 0) p = p.set('estudanteId', String(estudanteId));
    if (cursoAcademicoId != null && cursoAcademicoId > 0) p = p.set('cursoAcademicoId', String(cursoAcademicoId));
    return this.http.get<CobrancaParcela[]>(`${environment.apiBaseUrl}/admin/cobrancas`, { params: p });
  }

  criar(body: CriarCobrancasBody): Observable<{ ids: number[] }> {
    if (environment.useData) {
      return mockAdminCobrancasCriar$(body);
    }
    return this.http.post<{ ids: number[] }>(`${environment.apiBaseUrl}/admin/cobrancas`, body);
  }

  marcarPago(parcelaId: number): Observable<void> {
    if (environment.useData) {
      return mockAdminCobrancaMarcarPago$(parcelaId);
    }
    return this.http.patch<void>(`${environment.apiBaseUrl}/admin/cobrancas/${parcelaId}/pago`, {});
  }
}
