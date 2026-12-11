import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Role } from '../models/role';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';

interface MenuItem { path: string; label: string; icon: string; }

/** Menus par rôle : chaque rôle ne voit que ses pages (les routes sont aussi protégées par AuthGuard). */
const MENUS: Record<Role, MenuItem[]> = {
  [Role.Responsable]: [
    { path: '/responsable/home', label: 'Tableau de bord', icon: 'dashboard' },
    { path: '/responsable/formation', label: 'Formations', icon: 'school' },
    { path: '/responsable/demandes', label: 'Demandes', icon: 'assignment' },
    { path: '/responsable/competences', label: 'Compétences', icon: 'star' },
    { path: '/responsable/plans', label: 'Plans de formation', icon: 'assessment' },
    { path: '/responsable/collaborateurs', label: 'Collaborateurs', icon: 'group' },
  ],
  [Role.Collaborateur]: [
    { path: '/collaborateur/home', label: 'Tableau de bord', icon: 'dashboard' },
    { path: '/collaborateur/formations', label: 'Catalogue des formations', icon: 'school' },
    { path: '/collaborateur/demandes', label: 'Mes demandes', icon: 'assignment' },
    { path: '/collaborateur/competences', label: 'Mes compétences', icon: 'star' },
  ],
  [Role.Admin]: [
    { path: '/admin/home', label: 'Tableau de bord', icon: 'dashboard' },
    { path: '/admin/utilisateurs', label: 'Utilisateurs', icon: 'group' },
  ],
};

@Component({
  selector: 'app-sidenav',
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.scss'],
})
export class SidenavComponent {
  /** Émis à chaque clic sur un lien (le menu mobile se referme). */
  @Output() navigate = new EventEmitter<void>();

  constructor(public session: SessionService, private auth: AuthService, private router: Router) {}

  menuFor(role: Role | undefined): MenuItem[] {
    return role ? MENUS[role] ?? [] : [];
  }

  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
