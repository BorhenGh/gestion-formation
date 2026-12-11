import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { switchMap } from 'rxjs';
import { Role } from '../models/role';
import { Utilisateur } from '../models/utilisateur';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';
import { UtilisateurService } from '../services/utilisateur.service';
import { NIVEAUX, SPECIALITES, ageFrom, apiError, toDateInput } from '../shared/labels';
import { NotifyService } from '../shared/notify.service';

/** Profil du compte connecté. L'API permet la modification pour les collaborateurs et les responsables. */
@Component({
  selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.scss'],
})
export class ProfilComponent implements OnInit {
  readonly Role = Role;
  readonly niveaux = NIVEAUX;
  readonly specialites = SPECIALITES;
  readonly today = new Date().toISOString().slice(0, 10);
  user: Utilisateur | null = null;
  saving = false;
  error = '';

  form = new FormGroup({
    prenom: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    nom: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    naissance: new FormControl('', { nonNullable: true }),
    telephone: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^\d{8}$/)] }),
    pays: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(60)] }),
    pseudo: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(40)] }),
    diplome: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(120)] }),
    niveau: new FormControl('', { nonNullable: true }),
    grade: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(80)] }),
    specialite: new FormControl('', { nonNullable: true }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.minLength(8)] }),
  });

  constructor(
    private session: SessionService,
    private auth: AuthService,
    private service: UtilisateurService,
    private notify: NotifyService,
  ) {}

  get editable(): boolean { return !!this.user && this.user.role !== Role.Admin; }

  ngOnInit(): void {
    this.fill(this.session.user);
  }

  save(): void {
    this.error = '';
    const u = this.user;
    if (!u || !this.editable) { return; }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    // L'email n'est pas modifiable ici : il sert d'identifiant dans le jeton de la session en cours.
    const changes: Partial<Utilisateur> = {
      prenom: v.prenom.trim(),
      nom: v.nom.trim(),
      email: u.email,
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
    this.saving = true;
    this.service.update(u, changes).pipe(switchMap(() => this.auth.refreshUser())).subscribe({
      next: (fresh) => {
        this.saving = false;
        this.fill(fresh);
        this.notify.success('Votre profil a été mis à jour.');
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.error = apiError(err, 'La mise à jour du profil a échoué.');
      },
    });
  }

  private fill(u: Utilisateur | null): void {
    this.user = u;
    if (!u) { return; }
    this.form.reset({
      prenom: u.prenom ?? '',
      nom: u.nom ?? '',
      naissance: toDateInput(u.naissance),
      telephone: u.telephone ? String(u.telephone) : '',
      pays: u.pays ?? '',
      pseudo: u.pseudo ?? '',
      diplome: u.diplome ?? '',
      niveau: u.niveau ?? '',
      grade: u.grade ?? '',
      specialite: u.specialite ?? '',
      password: '',
    });
    if (!this.editable) { this.form.disable(); }
  }
}
