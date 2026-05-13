import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { finalize } from 'rxjs/operators';
import type { CobrancaParcela, CobrancaStatus } from '../../core/models/cobrancas.models';
import type { CursoEadResumoAdmin } from '../../core/models/admin-curriculum.models';
import { AdminCobrancasService } from '../../core/services/admin-cobrancas.service';
import { AdminCurriculumService } from '../../core/services/admin-curriculum.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';

@Component({
  selector: 'ead-admin-cobrancas',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatRadioModule,
    MatSelectModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatTooltipModule,
    GlassCardComponent,
    PageHeroComponent,
  ],
  templateUrl: './admin-cobrancas-page.component.html',
  styleUrl: './admin-cobrancas-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminCobrancasPageComponent implements OnInit {
  private readonly api = inject(AdminCobrancasService);
  private readonly cursosApi = inject(AdminCurriculumService);
  private readonly snacks = inject(MatSnackBar);

  readonly cursos = signal<CursoEadResumoAdmin[]>([]);
  readonly lista = signal<CobrancaParcela[]>([]);
  readonly loading = signal(false);
  readonly salvando = signal(false);
  readonly busyPagoId = signal<number | null>(null);

  filtroEstudanteId = '';
  filtroCursoAcademicoId: number | null = null;

  formEstudanteId = '';
  formCursoAcademicoId: number | null = null;
  formTipo: 'unica' | 'recorrente' = 'unica';
  formTitulo = '';
  formValorReais = '';
  formDataVencimento = '';
  formDataInicio = '';
  formDataFim = '';

  readonly colunas = ['estudante', 'curso', 'titulo', 'tipo', 'parcela', 'vencimento', 'valor', 'status', 'acoes'];

  ngOnInit(): void {
    this.cursosApi.listarCursosEad().subscribe((c) => this.cursos.set(c ?? []));
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    const e = parseInt(this.filtroEstudanteId.trim(), 10);
    const estudante = Number.isFinite(e) && e > 0 ? e : null;
    const curso = this.filtroCursoAcademicoId;
    this.api
      .listar(estudante, curso)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (rows) => this.lista.set(rows ?? []),
        error: () => this.snacks.open('Não foi possível carregar as cobranças.', 'Fechar', { duration: 4000 }),
      });
  }

  valorReaisParaCentavos(): number | null {
    const t = this.formValorReais.trim().replace(',', '.');
    if (!t) return null;
    const n = Number(t);
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.round(n * 100);
  }

  salvar(): void {
    const estudanteId = parseInt(this.formEstudanteId.trim(), 10);
    const cursoId = this.formCursoAcademicoId;
    if (!Number.isFinite(estudanteId) || estudanteId <= 0) {
      this.snacks.open('Informe o ID do estudante.', 'OK', { duration: 3000 });
      return;
    }
    if (cursoId == null || cursoId <= 0) {
      this.snacks.open('Selecione o curso (produto).', 'OK', { duration: 3000 });
      return;
    }
    const titulo = this.formTitulo.trim();
    if (!titulo) {
      this.snacks.open('Informe o título da cobrança.', 'OK', { duration: 3000 });
      return;
    }

    const valorCentavos = this.valorReaisParaCentavos();
    const body = {
      estudanteId,
      cursoAcademicoId: cursoId,
      tipo: this.formTipo,
      titulo,
      valorCentavos: valorCentavos ?? null,
      dataVencimento: this.formTipo === 'unica' ? this.isoDateOrNull(this.formDataVencimento) : null,
      dataInicioCobranca: this.formTipo === 'recorrente' ? this.isoDateOrNull(this.formDataInicio) : null,
      dataFimRecorrencia: this.formTipo === 'recorrente' ? this.isoDateOrNull(this.formDataFim) : null,
    };

    if (this.formTipo === 'unica' && !body.dataVencimento) {
      this.snacks.open('Informe a data de vencimento (cobrança única).', 'OK', { duration: 3000 });
      return;
    }

    this.salvando.set(true);
    this.api
      .criar(body)
      .pipe(finalize(() => this.salvando.set(false)))
      .subscribe({
        next: (r) => {
          this.snacks.open(`Cobrança(s) criada(s): ${r.ids?.length ?? 0} parcela(s).`, 'OK', { duration: 3500 });
          this.carregar();
        },
        error: (e: { error?: { message?: string } }) => {
          const msg = e?.error?.message ?? 'Não foi possível salvar.';
          this.snacks.open(msg, 'Fechar', { duration: 5000 });
        },
      });
  }

  marcarPago(row: CobrancaParcela): void {
    if (row.status === 'pago') return;
    this.busyPagoId.set(row.id);
    this.api
      .marcarPago(row.id)
      .pipe(finalize(() => this.busyPagoId.set(null)))
      .subscribe({
        next: () => {
          this.snacks.open('Marcado como pago.', 'OK', { duration: 2500 });
          this.carregar();
        },
        error: (e: { error?: { message?: string } }) => {
          const msg = e?.error?.message ?? 'Erro ao marcar pago.';
          this.snacks.open(msg, 'Fechar', { duration: 5000 });
        },
      });
  }

  labelStatus(s: CobrancaStatus): string {
    const m: Record<CobrancaStatus, string> = {
      indisponivel: 'Indisponível',
      aguardandoPagamento: 'Aguardando pagamento',
      pago: 'Pago',
      emAberto: 'Em aberto',
    };
    return m[s] ?? s;
  }

  classeStatus(s: CobrancaStatus): string {
    if (s === 'pago') return 'text-emerald-600 dark:text-emerald-400';
    if (s === 'aguardandoPagamento') return 'text-amber-600 dark:text-amber-300';
    if (s === 'emAberto') return 'text-rose-600 dark:text-rose-300';
    return 'text-[var(--ead-muted)]';
  }

  private isoDateOrNull(v: string): string | null {
    const t = v?.trim();
    return t ? `${t}T00:00:00.000Z` : null;
  }
}
