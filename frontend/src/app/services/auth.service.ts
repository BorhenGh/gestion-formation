import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Observable, catchError, finalize, map, of, switchMap, tap } from 'rxjs';
import { AuthResponse, LoginRequest } from '../models/login-request';
import { RegisterRequest } from '../models/register-request';
import { Role } from '../models/role';
import { Utilisateur } from '../models/utilisateur';
import { API_URL, AUTH_URL } from './api';
import { SessionService } from './session.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient, private jwtHelper: JwtHelperService, private session: SessionService) {}

  get user(): Utilisateur | null { return this.session.user; }

  /** Connecté = un jeton non expiré et un profil chargé. */
  isLoggedIn(): boolean {
    const token = this.session.token;
    if (!token || !this.session.user) { return false; }
    try {
      return !this.jwtHelper.isTokenExpired(token);
    } catch {
      return false;
    }
  }

  /** Vrai si une session existait mais que son jeton a expiré. */
  hasExpiredSession(): boolean {
    return !!this.session.token && !this.isLoggedIn();
  }

  /** POST /authenticate, puis chargement du profil (le JWT du backend ne contient que l'email). */
  login(request: LoginRequest): Observable<Utilisateur> {
    return this.http.post<AuthResponse>(`${AUTH_URL}/authenticate`, request).pipe(switchMap((res) => this.openSession(res)));
  }

  /** Inscription d'un collaborateur depuis la page de connexion : le compte est connecté aussitôt. */
  signUp(request: RegisterRequest): Observable<Utilisateur> {
    return this.http.post<AuthResponse>(`${AUTH_URL}/register`, request).pipe(switchMap((res) => this.openSession(res)));
  }

  /** Création d'un compte par l'administrateur : les jetons renvoyés pour le nouveau compte sont ignorés. */
  createAccount(request: RegisterRequest): Observable<void> {
    return this.http.post<AuthResponse>(`${AUTH_URL}/register`, request).pipe(map(() => undefined));
  }

  /** Révoque le jeton côté serveur (LogoutService) puis vide la session locale, même si l'appel échoue. */
  logout(): Observable<void> {
    return this.http.post(`${AUTH_URL}/logout`, {}, { responseType: 'text' }).pipe(
      map(() => undefined),
      catchError(() => of(undefined)),
      finalize(() => this.session.clear()),
    );
  }

  /** Recharge le profil connecté (après une modification du profil). */
  refreshUser(): Observable<Utilisateur> {
    const email = this.session.user?.email ?? '';
    return this.loadUser(email);
  }

  homeUrl(role: Role | undefined = this.session.user?.role): string {
    switch (role) {
      case Role.Admin: return '/admin/home';
      case Role.Responsable: return '/responsable/home';
      case Role.Collaborateur: return '/collaborateur/home';
      default: return '/login';
    }
  }

  private openSession(res: AuthResponse): Observable<Utilisateur> {
    this.session.setTokens(res.access_token, res.refresh_token);
    const email: string = this.jwtHelper.decodeToken<{ sub: string }>(res.access_token)?.sub ?? '';
    return this.loadUser(email).pipe(
      catchError((err) => {
        this.session.clear();
        throw err;
      }),
    );
  }

  private loadUser(email: string): Observable<Utilisateur> {
    return this.http
      .get<Utilisateur>(`${API_URL}/user/email/${encodeURIComponent(email)}`)
      .pipe(tap((user) => this.session.setUser(user)));
  }
}
