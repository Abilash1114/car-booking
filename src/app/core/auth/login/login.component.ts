import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css', '../auth-shared.css'],
})
export class LoginComponent {
  readonly result = signal<{ ok: boolean; message: string } | null>(null);
  readonly isLoading = this.authService.isLoading;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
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

    const { email, password } = this.form.value;
    const res = await this.authService.signIn(email!, password!);
    this.result.set({ ok: res.success, message: res.message });

    if (res.success) {
      this.router.navigateByUrl('/');
    }
  }
}
