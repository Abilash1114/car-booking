import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

/**
 * Thin wrapper around the Supabase JS client.
 * Keep this as the ONLY place that calls createClient() so the whole
 * app shares a single client instance (auth session, realtime socket, etc.)
 */
@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private readonly client: SupabaseClient;

  constructor() {
    this.client = createClient(environment.supabaseUrl, environment.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }

  get supabase(): SupabaseClient {
    return this.client;
  }
}
