import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { DemandeFormation } from 'src/app/models/demande-formation';
import { Formation } from 'src/app/models/Formation';
import { DemandeService } from 'src/app/services/demande.service';
import { FormationService } from 'src/app/services/formation.service';
import { SessionService } from 'src/app/services/session.service';
import { NIVEAUX, apiError, labelOf, parseDate } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';

/** Catalogue côté collaborateur : consulter les formations et envoyer une demande. */
@Component({
  selector: 'app-catalogue',
  templateUrl: './catalogue.component.html',
  styleUrls: ['./catalogue.component.scss'],
})
export class CatalogueComponent implements OnInit {
  readonly niveaux = [{ value: '', label: 'Tous les niveaux' }, ...NIVEAUX];
  loading = true;
  error = false;
  search = '';
  niveau = '';
  formations: Formation[] = [];
  /** Demande du collaborateur connecté pour chaque formation (clé : idformation). */
  mesDemandes = new Map<number, DemandeFormation>();
  busyId: number | null = null;

  constructor(
    private service: FormationService,
    private demandes: DemandeService,
    private session: SessionService,
    private notify: NotifyService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  get filtered(): Formation[] {
    const q = this.search.trim().toLowerCase();
    return this.formations.filter((f) =>
      (!this.niveau || f.niveau === this.niveau) &&
      (!q || [f.titre, f.description, labelOf('specialite', f.specialite)].some((v) => (v || '').toLowerCase().includes(q))));
  }

  load(): void {
    const id = this.session.user?.id_user ?? 0;
    forkJoin({ formations: this.service.getAll(), demandes: this.demandes.getByCollaborateur(id) }).subscribe({
      next: (r) => {
        this.formations = [...r.formations].sort(
          (a, b) => (parseDate(a.date_formation)?.getTime() ?? 0) - (parseDate(b.date_formation)?.getTime() ?? 0));
        this.mesDemandes = new Map(r.demandes.map((d) => [d.formation.idformation, d]));
        this.loading = false;
        this.error = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }

  /** Formation dont la date est passée : elle reste visible mais ne se demande plus. */
  estPassee(f: Formation): boolean {
    const date = parseDate(f.date_formation);
    if (!date) { return false; }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date.getTime() < today.getTime();
  }

  placesRestantes(f: Formation): number {
    return Math.max(0, f.quota_max - f.nbre_places);
  }

  demander(f: Formation): void {
    const id = this.session.user?.id_user;
    if (id == null) { return; }
    this.busyId = f.idformation;
    this.demandes.create(f.idformation, id).subscribe({
      next: () => {
        this.busyId = null;
        this.notify.success(`Votre demande pour « ${f.titre} » a été envoyée au responsable.`);
        this.load();
      },
      error: (err) => {
        this.busyId = null;
        this.notify.error(apiError(err, 'La demande n’a pas pu être envoyée : formation complète ou déjà demandée.'));
      },
    });
  }
}
