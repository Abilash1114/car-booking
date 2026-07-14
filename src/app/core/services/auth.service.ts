import { Injectable, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Session, User } from '@supabase/supabase-js';

export interface AuthResult {
  success: boolean;
  message: string;
}

export interface SignUpDetails {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  readonly isLoading = signal(false);
  readonly currentUser = signal<User | null>(null);
  readonly currentSession = signal<Session | null>(null);

  // Email is briefly cached here so the OTP / reset-password screens know
  // which address they're verifying, without passing it through the URL.
  readonly pendingEmail = signal<string | null>(null);

  constructor(private supabaseService: SupabaseService) {
    this.supabaseService.supabase.auth.getSession().then(({ data }) => {
      this.currentSession.set(data.session);
      this.currentUser.set(data.session?.user ?? null);
    });

    this.supabaseService.supabase.auth.onAuthStateChange((_event, session) => {
      this.currentSession.set(session);
      this.currentUser.set(session?.user ?? null);
    });
  }

  /** Creates the auth user (profiles row is auto-created via DB trigger) and sends a 6-digit OTP to their email. */
  async signUp(details: SignUpDetails): Promise<AuthResult> {
    this.isLoading.set(true);
    const { error } = await this.supabaseService.supabase.auth.signUp({
      email: details.email,
      password: details.password,
      options: {
        data: {
          full_name: details.fullName,
          phone: details.phone,
        },
      },
    });
    this.isLoading.set(false);

    if (error) {
      return { success: false, message: error.message };
    }

    this.pendingEmail.set(details.email);
    return {
      success: true,
      message: 'Account created. Enter the OTP sent to your email to verify.',
    };
  }

  /** Verifies the 6-digit OTP from the sign-up confirmation email. */
  async verifySignUpOtp(email: string, token: string): Promise<AuthResult> {
    this.isLoading.set(true);
    const { error } = await this.supabaseService.supabase.auth.verifyOtp({
      email,
      token,
      type: 'signup',
    });
    this.isLoading.set(false);

    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, message: 'Email verified! You can sign in now.' };
  }

  async resendSignUpOtp(email: string): Promise<AuthResult> {
    const { error } = await this.supabaseService.supabase.auth.resend({
      type: 'signup',
      email,
    });
    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, message: 'A new OTP has been sent to your email.' };
  }

  async signIn(email: string, password: string): Promise<AuthResult> {
    this.isLoading.set(true);
    const { error } = await this.supabaseService.supabase.auth.signInWithPassword({
      email,
      password,
    });
    this.isLoading.set(false);

    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, message: 'Signed in successfully.' };
  }

  async signOut(): Promise<void> {
    await this.supabaseService.supabase.auth.signOut();
  }

  /** Step 1 of "Change Password": sends a 6-digit OTP to the account email. */
  async requestPasswordReset(email: string): Promise<AuthResult> {
    this.isLoading.set(true);
    const { error } = await this.supabaseService.supabase.auth.resetPasswordForEmail(email);
    this.isLoading.set(false);

    if (error) {
      return { success: false, message: error.message };
    }
    this.pendingEmail.set(email);
    return { success: true, message: 'A password reset OTP has been sent to your email.' };
  }

  /** Step 2: verify the OTP from the reset email — this signs the user in for the reset step. */
  async verifyPasswordResetOtp(email: string, token: string): Promise<AuthResult> {
    this.isLoading.set(true);
    const { error } = await this.supabaseService.supabase.auth.verifyOtp({
      email,
      token,
      type: 'recovery',
    });
    this.isLoading.set(false);

    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, message: 'OTP verified. Set your new password.' };
  }

  /** Step 3: set the new password (must be called right after verifyPasswordResetOtp). */
  async updatePassword(newPassword: string): Promise<AuthResult> {
    this.isLoading.set(true);
    const { error } = await this.supabaseService.supabase.auth.updateUser({
      password: newPassword,
    });
    this.isLoading.set(false);

    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, message: 'Password updated successfully.' };
  }
}
