import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter, switchMap } from 'rxjs';
import { AddEditFormComponent } from 'src/app/add-edit-form/add-edit-form.component';
import { Formation } from 'src/app/models/Formation';
import { FormationService } from 'src/app/services/formation.service';
import { ConfirmDialogComponent } from 'src/app/shared/confirm-dialog.component';
import { apiError, labelOf } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';

/** Catalogue des formations côté responsable : liste, ajout, modification, suppression. */
@Component({
  selector: 'app-formation',
  templateUrl: './formation.component.html',
  styleUrls: ['./formation.component.scss'],
})
export class FormationComponent implements OnInit {
  loading = true;
  error = false;
  search = '';
  ListFormations: Formation[] = [];

  constructor(private dialog: MatDialog, private service: FormationService, private notify: NotifyService) {}

  ngOnInit(): void {
    this.GetAllFormations();
  }

  get filtered(): Formation[] {
    const q = this.search.trim().toLowerCase();
    if (!q) { return this.ListFormations; }
    return this.ListFormations.filter((f) =>
      [f.titre, f.description, labelOf('specialite', f.specialite), labelOf('niveau', f.niveau)].some((v) => (v || '').toLowerCase().includes(q)));
  }

  add(): void {
    this.OpenDialog(null);
  }

  update(formation: Formation): void {
    this.OpenDialog(formation);
  }

  supprimer(formation: Formation): void {
    ConfirmDialogComponent.open(this.dialog, {
      title: 'Supprimer la formation',
      message: `Voulez-vous supprimer « ${formation.titre} » ? Les demandes liées à cette formation seront supprimées aussi.`,
      confirmLabel: 'Supprimer',
      danger: true,
    }).pipe(filter(Boolean), switchMap(() => this.service.delete(formation.idformation))).subscribe({
      next: () => {
        this.notify.success('La formation a été supprimée.');
        this.GetAllFormations();
      },
      error: (err) => this.notify.error(apiError(err, 'La suppression a échoué.')),
    });
  }

  OpenDialog(formation: Formation | null): void {
    this.dialog
      .open(AddEditFormComponent, { width: '720px', maxWidth: '96vw', autoFocus: false, data: { formation } })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) { this.GetAllFormations(); }
      });
  }

  GetAllFormations(): void {
    this.service.getAll().subscribe({
      next: (reps) => {
        this.ListFormations = reps;
        this.loading = false;
        this.error = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }
}
