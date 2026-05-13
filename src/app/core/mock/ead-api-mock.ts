import type { EventInput } from '@fullcalendar/core';
import { Observable, of, throwError, timer } from 'rxjs';
import { delay, mergeMap } from 'rxjs/operators';
import type { AuthOperacaoOkResponse, AuthResponse } from '../models/auth.models';
import type { CursoEadResumoAdmin } from '../models/admin-curriculum.models';
import type { ListarUsuariosEadResult, UsuarioEadListagem } from '../models/admin-usuarios.models';
import type { TarefaEntregaCorrecaoItem } from '../models/correcao.models';
import type { CursoDetalhe, CursoListagem } from '../models/course.models';
import type { ForumConteudoContexto, ForumMinhaInteracao, ForumThread } from '../models/forum.models';
import type { EntregarTarefaBody, TarefaPendente } from '../models/tasks.models';
import type { CobrancaParcela, CriarCobrancasBody } from '../models/cobrancas.models';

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
  eadRole: 'aluno',
  perfil: 2,
};

let detalhes = new Map<number, CursoDetalhe>([
  [101, cloneCurso(EAD_MOCK_CURSO_DETALHE_101_SEED)],
  [102, cloneCurso(EAD_MOCK_CURSO_DETALHE_102_SEED)],
]);

let forumPorConteudo = cloneForumMap(EAD_MOCK_FORUMThreads_SEED);
let tarefasPendentes = [...EAD_MOCK_TAREFAS_PENDENTES_SEED];

let adminNextCursoEadId = 103;
let adminNextDisciplinaId = 10_000;
let adminNextConteudoId = 100_000;

const tipoConteudoNumToStr = (n: number): string => {
  switch (n) {
    case 1:
      return 'video';
    case 2:
      return 'slide';
    case 3:
      return 'texto';
    case 4:
      return 'tarefa';
    default:
      return 'texto';
  }
};

function findConteudoMockContext(conteudoId: number): ForumConteudoContexto | null {
  for (const curso of detalhes.values()) {
    for (const d of curso.disciplinas) {
      const c = d.conteudos.find((x) => x.id === conteudoId);
      if (c) {
        return {
          conteudoId: c.id,
          tituloConteudo: c.titulo,
          disciplinaEadId: d.id,
          nomeDisciplina: d.nome,
          cursoEadId: curso.cursoEadId,
          nomeCurso: curso.nome,
          cursoAcademicoId: curso.cursoAcademicoId,
        };
      }
    }
  }
  return null;
}

/** Eventos no formato FullCalendar / API `GET /calendario/eventos` (datas relativas ao “hoje” UTC). */
function buildMockCalendarioSeed(): EventInput[] {
  const now = new Date();
  const iso = (d: Date) => d.toISOString();
  const atOffset = (dayOffset: number, h: number, min: number) => {
    const x = new Date(now.getTime());
    x.setUTCDate(x.getUTCDate() + dayOffset);
    x.setUTCHours(h, min, 0, 0);
    return iso(x);
  };
  const dateOnly = (dayOffset: number) => {
    const x = new Date(now.getTime());
    x.setUTCDate(x.getUTCDate() + dayOffset);
    return x.toISOString().slice(0, 10);
  };
  return [
    {
      id: 'mock-cal-1',
      title: 'Tutoria ao vivo (mock)',
      start: atOffset(0, 15, 0),
      end: atOffset(0, 16, 0),
      allDay: false,
    },
    {
      id: 'mock-cal-2',
      title: 'Prazo — lista de exercícios (mock)',
      start: dateOnly(3),
      allDay: true,
    },
    {
      id: 'mock-cal-3',
      title: 'Workshop de revisão (mock)',
      start: atOffset(7, 18, 0),
      end: atOffset(7, 19, 30),
      allDay: false,
      backgroundColor: '#4f46e5',
    },
  ];
}

let mockCalendarioEventos: EventInput[] = buildMockCalendarioSeed();

function eventStartMs(ev: EventInput): number {
  const s = ev.start;
  if (s == null) return Number.NaN;
  const d = s instanceof Date ? s : new Date(s as string);
  return d.getTime();
}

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
  const lower = loginSnap.toLowerCase();
  let eadRole = EAD_MOCK_AUTH_LOGIN_RESPONSE.eadRole ?? 'aluno';
  let perfil = EAD_MOCK_AUTH_LOGIN_RESPONSE.perfil ?? 2;
  if (lower.includes('admin')) {
    eadRole = 'administrador';
    perfil = 3;
  } else if (lower.includes('professor') || lower.includes('prof.')) {
    eadRole = 'professor';
    perfil = 1;
  }
  const res: AuthResponse = {
    ...EAD_MOCK_AUTH_LOGIN_RESPONSE,
    login: loginSnap,
    eadRole,
    perfil,
  };
  return mockDelay(of(res));
}

