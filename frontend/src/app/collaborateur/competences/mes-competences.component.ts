import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter, forkJoin, switchMap } from 'rxjs';
import { Competence } from 'src/app/models/competence';
import { CompetenceService } from 'src/app/services/competence.service';
import { SessionService } from 'src/app/services/session.service';
import { ConfirmDialogComponent } from 'src/app/shared/confirm-dialog.component';
import { apiError } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';

/** Compétences du collaborateur connecté : ajout depuis le référentiel et retrait. */
@Component({
  selector: 'app-mes-competences',
  templateUrl: './mes-competences.component.html',
  styleUrls: ['./mes-competences.component.scss'],
})
export class MesCompetencesComponent implements OnInit {
  loading = true;
  error = false;
  busy = false;
  mine: Competence[] = [];
  disponibles: Competence[] = [];
  /** Compétence choisie dans la liste déroulante. */
  selected: number | null = null;

  constructor(
    private service: CompetenceService,
    private session: SessionService,
    private dialog: MatDialog,
    private notify: NotifyService,
  ) {}

  private get userId(): number { return this.session.user?.id_user ?? 0; }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    forkJoin({ all: this.service.getAll(), mine: this.service.getOfCollaborateur(this.userId) }).subscribe({
      next: (r) => {
        const byName = (a: Competence, b: Competence) => (a.nom || '').localeCompare(b.nom || '', 'fr');
        this.mine = [...r.mine].sort(byName);
        const ids = new Set(r.mine.map((c) => c.id));
        this.disponibles = r.all.filter((c) => !ids.has(c.id)).sort(byName);
        this.selected = null;
        this.loading = false;
        this.busy = false;
        this.error = false;
      },
      error: () => {
        this.loading = false;
        this.busy = false;
        this.error = true;
      },
    });
  }

  ajouter(): void {
    if (this.selected == null) { return; }
    this.busy = true;
    this.service.addToCollaborateur(this.userId, this.selected).subscribe({
      next: () => {
        this.notify.success('La compétence a été ajoutée à votre profil.');
        this.load();
      },
      error: (err) => {
        this.busy = false;
        this.notify.error(apiError(err, 'L’ajout a échoué : cette compétence est peut-être déjà dans votre profil.'));
      },
    });
  }

  retirer(c: Competence): void {
    ConfirmDialogComponent.open(this.dialog, {
      title: 'Retirer la compétence',
      message: `Retirer « ${c.nom} » de votre profil ?`,
      confirmLabel: 'Retirer',
      danger: true,
    }).pipe(filter(Boolean), switchMap(() => this.service.removeFromCollaborateur(this.userId, c.id))).subscribe({
      next: () => {
        this.notify.success('La compétence a été retirée de votre profil.');
        this.load();
      },
      error: (err) => this.notify.error(apiError(err, 'Le retrait a échoué.')),
    });
  }
}
