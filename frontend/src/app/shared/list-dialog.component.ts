import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Observable } from 'rxjs';

export interface ListLine { title: string; subtitle?: string; }

export interface ListDialogData {
  title: string;
  icon: string;
  empty: string;
  lines$: Observable<ListLine[]>;
}

/** Fenêtre en lecture seule : une liste chargée depuis l'API (compétences d'un collaborateur, etc.). */
@Component({
  selector: 'app-list-dialog',
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <ng-container *ngIf="state as s">
        <p class="muted" *ngIf="s.loading">Chargement…</p>
        <p class="form-error" *ngIf="s.error">Impossible de charger la liste. Veuillez réessayer.</p>
        <app-empty *ngIf="!s.loading && !s.error && s.lines.length === 0" [icon]="data.icon" [text]="data.empty"></app-empty>
        <ul class="simple-list" *ngIf="s.lines.length">
          <li *ngFor="let line of s.lines">
            <mat-icon [svgIcon]="data.icon"></mat-icon>
            <span><strong>{{ line.title }}</strong><small *ngIf="line.subtitle">{{ line.subtitle }}</small></span>
          </li>
        </ul>
      </ng-container>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-flat-button color="primary" type="button" mat-dialog-close>Fermer</button>
    </mat-dialog-actions>
  `,
})
export class ListDialogComponent {
  state: { loading: boolean; error: boolean; lines: ListLine[] } = { loading: true, error: false, lines: [] };

  constructor(@Inject(MAT_DIALOG_DATA) public data: ListDialogData) {
    data.lines$.subscribe({
      next: (lines) => (this.state = { loading: false, error: false, lines }),
      error: () => (this.state = { loading: false, error: true, lines: [] }),
    });
  }
}
