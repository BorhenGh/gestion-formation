import { LOCALE_ID, NgModule } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { JwtModule } from '@auth0/angular-jwt';

// Angular Material
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule, MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { environment } from 'src/environments/environment';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DemoBackendInterceptor, resetDemoData } from './demo/demo-backend.interceptor';
import { DEMO_RESET } from './demo/demo-reset';
import { TokenInterceptorService } from './services/token-interceptor.service';

// Mise en page
import { LayoutComponent } from './layout/layout.component';
import { SidenavComponent } from './sidenav/sidenav.component';
import { HeaderComponent } from './header/header.component';

// Pages
import { LoginComponent } from './login/login.component';
import { ProfilComponent } from './profil/profil.component';
import { HomeComponent } from './responsable/home/home.component';
import { FormationComponent } from './responsable/formation/formation.component';
import { AddEditFormComponent } from './add-edit-form/add-edit-form.component';
import { DemandesComponent } from './responsable/demandes/demandes.component';
import { CompetencesComponent } from './responsable/competences/competences.component';
import { CompetenceDialogComponent } from './responsable/competences/competence-dialog.component';
import { PlansComponent } from './responsable/plans/plans.component';
import { PlanDialogComponent } from './responsable/plans/plan-dialog.component';
import { CollaborateursComponent } from './responsable/collaborateurs/collaborateurs.component';
import { CollaborateurHomeComponent } from './collaborateur/home/collaborateur-home.component';
import { CatalogueComponent } from './collaborateur/formations/catalogue.component';
import { MesDemandesComponent } from './collaborateur/demandes/mes-demandes.component';
import { MesCompetencesComponent } from './collaborateur/competences/mes-competences.component';
import { AdminHomeComponent } from './admin/home/admin-home.component';
import { UtilisateursComponent } from './admin/utilisateurs/utilisateurs.component';
import { UtilisateurDialogComponent } from './admin/utilisateurs/utilisateur-dialog.component';

// Éléments partagés
import { ConfirmDialogComponent } from './shared/confirm-dialog.component';
import { ListDialogComponent } from './shared/list-dialog.component';
import { EmptyComponent } from './shared/empty.component';
import { DateFrPipe, DinarsPipe, HeurePipe, InitialsPipe, LabelPipe } from './shared/pipes';

registerLocaleData(localeFr);

export function tokenGetter(): string | null {
  return localStorage.getItem('access_token');
}

@NgModule({
  declarations: [
    AppComponent,
    LayoutComponent,
    SidenavComponent,
    HeaderComponent,
    LoginComponent,
    ProfilComponent,
    HomeComponent,
    FormationComponent,
    AddEditFormComponent,
    DemandesComponent,
    CompetencesComponent,
    CompetenceDialogComponent,
    PlansComponent,
    PlanDialogComponent,
    CollaborateursComponent,
    CollaborateurHomeComponent,
    CatalogueComponent,
    MesDemandesComponent,
    MesCompetencesComponent,
    AdminHomeComponent,
    UtilisateursComponent,
    UtilisateurDialogComponent,
    ConfirmDialogComponent,
    ListDialogComponent,
    EmptyComponent,
    LabelPipe,
    DateFrPipe,
    HeurePipe,
    DinarsPipe,
    InitialsPipe,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    MatSidenavModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule,
    MatIconModule,
    MatDividerModule,
    MatListModule,
    MatButtonModule,
    MatDialogModule,
    MatSnackBarModule,
    MatSelectModule,
    MatTooltipModule,
    MatProgressBarModule,
    // JwtHelperService (décodage et expiration du jeton). L'en-tête Authorization est posé par TokenInterceptorService.
    JwtModule.forRoot({ config: { tokenGetter, allowedDomains: [], disallowedRoutes: [] } }),
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'fr' },
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
    { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptorService, multi: true },
    // Build « demo » uniquement : le faux backend répond à la place de l'API (placé après l'intercepteur du jeton),
    // et la page de connexion peut remettre ses données de départ.
    ...(environment.demo ? [
      { provide: HTTP_INTERCEPTORS, useClass: DemoBackendInterceptor, multi: true },
      { provide: DEMO_RESET, useValue: resetDemoData },
    ] : []),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
