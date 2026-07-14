import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './verify-otp.component.html',
  styleUrls: ['./verify-otp.component.css', '../auth-shared.css'],
})
export class VerifyOtpComponent {
  readonly result = signal<{ ok: boolean; message: string } | null>(null);
  readonly isLoading = this.authService.isLoading;
  readonly email = signal(this.authService.pendingEmail() ?? '');

  form = this.fb.group({
    otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    if (!this.email()) {
      // No pending signup in this session — send them back to sign up.
      this.router.navigateByUrl('/signup');
    }
  }

  async submit(): Promise<void> {
    this.result.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const res = await this.authService.verifySignUpOtp(this.email(), this.form.value.otp!);
    this.result.set({ ok: res.success, message: res.message });

    if (res.success) {
      setTimeout(() => this.router.navigateByUrl('/'), 1200);
    }
  }

  async resend(): Promise<void> {
    this.result.set(null);
    const res = await this.authService.resendSignUpOtp(this.email());
    this.result.set({ ok: res.success, message: res.message });
  }
}
