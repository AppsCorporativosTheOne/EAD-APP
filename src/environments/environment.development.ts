export const environment = {
  production: false,
  apiBaseUrl: '/api-proxy',
  /**
   * `true` = UI alimentada apenas por mocks (sem backend).
   * `false` = chamadas reais via `apiBaseUrl` (ex.: proxy).
   */
  useData: true,
  /** Opcional: apenas em dev sem JWT (ver API Ead:DevEstudanteId e X-Estudante-Id). */
  devEstudanteId: null as string | null,
};
