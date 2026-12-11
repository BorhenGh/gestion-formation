import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { map } from 'rxjs';
import { Utilisateur } from 'src/app/models/utilisateur';
import { CompetenceService } from 'src/app/services/competence.service';
import { UtilisateurService } from 'src/app/services/utilisateur.service';
import { ListDialogComponent, ListDialogData } from 'src/app/shared/list-dialog.component';

/** Liste des collaborateurs (lecture seule pour le responsable) et de leurs compétences. */
@Component({
  selector: 'app-collaborateurs',
  templateUrl: './collaborateurs.component.html',
})
export class CollaborateursComponent implements OnInit {
  loading = true;
  error = false;
  search = '';
  collaborateurs: Utilisateur[] = [];

  constructor(private service: UtilisateurService, private competences: CompetenceService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.service.getCollaborateurs().subscribe({
      next: (list) => {
        this.collaborateurs = [...list].sort((a, b) => (a.nom || '').localeCompare(b.nom || '', 'fr'));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }

  get filtered(): Utilisateur[] {
    const q = this.search.trim().toLowerCase();
    if (!q) { return this.collaborateurs; }
    return this.collaborateurs.filter((u) => [u.nom, u.prenom, u.email, u.diplome].some((v) => (v || '').toLowerCase().includes(q)));
  }

  voirCompetences(u: Utilisateur): void {
    const data: ListDialogData = {
      title: `Compétences · ${u.prenom} ${u.nom}`,
      icon: 'star',
      empty: 'Ce collaborateur n’a pas encore déclaré de compétence.',
      lines$: this.competences.getOfCollaborateur(u.id_user).pipe(
        map((list) => list.map((c) => ({ title: c.nom, subtitle: `Score : ${c.score} / 100` }))),
      ),
    };
    this.dialog.open(ListDialogComponent, { width: '480px', maxWidth: '96vw', autoFocus: false, data });
  }
}
