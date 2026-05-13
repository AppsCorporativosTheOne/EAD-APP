export interface UsuarioEadListagem {
  id: number;
  login: string;
  perfil: number;
  perfilNome: string;
  ativo: boolean;
  ultimoAcessoUtc: string | null;
}

export interface ListarUsuariosEadResult {
  itens: UsuarioEadListagem[];
  total: number;
}
