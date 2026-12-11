import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter, switchMap } from 'rxjs';
import { PlanFormation } from 'src/app/models/plan-formation';
import { PlanService } from 'src/app/services/plan.service';
import { ConfirmDialogComponent } from 'src/app/shared/confirm-dialog.component';
import { apiError } from 'src/app/shared/labels';
import { NotifyService } from 'src/app/shared/notify.service';
import { PlanDialogComponent } from './plan-dialog.component';

/** Plans de formation : génération du plan global (budget), consultation, impression / PDF, suppression. */
@Component({
  selector: 'app-plans',
  templateUrl: './plans.component.html',
  styleUrls: ['./plans.component.scss'],
})
export class PlansComponent implements OnInit {
  loading = true;
  error = false;
  plans: PlanFormation[] = [];
  /** Plan affiché dans la zone d'impression. */
  printed: PlanFormation | null = null;
  readonly today = new Date();

  constructor(private service: PlanService, private dialog: MatDialog, private notify: NotifyService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      next: (list) => {
        this.plans = [...list].sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
        this.loading = false;
        this.error = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }

  generer(): void {
    this.dialog
      .open(PlanDialogComponent, { width: '520px', maxWidth: '96vw', autoFocus: false })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) { this.load(); }
      });
  }

  /** Ouvre l'impression du navigateur : « Enregistrer au format PDF » produit le PDF du plan. */
  imprimer(plan: PlanFormation): void {
    this.printed = plan;
    setTimeout(() => window.print());
  }

  supprimer(plan: PlanFormation): void {
    if (plan.id == null) { return; }
    const id = plan.id;
    ConfirmDialogComponent.open(this.dialog, {
      title: 'Supprimer le plan',
      message: `Voulez-vous supprimer « ${plan.titre} » ?`,
      confirmLabel: 'Supprimer',
      danger: true,
    }).pipe(filter(Boolean), switchMap(() => this.service.delete(id))).subscribe({
      next: () => {
        this.notify.success('Le plan a été supprimé.');
        this.load();
      },
      error: (err) => this.notify.error(apiError(err, 'La suppression a échoué.')),
    });
  }
}
