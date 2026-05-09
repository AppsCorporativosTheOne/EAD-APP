export interface TarefaPendente {
  cursoEadId: number;
  cursoAcademicoId: number;
  nomeCurso: string;
  disciplinaEadId: number;
  nomeDisciplina: string;
  conteudoId: number;
  titulo: string;
}

export interface EntregarTarefaBody {
  observacao?: string;
  urlArquivo?: string;
}
