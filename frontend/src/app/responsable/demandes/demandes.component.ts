import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter, switchMap } from 'rxjs';
import { DemandeFormation, EtatDemande } from 'src/app/models/demande-formation';
import { DemandeService } from 'src/app/services/demande.service';
import { ConfirmDialogComponent } from 'src/app/shared/confirm-dialog.component';
import { apiError } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';

type Filtre = EtatDemande | 'Toutes';

/** Demandes de formation de tous les collaborateurs : le responsable valide, annule ou supprime. */
@Component({
  selector: 'app-demandes',
  templateUrl: './demandes.component.html',
})
export class DemandesComponent implements OnInit {
  readonly filtres: { value: Filtre; label: string }[] = [
    { value: 'En_cours', label: 'En attente' },
    { value: 'Valider', label: 'Validées' },
    { value: 'Annuler', label: 'Annulées' },
    { value: 'Toutes', label: 'Toutes' },
  ];
  filtre: Filtre = 'En_cours';
  loading = true;
  error = false;
  demandes: DemandeFormation[] = [];
  /** Demande en cours de traitement (boutons désactivés pendant l'appel). */
  busyId: number | null = null;

  constructor(private service: DemandeService, private dialog: MatDialog, private notify: NotifyService) {}

  ngOnInit(): void {
    this.load();
  }

  setFiltre(filtre: Filtre): void {
    this.filtre = filtre;
    this.load();
  }

  load(): void {
    this.loading = true;
    this.service.getAll(this.filtre === 'Toutes' ? undefined : this.filtre).subscribe({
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

  placesRestantes(d: DemandeFormation): number {
    return Math.max(0, d.formation.quota_max - d.formation.nbre_places);
  }

  valider(d: DemandeFormation): void {
    this.busyId = d.iddemande;
    this.service.valider(d.iddemande).subscribe({
      next: () => {
        this.notify.success(`Demande de ${d.collaborateur.prenom} ${d.collaborateur.nom} validée.`);
        this.done();
      },
      error: (err) => {
        this.busyId = null;
        this.notify.error(apiError(err, 'La validation a échoué : la formation est peut-être complète.'));
      },
    });
  }

  annuler(d: DemandeFormation): void {
    ConfirmDialogComponent.open(this.dialog, {
      title: 'Annuler la demande',
      message: `Annuler la demande de ${d.collaborateur.prenom} ${d.collaborateur.nom} pour « ${d.formation.titre} » ?`,
      confirmLabel: 'Annuler la demande',
      cancelLabel: 'Retour',
      danger: true,
    }).pipe(filter(Boolean), switchMap(() => { this.busyId = d.iddemande; return this.service.annuler(d.iddemande); })).subscribe({
      next: () => {
        this.notify.success('La demande a été annulée.');
        this.done();
      },
      error: (err) => {
        this.busyId = null;
        this.notify.error(apiError(err, 'L’annulation a échoué.'));
      },
    });
  }

  supprimer(d: DemandeFormation): void {
    ConfirmDialogComponent.open(this.dialog, {
      title: 'Supprimer la demande',
      message: 'Supprimer définitivement cette demande annulée ? Le collaborateur pourra de nouveau demander cette formation.',
      confirmLabel: 'Supprimer',
      danger: true,
    }).pipe(filter(Boolean), switchMap(() => { this.busyId = d.iddemande; return this.service.delete(d.iddemande); })).subscribe({
      next: () => {
        this.notify.success('La demande a été supprimée.');
        this.done();
      },
      error: (err) => {
        this.busyId = null;
        this.notify.error(apiError(err, 'La suppression a échoué.'));
      },
    });
  }

  private done(): void {
    this.busyId = null;
    this.load();
  }
}
