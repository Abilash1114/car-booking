import { AfterViewInit, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { BookingService } from '../services/booking.service';
import { Booking, CabModel, TripType } from '../models/booking.model';

declare function slider(): any;
declare function animaction(): any;
declare function slide(): any;
declare function taps(): any;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements AfterViewInit {
  // Which cab card is highlighted (Sedan / SUV / Innova-Xylo)
  readonly selectedCabModel = signal<CabModel>('sedan');

  // Per-tab submit feedback shown right under the BOOK NOW button
  readonly dropResult = signal<{ ok: boolean; message: string } | null>(null);
  readonly roundResult = signal<{ ok: boolean; message: string } | null>(null);
  readonly tourResult = signal<{ ok: boolean; message: string } | null>(null);

  readonly isSubmitting = this.bookingService.isSubmitting;

  dropForm: FormGroup;
  roundForm: FormGroup;
  tourForm: FormGroup;

  constructor(private fb: FormBuilder, private bookingService: BookingService) {
    this.dropForm = this.buildForm(false);
    this.roundForm = this.buildForm(true);
    this.tourForm = this.buildForm(true);
  }

  ngAfterViewInit(): void {
    slider();
    animaction();
    slide();
    taps();
  }

  /** Hero "BOOK NOW" button — smooth-scrolls to the vehicle picker & booking form and gives it a brief highlight pulse. */
  scrollToBooking(): void {
    const target = document.getElementById('car-ra');
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    target.classList.add('focus-pulse');
    setTimeout(() => target.classList.remove('focus-pulse'), 1600);
  }

  selectCabModel(model: CabModel): void {
    this.selectedCabModel.set(model);
  }

  submitDrop(): void {
    this.submit(this.dropForm, 'drop', this.dropResult);
  }

  submitRound(): void {
    this.submit(this.roundForm, 'round', this.roundResult);
  }

  submitTour(): void {
    this.submit(this.tourForm, 'tour', this.tourResult);
  }

  /** Builds the shared field set; `withReturn` adds Return Date/Time (Round & Tour trips). */
  private buildForm(withReturn: boolean): FormGroup {
    const group: Record<string, any> = {
      pickupLocation: ['', [Validators.required, Validators.minLength(3)]],
      dropLocation: ['', [Validators.required, Validators.minLength(3)]],
      passengers: [
        1,
        [Validators.required, Validators.min(1), Validators.max(20)],
      ],
      mobileNo: [
        '',
        [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)],
      ],
      email: ['', [Validators.email]],
      pickupDate: ['', [Validators.required]],
      pickupTime: ['', [Validators.required]],
    };

    if (withReturn) {
      group['returnDate'] = ['', [Validators.required]];
      group['returnTime'] = ['', [Validators.required]];
    }

    return this.fb.group(group);
  }

  private async submit(
    form: FormGroup,
    tripType: TripType,
    resultSignal: ReturnType<typeof signal<{ ok: boolean; message: string } | null>>
  ): Promise<void> {
    resultSignal.set(null);

    if (form.invalid) {
      form.markAllAsTouched();
      resultSignal.set({
        ok: false,
        message: 'Please fill all the required fields correctly.',
      });
      return;
    }

    const v = form.value;

    const booking: Booking = {
      trip_type: tripType,
      cab_model: this.selectedCabModel(),
      pickup_location: v.pickupLocation,
      drop_location: v.dropLocation,
      passengers: Number(v.passengers),
      mobile_no: v.mobileNo,
      email: v.email || null,
      pickup_date: v.pickupDate,
      pickup_time: v.pickupTime,
      return_date: v.returnDate || null,
      return_time: v.returnTime || null,
    };

    const result = await this.bookingService.createBooking(booking);
    resultSignal.set({ ok: result.success, message: result.message });

    if (result.success) {
      form.reset({ passengers: 1 });
    }
  }
}
