import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { User } from '../Constant/constant';

export interface LoginResponse {
  message: string;
  user: User;
}

/**
 * Handles authentication against the login API.
 *
 * The credentials are sent to `POST /api/login` and validated by the server;
 * the returned user (including their role) is stored in the browser so the
 * route guards can enforce role-based access.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'authUser';

  constructor(private http: HttpClient) {}

  /** The currently signed-in user, or null when nobody is authenticated. */
  get currentUser(): User | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const raw = this.readStoredUser();

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  /**
   * Validates the credentials against the API.
   *
   * @param remember - when true the session survives a browser restart
   *                   (localStorage), otherwise it lives in sessionStorage.
   * @returns the authenticated user (with role) on success; throws an
   *          HttpErrorResponse (401 on invalid credentials) on failure.
   */
  login(email: string, password: string, remember = false): Observable<User> {
    return this.http.post<LoginResponse>('/api/login', { email, password }).pipe(
      tap((response) => this.storeUser(response.user, remember)),
      map((response) => response.user),
    );
  }

  /** Clears the stored session and signs the user out. */
  logout(): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.sessionStorage.removeItem(this.storageKey);
      window.localStorage.removeItem(this.storageKey);
    } catch {
      // Storage unavailable (e.g. some test/SSR environments) — nothing to clear.
    }
  }

  private readStoredUser(): string | null {
    try {
      return (
        window.sessionStorage.getItem(this.storageKey) ??
        window.localStorage.getItem(this.storageKey)
      );
    } catch {
      // Storage unavailable — treat as signed out.
      return null;
    }
  }

  private storeUser(user: User, remember: boolean): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.sessionStorage.removeItem(this.storageKey);
      window.localStorage.removeItem(this.storageKey);

      const storage = remember ? window.localStorage : window.sessionStorage;
      storage.setItem(this.storageKey, JSON.stringify(user));
    } catch {
      // Storage unavailable — session simply won't persist across reloads.
    }
  }
}

