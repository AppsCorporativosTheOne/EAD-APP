import { Observable, of, throwError, timer } from 'rxjs';
import { delay, mergeMap } from 'rxjs/operators';
import type { AuthOperacaoOkResponse, AuthResponse } from '../models/auth.models';
import type { CursoDetalhe, CursoListagem } from '../models/course.models';
import type { ForumThread } from '../models/forum.models';
import type { EntregarTarefaBody, TarefaPendente } from '../models/tasks.models';

const MOCK_LATENCY_MS = 220;

/** Dados fictícios apenas para desenvolvimento / demo visual (forma alinhada à API real). */

export const EAD_MOCK_CURSOS_LISTAGEM_SEED: readonly CursoListagem[] = [
  {
    cursoEadId: 101,
    cursoAcademicoId: 9001,
    nome: 'UX Research aplicado (mock)',
    percentual: 38,
  },
  {
    cursoEadId: 102,
    cursoAcademicoId: 9002,
    nome: 'Arquitetura de front escalável (mock)',
    percentual: 72,
  },
];

export const EAD_MOCK_CURSO_DETALHE_101_SEED: CursoDetalhe = {
  cursoEadId: 101,
  cursoAcademicoId: 9001,
  nome: 'UX Research aplicado (mock)',
  sequencial: true,
  percentual: 38,
  disciplinas: [
    {
      id: 201,
      nome: 'Fundamentos e discovery',
      ordem: 1,
      percentual: 66,
      bloqueada: false,
      conteudos: [
        {
          id: 3001,
          titulo: 'Boas-vindas ao curso · vídeo',
          tipo: 'video',
          urlVideo: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          ordem: 1,
          duracaoSegundos: 360,
          bloqueado: false,
          concluido: true,
          dataConclusao: '2025-04-10T14:22:00.000Z',
        },
        {
          id: 3002,
          titulo: 'Guia rápido de entrevistas (texto)',
          tipo: 'texto',
          conteudoTexto:
            'Em modo mock você pode ler este bloco tranquilo.\n\n' +
            '• Prepare roteiros curtos.\n• Grave com consentimento.\n• Síntese imediata pós-call.\n\n' +
            'Depois experimente marcar como concluído.',
          ordem: 2,
          bloqueado: false,
          concluido: false,
          dataConclusao: null,
        },
        {
          id: 3003,
          titulo: 'Deck de métodos · slides',
          tipo: 'slide',
          urlSlides: 'https://example.com/mock-slides',
          ordem: 3,
          bloqueado: false,
          concluido: false,
          dataConclusao: null,
        },
        {
          id: 3004,
          titulo: 'Hands-on mini-projeto (tarefa)',
          tipo: 'tarefa',
          ordem: 4,
          bloqueado: false,
          concluido: false,
          dataConclusao: null,
        },
      ],
    },
    {
      id: 202,
      nome: 'Síntese e handoff · bloqueada (demo)',
      ordem: 2,
      percentual: 0,
      bloqueada: true,
      conteudos: [
        {
          id: 4001,
          titulo: 'Relatório de insights (bloqueado)',
          tipo: 'texto',
          conteudoTexto: null,
          ordem: 1,
          bloqueado: true,
          concluido: false,
          dataConclusao: null,
        },
      ],
    },
  ],
  progresso: null,
};

export const EAD_MOCK_CURSO_DETALHE_102_SEED: CursoDetalhe = {
  cursoEadId: 102,
  cursoAcademicoId: 9002,
  nome: 'Arquitetura de front escalável (mock)',
  sequencial: false,
  percentual: 72,
  disciplinas: [
    {
      id: 203,
      nome: 'Standalone + Material + Tailwind',
      ordem: 1,
      percentual: 72,
      bloqueada: false,
      conteudos: [
        {
          id: 5001,
          titulo: 'Checklist da stack EAD · vídeo curto',
          tipo: 'video',
          urlVideo: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          ordem: 1,
          duracaoSegundos: 180,
          bloqueado: false,
          concluido: true,
          dataConclusao: '2025-04-08T09:01:00.000Z',
        },
        {
          id: 5002,
          titulo: 'Tarefa opcional demo',
          tipo: 'tarefa',
          ordem: 2,
          bloqueado: false,
          concluido: false,
          dataConclusao: null,
        },
      ],
    },
  ],
  progresso: null,
};

