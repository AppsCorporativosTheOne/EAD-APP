import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';
import type { UsuarioEadListagem } from '../../core/models/admin-usuarios.models';
import { AdminUsuariosEadService } from '../../core/services/admin-usuarios-ead.service';
import { GlassCardComponent } from '../../shared/ui/glass-card/glass-card.component';
import { PageHeroComponent } from '../../shared/ui/page-hero/page-hero.component';
import { AdminUsuarioEditDialogComponent, type AdminUsuarioEditDialogData } from './admin-usuario-edit-dialog.component';

@Component({
  selector: 'ead-admin-usuarios',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule,
    PageHeroComponent,
    GlassCardComponent,
  ],
  templateUrl: './admin-usuarios-page.component.html',
  styleUrl: './admin-usuarios-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUsuariosPageComponent implements OnInit, OnDestroy {
  private readonly api = inject(AdminUsuariosEadService);
  private readonly dialog = inject(MatDialog);
  private readonly snacks = inject(MatSnackBar);

  readonly displayedColumns: string[] = ['login', 'perfilNome', 'ativo', 'ultimoAcessoUtc', 'acoes'];

  readonly loading = signal(true);
  readonly itens = signal<UsuarioEadListagem[]>([]);
  readonly total = signal(0);
  readonly buscaTexto = signal('');
  readonly pagina = signal(1);
  readonly tamanhoPagina = signal(10);

  private readonly busca$ = new Subject<string>();
  private sub?: Subscription;

  ngOnInit(): void {
    this.sub = this.busca$.pipe(debounceTime(350), distinctUntilChanged()).subscribe(() => {
      this.pagina.set(1);
      this.carregar();
    });
    this.carregar();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  onBuscaInput(val: string): void {
    this.buscaTexto.set(val);
    this.busca$.next(val.trim());
  }

  onTamanhoChange(n: number): void {
    this.tamanhoPagina.set(n);
    this.pagina.set(1);
    this.carregar();
  }

  onPage(ev: PageEvent): void {
    this.pagina.set(ev.pageIndex + 1);
    this.tamanhoPagina.set(ev.pageSize);
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.api
      .listar(this.buscaTexto(), this.pagina(), this.tamanhoPagina())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (r) => {
          this.itens.set(r.itens ?? []);
          this.total.set(r.total ?? 0);
        },
        error: () => this.snacks.open('Não foi possível carregar os usuários.', 'Fechar', { duration: 5000 }),
      });
  }

  abrirEdicao(row: UsuarioEadListagem): void {
    const data: AdminUsuarioEditDialogData = { id: row.id, login: row.login, perfil: row.perfil };
    this.dialog
      .open(AdminUsuarioEditDialogComponent, { width: 'min(440px, 96vw)', data, autoFocus: 'first-tabbable' })
      .afterClosed()
      .subscribe((ok) => {
        if (ok) this.carregar();
      });
  }

  alternarAtivo(row: UsuarioEadListagem): void {
    const next = !row.ativo;
    this.api.alterarStatus(row.id, next).subscribe({
        next: () => {
          this.snacks.open(next ? 'Usuário reativado.' : 'Usuário inativado.', 'OK', { duration: 2500 });
          this.carregar();
        },
        error: (e: { error?: { message?: string } }) => {
          const msg = e?.error?.message ?? 'Não foi possível alterar o status.';
          this.snacks.open(msg, 'Fechar', { duration: 5000 });
        },
      });
  }

  /** `MatPaginator` usa índice 0-based. */
  paginatorPageIndex(): number {
    return Math.max(0, this.pagina() - 1);
  }
}
