import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/home/home.component').then((t) => t.HomeComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./core/auth/login/login.component').then((t) => t.LoginComponent),
  },
  {
    path: 'signup',
    loadComponent: () => import('./core/auth/signup/signup.component').then((t) => t.SignupComponent),
  },
  {
    path: 'verify-otp',
    loadComponent: () =>
      import('./core/auth/verify-otp/verify-otp.component').then((t) => t.VerifyOtpComponent),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./core/auth/forgot-password/forgot-password.component').then(
        (t) => t.ForgotPasswordComponent
      ),
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./core/auth/reset-password/reset-password.component').then(
        (t) => t.ResetPasswordComponent
      ),
  },
];
