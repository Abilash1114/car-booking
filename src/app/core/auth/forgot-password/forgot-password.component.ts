import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css', '../auth-shared.css'],
})
export class ForgotPasswordComponent {
  readonly result = signal<{ ok: boolean; message: string } | null>(null);
  readonly isLoading = this.authService.isLoading;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  async submit(): Promise<void> {
    this.result.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const res = await this.authService.requestPasswordReset(this.form.value.email!);
    this.result.set({ ok: res.success, message: res.message });

    if (res.success) {
      setTimeout(() => this.router.navigateByUrl('/reset-password'), 1000);
    }
  }
}
