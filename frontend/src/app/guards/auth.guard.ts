import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, Router, UrlTree } from '@angular/router';
import { Role } from '../models/role';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';

/**
 * Protège les pages : il faut être connecté et, si la route déclare data.roles, avoir l'un de ces rôles.
 * Un utilisateur connecté qui vise la page d'un autre rôle est renvoyé vers son propre accueil.
 */
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild {
  constructor(private auth: AuthService, private session: SessionService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    if (!this.auth.isLoggedIn()) {
      const expired = this.auth.hasExpiredSession();
      this.session.clear();
      return this.router.createUrlTree(['/login'], expired ? { queryParams: { expire: 1 } } : {});
    }
    const roles = route.data['roles'] as Role[] | undefined;
    const role = this.auth.user?.role;
    if (roles && (!role || !roles.includes(role))) {
      return this.router.parseUrl(this.auth.homeUrl());
    }
    return true;
  }

  canActivateChild(route: ActivatedRouteSnapshot): boolean | UrlTree {
    return this.canActivate(route);
  }
}

/** Page de connexion : un utilisateur déjà connecté est renvoyé vers son accueil. */
@Injectable({ providedIn: 'root' })
export class GuestGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    return this.auth.isLoggedIn() ? this.router.parseUrl(this.auth.homeUrl()) : true;
  }
}
