import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { EventInput } from '@fullcalendar/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  mockAtualizarCalendarioEvento$,
  mockCriarCalendarioEvento$,
  mockExcluirCalendarioEvento$,
  mockListarCalendarioEventos$,
} from '../mock/ead-api-mock';

/** Contrato alinhado ao Event Object do FullCalendar e à API `/calendario/eventos`. */
export type CalendarioEventoApi = EventInput;

@Injectable({ providedIn: 'root' })
export class CalendarService {
  private readonly http = inject(HttpClient);

  listar(startStr: string, endStr: string): Observable<CalendarioEventoApi[]> {
    if (environment.useData) {
      return mockListarCalendarioEventos$(startStr, endStr);
    }
    const params = new HttpParams().set('start', startStr).set('end', endStr);
    return this.http.get<CalendarioEventoApi[]>(`${environment.apiBaseUrl}/calendario/eventos`, { params });
  }

  criar(body: {
    title: string;
    start: string;
    end?: string | null;
    allDay?: boolean;
    backgroundColor?: string | null;
    borderColor?: string | null;
    textColor?: string | null;
  }): Observable<string> {
    if (environment.useData) {
      return mockCriarCalendarioEvento$(body);
    }
    return this.http.post<string>(`${environment.apiBaseUrl}/calendario/eventos`, body);
  }

  atualizar(
    id: string,
    body: Partial<{
      title: string;
      start: string;
      end: string | null;
      allDay: boolean;
      backgroundColor: string | null;
      borderColor: string | null;
      textColor: string | null;
    }>,
  ): Observable<void> {
    if (environment.useData) {
      return mockAtualizarCalendarioEvento$(id, body);
    }
    return this.http.patch<void>(`${environment.apiBaseUrl}/calendario/eventos/${encodeURIComponent(id)}`, body);
  }

  excluir(id: string): Observable<void> {
    if (environment.useData) {
      return mockExcluirCalendarioEvento$(id);
    }
    return this.http.delete<void>(`${environment.apiBaseUrl}/calendario/eventos/${encodeURIComponent(id)}`);
  }
}
