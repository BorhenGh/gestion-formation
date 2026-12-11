import { Component, Inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Formation } from 'src/app/models/Formation';
import { FormationService } from 'src/app/services/formation.service';
import { NIVEAUX, SPECIALITES, apiError, timeToIso, toDateInput, toTimeInput } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';

/** Fenêtre d'ajout ou de modification d'une formation. */
@Component({
  selector: 'app-add-edit-form',
  templateUrl: './add-edit-form.component.html',
  styleUrls: ['./add-edit-form.component.scss'],
})
export class AddEditFormComponent {
  readonly niveaux = NIVEAUX;
  readonly specialites = SPECIALITES;
  readonly editdata: Formation | null;
  readonly editmode: boolean;
  saving = false;
  error = '';

  Reactiveform = new FormGroup({
    titre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(120)] }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(255)] }),
    niveau: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    specialite: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    date_formation: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    heure_formation: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lien: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^(https?:\/\/\S+)?$/i), Validators.maxLength(255)] }),
    cout: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    quota_max: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]),
  });

  constructor(
    private service: FormationService,
    private notify: NotifyService,
    @Inject(MAT_DIALOG_DATA) data: { formation: Formation | null },
    public dialogRef: MatDialogRef<AddEditFormComponent>,
  ) {
    this.editdata = data.formation;
    this.editmode = !!data.formation;
    if (this.editdata) {
      const f = this.editdata;
      this.Reactiveform.setValue({
        titre: f.titre ?? '',
        description: f.description ?? '',
        niveau: f.niveau ?? '',
        specialite: f.specialite ?? '',
        date_formation: toDateInput(f.date_formation),
        heure_formation: toTimeInput(f.heure_formation),
        lien: f.lien ?? '',
        cout: f.cout,
        quota_max: f.quota_max,
      });
      // On ne peut pas descendre la capacité sous le nombre de places déjà attribuées.
      this.Reactiveform.controls.quota_max.addValidators(Validators.min(Math.max(1, f.nbre_places)));
    }
  }

  getReservFormData(): void {
    this.error = '';
    if (this.Reactiveform.invalid) {
      this.Reactiveform.markAllAsTouched();
      return;
    }
    const v = this.Reactiveform.getRawValue();
    const body: Partial<Formation> = {
      titre: v.titre.trim(),
      description: v.description.trim(),
      niveau: v.niveau,
      specialite: v.specialite,
      date_formation: v.date_formation,
      heure_formation: timeToIso(v.heure_formation) ?? undefined,
      lien: v.lien.trim() || null,
      cout: Number(v.cout),
      quota_max: Number(v.quota_max),
      nbre_places: this.editdata ? this.editdata.nbre_places : 0,
    };
    this.saving = true;
    const request = this.editdata ? this.service.update(this.editdata.idformation, body) : this.service.create(body);
    request.subscribe({
      next: () => {
        this.notify.success(this.editmode ? 'La formation a été modifiée.' : 'La formation a été ajoutée.');
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving = false;
        this.error = apiError(err, 'L’enregistrement a échoué. Vérifiez les données saisies.');
      },
    });
  }
}