export function mockListarCalendarioEventos$(startStr: string, endStr: string): Observable<EventInput[]> {
  const startMs = new Date(startStr).getTime();
  const endMs = new Date(endStr).getTime();
  const out = mockCalendarioEventos.filter((ev) => {
    const t = eventStartMs(ev);
    return !Number.isNaN(t) && t >= startMs && t < endMs;
  });
  return mockDelay(of(structuredClone(out)));
}

export function mockCriarCalendarioEvento$(body: {
  title: string;
  start: string;
  end?: string | null;
  allDay?: boolean;
  backgroundColor?: string | null;
  borderColor?: string | null;
  textColor?: string | null;
}): Observable<string> {
  const id = `mock-cal-${Date.now()}`;
  const ev: EventInput = {
    id,
    title: body.title,
    start: body.start,
    end: body.end ?? undefined,
    allDay: body.allDay ?? false,
    backgroundColor: body.backgroundColor ?? undefined,
    borderColor: body.borderColor ?? undefined,
    textColor: body.textColor ?? undefined,
  };
  mockCalendarioEventos = [...mockCalendarioEventos, ev];
  return mockDelay(of(id));
}

export function mockAtualizarCalendarioEvento$(
  id: string,
  body: Partial<{
    title: string;
    start: string;
    end: string | null;
    allDay: boolean;
    backgroundColor: string | null;
    borderColor: string | null;
    textColor: string | null;
  }>,
): Observable<void> {
  const idx = mockCalendarioEventos.findIndex((e) => e.id === id);
  if (idx < 0) {
    return timer(MOCK_LATENCY_MS).pipe(mergeMap(() => throwError(() => ({ status: 404 }))));
  }
  const cur = mockCalendarioEventos[idx]!;
  mockCalendarioEventos[idx] = {
    ...cur,
    ...(body.title !== undefined ? { title: body.title } : {}),
    ...(body.start !== undefined ? { start: body.start } : {}),
    ...(body.end !== undefined ? { end: body.end ?? undefined } : {}),
    ...(body.allDay !== undefined ? { allDay: body.allDay } : {}),
    ...(body.backgroundColor !== undefined ? { backgroundColor: body.backgroundColor ?? undefined } : {}),
    ...(body.borderColor !== undefined ? { borderColor: body.borderColor ?? undefined } : {}),
    ...(body.textColor !== undefined ? { textColor: body.textColor ?? undefined } : {}),
  };
  return mockDelay(of(void 0));
}

export function mockExcluirCalendarioEvento$(id: string): Observable<void> {
  const before = mockCalendarioEventos.length;
  mockCalendarioEventos = mockCalendarioEventos.filter((e) => e.id !== id);
  if (mockCalendarioEventos.length === before) {
    return timer(MOCK_LATENCY_MS).pipe(mergeMap(() => throwError(() => ({ status: 404 }))));
  }
  return mockDelay(of(void 0));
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
    autorLogin: 'aluno.mock',
    mensagem,
    criadoEm: new Date().toISOString(),
    respostas: [],
  };
  const arr = [...(forumPorConteudo.get(conteudoId) ?? []), novo];
  forumPorConteudo.set(conteudoId, arr);
  return mockDelay(of({ id: novo.id ?? 'mock' }));
}

export function mockResponderForumThread$(threadId: string, mensagem: string): Observable<void> {
  for (const threads of forumPorConteudo.values()) {
    const thr = threads.find((t) => t.id === threadId);
    if (thr) {
      thr.respostas = [
        ...thr.respostas,
        { alunoId: 0, autorLogin: 'staff.mock', mensagem, criadoEm: new Date().toISOString() },
      ];
      break;
    }
  }
  return mockDelay(of(void 0));
}

export function mockAdminCurriculumListarCursos$(): Observable<CursoEadResumoAdmin[]> {
  const list: CursoEadResumoAdmin[] = [...detalhes.values()].map((c) => ({
    cursoEadId: c.cursoEadId,
    cursoAcademicoId: c.cursoAcademicoId,
    nome: c.nome,
    sequencial: c.sequencial,
  }));
  return mockDelay(of(list));
}

