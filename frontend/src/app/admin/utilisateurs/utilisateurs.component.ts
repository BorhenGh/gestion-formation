import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter, switchMap } from 'rxjs';
import { Role } from 'src/app/models/role';
import { Utilisateur } from 'src/app/models/utilisateur';
import { SessionService } from 'src/app/services/session.service';
import { UtilisateurService } from 'src/app/services/utilisateur.service';
import { ConfirmDialogComponent } from 'src/app/shared/confirm-dialog.component';
import { ROLES, apiError } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';
import { UtilisateurDialogComponent } from './utilisateur-dialog.component';

/** Gestion des comptes par l'administrateur : création, modification, suppression. */
@Component({
  selector: 'app-utilisateurs',
  templateUrl: './utilisateurs.component.html',
})
export class UtilisateursComponent implements OnInit {
  readonly roles = [{ value: '', label: 'Tous les rôles' }, ...ROLES];
  readonly Role = Role;
  loading = true;
  error = false;
  search = '';
  role = '';
  utilisateurs: Utilisateur[] = [];

  constructor(
    private service: UtilisateurService,
    public session: SessionService,
    private dialog: MatDialog,
    private notify: NotifyService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): Utilisateur[] {
    const q = this.search.trim().toLowerCase();
    return this.utilisateurs.filter((u) =>
      (!this.role || u.role === this.role) &&
      (!q || [u.nom, u.prenom, u.email].some((v) => (v || '').toLowerCase().includes(q))));
  }

  load(): void {
    this.service.getAll().subscribe({
      next: (list) => {
        this.utilisateurs = [...list].sort((a, b) => (a.nom || '').localeCompare(b.nom || '', 'fr'));
        this.loading = false;
        this.error = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }

  edit(utilisateur: Utilisateur | null): void {
    this.dialog
      .open(UtilisateurDialogComponent, { width: '720px', maxWidth: '96vw', autoFocus: false, data: { utilisateur } })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) { this.load(); }
      });
  }

  supprimer(u: Utilisateur): void {
    ConfirmDialogComponent.open(this.dialog, {
      title: 'Supprimer le compte',
      message: `Voulez-vous supprimer le compte de ${u.prenom} ${u.nom} ? Ses demandes de formation seront supprimées aussi.`,
      confirmLabel: 'Supprimer',
      danger: true,
    }).pipe(filter(Boolean), switchMap(() => this.service.delete(u.id_user))).subscribe({
      next: () => {
        this.notify.success('Le compte a été supprimé.');
        this.load();
      },
      error: (err) => this.notify.error(apiError(err, 'La suppression a échoué.')),
    });
  }
}
