/** Alinhado à API `CobrancaParcelaDto` (camelCase). */
export type CobrancaStatus =
  | 'indisponivel'
  | 'aguardandoPagamento'
  | 'pago'
  | 'emAberto';

export interface CobrancaParcela {
  id: number;
  estudanteId: number;
  cursoAcademicoId: number;
  nomeCurso: string;
  grupoId: string;
  tipoCobranca: 'unica' | 'recorrente';
  indiceParcela: number;
  titulo: string;
  valorCentavos: number | null;
  dataVencimentoUtc: string;
  status: CobrancaStatus;
  administradorMarcouPago: boolean;
  dataPagoUtc: string | null;
  calendarioEventoId?: string | null;
}

export interface CriarCobrancasBody {
  estudanteId: number;
  cursoAcademicoId: number;
  tipo: 'unica' | 'recorrente';
  titulo: string;
  valorCentavos?: number | null;
  dataVencimento?: string | null;
  dataInicioCobranca?: string | null;
  dataFimRecorrencia?: string | null;
}
