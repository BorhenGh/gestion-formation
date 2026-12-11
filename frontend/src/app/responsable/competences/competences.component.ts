import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter, map, switchMap } from 'rxjs';
import { Competence } from 'src/app/models/competence';
import { CompetenceService } from 'src/app/services/competence.service';
import { ConfirmDialogComponent } from 'src/app/shared/confirm-dialog.component';
import { apiError } from 'src/app/shared/labels';
import { ListDialogComponent, ListDialogData } from 'src/app/shared/list-dialog.component';
import { NotifyService } from 'src/app/shared/notify.service';
import { CompetenceDialogComponent } from './competence-dialog.component';

/** Référentiel des compétences géré par le responsable. */
@Component({
  selector: 'app-competences',
  templateUrl: './competences.component.html',
})
export class CompetencesComponent implements OnInit {
  loading = true;
  error = false;
  search = '';
  competences: Competence[] = [];

  constructor(private service: CompetenceService, private dialog: MatDialog, private notify: NotifyService) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): Competence[] {
    const q = this.search.trim().toLowerCase();
    return q ? this.competences.filter((c) => (c.nom || '').toLowerCase().includes(q)) : this.competences;
  }

  load(): void {
    this.service.getAll().subscribe({
      next: (list) => {
        this.competences = [...list].sort((a, b) => (a.nom || '').localeCompare(b.nom || '', 'fr'));
        this.loading = false;
        this.error = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }

  edit(competence: Competence | null): void {
    this.dialog
      .open(CompetenceDialogComponent, { width: '520px', maxWidth: '96vw', autoFocus: false, data: { competence } })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) { this.load(); }
      });
  }

  collaborateurs(competence: Competence): void {
    const data: ListDialogData = {
      title: `Collaborateurs · ${competence.nom}`,
      icon: 'person',
      empty: 'Aucun collaborateur n’a encore déclaré cette compétence.',
      lines$: this.service.getCollaborateurs(competence.id).pipe(
        map((list) => list.map((u) => ({ title: `${u.prenom} ${u.nom}`, subtitle: u.email }))),
      ),
    };
    this.dialog.open(ListDialogComponent, { width: '480px', maxWidth: '96vw', autoFocus: false, data });
  }

  supprimer(competence: Competence): void {
    ConfirmDialogComponent.open(this.dialog, {
      title: 'Supprimer la compétence',
      message: `Voulez-vous supprimer « ${competence.nom} » ? Elle sera retirée des profils des collaborateurs.`,
      confirmLabel: 'Supprimer',
      danger: true,
    }).pipe(filter(Boolean), switchMap(() => this.service.delete(competence.id))).subscribe({
      next: () => {
        this.notify.success('La compétence a été supprimée.');
        this.load();
      },
      error: (err) => this.notify.error(apiError(err, 'La suppression a échoué.')),
    });
  }
}
