import { Component, Inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';
import { RegisterRequest } from 'src/app/models/register-request';
import { Role } from 'src/app/models/role';
import { Utilisateur } from 'src/app/models/utilisateur';
import { AuthService } from 'src/app/services/auth.service';
import { UtilisateurService } from 'src/app/services/utilisateur.service';
import { NIVEAUX, ROLES, SPECIALITES, ageFrom, apiError, toDateInput } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';

/**
 * Création (POST /api/v1/auth/register) ou modification (PUT collaborateur / responsable) d'un compte.
 * À la création, seuls les champs lus par le backend sont demandés ; téléphone, pays et pseudo
 * se complètent ensuite avec « Modifier ».
 */
@Component({
  selector: 'app-utilisateur-dialog',
  templateUrl: './utilisateur-dialog.component.html',
})
export class UtilisateurDialogComponent {
  readonly roles = ROLES;
  readonly niveaux = NIVEAUX;
  readonly specialites = SPECIALITES;
  readonly Role = Role;
  readonly today = new Date().toISOString().slice(0, 10);
  readonly utilisateur: Utilisateur | null;
  saving = false;
  error = '';

  form = new FormGroup({
    role: new FormControl<Role>(Role.Collaborateur, { nonNullable: true, validators: [Validators.required] }),
    prenom: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    nom: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.minLength(8)] }),
    naissance: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    telephone: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^\d{8}$/)] }),
    pays: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(60)] }),
    pseudo: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(40)] }),
    diplome: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(120)] }),
    niveau: new FormControl('', { nonNullable: true }),
    grade: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(80)] }),
    specialite: new FormControl('', { nonNullable: true }),
  });

  constructor(
    private auth: AuthService,
    private service: UtilisateurService,
    private notify: NotifyService,
    @Inject(MAT_DIALOG_DATA) data: { utilisateur: Utilisateur | null },
    public dialogRef: MatDialogRef<UtilisateurDialogComponent>,
  ) {
    this.utilisateur = data.utilisateur;
    const u = this.utilisateur;
    if (u) {
      this.form.patchValue({
        role: u.role,
        prenom: u.prenom ?? '',
        nom: u.nom ?? '',
        email: u.email ?? '',
        naissance: toDateInput(u.naissance),
        telephone: u.telephone ? String(u.telephone) : '',
        pays: u.pays ?? '',
        pseudo: u.pseudo ?? '',
        diplome: u.diplome ?? '',
        niveau: u.niveau ?? '',
        grade: u.grade ?? '',
        specialite: u.specialite ?? '',
      });
      this.form.controls.role.disable();
      // En modification, la date de naissance reste facultative (les responsables n'en ont pas à la création).
      this.form.controls.naissance.clearValidators();
      this.form.controls.naissance.updateValueAndValidity();
    } else {
      this.form.controls.password.addValidators(Validators.required);
    }
  }

  get role(): Role { return this.form.controls.role.value; }

  save(): void {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    const editing = !!this.utilisateur;
    const request: Observable<void> = this.utilisateur ? this.update(this.utilisateur) : this.create();
    request.subscribe({
      next: () => {
        this.notify.success(editing ? 'Le compte a été modifié.' : 'Le compte a été créé.');
        this.dialogRef.close(true);
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        // Email déjà pris : 409 à la création (register), 400 sans corps à la modification.
        this.error = err.status === 409 || (editing && err.status === 400)
          ? 'Un autre compte utilise déjà cet email.'
          : apiError(err, 'L’enregistrement a échoué. Vérifiez les données saisies.');
      },
    });
  }

  private create(): Observable<void> {
    const v = this.form.getRawValue();
    const request: RegisterRequest = {
      firstname: v.prenom.trim(),
      lastname: v.nom.trim(),
      email: v.email.trim(),
      password: v.password,
      role: v.role,
      age: ageFrom(v.naissance) ?? 0,
      naissance: v.naissance || null,
    };
    if (v.role === Role.Collaborateur) {
      request.diplome = v.diplome.trim();
      request.niveau = v.niveau;
    } else if (v.role === Role.Responsable) {
      request.grade = v.grade.trim();
      request.specialite = v.specialite;
    }
    return this.auth.createAccount(request);
  }

  private update(u: Utilisateur): Observable<void> {
    const v = this.form.getRawValue();
    const changes: Partial<Utilisateur> = {
      prenom: v.prenom.trim(),
      nom: v.nom.trim(),
      email: v.email.trim(),
      naissance: v.naissance || null,
      age: ageFrom(v.naissance) ?? u.age ?? 0,
      telephone: v.telephone ? Number(v.telephone) : 0,
      pays: v.pays.trim() || null,
      pseudo: v.pseudo.trim() || null,
    };
    if (v.password) { changes.password = v.password; }
    if (u.role === Role.Responsable) {
      changes.grade = v.grade.trim() || null;
      changes.specialite = v.specialite || null;
    } else {
      changes.diplome = v.diplome.trim() || null;
      changes.niveau = v.niveau || null;
    }
    return this.service.update(u, changes).pipe(map(() => undefined));
  }
}
