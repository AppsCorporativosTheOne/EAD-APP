import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, ViewChild, computed, inject, signal } from '@angular/core';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import type { CalendarOptions, DateSelectArg, EventApi, EventClickArg, EventInput } from '@fullcalendar/core';
import ptBrLocale from '@fullcalendar/core/locales/pt-br';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventResizeDoneArg } from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import timeGridPlugin from '@fullcalendar/timegrid';
import type { MatDateFormats } from '@angular/material/core';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { AuthService } from '../../core/services/auth.service';
import { CalendarService } from '../../core/services/calendar.service';

/** Tokens do `DatePipe` (Material NativeDateAdapter). */
const BR_DATE_FORMATS: MatDateFormats = {
  parse: { dateInput: 'dd/MM/yyyy' },
  display: {
    dateInput: 'dd/MM/yyyy',
    monthYearLabel: 'MMM yyyy',
    dateA11yLabel: 'dd/MM/yyyy',
    monthYearA11yLabel: 'MMMM yyyy',
  },
};

@Component({
  selector: 'ead-calendar-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    FullCalendarModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSlideToggleModule,
    MatDatepickerModule,
    PageHeroComponent,
    GlassCardComponent,
  ],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'pt-BR' },
    { provide: MAT_DATE_FORMATS, useValue: BR_DATE_FORMATS },
  ],
  templateUrl: './calendar-page.component.html',
  styleUrl: './calendar-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarPageComponent {
  private readonly calendarHttp = inject(CalendarService);
  private readonly auth = inject(AuthService);
  private readonly snacks = inject(MatSnackBar);

  @ViewChild('calendar') calendarRef?: FullCalendarComponent;

  readonly podeEditar = this.auth.isAdministrador;
  readonly adminUiHint = computed(() => {
    if (this.podeEditar()) {
      return 'Administrador: selecione uma faixa no calendário para criar; clique em um evento para editar/excluir; ou arraste/redimensione para ajustes rápidos. Eventos pessoais de alunos (cobranças) não aparecem aqui.';
    }
    if (this.auth.isAluno()) {
      return 'Inclui eventos da instituição e vencimentos de cobranças em “aguardando pagamento” (somente leitura).';
    }
    return 'Eventos publicados pela instituição (somente leitura).';
  });

  readonly editorOpen = signal(false);
  readonly editorMode = signal<'create' | 'edit'>('create');
  readonly editorBusy = signal(false);
  readonly editorDeleteBusy = signal(false);
  readonly editingEventId = signal<string | null>(null);

  readonly formTitle = signal('');
  readonly formAllDay = signal(true);
  readonly formStartAt = signal<Date | null>(null);
  readonly formEndAt = signal<Date | null>(null);

  readonly startError = computed(() => this.validateStart());
  readonly endError = computed(() => (this.formAllDay() ? null : this.validateEnd()));
  readonly rangeError = computed(() => (this.formAllDay() ? null : this.validateRange()));
  readonly canSave = computed(() => {
    if (!this.editorOpen()) return false;
    if (!this.formTitle().trim()) return false;
    return !this.startError() && !this.endError() && !this.rangeError();
  });

  readonly calendarOptions = signal<CalendarOptions>(this.buildOptions());

  private buildOptions(): CalendarOptions {
    const editar = this.auth.isAdministrador();
    return {
      plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
      },
      locale: ptBrLocale,
      height: 'auto',
      editable: editar,
      selectable: editar,
      selectMirror: true,
      dayMaxEvents: true,
      weekends: true,
      events: (info, successCallback, failureCallback) => {
        this.calendarHttp.listar(info.startStr, info.endStr).subscribe({
          next: (rows) => successCallback(rows as EventInput[]),
          error: (err) => failureCallback(err),
        });
      },
      select: editar ? (arg) => this.onSelect(arg) : undefined,
      eventClick: (arg) => this.onEventClick(arg),
      eventDrop: editar ? (arg) => this.persistPatch(arg.event, arg.revert) : undefined,
      eventResize: editar ? (arg: EventResizeDoneArg) => this.persistPatch(arg.event, arg.revert) : undefined,
    };
  }

  private refetch(): void {
    this.calendarRef?.getApi().refetchEvents();
  }

  private onSelect(arg: DateSelectArg): void {
    if (!this.podeEditar()) return;
    arg.view.calendar.unselect();
    this.openCreateEditor(arg);
  }

  private onEventClick(arg: EventClickArg): void {
    if (!this.podeEditar()) return;
    this.openEditEditor(arg.event);
  }

  private persistPatch(ev: EventApi, revert: () => void): void {
    const id = ev.id;
    if (!id) {
      revert();
      return;
    }
    this.calendarHttp
      .atualizar(id, {
        title: ev.title,
        start: ev.startStr,
        end: ev.endStr ?? null,
        allDay: ev.allDay,
      })
      .subscribe({
        next: () => this.snacks.open('Evento atualizado.', 'OK', { duration: 2000 }),
        error: () => {
          revert();
          this.snacks.open('Não foi possível salvar a alteração.', 'Fechar', { duration: 4000 });
        },
      });
  }

  private openCreateEditor(arg: DateSelectArg): void {
    this.editorMode.set('create');
    this.editingEventId.set(null);
    this.formTitle.set('');
    this.formAllDay.set(arg.allDay);
    const start = this.parseToLocalDateOrDateTime(arg.startStr);
    let end: Date;
    if (arg.allDay && arg.endStr) {
      const exclusiveEnd = this.parseToLocalDateOrDateTime(arg.endStr);
      end = this.addLocalDays(this.stripTime(exclusiveEnd), -1);
      if (this.toLocalDateNumber(end) < this.toLocalDateNumber(this.stripTime(start))) {
        end = this.stripTime(start);
      }
    } else {
      end = arg.endStr ? this.parseToLocalDateOrDateTime(arg.endStr) : new Date(start);
    }
    this.formStartAt.set(start);
    this.formEndAt.set(arg.allDay ? this.stripTime(start) : end);
    this.editorOpen.set(true);
  }

  private openEditEditor(ev: EventApi): void {
    if (!ev.id) return;
    this.editorMode.set('edit');
    this.editingEventId.set(ev.id);
    this.formTitle.set(ev.title ?? '');
    const allDay = !!ev.allDay;
    this.formAllDay.set(allDay);
    const start = this.parseToLocalDateOrDateTime(ev.startStr ?? '');
    let end = ev.endStr ? this.parseToLocalDateOrDateTime(ev.endStr) : new Date(start);
    if (allDay && ev.endStr) {
      end = this.addLocalDays(this.stripTime(end), -1);
      if (this.toLocalDateNumber(end) < this.toLocalDateNumber(this.stripTime(start))) {
        end = this.stripTime(start);
      }
    }
    this.formStartAt.set(start);
    this.formEndAt.set(allDay ? this.stripTime(start) : end);
    this.editorOpen.set(true);
  }

  closeEditor(): void {
    this.editorOpen.set(false);
    this.editorMode.set('create');
    this.editingEventId.set(null);
    this.formTitle.set('');
    this.formAllDay.set(true);
    this.formStartAt.set(null);
    this.formEndAt.set(null);
  }

  onAllDayChange(v: boolean): void {
    this.formAllDay.set(v);
    if (v) {
      const s = this.formStartAt();
      this.formEndAt.set(s ? this.stripTime(s) : null);
    }
  }

  onStartModel(d: Date | null): void {
    this.formStartAt.set(d);
    if (this.formAllDay()) {
      this.formEndAt.set(d ? this.stripTime(d) : null);
    }
  }

  onEndModel(d: Date | null): void {
    this.formEndAt.set(d);
  }

  salvarEvento(): void {
    if (!this.podeEditar()) return;
    const title = this.formTitle().trim();
    if (!title) {
      this.snacks.open('Informe um título.', 'OK', { duration: 2500 });
      return;
    }
    const start = this.formStartAt();
    if (!start) {
      this.snacks.open('Informe a data de início.', 'OK', { duration: 3500 });
      return;
    }
    const allDay = this.formAllDay();
    let startIso: string;
    let endIso: string | null;
    if (allDay) {
      startIso = this.toLocalIsoDateOnly(start);
      endIso = null;
    } else {
      const end = this.formEndAt();
      if (!end) {
        this.snacks.open('Informe a data de fim.', 'OK', { duration: 3500 });
        return;
      }
      if (this.compareForValidation(start, end, false) > 0) {
        this.snacks.open('A data inicial deve ser menor ou igual à data final.', 'OK', { duration: 4000 });
        return;
      }
      startIso = start.toISOString();
      endIso = end.toISOString();
    }
    this.editorBusy.set(true);
    const mode = this.editorMode();
    if (mode === 'create') {
      this.calendarHttp
        .criar({ title, start: startIso, end: endIso, allDay })
        .subscribe({
          next: () => {
            this.editorBusy.set(false);
            this.refetch();
            this.snacks.open('Evento criado.', 'OK', { duration: 2500 });
            this.closeEditor();
          },
          error: () => {
            this.editorBusy.set(false);
            this.snacks.open('Não foi possível criar o evento.', 'Fechar', { duration: 4000 });
          },
        });
      return;
    }

    const id = this.editingEventId();
    if (!id) {
      this.editorBusy.set(false);
      return;
    }

    this.calendarHttp
      .atualizar(id, { title, start: startIso, end: endIso, allDay })
      .subscribe({
        next: () => {
          this.editorBusy.set(false);
          this.refetch();
          this.snacks.open('Evento atualizado.', 'OK', { duration: 2500 });
          this.closeEditor();
        },
        error: () => {
          this.editorBusy.set(false);
          this.snacks.open('Não foi possível salvar o evento.', 'Fechar', { duration: 4000 });
        },
      });
  }

  excluirEvento(): void {
    if (!this.podeEditar()) return;
    const id = this.editingEventId();
    if (!id) return;
    this.editorDeleteBusy.set(true);
    this.calendarHttp.excluir(id).subscribe({
      next: () => {
        this.editorDeleteBusy.set(false);
        this.refetch();
        this.snacks.open('Evento excluído.', 'OK', { duration: 2500 });
        this.closeEditor();
      },
      error: () => {
        this.editorDeleteBusy.set(false);
        this.snacks.open('Falha ao excluir.', 'Fechar', { duration: 4000 });
      },
    });
  }

  private validateStart(): string | null {
    if (!this.editorOpen()) return null;
    if (!this.formStartAt()) return 'Informe a data de início.';
    return null;
  }

  private validateEnd(): string | null {
    if (!this.editorOpen()) return null;
    if (!this.formEndAt()) return 'Informe a data de fim.';
    return null;
  }

  private validateRange(): string | null {
    if (!this.editorOpen()) return null;
    const s = this.formStartAt();
    const e = this.formEndAt();
    if (!s || !e) return null;
    return this.compareForValidation(s, e, this.formAllDay()) > 0
      ? 'A data inicial deve ser menor ou igual à data final.'
      : null;
  }

  /** Dia inteiro: compara só calendário; com horário: compara instante. */
  private compareForValidation(a: Date, b: Date, allDay: boolean): number {
    if (allDay) {
      return this.toLocalDateNumber(this.stripTime(a)) - this.toLocalDateNumber(this.stripTime(b));
    }
    return a.getTime() - b.getTime();
  }

  private toLocalDateNumber(d: Date): number {
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  private stripTime(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  }

  private addLocalDays(d: Date, delta: number): Date {
    const x = new Date(d.getTime());
    x.setDate(x.getDate() + delta);
    return x;
  }

  private parseToLocalDateOrDateTime(iso: string): Date {
    const s = (iso ?? '').trim();
    if (!s) return new Date();
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (dateOnly) {
      const y = Number(dateOnly[1]);
      const m = Number(dateOnly[2]) - 1;
      const d = Number(dateOnly[3]);
      return new Date(y, m, d, 0, 0, 0, 0);
    }
    const base = s.includes('T') ? s : `${s}T00:00:00`;
    return new Date(base);
  }

  private toLocalIsoDateOnly(d: Date): string {
    const x = this.stripTime(d);
    const yyyy = x.getFullYear();
    const mm = String(x.getMonth() + 1).padStart(2, '0');
    const dd = String(x.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
}
