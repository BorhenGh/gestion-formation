import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { Role } from '../models/role';
import { AuthService } from '../services/auth.service';
import { NIVEAUX, apiError } from '../shared/labels';
import { NotifyService } from '../shared/notify.service';

interface DemoAccount { label: string; email: string; }

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  readonly demo = environment.demo;
  readonly demoPassword = 'demo1234';
  readonly demoAccounts: DemoAccount[] = [
    { label: 'Responsable', email: 'responsable@demo.tn' },
    { label: 'Collaborateur', email: 'collaborateur@demo.tn' },
    { label: 'Administrateur', email: 'admin@demo.tn' },
  ];
  readonly niveaux = NIVEAUX;
  readonly today = new Date().toISOString().slice(0, 10);

  mode: 'login' | 'signup' = 'login';
  loading = false;
  error = '';
  info = '';

  loginForm = new FormGroup({
    email: new FormControl(environment.demo ? 'responsable@demo.tn' : '', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl(environment.demo ? 'demo1234' : '', { nonNullable: true, validators: [Validators.required] }),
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

  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute, private notify: NotifyService) {}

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