const EAD_MOCK_FORUMThreads_SEED = new Map<number, ForumThread[]>([
  [
    3001,
    [
      {
        id: 'mock-thread-1',
        tipo: 'conteudo',
        referenciaId: 3001,
        alunoId: 7,
        mensagem: `Alguém resumiu os três níveis da pirâmide de necessidades aqui?\n(Modo mock)`,
        criadoEm: '2026-03-02T18:05:12.000Z',
        respostas: [{ alunoId: 42, mensagem: 'Posso ajudar: problema → solução → métricas.', criadoEm: '2026-03-02T18:41:05.000Z' }],
      },
    ],
  ],
]);

export const EAD_MOCK_TAREFAS_PENDENTES_SEED: TarefaPendente[] = [
  {
    cursoEadId: 101,
    cursoAcademicoId: 9001,
    nomeCurso: 'UX Research aplicado (mock)',
    disciplinaEadId: 201,
    nomeDisciplina: 'Fundamentos e discovery',
    conteudoId: 3004,
    titulo: 'Hands-on mini-projeto (tarefa)',
  },
  {
    cursoEadId: 102,
    cursoAcademicoId: 9002,
    nomeCurso: 'Arquitetura de front escalável (mock)',
    disciplinaEadId: 203,
    nomeDisciplina: 'Standalone + Material + Tailwind',
    conteudoId: 5002,
    titulo: 'Tarefa opcional demo',
  },
];

/** Resposta sintética de login (JWT inválido na API — só válido quando useMockData). */
export const EAD_MOCK_AUTH_LOGIN_RESPONSE: AuthResponse = {
  accessToken: 'eyJhbWciOiJub25lIiwidHlwIjoiSldUIn0.eyJlYWQiOiJtb2NrIn0.',
  dataAcesso: new Date().toISOString(),
  login: 'aluno.mock',
};

let detalhes = new Map<number, CursoDetalhe>([
  [101, cloneCurso(EAD_MOCK_CURSO_DETALHE_101_SEED)],
  [102, cloneCurso(EAD_MOCK_CURSO_DETALHE_102_SEED)],
]);

let forumPorConteudo = cloneForumMap(EAD_MOCK_FORUMThreads_SEED);
let tarefasPendentes = [...EAD_MOCK_TAREFAS_PENDENTES_SEED];

function cloneCurso(c: CursoDetalhe): CursoDetalhe {
  return structuredClone(c);
}

function cloneForumMap(m: Map<number, ForumThread[]>): Map<number, ForumThread[]> {
  const n = new Map<number, ForumThread[]>();
  m.forEach((v, k) => n.set(k, structuredClone(v)));
  return n;
}

function mockDelay<T>(obs: Observable<T>): Observable<T> {
  return obs.pipe(delay(MOCK_LATENCY_MS));
}

export function mockAuthLogin$(login: string): Observable<AuthResponse> {
  const trimmed = login.trim();
  const loginSnap = trimmed || EAD_MOCK_AUTH_LOGIN_RESPONSE.login || 'aluno.mock';
  const res: AuthResponse = {
    ...EAD_MOCK_AUTH_LOGIN_RESPONSE,
    login: loginSnap,
  };
  return mockDelay(of(res));
}

export function mockListarMatriculas$(): Observable<CursoListagem[]> {
  const list = EAD_MOCK_CURSOS_LISTAGEM_SEED.map((row) => ({ ...row, percentual: percentualFromDetalhe(row.cursoEadId) }));
  return mockDelay(of(list));
}

function percentualFromDetalhe(cursoEadId: number): number {
  const det = detalhes.get(cursoEadId);
  if (!det?.disciplinas?.length) return 0;
  const soma = det.disciplinas.reduce((acc, d) => acc + Number(d.percentual), 0);
  return Math.round((soma / det.disciplinas.length) * 10) / 10;
}

