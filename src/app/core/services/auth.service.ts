import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  mockAuthLogin$,
  mockPrimeiroAcesso$,
  mockRecuperacao$,
  mockTrocarSenha$,
  mockValidarCodigo$,
} from '../mock/ead-api-mock';
import type {
  AuthOperacaoOkResponse,
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  PrimeiroAcessoRequest,
  TrocarSenhaRequest,
  ValidarCodigoRequest,
} from '../models/auth.models';

const TOKEN_KEY = 'ead_access_token';
const LOGIN_SNAPSHOT_KEY = 'ead_login_snap';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenInternal = signal<string | null>(
    typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null,
  );

  readonly token = this.tokenInternal.asReadonly();

  readonly isAuthenticated = computed(() => !!this.tokenInternal());

  private base(): string {
    return environment.apiBaseUrl;
  }

  loginSnapshot(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(LOGIN_SNAPSHOT_KEY);
  }

  login(body: LoginRequest): Observable<AuthResponse> {
    if (environment.useData) {
      return mockAuthLogin$(body.login).pipe(
        tap((res) => {
          this.persistToken(res.accessToken);
          if (res.login) {
            localStorage.setItem(LOGIN_SNAPSHOT_KEY, res.login);
          }
        }),
      );
    }
    return this.http
      .post<AuthResponse>(`${this.base()}/auth/login`, {
        login: body.login.trim(),
        senha: body.senha,
      })
      .pipe(
        tap((res) => {
          this.persistToken(res.accessToken);
          if (res.login) {
            localStorage.setItem(LOGIN_SNAPSHOT_KEY, res.login);
          }
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(LOGIN_SNAPSHOT_KEY);
    this.tokenInternal.set(null);
    void this.router.navigate(['/entrada']);
  }

  recuperarSenha(body: ForgotPasswordRequest): Observable<AuthOperacaoOkResponse> {
    if (environment.useData) {
      return mockRecuperacao$();
    }
    return this.http.post<AuthOperacaoOkResponse>(`${this.base()}/auth/esqueci-senha`, {
      login: body.login.trim(),
      cpf: body.cpf.replace(/\D/g, ''),
    });
  }

  primeiroAcesso(body: PrimeiroAcessoRequest): Observable<AuthOperacaoOkResponse> {
    if (environment.useData) {
      return mockPrimeiroAcesso$();
    }
    return this.http.post<AuthOperacaoOkResponse>(`${this.base()}/auth/primeiro-acesso`, {
      email: body.email.trim(),
      senha: body.senha,
      senhaConfirmacao: body.senhaConfirmacao,
      cpf: body.cpf.replace(/\D/g, ''),
    });
  }

  validarCodigo(body: ValidarCodigoRequest): Observable<AuthOperacaoOkResponse> {
    if (environment.useData) {
      return mockValidarCodigo$();
    }
    return this.http.post<AuthOperacaoOkResponse>(`${this.base()}/auth/validar-codigo`, {
      codigoAcesso: body.codigoAcesso,
      tokenAcesso: body.tokenAcesso,
    });
  }

  trocarSenha(body: TrocarSenhaRequest): Observable<AuthOperacaoOkResponse> {
    if (environment.useData) {
      return mockTrocarSenha$();
    }
    return this.http.post<AuthOperacaoOkResponse>(`${this.base()}/auth/trocar-senha`, {
      recuperaSenhaToken: body.recuperaSenhaToken,
      code: body.code,
      novaSenha: body.novaSenha,
    });
  }

  private persistToken(t: string): void {
    localStorage.setItem(TOKEN_KEY, t);
    this.tokenInternal.set(t);
  }
}
