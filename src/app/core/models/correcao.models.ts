export interface TarefaEntregaCorrecaoItem {
  id: string;
  estudanteId: number;
  conteudoId: number;
  cursoAcademicoId: number;
  cursoEadId?: number | null;
  nomeCurso?: string | null;
  disciplinaEadId?: number | null;
  nomeDisciplina?: string | null;
  tituloConteudo?: string | null;
  observacao?: string | null;
  urlArquivo?: string | null;
  entregueEm: string;
  pendenteCorrecao: boolean;
  nota?: number | null;
  comentarioCorrecao?: string | null;
  avaliadoEm?: string | null;
  avaliadoPor?: string | null;
}
