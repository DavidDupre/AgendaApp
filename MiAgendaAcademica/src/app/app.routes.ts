import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'calendar',
    loadComponent: () =>
      import('./calendar/calendar.page').then((m) => m.CalendarPage),
  },
  {
    path: 'event-form',
    loadComponent: () =>
      import('./event-form/event-form.page').then((m) => m.EventFormPage),
  },
  {
    path: 'event-detail',
    loadComponent: () =>
      import('./event-detail/event-detail.page').then((m) => m.EventDetailPage),
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./profile/profile.page').then((m) => m.ProfilePage),
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./settings/settings.page').then((m) => m.SettingsPage),
  },
];
