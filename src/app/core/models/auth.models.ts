export interface LoginRequest {
  login: string;
  senha: string;
}

export interface AuthResponse {
  accessToken: string;
  dataAcesso: string;
  login?: string | null;
}

export interface ForgotPasswordRequest {
  login: string;
  cpf: string;
}

export interface PrimeiroAcessoRequest {
  email: string;
  senha: string;
  senhaConfirmacao: string;
  cpf: string;
}

export interface ValidarCodigoRequest {
  codigoAcesso: string;
  tokenAcesso: string;
}

export interface TrocarSenhaRequest {
  recuperaSenhaToken: string;
  code: string;
  novaSenha: string;
}

export interface AuthOperacaoOkResponse {
  statusCodeResponse: number;
  message: string;
  token?: string | null;
}