export function mockAdminCurriculumDetalhe$(cursoEadId: number): Observable<CursoDetalhe> {
  const c = detalhes.get(cursoEadId);
  return mockDelay(of(cloneCurso(c ?? EAD_MOCK_CURSO_DETALHE_101_SEED)));
}

export interface MockCriarCursoEadBody {
  cursoAcademicoId: number;
  nome: string;
  sequencial: boolean;
}

export interface MockCriarDisciplinaBody {
  nome: string;
  ordem: number;
}

export interface MockCriarConteudoBody {
  titulo: string;
  tipo: number;
  ordem: number;
  urlVideo?: string | null;
  urlSlides?: string | null;
  conteudoTexto?: string | null;
  duracaoSegundos?: number | null;
}

export function mockAdminCriarCurso$(body: MockCriarCursoEadBody): Observable<number> {
  const id = adminNextCursoEadId++;
  detalhes.set(id, {
    cursoEadId: id,
    cursoAcademicoId: body.cursoAcademicoId,
    nome: body.nome,
    sequencial: body.sequencial,
    percentual: 0,
    disciplinas: [],
    progresso: null,
  });
  return mockDelay(of(id));
}

export function mockAdminCriarDisciplina$(cursoEadId: number, body: MockCriarDisciplinaBody): Observable<number> {
  const curso = detalhes.get(cursoEadId);
  if (!curso) return mockDelay(of(0));
  const newId = adminNextDisciplinaId++;
  curso.disciplinas.push({
    id: newId,
    nome: body.nome,
    ordem: body.ordem,
    percentual: 0,
    bloqueada: false,
    conteudos: [],
  });
  curso.disciplinas.sort((a, b) => a.ordem - b.ordem);
  return mockDelay(of(newId));
}

export function mockAdminCriarConteudo$(disciplinaEadId: number, body: MockCriarConteudoBody): Observable<number> {
  const tipoStr = tipoConteudoNumToStr(body.tipo);
  const newId = adminNextConteudoId++;
  for (const curso of detalhes.values()) {
    const disc = curso.disciplinas.find((d) => d.id === disciplinaEadId);
    if (disc) {
      disc.conteudos.push({
        id: newId,
        titulo: body.titulo,
        tipo: tipoStr,
        ordem: body.ordem,
        urlVideo: body.urlVideo ?? null,
        urlSlides: body.urlSlides ?? null,
        conteudoTexto: body.conteudoTexto ?? null,
        duracaoSegundos: body.duracaoSegundos ?? null,
        bloqueado: false,
        concluido: false,
        dataConclusao: null,
      });
      disc.conteudos.sort((a, b) => a.ordem - b.ordem);
      return mockDelay(of(newId));
    }
  }
  return mockDelay(of(0));
}

export function mockListarCorrecoesEntregas$(): Observable<TarefaEntregaCorrecaoItem[]> {
  const item: TarefaEntregaCorrecaoItem = {
    id: 'mock-entrega-1',
    estudanteId: 77,
    conteudoId: 3004,
    cursoAcademicoId: 9001,
    cursoEadId: 101,
    nomeCurso: 'UX Research aplicado (mock)',
    disciplinaEadId: 201,
    nomeDisciplina: 'Fundamentos e discovery',
    tituloConteudo: 'Hands-on mini-projeto (tarefa)',
    observacao: 'Segue em anexo o PDF com as hipóteses.',
    urlArquivo: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    entregueEm: new Date().toISOString(),
    pendenteCorrecao: true,
    nota: null,
    comentarioCorrecao: null,
    avaliadoEm: null,
    avaliadoPor: null,
  };
  return mockDelay(of([item]));
}

export function mockListarMinhasInteracoesForum$(): Observable<ForumMinhaInteracao[]> {
  const items: ForumMinhaInteracao[] = [];
  forumPorConteudo.forEach((threads, conteudoId) => {
    const ctx = findConteudoMockContext(conteudoId);
    for (const thr of threads) {
      if (!thr.id) continue;
      items.push({
        threadId: thr.id,
        tipo: thr.tipo,
        referenciaId: thr.referenciaId,
        mensagem: thr.mensagem,
        criadoEm: thr.criadoEm,
        respostasCount: thr.respostas.length,
        cursoEadId: ctx?.cursoEadId ?? null,
        nomeCurso: ctx?.nomeCurso ?? null,
        disciplinaEadId: ctx?.disciplinaEadId ?? null,
        nomeDisciplina: ctx?.nomeDisciplina ?? null,
        conteudoId: ctx?.conteudoId ?? conteudoId,
        tituloConteudo: ctx?.tituloConteudo ?? null,
      });
    }
  });
  items.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  return mockDelay(of(items));
}

