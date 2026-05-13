export type ForumTipoPath = 'disciplina' | 'conteudo';

export interface ForumRespostaItem {
  alunoId: number;
  autorLogin?: string | null;
  mensagem: string;
  criadoEm: string;
}

export interface ForumThread {
  id?: string | null;
  tipo: string;
  referenciaId: number;
  alunoId: number;
  autorLogin?: string | null;
  mensagem: string;
  criadoEm: string;
  respostas: ForumRespostaItem[];
}

export interface ForumConteudoContexto {
  conteudoId: number;
  tituloConteudo: string;
  disciplinaEadId: number;
  nomeDisciplina: string;
  cursoEadId: number;
  nomeCurso: string;
  cursoAcademicoId: number;
}

export interface ForumMinhaInteracao {
  threadId: string;
  tipo: string;
  referenciaId: number;
  mensagem: string;
  criadoEm: string;
  respostasCount: number;
  cursoEadId?: number | null;
  nomeCurso?: string | null;
  disciplinaEadId?: number | null;
  nomeDisciplina?: string | null;
  conteudoId?: number | null;
  tituloConteudo?: string | null;
}

