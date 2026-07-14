import { Injectable, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Booking } from '../models/booking.model';

export interface BookingSubmitResult {
  success: boolean;
  message: string;
  bookingId?: string;
}

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  // Simple signal-based state so any component can react to submit status
  // without subscribing manually (matches the WishlistService pattern used
  // elsewhere in this project).
  readonly isSubmitting = signal(false);
  readonly lastError = signal<string | null>(null);

  constructor(private supabaseService: SupabaseService) {}

  /**
   * Inserts a single booking row into public.bookings.
   * Works for all 3 tabs — pass trip_type: 'drop' | 'round' | 'tour'.
   */
  async createBooking(booking: Booking): Promise<BookingSubmitResult> {
    this.isSubmitting.set(true);
    this.lastError.set(null);

    const {
      data: { user },
    } = await this.supabaseService.supabase.auth.getUser();

    // Never persist blank optional fields as empty strings — Postgres date/time
    // columns reject '' , they need real null.
    const payload: Booking = {
      ...booking,
      email: booking.email?.trim() ? booking.email.trim() : null,
      return_date: booking.return_date?.trim() ? booking.return_date : null,
      return_time: booking.return_time?.trim() ? booking.return_time : null,
      cab_model: booking.cab_model ?? null,
      status: 'pending',
      user_id: user?.id ?? null,
    };

    const { data, error } = await this.supabaseService.supabase
      .from('bookings')
      .insert(payload)
      .select('id')
      .single();

    this.isSubmitting.set(false);

    if (error) {
      this.lastError.set(error.message);
      return {
        success: false,
        message: 'Booking could not be saved. Please try again in a moment.',
      };
    }

    return {
      success: true,
      message: 'Your ride is booked! Our team will call you shortly to confirm.',
      bookingId: data?.id,
    };
  }

  /** Fetch recent bookings — useful for an admin screen (requires authenticated user, per RLS policy). */
  async getRecentBookings(limit = 20) {
    const { data, error } = await this.supabaseService.supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }
}
