export type ForumTipoPath = 'disciplina' | 'conteudo';

export interface ForumRespostaItem {
  alunoId: number;
  mensagem: string;
  criadoEm: string;
}

export interface ForumThread {
  id?: string | null;
  tipo: string;
  referenciaId: number;
  alunoId: number;
  mensagem: string;
  criadoEm: string;
  respostas: ForumRespostaItem[];
}
