export interface CursoListagem {
  cursoEadId: number;
  cursoAcademicoId: number;
  nome: string;
  percentual: number;
}

export interface ConteudoDetalhe {
  id: number;
  titulo: string;
  tipo: 'video' | 'slide' | 'texto' | 'tarefa' | string;
  urlVideo?: string | null;
  urlSlides?: string | null;
  conteudoTexto?: string | null;
  ordem: number;
  duracaoSegundos?: number | null;
  bloqueado: boolean;
  concluido: boolean;
  dataConclusao?: string | null;
}

export interface DisciplinaDetalhe {
  id: number;
  nome: string;
  ordem: number;
  percentual: number;
  bloqueada: boolean;
  conteudos: ConteudoDetalhe[];
}

export interface CursoDetalhe {
  cursoEadId: number;
  cursoAcademicoId: number;
  nome: string;
  sequencial: boolean;
  percentual: number;
  disciplinas: DisciplinaDetalhe[];
  progresso?: ProgressoAlunoDetalhe | null;
}

export interface ConteudoProgressoDetalhe {
  conteudoId: number;
  concluido: boolean;
  dataConclusao?: string | null;
}

export interface DisciplinaProgressoDetalhe {
  disciplinaId: number;
  percentual: number;
  conteudos: ConteudoProgressoDetalhe[];
}

export interface ProgressoAlunoDetalhe {
  alunoId: number;
  cursoAcademicoId: number;
  disciplinas: DisciplinaProgressoDetalhe[];
}
