import { Component, Inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Competence } from 'src/app/models/competence';
import { CompetenceService } from 'src/app/services/competence.service';
import { apiError } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';

/** Fenêtre d'ajout ou de modification d'une compétence (nom, score, lien). */
@Component({
  selector: 'app-competence-dialog',
  template: `
    <h2 mat-dialog-title>{{ competence ? 'Modifier la compétence' : 'Ajouter une compétence' }}</h2>
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <mat-dialog-content>
        <p class="form-error" *ngIf="error" role="alert">{{ error }}</p>
        <mat-form-field appearance="outline">
          <mat-label>Nom</mat-label>
          <input matInput formControlName="nom" maxlength="120" />
          <mat-error>Le nom est obligatoire.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Score (0 à 100)</mat-label>
          <input matInput type="number" min="0" max="100" step="1" formControlName="score" />
          <mat-hint>Poids de la compétence dans le profil.</mat-hint>
          <mat-error *ngIf="form.controls.score.hasError('required')">Le score est obligatoire.</mat-error>
          <mat-error *ngIf="form.controls.score.hasError('min') || form.controls.score.hasError('max')">Le score doit être compris entre 0 et 100.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Lien vers une ressource (facultatif)</mat-label>
          <input matInput type="url" formControlName="lien" placeholder="https://…" maxlength="255" />
          <mat-error>Le lien doit commencer par http:// ou https://</mat-error>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close(false)">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="saving">{{ competence ? 'Enregistrer' : 'Ajouter' }}</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class CompetenceDialogComponent {
  readonly competence: Competence | null;
  saving = false;
  error = '';

  form = new FormGroup({
    nom: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(120)] }),
    score: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(100)]),
    lien: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^(https?:\/\/\S+)?$/i), Validators.maxLength(255)] }),
  });

  constructor(
    private service: CompetenceService,
    private notify: NotifyService,
    @Inject(MAT_DIALOG_DATA) data: { competence: Competence | null },
    public dialogRef: MatDialogRef<CompetenceDialogComponent>,
  ) {
    this.competence = data.competence;
    if (this.competence) {
      this.form.setValue({ nom: this.competence.nom ?? '', score: this.competence.score, lien: this.competence.lien ?? '' });
    }
  }

  save(): void {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const body = { nom: v.nom.trim(), score: Number(v.score), lien: v.lien.trim() };
    this.saving = true;
    const request = this.competence ? this.service.update(this.competence.id, body) : this.service.create(body);
    request.subscribe({
      next: () => {
        this.notify.success(this.competence ? 'La compétence a été modifiée.' : 'La compétence a été ajoutée.');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving = false;
        this.error = apiError(err, 'L’enregistrement a échoué.');
      },
    });
  }
}
