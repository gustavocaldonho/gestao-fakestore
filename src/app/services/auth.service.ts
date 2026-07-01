import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AuthSession } from '../models/store.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly isAuthenticated = signal(false);
  readonly currentUser = signal('Visitante');

  constructor() {
    this.restoreSession();
  }

  login(email: string, password: string): Observable<AuthSession> {
    const session: AuthSession = {
      token: `fake-jwt-${btoa(`${email}:${password}`)}`,
      user: email || 'administrador'
    };

    this.persistSession(session);
    return of(session);
  }

  logout(): void {
    localStorage.removeItem('fake-store-token');
    localStorage.removeItem('fake-store-user');
    this.isAuthenticated.set(false);
    this.currentUser.set('Visitante');
  }

  getToken(): string | null {
    return localStorage.getItem('fake-store-token');
  }

  private persistSession(session: AuthSession): void {
    localStorage.setItem('fake-store-token', session.token);
    localStorage.setItem('fake-store-user', session.user);
    this.isAuthenticated.set(true);
    this.currentUser.set(session.user);
  }

  private restoreSession(): void {
    const token = localStorage.getItem('fake-store-token');
    const user = localStorage.getItem('fake-store-user');

    if (token) {
      this.isAuthenticated.set(true);
      this.currentUser.set(user ?? 'administrador');
    }
  }
}
