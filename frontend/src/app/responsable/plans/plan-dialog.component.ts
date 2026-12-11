import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { PlanService } from 'src/app/services/plan.service';
import { apiError } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';

/** Génération du plan global : seul le titre est saisi, le backend calcule les totaux. */
@Component({
  selector: 'app-plan-dialog',
  template: `
    <h2 mat-dialog-title>Générer le plan global</h2>
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <mat-dialog-content>
        <p class="form-hint">Le plan reprend toutes les formations du catalogue et calcule le budget à partir des participants inscrits.</p>
        <p class="form-error" *ngIf="error" role="alert">{{ error }}</p>
        <mat-form-field appearance="outline">
          <mat-label>Titre du plan</mat-label>
          <input matInput formControlName="titre" placeholder="Ex. : Plan de formation 2027" maxlength="120" />
          <mat-error *ngIf="form.controls.titre.hasError('required')">Le titre est obligatoire.</mat-error>
          <mat-error *ngIf="form.controls.titre.hasError('maxlength')">120 caractères au maximum.</mat-error>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close(false)">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="saving">Générer</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class PlanDialogComponent {
  saving = false;
  error = '';

  form = new FormGroup({
    titre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(120)] }),
  });

  constructor(private service: PlanService, private notify: NotifyService, public dialogRef: MatDialogRef<PlanDialogComponent>) {}

  save(): void {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.service.genererGlobal(this.form.controls.titre.value.trim()).subscribe({
      next: (plan) => {
        // Sans formation au catalogue, le backend renvoie un plan vide non enregistré (id nul).
        if (!plan || plan.id == null) {
          this.saving = false;
          this.error = 'Aucune formation au catalogue : le plan n’a pas été généré.';
          return;
        }
        this.notify.success('Le plan de formation a été généré.');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving = false;
        this.error = apiError(err, 'La génération du plan a échoué.');
      },
    });
  }
}