function recalcPercentsCurso(det: CursoDetalhe): void {
  for (const disc of det.disciplinas) {
    const lista = disc.conteudos.filter((c) => !c.bloqueado);
    const total = lista.length;
    if (!total) {
      disc.percentual = 0;
      continue;
    }
    const ok = lista.filter((c) => c.concluido).length;
    disc.percentual = Math.round((ok / total) * 1000) / 10;
  }
  const discs = det.disciplinas.filter((d) => !d.bloqueada);
  if (!discs.length) {
    det.percentual = 0;
    return;
  }
  det.percentual = Math.round((discs.reduce((a, d) => a + Number(d.percentual), 0) / discs.length) * 10) / 10;
}

export function mockObterCurso$(cursoEadId: number): Observable<CursoDetalhe> {
  const c = detalhes.get(cursoEadId);
  if (!c) {
    return timer(MOCK_LATENCY_MS).pipe(mergeMap(() => throwError(() => ({ status: 404 }))));
  }
  return mockDelay(of(cloneCurso(c)));
}

export function mockConcluir$(cursoEadId: number, conteudoId: number): Observable<void> {
  const root = detalhes.get(cursoEadId);
  if (!root) {
    return mockDelay(of(void 0));
  }
  outer: for (const d of root.disciplinas) {
    for (const item of d.conteudos) {
      if (item.id === conteudoId && !item.bloqueado) {
        item.concluido = true;
        item.dataConclusao = new Date().toISOString();
        break outer;
      }
    }
  }
  recalcPercentsCurso(root);
  return mockDelay(of(void 0));
}

export function mockListarForum$(conteudoId: number): Observable<ForumThread[]> {
  return mockDelay(of(structuredClone(forumPorConteudo.get(conteudoId) ?? [])));
}

let mockForumPk = 5000;

export function mockPostForum$(conteudoId: number, mensagem: string): Observable<{ id: string }> {
  const novo: ForumThread = {
    id: `mock-thread-${mockForumPk++}`,
    tipo: 'conteudo',
    referenciaId: conteudoId,
    alunoId: 1,
    mensagem,
    criadoEm: new Date().toISOString(),
    respostas: [],
  };
  const arr = [...(forumPorConteudo.get(conteudoId) ?? []), novo];
  forumPorConteudo.set(conteudoId, arr);
  return mockDelay(of({ id: novo.id ?? 'mock' }));
}

export function mockListarTarefasPendentes$(): Observable<TarefaPendente[]> {
  return mockDelay(of(structuredClone(tarefasPendentes)));
}

export function mockEntregarTarefa$(conteudoId: number, _body?: EntregarTarefaBody): Observable<void> {
  tarefasPendentes = tarefasPendentes.filter((t) => t.conteudoId !== conteudoId);
  return mockDelay(of(void 0));
}

export function mockRecuperacao$(): Observable<AuthOperacaoOkResponse> {
  return mockDelay(of({ statusCodeResponse: 201, message: 'Mock: e-mail imaginário enviado.', token: 'mock-reset' }));
}

export function mockPrimeiroAcesso$(): Observable<AuthOperacaoOkResponse> {
  return mockDelay(of({ statusCodeResponse: 201, message: 'Mock: primeiro acesso ok.', token: 'mock-first' }));
}

export function mockValidarCodigo$(): Observable<AuthOperacaoOkResponse> {
  return mockDelay(of({ statusCodeResponse: 200, message: 'Mock: conta ativa.', token: null }));
}

export function mockTrocarSenha$(): Observable<AuthOperacaoOkResponse> {
  return mockDelay(of({ statusCodeResponse: 200, message: 'Mock: senha atualizada.', token: null }));
}

/** Volta aos seeds originais (útil ao recarregar app em modo mock). */
export function resetEadMocks(): void {
  detalhes = new Map<number, CursoDetalhe>([
    [101, cloneCurso(EAD_MOCK_CURSO_DETALHE_101_SEED)],
    [102, cloneCurso(EAD_MOCK_CURSO_DETALHE_102_SEED)],
  ]);
  forumPorConteudo = cloneForumMap(EAD_MOCK_FORUMThreads_SEED);
  tarefasPendentes = [...EAD_MOCK_TAREFAS_PENDENTES_SEED];
}
