import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css', '../auth-shared.css'],
})
export class SignupComponent {
  readonly result = signal<{ ok: boolean; message: string } | null>(null);
  readonly isLoading = this.authService.isLoading;

  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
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

    const v = this.form.value;
    if (v.password !== v.confirmPassword) {
      this.result.set({ ok: false, message: 'Passwords do not match.' });
      return;
    }

    const res = await this.authService.signUp({
      fullName: v.fullName!,
      email: v.email!,
      phone: v.phone!,
      password: v.password!,
    });

    this.result.set({ ok: res.success, message: res.message });

    if (res.success) {
      this.router.navigateByUrl('/verify-otp');
    }
  }
}