export function mockForumContextoConteudo$(conteudoId: number): Observable<ForumConteudoContexto> {
  const ctx = findConteudoMockContext(conteudoId);
  return mockDelay(
    of(
      ctx ?? {
        conteudoId,
        tituloConteudo: 'Conteúdo (mock)',
        disciplinaEadId: 0,
        nomeDisciplina: '',
        cursoEadId: 0,
        nomeCurso: '',
        cursoAcademicoId: 0,
      },
    ),
  );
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

const EAD_MOCK_USUARIOS_SEED: UsuarioEadListagem[] = [
  {
    id: 1,
    login: 'aluno.mock@example.com',
    perfil: 2,
    perfilNome: 'aluno',
    ativo: true,
    ultimoAcessoUtc: null,
  },
  {
    id: 2,
    login: 'professor.mock@example.com',
    perfil: 1,
    perfilNome: 'professor',
    ativo: true,
    ultimoAcessoUtc: new Date().toISOString(),
  },
  {
    id: 3,
    login: 'admin.mock@example.com',
    perfil: 3,
    perfilNome: 'administrador',
    ativo: true,
    ultimoAcessoUtc: null,
  },
];

let mockUsuariosEad: UsuarioEadListagem[] = structuredClone(EAD_MOCK_USUARIOS_SEED);

function buildMockCobrancasSeed(): CobrancaParcela[] {
  const hoje = new Date();
  const vAguardando = new Date(hoje);
  vAguardando.setDate(vAguardando.getDate() + 8);
  const vFuturo = new Date(hoje);
  vFuturo.setDate(vFuturo.getDate() + 90);
  const vPassado = new Date(hoje);
  vPassado.setDate(vPassado.getDate() - 3);
  return [
    {
      id: 5001,
      estudanteId: 1,
      cursoAcademicoId: 9001,
      nomeCurso: 'UX Research aplicado (mock)',
      grupoId: '00000000-0000-0000-0000-000000000001',
      tipoCobranca: 'unica',
      indiceParcela: 1,
      titulo: 'Taxa de certificação',
      valorCentavos: 15000,
      dataVencimentoUtc: vAguardando.toISOString(),
      status: 'aguardandoPagamento',
      administradorMarcouPago: false,
      dataPagoUtc: null,
      calendarioEventoId: null,
    },
    {
      id: 5002,
      estudanteId: 1,
      cursoAcademicoId: 9001,
      nomeCurso: 'UX Research aplicado (mock)',
      grupoId: '00000000-0000-0000-0000-000000000002',
      tipoCobranca: 'recorrente',
      indiceParcela: 1,
      titulo: 'Mensalidade',
      valorCentavos: 19990,
      dataVencimentoUtc: vFuturo.toISOString(),
      status: 'indisponivel',
      administradorMarcouPago: false,
      dataPagoUtc: null,
      calendarioEventoId: null,
    },
    {
      id: 5003,
      estudanteId: 1,
      cursoAcademicoId: 9002,
      nomeCurso: 'Arquitetura de front escalável (mock)',
      grupoId: '00000000-0000-0000-0000-000000000003',
      tipoCobranca: 'unica',
      indiceParcela: 1,
      titulo: 'Material didático',
      valorCentavos: 5000,
      dataVencimentoUtc: vPassado.toISOString(),
      status: 'emAberto',
      administradorMarcouPago: false,
      dataPagoUtc: null,
      calendarioEventoId: null,
    },
  ];
}

const EAD_MOCK_COBRANCAS_SEED: CobrancaParcela[] = buildMockCobrancasSeed();
let mockCobrancas: CobrancaParcela[] = structuredClone(EAD_MOCK_COBRANCAS_SEED);

export function mockListarMinhasCobrancas$(): Observable<CobrancaParcela[]> {
  return mockDelay(of(mockCobrancas.filter((c) => c.estudanteId === 1).map((c) => ({ ...c }))));
}

export function mockAdminCobrancasListar$(
  estudanteId?: number,
  cursoAcademicoId?: number,
): Observable<CobrancaParcela[]> {
  let rows = [...mockCobrancas];
  if (estudanteId && estudanteId > 0) rows = rows.filter((r) => r.estudanteId === estudanteId);
  if (cursoAcademicoId && cursoAcademicoId > 0) rows = rows.filter((r) => r.cursoAcademicoId === cursoAcademicoId);
  return mockDelay(of(rows.map((r) => ({ ...r }))));
}

export function mockAdminCobrancasCriar$(body: CriarCobrancasBody): Observable<{ ids: number[] }> {
  const nextId = () => (mockCobrancas.length === 0 ? 6000 : Math.max(...mockCobrancas.map((c) => c.id)) + 1);
  const grupo = `mock-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
  const ids: number[] = [];
  const nomeCurso =
    EAD_MOCK_CURSOS_LISTAGEM_SEED.find((c) => c.cursoAcademicoId === body.cursoAcademicoId)?.nome ?? 'Curso (mock)';

  if (body.tipo === 'unica') {
    const id = nextId();
    ids.push(id);
    mockCobrancas.push({
      id,
      estudanteId: body.estudanteId,
      cursoAcademicoId: body.cursoAcademicoId,
      nomeCurso,
      grupoId: grupo,
      tipoCobranca: 'unica',
      indiceParcela: 1,
      titulo: body.titulo,
      valorCentavos: body.valorCentavos ?? null,
      dataVencimentoUtc: body.dataVencimento ?? new Date().toISOString(),
      status: 'indisponivel',
      administradorMarcouPago: false,
      dataPagoUtc: null,
      calendarioEventoId: null,
    });
  } else {
    const inicio = body.dataInicioCobranca ? new Date(body.dataInicioCobranca) : new Date();
    const fim = body.dataFimRecorrencia ? new Date(body.dataFimRecorrencia) : new Date(inicio);
    if (!body.dataFimRecorrencia) fim.setMonth(fim.getMonth() + 24);
    const d0 = new Date(inicio);
    d0.setDate(d0.getDate() + 10);
    let d = new Date(d0);
    let idx = 0;
    while (d <= fim && idx < 36) {
      idx++;
      const id = nextId();
      ids.push(id);
      mockCobrancas.push({
        id,
        estudanteId: body.estudanteId,
        cursoAcademicoId: body.cursoAcademicoId,
        nomeCurso,
        grupoId: grupo,
        tipoCobranca: 'recorrente',
        indiceParcela: idx,
        titulo: body.titulo,
        valorCentavos: body.valorCentavos ?? null,
        dataVencimentoUtc: d.toISOString(),
        status: 'indisponivel',
        administradorMarcouPago: false,
        dataPagoUtc: null,
        calendarioEventoId: null,
      });
      d = new Date(d);
      d.setMonth(d.getMonth() + 1);
    }
  }
  return mockDelay(of({ ids }));
}

export function mockAdminCobrancaMarcarPago$(parcelaId: number): Observable<void> {
  const p = mockCobrancas.find((x) => x.id === parcelaId);
  if (p) {
    p.status = 'pago';
    p.administradorMarcouPago = true;
    p.dataPagoUtc = new Date().toISOString();
  }
  return mockDelay(of(void 0));
}

export function mockListarUsuariosEad$(busca: string, pagina: number, tamanhoPagina: number): Observable<ListarUsuariosEadResult> {
  const term = (busca ?? '').trim().toLowerCase();
  const rows = term
    ? mockUsuariosEad.filter((u) => u.login.toLowerCase().includes(term))
    : [...mockUsuariosEad];
  const total = rows.length;
  const start = Math.max(0, (pagina - 1) * tamanhoPagina);
  const itens = rows.slice(start, start + tamanhoPagina).map((u) => ({ ...u }));
  return mockDelay(of({ itens, total }));
}

/** Volta aos seeds originais (útil ao recarregar app em modo mock). */
export function resetEadMocks(): void {
  detalhes = new Map<number, CursoDetalhe>([
    [101, cloneCurso(EAD_MOCK_CURSO_DETALHE_101_SEED)],
    [102, cloneCurso(EAD_MOCK_CURSO_DETALHE_102_SEED)],
  ]);
  forumPorConteudo = cloneForumMap(EAD_MOCK_FORUMThreads_SEED);
  tarefasPendentes = [...EAD_MOCK_TAREFAS_PENDENTES_SEED];
  mockCalendarioEventos = buildMockCalendarioSeed();
  adminNextCursoEadId = 103;
  adminNextDisciplinaId = 10_000;
  adminNextConteudoId = 100_000;
  mockUsuariosEad = structuredClone(EAD_MOCK_USUARIOS_SEED);
  mockCobrancas = structuredClone(EAD_MOCK_COBRANCAS_SEED);
}
