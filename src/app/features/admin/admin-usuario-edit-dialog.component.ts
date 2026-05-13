import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs/operators';
import { AdminUsuariosEadService } from '../../core/services/admin-usuarios-ead.service';

export interface AdminUsuarioEditDialogData {
  id: number;
  login: string;
  perfil: number;
}

@Component({
  selector: 'ead-admin-usuario-edit-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title class="font-display text-lg">Editar usuário</h2>
    <mat-dialog-content class="!pt-2">
      <p class="text-sm text-[var(--ead-muted)] mb-4 leading-relaxed">
        Altere apenas o e-mail e a permissão. A senha não é exibida nem pode ser editada nesta tela.
      </p>
      <form [formGroup]="form" class="flex flex-col gap-3">
        <mat-form-field appearance="outline" class="!w-full">
          <mat-label>E-mail (login)</mat-label>
          <input matInput type="email" formControlName="login" autocomplete="off" />
          @if (form.controls.login.hasError('required')) {
            <mat-error>Obrigatório</mat-error>
          }
          @if (form.controls.login.hasError('email')) {
            <mat-error>E-mail inválido</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline" class="!w-full">
          <mat-label>Permissão</mat-label>
          <mat-select formControlName="perfil">
            <mat-option [value]="1">Professor</mat-option>
            <mat-option [value]="2">Aluno</mat-option>
            <mat-option [value]="3">Administrador</mat-option>
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="!px-6 !pb-4">
      <button mat-stroked-button type="button" class="!rounded-xl" (click)="dialogRef.close(false)" [disabled]="saving">
        Cancelar
      </button>
      <button mat-flat-button color="primary" type="button" class="!rounded-xl" [disabled]="form.invalid || saving" (click)="salvar()">
        Salvar
      </button>
    </mat-dialog-actions>
  `,
})
export class AdminUsuarioEditDialogComponent {
  readonly dialogRef = inject(MatDialogRef<AdminUsuarioEditDialogComponent, boolean>);
  private readonly data = inject<AdminUsuarioEditDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(AdminUsuariosEadService);
  private readonly snacks = inject(MatSnackBar);

  saving = false;

  readonly form = this.fb.nonNullable.group({
    login: [this.data.login, [Validators.required, Validators.email, Validators.maxLength(150)]],
    perfil: [this.data.perfil, [Validators.required]],
  });

  salvar(): void {
    if (this.form.invalid) return;
    const { login, perfil } = this.form.getRawValue();
    this.saving = true;
    this.api
      .atualizar(this.data.id, { login: login.trim(), perfil })
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.snacks.open('Usuário atualizado.', 'OK', { duration: 2500 });
          this.dialogRef.close(true);
        },
        error: (e: { error?: { message?: string }; status?: number }) => {
          const msg = e?.error?.message ?? 'Não foi possível salvar.';
          this.snacks.open(msg, 'Fechar', { duration: 5000 });
        },
      });
  }
}
