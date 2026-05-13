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
const EAD_ROLE_KEY = 'ead_role';

function decodeEadRoleFromJwt(token: string | null): string | null {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = typeof atob !== 'undefined' ? atob(b64) : '';
    const payload = JSON.parse(json) as { ead_role?: string };
    return payload.ead_role?.trim() || null;
  } catch {
    return null;
  }
}

function readInitialEadRole(): string | null {
  if (typeof localStorage === 'undefined') return null;
  const stored = localStorage.getItem(EAD_ROLE_KEY);
  if (stored) return stored;
  const tok = localStorage.getItem(TOKEN_KEY);
  if (!tok) return null;
  return decodeEadRoleFromJwt(tok) ?? 'aluno';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenInternal = signal<string | null>(
    typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null,
  );

  private readonly eadRoleInternal = signal<string | null>(readInitialEadRole());

  readonly token = this.tokenInternal.asReadonly();
  readonly eadRole = this.eadRoleInternal.asReadonly();

  readonly isAuthenticated = computed(() => !!this.tokenInternal());
  readonly isAdministrador = computed(() => this.eadRoleInternal() === 'administrador');
  readonly isProfessor = computed(() => this.eadRoleInternal() === 'professor');
  readonly isAluno = computed(() => this.eadRoleInternal() === 'aluno');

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
          this.persistAfterLogin(res);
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
          this.persistAfterLogin(res);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(LOGIN_SNAPSHOT_KEY);
    localStorage.removeItem(EAD_ROLE_KEY);
    this.tokenInternal.set(null);
    this.eadRoleInternal.set(null);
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

  private persistAfterLogin(res: AuthResponse): void {
    this.persistToken(res.accessToken);
    if (res.login) {
      localStorage.setItem(LOGIN_SNAPSHOT_KEY, res.login);
    }
    const role = res.eadRole?.trim() || decodeEadRoleFromJwt(res.accessToken) || 'aluno';
    localStorage.setItem(EAD_ROLE_KEY, role);
    this.eadRoleInternal.set(role);
  }
}
