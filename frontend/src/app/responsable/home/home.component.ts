import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { DemandeFormation } from 'src/app/models/demande-formation';
import { Formation } from 'src/app/models/Formation';
import { DemandeService } from 'src/app/services/demande.service';
import { FormationService } from 'src/app/services/formation.service';
import { SessionService } from 'src/app/services/session.service';
import { UtilisateurService } from 'src/app/services/utilisateur.service';

interface TopFormation { formation: Formation; demandes: number; percent: number; }

/** Tableau de bord du responsable : indicateurs, demandes en attente et formations les plus demandées. */
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  loading = true;
  error = false;
  stats = { collaborateurs: 0, formations: 0, enCours: 0, validees: 0, annulees: 0 };
  enAttente: DemandeFormation[] = [];
  top: TopFormation[] = [];

  constructor(
    public session: SessionService,
    private demandes: DemandeService,
    private formations: FormationService,
    private utilisateurs: UtilisateurService,
  ) {}

  ngOnInit(): void {
    forkJoin({
      collaborateurs: this.utilisateurs.countCollaborateurs(),
      formations: this.formations.getAll(),
      enCours: this.demandes.countEnCours(),
      validees: this.demandes.countValidees(),
      annulees: this.demandes.countAnnulees(),
      enAttente: this.demandes.getAll('En_cours'),
      top: this.formations.getPlusDemandees(),
    }).subscribe({
      next: (r) => {
        this.stats = {
          collaborateurs: r.collaborateurs,
          formations: r.formations.length,
          enCours: r.enCours,
          validees: r.validees,
          annulees: r.annulees,
        };
        this.enAttente = r.enAttente.slice(0, 5);
        const rows = r.top.filter((row) => +row[1] > 0).slice(0, 5);
        const max = Math.max(1, ...rows.map((row) => +row[1]));
        this.top = rows.map((row) => ({ formation: row[0], demandes: +row[1], percent: Math.round((+row[1] / max) * 100) }));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }
}
