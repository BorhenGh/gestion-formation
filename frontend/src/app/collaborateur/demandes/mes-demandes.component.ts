import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter, switchMap } from 'rxjs';
import { DemandeFormation, EtatDemande } from 'src/app/models/demande-formation';
import { DemandeService } from 'src/app/services/demande.service';
import { SessionService } from 'src/app/services/session.service';
import { ConfirmDialogComponent } from 'src/app/shared/confirm-dialog.component';
import { apiError } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';

type Filtre = EtatDemande | 'Toutes';

/** Demandes du collaborateur connecté : suivi de l'état et annulation. */
@Component({
  selector: 'app-mes-demandes',
  templateUrl: './mes-demandes.component.html',
})
export class MesDemandesComponent implements OnInit {
  readonly filtres: { value: Filtre; label: string }[] = [
    { value: 'Toutes', label: 'Toutes' },
    { value: 'En_cours', label: 'En attente' },
    { value: 'Valider', label: 'Validées' },
    { value: 'Annuler', label: 'Annulées' },
  ];
  filtre: Filtre = 'Toutes';
  loading = true;
  error = false;
  demandes: DemandeFormation[] = [];
  busyId: number | null = null;

  constructor(
    private service: DemandeService,
    private session: SessionService,
    private dialog: MatDialog,
    private notify: NotifyService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): DemandeFormation[] {
    return this.filtre === 'Toutes' ? this.demandes : this.demandes.filter((d) => d.etat === this.filtre);
  }

  load(): void {
    this.service.getByCollaborateur(this.session.user?.id_user ?? 0).subscribe({
      next: (list) => {
        this.demandes = [...list].sort((a, b) => String(b.heureFormation).localeCompare(String(a.heureFormation)));
        this.loading = false;
        this.error = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }

  annuler(d: DemandeFormation): void {
    ConfirmDialogComponent.open(this.dialog, {
      title: 'Annuler ma demande',
      message: `Voulez-vous annuler votre demande pour « ${d.formation.titre} » ?`
        + (d.etat === 'Valider' ? ' Votre place sera libérée.' : ''),
      confirmLabel: 'Annuler ma demande',
      cancelLabel: 'Retour',
      danger: true,
    }).pipe(filter(Boolean), switchMap(() => { this.busyId = d.iddemande; return this.service.annuler(d.iddemande); })).subscribe({
      next: () => {
        this.busyId = null;
        this.notify.success('Votre demande a été annulée.');
        this.load();
      },
      error: (err) => {
        this.busyId = null;
        this.notify.error(apiError(err, 'L’annulation a échoué.'));
      },
    });
  }
}
