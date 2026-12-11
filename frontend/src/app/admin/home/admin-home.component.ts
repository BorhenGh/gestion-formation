import { Component, OnInit } from '@angular/core';
import { Role } from 'src/app/models/role';
import { Utilisateur } from 'src/app/models/utilisateur';
import { SessionService } from 'src/app/services/session.service';
import { UtilisateurService } from 'src/app/services/utilisateur.service';

/** Tableau de bord de l'administrateur : comptes par rôle et derniers comptes créés. */
@Component({
  selector: 'app-admin-home',
  templateUrl: './admin-home.component.html',
})
export class AdminHomeComponent implements OnInit {
  loading = true;
  error = false;
  stats = { total: 0, admins: 0, responsables: 0, collaborateurs: 0 };
  derniers: Utilisateur[] = [];

  constructor(public session: SessionService, private service: UtilisateurService) {}

  ngOnInit(): void {
    this.service.getAll().subscribe({
      next: (users) => {
        this.stats = {
          total: users.length,
          admins: users.filter((u) => u.role === Role.Admin).length,
          responsables: users.filter((u) => u.role === Role.Responsable).length,
          collaborateurs: users.filter((u) => u.role === Role.Collaborateur).length,
        };
        this.derniers = [...users].sort((a, b) => b.id_user - a.id_user).slice(0, 5);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }
}
