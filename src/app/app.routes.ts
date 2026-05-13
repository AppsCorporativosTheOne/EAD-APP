import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { onboardingGuard } from './core/guards/onboarding.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'boas-vindas',
    canActivate: [onboardingGuard],
    loadComponent: () =>
      import('./features/onboarding/onboarding-page.component').then((m) => m.OnboardingPageComponent),
  },
  {
    path: 'entrada',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'estudar/:cursoId/disciplina/:disciplinaId/conteudo/:conteudoId',
    canActivate: [authGuard],
    loadComponent: () => import('./features/learning/learn-page.component').then((m) => m.LearnPageComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/layout/app-shell/app-shell.component').then((m) => m.AppShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'painel' },
      {
        path: 'painel',
        loadComponent: () =>
          import('./features/dashboard/dashboard-page.component').then((m) => m.DashboardPageComponent),
      },
      {
        path: 'cursos',
        loadComponent: () =>
          import('./features/courses/courses-list-page.component').then((m) => m.CoursesListPageComponent),
      },
      {
        path: 'cursos/:id',
        loadComponent: () =>
          import('./features/courses/course-detail-page.component').then((m) => m.CourseDetailPageComponent),
      },
      {
        path: 'tarefas',
        loadComponent: () =>
          import('./features/tasks/tasks-page.component').then((m) => m.TasksPageComponent),
      },
      {
        path: 'calendario',
        loadComponent: () =>
          import('./features/calendar/calendar-page.component').then((m) => m.CalendarPageComponent),
      },
      {
        path: 'admin/curriculo',
        canActivate: [authGuard, roleGuard(['administrador'])],
        loadComponent: () =>
          import('./features/admin/admin-curriculum-page.component').then((m) => m.AdminCurriculumPageComponent),
      },
      {
        path: 'admin/cobrancas',
        canActivate: [authGuard, roleGuard(['administrador'])],
        loadComponent: () =>
          import('./features/admin/admin-cobrancas-page.component').then((m) => m.AdminCobrancasPageComponent),
      },
      {
        path: 'financeiro/cobrancas',
        canActivate: [authGuard, roleGuard(['aluno'])],
        loadComponent: () =>
          import('./features/financeiro/minhas-cobrancas-page.component').then((m) => m.MinhasCobrancasPageComponent),
      },
      {
        path: 'correcoes',
        canActivate: [authGuard, roleGuard(['administrador', 'professor'])],
        loadComponent: () =>
          import('./features/corrections/correcoes-page.component').then((m) => m.CorrecoesPageComponent),
      },
      {
        path: 'forum/minhas',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/forum/forum-minhas-page.component').then((m) => m.ForumMinhasPageComponent),
      },
      {
        path: 'forum/conteudo/:conteudoId',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/forum/forum-conteudo-page.component').then((m) => m.ForumConteudoPageComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'painel' },
];
