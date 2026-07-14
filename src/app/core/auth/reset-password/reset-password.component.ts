import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css', '../auth-shared.css'],
})
export class ResetPasswordComponent {
  readonly result = signal<{ ok: boolean; message: string } | null>(null);
  readonly isLoading = this.authService.isLoading;
  readonly email = signal(this.authService.pendingEmail() ?? '');
  // Step 1: verify OTP. Step 2: set new password.
  readonly otpVerified = signal(false);

  otpForm = this.fb.group({
    otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  passwordForm = this.fb.group({
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    if (!this.email()) {
      this.router.navigateByUrl('/forgot-password');
    }
  }

  async verifyOtp(): Promise<void> {
    this.result.set(null);
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      return;
    }

    const res = await this.authService.verifyPasswordResetOtp(this.email(), this.otpForm.value.otp!);
    this.result.set({ ok: res.success, message: res.message });

    if (res.success) {
      this.otpVerified.set(true);
    }
  }

  async setNewPassword(): Promise<void> {
    this.result.set(null);
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const v = this.passwordForm.value;
    if (v.newPassword !== v.confirmPassword) {
      this.result.set({ ok: false, message: 'Passwords do not match.' });
      return;
    }

    const res = await this.authService.updatePassword(v.newPassword!);
    this.result.set({ ok: res.success, message: res.message });

    if (res.success) {
      setTimeout(() => this.router.navigateByUrl('/'), 1200);
    }
  }
}
