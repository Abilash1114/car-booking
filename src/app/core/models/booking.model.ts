/**
 * Matches the `public.bookings` table in Supabase.
 * trip_type drives which of the 3 tabs (Drop / Round / Tour) the row came from.
 */
export type TripType = 'drop' | 'round' | 'tour';
export type CabModel = 'sedan' | 'suv' | 'innova';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface Booking {
  id?: string;
  trip_type: TripType;
  cab_model?: CabModel | null;
  pickup_location: string;
  drop_location: string;
  passengers: number;
  mobile_no: string;
  email?: string | null;
  pickup_date: string; // yyyy-MM-dd
  pickup_time: string; // HH:mm
  return_date?: string | null;
  return_time?: string | null;
  status?: BookingStatus;
  user_id?: string | null;
  created_at?: string;
}

/** Shape of the Reactive Form for Drop Trip (also reused as the base for Round/Tour) */
export interface BookingFormValue {
  pickupLocation: string;
  dropLocation: string;
  passengers: number | null;
  mobileNo: string;
  email: string;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  returnTime?: string;
}
