import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { environment } from 'src/environments/environment';
import { AuthGuard, GuestGuard } from './guards/auth.guard';
import { Role } from './models/role';
import { LayoutComponent } from './layout/layout.component';
import { LoginComponent } from './login/login.component';
import { ProfilComponent } from './profil/profil.component';
import { HomeComponent } from './responsable/home/home.component';
import { FormationComponent } from './responsable/formation/formation.component';
import { DemandesComponent } from './responsable/demandes/demandes.component';
import { CompetencesComponent } from './responsable/competences/competences.component';
import { PlansComponent } from './responsable/plans/plans.component';
import { CollaborateursComponent } from './responsable/collaborateurs/collaborateurs.component';
import { CollaborateurHomeComponent } from './collaborateur/home/collaborateur-home.component';
import { CatalogueComponent } from './collaborateur/formations/catalogue.component';
import { MesDemandesComponent } from './collaborateur/demandes/mes-demandes.component';
import { MesCompetencesComponent } from './collaborateur/competences/mes-competences.component';
import { AdminHomeComponent } from './admin/home/admin-home.component';
import { UtilisateursComponent } from './admin/utilisateurs/utilisateurs.component';

const responsable = { roles: [Role.Responsable] };
const collaborateur = { roles: [Role.Collaborateur] };
const admin = { roles: [Role.Admin] };

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent, canActivate: [GuestGuard], data: { title: 'Connexion' } },
  {
    // Pages connectées : AuthGuard vérifie la session puis le rôle déclaré dans data.roles.
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    children: [
      { path: 'responsable/home', component: HomeComponent, data: { ...responsable, title: 'Tableau de bord' } },
      { path: 'responsable/formation', component: FormationComponent, data: { ...responsable, title: 'Formations' } },
      { path: 'responsable/demandes', component: DemandesComponent, data: { ...responsable, title: 'Demandes de formation' } },
      { path: 'responsable/competences', component: CompetencesComponent, data: { ...responsable, title: 'Compétences' } },
      { path: 'responsable/plans', component: PlansComponent, data: { ...responsable, title: 'Plans de formation' } },
      { path: 'responsable/collaborateurs', component: CollaborateursComponent, data: { ...responsable, title: 'Collaborateurs' } },

      { path: 'collaborateur/home', component: CollaborateurHomeComponent, data: { ...collaborateur, title: 'Tableau de bord' } },
      { path: 'collaborateur/formations', component: CatalogueComponent, data: { ...collaborateur, title: 'Catalogue des formations' } },
      { path: 'collaborateur/demandes', component: MesDemandesComponent, data: { ...collaborateur, title: 'Mes demandes' } },
      { path: 'collaborateur/competences', component: MesCompetencesComponent, data: { ...collaborateur, title: 'Mes compétences' } },

      { path: 'admin/home', component: AdminHomeComponent, data: { ...admin, title: 'Tableau de bord' } },
      { path: 'admin/utilisateurs', component: UtilisateursComponent, data: { ...admin, title: 'Utilisateurs' } },

      { path: 'profil', component: ProfilComponent, data: { title: 'Mon profil' } },
    ],
  },
  // Adresse inconnue : retour à la connexion, qui renvoie un utilisateur connecté vers son accueil.
  { path: '**', redirectTo: 'login' },
];

@NgModule({
  // Build « demo » : adresses en # pour un hébergement statique sans réécriture d'URL.
  imports: [RouterModule.forRoot(routes, { useHash: environment.demo })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
