import { Component, Inject, OnInit, Optional } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { demoAccounts, demoPassword, environment } from 'src/environments/environment';
import { DEMO_RESET } from '../demo/demo-reset';
import { Role } from '../models/role';
import { AuthService } from '../services/auth.service';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { NIVEAUX, apiError } from '../shared/labels';
import { NotifyService } from '../shared/notify.service';

interface DemoAccount { label: string; email: string; }
/** Compte pré-rempli dans le build « demo » ; vide dans les autres builds. */
const FIRST_DEMO_EMAIL = demoAccounts[0]?.email ?? '';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  readonly demo = environment.demo;
  // Les comptes de démonstration viennent de environment.demo.ts : les autres builds n'en contiennent aucun.
  readonly demoPassword = demoPassword;
  readonly demoAccounts: DemoAccount[] = demoAccounts;
  readonly niveaux = NIVEAUX;
  readonly today = new Date().toISOString().slice(0, 10);

  mode: 'login' | 'signup' = 'login';
  loading = false;
  error = '';
  info = '';

  loginForm = new FormGroup({
    email: new FormControl(FIRST_DEMO_EMAIL, { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl(demoPassword, { nonNullable: true, validators: [Validators.required] }),
  });

  signupForm = new FormGroup({
    firstname: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    lastname: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
    naissance: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    diplome: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(120)] }),
    niveau: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notify: NotifyService,
    private dialog: MatDialog,
    @Optional() @Inject(DEMO_RESET) private demoReset: (() => void) | null,
  ) {}

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('expire')) {
      this.info = 'Votre session a expiré. Veuillez vous reconnecter.';
    }
  }

  switchMode(mode: 'login' | 'signup'): void {
    this.mode = mode;
    this.error = '';
    this.info = '';
  }

  useDemoAccount(account: DemoAccount): void {
    this.loginForm.setValue({ email: account.email, password: this.demoPassword });
    this.error = '';
  }

  /** Build « demo » : remet les données fictives de départ (comptes, formations, demandes, compétences, plans). */
  resetDemo(): void {
    const reset = this.demoReset;
    if (!reset) { return; }
    ConfirmDialogComponent.open(this.dialog, {
      title: 'Réinitialiser la démo',
      message: 'Les données de départ seront rétablies. Les comptes créés et les modifications faites sur ce navigateur seront effacés.',
      confirmLabel: 'Réinitialiser',
    }).subscribe((confirmed) => {
      if (!confirmed) { return; }
      reset();
      this.loginForm.setValue({ email: FIRST_DEMO_EMAIL, password: this.demoPassword });
      this.error = '';
      this.info = '';
      this.notify.success('Les données de démonstration ont été réinitialisées.');
    });
  }

  login(): void {
    this.error = '';
    this.info = '';
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.auth.login(this.loginForm.getRawValue()).subscribe({
      next: (user) => {
        this.loading = false;
        this.router.navigateByUrl(this.auth.homeUrl(user.role));
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.error = this.loginError(err);
      },
    });
  }

  signUp(): void {
    this.error = '';
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.auth.signUp({ ...this.signupForm.getRawValue(), role: Role.Collaborateur }).subscribe({
      next: (user) => {
        this.loading = false;
        this.notify.success('Votre compte est créé. Bienvenue !');
        this.router.navigateByUrl(this.auth.homeUrl(user.role));
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.error = err.status === 409
          ? 'Un compte existe déjà avec cet email.'
          : apiError(err, 'L’inscription a échoué. Vérifiez les informations saisies ou réessayez plus tard.');
      },
    });
  }

  /** Le backend répond 401 quand l'email ou le mot de passe est faux (403 avant la correction du contrôleur). */
  private loginError(err: HttpErrorResponse): string {
    if (err.status === 401 || err.status === 403) { return 'Email ou mot de passe incorrect.'; }
    if (err.status === 404) { return 'Connexion réussie, mais le profil de ce compte est introuvable.'; }
    return apiError(err, 'La connexion a échoué. Veuillez réessayer.');
  }
}
