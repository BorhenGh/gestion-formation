import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { DemandeFormation } from 'src/app/models/demande-formation';
import { CompetenceService } from 'src/app/services/competence.service';
import { DemandeService } from 'src/app/services/demande.service';
import { SessionService } from 'src/app/services/session.service';
import { parseDate } from 'src/app/shared/labels';

/** Tableau de bord du collaborateur : ses demandes, ses prochaines formations, ses compétences. */
@Component({
  selector: 'app-collaborateur-home',
  templateUrl: './collaborateur-home.component.html',
})
export class CollaborateurHomeComponent implements OnInit {
  loading = true;
  error = false;
  stats = { enCours: 0, validees: 0, annulees: 0, competences: 0 };
  prochaines: DemandeFormation[] = [];

  constructor(public session: SessionService, private demandes: DemandeService, private competences: CompetenceService) {}

  ngOnInit(): void {
    const id = this.session.user?.id_user ?? 0;
    forkJoin({
      demandes: this.demandes.getByCollaborateur(id),
      validees: this.demandes.getValideesByCollaborateur(id),
      competences: this.competences.getOfCollaborateur(id),
    }).subscribe({
      next: (r) => {
        this.stats = {
          enCours: r.demandes.filter((d) => d.etat === 'En_cours').length,
          validees: r.demandes.filter((d) => d.etat === 'Valider').length,
          annulees: r.demandes.filter((d) => d.etat === 'Annuler').length,
          competences: r.competences.length,
        };
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        this.prochaines = r.validees
          .filter((d) => (parseDate(d.formation.date_formation)?.getTime() ?? 0) >= today.getTime())
          .sort((a, b) => (parseDate(a.formation.date_formation)?.getTime() ?? 0) - (parseDate(b.formation.date_formation)?.getTime() ?? 0));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }
}
