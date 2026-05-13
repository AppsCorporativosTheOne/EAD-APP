import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { finalize } from 'rxjs/operators';
import type { CobrancaParcela, CobrancaStatus } from '../../core/models/cobrancas.models';
import { CobrancasService } from '../../core/services/cobrancas.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';

@Component({
  selector: 'ead-minhas-cobrancas',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule, MatSnackBarModule, MatTableModule, GlassCardComponent, PageHeroComponent],
  templateUrl: './minhas-cobrancas-page.component.html',
  styleUrl: './minhas-cobrancas-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MinhasCobrancasPageComponent implements OnInit {
  private readonly api = inject(CobrancasService);
  private readonly snacks = inject(MatSnackBar);

  readonly lista = signal<CobrancaParcela[]>([]);
  readonly loading = signal(true);

  readonly colunas = ['curso', 'titulo', 'tipo', 'parcela', 'vencimento', 'valor', 'status'];

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.api
      .listarMinhas()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (rows) => this.lista.set(rows ?? []),
        error: () => this.snacks.open('Não foi possível carregar suas cobranças.', 'Fechar', { duration: 4000 }),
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
}
