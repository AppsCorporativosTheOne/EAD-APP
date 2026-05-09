import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { onboardingGuard } from './core/guards/onboarding.guard';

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
    ],
  },
  { path: '**', redirectTo: 'painel' },
];
