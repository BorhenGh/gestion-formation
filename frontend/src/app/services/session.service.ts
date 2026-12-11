import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Utilisateur } from '../models/utilisateur';

const TOKEN = 'access_token';
const REFRESH = 'refresh_token';
const USER = 'current_user';

/** Session du navigateur : jetons JWT et profil de l'utilisateur connecté (localStorage). */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly userSubject = new BehaviorSubject<Utilisateur | null>(this.readUser());
  readonly user$ = this.userSubject.asObservable();

  get user(): Utilisateur | null { return this.userSubject.value; }
  get token(): string | null { return localStorage.getItem(TOKEN); }

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(TOKEN, accessToken);
    localStorage.setItem(REFRESH, refreshToken);
  }

  setUser(user: Utilisateur): void {
    const { password: _password, ...safe } = user;
    localStorage.setItem(USER, JSON.stringify(safe));
    this.userSubject.next(safe as Utilisateur);
  }

  clear(): void {
    [TOKEN, REFRESH, USER, 'user_info'].forEach((k) => localStorage.removeItem(k));
    this.userSubject.next(null);
  }

  private readUser(): Utilisateur | null {
    try {
      const raw = localStorage.getItem(USER);
      return raw ? (JSON.parse(raw) as Utilisateur) : null;
    } catch {
      return null;
    }
  }
}
